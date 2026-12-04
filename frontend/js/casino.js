// Casino_temporel.exe — Nuit de l'Info 2026
// Vrai Blackjack : sabot de 4 jeux, Blackjack payé 3:2, doublage, le croupier tire à 16 et reste à 17.
// Lien avec le musée : chaque donne révèle une « archive » (œuvre) et visiter une œuvre rapporte 1 jeton.

const TRADUCTIONS_CASINO = {
  fr: {
    f_casino: "Casino_temporel.exe",
    ca_titre: "Blackjack du temps",
    ca_regle: "Battez le croupier sans dépasser 21. Blackjack payé 3 pour 2. Le croupier tire jusqu'à 16 et reste à 17.",
    ca_jetons: "Jetons", ca_serie: "Série", ca_mise: "Mise", ca_allin: "Tout",
    ca_son: "Son", ca_credit: "Crédit de l'Humanité : +10 jetons",
    ca_ruine: "Plus de jetons ? Visitez une œuvre du musée (+1 jeton) ou demandez un crédit.",
    ca_visite: "+1 jeton : œuvre consultée", ca_voir: "Voir l'archive", ca_historique: "Dernières donnes",
    bj_croupier: "Croupier", bj_vous: "Vous", bj_tirer: "Tirer", bj_rester: "Rester", bj_doubler: "Doubler",
    bj_distribuer: "Distribuer", bj_nouvelle: "Nouvelle donne", bj_effacer: "Effacer",
    bj_placez: "Placez votre mise pour commencer.",
    bj_votre_tour: "À vous : tirer, rester ou doubler ?",
    bj_croupier_joue: "Le croupier joue…",
    bj_bj: "Blackjack ! +{n} jetons",
    bj_gain: "Vous gagnez ! +{n} jetons",
    bj_gain_bust: "Le croupier dépasse 21 ! +{n} jetons",
    bj_egal: "Égalité : votre mise vous est rendue.",
    bj_perte: "Le croupier gagne. −{n} jetons",
    bj_bust: "Vous dépassez 21. −{n} jetons",
    bj_bj_croupier: "Blackjack du croupier. −{n} jetons",
    bj_bonus: "Série de 3 victoires : +5 jetons",
    bj_table: "Blackjack paie 3 pour 2",
    bj_table2: "Le croupier tire à 16, reste à 17",
    bj_souple: "souple",
    bj_archive: "Archive de la donne"
  },
  en: {
    f_casino: "Time_casino.exe",
    ca_titre: "Time Blackjack",
    ca_regle: "Beat the dealer without going over 21. Blackjack pays 3 to 2. The dealer draws to 16 and stands on 17.",
    ca_jetons: "Chips", ca_serie: "Streak", ca_mise: "Bet", ca_allin: "All",
    ca_son: "Sound", ca_credit: "Humanity's credit: +10 chips",
    ca_ruine: "Out of chips? Visit a piece in the museum (+1 chip) or ask for a credit.",
    ca_visite: "+1 chip: piece visited", ca_voir: "Open in tour", ca_historique: "Recent hands",
    bj_croupier: "Dealer", bj_vous: "You", bj_tirer: "Hit", bj_rester: "Stand", bj_doubler: "Double",
    bj_distribuer: "Deal", bj_nouvelle: "New hand", bj_effacer: "Clear",
    bj_placez: "Place your bet to start.",
    bj_votre_tour: "Your move: hit, stand or double?",
    bj_croupier_joue: "Dealer is playing…",
    bj_bj: "Blackjack! +{n} chips",
    bj_gain: "You win! +{n} chips",
    bj_gain_bust: "Dealer busts! +{n} chips",
    bj_egal: "Push: your bet is returned.",
    bj_perte: "Dealer wins. −{n} chips",
    bj_bust: "You bust. −{n} chips",
    bj_bj_croupier: "Dealer has Blackjack. −{n} chips",
    bj_bonus: "3 wins in a row: +5 chips",
    bj_table: "Blackjack pays 3 to 2",
    bj_table2: "Dealer draws to 16, stands on 17",
    bj_souple: "soft",
    bj_archive: "Archive of this hand"
  },
  ar: {
    f_casino: "كازينو_الزمن.exe",
    ca_titre: "بلاك جاك الزمن",
    ca_regle: "اهزم الموزّع دون تجاوز 21. البلاك جاك يدفع 3 مقابل 2. يسحب الموزّع حتى 16 ويتوقف عند 17.",
    ca_jetons: "القطع", ca_serie: "السلسلة", ca_mise: "الرهان", ca_allin: "الكل",
    ca_son: "الصوت", ca_credit: "رصيد البشرية: +10 قطع",
    ca_ruine: "نفدت القطع؟ زر قطعة في المتحف (+1 قطعة) أو اطلب رصيدًا.",
    ca_visite: "+1 قطعة: تمت زيارة قطعة", ca_voir: "عرض في الجولة", ca_historique: "آخر الجولات",
    bj_croupier: "الموزّع", bj_vous: "أنت", bj_tirer: "اسحب", bj_rester: "ابقَ", bj_doubler: "ضاعف",
    bj_distribuer: "وزّع", bj_nouvelle: "جولة جديدة", bj_effacer: "مسح",
    bj_placez: "ضع رهانك للبدء.",
    bj_votre_tour: "دورك: تسحب أم تبقى أم تضاعف؟",
    bj_croupier_joue: "الموزّع يلعب…",
    bj_bj: "بلاك جاك! +{n} قطعة",
    bj_gain: "ربحت! +{n} قطعة",
    bj_gain_bust: "الموزّع تجاوز 21! +{n} قطعة",
    bj_egal: "تعادل: أُعيد رهانك.",
    bj_perte: "فاز الموزّع. −{n} قطعة",
    bj_bust: "تجاوزت 21. −{n} قطعة",
    bj_bj_croupier: "بلاك جاك للموزّع. −{n} قطعة",
    bj_bonus: "3 انتصارات متتالية: +5 قطع",
    bj_table: "البلاك جاك يدفع 3 مقابل 2",
    bj_table2: "الموزّع يسحب حتى 16 ويتوقف عند 17",
    bj_souple: "مرن",
    bj_archive: "أرشيف هذه الجولة"
  }
};

for (const [langue, textes] of Object.entries(TRADUCTIONS_CASINO)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const T = (k) => (window.t ? window.t(k) : k);
  const tr = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, b), T(k));
  const elt = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  };
  const lire = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* indisponible */ } };

  const etat = lire("casino-etat", { jetons: 20, serie: 0, vues: [], historique: [], son: true });
  etat.jetons = Number.isFinite(etat.jetons) ? etat.jetons : 20;
  etat.serie ??= 0;
  etat.vues ??= [];
  etat.historique = (etat.historique || []).filter((h) => h && h.issue);
  etat.son ??= true;
  const sauver = () => { ecrire("casino-etat", etat); document.dispatchEvent(new CustomEvent("jetons", { detail: etat.jetons })); };

  // ---------- Cartes & règles ----------
  const RANGS = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  const COULEURS = ["♠", "♥", "♦", "♣"];

  function nouveauSabot() {
    const s = [];
    for (let d = 0; d < 4; d++) for (const c of COULEURS) for (const r of RANGS) s.push({ r, c });
    for (let i = s.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [s[i], s[j]] = [s[j], s[i]];
    }
    return s;
  }
  const valeur = (r) => (r === "A" ? 11 : ["10", "J", "Q", "K"].includes(r) ? 10 : +r);

  function total(main) {
    let t = 0, as = 0;
    for (const c of main) { t += valeur(c.r); if (c.r === "A") as++; }
    while (t > 21 && as > 0) { t -= 10; as--; }
    return { t, souple: as > 0 };
  }
  const estBlackjack = (m) => m.length === 2 && total(m).t === 21;

  // ---------- État de la table ----------
  let sabot = nouveauSabot();
  let phase = "mise"; // mise | joueur | croupier | fin
  let joueur = [], croupier = [], trou = true;
  let miseCourante = Math.min(5, Math.max(1, etat.jetons));
  let miseJeu = 0;
  let message = "", messageType = "", archive = null;

  const piocher = () => {
    if (!sabot.length) sabot = nouveauSabot();
    const c = sabot.pop();
    c.neuve = true;
    return c;
  };

  // ---------- Sons ----------
  let audio;
  function bip(freq, duree = 0.1, type = "square", delai = 0) {
    if (!etat.son) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      if (audio.state === "suspended") audio.resume();
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.04, audio.currentTime + delai);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + delai + duree);
      o.connect(g).connect(audio.destination);
      o.start(audio.currentTime + delai);
      o.stop(audio.currentTime + delai + duree);
    } catch { /* indisponible */ }
  }
  const sonCarte = () => bip(240 + Math.random() * 80, 0.05, "triangle");
  const sonGain = () => [660, 880, 1320].forEach((f, i) => bip(f, 0.1, "square", i * 0.08));
  const sonPerte = () => [300, 200].forEach((f, i) => bip(f, 0.18, "sawtooth", i * 0.12));
  const sonJackpot = () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => bip(f, 0.12, "square", i * 0.09));

  // ---------- Actions ----------
  const peutMiser = () => phase === "mise" || phase === "fin";

  function ajouterMise(v) {
    if (!peutMiser()) return;
    miseCourante = Math.min(etat.jetons, miseCourante + v);
    rendre();
  }

  function distribuer() {
    if (!peutMiser() || etat.jetons <= 0) return;
    miseCourante = Math.min(Math.max(1, miseCourante), etat.jetons);
    if (sabot.length < 40) sabot = nouveauSabot();
    miseJeu = miseCourante;
    etat.jetons -= miseJeu;
    joueur = [piocher(), piocher()];
    croupier = [piocher(), piocher()];
    trou = true;
    archive = null;
    message = "";
    messageType = "";
    phase = "joueur";
    sauver();
    sonCarte();

    // Blackjack naturel : le croupier regarde sa carte cachée seulement si sa carte visible vaut 10 ou 11
    const bjJoueur = estBlackjack(joueur);
    const bjCroupier = estBlackjack(croupier) && valeur(croupier[0].r) >= 10;
    if (bjJoueur || bjCroupier) {
      trou = false;
      if (bjJoueur && bjCroupier) return fin("egal");
      return fin(bjJoueur ? "bj" : "bj_croupier");
    }
    message = T("bj_votre_tour");
    rendre();
  }

  function tirer() {
    if (phase !== "joueur") return;
    joueur.push(piocher());
    sonCarte();
    const t = total(joueur).t;
    if (t > 21) { trou = false; return fin("bust"); }
    if (t === 21) return rester();
    rendre();
  }

  function doubler() {
    if (phase !== "joueur" || joueur.length !== 2 || etat.jetons < miseJeu) return;
    etat.jetons -= miseJeu;
    miseJeu *= 2;
    joueur.push(piocher());
    sonCarte();
    sauver();
    if (total(joueur).t > 21) { trou = false; return fin("bust"); }
    rester();
  }

  function rester() {
    if (phase !== "joueur") return;
    phase = "croupier";
    trou = false;
    message = T("bj_croupier_joue");
    messageType = "";
    rendre();
    const etape = () => {
      if (total(croupier).t < 17) {
        croupier.push(piocher());
        sonCarte();
        rendre();
        setTimeout(etape, 700);
      } else {
        setTimeout(arbitrer, 500);
      }
    };
    setTimeout(etape, 650);
  }

  function arbitrer() {
    const pj = total(joueur).t, pc = total(croupier).t;
    if (pc > 21) return fin("gain_bust");
    if (pj > pc) return fin("gain");
    if (pj < pc) return fin("perte");
    fin("egal");
  }

  function fin(issue) {
    phase = "fin";
    trou = false;
    let retour = 0, cle = "bj_perte", type = "ko";
    switch (issue) {
      case "bj": retour = Math.round(miseJeu * 2.5); cle = "bj_bj"; type = "ok"; break;
      case "gain": retour = miseJeu * 2; cle = "bj_gain"; type = "ok"; break;
      case "gain_bust": retour = miseJeu * 2; cle = "bj_gain_bust"; type = "ok"; break;
      case "egal": retour = miseJeu; cle = "bj_egal"; type = ""; break;
      case "bust": cle = "bj_bust"; break;
      case "bj_croupier": cle = "bj_bj_croupier"; break;
      default: break;
    }
    const net = retour - miseJeu;
    etat.jetons += retour;

    const victoire = type === "ok";
    let bonus = false;
    if (victoire) {
      etat.serie++;
      if (etat.serie % 3 === 0) { etat.jetons += 5; bonus = true; }
    } else if (issue !== "egal") {
      etat.serie = 0;
    }

    message = tr(cle, { n: Math.abs(net) });
    if (bonus) message += " · " + T("bj_bonus");
    messageType = type;

    etat.historique.unshift({ issue: victoire ? "gain" : issue === "egal" ? "egal" : "perte", net: net + (bonus ? 5 : 0) });
    etat.historique = etat.historique.slice(0, 8);

    const oeuvres = window.OEUVRES || [];
    archive = oeuvres.length ? oeuvres[Math.floor(Math.random() * oeuvres.length)] : null;

    // La mise précédente est reproposée (limitée aux jetons restants)
    miseCourante = Math.max(1, Math.min(miseJeu, etat.jetons));
    sauver();
    rendre();
    if (issue === "bj" || bonus) { sonJackpot(); window.glitchEcran?.("rvb"); }
    else if (victoire) sonGain();
    else if (issue !== "egal") sonPerte();
  }

  function credit() {
    etat.jetons = 10;
    etat.serie = 0;
    miseCourante = 1;
    sauver();
    rendre();
  }

  // ---------- Rendu ----------
  function carteEl(c, i, cachee) {
    const rouge = c.c === "♥" || c.c === "♦";
    const el = elt("div", "bj-carte" + (cachee ? " dos" : rouge ? " rouge" : " noire") + (c.neuve ? " neuve" : ""));
    if (c.neuve) { el.style.animationDelay = `${i * 90}ms`; c.neuve = false; }
    if (!cachee) {
      el.setAttribute("aria-label", `${c.r}${c.c}`);
      el.append(
        elt("span", "coin haut", `${c.r}\n${c.c}`),
        elt("span", "centre", c.c),
        elt("span", "coin bas", `${c.r}\n${c.c}`)
      );
    }
    return el;
  }

  function mainEl(titre, main, cacherSeconde) {
    const bloc = elt("div", "bj-main");
    const tete = elt("div", "bj-tete");
    tete.append(elt("strong", null, titre));
    let txt;
    if (cacherSeconde) txt = String(valeur(main[0].r));
    else {
      const { t, souple } = total(main);
      txt = `${t}${souple && t <= 21 ? " (" + T("bj_souple") + ")" : ""}`;
    }
    const badge = elt("span", "bj-total", txt);
    badge.dir = "ltr";
    tete.append(badge);
    const cartes = elt("div", "bj-cartes");
    cartes.dir = "ltr";
    main.forEach((c, i) => cartes.append(carteEl(c, i, cacherSeconde && i === 1)));
    bloc.append(tete, cartes);
    return bloc;
  }

  function rendre() {
    const zone = $("#ca-zone");
    if (!zone) return;
    zone.replaceChildren();

    // Barre d'état
    const barre = elt("div", "ca-barre");
    const cJ = elt("span", "ca-compteur");
    const sJ = elt("strong", null, String(etat.jetons)); sJ.id = "ca-jetons"; sJ.dir = "ltr";
    cJ.append(elt("span", null, T("ca_jetons")), sJ);
    const cS = elt("span", "ca-compteur");
    const sS = elt("strong", null, String(etat.serie)); sS.id = "ca-serie"; sS.dir = "ltr";
    const jauge = elt("span", "ca-jauge");
    jauge.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 3; i++) jauge.append(elt("i", etat.serie % 3 > i ? "on" : ""));
    cS.append(elt("span", null, T("ca_serie")), sS, jauge);
    const son = elt("button", "btn", (etat.son ? "🔊 " : "🔇 ") + T("ca_son"));
    son.type = "button"; son.id = "ca-son"; son.setAttribute("aria-pressed", String(etat.son));
    son.addEventListener("click", () => { etat.son = !etat.son; sauver(); rendre(); });
    barre.append(cJ, cS, son);
    zone.append(barre);

    // Table
    const table = elt("div", "bj-table");
    const cacher = trou && phase !== "fin" && croupier.length === 2;
    table.append(croupier.length ? mainEl(T("bj_croupier"), croupier, cacher) : elt("div", "bj-main vide"));

    const centre = elt("div", "bj-centre");
    centre.append(elt("span", "bj-arc", T("bj_table")), elt("span", "bj-arc petit", T("bj_table2")));
    table.append(centre);

    table.append(joueur.length ? mainEl(T("bj_vous"), joueur, false) : elt("div", "bj-main vide"));

    const spot = elt("div", "bj-spot");
    const affichee = phase === "joueur" || phase === "croupier" ? miseJeu : miseCourante;
    const pile = elt("span", "bj-pile", String(affichee));
    pile.dir = "ltr";
    spot.append(elt("span", null, T("ca_mise")), pile);
    table.append(spot);
    zone.append(table);

    // Message
    const msg = elt("p", "ca-message " + messageType, message || (phase === "mise" ? T("bj_placez") : ""));
    msg.setAttribute("role", "status");
    zone.append(msg);

    // Commandes
    const cmd = elt("div", "bj-commandes");
    if (phase === "joueur") {
      const bT = elt("button", "btn bj-act tirer", T("bj_tirer") + " (H)");
      const bR = elt("button", "btn bj-act rester", T("bj_rester") + " (S)");
      const bD = elt("button", "btn bj-act doubler", T("bj_doubler") + " (D)");
      bT.type = bR.type = bD.type = "button";
      bD.disabled = !(joueur.length === 2 && etat.jetons >= miseJeu);
      bT.addEventListener("click", tirer);
      bR.addEventListener("click", rester);
      bD.addEventListener("click", doubler);
      cmd.append(bT, bR, bD);
    } else if (phase === "croupier") {
      cmd.append(elt("span", "bj-attente", T("bj_croupier_joue")));
    } else if (etat.jetons <= 0) {
      cmd.append(elt("p", "ca-message ko", T("ca_ruine")));
      const b = elt("button", "btn btn-primary", T("ca_credit"));
      b.type = "button";
      b.addEventListener("click", credit);
      cmd.append(b);
    } else {
      const jetons = elt("div", "ca-mises");
      jetons.setAttribute("role", "group");
      jetons.setAttribute("aria-label", T("ca_mise"));
      for (const [v, col] of [[1, "#2f6b3d"], [5, "#b0244f"], [10, "#1d4d6b"], [25, "#6b3a8a"]]) {
        const j = elt("button", "jeton", String(v));
        j.type = "button"; j.dir = "ltr"; j.style.setProperty("--c", col);
        j.addEventListener("click", () => ajouterMise(v));
        jetons.append(j);
      }
      const tout = elt("button", "jeton", T("ca_allin"));
      tout.type = "button"; tout.style.setProperty("--c", "#8a5a14");
      tout.addEventListener("click", () => { miseCourante = etat.jetons; rendre(); });
      jetons.append(tout);
      const eff = elt("button", "btn", T("bj_effacer"));
      eff.type = "button";
      eff.addEventListener("click", () => { miseCourante = 1; rendre(); });
      const donner = elt("button", "btn btn-primary bj-donner", phase === "fin" ? T("bj_nouvelle") : T("bj_distribuer"));
      donner.type = "button";
      donner.addEventListener("click", distribuer);
      cmd.append(jetons, eff, donner);
    }
    zone.append(cmd);

    // Archive de la donne
    if (phase === "fin" && archive) {
      const t = window.tTitre ? window.tTitre(archive) : archive.titre;
      const bloc = elt("div", "bj-archive");
      bloc.append(elt("span", null, `${T("bj_archive")} : ${archive.annee} — ${t}`));
      const voir = elt("button", "btn", T("ca_voir"));
      voir.type = "button";
      voir.addEventListener("click", () => window.allerOeuvre?.(archive.id));
      bloc.append(voir);
      zone.append(bloc);
    }

    // Historique
    if (etat.historique.length) {
      const h = elt("div", "ca-historique");
      h.append(elt("h3", null, T("ca_historique")));
      const ul = elt("ul");
      for (const x of etat.historique) {
        const li = elt("li", x.issue === "gain" ? "ok" : x.issue === "egal" ? "" : "ko", x.net > 0 ? `+${x.net}` : x.net === 0 ? "=" : String(x.net));
        li.dir = "ltr";
        ul.append(li);
      }
      h.append(ul);
      zone.append(h);
    }
  }

  function toast(msg) {
    const t = elt("div", "toast", msg);
    t.setAttribute("role", "status");
    document.body.append(t);
    setTimeout(() => t.classList.add("part"), 2400);
    setTimeout(() => t.remove(), 3000);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("#fen-casino")) return;

    document.addEventListener("oeuvre-vue", (e) => {
      const cle = e.detail;
      if (!cle || etat.vues.includes(cle)) return;
      etat.vues.push(cle);
      etat.jetons += 1;
      toast(T("ca_visite"));
      sauver();
      if (phase !== "croupier") rendre();
    });

    let frappe = "";
    document.addEventListener("keydown", (e) => {
      if (e.target.matches("input, textarea, select")) return;
      frappe = (frappe + e.key).slice(-3);
      if (frappe === "777") {
        sonJackpot();
        window.glitchEcran?.("rvb");
        toast("7 7 7 · JACKPOT");
      }
      const fen = $("#fen-casino");
      if (!fen || fen.hidden || e.ctrlKey || e.metaKey || e.altKey || phase !== "joueur") return;
      const k = e.key.toLowerCase();
      if (k === "h") tirer();
      else if (k === "s") rester();
      else if (k === "d") doubler();
    });

    document.addEventListener("langue", () => rendre());
    rendre();
  });

  // Jetons partagés avec les autres jeux et la boutique d'archives (js/casino-jeux.js)
  window.casinoJetons = {
    valeur: () => etat.jetons,
    changer(n) {
      etat.jetons = Math.max(0, etat.jetons + n);
      sauver();
      if (phase !== "joueur" && phase !== "croupier") rendre(); else { const j = $("#ca-jetons"); if (j) j.textContent = String(etat.jetons); }
      return etat.jetons;
    },
    credit,
  };
})();