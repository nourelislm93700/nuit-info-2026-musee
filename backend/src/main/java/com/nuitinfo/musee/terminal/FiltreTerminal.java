package com.nuitinfo.musee.terminal;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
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

    private final RenduTerminal rendu;

    public FiltreTerminal(RenduTerminal rendu) {
        this.rendu = rendu;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest req) {
        String chemin = req.getRequestURI();
        if (!"GET".equals(req.getMethod())) return true;
        return !(chemin.equals("/") || chemin.equals("/index.html") || chemin.equals("/passe")
                || chemin.equals("/futur") || chemin.startsWith("/oeuvre/"));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chaine)
            throws ServletException, IOException {
        if (!estTerminal(req)) {
            chaine.doFilter(req, res);
            return;
        }
        String base = req.getScheme() + "://" + req.getServerName()
                + ((req.getServerPort() == 80 || req.getServerPort() == 443) ? "" : ":" + req.getServerPort());
        String chemin = req.getRequestURI();
        int statut = HttpServletResponse.SC_OK;
        String corps;
        if (chemin.equals("/passe")) corps = rendu.salleSeule("passe", base);
        else if (chemin.equals("/futur")) corps = rendu.salleSeule("futur", base);
        else if (chemin.startsWith("/oeuvre/")) {
            Optional<String> o = rendu.oeuvre(chemin.substring("/oeuvre/".length()), base);
            if (o.isPresent()) corps = o.get();
            else { corps = rendu.introuvable(base); statut = HttpServletResponse.SC_NOT_FOUND; }
        } else corps = rendu.accueil(base);

        byte[] octets = corps.getBytes(StandardCharsets.UTF_8);
        res.setStatus(statut);
        res.setContentType("text/plain; charset=utf-8");
        res.setHeader("Vary", "User-Agent, Accept");
        res.setContentLength(octets.length);
        res.getOutputStream().write(octets);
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
}
