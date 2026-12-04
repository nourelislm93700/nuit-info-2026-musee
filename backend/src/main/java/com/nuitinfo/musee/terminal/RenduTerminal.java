package com.nuitinfo.musee.terminal;

import com.nuitinfo.musee.model.Oeuvre;
import com.nuitinfo.musee.service.OeuvreService;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Défi « curl-moi ça » : le même musée, avec les mêmes données (OeuvreService),
 * mis en page en texte brut sur 80 colonnes pour un terminal.
 * Aucune donnée n'est dupliquée : seule la vue change.
 */
@Component
public class RenduTerminal {

    static final int LARGEUR = 80;
    private static final String DOUBLE = "═".repeat(LARGEUR);
    private static final String SIMPLE = "─".repeat(LARGEUR);
    /** GreenSkill JA04 : expression compilée une seule fois. */
    private static final java.util.regex.Pattern ESPACES = java.util.regex.Pattern.compile("\\s+");

    private final OeuvreService service;

    public RenduTerminal(OeuvreService service) {
        this.service = service;
    }

    /** Page d'accueil : en-tête, les deux salles et l'aide. */
    public String accueil(String base) {
        StringBuilder sb = new StringBuilder(8192);
        entete(sb);
        salle(sb, "SALLE 1 · PASSÉ RÉEL · 2006 → 2026", service.lister("passe"));
        salle(sb, "SALLE 2 · FUTUR VU · 2026 → 2046 (œuvres imaginées)", service.lister("futur"));
        aide(sb, base);
        return sb.toString();
    }

    public String salleSeule(String epoque, String base) {
        StringBuilder sb = new StringBuilder(4096);
        entete(sb);
        if ("passe".equals(epoque)) salle(sb, "SALLE 1 · PASSÉ RÉEL · 2006 → 2026", service.lister("passe"));
        else salle(sb, "SALLE 2 · FUTUR VU · 2026 → 2046 (œuvres imaginées)", service.lister("futur"));
        aide(sb, base);
        return sb.toString();
    }

    public Optional<String> oeuvre(String id, String base) {
        return service.trouver(id).map(o -> {
            StringBuilder sb = new StringBuilder(2048);
            entete(sb);
            cartel(sb, o, true);
            aide(sb, base);
            return sb.toString();
        });
    }

    public String introuvable(String base) {
        StringBuilder sb = new StringBuilder(1024);
        entete(sb);
        ligne(sb, centrer("ERREUR 404 · RIEN NE VA PLUS"));
        ligne(sb, centrer("Cette salle a été perdue pendant la Grande Panne."));
        sb.append('\n');
        aide(sb, base);
        return sb.toString();
    }

    // ---------- Mise en page ----------

    private void entete(StringBuilder sb) {
        ligne(sb, DOUBLE);
        ligne(sb, centrer("M U S É E   2 0 4 6"));
        ligne(sb, centrer("Les réussites de l'Humanité, de 2006 à 2046"));
        ligne(sb, centrer("[ terminal de secours · ordinateur d'avant-guerre ]"));
        ligne(sb, DOUBLE);
        sb.append('\n');
    }

    private void salle(StringBuilder sb, String titre, List<Oeuvre> oeuvres) {
        ligne(sb, "▌ " + titre);
        ligne(sb, SIMPLE);
        for (Oeuvre o : oeuvres) cartel(sb, o, false);
        sb.append('\n');
    }

    private void cartel(StringBuilder sb, Oeuvre o, boolean detail) {
        String marque = "futur".equals(o.epoque()) ? " (imaginée)" : "";
        ligne(sb, " " + o.annee() + "  " + o.titre() + marque);
        for (String l : envelopper(o.texte(), LARGEUR - 7)) ligne(sb, "       " + l);
        if (detail) ligne(sb, "       id : " + o.id() + " · époque : " + o.epoque());
        sb.append('\n');
    }

    private void aide(StringBuilder sb, String base) {
        ligne(sb, SIMPLE);
        ligne(sb, " Autres vues :");
        ligne(sb, "   curl -sL " + base + "/passe          salle du passé");
        ligne(sb, "   curl -sL " + base + "/futur          salle du futur");
        ligne(sb, "   curl -sL " + base + "/oeuvre/webb    une œuvre précise");
        ligne(sb, "   curl -sL " + base + "/api/oeuvres    les données brutes (JSON)");
        ligne(sb, " Dans un navigateur, la même adresse affiche le musée complet.");
        ligne(sb, DOUBLE);
    }

    /** Coupe un texte en lignes de largeur maximale sans couper les mots. */
    static List<String> envelopper(String texte, int largeur) {
        List<String> lignes = new ArrayList<>();
        StringBuilder courante = new StringBuilder(largeur);
        for (String mot : ESPACES.split(texte.trim())) {
            int longueur = mot.codePointCount(0, mot.length());
            int actuelle = courante.codePointCount(0, courante.length());
            if (actuelle > 0 && actuelle + 1 + longueur > largeur) {
                lignes.add(courante.toString());
                courante.setLength(0);
            }
            if (courante.length() > 0) courante.append(' ');
            courante.append(mot);
        }
        if (courante.length() > 0) lignes.add(courante.toString());
        return lignes;
    }

    private static String centrer(String texte) {
        int n = texte.codePointCount(0, texte.length());
        int marge = Math.max(0, (LARGEUR - n) / 2);
        return " ".repeat(marge) + texte;
    }

    /** Ajoute une ligne, tronquée par sécurité à 80 caractères. */
    private static void ligne(StringBuilder sb, String texte) {
        int n = texte.codePointCount(0, texte.length());
        if (n > LARGEUR) texte = texte.substring(0, texte.offsetByCodePoints(0, LARGEUR));
        sb.append(texte).append('\n');
    }
}
