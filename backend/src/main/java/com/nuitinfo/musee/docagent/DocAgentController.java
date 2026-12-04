package com.nuitinfo.musee.docagent;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.function.Consumer;

/**
 * API du défi DocAgent.
 * <ul>
 *   <li>GET  /api/docagent/etat[?verifier=1] : fournisseur actif (Mistral / Ollama), état réel si verifier=1</li>
 *   <li>POST /api/docagent/fournisseur {mode: auto|principal|secours}</li>
 *   <li>POST /api/docagent/analyser {texte, langue, confidentiel} : flux NDJSON (progression des agents puis résultat)</li>
 *   <li>POST /api/docagent/discuter {texte, message, selection?, historique?, contexte?, langue, confidentiel}</li>
 * </ul>
 */
@RestController
@RequestMapping("/api/docagent")
public class DocAgentController {

    static final int MAX_CARACTERES = 15000;

    private final DocAgentService service;
    private final LlmClient llm;
    private final ObjectMapper mapper;

    public DocAgentController(DocAgentService service, LlmClient llm, ObjectMapper mapper) {
        this.service = service;
        this.llm = llm;
        this.mapper = mapper;
    }

    @GetMapping("/etat")
    public Map<String, Object> etat(@RequestParam(required = false) String verifier) {
        Map<String, Object> e = new LinkedHashMap<>();
        Map<String, Object> verifs = verifier != null ? llm.verifier() : null; // avant etat() : peut ouvrir le disjoncteur
        e.putAll(llm.etat());
        if (verifs != null) e.put("verifications", verifs);
        e.put("maxCaracteres", MAX_CARACTERES);
        e.put("modeleLocal", llm.aUnModeleLocal());
        return e;
    }

    @PostMapping("/fournisseur")
    public ResponseEntity<Object> fournisseur(@RequestBody Map<String, String> corps) {
        try {
            llm.changerMode(corps.get("mode"));
            return ResponseEntity.ok(llm.etat());
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(Map.of("erreur", ex.getMessage()));
        }
    }

    /**
     * Analyse complète. La réponse est un flux NDJSON (un événement JSON par ligne) écrit directement
     * dans la réponse HTTP, dans le thread de la requête : pas de traitement asynchrone, donc pas de délai
     * d'expiration à régler et aucune conversion par Spring (cause de l'ancienne erreur 500).
     */
    @PostMapping("/analyser")
    public void analyser(@RequestBody JsonNode corps, HttpServletResponse reponse) throws IOException {
        String texte = corps.path("texte").asText("");
        ResponseEntity<Object> invalide = verifierTexte(texte);
        if (invalide != null) {
            reponse.setStatus(invalide.getStatusCode().value());
            reponse.setContentType("application/json;charset=UTF-8");
            reponse.getOutputStream().write(mapper.writeValueAsBytes(invalide.getBody()));
            return;
        }
        String langue = corps.path("langue").asText("fr");
        boolean confidentiel = corps.path("confidentiel").asBoolean(false);

        reponse.setStatus(200);
        reponse.setContentType("application/x-ndjson;charset=UTF-8");
        reponse.setHeader("Cache-Control", "no-cache");
        reponse.setHeader("X-Accel-Buffering", "no");
        OutputStream out = reponse.getOutputStream();
        Object verrou = new Object();
        Consumer<Map<String, Object>> emettre = ev -> {
            synchronized (verrou) { // les agents tournent en parallèle
                try {
                    out.write((mapper.writeValueAsString(ev) + "\n").getBytes(StandardCharsets.UTF_8));
                    out.flush();
                } catch (IOException ignore) { /* client parti */ }
            }
        };
        try {
            Map<String, Object> res = service.analyser(texte, langue, confidentiel, emettre);
            Map<String, Object> fin = new LinkedHashMap<>();
            fin.put("type", "fini");
            fin.put("resultat", res);
            emettre.accept(fin);
        } catch (RuntimeException ex) {
            Map<String, Object> err = new LinkedHashMap<>();
            err.put("type", "erreur");
            err.put("erreur", String.valueOf(ex.getMessage()));
            emettre.accept(err);
        }
    }

    @PostMapping("/discuter")
    public ResponseEntity<Object> discuter(@RequestBody JsonNode corps) {
        String texte = corps.path("texte").asText("");
        ResponseEntity<Object> invalide = verifierTexte(texte);
        if (invalide != null) return invalide;
        String message = corps.path("message").asText("").trim();
        if (message.isEmpty()) return ResponseEntity.badRequest().body(Map.of("erreur", "Message vide."));
        try {
            JsonNode r = service.assistant(texte, message, corps.path("selection").asText(null), corps.path("historique"),
                    corps.path("contexte"), corps.path("langue").asText("fr"), corps.path("confidentiel").asBoolean(false));
            return ResponseEntity.ok(r);
        } catch (RuntimeException ex) {
            return ResponseEntity.status(HttpStatus.BAD_GATEWAY).body(Map.of("erreur", String.valueOf(ex.getMessage())));
        }
    }

    private static ResponseEntity<Object> verifierTexte(String texte) {
        if (texte.isBlank()) return ResponseEntity.badRequest().body(Map.of("erreur", "Le texte est vide."));
        if (texte.length() > MAX_CARACTERES) {
            return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                    .body(Map.of("erreur", "Texte trop long (" + texte.length() + " caractères, maximum " + MAX_CARACTERES + ")."));
        }
        return null;
    }
}