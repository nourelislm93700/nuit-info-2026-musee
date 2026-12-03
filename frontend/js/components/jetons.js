// Jetons de mémoire : la monnaie du musée.
// On en gagne en visitant (engagement) et en apprenant (bonnes réponses au duel),
// on les mise contre MNÉMO ou on les dépense pour consulter les archives.
// Logique seule, sans interface (voir portefeuille.js). Sauvegarde dans le navigateur (localStorage).
(function (global) {
  "use strict";

  const CLE_STOCKAGE = "musee2046.jetons.v1";
  const JETONS_BIENVENUE = 5;
  const TAILLE_HISTORIQUE = 30;

  // Les badges se débloquent tout seuls dès que leur condition est remplie.
  const BADGES = [
    { id: "curieux", nom: "Visiteur curieux", description: "Découvrir 5 œuvres dans la visite guidée",
      test: (e) => e.stats.oeuvres >= 5 },
    { id: "memoire", nom: "Mémoire complète", description: "Découvrir toutes les œuvres du musée",
      test: (e) => Boolean(e.cles["visite-complete"]) },
    { id: "archiviste", nom: "Archiviste", description: "Consulter les archives 3 fois pendant le duel",
      test: (e) => e.stats.archives >= 3 },
    { id: "demasqueur", nom: "Démasqueur", description: "Démasquer 3 bluffs de MNÉMO",
      test: (e) => e.stats.bluffsDemasques >= 3 },
    { id: "esprit-critique", nom: "Esprit critique", description: "Battre MNÉMO dans un duel",
      test: (e) => e.stats.victoires >= 1 },
    { id: "gardien", nom: "Gardien de la mémoire", description: "Gagner 50 jetons au total",
      test: (e) => e.totalGagne >= 50 },
  ];

  function etatVide() {
    return {
      version: 1,
      solde: 0,
      totalGagne: 0,
      cles: {},     // récompenses uniques déjà touchées, ex. { "oeuvre:higgs": true }
      stats: { oeuvres: 0, connaissances: 0, archives: 0, bluffsDemasques: 0, parties: 0, victoires: 0 },
      badges: {},   // id du badge -> date d'obtention
      historique: [], // { date, delta, raison }, le plus récent en premier
    };
  }

  // localStorage peut être absent, plein ou interdit (navigation privée) : on retombe sur la mémoire.
  function stockageNavigateur() {
    try {
      const s = global.localStorage;
      const test = "__musee2046__";
      s.setItem(test, test);
      s.removeItem(test);
      return s;
    } catch {
      const memoire = {};
      return {
        getItem: (k) => (k in memoire ? memoire[k] : null),
        setItem: (k, v) => { memoire[k] = String(v); },
        removeItem: (k) => { delete memoire[k]; },
      };
    }
  }

  function entierPositif(n) {
    const v = Math.floor(Number(n));
    return Number.isFinite(v) && v > 0 ? v : 0;
  }

  /**
   * Crée un portefeuille. Les options servent surtout aux tests :
   * stockage (getItem/setItem/removeItem) et maintenant() (horloge).
   */
  function creerPortefeuille({ stockage = stockageNavigateur(), maintenant = () => Date.now() } = {}) {
    let etat = charger();
    const abonnes = new Set();

    function charger() {
      try {
        const brut = JSON.parse(stockage.getItem(CLE_STOCKAGE));
        if (brut && brut.version === 1) {
          const base = etatVide();
          return { ...base, ...brut, stats: { ...base.stats, ...brut.stats } };
        }
      } catch { /* sauvegarde illisible : on repart de zéro */ }
      return etatVide();
    }

    function sauver() {
      try { stockage.setItem(CLE_STOCKAGE, JSON.stringify(etat)); } catch { /* quota plein : tant pis */ }
    }

    function emettre(evenement) {
      for (const fn of abonnes) {
        try { fn(evenement, api); } catch (err) { console.error(err); }
      }
    }

    function noter(delta, raison) {
      etat.historique.unshift({ date: maintenant(), delta, raison });
      etat.historique.length = Math.min(etat.historique.length, TAILLE_HISTORIQUE);
    }

    function verifierBadges() {
      for (const b of BADGES) {
        if (!etat.badges[b.id] && b.test(etat)) {
          etat.badges[b.id] = maintenant();
          emettre({ type: "badge", badge: { id: b.id, nom: b.nom, description: b.description } });
        }
      }
    }

    function apresChangement(evenement) {
      sauver();
      if (evenement) emettre(evenement);
      verifierBadges();
      sauver();
      emettre({ type: "change" });
    }

    const api = {
      solde: () => etat.solde,
      totalGagne: () => etat.totalGagne,
      stats: () => ({ ...etat.stats }),
      historique: () => etat.historique.map((h) => ({ ...h })),
      aDeja: (cle) => Boolean(etat.cles[cle]),

      /**
       * Ajoute n jetons. Renvoie le nombre réellement ajouté.
       * options.discret : pas de notification (quand l'écran affiche déjà le gain, comme dans le duel).
       */
      gagner(n, raison = "", { discret = false } = {}) {
        const v = entierPositif(n);
        if (!v) return 0;
        etat.solde += v;
        etat.totalGagne += v;
        noter(v, raison);
        apresChangement({ type: "gain", delta: v, raison, discret });
        return v;
      },

      /** Retire n jetons si le solde suffit. Renvoie true si c'est fait. */
      depenser(n, raison = "") {
        const v = entierPositif(n);
        if (!v) return true;
        if (v > etat.solde) return false;
        etat.solde -= v;
        noter(-v, raison);
        apresChangement({ type: "depense", delta: -v, raison });
        return true;
      },

      /** Récompense versée une seule fois par clé (ex. "oeuvre:higgs"). Renvoie true la première fois. */
      recompenseUnique(cle, n, raison = "", options = {}) {
        if (!cle || etat.cles[cle]) return false;
        etat.cles[cle] = true;
        if (cle.startsWith("oeuvre:")) etat.stats.oeuvres += 1;
        if (cle.startsWith("savoir:")) etat.stats.connaissances += 1;
        if (entierPositif(n)) api.gagner(n, raison, options);
        else apresChangement(null);
        return true;
      },

      /** Incrémente un compteur (archives, bluffsDemasques, parties, victoires…). */
      compter(nom, n = 1) {
        if (!(nom in etat.stats)) return;
        etat.stats[nom] += entierPositif(n);
        apresChangement(null);
      },

      /** Liste de tous les badges, obtenus ou non. */
      badges: () => BADGES.map((b) => ({
        id: b.id, nom: b.nom, description: b.description,
        obtenu: Boolean(etat.badges[b.id]), date: etat.badges[b.id] || null,
      })),

      /** Abonnement aux événements : gain, depense, badge, change. Renvoie la fonction de désabonnement. */
      ecouter(fn) {
        abonnes.add(fn);
        return () => abonnes.delete(fn);
      },

      /** Remet tout à zéro (avec les jetons de bienvenue). */
      reinitialiser() {
        etat = etatVide();
        api.bienvenue();
      },

      /** Les jetons de bienvenue, versés une seule fois. */
      bienvenue() {
        return api.recompenseUnique("bienvenue", JETONS_BIENVENUE, "Jetons de bienvenue");
      },
    };

    return api;
  }

  const exportes = { creerPortefeuille, BADGES, JETONS_BIENVENUE };
  if (typeof module !== "undefined" && module.exports) module.exports = exportes;
  else {
    global.MuseeJetons = exportes;
    global.Jetons = creerPortefeuille();
  }
})(typeof window !== "undefined" ? window : globalThis);
