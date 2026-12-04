// Défi « DocAgent » : assistant documentaire multi-agents, intégré au musée (fenêtre DocAgent.exe).
// Un orchestrateur enchaîne 5 agents spécialisés sur un texte (une fiche du musée ou un texte collé) :
//   1. Analyste ....... structure, longueur, lisibilité, entités (années, nombres, noms propres)
//   2. Correcteur ..... LanguageTool (API libre) + règles typographiques locales ; corrections applicables une à une
//   3. Cohérence ...... contradictions avec la base du musée (RAG léger sur data.js), années hors époque, chiffres divergents, infos manquantes
//   4. Structurant .... transforme le texte en fiche JSON exploitable
//   5. Synthèse ....... IA intégrée au navigateur (Summarizer, sur l'appareil) si disponible, sinon résumé extractif
// Mode confidentiel (RGPD) : rien ne quitte l'appareil, LanguageTool est désactivé. Export Markdown / JSON.

const TRADUCTIONS_DOC = {
  fr: { f_docagent: "DocAgent.exe", da_titre: "Assistant documentaire", da_desc: "Cinq agents analysent, corrigent, vérifient, structurent et résument un texte.", da_charger: "Charger une fiche", da_tout: "Tout le catalogue", da_placeholder: "Collez un texte ici, ou chargez une fiche du musée…", da_confidentiel: "Mode confidentiel : 100 % sur l'appareil", da_lancer: "▶ Lancer les agents", da_orch: "ORCHESTRATEUR", da_a1: "ANALYSTE", da_a2: "CORRECTEUR", da_a3: "COHÉRENCE", da_a4: "STRUCTURANT", da_a5: "SYNTHÈSE", da_phrases: "phrases", da_mots: "mots", da_lisibilite: "lisibilité", da_facile: "facile", da_moyen: "moyen", da_difficile: "difficile", da_entites: "entités", da_aucune_faute: "aucune faute détectée", da_appliquer: "Appliquer", da_tout_appliquer: "Tout appliquer", da_contradiction: "Contradiction avec la base du musée : {t} date de {a}, pas de {b}.", da_hors_epoque: "L'année {a} sort de la période du musée (2006–2046).", da_chiffres: "Deux valeurs différentes pour « {u} » : {v}. À vérifier.", da_manque_annee: "Information manquante : aucune année n'est indiquée.", da_manque_source: "Information manquante : aucune source n'est citée.", da_rien: "aucune incohérence détectée", da_ia_locale: "IA intégrée au navigateur (sur l'appareil)", da_extractif: "résumé extractif (sans IA générative)", da_export_md: "Exporter (Markdown)", da_export_json: "Exporter (JSON)", da_copier: "Copier le texte corrigé", da_vide: "Le texte est vide.", da_lt_off: "LanguageTool désactivé (mode confidentiel) : règles locales seulement", da_fini: "terminé en {s} s", da_resultats: "Résultats", da_fiche: "Fiche structurée", da_resume: "Synthèse" },
  en: { f_docagent: "DocAgent.exe", da_titre: "Document assistant", da_desc: "Five agents analyse, correct, check, structure and summarise a text.", da_charger: "Load a record", da_tout: "Whole catalogue", da_placeholder: "Paste a text here, or load a museum record…", da_confidentiel: "Confidential mode: 100% on device", da_lancer: "▶ Run the agents", da_orch: "ORCHESTRATOR", da_a1: "ANALYST", da_a2: "PROOFREADER", da_a3: "CONSISTENCY", da_a4: "STRUCTURER", da_a5: "SUMMARY", da_phrases: "sentences", da_mots: "words", da_lisibilite: "readability", da_facile: "easy", da_moyen: "medium", da_difficile: "hard", da_entites: "entities", da_aucune_faute: "no error found", da_appliquer: "Apply", da_tout_appliquer: "Apply all", da_contradiction: "Contradiction with the museum database: {t} dates from {a}, not {b}.", da_hors_epoque: "The year {a} is outside the museum period (2006–2046).", da_chiffres: "Two different values for “{u}”: {v}. To check.", da_manque_annee: "Missing information: no year is given.", da_manque_source: "Missing information: no source is cited.", da_rien: "no inconsistency found", da_ia_locale: "browser built-in AI (on device)", da_extractif: "extractive summary (no generative AI)", da_export_md: "Export (Markdown)", da_export_json: "Export (JSON)", da_copier: "Copy the corrected text", da_vide: "The text is empty.", da_lt_off: "LanguageTool off (confidential mode): local rules only", da_fini: "done in {s} s", da_resultats: "Results", da_fiche: "Structured record", da_resume: "Summary" },
  ar: { f_docagent: "DocAgent.exe", da_titre: "مساعد المستندات", da_desc: "خمسة وكلاء يحللون النص ويصححونه ويتحققون منه وينظمونه ويلخصونه.", da_charger: "تحميل بطاقة", da_tout: "الكتالوج كاملًا", da_placeholder: "الصق نصًا هنا، أو حمّل بطاقة من المتحف…", da_confidentiel: "الوضع السري: 100٪ على الجهاز", da_lancer: "▶ تشغيل الوكلاء", da_orch: "المنسّق", da_a1: "المحلّل", da_a2: "المدقّق", da_a3: "الاتساق", da_a4: "المنظِّم", da_a5: "التلخيص", da_phrases: "جمل", da_mots: "كلمات", da_lisibilite: "المقروئية", da_facile: "سهل", da_moyen: "متوسط", da_difficile: "صعب", da_entites: "كيانات", da_aucune_faute: "لم يُعثر على أخطاء", da_appliquer: "تطبيق", da_tout_appliquer: "تطبيق الكل", da_contradiction: "تناقض مع قاعدة بيانات المتحف: {t} يعود إلى {a} وليس {b}.", da_hors_epoque: "السنة {a} خارج فترة المتحف (2006–2046).", da_chiffres: "قيمتان مختلفتان لـ«{u}»: {v}. يجب التحقق.", da_manque_annee: "معلومة ناقصة: لا توجد سنة.", da_manque_source: "معلومة ناقصة: لا يوجد مصدر.", da_rien: "لا تناقضات", da_ia_locale: "ذكاء اصطناعي مدمج في المتصفح (على الجهاز)", da_extractif: "ملخص استخراجي (بلا ذكاء توليدي)", da_export_md: "تصدير (Markdown)", da_export_json: "تصدير (JSON)", da_copier: "نسخ النص المصحح", da_vide: "النص فارغ.", da_lt_off: "LanguageTool معطّل (الوضع السري): قواعد محلية فقط", da_fini: "انتهى في {s} ث", da_resultats: "النتائج", da_fiche: "بطاقة منظمة", da_resume: "الملخص" },
  zh: { f_docagent: "DocAgent.exe", da_titre: "文档助手", da_desc: "五个智能体分析、纠正、核查、结构化并总结文本。", da_charger: "载入展品卡片", da_tout: "全部目录", da_placeholder: "在此粘贴文本，或载入博物馆的展品卡片…", da_confidentiel: "保密模式：100% 在本机处理", da_lancer: "▶ 运行智能体", da_orch: "调度器", da_a1: "分析员", da_a2: "校对员", da_a3: "一致性", da_a4: "结构化", da_a5: "摘要", da_phrases: "句", da_mots: "词", da_lisibilite: "可读性", da_facile: "容易", da_moyen: "中等", da_difficile: "困难", da_entites: "实体", da_aucune_faute: "未发现错误", da_appliquer: "应用", da_tout_appliquer: "全部应用", da_contradiction: "与博物馆数据库矛盾：{t} 的年份是 {a}，不是 {b}。", da_hors_epoque: "{a} 年超出博物馆的时间范围（2006–2046）。", da_chiffres: "“{u}”有两个不同的值：{v}。需核查。", da_manque_annee: "缺少信息：没有注明年份。", da_manque_source: "缺少信息：没有注明来源。", da_rien: "未发现不一致", da_ia_locale: "浏览器内置 AI（在本机运行）", da_extractif: "抽取式摘要（不使用生成式 AI）", da_export_md: "导出（Markdown）", da_export_json: "导出（JSON）", da_copier: "复制修正后的文本", da_vide: "文本为空。", da_lt_off: "LanguageTool 已关闭（保密模式）：仅使用本地规则", da_fini: "用时 {s} 秒", da_resultats: "结果", da_fiche: "结构化卡片", da_resume: "摘要" },
  es: { f_docagent: "DocAgent.exe", da_titre: "Asistente documental", da_desc: "Cinco agentes analizan, corrigen, verifican, estructuran y resumen un texto.", da_charger: "Cargar una ficha", da_tout: "Todo el catálogo", da_placeholder: "Pega un texto aquí o carga una ficha del museo…", da_confidentiel: "Modo confidencial: 100 % en el dispositivo", da_lancer: "▶ Lanzar los agentes", da_orch: "ORQUESTADOR", da_a1: "ANALISTA", da_a2: "CORRECTOR", da_a3: "COHERENCIA", da_a4: "ESTRUCTURADOR", da_a5: "SÍNTESIS", da_phrases: "frases", da_mots: "palabras", da_lisibilite: "legibilidad", da_facile: "fácil", da_moyen: "media", da_difficile: "difícil", da_entites: "entidades", da_aucune_faute: "ningún error detectado", da_appliquer: "Aplicar", da_tout_appliquer: "Aplicar todo", da_contradiction: "Contradicción con la base del museo: {t} data de {a}, no de {b}.", da_hors_epoque: "El año {a} queda fuera del periodo del museo (2006–2046).", da_chiffres: "Dos valores distintos para «{u}»: {v}. Por verificar.", da_manque_annee: "Falta información: no se indica ningún año.", da_manque_source: "Falta información: no se cita ninguna fuente.", da_rien: "ninguna incoherencia detectada", da_ia_locale: "IA integrada en el navegador (en el dispositivo)", da_extractif: "resumen extractivo (sin IA generativa)", da_export_md: "Exportar (Markdown)", da_export_json: "Exportar (JSON)", da_copier: "Copiar el texto corregido", da_vide: "El texto está vacío.", da_lt_off: "LanguageTool desactivado (modo confidencial): solo reglas locales", da_fini: "terminado en {s} s", da_resultats: "Resultados", da_fiche: "Ficha estructurada", da_resume: "Síntesis" },
  it: { f_docagent: "DocAgent.exe", da_titre: "Assistente documentale", da_desc: "Cinque agenti analizzano, correggono, verificano, strutturano e riassumono un testo.", da_charger: "Carica una scheda", da_tout: "Tutto il catalogo", da_placeholder: "Incolla un testo qui o carica una scheda del museo…", da_confidentiel: "Modalità riservata: 100% sul dispositivo", da_lancer: "▶ Avvia gli agenti", da_orch: "ORCHESTRATORE", da_a1: "ANALISTA", da_a2: "CORRETTORE", da_a3: "COERENZA", da_a4: "STRUTTURATORE", da_a5: "SINTESI", da_phrases: "frasi", da_mots: "parole", da_lisibilite: "leggibilità", da_facile: "facile", da_moyen: "media", da_difficile: "difficile", da_entites: "entità", da_aucune_faute: "nessun errore rilevato", da_appliquer: "Applica", da_tout_appliquer: "Applica tutto", da_contradiction: "Contraddizione con la base del museo: {t} risale al {a}, non al {b}.", da_hors_epoque: "L'anno {a} è fuori dal periodo del museo (2006–2046).", da_chiffres: "Due valori diversi per «{u}»: {v}. Da verificare.", da_manque_annee: "Informazione mancante: nessun anno indicato.", da_manque_source: "Informazione mancante: nessuna fonte citata.", da_rien: "nessuna incoerenza rilevata", da_ia_locale: "IA integrata nel browser (sul dispositivo)", da_extractif: "riassunto estrattivo (senza IA generativa)", da_export_md: "Esporta (Markdown)", da_export_json: "Esporta (JSON)", da_copier: "Copia il testo corretto", da_vide: "Il testo è vuoto.", da_lt_off: "LanguageTool disattivato (modalità riservata): solo regole locali", da_fini: "terminato in {s} s", da_resultats: "Risultati", da_fiche: "Scheda strutturata", da_resume: "Sintesi" },
  pt: { f_docagent: "DocAgent.exe", da_titre: "Assistente de documentos", da_desc: "Cinco agentes analisam, corrigem, verificam, estruturam e resumem um texto.", da_charger: "Carregar uma ficha", da_tout: "Catálogo inteiro", da_placeholder: "Cole um texto aqui ou carregue uma ficha do museu…", da_confidentiel: "Modo confidencial: 100% no dispositivo", da_lancer: "▶ Iniciar os agentes", da_orch: "ORQUESTRADOR", da_a1: "ANALISTA", da_a2: "REVISOR", da_a3: "COERÊNCIA", da_a4: "ESTRUTURADOR", da_a5: "SÍNTESE", da_phrases: "frases", da_mots: "palavras", da_lisibilite: "legibilidade", da_facile: "fácil", da_moyen: "média", da_difficile: "difícil", da_entites: "entidades", da_aucune_faute: "nenhum erro encontrado", da_appliquer: "Aplicar", da_tout_appliquer: "Aplicar tudo", da_contradiction: "Contradição com a base do museu: {t} é de {a}, não de {b}.", da_hors_epoque: "O ano {a} está fora do período do museu (2006–2046).", da_chiffres: "Dois valores diferentes para «{u}»: {v}. A verificar.", da_manque_annee: "Informação ausente: nenhum ano indicado.", da_manque_source: "Informação ausente: nenhuma fonte citada.", da_rien: "nenhuma incoerência encontrada", da_ia_locale: "IA integrada ao navegador (no dispositivo)", da_extractif: "resumo extrativo (sem IA generativa)", da_export_md: "Exportar (Markdown)", da_export_json: "Exportar (JSON)", da_copier: "Copiar o texto corrigido", da_vide: "O texto está vazio.", da_lt_off: "LanguageTool desativado (modo confidencial): só regras locais", da_fini: "concluído em {s} s", da_resultats: "Resultados", da_fiche: "Ficha estruturada", da_resume: "Síntese" },
};
// Messages des règles typographiques locales
Object.entries({
  fr: ["Espaces multiples", "Mot répété", "Espace insécable attendue avant la ponctuation double", "Majuscule attendue en début de phrase"],
  en: ["Multiple spaces", "Repeated word", "Non-breaking space expected before double punctuation (French)", "Capital letter expected at the start of a sentence"],
  ar: ["مسافات متعددة", "كلمة مكررة", "مسافة غير منقسمة قبل علامة الترقيم المزدوجة", "حرف كبير متوقع في بداية الجملة"],
  zh: ["多个空格", "重复的词", "双标点前应有不换行空格（法语）", "句首应大写"],
  es: ["Espacios múltiples", "Palabra repetida", "Espacio fino esperado antes de la puntuación doble (francés)", "Mayúscula esperada al inicio de la frase"],
  it: ["Spazi multipli", "Parola ripetuta", "Spazio indivisibile atteso prima della punteggiatura doppia (francese)", "Maiuscola attesa a inizio frase"],
  pt: ["Espaços múltiplos", "Palavra repetida", "Espaço inseparável esperado antes da pontuação dupla (francês)", "Maiúscula esperada no início da frase"],
}).forEach(([l, [a, b, c, d]]) => Object.assign(TRADUCTIONS_DOC[l], { da_r_espaces: a, da_r_repete: b, da_r_insecable: c, da_r_majuscule: d }));
for (const [langue, textes] of Object.entries(TRADUCTIONS_DOC)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const tr = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, b), window.t(k));
  const elt = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const pause = (ms) => new Promise((r) => setTimeout(r, ms));

  // ---------- Outils de texte ----------
  const phrasesDe = (t) => t.replace(/\s+/g, " ").match(/[^.!?…。！？]+[.!?…。！？]*/g)?.map((s) => s.trim()).filter(Boolean) || [];
  const motsDe = (t) => t.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || [];
  const syllabes = (mot) => Math.max(1, (mot.toLowerCase().match(/[aeiouyàâäéèêëîïôöùûüœæ]+/g) || []).length);
  // GreenSkill JS01 : expressions compilées une seule fois au chargement, pas à chaque analyse
  const MOTS_OUTILS = Object.fromEntries(Object.entries({
    fr: ["le", "la", "les", "des", "une", "est", "et", "du"], en: ["the", "and", "is", "of", "to", "a", "in"],
    es: ["el", "los", "las", "y", "es", "una", "del"], it: ["il", "gli", "della", "è", "e", "una", "che"], pt: ["os", "as", "uma", "é", "do", "da", "não"],
  }).map(([l, mots]) => [l, mots.map((m) => new RegExp(`(^|[^\\p{L}])${m}(?![\\p{L}])`, "iu"))]));
  function detecterLangue(t) {
    const c = Object.fromEntries(Object.entries(MOTS_OUTILS).map(([l, res]) => [l, res.reduce((s, re) => s + (re.test(t) ? 1 : 0), 0)]));
    if (/[؀-ۿ]/.test(t)) return "ar";
    if (/[一-鿿]/.test(t)) return "zh";
    return Object.entries(c).sort((a, b) => b[1] - a[1])[0][0];
  }

  // ---------- Agents ----------
  function agentAnalyste(texte) {
    const phrases = phrasesDe(texte), mots = motsDe(texte);
    const langue = detecterLangue(texte);
    const mpp = mots.length / Math.max(1, phrases.length);
    const spm = mots.reduce((s, m) => s + syllabes(m), 0) / Math.max(1, mots.length);
    // Kandel & Moles (français) ou Flesch (anglais et autres langues latines)
    const score = langue === "fr" ? 207 - 1.015 * mpp - 73.6 * spm : 206.835 - 1.015 * mpp - 84.6 * spm;
    const niveau = score >= 60 ? "da_facile" : score >= 40 ? "da_moyen" : "da_difficile";
    const annees = [...new Set(texte.match(/\b(19|20)\d{2}\b/g) || [])];
    const nombres = [...new Set((texte.match(/\b\d[\d\s.,]*\d\b|\b\d\b/g) || []).filter((n) => !annees.includes(n.trim())))].slice(0, 12);
    const propres = [...new Set(phrases.flatMap((p) => (p.split(/\s+/).slice(1).join(" ").match(/\b\p{Lu}[\p{L}’'-]{2,}\b/gu) || [])))].slice(0, 12);
    return { phrases, mots: mots.length, langue, mpp, score: Math.round(score), niveau, annees, nombres, propres, paragraphes: texte.split(/\n\s*\n/).filter((x) => x.trim()).length };
  }

  async function agentCorrecteur(texte, langue, confidentiel) {
    const fautes = [];
    // Règles locales (typographie)
    const regles = [
      { re: / {2,}/g, msg: "da_r_espaces", rep: () => " " },
      { re: /\b(\p{L}+) \1\b/giu, msg: "da_r_repete", rep: (m, a) => a },
      ...(langue === "fr" ? [{ re: /(\S)([;:!?])(?=\s|$)/g, msg: "da_r_insecable", rep: (m, a, b) => `${a} ${b}` }] : []),
      { re: /(^|[.!?]\s+)(\p{Ll})/gu, msg: "da_r_majuscule", rep: (m, a, b) => a + b.toUpperCase() },
    ];
    for (const r of regles) {
      for (const m of texte.matchAll(r.re)) fautes.push({ offset: m.index, longueur: m[0].length, message: window.t(r.msg), remplacement: m[0].replace(r.re, r.rep), source: "local" });
    }
    // LanguageTool (texte envoyé au service public, sauf en mode confidentiel)
    if (!confidentiel) {
      try {
        const ctrl = new AbortController();
        const minuteur = setTimeout(() => ctrl.abort(), 8000);
        const lt = { fr: "fr", en: "en-US", es: "es", it: "it", pt: "pt-PT", ar: "ar", zh: "zh-CN" }[langue] || "auto";
        const r = await fetch("https://api.languagetool.org/v2/check", { method: "POST", signal: ctrl.signal, headers: { "Content-Type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ text: texte.slice(0, 6000), language: lt }) });
        clearTimeout(minuteur);
        const j = await r.json();
        for (const m of j.matches || []) {
          if (!m.replacements?.length) continue;
          fautes.push({ offset: m.offset, longueur: m.length, message: m.message, remplacement: m.replacements[0].value, source: "LanguageTool" });
        }
      } catch { /* service indisponible : on garde les règles locales */ }
    }
    // Pas de chevauchement : on garde la première faute à chaque position
    fautes.sort((a, b) => a.offset - b.offset);
    return fautes.filter((f, i, l) => i === 0 || f.offset >= l[i - 1].offset + l[i - 1].longueur);
  }

  function agentCoherence(texte, analyse) {
    const alertes = [];
    const oeuvres = window.OEUVRES || [];
    // 1. Contradictions avec la base du musée (RAG léger : on cherche les œuvres citées)
    for (const p of analyse.phrases) {
      const anneesPhrase = p.match(/\b(19|20)\d{2}\b/g) || [];
      if (!anneesPhrase.length) continue;
      for (const o of oeuvres) {
        const cles = o.titre.split(/[\s'’-]+/).filter((m) => m.length > 4 && !/^(premi|réuss|humanit)/i.test(m));
        if (!cles.some((c) => p.toLowerCase().includes(c.toLowerCase()))) continue;
        const autre = anneesPhrase.find((a) => +a !== o.annee && Math.abs(+a - o.annee) <= 6);
        if (autre && !anneesPhrase.includes(String(o.annee))) alertes.push(tr("da_contradiction", { t: o.titre, a: o.annee, b: autre }));
      }
    }
    // 2. Années hors époque
    analyse.annees.filter((a) => +a < 2006 || +a > 2046).forEach((a) => alertes.push(tr("da_hors_epoque", { a })));
    // 3. Même unité, valeurs différentes
    const unites = {};
    for (const m of texte.matchAll(/(\d[\d\s.,]*)\s*(%|km|kilomètres|milliards|millions|ans|°C|personnes|doses)/gi)) {
      const u = m[2].toLowerCase();
      (unites[u] ||= new Set()).add(m[1].trim());
    }
    for (const [u, v] of Object.entries(unites)) if (v.size > 1 && u !== "ans") alertes.push(tr("da_chiffres", { u, v: [...v].join(" / ") }));
    // 4. Informations manquantes
    if (!analyse.annees.length) alertes.push(window.t("da_manque_annee"));
    if (!/(source|selon|d'après|according|según|secondo|segundo|https?:\/\/)/i.test(texte)) alertes.push(window.t("da_manque_source"));
    return alertes;
  }

  function agentStructurant(texte, analyse) {
    const titre = texte.split("\n").map((l) => l.trim()).find((l) => l && l.length < 80 && !/[.!?]$/.test(l)) || analyse.phrases[0]?.slice(0, 80) || "";
    return { titre, langue: analyse.langue, mots: analyse.mots, phrases: analyse.phrases.length, lisibilite: analyse.score, annees: analyse.annees.map(Number), nombres: analyse.nombres, entites: analyse.propres, phrases_cles: [] };
  }

  async function agentSynthese(texte, analyse) {
    // IA intégrée au navigateur (Chrome : Summarizer, modèle sur l'appareil)
    try {
      if ("Summarizer" in self && (await Summarizer.availability()) === "available") {
        const s = await Summarizer.create({ type: "key-points", format: "plain-text", length: "short" });
        return { texte: await s.summarize(texte.slice(0, 4000)), moteur: "da_ia_locale" };
      }
    } catch { /* indisponible : résumé extractif */ }
    // Résumé extractif : phrases qui contiennent le plus de mots fréquents du texte
    const freq = {};
    motsDe(texte.toLowerCase()).filter((m) => m.length > 3).forEach((m) => { freq[m] = (freq[m] || 0) + 1; });
    const notes = analyse.phrases.map((p, i) => ({ p, i, n: motsDe(p.toLowerCase()).reduce((s, m) => s + (freq[m] || 0), 0) / Math.sqrt(motsDe(p).length || 1) }));
    const garde = notes.sort((a, b) => b.n - a.n).slice(0, Math.min(3, Math.max(1, Math.ceil(notes.length / 3)))).sort((a, b) => a.i - b.i);
    return { texte: garde.map((g) => "• " + g.p).join("\n"), moteur: "da_extractif", cles: garde.map((g) => g.p) };
  }

  // ---------- Orchestrateur ----------
  let dernier = null;

  async function lancer() {
    const zone = $("#da-texte"), journal = $("#da-journal"), res = $("#da-resultats");
    const texte = zone.value.trim();
    journal.replaceChildren(); res.replaceChildren();
    const log = (agent, msg) => { const li = elt("li"); li.append(elt("b", null, `[${window.t(agent)}] `), msg); journal.append(li); journal.scrollTop = journal.scrollHeight; };
    if (!texte) { log("da_orch", window.t("da_vide")); return; }
    const confidentiel = $("#da-confidentiel").checked;
    const debut = performance.now();
    $("#da-lancer").disabled = true;

    log("da_orch", "1/5 → " + window.t("da_a1"));
    const analyse = agentAnalyste(texte);
    await pause(250);
    log("da_a1", `${analyse.phrases.length} ${window.t("da_phrases")}, ${analyse.mots} ${window.t("da_mots")}, ${window.t("da_lisibilite")} ${analyse.score} (${window.t(analyse.niveau)}), ${analyse.langue.toUpperCase()}, ${window.t("da_entites")} : ${[...analyse.annees, ...analyse.propres].slice(0, 8).join(", ") || "—"}`);

    log("da_orch", "2/5 → " + window.t("da_a2"));
    if (confidentiel) log("da_a2", window.t("da_lt_off"));
    const fautes = await agentCorrecteur(texte, analyse.langue, confidentiel);
    log("da_a2", fautes.length ? `${fautes.length} ↯` : window.t("da_aucune_faute"));

    log("da_orch", "3/5 → " + window.t("da_a3"));
    const alertes = agentCoherence(texte, analyse);
    await pause(200);
    log("da_a3", alertes.length ? `${alertes.length} ⚠` : window.t("da_rien"));

    log("da_orch", "4/5 → " + window.t("da_a4"));
    const fiche = agentStructurant(texte, analyse);
    await pause(150);
    log("da_a4", "JSON ✓");

    log("da_orch", "5/5 → " + window.t("da_a5"));
    const synthese = await agentSynthese(texte, analyse);
    fiche.phrases_cles = synthese.cles || synthese.texte.split("\n").map((l) => l.replace(/^[•*-]\s*/, "")).filter(Boolean);
    log("da_a5", window.t(synthese.moteur));
    log("da_orch", tr("da_fini", { s: ((performance.now() - debut) / 1000).toFixed(1) }));
    $("#da-lancer").disabled = false;

    dernier = { texte, analyse, fautes, alertes, fiche, synthese, date: new Date().toISOString(), confidentiel };
    afficherResultats();
  }

  function appliquer(texte, fautes) {
    let sortie = texte;
    [...fautes].sort((a, b) => b.offset - a.offset).forEach((f) => { sortie = sortie.slice(0, f.offset) + f.remplacement + sortie.slice(f.offset + f.longueur); });
    return sortie;
  }

  function afficherResultats() {
    const res = $("#da-resultats");
    res.replaceChildren();
    if (!dernier) return;
    const { texte, fautes, alertes, fiche, synthese } = dernier;
    res.append(elt("h3", null, window.t("da_resultats")));

    // Corrections
    const blocF = elt("div", "da-bloc");
    blocF.append(elt("h4", null, window.t("da_a2")));
    if (!fautes.length) blocF.append(elt("p", null, window.t("da_aucune_faute")));
    else {
      const ul = elt("ul", "da-fautes");
      fautes.slice(0, 20).forEach((f) => {
        const li = elt("li");
        li.append(elt("del", null, texte.substr(f.offset, f.longueur).replace(/ /g, "␣")), " → ", elt("ins", null, f.remplacement || "∅"), elt("small", null, ` ${f.message} · ${f.source}`));
        const b = elt("button", "btn mini", window.t("da_appliquer"));
        b.type = "button";
        b.addEventListener("click", () => { $("#da-texte").value = appliquer($("#da-texte").value, [f]); li.remove(); dernier.fautes = dernier.fautes.filter((x) => x !== f); decaler(f); });
        li.append(b);
        ul.append(li);
      });
      const tout = elt("button", "btn", window.t("da_tout_appliquer"));
      tout.type = "button";
      tout.addEventListener("click", () => { $("#da-texte").value = appliquer(texte, fautes); dernier.fautes = []; ul.remove(); tout.remove(); });
      blocF.append(ul, tout);
    }
    res.append(blocF);

    // Cohérence
    const blocC = elt("div", "da-bloc");
    blocC.append(elt("h4", null, window.t("da_a3")));
    if (!alertes.length) blocC.append(elt("p", null, window.t("da_rien")));
    else { const ul = elt("ul", "da-alertes"); alertes.forEach((a) => ul.append(elt("li", null, "⚠ " + a))); blocC.append(ul); }
    res.append(blocC);

    // Synthèse
    const blocS = elt("div", "da-bloc");
    blocS.append(elt("h4", null, `${window.t("da_resume")} · ${window.t(synthese.moteur)}`), elt("pre", "da-synthese", synthese.texte));
    res.append(blocS);

    // Fiche structurée
    const blocJ = elt("div", "da-bloc");
    blocJ.append(elt("h4", null, window.t("da_fiche")), elt("pre", "da-json", JSON.stringify(fiche, null, 2)));
    res.append(blocJ);

    // Exports
    const actions = elt("div", "actions");
    const bMd = elt("button", "btn", window.t("da_export_md"));
    const bJs = elt("button", "btn", window.t("da_export_json"));
    const bCp = elt("button", "btn", window.t("da_copier"));
    [bMd, bJs, bCp].forEach((b) => { b.type = "button"; });
    bMd.addEventListener("click", () => telecharger("docagent-rapport.md", rapportMarkdown(), "text/markdown"));
    bJs.addEventListener("click", () => telecharger("docagent-fiche.json", JSON.stringify({ ...dernier, texte_corrige: $("#da-texte").value }, null, 2), "application/json"));
    bCp.addEventListener("click", () => navigator.clipboard?.writeText($("#da-texte").value));
    actions.append(bMd, bJs, bCp);
    res.append(actions);
  }

  // Après une correction appliquée, les positions des fautes suivantes se décalent
  function decaler(f) {
    const delta = f.remplacement.length - f.longueur;
    dernier.fautes.forEach((x) => { if (x.offset > f.offset) x.offset += delta; });
    dernier.texte = $("#da-texte").value;
  }

  function rapportMarkdown() {
    const d = dernier;
    return [`# DocAgent — ${d.fiche.titre}`, "", `_${new Date(d.date).toLocaleString()} · ${d.confidentiel ? "mode confidentiel" : "LanguageTool + règles locales"}_`, "",
      `## ${window.t("da_a1")}`, `- ${d.analyse.phrases.length} ${window.t("da_phrases")}, ${d.analyse.mots} ${window.t("da_mots")}`, `- ${window.t("da_lisibilite")} : ${d.analyse.score} (${window.t(d.analyse.niveau)})`, "",
      `## ${window.t("da_a2")}`, ...(d.fautes.length ? d.fautes.map((f) => `- « ${d.texte.substr(f.offset, f.longueur)} » → « ${f.remplacement} » (${f.message})`) : [`- ${window.t("da_aucune_faute")}`]), "",
      `## ${window.t("da_a3")}`, ...(d.alertes.length ? d.alertes.map((a) => `- ${a}`) : [`- ${window.t("da_rien")}`]), "",
      `## ${window.t("da_resume")}`, d.synthese.texte, "", `## ${window.t("da_fiche")}`, "```json", JSON.stringify(d.fiche, null, 2), "```", "",
      "## Texte corrigé", $("#da-texte").value, ""].join("\n");
  }
  function telecharger(nom, contenu, type) {
    const url = URL.createObjectURL(new Blob([contenu], { type }));
    const a = Object.assign(document.createElement("a"), { href: url, download: nom });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------- Fenêtre ----------
  function remplirFiches() {
    const sel = $("#da-fiche");
    const garde = sel.value;
    const oeuvres = [...(window.OEUVRES || [])].sort((a, b) => a.annee - b.annee);
    sel.replaceChildren(new Option("—", ""), new Option(window.t("da_tout"), "*"), ...oeuvres.map((o) => new Option(`${o.annee} · ${window.tTitre ? tTitre(o) : o.titre}`, o.id)));
    sel.value = garde;
  }
  document.addEventListener("DOMContentLoaded", () => {
    if (!$("#fen-docagent")) return;
    remplirFiches();
    $("#da-fiche").addEventListener("change", (e) => {
      const v = e.target.value;
      const oeuvres = window.OEUVRES || [];
      const texteDe = (o) => `${window.tTitre ? tTitre(o) : o.titre}\n${o.annee}. ${window.tTexte ? tTexte(o) : o.texte}`;
      if (v === "*") $("#da-texte").value = oeuvres.map(texteDe).join("\n\n");
      else if (v) $("#da-texte").value = texteDe(oeuvres.find((o) => o.id === v));
    });
    $("#da-lancer").addEventListener("click", lancer);
    document.addEventListener("langue", () => { remplirFiches(); afficherResultats(); $("#da-texte").placeholder = window.t("da_placeholder"); });
    $("#da-texte").placeholder = window.t("da_placeholder");
  });
})();
