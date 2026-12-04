package com.nuitinfo.musee.terminal;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.ServletOutputStream;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Optional;
import java.util.regex.Pattern;

/**
 * Sert la version terminal aux clients en ligne de commande, sur les mêmes adresses que le site.
 * Un client est « terminal » si son User-Agent est un outil en ligne de commande, ou s'il
 * n'annonce pas text/html dans Accept (curl envoie « Accept: *&#47;* »). Les navigateurs, qui
 * annoncent toujours text/html, reçoivent le site normal. ?format=text ou ?format=html force la vue.
 */
@Component
public class FiltreTerminal extends OncePerRequestFilter {

    private static final Pattern CLIENTS_TERMINAL =
            Pattern.compile("(?i)\\b(curl|wget|httpie|libwww|lwp|powershell|python-requests|go-http-client|aria2)\\b");
    private static final Pattern BARRES_FINALES = Pattern.compile("/+$");

    private final Ecrans ecrans;

    public FiltreTerminal(Ecrans ecrans) {
        this.ecrans = ecrans;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest req) {
        String chemin = req.getRequestURI();
        // L'API et les fichiers du site restent servis normalement, même à curl.
        return chemin.startsWith("/api/") || chemin.startsWith("/css/") || chemin.startsWith("/js/")
                || chemin.startsWith("/assets/") || chemin.startsWith("/pages/") || chemin.startsWith("/error")
                || chemin.equals("/favicon.ico") || !estTerminal(req);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chaine)
            throws ServletException, IOException {
        String chemin = BARRES_FINALES.matcher(req.getRequestURI()).replaceAll("");
        if (chemin.isEmpty()) chemin = "/";

        res.setContentType("text/plain; charset=utf-8");
        res.setHeader("Vary", "User-Agent, Accept");

        if (chemin.equals("/voyage")) {
            voyage(res);
            return;
        }

        Optional<String> corps = router(chemin, req, res);
        if (corps.isEmpty()) {
            res.setStatus(HttpServletResponse.SC_NOT_FOUND);
            corps = Optional.of(ecrans.introuvable(chemin));
        }
        byte[] octets = corps.get().getBytes(StandardCharsets.UTF_8);
        res.setContentLength(octets.length);
        res.getOutputStream().write(octets);
    }

    private Optional<String> router(String chemin, HttpServletRequest req, HttpServletResponse res) {
        switch (chemin) {
            case "/", "/index.html", "/aide":
                return Optional.of(ecrans.accueil(base(req)));
            case "/frise":
                return Optional.of(ecrans.frise());
            case "/passe", "/futur":
                return ecrans.salle(chemin.substring(1));
            case "/top":
                return Optional.of(ecrans.top());
            case "/visite":
                return ecrans.visite(1);
            case "/vote":
                return vote(req.getParameter("id"), req, res);
            default:
                break;
        }
        if (chemin.startsWith("/salle/")) return ecrans.salle(chemin.substring("/salle/".length()));
        if (chemin.startsWith("/oeuvre/")) return ecrans.oeuvre(chemin.substring("/oeuvre/".length()));
        if (chemin.startsWith("/vote/")) return vote(chemin.substring("/vote/".length()), req, res);
        if (chemin.startsWith("/visite/")) {
            try {
                return ecrans.visite(Integer.parseInt(chemin.substring("/visite/".length())));
            } catch (NumberFormatException e) {
                return Optional.empty();
            }
        }
        return Optional.empty();
    }

    /** POST /vote (id=...) ajoute un vote ; GET /vote explique comment voter. */
    private Optional<String> vote(String id, HttpServletRequest req, HttpServletResponse res) {
        boolean post = "POST".equalsIgnoreCase(req.getMethod());
        if (!post || id == null || id.isBlank()) {
            if (post) res.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            return Optional.of(ecrans.voteMode());
        }
        return ecrans.voter(id.trim());
    }

    /** Petite animation (environ 2 secondes, bien sous la limite de 10 s). */
    private void voyage(HttpServletResponse res) throws IOException {
        ServletOutputStream out = res.getOutputStream();
        for (String image : ecrans.voyageImages()) {
            out.write(image.getBytes(StandardCharsets.UTF_8));
            res.flushBuffer();
            try {
                Thread.sleep(90);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            }
        }
        out.write(ecrans.voyageFin().getBytes(StandardCharsets.UTF_8));
    }

    static boolean estTerminal(String userAgent, String accept, String format) {
        if ("text".equalsIgnoreCase(format)) return true;
        if ("html".equalsIgnoreCase(format)) return false;
        if (userAgent != null && CLIENTS_TERMINAL.matcher(userAgent).find()) return true;
        return accept == null || !accept.contains("text/html");
    }

    private static boolean estTerminal(HttpServletRequest req) {
        return estTerminal(req.getHeader("User-Agent"), req.getHeader("Accept"), req.getParameter("format"));
    }

    /** Adresse publique du site (derrière un proxy HTTPS aussi), pour des exemples de commandes copiables. */
    private static String base(HttpServletRequest req) {
        String proto = Optional.ofNullable(req.getHeader("X-Forwarded-Proto")).orElse(req.getScheme());
        String hote = Optional.ofNullable(req.getHeader("Host")).orElse(req.getServerName() + ":" + req.getServerPort());
        return proto.replaceAll("[^a-z]", "") + "://" + hote.replaceAll("[^\\w.:\\-\\[\\]]", "");
    }
}
