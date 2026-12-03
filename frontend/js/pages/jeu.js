// Le duel de MNÉMO : vrai ou faux sur l'histoire, contre une IA qui conseille, bluffe et joue contre vous.
// Questions : API Spring Boot (GET /api/questions) ou, en secours, js/questions.js.
// Jetons : window.Jetons (components/jetons.js). Adversaire : window.Mnemo (components/mnemo.js).
(function () {
  "use strict";

  const J = window.Jetons;
  const racine = document.getElementById("duel");
  if (!J || !window.Mnemo || !racine) return;

  const API_URL = "/api/questions";
  const MANCHES = 5;
  const MISES = [1, 2, 3];
  const BONUS_BLUFF = 1;
  const BONUS_SAVOIR = 1;
  const BONUS_VICTOIRE = 3;
  const PRIX_ARCHIVES = 1;
  const DELAI_REFLEXION = 700;

  const $ = (sel) => racine.querySelector(sel);
  const pluriel = (n, mot) => `${n} ${mot}${Math.abs(n) > 1 ? "s" : ""}`;
  const signe = (n) => (n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : "0");

  function creer(tag, attrs = {}, enfants = []) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") el.textContent = v;
      else if (k === "class") el.className = v;
      else if (k === "onclick") el.addEventListener("click", v);
      else if (v === true) el.setAttribute(k, "");
      else if (v !== false && v !== null && v !== undefined) el.setAttribute(k, v);
    }
    for (const e of [].concat(enfants)) if (e !== null && e !== undefined && e !== false) el.append(e);
    return el;
  }

  // replaceChildren() écrirait « null » en toutes lettres : on écarte les enfants vides.
  function remplir(el, ...enfants) {
    el.replaceChildren(...enfants.filter((e) => e !== null && e !== undefined && e !== false));
  }

  function melanger(liste) {
    const l = [...liste];
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  }

  async function chargerQuestions() {
    if (location.protocol === "file:") return window.QUESTIONS || [];
    try {
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(res.status);
      const data = await res.json();
      if (Array.isArray(data) && data.length) return data;
      throw new Error("vide");
    } catch {
      return window.QUESTIONS || [];
    }
  }

  /* ---------- Squelette ---------- */
  racine.replaceChildren(
    creer("div", { class: "duel-score", hidden: true }, [
      creer("p", { class: "camp camp-joueur" }, [creer("span", { text: "Vous" }), creer("strong", { id: "duel-pts-joueur", text: "0" })]),
      creer("p", { class: "annee duel-manche", id: "duel-manche" }),
      creer("p", { class: "camp camp-mnemo" }, [creer("span", { text: "MNÉMO" }), creer("strong", { id: "duel-pts-mnemo", text: "0" })]),
    ]),
    creer("div", { class: "duel-plateau" }, [
      creer("div", { class: "carte-question", id: "duel-carte" }),
      creer("aside", { class: "mnemo-panneau", "aria-label": "MNÉMO, votre adversaire" }, [
        creer("div", { class: "mnemo-tete" }, [
          creer("div", { class: "mnemo-avatar", id: "duel-avatar", "aria-hidden": "true" }, [creer("span", { class: "mnemo-oeil" })]),
          creer("div", {}, [
            creer("p", { class: "mnemo-nom", text: "MNÉMO" }),
            creer("p", { class: "mnemo-role", text: "IA conservatrice · 2046" }),
          ]),
        ]),
        creer("div", { class: "bulle", id: "duel-bulle", "aria-live": "polite" }),
        creer("div", { class: "confiance", id: "duel-confiance", hidden: true }),
      ]),
    ]),
    creer("div", { class: "duel-zone", id: "duel-zone" }),
  );

  let banque = [];
  let charge = false;
  let partie = null;

  /* ---------- Affichage commun ---------- */
  function parler(texte, { tic = null, humeur = "" } = {}) {
    const bulle = $("#duel-bulle");
    const morceaux = texte.split(/(VRAI|FAUX)/).map((m) =>
      m === "VRAI" || m === "FAUX" ? creer("strong", { class: `verdict-${m.toLowerCase()}`, text: m }) : m);
    remplir(bulle, creer("p", {}, morceaux), tic ? creer("p", { class: "tic", text: tic }) : null);
    $("#duel-avatar").className = `mnemo-avatar ${humeur}`.trim();
  }

  function reflechir() {
    remplir($("#duel-bulle"), creer("p", { class: "reflexion", "aria-label": "MNÉMO réfléchit" }, [
      creer("span", { "aria-hidden": "true" }), creer("span", { "aria-hidden": "true" }), creer("span", { "aria-hidden": "true" }),
    ]));
    $("#duel-avatar").className = "mnemo-avatar pense";
  }

  function montrerConfiance(pourcent) {
    const zone = $("#duel-confiance");
    if (pourcent === null) { zone.hidden = true; return; }
    zone.hidden = false;
    remplir(zone,
      creer("p", {}, ["Confiance affichée ", creer("strong", { text: `${pourcent}\u202f%` })]),
      creer("div", { class: "jauge", "aria-hidden": "true" }, [creer("span", { style: `width:${pourcent}%` })]),
    );
  }

  function majScore() {
    const score = racine.querySelector(".duel-score");
    score.hidden = !partie;
    if (!partie) return;
    $("#duel-pts-joueur").textContent = String(partie.points.joueur);
    $("#duel-pts-mnemo").textContent = String(partie.points.mnemo);
    const n = Math.min(partie.index + 1, partie.questions.length);
    $("#duel-manche").textContent = `Manche ${n} / ${partie.questions.length}${partie.entrainement ? " · entraînement" : ""}`;
  }

  function carteQuestion(q, { verite = null } = {}) {
    const futur = q.epoque === "futur";
    const carte = $("#duel-carte");
    carte.className = `carte-question ${futur ? "futur" : "passe"}`;
    remplir(carte,
      creer("p", { class: "etiquette", text: futur ? "Souvenir de 2046 · selon le musée" : "Passé réel" }),
      creer("p", { class: "consigne", text: "Vrai ou faux ?" }),
      creer("p", { class: "affirmation", id: "duel-affirmation", tabindex: "-1", text: q.affirmation }),
      verite === null ? null : creer("p", { class: `tampon ${verite ? "tampon-vrai" : "tampon-faux"}`, text: verite ? "Vrai" : "Faux" }),
      partie && partie.manche.archives
        ? creer("div", { class: "archives" }, [creer("p", { class: "annee", text: "Archives du musée" }), creer("p", { text: q.indice })])
        : null,
    );
  }

  function zone(...enfants) {
    remplir($("#duel-zone"), ...enfants);
  }

  /* ---------- Accueil ---------- */
  function accueil() {
    partie = null;
    majScore();
    montrerConfiance(null);
    const solde = J.solde();
    const carte = $("#duel-carte");
    carte.className = "carte-question regles";
    remplir(carte,
      creer("p", { class: "consigne", text: `Règles · ${MANCHES} manches` }),
      creer("ol", { class: "regles-liste" }, [
        creer("li", { text: "Une affirmation sur l'histoire s'affiche. Vous misez 1 à 3 jetons." }),
        creer("li", { text: "MNÉMO vous donne son avis. Elle connaît toujours la vérité… mais elle peut bluffer." }),
        creer("li", { text: "Répondez VRAI ou FAUX. Les archives donnent un indice fiable, pour 1 jeton." }),
      ]),
      creer("p", { class: "gains" }, [
        "Bonne réponse : ", creer("strong", { text: "mise doublée" }),
        ". Bluff démasqué : ", creer("strong", { text: "+1" }),
        ". Nouvelle connaissance : ", creer("strong", { text: "+1" }),
        ". Victoire finale : ", creer("strong", { text: "+3" }), ".",
      ]),
    );
    parler("Bonjour, je suis MNÉMO. Je connais toute l'histoire jusqu'en 2046. Je vais vous aider… ou pas.");

    if (!banque.length) {
      zone(creer("p", { class: "duel-note", text: charge ? "Les questions n'ont pas pu être chargées. Rechargez la page." : "Chargement des questions…" }));
      return;
    }
    zone(
      solde < 1
        ? creer("p", { class: "duel-note", text: "Vous n'avez pas de jetons : ce duel sera un entraînement sans mise. Seules les nouvelles connaissances rapportent un jeton. Visitez le musée pour en gagner davantage." })
        : creer("p", { class: "duel-note" }, ["Vous avez ", creer("strong", { text: pluriel(solde, "jeton") }), " à miser."]),
      creer("button", { type: "button", class: "btn btn-primary", text: solde < 1 ? "Commencer l'entraînement" : "Commencer le duel", onclick: nouvellePartie }),
    );
  }

  /* ---------- Partie ---------- */
  function nouvellePartie() {
    const nouvelles = melanger(banque.filter((q) => !J.aDeja(`savoir:${q.id}`)));
    const connues = melanger(banque.filter((q) => J.aDeja(`savoir:${q.id}`)));
    partie = {
      questions: [...nouvelles, ...connues].slice(0, MANCHES),
      index: 0,
      entrainement: J.solde() < 1,
      mnemo: window.Mnemo.creerMnemo(),
      points: { joueur: 0, mnemo: 0 },
      net: 0,
      manche: null,
    };
    nouvelleManche();
  }

  function nouvelleManche() {
    const q = partie.questions[partie.index];
    partie.manche = { q, mise: 0, avis: null, archives: false };
    majScore();
    montrerConfiance(null);
    carteQuestion(q);

    const solde = J.solde();
    if (partie.entrainement || solde < 1) {
      parler(partie.entrainement ? "Pas de mise ? Je vous conseille quand même. Gratuitement… peut-être." : "Plus de jetons ? Cette manche se joue sans mise. Je reste à votre service.");
      zone(creer("button", { type: "button", class: "btn btn-primary", text: "Écouter MNÉMO", onclick: () => miser(0) }));
    } else {
      parler("Misez d'abord. Je parlerai ensuite.");
      const choix = MISES.map((m, i) => creer("label", { class: "mise" }, [
        creer("input", { type: "radio", name: "duel-mise", value: String(m), checked: i === 0, disabled: m > solde }),
        creer("span", { text: pluriel(m, "jeton") }),
      ]));
      const form = creer("form", { class: "duel-mise" }, [
        creer("fieldset", {}, [creer("legend", { text: "Votre mise" }), creer("div", { class: "mises" }, choix)]),
        creer("button", { type: "submit", class: "btn btn-primary", text: "Miser et écouter MNÉMO" }),
      ]);
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const coche = form.querySelector("input:checked");
        miser(coche ? Number(coche.value) : 1);
      });
      zone(form);
    }
    if (partie.index > 0) $("#duel-affirmation").focus({ preventScroll: true });
  }

  function miser(mise) {
    const m = partie.manche;
    if (mise > 0 && !J.depenser(mise, "Mise contre MNÉMO")) mise = 0;
    m.mise = mise;
    partie.net -= mise;
    m.avis = partie.mnemo.conseiller(m.q, Math.max(mise, 1));
    zone(creer("p", { class: "duel-note", text: mise ? `Mise engagée : ${pluriel(mise, "jeton")}.` : "Manche sans mise." }));
    reflechir();
    setTimeout(proposerReponse, DELAI_REFLEXION);
  }

  function proposerReponse() {
    const m = partie.manche;
    parler(m.avis.texte, { tic: m.avis.tic });
    montrerConfiance(m.avis.confiance);

    const archives = creer("button", {
      type: "button", class: "btn btn-ghost",
      text: m.archives ? "Archives consultées" : `Consulter les archives (${pluriel(PRIX_ARCHIVES, "jeton")})`,
      disabled: m.archives || J.solde() < PRIX_ARCHIVES,
      onclick: consulterArchives,
    });
    zone(
      creer("div", { class: "duel-choix", role: "group", "aria-label": "Votre réponse" }, [
        creer("button", { type: "button", class: "btn btn-choix btn-vrai", text: "Vrai", onclick: () => repondre(true) }),
        creer("button", { type: "button", class: "btn btn-choix btn-faux", text: "Faux", onclick: () => repondre(false) }),
      ]),
      archives,
      J.solde() < PRIX_ARCHIVES && !m.archives ? creer("p", { class: "duel-note", text: "Il vous faut 1 jeton pour consulter les archives." }) : null,
    );
    racine.querySelector(".btn-vrai").focus({ preventScroll: true });
  }

  function consulterArchives() {
    const m = partie.manche;
    if (m.archives || !J.depenser(PRIX_ARCHIVES, "Archives consultées")) return;
    J.compter("archives");
    partie.net -= PRIX_ARCHIVES;
    m.archives = true;
    carteQuestion(m.q);
    proposerReponse();
  }

  function repondre(reponse) {
    const m = partie.manche;
    const q = m.q;
    const juste = reponse === Boolean(q.vrai);
    const { demasque, reaction } = partie.mnemo.conclure(m.avis, reponse);
    const points = Math.max(m.mise, 1);
    const lignes = [];
    let gain = 0;

    if (juste) {
      partie.points.joueur += points;
      if (m.mise) { gain += 2 * m.mise; lignes.push([`+${2 * m.mise}`, "mise doublée"]); }
      if (demasque) {
        J.compter("bluffsDemasques");
        if (!partie.entrainement) { gain += BONUS_BLUFF; lignes.push([`+${BONUS_BLUFF}`, "bluff démasqué"]); }
      }
      if (J.recompenseUnique(`savoir:${q.id}`, 0)) { gain += BONUS_SAVOIR; lignes.push([`+${BONUS_SAVOIR}`, "nouvelle connaissance"]); }
      if (gain) J.gagner(gain, "Manche gagnée contre MNÉMO", { discret: true });
    } else {
      partie.points.mnemo += points;
      if (m.mise) lignes.push([`−${m.mise}`, "mise empochée par MNÉMO"]);
    }
    partie.net += gain;
    majScore();

    parler(reaction, { humeur: m.avis.bluff ? (demasque ? "demasquee" : "ravie") : "" });
    montrerConfiance(m.avis.confiance);
    carteQuestion(q, { verite: Boolean(q.vrai) });

    const conseilTexte = m.avis.conseil ? "VRAI" : "FAUX";
    const oeuvre = q.oeuvre && window.MuseeVisite ? window.MuseeVisite.titre(q.oeuvre) : null;
    const derniere = partie.index >= partie.questions.length - 1;
    const titre = creer("h3", { tabindex: "-1", class: juste ? "juste" : "rate", text: juste ? "Bonne réponse !" : "Raté…" });

    zone(creer("div", { class: `verdict ${juste ? "juste" : "rate"}` }, [
      titre,
      creer("p", { class: "verdict-bluff" }, m.avis.bluff
        ? [creer("strong", { text: "MNÉMO bluffait. " }), `Elle vous a conseillé ${conseilTexte} alors que c'était l'inverse.`]
        : [creer("strong", { text: "MNÉMO disait vrai. " }), `Son conseil, ${conseilTexte}, était honnête.`]),
      creer("p", { class: "explication", text: q.explication }),
      lignes.length
        ? creer("ul", { class: "verdict-gains", "aria-label": "Jetons de la manche" }, lignes.map(([v, t]) =>
          creer("li", { class: v.startsWith("+") ? "plus" : "moins" }, [creer("strong", { text: v }), ` ${t}`])))
        : creer("p", { class: "duel-note", text: "Manche sans mise : aucun jeton en jeu." }),
      creer("div", { class: "verdict-actions" }, [
        creer("button", {
          type: "button", class: "btn btn-primary", text: derniere ? "Voir le bilan →" : "Manche suivante →",
          onclick: () => { partie.index += 1; if (derniere) bilan(); else nouvelleManche(); },
        }),
        oeuvre ? creer("button", {
          type: "button", class: "lien", text: `Revoir « ${oeuvre} » dans la visite guidée`,
          onclick: () => window.MuseeVisite.allerA(q.oeuvre),
        }) : null,
      ]),
    ]));
    titre.focus({ preventScroll: true });
  }

  /* ---------- Bilan ---------- */
  function bilan() {
    const { joueur, mnemo } = partie.points;
    const b = partie.mnemo.bilan();
    const victoire = joueur > mnemo;

    J.compter("parties");
    if (victoire) {
      J.compter("victoires");
      if (!partie.entrainement) {
        J.gagner(BONUS_VICTOIRE, "Victoire contre MNÉMO", { discret: true });
        partie.net += BONUS_VICTOIRE;
      }
    }

    racine.querySelector(".duel-score").hidden = true;
    montrerConfiance(null);
    parler(partie.mnemo.phraseDeFin(joueur, mnemo), { humeur: victoire ? "demasquee" : joueur < mnemo ? "ravie" : "" });

    const bluffs = b.bluffs === 0
      ? "MNÉMO n'a pas bluffé une seule fois. La méfiance n'était pas nécessaire… cette fois."
      : `MNÉMO a bluffé ${b.bluffs} fois sur ${partie.questions.length}. Vous en avez démasqué ${b.demasques}.`;
    const confiance = b.confianceBluff !== null && b.confianceVerite !== null
      ? `Sa confiance affichée était en moyenne de ${b.confianceBluff} % quand elle bluffait, et de ${b.confianceVerite} % quand elle disait vrai.`
      : null;

    const carte = $("#duel-carte");
    carte.className = "carte-question bilan";
    remplir(carte,
      creer("p", { class: "consigne", text: partie.entrainement ? "Bilan de l'entraînement" : "Bilan du duel" }),
      creer("h3", { tabindex: "-1", id: "duel-bilan-titre", text: victoire ? "Victoire !" : joueur < mnemo ? "MNÉMO l'emporte" : "Égalité" }),
      creer("p", { class: "score-final" }, [
        creer("span", { text: "Vous " }), creer("strong", { text: String(joueur) }),
        creer("span", { text: " – " }),
        creer("strong", { text: String(mnemo) }), creer("span", { text: " MNÉMO" }),
      ]),
      creer("p", {}, ["Jetons sur la partie : ", creer("strong", { text: signe(partie.net) }),
        victoire && !partie.entrainement ? ` (dont +${BONUS_VICTOIRE} de victoire)` : ""]),
      creer("p", { text: bluffs }),
      confiance ? creer("p", { text: confiance }) : null,
    );
    zone(
      creer("div", { class: "lecon" }, [
        creer("p", { class: "annee", text: "À retenir" }),
        creer("p", { text: "Une IA peut se tromper, ou vous tromper, avec beaucoup d'assurance. Sa confiance affichée n'est pas une preuve : croisez toujours avec une source fiable, comme les archives ou les cartels du musée." }),
      ]),
      creer("div", { class: "verdict-actions" }, [
        creer("button", { type: "button", class: "btn btn-primary", text: "Rejouer", onclick: nouvellePartie }),
        creer("a", { class: "btn btn-ghost", href: "#jetons", text: "Voir mes jetons" }),
      ]),
    );
    $("#duel-bilan-titre").focus({ preventScroll: true });
  }

  accueil();
  chargerQuestions().then((questions) => {
    banque = questions.filter((q) => q && q.affirmation && typeof q.vrai === "boolean");
    charge = true;
    if (window.Portefeuille) window.Portefeuille.definirTotal("questions", banque.length);
    if (!partie) accueil();
  });
})();
