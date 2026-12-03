package com.nuitinfo.musee.model;

/**
 * Une œuvre du musée.
 *
 * @param id     identifiant unique (ex. "fusee-reutilisable")
 * @param annee  année de la réussite (2006 à 2046)
 * @param epoque "passe" (2006–2026, réel) ou "futur" (2026–2046, imaginé)
 * @param titre  titre affiché sur le cartel
 * @param texte  deux ou trois phrases d'explication
 */
public record Oeuvre(String id, int annee, String epoque, String titre, String texte) {
}
