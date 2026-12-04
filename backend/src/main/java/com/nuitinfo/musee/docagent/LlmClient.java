package com.nuitinfo.musee.docagent;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.core.env.Environment;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.net.ConnectException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpTimeoutException;
import java.time.Duration;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.Semaphore;
import java.util.function.Function;
import java.util.logging.Logger;

/**
 * Passerelle vers les modèles de langage, avec bascule automatique.
 * <ul>
 *   <li>Principal : API compatible OpenAI (Mistral par défaut).</li>
 *   <li>Secours : Ollama en local (API native /api/chat), ou une autre API compatible OpenAI.</li>
 * </ul>
 * Mode "auto" : on essaie le principal ; s'il échoue (réseau, timeout, 429, 5xx, clé invalide),
 * on rejoue l'appel sur le secours et on « ouvre le disjoncteur » : pendant PRIMARY_COOLDOWN_MS
 * on va directement au secours, puis on retente le principal.
 * Mode confidentiel : seul un modèle local (Ollama) est autorisé, aucun texte ne part vers une API externe.
 *
 * Réglages : variables d'environnement, ou fichier backend/docagent.properties (voir docagent.properties.exemple).
 */
@Component
public class LlmClient {

    private static final Logger LOG = Logger.getLogger("DocAgent");

    public enum Mode { AUTO, PRINCIPAL, SECOURS }

    record Fournisseur(String id, String label, String type, String base, String cle, String modele,
                       boolean json, Duration timeout, int essais, int numCtx, Semaphore sem) {
        boolean ollama() { return "ollama".equals(type); }
        String hote() { try { return URI.create(base).getAuthority(); } catch (Exception e) { return base; } }
    }

    /** Erreur d'appel à un fournisseur. */
    public static class LlmException extends RuntimeException {
        final int statut;
        final boolean reessayable;
        final boolean panne;
        long reessayerApresMs;

        LlmException(String message, int statut, boolean reessayable, boolean panne) {
            super(message);
            this.statut = statut;
            this.reessayable = reessayable;
            this.panne = panne;
        }
    }

    private final ObjectMapper mapper;
    private final HttpClient http;
    private final Fournisseur principal;
    private final Fournisseur secours;
    private final long cooldownMs;
    private final int maxTokensLocal;

    private volatile Mode mode;
    private volatile long principalEnPanneJusqua = 0;
    private volatile String erreurPrincipal;
    private volatile String erreurSecours;
    private volatile String dernierUtilise;

    @Autowired
    public LlmClient(Environment env, ObjectMapper mapper) {
        this((Function<String, String>) env::getProperty, mapper);
    }

    LlmClient(Function<String, String> lire, ObjectMapper mapper) {
        this.mapper = mapper;
        this.http = HttpClient.newBuilder().version(HttpClient.Version.HTTP_1_1).connectTimeout(Duration.ofSeconds(5)).build();
        Function<String[], String> r = cles -> {
            for (int i = 0; i < cles.length - 1; i++) {
                String v = lire.apply(cles[i]);
                if (v != null && !v.isBlank()) return v.trim();
            }
            return cles[cles.length - 1];
        };
        String cle = r.apply(new String[]{"MISTRAL_API_KEY", "LLM_API_KEY", ""});
        this.principal = new Fournisseur("principal",
                r.apply(new String[]{"LLM_LABEL", "Mistral"}),
                r.apply(new String[]{"LLM_KIND", "openai"}),
                sansSlash(r.apply(new String[]{"LLM_BASE_URL", "https://api.mistral.ai/v1"})),
                cle,
                r.apply(new String[]{"LLM_MODEL", "mistral-small-latest"}),
                !"false".equals(r.apply(new String[]{"LLM_JSON_MODE", "true"})),
                Duration.ofMillis(Long.parseLong(r.apply(new String[]{"LLM_TIMEOUT_MS", "60000"}))),
                Integer.parseInt(r.apply(new String[]{"LLM_RETRIES", "2"})),
                0,
                new Semaphore(Integer.parseInt(r.apply(new String[]{"LLM_CONCURRENCY", "3"}))));
        boolean secoursActif = !"false".equals(r.apply(new String[]{"FALLBACK_ENABLED", "true"}));
        this.secours = !secoursActif ? null : new Fournisseur("secours",
                r.apply(new String[]{"FALLBACK_LABEL", "Ollama (local)"}),
                r.apply(new String[]{"FALLBACK_KIND", "ollama"}),
                sansSlash(r.apply(new String[]{"FALLBACK_BASE_URL", "http://localhost:11434"})),
                r.apply(new String[]{"FALLBACK_API_KEY", ""}),
                r.apply(new String[]{"FALLBACK_MODEL", "qwen2.5:7b"}),
                !"false".equals(r.apply(new String[]{"FALLBACK_JSON_MODE", "true"})),
                Duration.ofMillis(Long.parseLong(r.apply(new String[]{"FALLBACK_TIMEOUT_MS", "300000"}))),
                Integer.parseInt(r.apply(new String[]{"FALLBACK_RETRIES", "1"})),
                Integer.parseInt(r.apply(new String[]{"FALLBACK_NUM_CTX", "8192"})),
                new Semaphore(Integer.parseInt(r.apply(new String[]{"FALLBACK_CONCURRENCY", "1"}))));
        this.cooldownMs = Long.parseLong(r.apply(new String[]{"PRIMARY_COOLDOWN_MS", "60000"}));
        this.maxTokensLocal = Integer.parseInt(r.apply(new String[]{"FALLBACK_MAX_TOKENS", "2500"}));
        this.mode = parseMode(r.apply(new String[]{"LLM_MODE", "auto"}));

        LOG.info(String.format("DocAgent IA — principal : %s %s @ %s%s | secours : %s", principal.label(), principal.modele(),
                principal.hote(), cle.isEmpty() ? " (clé absente)" : "",
                secours == null ? "désactivé" : secours.label() + " " + secours.modele() + " @ " + secours.hote()));
        CompletableFuture.runAsync(this::prechargerSecours);
    }

    private static String sansSlash(String s) { return s.endsWith("/") ? s.substring(0, s.length() - 1) : s; }

    private static Mode parseMode(String s) {
        return switch (s == null ? "" : s.toLowerCase()) {
            case "primary", "principal" -> Mode.PRINCIPAL;
            case "fallback", "secours" -> Mode.SECOURS;
            default -> Mode.AUTO;
        };
    }

    // ------------------------------------------------------------------ état

    public synchronized void changerMode(String m) {
        if (m == null || !m.matches("(?i)auto|primary|principal|fallback|secours")) {
            throw new IllegalArgumentException("Mode invalide (auto | principal | secours)");
        }
        mode = parseMode(m);
        if (mode != Mode.SECOURS) principalEnPanneJusqua = 0;
        LOG.info("DocAgent IA — mode : " + mode);
    }

    private boolean principalEnPanne() { return System.currentTimeMillis() < principalEnPanneJusqua; }

    private String actif() {
        if (mode == Mode.PRINCIPAL) return "principal";
        if (mode == Mode.SECOURS) return secours != null ? "secours" : "principal";
        return !principal.cle().isEmpty() && !principalEnPanne() ? "principal" : secours != null ? "secours" : "principal";
    }

    /** Un modèle local (Ollama) est-il configuré ? Requis pour le mode confidentiel. */
    public boolean aUnModeleLocal() { return secours != null && secours.ollama(); }

    /** Le prochain appel sera-t-il traité par le modèle local (plus lent) ? */
    public boolean surModeleLocal(boolean confidentiel) {
        if (confidentiel) return aUnModeleLocal();
        return "secours".equals(actif()) && aUnModeleLocal();
    }

    public Map<String, Object> etat() {
        Map<String, Object> p = new LinkedHashMap<>();
        p.put("label", principal.label());
        p.put("modele", principal.modele());
        p.put("hote", principal.hote());
        p.put("configure", !principal.cle().isEmpty());
        p.put("enPanne", principalEnPanne());
        p.put("derniereErreur", erreurPrincipal);
        Map<String, Object> s = null;
        if (secours != null) {
            s = new LinkedHashMap<>();
            s.put("label", secours.label());
            s.put("type", secours.type());
            s.put("modele", secours.modele());
            s.put("hote", secours.hote());
            s.put("local", secours.ollama());
            s.put("derniereErreur", erreurSecours);
        }
        Map<String, Object> e = new LinkedHashMap<>();
        e.put("mode", mode.name().toLowerCase());
        e.put("actif", actif());
        e.put("principal", p);
        e.put("secours", s);
        e.put("dernierUtilise", dernierUtilise);
        return e;
    }

    /** Teste réellement les deux fournisseurs (appels gratuits : liste des modèles). */
    public Map<String, Object> verifier() {
        CompletableFuture<Map<String, Object>> p = CompletableFuture.supplyAsync(() -> ping(principal));
        CompletableFuture<Map<String, Object>> s = CompletableFuture.supplyAsync(() -> secours == null ? null : ping(secours));
        Map<String, Object> rp = p.join();
        if (!principal.cle().isEmpty() && !Boolean.TRUE.equals(rp.get("ok"))) {
            principalEnPanneJusqua = System.currentTimeMillis() + cooldownMs;
            erreurPrincipal = "Test de santé : " + rp.get("erreur");
        }
        Map<String, Object> out = new LinkedHashMap<>();
        out.put("principal", rp);
        out.put("secours", s.join());
        return out;
    }

    private Map<String, Object> ping(Fournisseur f) {
        Map<String, Object> r = new LinkedHashMap<>();
        try {
            if (!f.ollama() && f.cle().isEmpty()) { r.put("ok", false); r.put("erreur", "clé absente"); return r; }
            HttpRequest.Builder b = HttpRequest.newBuilder(URI.create(f.base() + (f.ollama() ? "/api/tags" : "/models")))
                    .timeout(Duration.ofSeconds(3)).GET();
            if (!f.cle().isEmpty()) b.header("Authorization", "Bearer " + f.cle());
            HttpResponse<String> rep = http.send(b.build(), HttpResponse.BodyHandlers.ofString());
            if (rep.statusCode() != 200) { r.put("ok", false); r.put("erreur", "HTTP " + rep.statusCode()); return r; }
            if (f.ollama()) {
                boolean present = false;
                for (JsonNode m : mapper.readTree(rep.body()).path("models")) {
                    String n = m.path("name").asText();
                    if (n.equals(f.modele()) || n.equals(f.modele() + ":latest") || n.split(":")[0].equals(f.modele())) present = true;
                }
                if (!present) { r.put("ok", false); r.put("erreur", "modèle absent (ollama pull " + f.modele() + ")"); return r; }
            }
            r.put("ok", true);
        } catch (HttpTimeoutException e) {
            r.put("ok", false); r.put("erreur", "timeout");
        } catch (Exception e) {
            if (e instanceof InterruptedException) Thread.currentThread().interrupt();
            r.put("ok", false); r.put("erreur", "injoignable");
        }
        return r;
    }

    /** Charge le modèle Ollama en mémoire au démarrage : la première bascule sera rapide. */
    private void prechargerSecours() {
        if (secours == null || !secours.ollama()) return;
        try {
            HttpRequest req = HttpRequest.newBuilder(URI.create(secours.base() + "/api/generate"))
                    .timeout(Duration.ofSeconds(120)).header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString("{\"model\":\"" + secours.modele() + "\",\"keep_alive\":\"30m\"}")).build();
            int code = http.send(req, HttpResponse.BodyHandlers.discarding()).statusCode();
            LOG.info(code == 200 ? "DocAgent IA — secours prêt : " + secours.modele() + " chargé dans Ollama"
                    : "DocAgent IA — secours : préchargement impossible (HTTP " + code + "), as-tu fait « ollama pull " + secours.modele() + " » ?");
        } catch (Exception e) {
            if (e instanceof InterruptedException) Thread.currentThread().interrupt();
            LOG.info("DocAgent IA — secours : Ollama injoignable sur " + secours.base() + " (non bloquant)");
        }
    }

    // ------------------------------------------------------------------ appels

    /** Résultat d'un appel : texte de la réponse et fournisseur qui l'a produite. */
    public record Reponse(String texte, String fournisseur, String modele) {}

    /**
     * Envoie une conversation au modèle, avec bascule automatique.
     *
     * @param confidentiel si vrai, seul un modèle local (Ollama) est utilisé
     */
    public Reponse discuter(List<Map<String, String>> messages, boolean json, double temperature, int maxTokens, boolean confidentiel) {
        List<Fournisseur> ordre = new ArrayList<>();
        if (confidentiel) {
            if (!aUnModeleLocal()) throw new LlmException("Mode confidentiel : aucun modèle local (Ollama) n'est configuré", 0, false, false);
            ordre.add(secours);
        } else if (mode == Mode.PRINCIPAL) {
            ordre.add(principal);
        } else if (mode == Mode.SECOURS) {
            ordre.add(secours != null ? secours : principal);
        } else {
            boolean principalOk = !principal.cle().isEmpty() && !principalEnPanne();
            if (principalOk) ordre.add(principal);
            if (secours != null) ordre.add(secours);
            if (!principalOk && !principal.cle().isEmpty()) ordre.add(principal); // dernier recours
            if (ordre.isEmpty()) ordre.add(principal); // produira une erreur explicite
        }

        LlmException derniere = null;
        for (Fournisseur f : ordre) {
            try {
                String texte = appeler(f, messages, json, temperature, maxTokens);
                if (f == principal) { principalEnPanneJusqua = 0; erreurPrincipal = null; } else erreurSecours = null;
                if (!f.id().equals(dernierUtilise)) LOG.info("DocAgent IA — fournisseur actif : " + f.label() + " (" + f.modele() + ")");
                dernierUtilise = f.id();
                return new Reponse(texte, f.label(), f.modele());
            } catch (LlmException e) {
                derniere = e;
                if (f == principal) {
                    erreurPrincipal = e.getMessage();
                    if (e.panne) principalEnPanneJusqua = System.currentTimeMillis() + cooldownMs;
                    LOG.warning("DocAgent IA — " + f.label() + " en échec : " + e.getMessage() + (ordre.size() > 1 ? " → bascule sur le secours" : ""));
                } else {
                    erreurSecours = e.getMessage();
                    LOG.warning("DocAgent IA — secours " + f.label() + " en échec : " + e.getMessage());
                }
            }
        }
        throw derniere;
    }

    private String appeler(Fournisseur f, List<Map<String, String>> messages, boolean json, double temperature, int maxTokens) {
        try {
            f.sem().acquire();
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new LlmException("Interrompu", 0, false, false);
        }
        try {
            LlmException derniere = null;
            int essais = Math.max(1, f.essais());
            for (int i = 0; i < essais; i++) {
                try {
                    long debut = System.currentTimeMillis();
                    String rep = appelUnique(f, messages, json, temperature, maxTokens);
                    if (f.ollama()) LOG.info(String.format("DocAgent IA — %s : réponse en %.1f s", f.modele(), (System.currentTimeMillis() - debut) / 1000.0));
                    return rep;
                } catch (LlmException e) {
                    derniere = e;
                    if (!e.reessayable || i == essais - 1) break;
                    dormir(e.reessayerApresMs > 0 ? Math.min(e.reessayerApresMs, 5000) : 800L << i);
                }
            }
            throw derniere;
        } finally {
            f.sem().release();
        }
    }

    private static void dormir(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    private String appelUnique(Fournisseur f, List<Map<String, String>> messages, boolean json, double temperature, int maxTokens) {
        ObjectNode corps = mapper.createObjectNode();
        corps.put("model", f.modele());
        ArrayNode msgs = corps.putArray("messages");
        messages.forEach(m -> msgs.addObject().put("role", m.get("role")).put("content", m.get("content")));
        String url;
        if (f.ollama()) {
            url = f.base() + "/api/chat";
            corps.put("stream", false);
            corps.put("keep_alive", "30m");
            int caracteres = messages.stream().mapToInt(m -> m.get("content").length()).sum();
            int sortie = Math.min(maxTokens, maxTokensLocal);
            // Contexte juste nécessaire (≈ 3 caractères par token) : beaucoup plus rapide et économe en RAM qu'un contexte fixe
            int ctx = Math.min(f.numCtx(), Math.max(2048, ((caracteres / 3 + sortie + 512) / 1024 + 1) * 1024));
            corps.putObject("options").put("temperature", temperature).put("num_ctx", ctx).put("num_predict", sortie);
            if (json && f.json()) corps.put("format", "json");
        } else {
            if (f.cle().isEmpty()) throw new LlmException(f.label() + " : aucune clé API configurée", 0, false, true);
            url = f.base() + "/chat/completions";
            corps.put("temperature", temperature);
            corps.put("max_tokens", maxTokens);
            if (json && f.json()) corps.putObject("response_format").put("type", "json_object");
        }

        HttpRequest.Builder b = HttpRequest.newBuilder(URI.create(url)).timeout(f.timeout())
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(corps.toString()));
        if (!f.cle().isEmpty()) b.header("Authorization", "Bearer " + f.cle());

        HttpResponse<String> rep;
        try {
            rep = http.send(b.build(), HttpResponse.BodyHandlers.ofString());
        } catch (HttpTimeoutException e) {
            throw new LlmException(f.label() + " injoignable (timeout " + f.timeout().toSeconds() + " s)", 0, true, true);
        } catch (ConnectException e) {
            throw new LlmException(f.label() + " injoignable (connexion refusée)" + (f.ollama() ? " — Ollama est-il lancé ? (ollama serve)" : ""), 0, true, true);
        } catch (IOException e) {
            throw new LlmException(f.label() + " injoignable (" + e.getClass().getSimpleName() + ")", 0, true, true);
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new LlmException("Interrompu", 0, false, false);
        }

        int code = rep.statusCode();
        if (code != 200) {
            String extrait = rep.body() == null ? "" : rep.body().substring(0, Math.min(300, rep.body().length()));
            if (code == 429 || code >= 500) {
                LlmException e = new LlmException(f.label() + " HTTP " + code + " : " + extrait, code, true, true);
                e.reessayerApresMs = rep.headers().firstValue("retry-after").map(v -> {
                    try { return Long.parseLong(v) * 1000; } catch (NumberFormatException x) { return 0L; }
                }).orElse(0L);
                throw e;
            }
            if (f.ollama() && code == 404) {
                throw new LlmException("Modèle « " + f.modele() + " » absent d'Ollama. Lance : ollama pull " + f.modele(), code, false, true);
            }
            throw new LlmException(f.label() + " HTTP " + code + " : " + extrait, code, false, code == 401 || code == 402 || code == 403);
        }
        try {
            JsonNode n = mapper.readTree(rep.body());
            String contenu = f.ollama() ? n.path("message").path("content").asText("")
                    : n.path("choices").path(0).path("message").path("content").asText("");
            if (contenu.isBlank()) throw new LlmException(f.label() + " : réponse vide", code, true, false);
            return contenu;
        } catch (IOException e) {
            throw new LlmException(f.label() + " : réponse illisible", code, true, false);
        }
    }

    // ------------------------------------------------------------------ JSON

    /** Extrait un objet JSON d'une réponse (même entourée de ```json ... ``` ou de texte). */
    JsonNode lireJson(String brut) throws IOException {
        String s = brut.trim().replaceFirst("^```(?:json)?\\s*", "").replaceFirst("```\\s*$", "");
        try {
            return mapper.readTree(s);
        } catch (IOException e) {
            int a = s.indexOf('{'), b = s.lastIndexOf('}');
            if (a >= 0 && b > a) return mapper.readTree(s.substring(a, b + 1));
            throw e;
        }
    }

    /** Appel dont la réponse doit être un objet JSON (un nouvel essai si le JSON est invalide). */
    public JsonNode discuterJson(String systeme, String utilisateur, double temperature, int maxTokens, boolean confidentiel) {
        List<Map<String, String>> messages = new ArrayList<>(List.of(
                Map.of("role", "system", "content", systeme + "\n\nRéponds UNIQUEMENT avec un objet JSON valide, sans texte autour."),
                Map.of("role", "user", "content", utilisateur)));
        Reponse r = discuter(messages, true, temperature, maxTokens, confidentiel);
        try {
            return avecSource(lireJson(r.texte()), r);
        } catch (IOException e) {
            messages.add(Map.of("role", "assistant", "content", r.texte()));
            messages.add(Map.of("role", "user", "content", "Ta réponse n'était pas un JSON valide. Renvoie uniquement le JSON corrigé."));
            Reponse r2 = discuter(messages, true, temperature, maxTokens, confidentiel);
            try {
                return avecSource(lireJson(r2.texte()), r2);
            } catch (IOException e2) {
                throw new LlmException("Le modèle n'a pas renvoyé de JSON valide", 0, false, false);
            }
        }
    }

    private static JsonNode avecSource(JsonNode n, Reponse r) {
        if (n instanceof ObjectNode o) o.put("_moteur", r.fournisseur() + " · " + r.modele());
        return n;
    }
}