// Défi « All in sur l'expérience utilisateur » : Casino_temporel.exe — « Passé réel ou futur imaginé ? »
// Mécaniques de casino : jetons, mise, cotes, cartes retournées, jackpot, bluff, roulette « œuvre au hasard ».
// IA (utile, pas décorative) :
//   • Croupier : un classifieur bayésien naïf, entraîné sur les descriptions des autres œuvres (on exclut la carte jouée),
//     prédit « passé » ou « futur » avec une probabilité. Il bluffe 1 fois sur 5 (règle annoncée) : à vous de le lire.
//   • Cotes adaptatives : un modèle Beta par époque estime vos chances ; la cote paie davantage là où vous êtes faible.
//   • Tirage pédagogique : la carte suivante vient de préférence de l'époque où vous vous trompez le plus.
// Aucun argent réel. Les jetons se gagnent aussi en visitant le musée (+1 par œuvre consultée).

const TRADUCTIONS_CASINO = {
  fr: { f_casino: "Casino_temporel.exe", ca_titre: "Passé réel ou futur imaginé ?", ca_regle: "Misez vos jetons : cette réussite a-t-elle vraiment eu lieu, ou a-t-elle été imaginée pour 2026–2046 ? Le croupier IA donne son avis… mais il bluffe une fois sur cinq.", ca_jetons: "Jetons", ca_serie: "Série", ca_mise: "Mise", ca_passe: "🟧 Passé réel", ca_futur: "🟩 Futur imaginé", ca_cote: "Cote", ca_croupier: "Le croupier", ca_pense: "« Je dirais {e}, à {p} %. »", ca_gagne: "Gagné ! +{n} jetons", ca_perdu: "Perdu… −{n} jetons", ca_suivante: "Carte suivante", ca_voir: "Voir dans la visite", ca_jackpot: "JACKPOT ! 5 bonnes réponses d'affilée : +25 jetons", ca_bluff: "Le croupier bluffait !", ca_sincere: "Le croupier était sincère.", ca_ruine: "Plus de jetons ? Visitez une œuvre du musée : chaque visite rapporte 1 jeton.", ca_credit: "Crédit de l'Humanité : +10 jetons", ca_hasard: "🎲 Œuvre au hasard", ca_son: "Son", ca_vos_chances: "Vos chances estimées", ca_ep_passe: "passé", ca_ep_futur: "futur", ca_visite: "+1 jeton : œuvre visitée", ca_imaginee: "imaginée" },
  en: { f_casino: "Time_casino.exe", ca_titre: "Real past or imagined future?", ca_regle: "Bet your chips: did this achievement really happen, or was it imagined for 2026–2046? The AI dealer gives an opinion… but bluffs one time in five.", ca_jetons: "Chips", ca_serie: "Streak", ca_mise: "Bet", ca_passe: "🟧 Real past", ca_futur: "🟩 Imagined future", ca_cote: "Odds", ca_croupier: "The dealer", ca_pense: "“I'd say {e}, at {p}%.”", ca_gagne: "You win! +{n} chips", ca_perdu: "You lose… −{n} chips", ca_suivante: "Next card", ca_voir: "See in the tour", ca_jackpot: "JACKPOT! 5 right answers in a row: +25 chips", ca_bluff: "The dealer was bluffing!", ca_sincere: "The dealer was sincere.", ca_ruine: "Out of chips? Visit a museum piece: each visit earns 1 chip.", ca_credit: "Humanity's credit: +10 chips", ca_hasard: "🎲 Random piece", ca_son: "Sound", ca_vos_chances: "Your estimated chances", ca_ep_passe: "past", ca_ep_futur: "future", ca_visite: "+1 chip: piece visited", ca_imaginee: "imagined" },
  ar: { f_casino: "كازينو_الزمن.exe", ca_titre: "ماضٍ حقيقي أم مستقبل متخيَّل؟", ca_regle: "راهن بقطعك: هل حدث هذا الإنجاز فعلًا أم تُخيِّل لفترة 2026–2046؟ يعطي الموزّع الذكي رأيه… لكنه يخادع مرة من كل خمس.", ca_jetons: "القطع", ca_serie: "السلسلة", ca_mise: "الرهان", ca_passe: "🟧 ماضٍ حقيقي", ca_futur: "🟩 مستقبل متخيَّل", ca_cote: "الاحتمال", ca_croupier: "الموزّع", ca_pense: "«أظن أنه {e}، بنسبة {p}٪.»", ca_gagne: "ربحت! +{n} قطعة", ca_perdu: "خسرت… −{n} قطعة", ca_suivante: "البطاقة التالية", ca_voir: "عرض في الجولة", ca_jackpot: "الجائزة الكبرى! 5 إجابات صحيحة متتالية: +25 قطعة", ca_bluff: "كان الموزّع يخادع!", ca_sincere: "كان الموزّع صادقًا.", ca_ruine: "نفدت القطع؟ زر قطعة من المتحف: كل زيارة تمنحك قطعة.", ca_credit: "رصيد البشرية: +10 قطع", ca_hasard: "🎲 قطعة عشوائية", ca_son: "الصوت", ca_vos_chances: "فرصك المقدّرة", ca_ep_passe: "الماضي", ca_ep_futur: "المستقبل", ca_visite: "+1 قطعة: تمت زيارة قطعة", ca_imaginee: "متخيَّلة" },
  zh: { f_casino: "时间赌场.exe", ca_titre: "真实的过去，还是想象的未来？", ca_regle: "押上你的筹码：这项成就真的发生过，还是为 2026–2046 年想象出来的？AI 荷官会给出意见……但每五次会虚张声势一次。", ca_jetons: "筹码", ca_serie: "连胜", ca_mise: "下注", ca_passe: "🟧 真实的过去", ca_futur: "🟩 想象的未来", ca_cote: "赔率", ca_croupier: "荷官", ca_pense: "“我认为是{e}，把握 {p}%。”", ca_gagne: "赢了！+{n} 筹码", ca_perdu: "输了……−{n} 筹码", ca_suivante: "下一张牌", ca_voir: "在导览中查看", ca_jackpot: "大奖！连续答对 5 次：+25 筹码", ca_bluff: "荷官在虚张声势！", ca_sincere: "荷官说的是真话。", ca_ruine: "筹码用完了？去参观一件展品：每参观一件得 1 个筹码。", ca_credit: "人类的信用：+10 筹码", ca_hasard: "🎲 随机展品", ca_son: "声音", ca_vos_chances: "你的估计胜率", ca_ep_passe: "过去", ca_ep_futur: "未来", ca_visite: "+1 筹码：已参观展品", ca_imaginee: "想象" },
  es: { f_casino: "Casino_temporal.exe", ca_titre: "¿Pasado real o futuro imaginado?", ca_regle: "Apuesta tus fichas: ¿este logro ocurrió de verdad o se imaginó para 2026–2046? El crupier IA da su opinión… pero farolea una vez de cada cinco.", ca_jetons: "Fichas", ca_serie: "Racha", ca_mise: "Apuesta", ca_passe: "🟧 Pasado real", ca_futur: "🟩 Futuro imaginado", ca_cote: "Cuota", ca_croupier: "El crupier", ca_pense: "«Yo diría {e}, al {p} %.»", ca_gagne: "¡Ganas! +{n} fichas", ca_perdu: "Pierdes… −{n} fichas", ca_suivante: "Siguiente carta", ca_voir: "Ver en la visita", ca_jackpot: "¡JACKPOT! 5 aciertos seguidos: +25 fichas", ca_bluff: "¡El crupier iba de farol!", ca_sincere: "El crupier era sincero.", ca_ruine: "¿Sin fichas? Visita una obra del museo: cada visita da 1 ficha.", ca_credit: "Crédito de la Humanidad: +10 fichas", ca_hasard: "🎲 Obra al azar", ca_son: "Sonido", ca_vos_chances: "Tus probabilidades estimadas", ca_ep_passe: "pasado", ca_ep_futur: "futuro", ca_visite: "+1 ficha: obra visitada", ca_imaginee: "imaginada" },
  it: { f_casino: "Casino_temporale.exe", ca_titre: "Passato reale o futuro immaginato?", ca_regle: "Punta le tue fiche: questo successo è avvenuto davvero o è stato immaginato per il 2026–2046? Il croupier IA dà il suo parere… ma bluffa una volta su cinque.", ca_jetons: "Fiche", ca_serie: "Serie", ca_mise: "Puntata", ca_passe: "🟧 Passato reale", ca_futur: "🟩 Futuro immaginato", ca_cote: "Quota", ca_croupier: "Il croupier", ca_pense: "«Direi {e}, al {p}%.»", ca_gagne: "Vinto! +{n} fiche", ca_perdu: "Perso… −{n} fiche", ca_suivante: "Carta successiva", ca_voir: "Vedi nella visita", ca_jackpot: "JACKPOT! 5 risposte giuste di fila: +25 fiche", ca_bluff: "Il croupier bluffava!", ca_sincere: "Il croupier era sincero.", ca_ruine: "Niente fiche? Visita un'opera del museo: ogni visita vale 1 fiche.", ca_credit: "Credito dell'Umanità: +10 fiche", ca_hasard: "🎲 Opera a caso", ca_son: "Suono", ca_vos_chances: "Le tue probabilità stimate", ca_ep_passe: "passato", ca_ep_futur: "futuro", ca_visite: "+1 fiche: opera visitata", ca_imaginee: "immaginata" },
  pt: { f_casino: "Cassino_temporal.exe", ca_titre: "Passado real ou futuro imaginado?", ca_regle: "Aposte suas fichas: esta conquista aconteceu de verdade ou foi imaginada para 2026–2046? O crupiê IA dá sua opinião… mas blefa uma vez a cada cinco.", ca_jetons: "Fichas", ca_serie: "Sequência", ca_mise: "Aposta", ca_passe: "🟧 Passado real", ca_futur: "🟩 Futuro imaginado", ca_cote: "Odd", ca_croupier: "O crupiê", ca_pense: "«Eu diria {e}, com {p}%.»", ca_gagne: "Ganhou! +{n} fichas", ca_perdu: "Perdeu… −{n} fichas", ca_suivante: "Próxima carta", ca_voir: "Ver na visita", ca_jackpot: "JACKPOT! 5 acertos seguidos: +25 fichas", ca_bluff: "O crupiê estava blefando!", ca_sincere: "O crupiê foi sincero.", ca_ruine: "Sem fichas? Visite uma obra do museu: cada visita dá 1 ficha.", ca_credit: "Crédito da Humanidade: +10 fichas", ca_hasard: "🎲 Obra aleatória", ca_son: "Som", ca_vos_chances: "Suas chances estimadas", ca_ep_passe: "passado", ca_ep_futur: "futuro", ca_visite: "+1 ficha: obra visitada", ca_imaginee: "imaginada" },
};
for (const [langue, textes] of Object.entries(TRADUCTIONS_CASINO)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const tr = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, b), window.t(k));
  const elt = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const lire = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* indisponible */ } };

  // ---------- État du joueur ----------
  const etat = lire("casino-etat", { jetons: 20, serie: 0, modele: { passe: [1, 1], futur: [1, 1] }, vues: [], son: true });
  const sauver = () => ecrire("casino-etat", etat);

  // ---------- IA 1 : classifieur bayésien naïf (texte → passé / futur) ----------
  const mots = (t) => (t.toLowerCase().match(/\p{L}{4,}/gu) || []).filter((m) => !/^(dans|pour|avec|plus|leur|elle|sont|cette|tout|toute|tous)$/.test(m));
  function predire(carte, oeuvres) {
    const compte = { passe: {}, futur: {} }, total = { passe: 0, futur: 0 }, docs = { passe: 0, futur: 0 };
    const vocab = new Set();
    for (const o of oeuvres) {
      if (o.id === carte.id) continue; // on n'entraîne pas sur la carte jouée
      docs[o.epoque]++;
      for (const m of mots(o.titre + " " + o.texte)) { compte[o.epoque][m] = (compte[o.epoque][m] || 0) + 1; total[o.epoque]++; vocab.add(m); }
    }
    const V = vocab.size || 1;
    const logp = {};
    for (const c of ["passe", "futur"]) {
      logp[c] = Math.log((docs[c] + 1) / (docs.passe + docs.futur + 2));
      for (const m of mots(carte.titre + " " + carte.texte)) logp[c] += Math.log(((compte[c][m] || 0) + 1) / (total[c] + V));
    }
    const pPasse = 1 / (1 + Math.exp(logp.futur - logp.passe));
    // Le bayésien naïf est trop sûr de lui : on ramène sa confiance vers 50 % (calibration simple)
    const p = 0.5 + (Math.max(pPasse, 1 - pPasse) - 0.5) * 0.7;
    return { epoque: pPasse >= 0.5 ? "passe" : "futur", p };
  }

  // ---------- IA 2 : vos chances (modèle Beta) et cote ----------
  const chance = (ep) => { const [a, b] = etat.modele[ep]; return a / (a + b); };
  const cote = (ep) => Math.min(4, Math.max(1.2, Math.round((0.95 / chance(ep)) * 10) / 10));

  // ---------- Tirage pédagogique ----------
  let carte = null, prediction = null, bluff = false, mise = 1, joue = false;
  function tirer() {
    const oeuvres = window.OEUVRES || [];
    // l'époque où vous êtes le plus faible a 70 % de chances d'être choisie
    const faible = chance("passe") <= chance("futur") ? "passe" : "futur";
    const ep = Math.random() < 0.7 ? faible : (faible === "passe" ? "futur" : "passe");
    const pool = oeuvres.filter((o) => o.epoque === ep && o.id !== carte?.id);
    carte = pool[Math.floor(Math.random() * pool.length)] || oeuvres[0];
    prediction = predire(carte, oeuvres);
    bluff = Math.random() < 0.2;
    joue = false;
    rendre();
  }

  // ---------- Sons (WebAudio, aucun fichier) ----------
  let audio;
  function bip(freq, duree = 0.12, type = "square", delai = 0) {
    if (!etat.son) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = type; o.frequency.value = freq;
      g.gain.setValueAtTime(0.04, audio.currentTime + delai);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + delai + duree);
      o.connect(g).connect(audio.destination);
      o.start(audio.currentTime + delai); o.stop(audio.currentTime + delai + duree);
    } catch { /* pas de son */ }
  }
  const sonGain = () => [660, 880, 1320].forEach((f, i) => bip(f, 0.1, "square", i * 0.08));
  const sonPerte = () => [300, 200].forEach((f, i) => bip(f, 0.18, "sawtooth", i * 0.12));
  const sonJackpot = () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => bip(f, 0.12, "square", i * 0.09));

  // ---------- Jeu ----------
  function parier(choix) {
    if (joue || !carte) return;
    if (etat.jetons < mise) mise = Math.max(1, etat.jetons);
    if (etat.jetons <= 0) return;
    joue = true;
    const bon = choix === carte.epoque;
    const c = cote(carte.epoque);
    const [a, b] = etat.modele[carte.epoque];
    etat.modele[carte.epoque] = bon ? [a + 1, b] : [a, b + 1];
    let gain = 0;
    if (bon) { gain = Math.round(mise * c) - mise; etat.jetons += gain; etat.serie++; } else { etat.jetons -= mise; etat.serie = 0; }
    let jackpot = false;
    if (etat.serie > 0 && etat.serie % 5 === 0) { etat.jetons += 25; jackpot = true; }
    sauver();
    rendre({ bon, gain, jackpot });
    if (jackpot) { sonJackpot(); window.glitchEcran?.("rvb"); } else if (bon) sonGain(); else sonPerte();
  }

  // ---------- Affichage ----------
  function rendre(resultat) {
    const zone = $("#ca-zone");
    if (!zone) return;
    $("#ca-jetons").textContent = etat.jetons;
    $("#ca-serie").textContent = etat.serie;
    $("#ca-son").setAttribute("aria-pressed", String(etat.son));
    $("#ca-son").textContent = (etat.son ? "🔊 " : "🔇 ") + window.t("ca_son");
    $("#ca-chances").textContent = `${window.t("ca_vos_chances")} : ${window.t("ca_ep_passe")} ${Math.round(chance("passe") * 100)} % · ${window.t("ca_ep_futur")} ${Math.round(chance("futur") * 100)} %`;
    document.querySelectorAll("#ca-mises .jeton").forEach((b) => b.setAttribute("aria-pressed", String(+b.dataset.mise === mise)));
    zone.replaceChildren();
    if (!carte) return;

    const titre = window.tTitre ? tTitre(carte) : carte.titre;
    const plateau = elt("div", "ca-plateau");
    const lameCarte = elt("div", "ca-carte" + (joue ? " retournee" : ""));
    const face = elt("div", "ca-face");
    face.append(elt("span", "ca-symbole", "♠"), elt("p", "ca-titre", titre), elt("span", "ca-symbole bas", "♠"));
    const dos = elt("div", "ca-dos " + carte.epoque);
    dos.append(elt("p", "ca-annee", String(carte.annee)), elt("p", "ca-ep", carte.epoque === "passe" ? window.t("ca_passe") : window.t("ca_futur")), elt("p", "ca-texte", window.tTexte ? tTexte(carte) : carte.texte));
    lameCarte.append(face, dos);
    plateau.append(lameCarte);

    // Le croupier
    const annonce = bluff ? (prediction.epoque === "passe" ? "futur" : "passe") : prediction.epoque;
    const croup = elt("div", "ca-croupier");
    croup.append(elt("span", "ca-avatar", "🤖🎩"), elt("strong", null, window.t("ca_croupier")), elt("p", null, tr("ca_pense", { e: window.t(annonce === "passe" ? "ca_ep_passe" : "ca_ep_futur"), p: Math.round(prediction.p * 100) })));
    plateau.append(croup);
    zone.append(plateau);

    if (!joue) {
      const boutons = elt("div", "ca-paris");
      for (const ep of ["passe", "futur"]) {
        const b = elt("button", "btn ca-pari " + ep);
        b.type = "button";
        b.append(elt("span", null, window.t(ep === "passe" ? "ca_passe" : "ca_futur")), elt("small", null, `${window.t("ca_cote")} ×${cote(ep)}`));
        b.addEventListener("click", () => parier(ep));
        boutons.append(b);
      }
      zone.append(boutons);
      if (etat.jetons <= 0) {
        const r = elt("p", "ca-message ko", window.t("ca_ruine"));
        zone.append(r);
      }
    } else if (resultat) {
      zone.append(elt("p", "ca-message " + (resultat.bon ? "ok" : "ko"), resultat.bon ? tr("ca_gagne", { n: resultat.gain + mise }) : tr("ca_perdu", { n: mise })));
      zone.append(elt("p", "ca-message", window.t(bluff ? "ca_bluff" : "ca_sincere")));
      if (resultat.jackpot) zone.append(elt("p", "ca-jackpot", "7 7 7 · " + window.t("ca_jackpot")));
      const actions = elt("div", "actions");
      const suiv = elt("button", "btn btn-primary", window.t("ca_suivante"));
      const voir = elt("button", "btn", window.t("ca_voir"));
      suiv.type = voir.type = "button";
      suiv.addEventListener("click", tirer);
      voir.addEventListener("click", () => window.allerOeuvre?.(carte.id));
      actions.append(suiv, voir);
      zone.append(actions);
      suiv.focus();
    }
  }

  // ---------- Roulette : œuvre au hasard ----------
  function roulette() {
    const oeuvres = window.OEUVRES || [];
    if (!oeuvres.length) return;
    const aff = $("#ca-roue");
    let n = 0;
    const tours = 14 + Math.floor(Math.random() * 8);
    const choix = oeuvres[Math.floor(Math.random() * oeuvres.length)];
    const tick = () => {
      const o = n < tours ? oeuvres[Math.floor(Math.random() * oeuvres.length)] : choix;
      aff.textContent = o.annee;
      bip(400 + n * 30, 0.04);
      if (n++ < tours) setTimeout(tick, 40 + n * 12);
      else { sonGain(); setTimeout(() => window.allerOeuvre?.(choix.id), 500); }
    };
    tick();
  }

  // ---------- Toast court ----------
  function toast(msg) {
    const t = elt("div", "toast", msg);
    t.setAttribute("role", "status");
    document.body.append(t);
    setTimeout(() => t.classList.add("part"), 2200);
    setTimeout(() => t.remove(), 2800);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("#fen-casino")) return;
    document.querySelectorAll("#ca-mises .jeton").forEach((b) => b.addEventListener("click", () => { mise = +b.dataset.mise; rendre(); }));
    $("#ca-son").addEventListener("click", () => { etat.son = !etat.son; sauver(); rendre(); });
    $("#ca-hasard").addEventListener("click", roulette);
    // Jetons gagnés en visitant le musée (engagement récompensé)
    document.addEventListener("oeuvre-vue", (e) => {
      const cle = e.detail;
      if (!cle || etat.vues.includes(cle)) return;
      etat.vues.push(cle);
      etat.jetons += 1;
      if (etat.jetons === 1 && etat.serie === 0) { etat.jetons += 10; toast(window.t("ca_credit")); } else toast(window.t("ca_visite"));
      sauver();
      rendre();
    });
    // Easter egg : taper 7 7 7 n'importe où
    let frappe = "";
    document.addEventListener("keydown", (e) => {
      if (e.target.matches("input, textarea, select")) return;
      frappe = (frappe + e.key).slice(-3);
      if (frappe === "777") { sonJackpot(); window.glitchEcran?.("rvb"); toast("7 7 7 · JACKPOT"); }
    });
    document.addEventListener("langue", () => rendre());
    tirer();
  });
})();
