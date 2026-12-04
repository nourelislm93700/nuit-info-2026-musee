package com.nuitinfo.musee.terminal;

import java.util.ArrayList;
import java.util.List;
import java.util.regex.Pattern;

/** Petit moteur de mise en page terminal : 80 colonnes, couleurs ANSI reprises de la palette du site. */
final class Ecran {

    static final int LARGEUR = 80;
    /** GreenSkill JA04 : regex compilée une seule fois. */
    private static final Pattern ESPACES = Pattern.compile("\\s+");

    static final String RESET = "\u001B[0m";
    static final String GRAS = "\u001B[1m";
    static final String PASSE = "\u001B[38;5;172m";   // #b8782a
    static final String FUTUR = "\u001B[38;5;37m";    // #0b6e6c
    static final String GLITCH = "\u001B[38;5;168m";  // #d6336c
    static final String DOUX = "\u001B[38;5;245m";    // #5c566b

    private final StringBuilder sb = new StringBuilder();

    Ecran ligne(String texte) {
        sb.append(texte).append('\n');
        return this;
    }

    Ecran ligne(String couleur, String texte) {
        return ligne(couleur + texte + RESET);
    }

    Ecran vide() {
        return ligne("");
    }

    Ecran centre(String couleur, String texte) {
        return ligne(couleur, " ".repeat(Math.max(0, (LARGEUR - texte.length()) / 2)) + texte);
    }

    Ecran trait(String couleur, char c) {
        return ligne(couleur, String.valueOf(c).repeat(LARGEUR));
    }

    Ecran paragraphe(String couleur, int retrait, String texte) {
        for (String l : couper(texte, LARGEUR - retrait)) ligne(couleur, " ".repeat(retrait) + l);
        return this;
    }

    /** Titre encadré sur toute la largeur. */
    Ecran cadre(String couleur, String titre) {
        int interieur = LARGEUR - 2;
        titre = tronquer(titre, interieur - 2);
        int gauche = (interieur - titre.length()) / 2;
        ligne(couleur, "╔" + "═".repeat(interieur) + "╗");
        ligne(couleur + "║" + RESET + GRAS + " ".repeat(gauche) + titre
                + " ".repeat(interieur - gauche - titre.length()) + RESET + couleur + "║" + RESET);
        return ligne(couleur, "╚" + "═".repeat(interieur) + "╝");
    }

    /** Une commande dans une liste : chemin en couleur, description à droite. */
    Ecran commande(String chemin, String description) {
        return ligne("  " + FUTUR + GRAS + completer(chemin, 24) + RESET + description);
    }

    @Override
    public String toString() {
        return sb.toString();
    }

    static String completer(String s, int largeur) {
        return s.length() >= largeur ? s : s + " ".repeat(largeur - s.length());
    }

    static String tronquer(String s, int largeur) {
        return s.length() <= largeur ? s : s.substring(0, largeur - 1) + "…";
    }

    static String barre(String couleur, int pleins, int total) {
        return couleur + "█".repeat(pleins) + DOUX + "░".repeat(total - pleins) + RESET;
    }

    /** Retour à la ligne sur les mots, sans dépasser la largeur. */
    static List<String> couper(String texte, int largeur) {
        List<String> lignes = new ArrayList<>();
        StringBuilder ligne = new StringBuilder();
        for (String mot : ESPACES.split(texte.trim())) {
            mot = tronquer(mot, largeur);
            if (ligne.length() > 0 && ligne.length() + 1 + mot.length() > largeur) {
                lignes.add(ligne.toString());
                ligne.setLength(0);
            }
            if (ligne.length() > 0) ligne.append(' ');
            ligne.append(mot);
        }
        if (ligne.length() > 0) lignes.add(ligne.toString());
        return lignes;
    }
}
