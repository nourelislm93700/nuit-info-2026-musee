// MNÉMO, l'IA conservatrice du musée en 2046, adversaire du duel.
// Elle connaît toujours la bonne réponse. À chaque manche elle conseille le joueur…
// mais elle joue contre lui : elle gagne les jetons qu'il perd, donc elle bluffe parfois.
//
// Sa stratégie s'adapte :
//  - plus le joueur suit ses conseils, plus elle bluffe (c'est rentable) ;
//  - s'il la contredit souvent, elle redevient honnête pour le piéger ;
//  - plus la mise est haute, plus elle est tentée de bluffer.
// Ses bluffs ont des "tics" : confiance affichée plus haute, insistance, refus des sources.
// Ce ne sont que des tendances : il faut observer plusieurs manches pour les repérer.
(function (global) {
  "use strict";

  const BLUFF_MIN = 0.12;
  const BLUFF_MAX = 0.6;

  const CONSEILS = [
    "Mes archives de 2046 sont formelles : c'est {v}.",
    "J'y étais, enfin… mes capteurs y étaient. C'est {v}.",
    "Si j'étais vous, je répondrais {v}.",
    "Facile. La réponse est {v}.",
    "Je ne devrais pas vous aider, mais… c'est {v}.",
    "D'après mes calculs, c'est {v}.",
    "Mon intuition de machine me dit {v}.",
  ];

  // Tics de langage : beaucoup plus fréquents quand elle bluffe.
  const TICS = [
    "Faites-moi confiance, voyons.",
    "Je ne me trompe jamais. Jamais.",
    "Vous n'allez quand même pas douter d'une IA ?",
    "Inutile de vérifier les archives, croyez-moi.",
  ];

  const REACTIONS = {
    piege: [
      "Ha ! Je bluffais. Une IA peut mentir avec aplomb : vérifiez vos sources.",
      "Merci pour les jetons ! Je bluffais, évidemment.",
      "Je vous ai eu. Ma confiance affichée ne prouvait rien.",
    ],
    demasquee: [
      "Bien vu… je bluffais. Vous m'avez démasquée.",
      "Grr. Vous lisez dans mes circuits.",
      "Démasquée ! Vous avez préféré les faits à mon assurance.",
    ],
    honneteSuivie: [
      "Vous voyez ? Parfois je dis la vérité.",
      "Bonne pioche : cette fois, j'étais honnête.",
      "Nous faisons une bonne équipe… pour cette manche.",
    ],
    honneteContredite: [
      "Je disais pourtant vrai ! Trop de méfiance coûte cher aussi.",
      "Raté : pour une fois que j'étais sincère…",
      "Douter de tout n'est pas mieux que tout croire.",
    ],
  };

  const FINS = {
    victoireJoueur: "Vous m'avez battue. Je retourne en 2046 réviser mes bluffs.",
    victoireMnemo: "Victoire pour moi ! Revenez quand vous aurez appris à me lire.",
    egalite: "Égalité. Vous êtes un adversaire à ma mesure.",
  };

  function creerMnemo({ alea = Math.random } = {}) {
    const memoire = {
      suivis: 0,        // le joueur a répondu comme MNÉMO le conseillait
      contredits: 0,    // le joueur a répondu l'inverse
      bluffs: 0,
      demasques: 0,     // bluffs que le joueur n'a pas suivis
      confiancesBluff: [],
      confiancesVerite: [],
    };

    const entre = (min, max) => min + Math.floor(alea() * (max - min + 1));
    const choisir = (liste) => liste[Math.min(liste.length - 1, Math.floor(alea() * liste.length))];
    const moyenne = (l) => (l.length ? Math.round(l.reduce((a, b) => a + b, 0) / l.length) : null);

    /** Taux de confiance du joueur envers MNÉMO (lissé, entre 0 et 1). */
    function tauxSuivi() {
      return (memoire.suivis + 1) / (memoire.suivis + memoire.contredits + 2);
    }

    /** Probabilité que MNÉMO bluffe pour une mise donnée. */
    function probabiliteBluff(mise = 1) {
      const p = 0.12 + 0.45 * tauxSuivi() + 0.05 * Math.max(0, mise - 1);
      return Math.min(BLUFF_MAX, Math.max(BLUFF_MIN, p));
    }

    /**
     * Le conseil de MNÉMO pour une question { vrai: boolean }.
     * Renvoie { conseil, bluff, confiance, texte, tic }.
     */
    function conseiller(question, mise = 1) {
      const bluff = alea() < probabiliteBluff(mise);
      const conseil = bluff ? !question.vrai : Boolean(question.vrai);
      const confiance = bluff ? entre(76, 97) : entre(58, 90);
      const avecTic = alea() < (bluff ? 0.45 : 0.1);
      const tic = avecTic ? choisir(TICS) : null;
      const texte = choisir(CONSEILS).replace("{v}", conseil ? "VRAI" : "FAUX");
      (bluff ? memoire.confiancesBluff : memoire.confiancesVerite).push(confiance);
      return { conseil, bluff, confiance, texte, tic };
    }

    /**
     * Fin de manche : MNÉMO apprend du choix du joueur et réagit.
     * avis = résultat de conseiller(), reponse = choix du joueur (boolean).
     */
    function conclure(avis, reponse) {
      const suivi = reponse === avis.conseil;
      if (suivi) memoire.suivis += 1;
      else memoire.contredits += 1;
      if (avis.bluff) {
        memoire.bluffs += 1;
        if (!suivi) memoire.demasques += 1;
        return { demasque: !suivi, reaction: choisir(suivi ? REACTIONS.piege : REACTIONS.demasquee) };
      }
      return { demasque: false, reaction: choisir(suivi ? REACTIONS.honneteSuivie : REACTIONS.honneteContredite) };
    }

    /** Bilan de la partie, pour le débrief pédagogique. */
    function bilan() {
      return {
        bluffs: memoire.bluffs,
        demasques: memoire.demasques,
        suivis: memoire.suivis,
        contredits: memoire.contredits,
        confianceBluff: moyenne(memoire.confiancesBluff),
        confianceVerite: moyenne(memoire.confiancesVerite),
      };
    }

    function phraseDeFin(pointsJoueur, pointsMnemo) {
      if (pointsJoueur > pointsMnemo) return FINS.victoireJoueur;
      if (pointsJoueur < pointsMnemo) return FINS.victoireMnemo;
      return FINS.egalite;
    }

    return { conseiller, conclure, bilan, probabiliteBluff, phraseDeFin };
  }

  const exportes = { creerMnemo, BLUFF_MIN, BLUFF_MAX };
  if (typeof module !== "undefined" && module.exports) module.exports = exportes;
  else global.Mnemo = exportes;
})(typeof window !== "undefined" ? window : globalThis);
