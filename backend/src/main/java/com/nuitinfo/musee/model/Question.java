package com.nuitinfo.musee.model;

/**
 * Une question du duel contre MNÉMO : une affirmation sur l'histoire, vraie ou fausse.
 *
 * @param id          identifiant unique (ex. "higgs-2002")
 * @param epoque      "passe" (fait réel) ou "futur" (souvenir de 2046, selon le musée)
 * @param oeuvre      id de l'œuvre du musée liée, ou null
 * @param vrai        true si l'affirmation est exacte
 * @param affirmation la phrase présentée au joueur
 * @param explication ce qu'il faut retenir, affiché après la réponse
 * @param indice      l'indice des archives (coûte un jeton)
 */
public record Question(String id, String epoque, String oeuvre, boolean vrai,
                       String affirmation, String explication, String indice) {
}
