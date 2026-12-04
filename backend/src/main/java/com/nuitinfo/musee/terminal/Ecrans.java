package com.nuitinfo.musee.terminal;

import com.nuitinfo.musee.model.Oeuvre;
import com.nuitinfo.musee.service.OeuvreService;
import com.nuitinfo.musee.service.VoteService;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

import static com.nuitinfo.musee.terminal.Ecran.*;

/** Les écrans de la version terminal du musée. Mêmes données que le site (OeuvreService, VoteService). */
@Component
class Ecrans {

    private static final String[][] LETTRES_MUSEE = {
            {" __  __ ", "|  \\/  |", "| |\\/| |", "| |  | |", "|_|  |_|"},
            {" _   _ ", "| | | |", "| | | |", "| |_| |", " \\___/ "},
            {" ____  ", "/ ___| ", "\\___ \\ ", " ___) |", "|____/ "},
            {" _____ ", "| ____|", "|  _|  ", "| |___ ", "|_____|"},
            {" _____ ", "| ____|", "|  _|  ", "| |___ ", "|_____|"},
    };
    private static final String[][] LETTRES_2046 = {
            {" ____  ", "|___ \\ ", "  __) |", " / __/ ", "|_____|"},
            {"  ___  ", " / _ \\ ", "| | | |", "| |_| |", " \\___/ "},
            {" _  _   ", "| || |  ", "| || |_ ", "|__   _|", "   |_|  "},
            {"  __   ", " / /_  ", "| '_ \\ ", "| (_) |", " \\___/ "},
    };

    private final OeuvreService oeuvres;
    private final VoteService votes;

    Ecrans(OeuvreService oeuvres, VoteService votes) {
        this.oeuvres = oeuvres;
        this.votes = votes;
    }

    /* ---------- Accueil ---------- */
    String accueil(String base) {
        List<Oeuvre> toutes = oeuvres.lister(null);
        long passe = toutes.stream().filter(this::estPasse).count();
        Ecran e = new Ecran();
        banniere(e);
        e.vide()
                .centre(DOUX, "M U S É E   2 0 4 6")
                .centre(GRAS, "Les réussites de l'Humanité, de 2006 à 2046")
                .vide()
                .ligne("  De retour de 2046, nous avons vu une humanité qui a appris à mieux vivre.")
                .ligne("  Ses réussites : " + passe + " réelles (2006-2026), " + (toutes.size() - passe)
                        + " imaginées (2026-2046).")
                .ligne("  Visitez, votez pour vos œuvres préférées : aidez ce futur à arriver.")
                .vide()
                .ligne(GLITCH + GRAS, "  COMMANDES")
                .ligne(DOUX, "  " + "─".repeat(LARGEUR - 4))
                .commande("/frise", "La frise du temps, de 2006 à 2046")
                .commande("/passe", "Salle 1 : le passé réel (2006-2026)")
                .commande("/futur", "Salle 2 : le futur vu (2026-2046)")
                .commande("/oeuvre/{id}", "Le cartel d'une œuvre (ex. /oeuvre/fusee)")
                .commande("/visite/1", "La visite guidée, œuvre par œuvre")
                .commande("/top", "Le classement des œuvres préférées")
                .commande("-d \"id={id}\" /vote", "Voter pour une œuvre (visible sur le site)")
                .commande("/voyage", "Le voyage vers 2046 (animation)")
                .commande("/aide", "Cet écran")
                .ligne(DOUX, "  " + "─".repeat(LARGEUR - 4))
                .ligne(DOUX, "  Exemples :")
                .ligne("    curl " + base + "/frise")
                .ligne("    curl -d \"id=fusee\" " + base + "/vote")
                .vide();
        return e.toString();
    }

    private void banniere(Ecran e) {
        int largeur = largeur(LETTRES_MUSEE) + 3 + largeur(LETTRES_2046);
        String marge = " ".repeat((LARGEUR - largeur) / 2);
        e.vide();
        for (int i = 0; i < 5; i++) {
            String couleur2046 = i < 3 ? FUTUR : GLITCH; // le bas de 2046 « s'efface »
            e.ligne(marge + PASSE + GRAS + rangee(LETTRES_MUSEE, i) + "   "
                    + couleur2046 + rangee(LETTRES_2046, i) + RESET);
        }
    }

    private static String rangee(String[][] lettres, int i) {
        StringBuilder sb = new StringBuilder();
        for (String[] l : lettres) sb.append(l[i]);
        return sb.toString();
    }

    private static int largeur(String[][] lettres) {
        return rangee(lettres, 0).length();
    }

    /* ---------- Frise ---------- */
    String frise() {
        // Colonnes : année (4) | salle (6) | titre (54) | votes (3) = 80 avec les bordures.
        Ecran e = new Ecran().cadre(GLITCH, "LA FRISE DU TEMPS · 2006 → 2046").vide();
        String haut = "┌" + "─".repeat(6) + "┬" + "─".repeat(8) + "┬" + "─".repeat(56) + "┬" + "─".repeat(5) + "┐";
        String milieu = haut.replace('┌', '├').replace('┬', '┼').replace('┐', '┤');
        String bas = haut.replace('┌', '└').replace('┬', '┴').replace('┐', '┘');
        e.ligne(DOUX, haut)
                .ligne(DOUX + "│ " + RESET + GRAS + "AN  " + RESET + DOUX + " │ " + RESET + GRAS + "SALLE "
                        + RESET + DOUX + " │ " + RESET + GRAS + completer("ŒUVRE", 54) + RESET + DOUX + " │ "
                        + RESET + GLITCH + " ♥ " + RESET + DOUX + " │" + RESET)
                .ligne(DOUX, milieu);
        boolean basculePlacee = false;
        for (Oeuvre o : oeuvres.lister(null)) {
            if (!basculePlacee && !estPasse(o)) {
                String txt = "2026 · AUJOURD'HUI · les souvenirs s'effacent";
                int g = (78 - txt.length()) / 2;
                e.ligne(DOUX, milieu)
                        .ligne(DOUX + "│" + RESET + GLITCH + GRAS + " ".repeat(g) + txt
                                + " ".repeat(78 - g - txt.length()) + RESET + DOUX + "│" + RESET)
                        .ligne(DOUX, milieu);
                basculePlacee = true;
            }
            String couleur = couleur(o);
            e.ligne(DOUX + "│ " + RESET + couleur + GRAS + o.annee() + RESET + DOUX + " │ " + RESET
                    + couleur + (estPasse(o) ? "passé " : "futur ") + RESET + DOUX + " │ " + RESET
                    + completer(tronquer(o.titre(), 54), 54) + DOUX + " │ " + RESET
                    + String.format("%3d", votes.votes(o.id())) + DOUX + " │" + RESET);
        }
        e.ligne(DOUX, bas).vide()
                .ligne(DOUX, "  Détail d'une œuvre : /oeuvre/{id}   ·   Visite guidée : /visite/1")
                .vide();
        return e.toString();
    }

    /* ---------- Salles ---------- */
    Optional<String> salle(String epoque) {
        if (!epoque.equals("passe") && !epoque.equals("futur")) return Optional.empty();
        boolean passe = epoque.equals("passe");
        String couleur = passe ? PASSE : FUTUR;
        Ecran e = new Ecran()
                .cadre(couleur, passe ? "SALLE 1 · LE PASSÉ RÉEL · 2006 → 2026" : "SALLE 2 · LE FUTUR VU · 2026 → 2046")
                .paragraphe(DOUX, 2, passe
                        ? "Des découvertes et des inventions qui ont vraiment eu lieu, et qui ont rendu le futur possible."
                        : "Ce que nous avons vu en 2046. Ces œuvres sont imaginées : à vous de les rendre réelles.")
                .vide();
        for (Oeuvre o : oeuvres.lister(epoque)) {
            e.ligne("  " + couleur + GRAS + "[" + o.annee() + "] " + RESET + GRAS + tronquer(o.titre(), 56) + RESET
                    + GLITCH + "  ♥ " + votes.votes(o.id()) + RESET);
            e.paragraphe("", 4, o.texte());
            e.ligne(DOUX, "    → /oeuvre/" + o.id());
            e.vide();
        }
        e.ligne(DOUX, "  Autre salle : /" + (passe ? "futur" : "passe") + "   ·   Accueil : /aide").vide();
        return Optional.of(e.toString());
    }

    /* ---------- Cartel d'une œuvre ---------- */
    Optional<String> oeuvre(String id) {
        return oeuvres.trouver(id).map(o -> {
            String couleur = couleur(o);
            int n = votes.votes(o.id());
            return new Ecran()
                    .cadre(couleur, o.annee() + " · " + o.titre())
                    .ligne(couleur, estPasse(o) ? "  Salle 1 · passé réel" : "  Salle 2 · futur vu · œuvre imaginée")
                    .vide()
                    .paragraphe("", 2, o.texte())
                    .vide()
                    .ligne("  " + GLITCH + "♥ " + n + " vote" + (n > 1 ? "s" : "") + RESET)
                    .vide()
                    .commande("-d \"id=" + o.id() + "\" /vote", "Voter pour cette œuvre")
                    .commande("/" + o.epoque(), "Retour à la salle")
                    .commande("/visite/" + (index(o) + 1), "La retrouver dans la visite guidée")
                    .vide()
                    .toString();
        });
    }

    /* ---------- Visite guidée ---------- */
    Optional<String> visite(int position) {
        List<Oeuvre> toutes = oeuvres.lister(null);
        if (position < 1 || position > toutes.size()) return Optional.empty();
        Oeuvre o = toutes.get(position - 1);
        String couleur = couleur(o);
        int pleins = position * 60 / toutes.size();
        Ecran e = new Ecran()
                .cadre(couleur, "VISITE GUIDÉE · ŒUVRE " + position + " / " + toutes.size())
                .ligne("  [" + barre(couleur, pleins, 60) + "] " + position + "/" + toutes.size())
                .vide()
                .ligne("  " + couleur + GRAS + o.annee() + RESET + DOUX
                        + (estPasse(o) ? "  · passé réel" : "  · futur vu, œuvre imaginée") + RESET)
                .ligne(GRAS, "  " + tronquer(o.titre(), 76))
                .vide()
                .paragraphe("", 2, o.texte())
                .vide();
        String prec = position > 1 ? "◀ /visite/" + (position - 1) : "";
        String suiv = position < toutes.size() ? "/visite/" + (position + 1) + " ▶" : "Fin de la visite · /top";
        e.ligne("  " + FUTUR + GRAS + completer(prec, 38) + RESET
                + " ".repeat(Math.max(0, 38 - suiv.length())) + FUTUR + GRAS + suiv + RESET).vide();
        return Optional.of(e.toString());
    }

    /* ---------- Classement ---------- */
    String top() {
        List<Oeuvre> classees = new ArrayList<>(oeuvres.lister(null));
        classees.sort(Comparator.comparingInt((Oeuvre o) -> -votes.votes(o.id())).thenComparingInt(Oeuvre::annee));
        Ecran e = new Ecran().cadre(GLITCH, "♥ LES ŒUVRES PRÉFÉRÉES DES VISITEURS ♥").vide();
        classement(e, classees, classees.size());
        return e.toString();
    }

    private void classement(Ecran e, List<Oeuvre> classees, int combien) {
        int max = classees.stream().mapToInt(o -> votes.votes(o.id())).max().orElse(0);
        if (max == 0) {
            e.ligne("  Aucun vote pour l'instant. Soyez le premier :")
                    .ligne(FUTUR + GRAS, "    curl -d \"id=fusee\" <adresse>/vote").vide();
            return;
        }
        for (int i = 0; i < Math.min(combien, classees.size()); i++) {
            Oeuvre o = classees.get(i);
            int n = votes.votes(o.id());
            e.ligne(String.format("%3d. ", i + 1) + completer(tronquer(o.titre(), 38), 38) + " "
                    + barre(couleur(o), n * 30 / max, 30) + String.format(" %4d", n));
        }
        e.vide();
    }

    /* ---------- Vote ---------- */
    String voteMode() {
        Ecran e = new Ecran().cadre(GLITCH, "VOTER POUR UNE ŒUVRE")
                .ligne("  Envoyez l'identifiant de l'œuvre avec -d :")
                .ligne(FUTUR + GRAS, "    curl -d \"id=fusee\" <adresse>/vote")
                .vide()
                .ligne(DOUX, "  Identifiants disponibles :");
        for (Oeuvre o : oeuvres.lister(null)) {
            e.ligne("  " + couleur(o) + completer(o.id(), 16) + RESET + tronquer(o.titre(), 60));
        }
        return e.vide().toString();
    }

    Optional<String> voter(String id) {
        return oeuvres.trouver(id).map(o -> {
            int n = votes.voter(o.id());
            List<Oeuvre> classees = new ArrayList<>(oeuvres.lister(null));
            classees.sort(Comparator.comparingInt((Oeuvre x) -> -votes.votes(x.id())).thenComparingInt(Oeuvre::annee));
            Ecran e = new Ecran().cadre(GLITCH, "♥ MERCI POUR VOTRE VOTE ♥")
                    .paragraphe("", 2, "« " + o.titre() + " » a maintenant " + n + " vote" + (n > 1 ? "s" : "") + ".")
                    .paragraphe(DOUX, 2, "Votre vote est déjà visible sur le site, sur le cartel de l'œuvre.")
                    .vide()
                    .ligne(GRAS, "  Le podium :");
            classement(e, classees, 3);
            return e.ligne(DOUX, "  Classement complet : /top").vide().toString();
        });
    }

    /* ---------- Voyage (animation) ---------- */
    List<String> voyageImages() {
        List<String> images = new ArrayList<>();
        for (int an = 2026; an <= 2046; an++) {
            String couleur = an % 2 == 0 ? FUTUR : GLITCH;
            images.add("\r  " + couleur + GRAS + "Voyage temporel " + RESET
                    + "[" + barre(couleur, (an - 2026) * 2, 40) + "] " + couleur + GRAS + an + RESET);
        }
        return images;
    }

    String voyageFin() {
        return "\n\n" + new Ecran()
                .centre(FUTUR + GRAS, "Bienvenue en 2046.")
                .centre(DOUX, "Voici ce que nous avons vu : /futur")
                .vide();
    }

    /* ---------- 404 ---------- */
    String introuvable(String chemin) {
        return new Ecran().cadre(GLITCH, "404 · CE SOUVENIR S'EST EFFACÉ")
                .paragraphe("", 2, "Le chemin " + tronquer(chemin, 50) + " n'existe pas dans le musée.")
                .ligne(DOUX, "  La liste des commandes : /aide")
                .vide()
                .toString();
    }

    /* ---------- Outils ---------- */
    private boolean estPasse(Oeuvre o) {
        return "passe".equals(o.epoque());
    }

    private String couleur(Oeuvre o) {
        return estPasse(o) ? PASSE : FUTUR;
    }

    private int index(Oeuvre o) {
        return oeuvres.lister(null).indexOf(o);
    }
}
