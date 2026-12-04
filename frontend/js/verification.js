// Défi « Data Detective » : peut-on faire confiance au chiffre « naissances par seconde » ?
// Résultat contrôlé : le rythme des naissances affiché dans Population_mondiale.exe.
//   1. Source et règle de calcul : Σ (population du pays × natalité du pays ‰) ÷ 1000 ÷ secondes par an,
//      à partir des données Banque mondiale réellement chargées, comparé à l'agrégat « Monde » publié.
//   2. Rejouer une anomalie (doublon, valeur manquante, valeur incohérente) : résultat avant / après correction.
//   3. Accepter la correction ou laisser à vérifier, avec un motif. Le journal est gardé (localStorage) et exportable.

const TRADUCTIONS_VERIF = {
  fr: { v_bouton: "🔎 Vérifier ce chiffre", v_titre: "Peut-on faire confiance à ce chiffre ?", v_regle: "Règle de calcul", v_formule: "Σ (population × natalité ‰) ÷ 1000 ÷ 31 557 600 s", v_pays: "pays", v_resultat: "Résultat recalculé pays par pays", v_monde: "Agrégat « Monde » publié par la Banque mondiale", v_ecart: "Écart", v_sources: "Données sources (10 premiers pays par naissances)", v_col_pays: "Pays", v_col_pop: "Population", v_col_nat: "Natalité ‰", v_col_nais: "Naissances/s", v_rejouer: "Rejouer une anomalie", v_doublon: "Doublon", v_manquant: "Valeur manquante", v_incoherent: "Valeur incohérente", v_d_doublon: "Le pays {p} est importé deux fois (deux pages de l'API fusionnées).", v_d_manquant: "La natalité du pays {p} est absente : le calcul naïf la compte comme 0.", v_d_incoherent: "La natalité du pays {p} est saisie ×10 ({v} ‰ au lieu de {w} ‰).", v_avant: "Résultat initial", v_anomalie: "Avec l'anomalie", v_corrige: "Après correction", v_detecte: "Contrôle automatique", v_c_doublon: "code pays en double détecté → on garde une seule ligne", v_c_manquant: "valeur absente détectée → on utilise la natalité mondiale (estimation signalée)", v_c_incoherent: "valeur au-dessus du maximum plausible (60 ‰) → on divise par 10", v_par_jour: "soit {n} naissances par jour d'écart", v_motif: "Motif (facultatif pour accepter, conseillé pour laisser à vérifier)", v_accepter: "✔ Accepter la correction", v_laisser: "⚑ Laisser à vérifier", v_journal: "Journal des décisions", v_vide: "Aucune décision pour l'instant.", v_exporter: "Exporter le journal (JSON)", v_accepte: "accepté", v_a_verifier: "à vérifier", v_attente: "Données en cours de chargement…" },
  en: { v_bouton: "🔎 Check this figure", v_titre: "Can we trust this figure?", v_regle: "Calculation rule", v_formule: "Σ (population × birth rate ‰) ÷ 1000 ÷ 31,557,600 s", v_pays: "countries", v_resultat: "Result recomputed country by country", v_monde: "“World” aggregate published by the World Bank", v_ecart: "Gap", v_sources: "Source data (top 10 countries by births)", v_col_pays: "Country", v_col_pop: "Population", v_col_nat: "Birth rate ‰", v_col_nais: "Births/s", v_rejouer: "Replay an anomaly", v_doublon: "Duplicate", v_manquant: "Missing value", v_incoherent: "Inconsistent value", v_d_doublon: "{p} is imported twice (two API pages merged).", v_d_manquant: "{p}'s birth rate is missing: the naive calculation counts it as 0.", v_d_incoherent: "{p}'s birth rate is entered ×10 ({v} ‰ instead of {w} ‰).", v_avant: "Initial result", v_anomalie: "With the anomaly", v_corrige: "After correction", v_detecte: "Automatic check", v_c_doublon: "duplicate country code detected → keep a single row", v_c_manquant: "missing value detected → use the world birth rate (flagged estimate)", v_c_incoherent: "value above the plausible maximum (60 ‰) → divide by 10", v_par_jour: "a gap of {n} births per day", v_motif: "Reason (optional to accept, recommended to leave for review)", v_accepter: "✔ Accept the correction", v_laisser: "⚑ Leave for review", v_journal: "Decision log", v_vide: "No decision yet.", v_exporter: "Export the log (JSON)", v_accepte: "accepted", v_a_verifier: "to review", v_attente: "Loading data…" },
  ar: { v_bouton: "🔎 تحقّق من هذا الرقم", v_titre: "هل يمكن الوثوق بهذا الرقم؟", v_regle: "قاعدة الحساب", v_formule: "Σ (السكان × معدل المواليد ‰) ÷ 1000 ÷ 31 557 600 ث", v_pays: "بلدًا", v_resultat: "النتيجة المعاد حسابها بلدًا بلدًا", v_monde: "مجموع «العالم» الذي ينشره البنك الدولي", v_ecart: "الفرق", v_sources: "البيانات المصدر (أول 10 بلدان حسب المواليد)", v_col_pays: "البلد", v_col_pop: "السكان", v_col_nat: "المواليد ‰", v_col_nais: "مواليد/ث", v_rejouer: "إعادة تشغيل خلل", v_doublon: "تكرار", v_manquant: "قيمة مفقودة", v_incoherent: "قيمة غير متسقة", v_d_doublon: "البلد {p} مستورد مرتين (دمج صفحتين من الواجهة).", v_d_manquant: "معدل مواليد {p} غائب: الحساب الساذج يعدّه 0.", v_d_incoherent: "معدل مواليد {p} مُدخل ×10 ({v} ‰ بدل {w} ‰).", v_avant: "النتيجة الأصلية", v_anomalie: "مع الخلل", v_corrige: "بعد التصحيح", v_detecte: "فحص آلي", v_c_doublon: "رمز بلد مكرر ← نُبقي سطرًا واحدًا", v_c_manquant: "قيمة غائبة ← نستخدم المعدل العالمي (تقدير مُعلَن)", v_c_incoherent: "قيمة تتجاوز الحد الأقصى المعقول (60 ‰) ← نقسم على 10", v_par_jour: "أي فرق {n} مولود يوميًا", v_motif: "السبب (اختياري للقبول، مستحسن للإبقاء قيد التحقق)", v_accepter: "✔ قبول التصحيح", v_laisser: "⚑ إبقاؤه قيد التحقق", v_journal: "سجل القرارات", v_vide: "لا قرارات بعد.", v_exporter: "تصدير السجل (JSON)", v_accepte: "مقبول", v_a_verifier: "قيد التحقق", v_attente: "جارٍ تحميل البيانات…" },
  zh: { v_bouton: "🔎 核查这个数字", v_titre: "这个数字可信吗？", v_regle: "计算规则", v_formule: "Σ（人口 × 出生率 ‰）÷ 1000 ÷ 31 557 600 秒", v_pays: "个国家", v_resultat: "逐国重新计算的结果", v_monde: "世界银行公布的“世界”汇总值", v_ecart: "差距", v_sources: "源数据（出生人数前 10 的国家）", v_col_pays: "国家", v_col_pop: "人口", v_col_nat: "出生率 ‰", v_col_nais: "每秒出生", v_rejouer: "重现一个异常", v_doublon: "重复", v_manquant: "缺失值", v_incoherent: "不一致的值", v_d_doublon: "{p} 被导入了两次（合并了两页 API 结果）。", v_d_manquant: "{p} 的出生率缺失：简单计算会把它当作 0。", v_d_incoherent: "{p} 的出生率被录入成 10 倍（{v} ‰，应为 {w} ‰）。", v_avant: "初始结果", v_anomalie: "含异常", v_corrige: "修正后", v_detecte: "自动检查", v_c_doublon: "发现重复的国家代码 → 只保留一行", v_c_manquant: "发现缺失值 → 使用世界出生率（标注为估算）", v_c_incoherent: "数值超过合理上限（60 ‰）→ 除以 10", v_par_jour: "即每天相差 {n} 个出生", v_motif: "理由（接受时可选，待核查时建议填写）", v_accepter: "✔ 接受修正", v_laisser: "⚑ 留待核查", v_journal: "决策日志", v_vide: "暂无决策。", v_exporter: "导出日志（JSON）", v_accepte: "已接受", v_a_verifier: "待核查", v_attente: "正在加载数据…" },
  es: { v_bouton: "🔎 Verificar esta cifra", v_titre: "¿Podemos fiarnos de esta cifra?", v_regle: "Regla de cálculo", v_formule: "Σ (población × natalidad ‰) ÷ 1000 ÷ 31 557 600 s", v_pays: "países", v_resultat: "Resultado recalculado país por país", v_monde: "Agregado «Mundo» publicado por el Banco Mundial", v_ecart: "Diferencia", v_sources: "Datos de origen (10 primeros países por nacimientos)", v_col_pays: "País", v_col_pop: "Población", v_col_nat: "Natalidad ‰", v_col_nais: "Nacimientos/s", v_rejouer: "Reproducir una anomalía", v_doublon: "Duplicado", v_manquant: "Valor ausente", v_incoherent: "Valor incoherente", v_d_doublon: "{p} se importa dos veces (dos páginas de la API fusionadas).", v_d_manquant: "Falta la natalidad de {p}: el cálculo ingenuo la cuenta como 0.", v_d_incoherent: "La natalidad de {p} está introducida ×10 ({v} ‰ en vez de {w} ‰).", v_avant: "Resultado inicial", v_anomalie: "Con la anomalía", v_corrige: "Tras la corrección", v_detecte: "Control automático", v_c_doublon: "código de país duplicado → se conserva una sola fila", v_c_manquant: "valor ausente → se usa la natalidad mundial (estimación señalada)", v_c_incoherent: "valor por encima del máximo plausible (60 ‰) → se divide entre 10", v_par_jour: "es decir, {n} nacimientos al día de diferencia", v_motif: "Motivo (opcional para aceptar, recomendado para dejar pendiente)", v_accepter: "✔ Aceptar la corrección", v_laisser: "⚑ Dejar pendiente de revisión", v_journal: "Registro de decisiones", v_vide: "Aún no hay decisiones.", v_exporter: "Exportar el registro (JSON)", v_accepte: "aceptado", v_a_verifier: "por revisar", v_attente: "Cargando datos…" },
  it: { v_bouton: "🔎 Verifica questo numero", v_titre: "Possiamo fidarci di questo numero?", v_regle: "Regola di calcolo", v_formule: "Σ (popolazione × natalità ‰) ÷ 1000 ÷ 31 557 600 s", v_pays: "paesi", v_resultat: "Risultato ricalcolato paese per paese", v_monde: "Aggregato «Mondo» pubblicato dalla Banca Mondiale", v_ecart: "Scarto", v_sources: "Dati di origine (primi 10 paesi per nascite)", v_col_pays: "Paese", v_col_pop: "Popolazione", v_col_nat: "Natalità ‰", v_col_nais: "Nascite/s", v_rejouer: "Riproduci un'anomalia", v_doublon: "Duplicato", v_manquant: "Valore mancante", v_incoherent: "Valore incoerente", v_d_doublon: "{p} è importato due volte (due pagine dell'API unite).", v_d_manquant: "Manca la natalità di {p}: il calcolo ingenuo la conta come 0.", v_d_incoherent: "La natalità di {p} è inserita ×10 ({v} ‰ invece di {w} ‰).", v_avant: "Risultato iniziale", v_anomalie: "Con l'anomalia", v_corrige: "Dopo la correzione", v_detecte: "Controllo automatico", v_c_doublon: "codice paese duplicato → si tiene una sola riga", v_c_manquant: "valore mancante → si usa la natalità mondiale (stima segnalata)", v_c_incoherent: "valore oltre il massimo plausibile (60 ‰) → si divide per 10", v_par_jour: "cioè {n} nascite al giorno di scarto", v_motif: "Motivo (facoltativo per accettare, consigliato per lasciare da verificare)", v_accepter: "✔ Accetta la correzione", v_laisser: "⚑ Lascia da verificare", v_journal: "Registro delle decisioni", v_vide: "Nessuna decisione per ora.", v_exporter: "Esporta il registro (JSON)", v_accepte: "accettato", v_a_verifier: "da verificare", v_attente: "Caricamento dei dati…" },
  pt: { v_bouton: "🔎 Verificar este número", v_titre: "Podemos confiar neste número?", v_regle: "Regra de cálculo", v_formule: "Σ (população × natalidade ‰) ÷ 1000 ÷ 31 557 600 s", v_pays: "países", v_resultat: "Resultado recalculado país por país", v_monde: "Agregado «Mundo» publicado pelo Banco Mundial", v_ecart: "Diferença", v_sources: "Dados de origem (10 primeiros países por nascimentos)", v_col_pays: "País", v_col_pop: "População", v_col_nat: "Natalidade ‰", v_col_nais: "Nascimentos/s", v_rejouer: "Reproduzir uma anomalia", v_doublon: "Duplicado", v_manquant: "Valor ausente", v_incoherent: "Valor incoerente", v_d_doublon: "{p} é importado duas vezes (duas páginas da API mescladas).", v_d_manquant: "A natalidade de {p} está ausente: o cálculo ingênuo a conta como 0.", v_d_incoherent: "A natalidade de {p} foi digitada ×10 ({v} ‰ em vez de {w} ‰).", v_avant: "Resultado inicial", v_anomalie: "Com a anomalia", v_corrige: "Após a correção", v_detecte: "Controle automático", v_c_doublon: "código de país duplicado → mantém-se uma só linha", v_c_manquant: "valor ausente → usa-se a natalidade mundial (estimativa sinalizada)", v_c_incoherent: "valor acima do máximo plausível (60 ‰) → divide-se por 10", v_par_jour: "ou seja, {n} nascimentos por dia de diferença", v_motif: "Motivo (opcional para aceitar, recomendado para deixar em verificação)", v_accepter: "✔ Aceitar a correção", v_laisser: "⚑ Deixar para verificar", v_journal: "Registro de decisões", v_vide: "Nenhuma decisão por enquanto.", v_exporter: "Exportar o registro (JSON)", v_accepte: "aceito", v_a_verifier: "a verificar", v_attente: "Carregando dados…" },
};
for (const [langue, textes] of Object.entries(TRADUCTIONS_VERIF)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const AN = 365.25 * 86400;
  const CLE_JOURNAL = "journal-verifications";
  const tr = (k, vars = {}) => Object.entries(vars).reduce((s, [a, b]) => s.replace(`{${a}}`, b), window.t(k));
  const langue = () => window.langueCourante?.() || "fr";
  const nb = (n, d = 0) => n.toLocaleString(langue(), { maximumFractionDigits: d, minimumFractionDigits: d });
  const elt = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  // GreenSkill JS01 : un seul objet Intl.DisplayNames par langue (au lieu d'un par nom affiché)
  const noms = new Map();
  const nomPays = (p) => {
    const l = langue();
    try {
      if (!noms.has(l)) noms.set(l, new Intl.DisplayNames([l], { type: "region" }));
      return noms.get(l).of(p.iso2) || p.nom;
    } catch { return p.nom; }
  };

  // Lignes source : { iso2, nom, pop, natalite } ; la natalité ‰ est retrouvée depuis les naissances annuelles
  function lignesSource(D) {
    return D.pays.map((p) => ({ iso2: p.iso2, nom: p.nom, pop: p.pop, natalite: (p.nais / p.pop) * 1000 }));
  }
  // Calcul naïf (ce que ferait un code sans contrôle) : une valeur absente compte pour 0
  const calcul = (lignes) => lignes.reduce((s, l) => s + (l.pop * (l.natalite ?? 0)) / 1000, 0) / AN;

  // Contrôles + correction : chaque anomalie trouvée est renvoyée pour être affichée.
  // Pas de borne basse : certains pays ont réellement une natalité très faible.
  const NAT_MAX = 60;
  function corriger(lignes, natMonde) {
    const vus = new Set();
    const sortie = [];
    const anomalies = [];
    for (const l of lignes) {
      if (vus.has(l.iso2)) { anomalies.push({ type: "doublon", ligne: l }); continue; }
      vus.add(l.iso2);
      let n = l.natalite;
      if (n == null || Number.isNaN(n)) { anomalies.push({ type: "manquant", ligne: l }); n = natMonde; } // estimation
      else if (n > NAT_MAX) { anomalies.push({ type: "incoherent", ligne: l }); n = n / 10; }
      sortie.push({ ...l, natalite: n });
    }
    return { lignes: sortie, anomalies };
  }

  // Les trois scénarios rejouables, appliqués au pays qui pèse le plus (ou au 2e/3e pour varier)
  function scenario(type, lignes) {
    const tri = [...lignes].sort((a, b) => b.pop * b.natalite - a.pop * a.natalite);
    // pour la saisie ×10, la valeur faussée doit sortir de la plage plausible
    const cible = type === "incoherent"
      ? tri.slice(2).find((l) => l.natalite * 10 > NAT_MAX)
      : tri[type === "doublon" ? 0 : 1];
    const copie = lignes.map((l) => ({ ...l }));
    if (type === "doublon") copie.push({ ...cible });
    if (type === "manquant") copie.find((l) => l.iso2 === cible.iso2).natalite = null;
    if (type === "incoherent") copie.find((l) => l.iso2 === cible.iso2).natalite = cible.natalite * 10;
    return { cible, lignes: copie };
  }

  // ---------- Journal ----------
  const lireJournal = () => { try { return JSON.parse(localStorage.getItem(CLE_JOURNAL) || "[]"); } catch { return []; } };
  const ecrireJournal = (j) => { try { localStorage.setItem(CLE_JOURNAL, JSON.stringify(j)); } catch { /* indisponible */ } };

  // ---------- Interface ----------
  let panneau, scenarioCourant = null;

  function construire() {
    const rythme = document.getElementById("pop-rythme");
    if (!rythme) return;
    const bouton = elt("button", "btn verif-bouton");
    bouton.type = "button";
    bouton.setAttribute("aria-expanded", "false");
    bouton.setAttribute("aria-controls", "verif");
    rythme.after(bouton);
    panneau = elt("section", "verif");
    panneau.id = "verif";
    panneau.hidden = true;
    bouton.after(panneau);
    bouton.addEventListener("click", () => {
      panneau.hidden = !panneau.hidden;
      bouton.setAttribute("aria-expanded", String(!panneau.hidden));
      if (!panneau.hidden) rendre();
    });
    const libelle = () => { bouton.textContent = window.t("v_bouton"); };
    libelle();
    document.addEventListener("langue", () => { libelle(); if (!panneau.hidden) rendre(); });
    document.addEventListener("population-prete", () => { if (!panneau.hidden) rendre(); });
  }

  function rendre() {
    const D = window.donneesPopulation?.();
    panneau.replaceChildren();
    if (!D) { panneau.append(elt("p", null, window.t("v_attente"))); return; }
    const lignes = lignesSource(D);
    const natMonde = D.natalite;
    const R = calcul(lignes);
    const monde = (D.pop * D.natalite) / 1000 / AN;

    panneau.append(elt("h3", null, window.t("v_titre")));

    // 1. Règle et source
    const regle = elt("div", "verif-bloc");
    regle.append(elt("h4", null, "1 · " + window.t("v_regle")));
    regle.append(elt("code", "verif-formule", window.t("v_formule")));
    const dl = elt("dl", "verif-chiffres");
    const ajout = (k, v) => { dl.append(elt("dt", null, k), elt("dd", null, v)); };
    ajout(window.t("v_resultat") + ` (${lignes.length} ${window.t("v_pays")})`, `${nb(R, 2)} /s`);
    ajout(window.t("v_monde") + ` (${D.anneeTaux})`, `${nb(monde, 2)} /s`);
    ajout(window.t("v_ecart"), `${nb(((R - monde) / monde) * 100, 1)} %`);
    regle.append(dl);
    // tableau des 10 plus gros contributeurs
    const table = elt("table", "verif-table");
    table.append(elt("caption", null, window.t("v_sources")));
    const tete = elt("tr");
    ["v_col_pays", "v_col_pop", "v_col_nat", "v_col_nais"].forEach((k) => tete.append(elt("th", null, window.t(k))));
    table.append(tete);
    [...lignes].sort((a, b) => b.pop * b.natalite - a.pop * a.natalite).slice(0, 10).forEach((l) => {
      const tr0 = elt("tr");
      [nomPays(l), nb(l.pop), nb(l.natalite, 1), nb((l.pop * l.natalite) / 1000 / AN, 3)].forEach((v) => tr0.append(elt("td", null, v)));
      table.append(tr0);
    });
    regle.append(table);
    const lien = elt("a", null, "data.worldbank.org · SP.POP.TOTL · SP.DYN.CBRT.IN");
    lien.href = "https://data.worldbank.org/indicator/SP.DYN.CBRT.IN"; lien.target = "_blank"; lien.rel = "noopener";
    regle.append(lien);
    panneau.append(regle);

    // 2. Rejouer une anomalie
    const rejeu = elt("div", "verif-bloc");
    rejeu.append(elt("h4", null, "2 · " + window.t("v_rejouer")));
    const choix = elt("div", "verif-choix");
    for (const type of ["doublon", "manquant", "incoherent"]) {
      const b = elt("button", "filtre", window.t("v_" + type));
      b.type = "button";
      b.setAttribute("aria-pressed", String(scenarioCourant?.type === type));
      b.addEventListener("click", () => { scenarioCourant = { type }; rendre(); });
      choix.append(b);
    }
    rejeu.append(choix);
    if (scenarioCourant) {
      const { cible, lignes: avecAnomalie } = scenario(scenarioCourant.type, lignes);
      const Ra = calcul(avecAnomalie);
      const { lignes: corrigees, anomalies } = corriger(avecAnomalie, natMonde);
      const Rc = calcul(corrigees);
      Object.assign(scenarioCourant, { pays: cible.iso2, R, Ra, Rc });
      rejeu.append(elt("p", "verif-desc", tr("v_d_" + scenarioCourant.type, { p: nomPays(cible), v: nb(cible.natalite * 10, 1), w: nb(cible.natalite, 1) })));
      const comp = elt("div", "verif-comparaison");
      const case_ = (k, v, cls) => { const c = elt("div", "verif-case " + cls); c.append(elt("span", null, window.t(k)), elt("strong", null, `${nb(v, 2)} /s`)); return c; };
      comp.append(case_("v_avant", R, "ok"), case_("v_anomalie", Ra, "ko"), case_("v_corrige", Rc, Math.abs(Rc - R) < 0.05 ? "ok" : "estime"));
      rejeu.append(comp);
      rejeu.append(elt("p", "verif-effet", tr("v_par_jour", { n: (Ra > R ? "+" : "−") + nb(Math.abs(Ra - R) * 86400) })));
      anomalies.forEach(({ type, ligne }) => {
        const valeur = ligne.natalite == null ? "—" : `${nb(ligne.natalite, 1)} ‰`;
        rejeu.append(elt("p", "verif-controle", `${window.t("v_detecte")} : ${nomPays(ligne)} (${ligne.iso2}, ${valeur}) · ${window.t("v_c_" + type)}`));
      });

      // 3. Décision
      const decision = elt("div", "verif-decision");
      const label = elt("label", null, window.t("v_motif"));
      const motif = elt("textarea");
      motif.rows = 2;
      label.append(motif);
      const acc = elt("button", "btn btn-primary", window.t("v_accepter"));
      const lais = elt("button", "btn", window.t("v_laisser"));
      acc.type = lais.type = "button";
      const decider = (statut) => {
        const j = lireJournal();
        j.unshift({ date: new Date().toISOString(), resultat: "naissances_par_seconde", anomalie: scenarioCourant.type, pays: scenarioCourant.pays, initial: +R.toFixed(3), avec_anomalie: +Ra.toFixed(3), corrige: +Rc.toFixed(3), decision: statut, motif: motif.value.trim() });
        ecrireJournal(j.slice(0, 50));
        scenarioCourant = null;
        rendre();
      };
      acc.addEventListener("click", () => decider("accepte"));
      lais.addEventListener("click", () => decider("a_verifier"));
      decision.append(label, acc, lais);
      rejeu.append(decision);
    }
    panneau.append(rejeu);

    // Journal
    const bloc = elt("div", "verif-bloc");
    bloc.append(elt("h4", null, "3 · " + window.t("v_journal")));
    const j = lireJournal();
    if (!j.length) bloc.append(elt("p", "verif-desc", window.t("v_vide")));
    else {
      const ul = elt("ul", "verif-journal");
      j.forEach((e) => {
        const li = elt("li", e.decision === "accepte" ? "acc" : "lais");
        const quand = new Date(e.date).toLocaleString(langue(), { dateStyle: "short", timeStyle: "short" });
        li.textContent = `${quand} · ${window.t("v_" + e.anomalie)} (${e.pays}) · ${nb(e.avec_anomalie, 2)} → ${nb(e.corrige, 2)} /s · ${window.t(e.decision === "accepte" ? "v_accepte" : "v_a_verifier")}${e.motif ? " · « " + e.motif + " »" : ""}`;
        ul.append(li);
      });
      bloc.append(ul);
      const exp = elt("button", "btn", window.t("v_exporter"));
      exp.type = "button";
      exp.addEventListener("click", () => {
        const url = URL.createObjectURL(new Blob([JSON.stringify(lireJournal(), null, 2)], { type: "application/json" }));
        const a = Object.assign(document.createElement("a"), { href: url, download: "journal-verifications.json" });
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      });
      bloc.append(exp);
    }
    panneau.append(bloc);
  }

  document.addEventListener("DOMContentLoaded", construire);
})();
