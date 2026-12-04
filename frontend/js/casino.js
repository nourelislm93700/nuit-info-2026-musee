// Défi « All in sur l'expérience utilisateur » : Casino_temporel.exe
// Récit : 2006–2026 = archives d'avant ; 2026–2046 = chroniques rapportées depuis 2046 (un futur déjà vécu dans le récit).
// Modes :
//   1. Table Chrono : prédiction d'époque + croupier bayésien naïf (bluff 1/5) + cotes Beta + tirage pédagogique.
//   2. Roue temporelle : roue animée sur canvas avec secteurs (Archives, Chroniques 2046, Bluff x2, Jackpot +15, Saut d'archive).
//   3. Plus récent / Plus ancien : miser sur l'année de l'œuvre suivante par rapport à l'œuvre active.

const TRADUCTIONS_CASINO = {
  fr: {
    f_casino: "Casino_temporel.exe",
    ca_titre: "Archives 2006–2026 ou chroniques de 2046 ?",
    ca_regle: "Misez vos jetons : archives 2006–2026 ou chroniques rapportées de 2046 ? Le croupier IA donne son avis… et bluffe 1 fois sur 5.",
    ca_jetons: "Jetons",
    ca_serie: "Série",
    ca_mise: "Mise",
    ca_allin: "Tout miser",
    ca_passe: "🟧 Archives 2006–2026",
    ca_futur: "🟩 Chroniques 2026–2046",
    ca_cote: "Cote",
    ca_croupier: "Le croupier",
    ca_pense: "« D'après mes calculs, c'est {e}, à {p} %. »",
    ca_gagne: "Gagné ! +{n} jetons",
    ca_perdu: "Perdu… −{n} jetons",
    ca_suivante: "Main suivante",
    ca_voir: "Voir l'archive",
    ca_jackpot: "JACKPOT ! 5 réussites d'affilée : +25 jetons",
    ca_bluff: "Le croupier bluffait !",
    ca_sincere: "Le croupier jouait franc-jeu.",
    ca_ruine: "Plus de jetons ? Visitez une œuvre du musée (+1 jeton) ou tentez la roue.",
    ca_credit: "Crédit de l'Humanité : +10 jetons",
    ca_hasard: "🎰 Machine temporelle",
    ca_son: "Son",
    ca_vos_chances: "Votre maîtrise estimée",
    ca_ep_passe: "archives 2006–2026",
    ca_ep_futur: "chroniques 2026–2046",
    ca_visite: "+1 jeton : œuvre consultée",
    ca_historique: "Carnet de table",
    ca_spin_gain: "Combinaison gagnante ! +{n} jetons",
    ca_spin_rien: "Aucun alignement — nouvel essai possible.",
    ca_lancer_roue: "🎡 Lancer la roue",
    ca_roue_resultat: "Secteur : {s} ({d})",
    ca_plus_recent: "⬆️ Plus récent (> {a})",
    ca_plus_ancien: "⬇️ Plus ancien (< {a})",
    ca_annee_actuelle: "Archive de référence : {a} — {t}"
  },
  en: {
    f_casino: "Time_casino.exe",
    ca_titre: "2006–2026 archives or 2046 dispatches?",
    ca_regle: "Bet your chips: 2006–2026 archives or dispatches brought back from 2046? The AI dealer gives a read… and bluffs 1 in 5.",
    ca_jetons: "Chips",
    ca_serie: "Streak",
    ca_mise: "Bet",
    ca_allin: "All-in",
    ca_passe: "🟧 2006–2026 Archives",
    ca_futur: "🟩 2046 Dispatches",
    ca_cote: "Odds",
    ca_croupier: "The dealer",
    ca_pense: "“I'd call it {e}, at {p}%.”",
    ca_gagne: "You win! +{n} chips",
    ca_perdu: "You lose… −{n} chips",
    ca_suivante: "Next hand",
    ca_voir: "Open in tour",
    ca_jackpot: "JACKPOT! 5 in a row: +25 chips",
    ca_bluff: "The dealer was bluffing!",
    ca_sincere: "The dealer played straight.",
    ca_ruine: "Out of chips? Visit a piece (+1 chip) or spin the wheel.",
    ca_credit: "Humanity's credit: +10 chips",
    ca_hasard: "🎰 Time slot",
    ca_son: "Sound",
    ca_vos_chances: "Estimated hit rate",
    ca_ep_passe: "2006–2026 archives",
    ca_ep_futur: "2046 dispatches",
    ca_visite: "+1 chip: piece visited",
    ca_historique: "Table log",
    ca_spin_gain: "Matching reel! +{n} chips",
    ca_spin_rien: "No match — spin again.",
    ca_lancer_roue: "🎡 Spin the wheel",
    ca_roue_resultat: "Sector: {s} ({d})",
    ca_plus_recent: "⬆️ Newer (> {a})",
    ca_plus_ancien: "⬇️ Older (< {a})",
    ca_annee_actuelle: "Reference record: {a} — {t}"
  },
  ar: {
    f_casino: "كازينو_الزمن.exe",
    ca_titre: "أرشيف 2006–2026 أم سجلات عائدة من 2046؟",
    ca_regle: "راهن بقطعك: أرشيف 2006–2026 أم وقائع نُقلت من 2046؟ يعطي الموزّع الذكي رأيه… ويخادع مرة من كل خمس.",
    ca_jetons: "القطع",
    ca_serie: "السلسلة",
    ca_mise: "الرهان",
    ca_allin: "الكل",
    ca_passe: "🟧 أرشيف 2006–2026",
    ca_futur: "🟩 سجلات 2046",
    ca_cote: "الاحتمال",
    ca_croupier: "الموزّع",
    ca_pense: "«أرجّح {e} بنسبة {p}٪.»",
    ca_gagne: "ربحت! +{n} قطعة",
    ca_perdu: "خسرت… −{n} قطعة",
    ca_suivante: "الجولة التالية",
    ca_voir: "عرض في الجولة",
    ca_jackpot: "الجائزة الكبرى! 5 نجاحات متتالية: +25 قطعة",
    ca_bluff: "كان الموزّع يخادع!",
    ca_sincere: "كان الموزّع صادقًا.",
    ca_ruine: "نفدت القطع؟ زر قطعة (+1 قطعة) أو أدر العجلة.",
    ca_credit: "رصيد البشرية: +10 قطع",
    ca_hasard: "🎰 آلة الزمن",
    ca_son: "الصوت",
    ca_vos_chances: "نسبة إصابتك المقدّرة",
    ca_ep_passe: "أرشيف 2006–2026",
    ca_ep_futur: "سجلات 2046",
    ca_visite: "+1 قطعة: تمت زيارة قطعة",
    ca_historique: "سجل الطاولة",
    ca_spin_gain: "تطابق رابح! +{n} قطعة",
    ca_spin_rien: "لا تطابق — أعد المحاولة.",
    ca_lancer_roue: "🎡 أدر العجلة",
    ca_roue_resultat: "الخانة: {s} ({d})",
    ca_plus_recent: "⬆️ أحدث من {a}",
    ca_plus_ancien: "⬇️ أقدم من {a}",
    ca_annee_actuelle: "السجل المرجعي: {a} — {t}"
  },
  zh: {
    f_casino: "时间赌场.exe",
    ca_titre: "2006–2026 档案，还是来自 2046 的纪实？",
    ca_regle: "押上你的筹码：2006–2026 档案，还是来自 2046 的纪实？AI 荷官给出判断……每五次虚张声势一次。",
    ca_jetons: "筹码",
    ca_serie: "连胜",
    ca_mise: "下注",
    ca_allin: "全押",
    ca_passe: "🟧 2006–2026 档案",
    ca_futur: "🟩 2046 纪实",
    ca_cote: "赔率",
    ca_croupier: "荷官",
    ca_pense: "“我倾向于{e}，把握 {p}%。”",
    ca_gagne: "赢了！+{n} 筹码",
    ca_perdu: "输了……−{n} 筹码",
    ca_suivante: "下一局",
    ca_voir: "在导览中查看",
    ca_jackpot: "大奖！连续答对 5 次：+25 筹码",
    ca_bluff: "荷官在虚张声势！",
    ca_sincere: "荷官没有说谎。",
    ca_ruine: "筹码用完了？去参观展品（+1 筹码）或转动轮盘。",
    ca_credit: "人类的信用：+10 筹码",
    ca_hasard: "🎰 时间老虎机",
    ca_son: "声音",
    ca_vos_chances: "你的估计胜率",
    ca_ep_passe: "2006–2026 档案",
    ca_ep_futur: "2046 纪实",
    ca_visite: "+1 筹码：已参观展品",
    ca_historique: "牌桌记录",
    ca_spin_gain: "中奖组合！+{n} 筹码",
    ca_spin_rien: "未对齐——可再次尝试。",
    ca_lancer_roue: "🎡 转动时间轮盘",
    ca_roue_resultat: "扇区：{s}（{d}）",
    ca_plus_recent: "⬆️ 更晚（> {a}）",
    ca_plus_ancien: "⬇️ 更早（< {a}）",
    ca_annee_actuelle: "基准记录：{a} — {t}"
  },
  es: {
    f_casino: "Casino_temporal.exe",
    ca_titre: "¿Archivos 2006–2026 o crónicas de 2046?",
    ca_regle: "Apuesta tus fichas: ¿archivos 2006–2026 o crónicas traídas desde 2046? El crupier IA opina… y farolea 1 de cada 5.",
    ca_jetons: "Fichas",
    ca_serie: "Racha",
    ca_mise: "Apuesta",
    ca_allin: "Todo",
    ca_passe: "🟧 Archivos 2006–2026",
    ca_futur: "🟩 Crónicas 2026–2046",
    ca_cote: "Cuota",
    ca_croupier: "El crupier",
    ca_pense: "«Diría que es {e}, al {p} %.»",
    ca_gagne: "¡Ganas! +{n} fichas",
    ca_perdu: "Pierdes… −{n} fichas",
    ca_suivante: "Siguiente mano",
    ca_voir: "Ver en la visita",
    ca_jackpot: "¡JACKPOT! 5 aciertos seguidos: +25 fichas",
    ca_bluff: "¡El crupier iba de farol!",
    ca_sincere: "El crupier jugó limpio.",
    ca_ruine: "¿Sin fichas? Visita una obra (+1 ficha) o gira la ruleta.",
    ca_credit: "Crédito de la Humanidad: +10 fichas",
    ca_hasard: "🎰 Tragaperras temporal",
    ca_son: "Sonido",
    ca_vos_chances: "Tu acierto estimado",
    ca_ep_passe: "archivos 2006–2026",
    ca_ep_futur: "crónicas 2026–2046",
    ca_visite: "+1 ficha: obra visitada",
    ca_historique: "Registro de mesa",
    ca_spin_gain: "¡Combinación ganadora! +{n} fichas",
    ca_spin_rien: "Sin alineación — inténtalo de nuevo.",
    ca_lancer_roue: "🎡 Girar la ruleta",
    ca_roue_resultat: "Sector: {s} ({d})",
    ca_plus_recent: "⬆️ Más reciente (> {a})",
    ca_plus_ancien: "⬇️ Más antiguo (< {a})",
    ca_annee_actuelle: "Registro base: {a} — {t}"
  },
  it: {
    f_casino: "Casino_temporale.exe",
    ca_titre: "Archivi 2006–2026 o cronache dal 2046?",
    ca_regle: "Punta le tue fiche: archivi 2006–2026 o cronache riportate dal 2046? Il croupier IA dice la sua… e bluffa 1 su 5.",
    ca_jetons: "Fiche",
    ca_serie: "Serie",
    ca_mise: "Puntata",
    ca_allin: "Tutto",
    ca_passe: "🟧 Archivi 2006–2026",
    ca_futur: "🟩 Cronache 2026–2046",
    ca_cote: "Quota",
    ca_croupier: "Il croupier",
    ca_pense: "«Direi {e}, al {p}%.»",
    ca_gagne: "Vinto! +{n} fiche",
    ca_perdu: "Perso… −{n} fiche",
    ca_suivante: "Mano successiva",
    ca_voir: "Vedi nella visita",
    ca_jackpot: "JACKPOT! 5 successi di fila: +25 fiche",
    ca_bluff: "Il croupier bluffava!",
    ca_sincere: "Il croupier era sincero.",
    ca_ruine: "Niente fiche? Visita un'opera (+1 fiche) o gira la ruota.",
    ca_credit: "Credito dell'Umanità: +10 fiche",
    ca_hasard: "🎰 Slot temporale",
    ca_son: "Suono",
    ca_vos_chances: "Precisione stimata",
    ca_ep_passe: "archivi 2006–2026",
    ca_ep_futur: "cronache 2026–2046",
    ca_visite: "+1 fiche: opera visitata",
    ca_historique: "Registro del tavolo",
    ca_spin_gain: "Allineamento vincente! +{n} fiche",
    ca_spin_rien: "Nessun allineamento — riprova.",
    ca_lancer_roue: "🎡 Gira la ruleta",
    ca_roue_resultat: "Settore: {s} ({d})",
    ca_plus_recent: "⬆️ Più recente (> {a})",
    ca_plus_ancien: "⬇️ Più antico (< {a})",
    ca_annee_actuelle: "Scheda base: {a} — {t}"
  },
  pt: {
    f_casino: "Cassino_temporal.exe",
    ca_titre: "Arquivos 2006–2026 ou crônicas de 2046?",
    ca_regle: "Aposte suas fichas: arquivos 2006–2026 ou crônicas trazidas de 2046? O crupiê IA opina… e blefa 1 em 5.",
    ca_jetons: "Fichas",
    ca_serie: "Sequência",
    ca_mise: "Aposta",
    ca_allin: "Tudo",
    ca_passe: "🟧 Arquivos 2006–2026",
    ca_futur: "🟩 Crônicas 2026–2046",
    ca_cote: "Odd",
    ca_croupier: "O crupiê",
    ca_pense: "«Eu diria {e}, com {p}%.»",
    ca_gagne: "Ganhou! +{n} fichas",
    ca_perdu: "Perdeu… −{n} fichas",
    ca_suivante: "Próxima mão",
    ca_voir: "Ver na visita",
    ca_jackpot: "JACKPOT! 5 acertos seguidos: +25 fichas",
    ca_bluff: "O crupiê estava blefando!",
    ca_sincere: "O crupiê jogou limpo.",
    ca_ruine: "Sem fichas? Visite uma obra (+1 ficha) ou gire a roleta.",
    ca_credit: "Crédito da Humanidade: +10 fichas",
    ca_hasard: "🎰 Caça-níquel temporal",
    ca_son: "Som",
    ca_vos_chances: "Precisão estimada",
    ca_ep_passe: "arquivos 2006–2026",
    ca_ep_futur: "crônicas 2026–2046",
    ca_visite: "+1 ficha: obra visitada",
    ca_historique: "Registro da mesa",
    ca_spin_gain: "Combinação premiada! +{n} fichas",
    ca_spin_rien: "Sem combinação — tente de novo.",
    ca_lancer_roue: "🎡 Girar a roleta",
    ca_roue_resultat: "Setor: {s} ({d})",
    ca_plus_recent: "⬆️ Mais recente (> {a})",
    ca_plus_ancien: "⬇️ Mais antigo (< {a})",
    ca_annee_actuelle: "Registro base: {a} — {t}"
  }
};

for (const [langue, textes] of Object.entries(TRADUCTIONS_CASINO)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const tr = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, b), window.t ? window.t(k) : k);
  const elt = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  };
  const lire = (k, d) => {
    try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; }
  };
  const ecrire = (k, v) => {
    try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* indisponible */ }
  };

  // ---------- État du joueur ----------
  const etat = lire("casino-etat", {
    jetons: 20,
    serie: 0,
    modele: { passe: [1, 1], futur: [1, 1] },
    vues: [],
    historique: [],
    son: true
  });
  etat.historique ??= [];
  const sauver = () => ecrire("casino-etat", etat);

  // ---------- IA 1 : classifieur bayésien naïf ----------
  const mots = (t) => (String(t || "").toLowerCase().match(/\p{L}{4,}/gu) || [])
    .filter((m) => !/^(dans|pour|avec|plus|leur|elle|sont|cette|tout|toute|tous)$/.test(m));

  function predire(carte, oeuvres) {
    const compte = { passe: {}, futur: {} };
    const total = { passe: 0, futur: 0 };
    const docs = { passe: 0, futur: 0 };
    const vocab = new Set();

    for (const o of oeuvres) {
      if (o.id === carte.id) continue;
      docs[o.epoque] = (docs[o.epoque] || 0) + 1;
      for (const m of mots(`${o.titre || ""} ${o.texte || ""}`)) {
        compte[o.epoque][m] = (compte[o.epoque][m] || 0) + 1;
        total[o.epoque]++;
        vocab.add(m);
      }
    }

    const V = vocab.size || 1;
    const logp = {};
    for (const c of ["passe", "futur"]) {
      logp[c] = Math.log(((docs[c] || 0) + 1) / ((docs.passe || 0) + (docs.futur || 0) + 2));
      for (const m of mots(`${carte.titre || ""} ${carte.texte || ""}`)) {
        logp[c] += Math.log(((compte[c][m] || 0) + 1) / (total[c] + V));
      }
    }

    const pPasse = 1 / (1 + Math.exp(logp.futur - logp.passe));
    const p = 0.5 + (Math.max(pPasse, 1 - pPasse) - 0.5) * 0.7;
    return { epoque: pPasse >= 0.5 ? "passe" : "futur", p };
  }

  // ---------- IA 2 : modèle Beta & cotes adaptatives ----------
  const chance = (ep) => {
    const [a, b] = etat.modele[ep] || [1, 1];
    return a / (a + b);
  };
  const cote = (ep) => Math.min(4, Math.max(1.2, Math.round((0.95 / chance(ep)) * 10) / 10));

  // ---------- Variables de session ----------
  let modeActif = "table"; // "table" | "roue" | "annees"
  let carte = null, prediction = null, bluff = false, mise = 1, joue = false, spinning = false;
  let angleRoue = 0, dernierSecteurMsg = "";
  let carteRef = null, suivanteRef = null, resultatAnnees = null;

  const secteursRoue = [
    { label: "ARCHIVES ×1.5", mult: 1.5, bonus: 0, couleur: "#b8782a" },
    { label: "2046 ×1.8", mult: 1.8, bonus: 0, couleur: "#2f6b3d" },
    { label: "BONUS +6", mult: 1, bonus: 6, couleur: "#1d4d6b" },
    { label: "PERTE −1×", mult: 0, bonus: 0, couleur: "#7a2434" },
    { label: "CHRONIQUE ×2.2", mult: 2.2, bonus: 0, couleur: "#3f8f5a" },
    { label: "JACKPOT +15", mult: 1, bonus: 15, couleur: "#b0244f" }
  ];

  function enregistrerHisto(annee, epoque, bon, delta) {
    etat.historique.unshift({ annee, epoque, bon, delta });
    etat.historique = etat.historique.slice(0, 6);
  }

  function tirer() {
    const oeuvres = window.OEUVRES || [];
    if (!oeuvres.length) return;
    const faible = chance("passe") <= chance("futur") ? "passe" : "futur";
    const ep = Math.random() < 0.7 ? faible : (faible === "passe" ? "futur" : "passe");
    const pool = oeuvres.filter((o) => o.epoque === ep && o.id !== carte?.id);
    const fallback = oeuvres.filter((o) => o.id !== carte?.id);
    carte = pool[Math.floor(Math.random() * pool.length)]
      || fallback[Math.floor(Math.random() * fallback.length)]
      || oeuvres[0];
    prediction = predire(carte, oeuvres);
    bluff = Math.random() < 0.2;
    joue = false;
    rendre();
  }

  function preparerAnnees() {
    const oeuvres = window.OEUVRES || [];
    if (oeuvres.length < 2) return;
    carteRef = oeuvres[Math.floor(Math.random() * oeuvres.length)];
    const autres = oeuvres.filter((o) => o.id !== carteRef.id && o.annee !== carteRef.annee);
    suivanteRef = (autres.length ? autres : oeuvres.filter((o) => o.id !== carteRef.id))[0] || oeuvres[0];
    resultatAnnees = null;
  }

  // ---------- Sons WebAudio ----------
  let audio;
  function bip(freq, duree = 0.12, type = "square", delai = 0) {
    if (!etat.son) return;
    try {
      audio ||= new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.04, audio.currentTime + delai);
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + delai + duree);
      o.connect(g).connect(audio.destination);
      o.start(audio.currentTime + delai);
      o.stop(audio.currentTime + delai + duree);
    } catch { /* indisponible */ }
  }
  const sonGain = () => [660, 880, 1320].forEach((f, i) => bip(f, 0.1, "square", i * 0.08));
  const sonPerte = () => [300, 200].forEach((f, i) => bip(f, 0.18, "sawtooth", i * 0.12));
  const sonJackpot = () => [523, 659, 784, 1047, 784, 1047].forEach((f, i) => bip(f, 0.12, "square", i * 0.09));

  // ---------- Pari Table Chrono ----------
  function parier(choix) {
    if (joue || !carte || etat.jetons <= 0) return;
    const miseEff = Math.min(mise, etat.jetons);
    joue = true;
    const bon = choix === carte.epoque;
    const c = cote(carte.epoque);
    const [a, b] = etat.modele[carte.epoque] || [1, 1];
    etat.modele[carte.epoque] = bon ? [a + 1, b] : [a, b + 1];

    let gainNet = 0;
    if (bon) {
      gainNet = Math.round(miseEff * c) - miseEff;
      etat.jetons += gainNet;
      etat.serie++;
    } else {
      etat.jetons -= miseEff;
      etat.serie = 0;
    }

    let jackpot = false;
    if (etat.serie > 0 && etat.serie % 5 === 0) {
      etat.jetons += 25;
      jackpot = true;
    }

    const totalDelta = bon ? (gainNet + miseEff) + (jackpot ? 25 : 0) : -miseEff;
    enregistrerHisto(carte.annee, carte.epoque, bon, totalDelta);
    if (mise > etat.jetons && etat.jetons > 0) mise = etat.jetons;
    sauver();
    rendre({ bon, gainNet, miseEff, jackpot });
    if (jackpot) { sonJackpot(); window.glitchEcran?.("rvb"); }
    else if (bon) sonGain();
    else sonPerte();
  }

  // ---------- Pari Plus récent / Plus ancien ----------
  function parierAnnee(sens) {
    if (resultatAnnees || !carteRef || !suivanteRef || etat.jetons <= 0) return;
    const miseEff = Math.min(mise, etat.jetons);
    const vraiSens = suivanteRef.annee > carteRef.annee ? "recent" : "ancien";
    const bon = sens === vraiSens;
    const delta = bon ? miseEff : -miseEff;
    etat.jetons = Math.max(0, etat.jetons + delta);
    if (bon) etat.serie++;
    else etat.serie = 0;
    enregistrerHisto(suivanteRef.annee, suivanteRef.epoque, bon, delta);
    if (mise > etat.jetons && etat.jetons > 0) mise = etat.jetons;
    sauver();
    resultatAnnees = { bon, delta, carte: suivanteRef };
    rendre();
    if (bon) sonGain(); else sonPerte();
  }

  // ---------- Roue temporelle animée ----------
  function dessinerRoue(canvas, angle) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const w = canvas.width, h = canvas.height;
    const cx = w / 2, cy = h / 2, r = Math.min(cx, cy) - 10;
    const n = secteursRoue.length;
    const arc = (Math.PI * 2) / n;

    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < n; i++) {
      const start = angle + i * arc;
      const end = start + arc;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, start, end);
      ctx.closePath();
      ctx.fillStyle = secteursRoue[i].couleur;
      ctx.fill();
      ctx.strokeStyle = "#f6f1e4";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.fillStyle = "#fff";
      ctx.font = "bold 11px monospace";
      ctx.textAlign = "right";
      ctx.fillText(secteursRoue[i].label, r - 10, 4);
      ctx.restore();
    }

    // Aiguille en haut (12h)
    ctx.beginPath();
    ctx.moveTo(cx, 2);
    ctx.lineTo(cx - 8, 18);
    ctx.lineTo(cx + 8, 18);
    ctx.closePath();
    ctx.fillStyle = "#ffd166";
    ctx.fill();
  }

  function lancerRoue(canvas, statusEl) {
    if (spinning || etat.jetons <= 0) return;
    const miseEff = Math.min(mise, etat.jetons);
    spinning = true;
    const tours = 4 + Math.random() * 4;
    const cibleAngle = angleRoue + tours * Math.PI * 2;
    const debut = performance.now();
    const duree = 1700;

    function animer(now) {
      const t = Math.min(1, (now - debut) / duree);
      const ease = 1 - Math.pow(1 - t, 3);
      angleRoue = angleRoue + (cibleAngle - angleRoue) * ease;
      dessinerRoue(canvas, angleRoue);
      if (Math.random() < 0.35) bip(520 + t * 260, 0.03, "triangle");

      if (t < 1) {
        angleRoue = cibleAngle * ease + (angleRoue - cibleAngle * ease) * 0;
        requestAnimationFrame(animer);
      } else {
        angleRoue = cibleAngle % (Math.PI * 2);
        dessinerRoue(canvas, angleRoue);
        const n = secteursRoue.length;
        const arc = (Math.PI * 2) / n;
        const pointeurAngle = ((Math.PI * 1.5 - angleRoue) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
        const idx = Math.floor(pointeurAngle / arc) % n;
        const sec = secteursRoue[idx];

        let delta = 0;
        if (sec.bonus > 0) {
          delta = sec.bonus;
          etat.jetons += delta;
          etat.serie++;
        } else if (sec.mult > 0) {
          delta = Math.round(miseEff * sec.mult) - miseEff;
          etat.jetons += delta;
          etat.serie++;
        } else {
          delta = -miseEff;
          etat.jetons = Math.max(0, etat.jetons - miseEff);
          etat.serie = 0;
        }

        enregistrerHisto(2046, "futur", delta >= 0, delta);
        if (mise > etat.jetons && etat.jetons > 0) mise = etat.jetons;
        sauver();
        const signe = delta >= 0 ? `+${delta}` : `${delta}`;
        dernierSecteurMsg = tr("ca_roue_resultat", { s: sec.label, d: signe });
        if (statusEl) statusEl.textContent = dernierSecteurMsg;
        if (delta > 0) sonGain(); else sonPerte();
        spinning = false;
        rendre();
      }
    }
    requestAnimationFrame(animer);
  }

  // ---------- Rendu principal ----------
  function rendre(resultat) {
    const zone = $("#ca-zone");
    if (!zone) return;

    $("#ca-jetons").textContent = etat.jetons;
    $("#ca-serie").textContent = etat.serie;
    $("#ca-son").setAttribute("aria-pressed", String(etat.son));
    $("#ca-son").textContent = (etat.son ? "🔊 " : "🔇 ") + window.t("ca_son");
    $("#ca-chances").textContent =
      `${window.t("ca_vos_chances")} : ${window.t("ca_ep_passe")} ${Math.round(chance("passe") * 100)} % · ${window.t("ca_ep_futur")} ${Math.round(chance("futur") * 100)} %`;

    document.querySelectorAll("#ca-mises .jeton").forEach((b) => {
      const v = b.dataset.mise === "all" ? etat.jetons : +b.dataset.mise;
      b.setAttribute("aria-pressed", String(v > 0 && v === mise));
    });

    document.querySelectorAll(".ca-mode").forEach((btn) => {
      const actif = btn.dataset.mode === modeActif;
      btn.setAttribute("aria-selected", String(actif));
      btn.setAttribute("aria-pressed", String(actif));
    });

    zone.replaceChildren();

    if (modeActif === "table") {
      if (!carte) return;
      const titre = window.tTitre ? window.tTitre(carte) : carte.titre;
      const texte = window.tTexte ? window.tTexte(carte) : carte.texte;

      const plateau = elt("div", "ca-plateau");
      const lameCarte = elt("div", "ca-carte" + (joue ? " retournee" : ""));
      const face = elt("div", "ca-face");
      face.append(elt("span", "ca-symbole", "♠"), elt("p", "ca-titre", titre), elt("span", "ca-symbole bas", "♠"));
      const dos = elt("div", "ca-dos " + carte.epoque);
      dos.append(
        elt("p", "ca-annee", String(carte.annee)),
        elt("p", "ca-ep", carte.epoque === "passe" ? window.t("ca_passe") : window.t("ca_futur")),
        elt("p", "ca-texte", texte)
      );
      lameCarte.append(face, dos);
      plateau.append(lameCarte);

      const annonce = bluff ? (prediction.epoque === "passe" ? "futur" : "passe") : prediction.epoque;
      const croup = elt("div", "ca-croupier");
      croup.append(
        elt("span", "ca-avatar", "🤖🎩"),
        elt("strong", null, window.t("ca_croupier")),
        elt("p", null, tr("ca_pense", {
          e: window.t(annonce === "passe" ? "ca_ep_passe" : "ca_ep_futur"),
          p: Math.round(prediction.p * 100)
        }))
      );
      plateau.append(croup);
      zone.append(plateau);

      if (!joue) {
        const boutons = elt("div", "ca-paris");
        for (const ep of ["passe", "futur"]) {
          const b = elt("button", "btn ca-pari " + ep);
          b.type = "button";
          b.disabled = etat.jetons <= 0;
          b.append(
            elt("span", null, window.t(ep === "passe" ? "ca_passe" : "ca_futur")),
            elt("small", null, `${window.t("ca_cote")} ×${cote(ep)}`)
          );
          b.addEventListener("click", () => parier(ep));
          boutons.append(b);
        }
        zone.append(boutons);
        if (etat.jetons <= 0) zone.append(elt("p", "ca-message ko", window.t("ca_ruine")));
      } else if (resultat) {
        zone.append(elt(
          "p",
          "ca-message " + (resultat.bon ? "ok" : "ko"),
          resultat.bon
            ? tr("ca_gagne", { n: resultat.gainNet + resultat.miseEff })
            : tr("ca_perdu", { n: resultat.miseEff })
        ));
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
    } else if (modeActif === "roue") {
      const wrap = elt("div", "ca-roue-bloc");
      const canvas = document.createElement("canvas");
      canvas.width = 220;
      canvas.height = 220;
      canvas.className = "ca-roue-canvas";
      const status = elt("p", "ca-message", dernierSecteurMsg || "");
      const btn = elt("button", "btn btn-primary", window.t("ca_lancer_roue"));
      btn.type = "button";
      btn.disabled = spinning || etat.jetons <= 0;
      btn.addEventListener("click", () => lancerRoue(canvas, status));
      wrap.append(canvas, status, btn);
      zone.append(wrap);
      dessinerRoue(canvas, angleRoue);
    } else if (modeActif === "annees") {
      if (!carteRef) preparerAnnees();
      if (carteRef && suivanteRef) {
        const titreRef = window.tTitre ? window.tTitre(carteRef) : carteRef.titre;
        zone.append(elt("p", "ca-message", tr("ca_annee_actuelle", { a: carteRef.annee, t: titreRef })));
        if (!resultatAnnees) {
          const actions = elt("div", "ca-paris");
          const bRec = elt("button", "btn ca-pari futur", tr("ca_plus_recent", { a: carteRef.annee }));
          const bAnc = elt("button", "btn ca-pari passe", tr("ca_plus_ancien", { a: carteRef.annee }));
          bRec.type = bAnc.type = "button";
          bRec.disabled = bAnc.disabled = etat.jetons <= 0;
          bRec.addEventListener("click", () => parierAnnee("recent"));
          bAnc.addEventListener("click", () => parierAnnee("ancien"));
          actions.append(bRec, bAnc);
          zone.append(actions);
        } else {
          const tSuiv = window.tTitre ? window.tTitre(suivanteRef) : suivanteRef.titre;
          zone.append(elt(
            "p",
            "ca-message " + (resultatAnnees.bon ? "ok" : "ko"),
            `${suivanteRef.annee} — ${tSuiv} (${resultatAnnees.delta >= 0 ? `+${resultatAnnees.delta}` : resultatAnnees.delta})`
          ));
          const suiv = elt("button", "btn btn-primary", window.t("ca_suivante"));
          suiv.type = "button";
          suiv.addEventListener("click", () => { preparerAnnees(); rendre(); });
          zone.append(suiv);
        }
      }
    }

    if (etat.historique.length) {
      const bloc = elt("div", "ca-historique");
      bloc.append(elt("h3", null, window.t("ca_historique")));
      const ul = elt("ul");
      for (const h of etat.historique) {
        const sign = h.delta >= 0 ? `+${h.delta}` : `${h.delta}`;
        const epLabel = h.epoque === "passe" ? "2006–2026" : "2026–2046";
        ul.append(elt("li", h.bon ? "ok" : "ko", `${h.annee} (${epLabel}) · ${sign}`));
      }
      bloc.append(ul);
      zone.append(bloc);
    }
  }

  // ---------- Machine temporelle 3 rouleaux ----------
  const symboles = ["2006", "2026", "2046", "777", "♠"];
  function machineTemporelle() {
    if (spinning) return;
    const oeuvres = window.OEUVRES || [];
    if (!oeuvres.length) return;
    spinning = true;
    const aff = $("#ca-roue");
    const choix = oeuvres[Math.floor(Math.random() * oeuvres.length)];
    const finalRoues = [String(choix.annee), symboles[Math.floor(Math.random() * symboles.length)], choix.epoque === "futur" ? "2046" : "2026"];
    let step = 0;

    const tick = () => {
      if (step < 16) {
        if (aff) aff.textContent = [0, 1, 2].map(() => symboles[Math.floor(Math.random() * symboles.length)]).join(" | ");
        bip(380 + step * 28, 0.04);
        step++;
        setTimeout(tick, 45 + step * 10);
      } else {
        if (aff) aff.textContent = finalRoues.join(" | ");
        if (finalRoues[0] === finalRoues[2] || (finalRoues[0] === "777" && finalRoues[1] === "777")) {
          etat.jetons += 5;
          sauver();
          rendre();
          sonGain();
          toast(tr("ca_spin_gain", { n: 5 }));
        } else {
          bip(240, 0.12, "triangle");
          toast(window.t("ca_spin_rien"));
        }
        spinning = false;
        setTimeout(() => window.allerOeuvre?.(choix.id), 650);
      }
    };
    tick();
  }

  function toast(msg) {
    const t = elt("div", "toast", msg);
    t.setAttribute("role", "status");
    document.body.append(t);
    setTimeout(() => t.classList.add("part"), 2200);
    setTimeout(() => t.remove(), 2800);
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("#fen-casino")) return;

    document.querySelectorAll(".ca-mode").forEach((b) => {
      b.addEventListener("click", () => {
        modeActif = b.dataset.mode;
        if (modeActif === "annees" && !carteRef) preparerAnnees();
        rendre();
      });
    });

    document.querySelectorAll("#ca-mises .jeton").forEach((b) => {
      b.addEventListener("click", () => {
        mise = b.dataset.mise === "all" ? Math.max(1, etat.jetons) : +b.dataset.mise;
        rendre();
      });
    });

    $("#ca-son").addEventListener("click", () => {
      etat.son = !etat.son;
      sauver();
      rendre();
    });

    $("#ca-hasard").addEventListener("click", machineTemporelle);

    document.addEventListener("oeuvre-vue", (e) => {
      const cle = e.detail;
      if (!cle || etat.vues.includes(cle)) return;
      etat.vues.push(cle);
      etat.jetons += 1;
      if (etat.jetons === 1 && etat.serie === 0) {
        etat.jetons += 10;
        toast(window.t("ca_credit"));
      } else {
        toast(window.t("ca_visite"));
      }
      sauver();
      rendre();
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
    });

    document.addEventListener("langue", () => rendre());
    tirer();
  });
})();