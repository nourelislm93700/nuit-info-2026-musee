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

/**
 * Défi « curl-moi ça » : un client terminal (curl, wget, HTTPie, ou Accept: text/plain sans text/html)
 * reçoit le musée en texte sur 80 colonnes. Le navigateur, lui, garde le site HTML.
 */
@Component
public class TerminalFilter extends OncePerRequestFilter {

    private final Ecrans ecrans;

    public TerminalFilter(Ecrans ecrans) {
        this.ecrans = ecrans;
    }

    static boolean estTerminal(HttpServletRequest req) {
        String ua = String.valueOf(req.getHeader("User-Agent")).toLowerCase();
        String accept = String.valueOf(req.getHeader("Accept")).toLowerCase();
        boolean outil = ua.startsWith("curl/") || ua.startsWith("wget/") || ua.startsWith("httpie/");
        boolean veutTexte = accept.contains("text/plain") && !accept.contains("text/html");
        return outil || veutTexte;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest req) {
        String uri = req.getRequestURI();
        // L'API et les fichiers du site restent servis normalement, même à curl.
        return !estTerminal(req) || uri.startsWith("/api/") || uri.startsWith("/css/") || uri.startsWith("/js/")
                || uri.startsWith("/assets/") || uri.startsWith("/pages/") || uri.equals("/favicon.ico");
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        String chemin = req.getRequestURI().replaceAll("/+$", "");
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
        res.getOutputStream().write(corps.get().getBytes(StandardCharsets.UTF_8));
    }

    private Optional<String> router(String chemin, HttpServletRequest req, HttpServletResponse res) {
        switch (chemin) {
            case "/", "/index.html", "/aide":
                return Optional.of(ecrans.accueil(base(req)));
            case "/frise":
                return Optional.of(ecrans.frise());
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
        if (!"POST".equalsIgnoreCase(req.getMethod()) || id == null || id.isBlank()) {
            if ("POST".equalsIgnoreCase(req.getMethod())) res.setStatus(HttpServletResponse.SC_BAD_REQUEST);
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

    /** Adresse publique du site, pour afficher des exemples de commandes copiables. */
    private static String base(HttpServletRequest req) {
        String proto = Optional.ofNullable(req.getHeader("X-Forwarded-Proto")).orElse(req.getScheme());
        String hote = Optional.ofNullable(req.getHeader("Host")).orElse(req.getServerName() + ":" + req.getServerPort());
        return proto.replaceAll("[^a-z]", "") + "://" + hote.replaceAll("[^\\w.:\\-\\[\\]]", "");
    }
}
