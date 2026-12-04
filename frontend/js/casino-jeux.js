// Casino_temporel.exe : jeux supplémentaires et boutique des archives secrètes.
// Onglets dans la fenêtre du casino : Blackjack (js/casino.js) · Roulette · Machine à sous · Dés · Archives secrètes.
// Tous les jeux partagent les mêmes jetons (window.casinoJetons, défini par js/casino.js).
// Les jetons gagnés servent à ouvrir des dossiers secrets sur les événements (js/dossiers.js + js/evenements.js).
// Règles réelles : roulette européenne (un seul zéro), machine à trois rouleaux, Sic Bo (trois dés).

const TRADUCTIONS_CASINO_JEUX = {
  fr: { cj_titre: "Casino du temps", cj_desc: "Gagne des jetons aux jeux, puis dépense-les pour ouvrir les dossiers secrets des archives.", cj_bj: "Blackjack", cj_roulette: "Roulette", cj_slots: "Machine à sous", cj_des: "Dés", cj_archives: "Archives secrètes", cj_jetons: "Jetons", cj_mise: "Mise", cj_effacer: "Effacer les mises", cj_lancer: "Lancer la bille", cj_tourner: "Tirer le levier", cj_jeter: "Lancer les dés", cj_rouge: "Rouge", cj_noir: "Noir", cj_pair: "Pair", cj_impair: "Impair", cj_manque: "1 à 18", cj_passe: "19 à 36", cj_d1: "1re douzaine", cj_d2: "2e douzaine", cj_d3: "3e douzaine", cj_numero: "Numéro plein", cj_r_regle: "Roulette européenne : chances simples payées 1 pour 1, douzaines 2 pour 1, numéro plein 35 pour 1. Le zéro fait perdre les chances simples.", cj_s_regle: "Trois symboles identiques : gros gain. Le sablier ⌛ est le jackpot (×50).", cj_d_regle: "Sic Bo : Petit (total de 4 à 10) ou Grand (11 à 17) payés 1 pour 1, sauf si les trois dés sont identiques. Triple : 30 pour 1.", cj_petit: "Petit (4–10)", cj_grand: "Grand (11–17)", cj_triple: "Triple", cj_gagne: "Gagné : +{n} jetons", cj_perdu: "Perdu : −{n} jetons", cj_resultat: "Résultat : {r}", cj_pas_assez: "Pas assez de jetons.", cj_ruine: "Plus de jetons ? Visite une œuvre du musée (+1 jeton) ou demande un crédit.", cj_credit: "Crédit : +10 jetons", cj_ouvrir: "Ouvrir · {n} jetons", cj_ouverts: "{n} / {t} dossiers ouverts", cj_contexte: "Contexte", cj_secret: "Info secrète", cj_suite: "Et après ?", cj_voir: "Voir dans le fil du monde", cj_a_desc: "Chaque événement cache un dossier : pourquoi c'est arrivé, un fait peu connu, et ce qui s'est passé ensuite.", cj_paiement: "Gains", cj_derniers: "Derniers tirages" },
  en: { cj_titre: "Time Casino", cj_desc: "Win chips at the games, then spend them to open the archives' secret files.", cj_bj: "Blackjack", cj_roulette: "Roulette", cj_slots: "Slot machine", cj_des: "Dice", cj_archives: "Secret archives", cj_jetons: "Chips", cj_mise: "Bet", cj_effacer: "Clear bets", cj_lancer: "Spin the ball", cj_tourner: "Pull the lever", cj_jeter: "Roll the dice", cj_rouge: "Red", cj_noir: "Black", cj_pair: "Even", cj_impair: "Odd", cj_manque: "1 to 18", cj_passe: "19 to 36", cj_d1: "1st dozen", cj_d2: "2nd dozen", cj_d3: "3rd dozen", cj_numero: "Straight number", cj_r_regle: "European roulette: even-money bets pay 1 to 1, dozens 2 to 1, a straight number 35 to 1. Zero loses even-money bets.", cj_s_regle: "Three matching symbols: big win. The hourglass ⌛ is the jackpot (×50).", cj_d_regle: "Sic Bo: Small (total 4 to 10) or Big (11 to 17) pay 1 to 1, unless all three dice match. Triple: 30 to 1.", cj_petit: "Small (4–10)", cj_grand: "Big (11–17)", cj_triple: "Triple", cj_gagne: "Won: +{n} chips", cj_perdu: "Lost: −{n} chips", cj_resultat: "Result: {r}", cj_pas_assez: "Not enough chips.", cj_ruine: "Out of chips? Visit a museum piece (+1 chip) or ask for a credit.", cj_credit: "Credit: +10 chips", cj_ouvrir: "Open · {n} chips", cj_ouverts: "{n} / {t} files opened", cj_contexte: "Context", cj_secret: "Secret fact", cj_suite: "What next?", cj_voir: "Show in the world feed", cj_a_desc: "Each event hides a file: why it happened, a little-known fact, and what happened next.", cj_paiement: "Payouts", cj_derniers: "Last results" },
  ar: { cj_titre: "كازينو الزمن", cj_desc: "اربح القطع في الألعاب، ثم أنفقها لفتح الملفات السرية للأرشيف.", cj_bj: "بلاك جاك", cj_roulette: "الروليت", cj_slots: "آلة القمار", cj_des: "النرد", cj_archives: "الأرشيف السري", cj_jetons: "القطع", cj_mise: "الرهان", cj_effacer: "مسح الرهانات", cj_lancer: "أطلق الكرة", cj_tourner: "اسحب الذراع", cj_jeter: "ارمِ النرد", cj_rouge: "أحمر", cj_noir: "أسود", cj_pair: "زوجي", cj_impair: "فردي", cj_manque: "من 1 إلى 18", cj_passe: "من 19 إلى 36", cj_d1: "الدزينة الأولى", cj_d2: "الدزينة الثانية", cj_d3: "الدزينة الثالثة", cj_numero: "رقم واحد", cj_r_regle: "الروليت الأوروبية: الرهانات البسيطة تُدفع 1 مقابل 1، الدزينات 2 مقابل 1، والرقم الواحد 35 مقابل 1. الصفر يُخسر الرهانات البسيطة.", cj_s_regle: "ثلاثة رموز متطابقة: ربح كبير. الساعة الرملية ⌛ هي الجائزة الكبرى (×50).", cj_d_regle: "سيك بو: صغير (المجموع من 4 إلى 10) أو كبير (من 11 إلى 17) يُدفع 1 مقابل 1، إلا إذا تطابقت النردات الثلاث. الثلاثي: 30 مقابل 1.", cj_petit: "صغير (4–10)", cj_grand: "كبير (11–17)", cj_triple: "ثلاثي", cj_gagne: "ربحت: +{n} قطعة", cj_perdu: "خسرت: −{n} قطعة", cj_resultat: "النتيجة: {r}", cj_pas_assez: "لا توجد قطع كافية.", cj_ruine: "نفدت القطع؟ زر قطعة في المتحف (+1) أو اطلب رصيدًا.", cj_credit: "رصيد: +10 قطع", cj_ouvrir: "افتح · {n} قطعة", cj_ouverts: "{n} / {t} ملفات مفتوحة", cj_contexte: "السياق", cj_secret: "معلومة سرية", cj_suite: "وماذا بعد؟", cj_voir: "اعرض في مسار العالم", cj_a_desc: "كل حدث يخفي ملفًا: لماذا حدث، ومعلومة قليلة الشهرة، وما جرى بعده.", cj_paiement: "الأرباح", cj_derniers: "آخر النتائج" },
  zh: { cj_titre: "时光赌场", cj_desc: "在游戏中赢取筹码，然后用它们打开档案的秘密卷宗。", cj_bj: "二十一点", cj_roulette: "轮盘", cj_slots: "老虎机", cj_des: "骰子", cj_archives: "秘密档案", cj_jetons: "筹码", cj_mise: "下注", cj_effacer: "清除下注", cj_lancer: "转动小球", cj_tourner: "拉动拉杆", cj_jeter: "掷骰子", cj_rouge: "红", cj_noir: "黑", cj_pair: "双", cj_impair: "单", cj_manque: "1 至 18", cj_passe: "19 至 36", cj_d1: "第一打", cj_d2: "第二打", cj_d3: "第三打", cj_numero: "单个号码", cj_r_regle: "欧式轮盘：简单注 1 赔 1，打注 2 赔 1，单个号码 35 赔 1。零号出现时简单注全输。", cj_s_regle: "三个相同符号：大奖。沙漏 ⌛ 是头奖（×50）。", cj_d_regle: "骰宝：小（总数 4 至 10）或大（11 至 17）1 赔 1，三颗骰子相同则输。围骰：30 赔 1。", cj_petit: "小（4–10）", cj_grand: "大（11–17）", cj_triple: "围骰", cj_gagne: "赢了：+{n} 筹码", cj_perdu: "输了：−{n} 筹码", cj_resultat: "结果：{r}", cj_pas_assez: "筹码不足。", cj_ruine: "筹码用完了？参观一件展品（+1）或申请借款。", cj_credit: "借款：+10 筹码", cj_ouvrir: "打开 · {n} 筹码", cj_ouverts: "已打开 {n} / {t} 份卷宗", cj_contexte: "背景", cj_secret: "秘密信息", cj_suite: "后来呢？", cj_voir: "在世界时间线中查看", cj_a_desc: "每个事件都藏着一份卷宗：为什么发生、一个鲜为人知的事实，以及后来发生了什么。", cj_paiement: "赔率", cj_derniers: "最近结果" },
  es: { cj_titre: "Casino del tiempo", cj_desc: "Gana fichas en los juegos y gástalas para abrir los expedientes secretos del archivo.", cj_bj: "Blackjack", cj_roulette: "Ruleta", cj_slots: "Tragaperras", cj_des: "Dados", cj_archives: "Archivo secreto", cj_jetons: "Fichas", cj_mise: "Apuesta", cj_effacer: "Borrar apuestas", cj_lancer: "Lanzar la bola", cj_tourner: "Tirar de la palanca", cj_jeter: "Tirar los dados", cj_rouge: "Rojo", cj_noir: "Negro", cj_pair: "Par", cj_impair: "Impar", cj_manque: "1 a 18", cj_passe: "19 a 36", cj_d1: "1.ª docena", cj_d2: "2.ª docena", cj_d3: "3.ª docena", cj_numero: "Pleno", cj_r_regle: "Ruleta europea: suertes sencillas 1 a 1, docenas 2 a 1, pleno 35 a 1. El cero hace perder las suertes sencillas.", cj_s_regle: "Tres símbolos iguales: gran premio. El reloj de arena ⌛ es el bote (×50).", cj_d_regle: "Sic Bo: Pequeño (total de 4 a 10) o Grande (11 a 17) pagan 1 a 1, salvo si los tres dados son iguales. Triple: 30 a 1.", cj_petit: "Pequeño (4–10)", cj_grand: "Grande (11–17)", cj_triple: "Triple", cj_gagne: "Ganado: +{n} fichas", cj_perdu: "Perdido: −{n} fichas", cj_resultat: "Resultado: {r}", cj_pas_assez: "No tienes suficientes fichas.", cj_ruine: "¿Sin fichas? Visita una obra del museo (+1) o pide un crédito.", cj_credit: "Crédito: +10 fichas", cj_ouvrir: "Abrir · {n} fichas", cj_ouverts: "{n} / {t} expedientes abiertos", cj_contexte: "Contexto", cj_secret: "Dato secreto", cj_suite: "¿Y después?", cj_voir: "Ver en la cronología", cj_a_desc: "Cada acontecimiento esconde un expediente: por qué ocurrió, un dato poco conocido y qué pasó después.", cj_paiement: "Pagos", cj_derniers: "Últimos resultados" },
  it: { cj_titre: "Casinò del tempo", cj_desc: "Vinci gettoni ai giochi, poi spendili per aprire i fascicoli segreti dell'archivio.", cj_bj: "Blackjack", cj_roulette: "Roulette", cj_slots: "Slot machine", cj_des: "Dadi", cj_archives: "Archivio segreto", cj_jetons: "Gettoni", cj_mise: "Puntata", cj_effacer: "Cancella puntate", cj_lancer: "Lancia la pallina", cj_tourner: "Tira la leva", cj_jeter: "Lancia i dadi", cj_rouge: "Rosso", cj_noir: "Nero", cj_pair: "Pari", cj_impair: "Dispari", cj_manque: "1-18", cj_passe: "19-36", cj_d1: "1ª dozzina", cj_d2: "2ª dozzina", cj_d3: "3ª dozzina", cj_numero: "Numero pieno", cj_r_regle: "Roulette europea: chance semplici pagate 1 a 1, dozzine 2 a 1, numero pieno 35 a 1. Lo zero fa perdere le chance semplici.", cj_s_regle: "Tre simboli uguali: grande vincita. La clessidra ⌛ è il jackpot (×50).", cj_d_regle: "Sic Bo: Piccolo (totale da 4 a 10) o Grande (da 11 a 17) pagano 1 a 1, salvo se i tre dadi sono uguali. Tripla: 30 a 1.", cj_petit: "Piccolo (4–10)", cj_grand: "Grande (11–17)", cj_triple: "Tripla", cj_gagne: "Vinto: +{n} gettoni", cj_perdu: "Perso: −{n} gettoni", cj_resultat: "Risultato: {r}", cj_pas_assez: "Gettoni insufficienti.", cj_ruine: "Niente gettoni? Visita un'opera del museo (+1) o chiedi un credito.", cj_credit: "Credito: +10 gettoni", cj_ouvrir: "Apri · {n} gettoni", cj_ouverts: "{n} / {t} fascicoli aperti", cj_contexte: "Contesto", cj_secret: "Informazione segreta", cj_suite: "E dopo?", cj_voir: "Vedi nella cronologia", cj_a_desc: "Ogni evento nasconde un fascicolo: perché è successo, un fatto poco noto e cosa è successo dopo.", cj_paiement: "Vincite", cj_derniers: "Ultimi risultati" },
  pt: { cj_titre: "Cassino do tempo", cj_desc: "Ganhe fichas nos jogos e gaste-as para abrir os dossiês secretos do arquivo.", cj_bj: "Blackjack", cj_roulette: "Roleta", cj_slots: "Caça-níqueis", cj_des: "Dados", cj_archives: "Arquivo secreto", cj_jetons: "Fichas", cj_mise: "Aposta", cj_effacer: "Limpar apostas", cj_lancer: "Lançar a bola", cj_tourner: "Puxar a alavanca", cj_jeter: "Jogar os dados", cj_rouge: "Vermelho", cj_noir: "Preto", cj_pair: "Par", cj_impair: "Ímpar", cj_manque: "1 a 18", cj_passe: "19 a 36", cj_d1: "1ª dúzia", cj_d2: "2ª dúzia", cj_d3: "3ª dúzia", cj_numero: "Número pleno", cj_r_regle: "Roleta europeia: apostas simples pagam 1 para 1, dúzias 2 para 1, número pleno 35 para 1. O zero faz perder as apostas simples.", cj_s_regle: "Três símbolos iguais: grande prêmio. A ampulheta ⌛ é o jackpot (×50).", cj_d_regle: "Sic Bo: Pequeno (total de 4 a 10) ou Grande (11 a 17) pagam 1 para 1, exceto se os três dados forem iguais. Trinca: 30 para 1.", cj_petit: "Pequeno (4–10)", cj_grand: "Grande (11–17)", cj_triple: "Trinca", cj_gagne: "Ganhou: +{n} fichas", cj_perdu: "Perdeu: −{n} fichas", cj_resultat: "Resultado: {r}", cj_pas_assez: "Fichas insuficientes.", cj_ruine: "Sem fichas? Visite uma obra do museu (+1) ou peça um crédito.", cj_credit: "Crédito: +10 fichas", cj_ouvrir: "Abrir · {n} fichas", cj_ouverts: "{n} / {t} dossiês abertos", cj_contexte: "Contexto", cj_secret: "Informação secreta", cj_suite: "E depois?", cj_voir: "Ver na linha do tempo", cj_a_desc: "Cada acontecimento esconde um dossiê: por que aconteceu, um fato pouco conhecido e o que aconteceu depois.", cj_paiement: "Pagamentos", cj_derniers: "Últimos resultados" },
};
for (const [langue, textes] of Object.entries(TRADUCTIONS_CASINO_JEUX)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const T = (k) => (window.t ? window.t(k) : k);
  const tr = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, b), T(k));
  const langue = () => window.langueCourante?.() || "fr";
  const elt = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const bouton = (cls, txt, fn) => { const b = elt("button", "btn " + (cls || ""), txt); b.type = "button"; if (fn) b.addEventListener("click", fn); return b; };
  const lire = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* indisponible */ } };
  const J = () => window.casinoJetons;
  const jetons = () => J()?.valeur() ?? 0;
  const hasard = (n) => { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] % n; }; // tirage équitable

  // ---------- Sons courts ----------
  let audio = null;
  function bip(f, d = 0.08, type = "square", delai = 0, vol = 0.05) {
    try {
      audio ??= new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain(), t0 = audio.currentTime + delai;
      o.type = type; o.frequency.value = f; g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
      o.connect(g).connect(audio.destination); o.start(t0); o.stop(t0 + d + 0.02);
    } catch { /* pas de son */ }
  }
  const sonGain = () => [523, 659, 784, 1047].forEach((f, k) => bip(f, 0.14, "triangle", k * 0.08, 0.06));
  const sonPerte = () => [330, 247].forEach((f, k) => bip(f, 0.18, "sawtooth", k * 0.12, 0.04));

  // ---------- Éléments communs ----------
  let onglet = "bj";
  const panneaux = {};
  function barreJetons() {
    const b = elt("div", "cj-barre");
    const s = elt("strong", "cj-jetons", String(jetons())); s.dir = "ltr";
    b.append(elt("span", null, T("cj_jetons") + " "), s);
    return b;
  }
  function majJetons() { document.querySelectorAll(".cj-jetons").forEach((e) => (e.textContent = String(jetons()))); }
  function choixMise(etatMise) {
    const z = elt("div", "cj-mises");
    z.setAttribute("role", "radiogroup"); z.setAttribute("aria-label", T("cj_mise"));
    z.append(elt("span", null, T("cj_mise") + " :"));
    for (const [v, c] of [[1, "#2f6b3d"], [5, "#b0244f"], [10, "#1d4d6b"], [25, "#6b3a8a"]]) {
      const j = elt("button", "jeton" + (etatMise.v === v ? " choisi" : ""), String(v));
      j.type = "button"; j.dir = "ltr"; j.style.setProperty("--c", c); j.setAttribute("aria-pressed", String(etatMise.v === v));
      j.addEventListener("click", () => { etatMise.v = v; z.querySelectorAll(".jeton").forEach((x) => { x.classList.toggle("choisi", x === j); x.setAttribute("aria-pressed", String(x === j)); }); });
      z.append(j);
    }
    return z;
  }
  function message(zone, texte, type = "") { const m = $(".cj-message", zone); m.className = "cj-message " + type; m.textContent = texte; }
  function payer(mise, gain, zone) {
    // mise déjà retirée ; gain = total rendu (mise comprise)
    if (gain > 0) J().changer(gain);
    const net = gain - mise;
    if (net > 0) { message(zone, tr("cj_gagne", { n: net }), "ok"); sonGain(); if (net >= 100) window.glitchEcran?.("rvb"); }
    else if (net < 0) { message(zone, tr("cj_perdu", { n: -net }), "ko"); sonPerte(); }
    else message(zone, "=", "");
    majJetons();
  }
  function ruine(zone) {
    if (jetons() > 0) return false;
    message(zone, T("cj_ruine"), "ko");
    const b = bouton("btn-primary", T("cj_credit"), () => { J().credit(); majJetons(); message(zone, ""); b.remove(); });
    $(".cj-message", zone).after(b);
    return true;
  }

  // ---------- Roulette européenne ----------
  const ROUGES = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
  const ROUE = [0, 32, 15, 19, 4, 21, 2, 25, 17, 34, 6, 27, 13, 36, 11, 30, 8, 23, 10, 5, 24, 16, 33, 1, 20, 14, 31, 9, 22, 18, 29, 7, 28, 12, 35, 3, 26];
  const couleurNum = (n) => (n === 0 ? "#1f7a3e" : ROUGES.has(n) ? "#b3122e" : "#151515");
  const roulette = { mises: [], mise: { v: 5 }, angle: 0, tourne: false, historique: lire("cj-roulette", []) };
  const PARIS = {
    rouge: { cle: "cj_rouge", gagne: (n) => ROUGES.has(n), paie: 2 }, noir: { cle: "cj_noir", gagne: (n) => n > 0 && !ROUGES.has(n), paie: 2 },
    pair: { cle: "cj_pair", gagne: (n) => n > 0 && n % 2 === 0, paie: 2 }, impair: { cle: "cj_impair", gagne: (n) => n % 2 === 1, paie: 2 },
    manque: { cle: "cj_manque", gagne: (n) => n >= 1 && n <= 18, paie: 2 }, passe: { cle: "cj_passe", gagne: (n) => n >= 19, paie: 2 },
    d1: { cle: "cj_d1", gagne: (n) => n >= 1 && n <= 12, paie: 3 }, d2: { cle: "cj_d2", gagne: (n) => n >= 13 && n <= 24, paie: 3 }, d3: { cle: "cj_d3", gagne: (n) => n >= 25, paie: 3 },
  };
  function dessinerRoue(c, angle, bille) {
    const g = c.getContext("2d"), r = c.width / 2;
    g.clearRect(0, 0, c.width, c.height);
    g.save(); g.translate(r, r);
    g.fillStyle = "#5a3a1a"; g.beginPath(); g.arc(0, 0, r - 2, 0, Math.PI * 2); g.fill();
    const pas = (Math.PI * 2) / ROUE.length;
    ROUE.forEach((n, k) => {
      const a0 = angle + k * pas - Math.PI / 2 - pas / 2;
      g.fillStyle = couleurNum(n); g.beginPath(); g.moveTo(0, 0); g.arc(0, 0, r - 12, a0, a0 + pas); g.closePath(); g.fill();
      g.strokeStyle = "#d9b45a"; g.lineWidth = 1; g.stroke();
      g.save(); g.rotate(a0 + pas / 2); g.fillStyle = "#fff"; g.font = "bold 11px Segoe UI, sans-serif"; g.textAlign = "center"; g.fillText(String(n), r - 26, 4); g.restore();
    });
    g.fillStyle = "#2a1a0a"; g.beginPath(); g.arc(0, 0, r * 0.45, 0, Math.PI * 2); g.fill();
    g.fillStyle = "#d9b45a"; g.beginPath(); g.arc(0, 0, 8, 0, Math.PI * 2); g.fill();
    if (bille != null) { g.fillStyle = "#fff"; g.beginPath(); g.arc(Math.cos(bille) * (r - 40), Math.sin(bille) * (r - 40), 6, 0, Math.PI * 2); g.fill(); }
    g.restore();
  }
  function rendreRoulette(z) {
    z.replaceChildren(barreJetons(), elt("p", "cj-regle", T("cj_r_regle")));
    const plateau = elt("div", "cj-roulette");
    const c = elt("canvas", "cj-roue"); c.width = c.height = 240; c.setAttribute("aria-hidden", "true");
    plateau.append(c);
    const droite = elt("div", "cj-paris");
    droite.append(choixMise(roulette.mise));
    const grille = elt("div", "cj-grille-paris");
    for (const [id, p] of Object.entries(PARIS)) grille.append(bouton("cj-pari pari-" + id, T(p.cle), () => ajouterPari(z, { type: id })));
    droite.append(grille);
    const num = elt("div", "cj-numero");
    const champ = elt("input"); champ.type = "number"; champ.min = 0; champ.max = 36; champ.value = 17; champ.setAttribute("aria-label", T("cj_numero"));
    num.append(champ, bouton("cj-pari", T("cj_numero") + " (35:1)", () => { const n = Math.round(+champ.value); if (n >= 0 && n <= 36) ajouterPari(z, { type: "numero", n }); }));
    droite.append(num, elt("ul", "cj-liste-paris"));
    const actions = elt("div", "cj-actions");
    actions.append(bouton("", T("cj_effacer"), () => { J().changer(roulette.mises.reduce((s, m) => s + m.v, 0)); roulette.mises = []; majPari(z); majJetons(); }), bouton("btn-primary cj-lancer", T("cj_lancer"), () => lancerRoulette(z, c)));
    droite.append(actions);
    plateau.append(droite);
    z.append(plateau, elt("p", "cj-message"), elt("div", "cj-historique"));
    dessinerRoue(c, roulette.angle, null);
    majPari(z); majHistorique(z, roulette.historique.map((n) => ({ txt: String(n), couleur: couleurNum(n) })));
  }
  function ajouterPari(z, p) {
    if (roulette.tourne) return;
    if (jetons() < roulette.mise.v) { message(z, T("cj_pas_assez"), "ko"); return; }
    J().changer(-roulette.mise.v);
    const meme = roulette.mises.find((m) => m.type === p.type && m.n === p.n);
    if (meme) meme.v += roulette.mise.v; else roulette.mises.push({ ...p, v: roulette.mise.v });
    bip(880, 0.04); majPari(z); majJetons();
  }
  function libellePari(m) { return m.type === "numero" ? `${T("cj_numero")} ${m.n}` : T(PARIS[m.type].cle); }
  function majPari(z) {
    const ul = $(".cj-liste-paris", z); if (!ul) return;
    ul.replaceChildren(...roulette.mises.map((m) => elt("li", null, `${libellePari(m)} · ${m.v}`)));
  }
  function lancerRoulette(z, c) {
    if (roulette.tourne || !roulette.mises.length) { if (!roulette.mises.length) ruine(z); return; }
    roulette.tourne = true;
    const resultat = hasard(37), index = ROUE.indexOf(resultat), pas = (Math.PI * 2) / ROUE.length;
    const depart = roulette.angle, duree = 3200, t0 = performance.now();
    // la roue tourne, la bille tourne en sens inverse puis s'arrête sur la case gagnante (en haut)
    const finRoue = depart + Math.PI * 4 + Math.random() * Math.PI;
    const caseFinale = finRoue + index * pas - Math.PI / 2;
    const animer = (t) => {
      const p = Math.min(1, (t - t0) / duree), e = 1 - (1 - p) ** 3;
      roulette.angle = depart + (finRoue - depart) * e;
      const bille = caseFinale + (1 - e) * Math.PI * 10;
      dessinerRoue(c, roulette.angle, bille);
      if (p < 1 && Math.random() < 0.3) bip(1200 + Math.random() * 400, 0.015, "square", 0, 0.02);
      if (p < 1) requestAnimationFrame(animer);
      else {
        roulette.tourne = false;
        let mise = 0, gain = 0;
        for (const m of roulette.mises) { mise += m.v; const ok = m.type === "numero" ? m.n === resultat : PARIS[m.type].gagne(resultat); if (ok) gain += m.v * (m.type === "numero" ? 36 : PARIS[m.type].paie); }
        roulette.mises = []; majPari(z);
        roulette.historique = [resultat, ...roulette.historique].slice(0, 12); ecrire("cj-roulette", roulette.historique);
        payer(mise, gain, z);
        $(".cj-message", z).prepend(tr("cj_resultat", { r: resultat }) + " · ");
        majHistorique(z, roulette.historique.map((n) => ({ txt: String(n), couleur: couleurNum(n) })));
      }
    };
    requestAnimationFrame(animer);
  }
  function majHistorique(z, liste) {
    const h = $(".cj-historique", z); if (!h) return;
    h.replaceChildren();
    if (!liste.length) return;
    h.append(elt("span", null, T("cj_derniers") + " :"));
    for (const x of liste) { const s = elt("span", "cj-pastille", x.txt); s.dir = "ltr"; if (x.couleur) s.style.background = x.couleur; h.append(s); }
  }

  // ---------- Machine à sous (3 rouleaux) ----------
  // Symboles du musée ; poids = fréquence sur chaque rouleau. Gains pour une mise de 1.
  const SYMBOLES = [
    { s: "📜", poids: 7, x3: 5 }, { s: "💡", poids: 6, x3: 8 }, { s: "🌍", poids: 5, x3: 10 },
    { s: "🧬", poids: 4, x3: 15 }, { s: "🛰️", poids: 3, x3: 20 }, { s: "⌛", poids: 1, x3: 50 },
  ];
  const SAC = SYMBOLES.flatMap((x) => Array(x.poids).fill(x));
  const slots = { mise: { v: 1 }, tourne: false };
  function rendreSlots(z) {
    z.replaceChildren(barreJetons(), elt("p", "cj-regle", T("cj_s_regle")));
    const machine = elt("div", "cj-machine");
    const fenetre = elt("div", "cj-rouleaux");
    for (let k = 0; k < 3; k++) fenetre.append(elt("span", "cj-rouleau", SYMBOLES[k].s));
    machine.append(fenetre);
    const table = elt("table", "cj-gains");
    table.append(elt("caption", null, T("cj_paiement")));
    for (const x of [...SYMBOLES].reverse()) { const tr2 = elt("tr"); tr2.append(elt("td", null, x.s + x.s + x.s), elt("td", null, "×" + x.x3)); table.append(tr2); }
    const tr3 = elt("tr"); tr3.append(elt("td", null, "⌛⌛ ·"), elt("td", null, "×3")); table.append(tr3);
    const tr4 = elt("tr"); tr4.append(elt("td", null, "⌛ · ·"), elt("td", null, "×1")); table.append(tr4);
    machine.append(table);
    z.append(machine, choixMise(slots.mise), elt("div", "cj-actions"), elt("p", "cj-message"));
    $(".cj-actions", z).append(bouton("btn-primary cj-levier", T("cj_tourner"), () => tournerSlots(z)));
  }
  function gainSlots(r) {
    if (r[0] === r[1] && r[1] === r[2]) return r[0].x3;
    const sab = r.filter((x) => x.s === "⌛").length;
    return sab === 2 ? 3 : sab === 1 ? 1 : 0;
  }
  function tournerSlots(z) {
    if (slots.tourne) return;
    if (jetons() < slots.mise.v) { if (!ruine(z)) message(z, T("cj_pas_assez"), "ko"); return; }
    slots.tourne = true;
    const mise = slots.mise.v; J().changer(-mise); majJetons();
    const resultat = [0, 1, 2].map(() => SAC[hasard(SAC.length)]);
    const rouleaux = [...z.querySelectorAll(".cj-rouleau")];
    rouleaux.forEach((r) => r.classList.add("tourne"));
    const debut = performance.now();
    const minuteur = setInterval(() => {
      const ecoule = performance.now() - debut;
      rouleaux.forEach((r, k) => {
        if (ecoule < 900 + k * 450) { r.textContent = SAC[hasard(SAC.length)].s; }
        else if (r.classList.contains("tourne")) { r.classList.remove("tourne"); r.textContent = resultat[k].s; bip(300 + k * 120, 0.08, "triangle"); }
      });
      if (ecoule > 900 + 2 * 450 + 50) {
        clearInterval(minuteur); slots.tourne = false;
        const mult = gainSlots(resultat);
        if (mult >= 20) rouleaux.forEach((r) => r.classList.add("jackpot"));
        payer(mise, mise * mult, z);
      }
    }, 70);
  }

  // ---------- Dés : Sic Bo ----------
  const FACES = ["⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
  const des = { mise: { v: 5 }, roule: false, historique: lire("cj-des", []) };
  function rendreDes(z) {
    z.replaceChildren(barreJetons(), elt("p", "cj-regle", T("cj_d_regle")));
    const plateau = elt("div", "cj-des");
    for (let k = 0; k < 3; k++) plateau.append(elt("span", "cj-de", FACES[k * 2]));
    z.append(plateau, choixMise(des.mise));
    const actions = elt("div", "cj-actions");
    actions.append(bouton("cj-pari", T("cj_petit") + " · 1:1", () => jeterDes(z, "petit")), bouton("cj-pari", T("cj_grand") + " · 1:1", () => jeterDes(z, "grand")), bouton("cj-pari", T("cj_triple") + " · 30:1", () => jeterDes(z, "triple")));
    z.append(actions, elt("p", "cj-message"), elt("div", "cj-historique"));
    majHistorique(z, des.historique.map((x) => ({ txt: String(x) })));
  }
  function jeterDes(z, pari) {
    if (des.roule) return;
    if (jetons() < des.mise.v) { if (!ruine(z)) message(z, T("cj_pas_assez"), "ko"); return; }
    des.roule = true;
    const mise = des.mise.v; J().changer(-mise); majJetons();
    const r = [hasard(6) + 1, hasard(6) + 1, hasard(6) + 1], total = r[0] + r[1] + r[2], triple = r[0] === r[1] && r[1] === r[2];
    const faces = [...z.querySelectorAll(".cj-de")];
    let n = 0;
    const minuteur = setInterval(() => {
      faces.forEach((f) => { f.textContent = FACES[hasard(6)]; f.style.transform = `rotate(${hasard(40) - 20}deg)`; });
      bip(200 + hasard(200), 0.03, "square", 0, 0.03);
      if (++n > 12) {
        clearInterval(minuteur); des.roule = false;
        faces.forEach((f, k) => { f.textContent = FACES[r[k] - 1]; f.style.transform = ""; });
        let gain = 0;
        if (pari === "triple" && triple) gain = mise * 31;
        if (pari === "petit" && !triple && total >= 4 && total <= 10) gain = mise * 2;
        if (pari === "grand" && !triple && total >= 11 && total <= 17) gain = mise * 2;
        des.historique = [total, ...des.historique].slice(0, 12); ecrire("cj-des", des.historique);
        payer(mise, gain, z);
        $(".cj-message", z).prepend(tr("cj_resultat", { r: `${r.join(" + ")} = ${total}` }) + " · ");
        majHistorique(z, des.historique.map((x) => ({ txt: String(x) })));
      }
    }, 80);
  }

  // ---------- Archives secrètes : la boutique ----------
  const PRIX = { info: 5, majeure: 10, critique: 15 };
  const ouverts = new Set(lire("cj-dossiers", []));
  async function texteDossier(id) {
    const d = window.DOSSIERS_SECRETS?.[id];
    if (!d) return null;
    const l = langue();
    if (d[l]) return d[l];
    const base = d.en;
    if (!window.traduireApi) return base;
    const [contexte, secret, suite] = await Promise.all(["contexte", "secret", "suite"].map((k) => window.traduireApi(base[k], "en", l)));
    return { contexte: contexte || base.contexte, secret: secret || base.secret, suite: suite || base.suite };
  }
  async function rendreArchives(z) {
    const evs = [...(window.EVENEMENTS_DONNEES || [])].filter((e) => window.DOSSIERS_SECRETS?.[e.id]).sort((a, b) => a.annee - b.annee);
    z.replaceChildren(barreJetons(), elt("p", "cj-regle", T("cj_a_desc")), elt("p", "cj-compte", tr("cj_ouverts", { n: evs.filter((e) => ouverts.has(e.id)).length, t: evs.length })), elt("p", "cj-message"));
    const liste = elt("div", "cj-dossiers");
    z.append(liste);
    for (const ev of evs) {
      const carte = elt("article", "cj-dossier " + (ev.projection ? "projection" : ev.gravite) + (ouverts.has(ev.id) ? " ouvert" : ""));
      const tete = elt("header");
      const annee = elt("span", "cj-annee", String(ev.annee)); annee.dir = "ltr";
      const titre = elt("strong", null, langue() === "fr" ? ev.fr.titre : ev.en.titre);
      tete.append(annee, titre);
      carte.append(tete);
      window.textesEvenement?.(ev).then((t) => { if (t?.titre) titre.textContent = t.titre; }).catch(() => {});
      if (ouverts.has(ev.id)) afficherDossier(carte, ev);
      else {
        const prix = PRIX[ev.gravite] || 5;
        carte.append(elt("p", "cj-cadenas", "🔒 ████████ ██████ ████"));
        carte.append(bouton("cj-ouvrir", tr("cj_ouvrir", { n: prix }), () => {
          if (jetons() < prix) { if (!ruine(z)) message(z, T("cj_pas_assez"), "ko"); return; }
          J().changer(-prix); ouverts.add(ev.id); ecrire("cj-dossiers", [...ouverts]); majJetons(); sonGain();
          carte.classList.add("ouvert"); carte.querySelectorAll(".cj-cadenas, .cj-ouvrir").forEach((x) => x.remove());
          afficherDossier(carte, ev);
          $(".cj-compte", z).textContent = tr("cj_ouverts", { n: evs.filter((e) => ouverts.has(e.id)).length, t: evs.length });
        }));
      }
      liste.append(carte);
    }
  }
  async function afficherDossier(carte, ev) {
    const dl = elt("dl", "cj-fiche");
    carte.append(dl);
    const d = await texteDossier(ev.id);
    if (!d) return;
    for (const [k, v] of [["cj_contexte", d.contexte], ["cj_secret", d.secret], ["cj_suite", d.suite]]) dl.append(elt("dt", null, T(k)), elt("dd", null, v));
    carte.append(bouton("cj-voir", T("cj_voir"), () => window.montrerEvenement?.(ev.id)));
  }

  // ---------- Onglets ----------
  const ONGLETS = [["bj", "🃏", "cj_bj"], ["roulette", "🎡", "cj_roulette"], ["slots", "🎰", "cj_slots"], ["des", "🎲", "cj_des"], ["archives", "🔒", "cj_archives"]];
  const RENDUS = { roulette: rendreRoulette, slots: rendreSlots, des: rendreDes, archives: rendreArchives };
  function choisir(id) {
    onglet = id;
    document.querySelectorAll(".cj-onglet").forEach((b) => { const actif = b.dataset.onglet === id; b.classList.toggle("actif", actif); b.setAttribute("aria-selected", String(actif)); b.tabIndex = actif ? 0 : -1; });
    $("#ca-zone").hidden = id !== "bj";
    for (const [k, p] of Object.entries(panneaux)) { p.hidden = k !== id; }
    if (RENDUS[id]) RENDUS[id](panneaux[id]);
    $("#ca-titre").textContent = T(id === "bj" ? "ca_titre" : "cj_titre");
    const regle = document.querySelector('#fen-casino [data-i18n="ca_regle"]'); if (regle) regle.hidden = id !== "bj";
  }
  function libellesOnglets() {
    document.querySelectorAll(".cj-onglet").forEach((b) => { const o = ONGLETS.find((x) => x[0] === b.dataset.onglet); b.textContent = `${o[1]} ${T(o[2])}`; });
    const intro = $(".cj-intro"); if (intro) intro.textContent = T("cj_desc");
  }

  document.addEventListener("DOMContentLoaded", () => {
    const zone = $("#ca-zone");
    if (!zone) return;
    const barre = elt("div", "cj-onglets");
    barre.setAttribute("role", "tablist");
    for (const [id] of ONGLETS) {
      const b = elt("button", "cj-onglet"); b.type = "button"; b.dataset.onglet = id; b.setAttribute("role", "tab");
      b.addEventListener("click", () => choisir(id));
      barre.append(b);
    }
    // flèches gauche/droite entre les onglets
    barre.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      const ids = ONGLETS.map((o) => o[0]), i = ids.indexOf(onglet), sens = (e.key === "ArrowRight") !== (document.dir === "rtl") ? 1 : -1;
      const suivant = ids[(i + sens + ids.length) % ids.length]; choisir(suivant); $(`.cj-onglet[data-onglet="${suivant}"]`).focus();
    });
    zone.before(elt("p", "cj-intro"), barre);
    for (const [id] of ONGLETS.slice(1)) { const p = elt("div", "cj-panneau"); p.setAttribute("role", "tabpanel"); p.hidden = true; zone.after(p); panneaux[id] = p; }
    // l'ordre DOM des panneaux suit celui des onglets
    let apres = zone; for (const [id] of ONGLETS.slice(1)) { apres.after(panneaux[id]); apres = panneaux[id]; }
    libellesOnglets();
    choisir("bj");
    document.addEventListener("jetons", majJetons);
    document.addEventListener("langue", () => { libellesOnglets(); choisir(onglet); });
  });
})();
