// Défi « DocAgent » : assistant documentaire multi-agents, intégré au musée (fenêtre DocAgent.exe).
// Un orchestrateur enchaîne 5 agents spécialisés sur un texte (une fiche du musée ou un texte collé) :
//   1. Analyste ....... structure, longueur, lisibilité, entités (années, nombres, noms propres)
//   2. Correcteur ..... LanguageTool (API libre) + règles typographiques locales ; corrections applicables une à une
//   3. Cohérence ...... contradictions avec la base du musée (RAG léger sur data.js), années hors époque, chiffres divergents, infos manquantes
//   4. Structurant .... transforme le texte en fiche JSON exploitable
//   5. Synthèse ....... IA intégrée au navigateur (Summarizer, sur l'appareil) si disponible, sinon résumé extractif
// Mode confidentiel (RGPD) : rien ne quitte l'appareil, LanguageTool est désactivé. Export Markdown / JSON.
//
// Moteur IA (backend Spring, /api/docagent) : les mêmes rôles sont tenus par un modèle de langage
// (Mistral, avec bascule automatique sur Ollama en local), plus un agent Relecteur qui contrôle les corrections,
// un agent Structurant qui produit une fiche d'œuvre au format du musée, et un assistant en langage naturel.
// Repli en trois niveaux : Mistral → Ollama → agents du navigateur ci-dessous (agent par agent).
// Toute modification proposée par l'IA passe par un aperçu des différences avant validation.

const TRADUCTIONS_DOC = {
  fr: { f_docagent: "DocAgent.exe", da_titre: "Assistant documentaire", da_desc: "Cinq agents analysent, corrigent, vérifient, structurent et résument un texte.", da_charger: "Charger une fiche", da_tout: "Tout le catalogue", da_placeholder: "Collez un texte ici, ou chargez une fiche du musée…", da_confidentiel: "Mode confidentiel : 100 % sur l'appareil", da_lancer: "▶ Lancer les agents", da_orch: "ORCHESTRATEUR", da_a1: "ANALYSTE", da_a2: "CORRECTEUR", da_a3: "COHÉRENCE", da_a4: "STRUCTURANT", da_a5: "SYNTHÈSE", da_phrases: "phrases", da_mots: "mots", da_lisibilite: "lisibilité", da_facile: "facile", da_moyen: "moyen", da_difficile: "difficile", da_entites: "entités", da_aucune_faute: "aucune faute détectée", da_appliquer: "Appliquer", da_tout_appliquer: "Tout appliquer", da_contradiction: "Contradiction avec la base du musée : {t} date de {a}, pas de {b}.", da_hors_epoque: "L'année {a} sort de la période du musée (2006–2046).", da_chiffres: "Deux valeurs différentes pour « {u} » : {v}. À vérifier.", da_manque_annee: "Information manquante : aucune année n'est indiquée.", da_manque_source: "Information manquante : aucune source n'est citée.", da_rien: "aucune incohérence détectée", da_ia_locale: "IA intégrée au navigateur (sur l'appareil)", da_extractif: "résumé fait des phrases les plus importantes", da_export_md: "Télécharger le rapport", da_export_json: "Télécharger la fiche", da_copier: "Copier le texte corrigé", da_vide: "Le texte est vide.", da_lt_off: "Correcteur en ligne désactivé (mode confidentiel) : règles de typographie seulement", da_fini: "terminé en {s} s", da_resultats: "Résultats", da_fiche: "Fiche structurée", da_resume: "Synthèse", da_src_local: "règle de typographie", da_src_lt: "correcteur en ligne", da_f_titre: "Titre", da_f_langue: "Langue", da_f_annees: "Années", da_f_nombres: "Nombres", da_f_cles: "Phrases clés" },
  en: { f_docagent: "DocAgent.exe", da_titre: "Document assistant", da_desc: "Five agents analyse, correct, check, structure and summarise a text.", da_charger: "Load a record", da_tout: "Whole catalogue", da_placeholder: "Paste a text here, or load a museum record…", da_confidentiel: "Confidential mode: 100% on device", da_lancer: "▶ Run the agents", da_orch: "ORCHESTRATOR", da_a1: "ANALYST", da_a2: "PROOFREADER", da_a3: "CONSISTENCY", da_a4: "STRUCTURER", da_a5: "SUMMARY", da_phrases: "sentences", da_mots: "words", da_lisibilite: "readability", da_facile: "easy", da_moyen: "medium", da_difficile: "hard", da_entites: "entities", da_aucune_faute: "no error found", da_appliquer: "Apply", da_tout_appliquer: "Apply all", da_contradiction: "Contradiction with the museum database: {t} dates from {a}, not {b}.", da_hors_epoque: "The year {a} is outside the museum period (2006–2046).", da_chiffres: "Two different values for “{u}”: {v}. To check.", da_manque_annee: "Missing information: no year is given.", da_manque_source: "Missing information: no source is cited.", da_rien: "no inconsistency found", da_ia_locale: "browser built-in AI (on device)", da_extractif: "summary made of the most important sentences", da_export_md: "Download the report", da_export_json: "Download the record", da_copier: "Copy the corrected text", da_vide: "The text is empty.", da_lt_off: "Online proofreader off (confidential mode): typography rules only", da_fini: "done in {s} s", da_resultats: "Results", da_fiche: "Structured record", da_resume: "Summary", da_src_local: "typography rule", da_src_lt: "online proofreader", da_f_titre: "Title", da_f_langue: "Language", da_f_annees: "Years", da_f_nombres: "Numbers", da_f_cles: "Key sentences" },
  ar: { f_docagent: "DocAgent.exe", da_titre: "مساعد المستندات", da_desc: "خمسة وكلاء يحللون النص ويصححونه ويتحققون منه وينظمونه ويلخصونه.", da_charger: "تحميل بطاقة", da_tout: "الكتالوج كاملًا", da_placeholder: "الصق نصًا هنا، أو حمّل بطاقة من المتحف…", da_confidentiel: "الوضع السري: 100٪ على الجهاز", da_lancer: "▶ تشغيل الوكلاء", da_orch: "المنسّق", da_a1: "المحلّل", da_a2: "المدقّق", da_a3: "الاتساق", da_a4: "المنظِّم", da_a5: "التلخيص", da_phrases: "جمل", da_mots: "كلمات", da_lisibilite: "المقروئية", da_facile: "سهل", da_moyen: "متوسط", da_difficile: "صعب", da_entites: "كيانات", da_aucune_faute: "لم يُعثر على أخطاء", da_appliquer: "تطبيق", da_tout_appliquer: "تطبيق الكل", da_contradiction: "تناقض مع قاعدة بيانات المتحف: {t} يعود إلى {a} وليس {b}.", da_hors_epoque: "السنة {a} خارج فترة المتحف (2006–2046).", da_chiffres: "قيمتان مختلفتان لـ«{u}»: {v}. يجب التحقق.", da_manque_annee: "معلومة ناقصة: لا توجد سنة.", da_manque_source: "معلومة ناقصة: لا يوجد مصدر.", da_rien: "لا تناقضات", da_ia_locale: "ذكاء اصطناعي مدمج في المتصفح (على الجهاز)", da_extractif: "ملخص من أهم الجمل", da_export_md: "تنزيل التقرير", da_export_json: "تنزيل البطاقة", da_copier: "نسخ النص المصحح", da_vide: "النص فارغ.", da_lt_off: "المدقق عبر الإنترنت معطّل (الوضع السري): قواعد الطباعة فقط", da_fini: "انتهى في {s} ث", da_resultats: "النتائج", da_fiche: "بطاقة منظمة", da_resume: "الملخص", da_src_local: "قاعدة طباعية", da_src_lt: "مدقق عبر الإنترنت", da_f_titre: "العنوان", da_f_langue: "اللغة", da_f_annees: "السنوات", da_f_nombres: "الأرقام", da_f_cles: "الجمل الرئيسية" },
  zh: { f_docagent: "DocAgent.exe", da_titre: "文档助手", da_desc: "五个智能体分析、纠正、核查、结构化并总结文本。", da_charger: "载入展品卡片", da_tout: "全部目录", da_placeholder: "在此粘贴文本，或载入博物馆的展品卡片…", da_confidentiel: "保密模式：100% 在本机处理", da_lancer: "▶ 运行智能体", da_orch: "调度器", da_a1: "分析员", da_a2: "校对员", da_a3: "一致性", da_a4: "结构化", da_a5: "摘要", da_phrases: "句", da_mots: "词", da_lisibilite: "可读性", da_facile: "容易", da_moyen: "中等", da_difficile: "困难", da_entites: "实体", da_aucune_faute: "未发现错误", da_appliquer: "应用", da_tout_appliquer: "全部应用", da_contradiction: "与博物馆数据库矛盾：{t} 的年份是 {a}，不是 {b}。", da_hors_epoque: "{a} 年超出博物馆的时间范围（2006–2046）。", da_chiffres: "“{u}”有两个不同的值：{v}。需核查。", da_manque_annee: "缺少信息：没有注明年份。", da_manque_source: "缺少信息：没有注明来源。", da_rien: "未发现不一致", da_ia_locale: "浏览器内置 AI（在本机运行）", da_extractif: "由最重要的句子组成的摘要", da_export_md: "下载报告", da_export_json: "下载卡片", da_copier: "复制修正后的文本", da_vide: "文本为空。", da_lt_off: "在线校对已关闭（保密模式）：仅使用排版规则", da_fini: "用时 {s} 秒", da_resultats: "结果", da_fiche: "结构化卡片", da_resume: "摘要", da_src_local: "排版规则", da_src_lt: "在线校对", da_f_titre: "标题", da_f_langue: "语言", da_f_annees: "年份", da_f_nombres: "数字", da_f_cles: "关键句" },
  es: { f_docagent: "DocAgent.exe", da_titre: "Asistente documental", da_desc: "Cinco agentes analizan, corrigen, verifican, estructuran y resumen un texto.", da_charger: "Cargar una ficha", da_tout: "Todo el catálogo", da_placeholder: "Pega un texto aquí o carga una ficha del museo…", da_confidentiel: "Modo confidencial: 100 % en el dispositivo", da_lancer: "▶ Lanzar los agentes", da_orch: "ORQUESTADOR", da_a1: "ANALISTA", da_a2: "CORRECTOR", da_a3: "COHERENCIA", da_a4: "ESTRUCTURADOR", da_a5: "SÍNTESIS", da_phrases: "frases", da_mots: "palabras", da_lisibilite: "legibilidad", da_facile: "fácil", da_moyen: "media", da_difficile: "difícil", da_entites: "entidades", da_aucune_faute: "ningún error detectado", da_appliquer: "Aplicar", da_tout_appliquer: "Aplicar todo", da_contradiction: "Contradicción con la base del museo: {t} data de {a}, no de {b}.", da_hors_epoque: "El año {a} queda fuera del periodo del museo (2006–2046).", da_chiffres: "Dos valores distintos para «{u}»: {v}. Por verificar.", da_manque_annee: "Falta información: no se indica ningún año.", da_manque_source: "Falta información: no se cita ninguna fuente.", da_rien: "ninguna incoherencia detectada", da_ia_locale: "IA integrada en el navegador (en el dispositivo)", da_extractif: "resumen con las frases más importantes", da_export_md: "Descargar el informe", da_export_json: "Descargar la ficha", da_copier: "Copiar el texto corregido", da_vide: "El texto está vacío.", da_lt_off: "Corrector en línea desactivado (modo confidencial): solo reglas tipográficas", da_fini: "terminado en {s} s", da_resultats: "Resultados", da_fiche: "Ficha estructurada", da_resume: "Síntesis", da_src_local: "regla tipográfica", da_src_lt: "corrector en línea", da_f_titre: "Título", da_f_langue: "Idioma", da_f_annees: "Años", da_f_nombres: "Cifras", da_f_cles: "Frases clave" },
  it: { f_docagent: "DocAgent.exe", da_titre: "Assistente documentale", da_desc: "Cinque agenti analizzano, correggono, verificano, strutturano e riassumono un testo.", da_charger: "Carica una scheda", da_tout: "Tutto il catalogo", da_placeholder: "Incolla un testo qui o carica una scheda del museo…", da_confidentiel: "Modalità riservata: 100% sul dispositivo", da_lancer: "▶ Avvia gli agenti", da_orch: "ORCHESTRATORE", da_a1: "ANALISTA", da_a2: "CORRETTORE", da_a3: "COERENZA", da_a4: "STRUTTURATORE", da_a5: "SINTESI", da_phrases: "frasi", da_mots: "parole", da_lisibilite: "leggibilità", da_facile: "facile", da_moyen: "media", da_difficile: "difficile", da_entites: "entità", da_aucune_faute: "nessun errore rilevato", da_appliquer: "Applica", da_tout_appliquer: "Applica tutto", da_contradiction: "Contraddizione con la base del museo: {t} risale al {a}, non al {b}.", da_hors_epoque: "L'anno {a} è fuori dal periodo del museo (2006–2046).", da_chiffres: "Due valori diversi per «{u}»: {v}. Da verificare.", da_manque_annee: "Informazione mancante: nessun anno indicato.", da_manque_source: "Informazione mancante: nessuna fonte citata.", da_rien: "nessuna incoerenza rilevata", da_ia_locale: "IA integrata nel browser (sul dispositivo)", da_extractif: "riassunto con le frasi più importanti", da_export_md: "Scarica il rapporto", da_export_json: "Scarica la scheda", da_copier: "Copia il testo corretto", da_vide: "Il testo è vuoto.", da_lt_off: "Correttore online disattivato (modalità riservata): solo regole tipografiche", da_fini: "terminato in {s} s", da_resultats: "Risultati", da_fiche: "Scheda strutturata", da_resume: "Sintesi", da_src_local: "regola tipografica", da_src_lt: "correttore online", da_f_titre: "Titolo", da_f_langue: "Lingua", da_f_annees: "Anni", da_f_nombres: "Numeri", da_f_cles: "Frasi chiave" },
  pt: { f_docagent: "DocAgent.exe", da_titre: "Assistente de documentos", da_desc: "Cinco agentes analisam, corrigem, verificam, estruturam e resumem um texto.", da_charger: "Carregar uma ficha", da_tout: "Catálogo inteiro", da_placeholder: "Cole um texto aqui ou carregue uma ficha do museu…", da_confidentiel: "Modo confidencial: 100% no dispositivo", da_lancer: "▶ Iniciar os agentes", da_orch: "ORQUESTRADOR", da_a1: "ANALISTA", da_a2: "REVISOR", da_a3: "COERÊNCIA", da_a4: "ESTRUTURADOR", da_a5: "SÍNTESE", da_phrases: "frases", da_mots: "palavras", da_lisibilite: "legibilidade", da_facile: "fácil", da_moyen: "média", da_difficile: "difícil", da_entites: "entidades", da_aucune_faute: "nenhum erro encontrado", da_appliquer: "Aplicar", da_tout_appliquer: "Aplicar tudo", da_contradiction: "Contradição com a base do museu: {t} é de {a}, não de {b}.", da_hors_epoque: "O ano {a} está fora do período do museu (2006–2046).", da_chiffres: "Dois valores diferentes para «{u}»: {v}. A verificar.", da_manque_annee: "Informação ausente: nenhum ano indicado.", da_manque_source: "Informação ausente: nenhuma fonte citada.", da_rien: "nenhuma incoerência encontrada", da_ia_locale: "IA integrada ao navegador (no dispositivo)", da_extractif: "resumo com as frases mais importantes", da_export_md: "Baixar o relatório", da_export_json: "Baixar a ficha", da_copier: "Copiar o texto corrigido", da_vide: "O texto está vazio.", da_lt_off: "Revisor on-line desativado (modo confidencial): só regras tipográficas", da_fini: "concluído em {s} s", da_resultats: "Resultados", da_fiche: "Ficha estruturada", da_resume: "Síntese", da_src_local: "regra tipográfica", da_src_lt: "revisor on-line", da_f_titre: "Título", da_f_langue: "Idioma", da_f_annees: "Anos", da_f_nombres: "Números", da_f_cles: "Frases-chave" },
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
const TRADUCTIONS_DOC_IA = {
  fr: { da_confidentiel: "Mode confidentiel : rien ne quitte l’appareil", da_a6: "RELECTEUR", da_moteur: "Moteur", da_m_auto: "Auto : Mistral → Ollama → navigateur", da_m_principal: "IA Mistral", da_m_secours: "IA locale (Ollama)", da_m_navigateur: "Agents du navigateur (sans IA générative)", da_m_court: "agents du navigateur", da_importer: "📄 Importer", da_annuler: "↶ Annuler", da_ia_off: "IA indisponible : les agents du navigateur prennent le relais.", da_repli: "échec de l'IA, agent du navigateur utilisé", da_trop_long: "Texte trop long pour l'IA ({n} caractères, maximum {max}).", da_chat_titre: "💬 Demander à DocAgent", da_chat_ph: "Ex. : simplifie ce cartel pour un enfant de 10 ans", da_envoyer: "Envoyer", da_chat_off: "L'assistant conversationnel a besoin de l'IA (Mistral ou Ollama), indisponible pour le moment.", da_chat_sel: "✂ Modification limitée à la sélection : « {s} »", da_reflechit: "DocAgent réfléchit…", da_voir_modifs: "Voir les modifications", da_diff_titre: "Modifications proposées", da_valider: "✓ Valider", da_refuser: "✕ Refuser", da_diff_stats: "+{a} mot(s) · −{d} mot(s)", da_applique: "Modifications appliquées.", da_identique: "Aucune différence avec le texte actuel.", da_fiche_oeuvre: "Fiche d'œuvre proposée (format du musée)", da_copier_fiche: "Copier pour oeuvres.json", da_utiliser_cartel: "Remplacer le texte par ce cartel", da_doublon: "Cette œuvre existe déjà dans le musée : « {id} ».", da_a_completer: "À compléter", da_type: "Type", da_public: "Public", da_ton: "Ton", da_points: "Points clés", da_rejetees: "{n} correction(s) écartée(s) par le relecteur", da_score: "score {n}/100", da_chip1: "Simplifie pour un enfant de 10 ans", da_chip2: "Écris-le en FALC (facile à lire et à comprendre)", da_chip3: "Quelles informations manquent ?", da_chip4: "Rédige un cartel de 3 phrases", da_copie: "Copié !", da_lent: "modèle local : comptez 1 à 3 min" },
  en: { da_confidentiel: "Confidential mode: nothing leaves your device", da_a6: "REVIEWER", da_moteur: "Engine", da_m_auto: "Auto: Mistral → Ollama → browser", da_m_principal: "Mistral AI", da_m_secours: "Local AI (Ollama)", da_m_navigateur: "Browser agents (no generative AI)", da_m_court: "browser agents", da_importer: "📄 Import", da_annuler: "↶ Undo", da_ia_off: "AI unavailable: the browser agents take over.", da_repli: "AI failed, browser agent used", da_trop_long: "Text too long for the AI ({n} characters, maximum {max}).", da_chat_titre: "💬 Ask DocAgent", da_chat_ph: "E.g. simplify this label for a 10-year-old", da_envoyer: "Send", da_chat_off: "The conversational assistant needs the AI (Mistral or Ollama), unavailable right now.", da_chat_sel: "✂ Change limited to the selection: “{s}”", da_reflechit: "DocAgent is thinking…", da_voir_modifs: "See the changes", da_diff_titre: "Proposed changes", da_valider: "✓ Accept", da_refuser: "✕ Reject", da_diff_stats: "+{a} word(s) · −{d} word(s)", da_applique: "Changes applied.", da_identique: "No difference with the current text.", da_fiche_oeuvre: "Proposed museum record (museum format)", da_copier_fiche: "Copy for oeuvres.json", da_utiliser_cartel: "Replace the text with this label", da_doublon: "This work is already in the museum: “{id}”.", da_a_completer: "To complete", da_type: "Type", da_public: "Audience", da_ton: "Tone", da_points: "Key points", da_rejetees: "{n} correction(s) rejected by the reviewer", da_score: "score {n}/100", da_chip1: "Simplify for a 10-year-old", da_chip2: "Rewrite it in Easy Read", da_chip3: "What information is missing?", da_chip4: "Write a 3-sentence label", da_copie: "Copied!", da_lent: "local model: allow 1 to 3 min" },
};
for (const [l, textes] of Object.entries(TRADUCTIONS_DOC_IA)) Object.assign(TRADUCTIONS_DOC[l], textes);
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
      ...(langue === "fr" ? [{ re: /(\S)([;:!?])(?=\s|$)/g, msg: "da_r_insecable", rep: (m, a, b) => `${a} ${b}` }] : []),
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

  async function lancerLocal(note) {
    const zone = $("#da-texte"), journal = $("#da-journal"), res = $("#da-resultats");
    const texte = zone.value.trim();
    journal.replaceChildren(); res.replaceChildren();
    const log = (agent, msg) => { const li = elt("li"); li.append(elt("b", null, `[${window.t(agent)}] `), msg); journal.append(li); journal.scrollTop = journal.scrollHeight; };
    if (!texte) { log("da_orch", window.t("da_vide")); return; }
    if (zone.value !== texte) zone.value = texte; // les positions des fautes portent sur le texte sans espaces de bord
    if (note) log("da_orch", note);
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
    log("da_a4", "✓");

    log("da_orch", "5/5 → " + window.t("da_a5"));
    const synthese = await agentSynthese(texte, analyse);
    fiche.phrases_cles = synthese.cles || synthese.texte.split("\n").map((l) => l.replace(/^[•*-]\s*/, "")).filter(Boolean);
    log("da_a5", window.t(synthese.moteur));
    log("da_orch", tr("da_fini", { s: ((performance.now() - debut) / 1000).toFixed(1) }));
    $("#da-lancer").disabled = false;

    dernier = { texte, analyse, fautes, alertes, fiche, synthese, date: new Date().toISOString(), confidentiel, moteur: "navigateur" };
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

    // Analyse par l'IA (type, public, ton, points clés)
    const ia = dernier.analyse?.ia;
    if (ia) {
      const blocA = elt("div", "da-bloc");
      blocA.append(elt("h4", null, `${window.t("da_a1")} · ${window.t("da_lisibilite")} ${ia.lisibilite?.score ?? "—"}/100`));
      const dl = elt("dl", "da-kv");
      [["da_type", ia.type_document], ["da_public", ia.public_cible], ["da_ton", ia.ton]].forEach(([k, v]) => dl.append(elt("dt", null, window.t(k)), elt("dd", null, v || "—")));
      blocA.append(dl);
      if (ia.lisibilite?.commentaire) blocA.append(elt("p", "da-note", ia.lisibilite.commentaire));
      if (ia.points_cles?.length) { const ul = elt("ul", "da-alertes da-neutre"); ia.points_cles.forEach((p) => ul.append(elt("li", null, p))); blocA.append(elt("p", null, window.t("da_points")), ul); }
      res.append(blocA);
    }

    // Corrections
    const blocF = elt("div", "da-bloc");
    blocF.append(elt("h4", null, window.t("da_a2")));
    if (!fautes.length) blocF.append(elt("p", null, window.t("da_aucune_faute")));
    else {
      const ul = elt("ul", "da-fautes");
      fautes.slice(0, 20).forEach((f) => {
        const li = elt("li");
        li.append(elt("del", null, texte.substr(f.offset, f.longueur).replace(/ /g, "␣")), " → ", elt("ins", null, f.remplacement || "∅"), elt("small", null, ` ${f.message} · ${window.t(f.source === "local" ? "da_src_local" : "da_src_lt")}`));
        const b = elt("button", "btn mini", window.t("da_appliquer"));
        b.type = "button";
        b.addEventListener("click", () => { remplacerTexte(appliquer($("#da-texte").value, [f])); li.remove(); dernier.fautes = dernier.fautes.filter((x) => x !== f); decaler(f); });
        li.append(b);
        ul.append(li);
      });
      const tout = elt("button", "btn", window.t("da_tout_appliquer"));
      tout.type = "button";
      tout.addEventListener("click", () => previsualiser(appliquer($("#da-texte").value, dernier.fautes), () => { dernier.fautes = []; ul.remove(); tout.remove(); }));
      blocF.append(ul, tout);
      if (dernier.rejetees) blocF.append(elt("p", "da-note", "🛡 " + tr("da_rejetees", { n: dernier.rejetees })));
    }
    res.append(blocF);

    // Cohérence
    const blocC = elt("div", "da-bloc");
    blocC.append(elt("h4", null, window.t("da_a3") + (dernier.score != null ? ` · ${tr("da_score", { n: dernier.score })}` : "")));
    if (!alertes.length) blocC.append(elt("p", null, window.t("da_rien")));
    else {
      const ul = elt("ul", "da-alertes");
      alertes.forEach((a) => {
        if (typeof a === "string") { ul.append(elt("li", null, "⚠ " + a)); return; }
        const li = elt("li", `grav-${a.gravite || "moyenne"}`);
        li.append(elt("b", null, `[${a.gravite || "?"}] `), a.description || "");
        if (a.suggestion) li.append(elt("small", null, " 💡 " + a.suggestion));
        if (a.extrait) { li.classList.add("cliquable"); li.title = a.extrait; li.tabIndex = 0; li.addEventListener("click", () => reperer(a.extrait)); }
        ul.append(li);
      });
      blocC.append(ul);
    }
    res.append(blocC);

    // Fiche d'œuvre proposée par l'agent Structurant (format de oeuvres.json)
    const fo = dernier.ficheOeuvre;
    if (fo) {
      const blocO = elt("div", "da-bloc");
      blocO.append(elt("h4", null, window.t("da_fiche_oeuvre")));
      if (fo.doublon_de) blocO.append(elt("p", "da-note da-attention", "⚠ " + tr("da_doublon", { id: fo.doublon_de })));
      const dl = elt("dl", "da-kv");
      [["id", fo.id], ["annee", fo.annee], ["epoque", fo.epoque], ["titre", fo.titre], ["texte", fo.cartel]].forEach(([k, v]) => dl.append(elt("dt", null, k), elt("dd", null, v ?? "—")));
      blocO.append(dl);
      if (fo.a_completer?.length) { const ul = elt("ul", "da-alertes"); fo.a_completer.forEach((x) => ul.append(elt("li", null, "✎ " + x))); blocO.append(elt("p", null, window.t("da_a_completer")), ul); }
      const act = elt("div", "actions");
      const bCopie = elt("button", "btn", window.t("da_copier_fiche"));
      const bCartel = elt("button", "btn", window.t("da_utiliser_cartel"));
      [bCopie, bCartel].forEach((b) => { b.type = "button"; });
      bCopie.addEventListener("click", () => { navigator.clipboard?.writeText(JSON.stringify({ id: fo.id, annee: fo.annee, epoque: fo.epoque, titre: fo.titre, texte: fo.cartel })); bCopie.textContent = window.t("da_copie"); });
      bCartel.disabled = !fo.cartel;
      bCartel.addEventListener("click", () => previsualiser(`${fo.titre || ""}\n${fo.annee ? fo.annee + ". " : ""}${fo.cartel}`));
      act.append(bCopie, bCartel);
      blocO.append(act);
      res.append(blocO);
    }

    // Synthèse
    const blocS = elt("div", "da-bloc");
    blocS.append(elt("h4", null, `${window.t("da_resume")} · ${window.t(synthese.moteur)}`), elt("pre", "da-synthese", synthese.texte));
    res.append(blocS);

    // Fiche structurée
    const blocJ = elt("div", "da-bloc");
    // Fiche lisible par tous (pas de code affiché)
    const dl = elt("dl", "da-fiche");
    const ligneFiche = (k, v) => { if (v != null && String(v) !== "") dl.append(elt("dt", null, window.t(k)), elt("dd", null, Array.isArray(v) ? v.join(" · ") : String(v))); };
    ligneFiche("da_f_titre", fiche.titre); ligneFiche("da_f_langue", fiche.langue.toUpperCase()); ligneFiche("da_mots", fiche.mots); ligneFiche("da_phrases", fiche.phrases);
    ligneFiche("da_lisibilite", fiche.lisibilite); ligneFiche("da_f_annees", fiche.annees); ligneFiche("da_f_nombres", fiche.nombres); ligneFiche("da_entites", fiche.entites); ligneFiche("da_f_cles", fiche.phrases_cles);
    blocJ.append(elt("h4", null, window.t("da_fiche")), dl);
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
    return [`# DocAgent — ${d.fiche.titre}`, "", `_${new Date(d.date).toLocaleString()} · ${d.moteurLibelle || (d.confidentiel ? window.t("da_confidentiel") : window.t("da_src_lt"))}_`, "",
      `## ${window.t("da_a1")}`, `- ${d.analyse.phrases.length} ${window.t("da_phrases")}, ${d.analyse.mots} ${window.t("da_mots")}`, `- ${window.t("da_lisibilite")} : ${d.analyse.score} (${window.t(d.analyse.niveau)})`, "",
      `## ${window.t("da_a2")}`, ...(d.fautes.length ? d.fautes.map((f) => `- « ${d.texte.substr(f.offset, f.longueur)} » → « ${f.remplacement} » (${f.message})`) : [`- ${window.t("da_aucune_faute")}`]), "",
      `## ${window.t("da_a3")}`, ...(d.alertes.length ? d.alertes.map((a) => `- ${texteAlerte(a)}`) : [`- ${window.t("da_rien")}`]), "",
      ...(d.ficheOeuvre ? [`## ${window.t("da_fiche_oeuvre")}`, "```json", JSON.stringify(d.ficheOeuvre, null, 2), "```", ""] : []),
      `## ${window.t("da_resume")}`, d.synthese.texte, "", `## ${window.t("da_fiche")}`, "```json", JSON.stringify(d.fiche, null, 2), "```", "",
      "## Texte corrigé", $("#da-texte").value, ""].join("\n");
  }
  function telecharger(nom, contenu, type) {
    const url = URL.createObjectURL(new Blob([contenu], { type }));
    const a = Object.assign(document.createElement("a"), { href: url, download: nom });
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // ---------- Moteur IA côté serveur (Mistral → Ollama) ----------
  const API = "/api/docagent";
  let etatIA = null;          // réponse de GET /api/docagent/etat
  let derniereVerif = 0;
  let modeMoteur = "auto";    // auto | principal | secours | navigateur
  const versions = [];        // historique du texte (Annuler)
  const dialogue = [];        // historique de l'assistant
  let selection = null;       // passage sélectionné pour une modification ciblée
  let enAttente = null;       // modification en attente de validation

  const langueUI = () => (window.langueCourante ? window.langueCourante() : "fr");
  const texteAlerte = (a) => (typeof a === "string" ? a : `[${a.gravite}] ${a.description}${a.suggestion ? " — " + a.suggestion : ""}`);

  async function actualiserEtat(verifier = false) {
    if (location.protocol === "file:") { etatIA = null; afficherMoteur(); return; }
    try {
      const r = await fetch(`${API}/etat${verifier ? "?verifier=1" : ""}`);
      if (!r.ok) throw new Error(r.status);
      const e = await r.json();
      if (verifier) derniereVerif = Date.now();
      else if (etatIA?.verifications) e.verifications = etatIA.verifications;
      etatIA = e;
    } catch {
      etatIA = null; // backend absent : agents du navigateur
    }
    afficherMoteur();
  }

  /** L'IA du serveur peut-elle traiter la demande ? (en mode confidentiel : uniquement un modèle local) */
  function iaUtilisable(confidentiel) {
    if (!etatIA || modeMoteur === "navigateur") return false;
    const v = etatIA.verifications || {};
    if (confidentiel) return Boolean(etatIA.modeleLocal) && v.secours?.ok !== false;
    if (modeMoteur === "principal") return v.principal?.ok !== false;
    if (modeMoteur === "secours") return Boolean(etatIA.secours) && v.secours?.ok !== false;
    return v.principal?.ok !== false || Boolean(v.secours?.ok);
  }

  function libelleMoteur(confidentiel) {
    if (!iaUtilisable(confidentiel)) return { cls: "local", txt: "⚪ " + window.t("da_m_court") };
    const s = etatIA.secours, p = etatIA.principal;
    if (confidentiel || etatIA.actif === "secours") return { cls: "secours", txt: `🟠 ${s.label} · ${s.modele}` };
    return { cls: "ok", txt: `🟢 ${p.label} · ${p.modele}` };
  }

  function afficherMoteur() {
    const b = $("#da-moteur-etat");
    if (!b) return;
    const { cls, txt } = libelleMoteur($("#da-confidentiel").checked);
    b.className = `da-moteur-etat ${cls}`;
    b.textContent = txt;
    const v = etatIA?.verifications || {};
    b.title = etatIA ? [
      `${etatIA.principal.label} ${etatIA.principal.modele} : ${v.principal ? (v.principal.ok ? "OK" : v.principal.erreur) : etatIA.principal.enPanne ? "en panne" : "?"}`,
      etatIA.secours ? `${etatIA.secours.label} ${etatIA.secours.modele} : ${v.secours ? (v.secours.ok ? "OK" : v.secours.erreur) : "?"}` : "",
      etatIA.principal.derniereErreur || "",
    ].filter(Boolean).join("\n") : window.t("da_ia_off");
  }

  async function lancer() {
    const confidentiel = $("#da-confidentiel").checked;
    if (modeMoteur !== "navigateur" && Date.now() - derniereVerif > 60000) await actualiserEtat(true);
    if (iaUtilisable(confidentiel)) return lancerIA(confidentiel);
    return lancerLocal(modeMoteur === "navigateur" ? null : window.t("da_ia_off"));
  }

  async function lancerIA(confidentiel) {
    const zone = $("#da-texte"), journal = $("#da-journal"), res = $("#da-resultats");
    const texte = zone.value.trim();
    journal.replaceChildren(); res.replaceChildren();
    let attente = null; // compteur d'attente, toujours en bas du journal
    const log = (agent, msg) => { const li = elt("li"); li.append(elt("b", null, `[${window.t(agent)}] `), msg); journal.append(li); if (attente?.isConnected) journal.append(attente); journal.scrollTop = journal.scrollHeight; };
    if (!texte) { log("da_orch", window.t("da_vide")); return; }
    const max = etatIA.maxCaracteres || 15000;
    if (texte.length > max) return lancerLocal(tr("da_trop_long", { n: texte.length, max }));
    if (zone.value !== texte) zone.value = texte;
    const debut = performance.now();
    $("#da-lancer").disabled = true;
    const { txt: moteur, cls } = libelleMoteur(confidentiel);
    log("da_orch", moteur);
    // Compteur visible pendant l'attente (un modèle local peut prendre plusieurs minutes)
    attente = elt("li", "da-attente");
    journal.append(attente);
    const tic = () => { attente.textContent = `⏳ ${Math.round((performance.now() - debut) / 1000)} s${cls === "secours" ? " · " + window.t("da_lent") : ""}`; };
    tic();
    const minuteur = setInterval(tic, 1000);
    const NOMS = { analyste: "da_a1", correcteur: "da_a2", coherence: "da_a3", relecteur: "da_a6", structurant: "da_a4" };
    let r = null;
    try {
      const rep = await fetch(`${API}/analyser`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texte, langue: langueUI(), confidentiel }),
      });
      if (!rep.ok) throw new Error((await rep.json().catch(() => ({}))).erreur || `HTTP ${rep.status}`);
      const lecteur = rep.body.getReader(), dec = new TextDecoder();
      let tampon = "";
      for (;;) {
        const { value, done } = await lecteur.read();
        if (done) break;
        tampon += dec.decode(value, { stream: true });
        let i;
        while ((i = tampon.indexOf("\n")) >= 0) {
          const ligne = tampon.slice(0, i).trim();
          tampon = tampon.slice(i + 1);
          if (!ligne) continue;
          const ev = JSON.parse(ligne);
          if (ev.type === "agent") {
            const nom = NOMS[ev.agent] || "da_orch";
            if (ev.statut === "en_cours") log("da_orch", "→ " + window.t(nom));
            else if (ev.statut === "fini") log(nom, `✓ ${(ev.ms / 1000).toFixed(1)} s${ev.moteur ? " · " + ev.moteur : ""}`);
            else log(nom, "✗ " + ev.erreur);
          } else if (ev.type === "fini") r = ev.resultat;
          else if (ev.type === "erreur") throw new Error(ev.erreur);
        }
      }
    } catch (e) {
      log("da_orch", "✗ " + e.message);
    } finally {
      clearInterval(minuteur);
      attente.remove();
    }

    // Repli agent par agent : ce que l'IA n'a pas produit est fait par les agents du navigateur
    const analyse = agentAnalyste(texte);
    analyse.ia = r?.analyse || null;
    let fautes, alertes, fiche, synthese, ficheOeuvre = null;
    if (r?.corrections) fautes = fautesDepuisIA(texte, r.corrections);
    else { log("da_a2", window.t("da_repli")); fautes = await agentCorrecteur(texte, analyse.langue, confidentiel); }
    if (r?.coherence) alertes = r.coherence.problemes || [];
    else { log("da_a3", window.t("da_repli")); alertes = agentCoherence(texte, analyse); }
    fiche = agentStructurant(texte, analyse);
    if (r?.structure) {
      const s = r.structure;
      ficheOeuvre = { ...(s.fiche || {}), a_completer: s.a_completer || [] };
      synthese = { texte: s.synthese || "", moteur: s._moteur || "IA", cles: s.points_cles || [] };
      if (s.fiche?.titre) fiche.titre = s.fiche.titre;
      fiche.phrases_cles = s.points_cles || [];
    } else {
      log("da_a4", window.t("da_repli"));
      synthese = await agentSynthese(texte, analyse);
      fiche.phrases_cles = synthese.cles || [];
    }
    log("da_orch", tr("da_fini", { s: ((performance.now() - debut) / 1000).toFixed(1) }));
    $("#da-lancer").disabled = false;

    dernier = { texte, analyse, fautes, alertes, fiche, synthese, ficheOeuvre, score: r?.coherence?.score_coherence ?? null,
      rejetees: r?.corrections?.rejetees?.length || 0, date: new Date().toISOString(), confidentiel, moteur: "ia", moteurLibelle: moteur };
    afficherResultats();
    actualiserEtat(false);
  }

  /** Convertit les corrections de l'IA (original → suggestion) en fautes positionnées, sans chevauchement. */
  function fautesDepuisIA(texte, corr) {
    const fautes = [];
    let curseur = 0;
    for (const c of corr.corrections || []) {
      let i = texte.indexOf(c.original, curseur);
      if (i < 0) i = texte.indexOf(c.original);
      if (i < 0) continue;
      fautes.push({ offset: i, longueur: c.original.length, remplacement: c.suggestion, message: [c.type, c.explication].filter(Boolean).join(" — "), source: "IA" });
      curseur = i + c.original.length;
    }
    fautes.sort((a, b) => a.offset - b.offset);
    return fautes.filter((f, i, l) => i === 0 || f.offset >= l[i - 1].offset + l[i - 1].longueur);
  }

  function reperer(extrait) {
    const zone = $("#da-texte");
    let i = zone.value.indexOf(extrait);
    if (i < 0) i = zone.value.indexOf(extrait.slice(0, 30));
    if (i < 0) return;
    zone.focus();
    zone.setSelectionRange(i, i + extrait.length);
  }

  // ---------- Historique et aperçu des modifications ----------
  function remplacerTexte(nouveau) {
    const zone = $("#da-texte");
    if (nouveau === zone.value) return;
    versions.push(zone.value);
    if (versions.length > 30) versions.shift();
    zone.value = nouveau;
    $("#da-annuler").disabled = false;
    if (dernier) dernier.texte = nouveau;
  }

  /** Diff mot à mot (plus longue sous-séquence commune), sans bibliothèque externe. */
  function diffMots(a, b) {
    const A = a.match(/\s+|[^\s]+/g) || [], B = b.match(/\s+|[^\s]+/g) || [];
    let p = 0;
    while (p < A.length && p < B.length && A[p] === B[p]) p++;
    let q = 0;
    while (q < A.length - p && q < B.length - p && A[A.length - 1 - q] === B[B.length - 1 - q]) q++;
    const x = A.slice(p, A.length - q), y = B.slice(p, B.length - q);
    const ops = [];
    const n = x.length, m = y.length;
    if (n * m > 4e6) { ops.push({ t: "del", v: x.join("") }, { t: "ins", v: y.join("") }); }
    else {
      const L = new Uint16Array((n + 1) * (m + 1));
      for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) {
        L[i * (m + 1) + j] = x[i] === y[j] ? L[(i + 1) * (m + 1) + j + 1] + 1 : Math.max(L[(i + 1) * (m + 1) + j], L[i * (m + 1) + j + 1]);
      }
      let i = 0, j = 0;
      const pousser = (t, v) => { const d = ops[ops.length - 1]; if (d && d.t === t) d.v += v; else ops.push({ t, v }); };
      while (i < n && j < m) {
        if (x[i] === y[j]) { pousser("eq", x[i]); i++; j++; }
        else if (L[(i + 1) * (m + 1) + j] >= L[i * (m + 1) + j + 1]) pousser("del", x[i++]);
        else pousser("ins", y[j++]);
      }
      while (i < n) pousser("del", x[i++]);
      while (j < m) pousser("ins", y[j++]);
    }
    return [{ t: "eq", v: A.slice(0, p).join("") }, ...ops, { t: "eq", v: A.slice(A.length - q).join("") }].filter((o) => o.v);
  }

  function previsualiser(nouveau, apresValidation) {
    const ancien = $("#da-texte").value;
    const zone = $("#da-diff"), vue = $("#da-diff-vue");
    if (nouveau === ancien) { $("#da-diff-stats").textContent = window.t("da_identique"); vue.replaceChildren(); zone.hidden = false; enAttente = null; return; }
    let ajout = 0, retrait = 0;
    const mots = (v) => (v.match(/\S+/g) || []).length;
    vue.replaceChildren(...diffMots(ancien, nouveau).map((o) => {
      if (o.t === "eq") return document.createTextNode(o.v);
      if (o.t === "ins") ajout += mots(o.v); else retrait += mots(o.v);
      return elt(o.t, null, o.v);
    }));
    $("#da-diff-stats").textContent = tr("da_diff_stats", { a: ajout, d: retrait });
    enAttente = { nouveau, apresValidation };
    zone.hidden = false;
    zone.scrollIntoView({ block: "nearest" });
    $("#da-valider").focus();
  }

  function fermerApercu() { $("#da-diff").hidden = true; enAttente = null; }

  // ---------- Assistant en langage naturel ----------
  function bulle(qui, contenu) {
    const d = elt("div", `da-bulle ${qui}`, contenu);
    $("#da-chat-log").append(d);
    $("#da-chat-log").scrollTop = $("#da-chat-log").scrollHeight;
    return d;
  }

  function contexteCompact() {
    if (!dernier) return null;
    return {
      problemes: (dernier.alertes || []).map(texteAlerte).slice(0, 15),
      a_completer: dernier.ficheOeuvre?.a_completer || [],
    };
  }

  function suivreSelection() {
    const z = $("#da-texte");
    const debut = z.selectionStart, fin = z.selectionEnd;
    selection = fin - debut > 2 ? { debut, fin, texte: z.value.slice(debut, fin) } : null;
    const p = $("#da-chat-sel");
    p.hidden = !selection;
    if (selection) p.textContent = tr("da_chat_sel", { s: selection.texte.length > 60 ? selection.texte.slice(0, 60) + "…" : selection.texte });
  }

  async function envoyer(message) {
    message = message.trim();
    if (!message) return;
    const confidentiel = $("#da-confidentiel").checked;
    const texte = $("#da-texte").value;
    if (!texte.trim()) { bulle("bot", window.t("da_vide")); return; }
    if (!iaUtilisable(confidentiel)) {
      await actualiserEtat(true);
      if (!iaUtilisable(confidentiel)) { bulle("bot", window.t("da_chat_off")); return; }
    }
    const sel = selection;
    bulle("moi", message);
    const attente = bulle("bot attente", window.t("da_reflechit"));
    const t0 = performance.now();
    const minuteur = setInterval(() => { attente.textContent = `${window.t("da_reflechit")} ${Math.round((performance.now() - t0) / 1000)} s`; }, 1000);
    try {
      const rep = await fetch(`${API}/discuter`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texte, message, selection: sel?.texte || null, historique: dialogue.slice(-6), contexte: contexteCompact(), langue: langueUI(), confidentiel }),
      });
      const d = await rep.json();
      if (!rep.ok) throw new Error(d.erreur || `HTTP ${rep.status}`);
      attente.remove();
      dialogue.push({ role: "user", content: message }, { role: "assistant", content: d.reponse || "" });
      let propose = null;
      if (sel && typeof d.remplacement_selection === "string") {
        const i = texte.slice(sel.debut, sel.fin) === sel.texte ? sel.debut : texte.indexOf(sel.texte);
        if (i >= 0) propose = texte.slice(0, i) + d.remplacement_selection + texte.slice(i + sel.texte.length);
      } else if (typeof d.texte_propose === "string" && d.texte_propose.trim()) propose = d.texte_propose;
      const b = bulle("bot", d.reponse || "✓");
      if (d._moteur) b.append(elt("small", null, " · " + d._moteur));
      if (propose && propose !== texte) {
        const bv = elt("button", "btn mini", window.t("da_voir_modifs"));
        bv.type = "button";
        const fini = () => { bv.disabled = true; bv.textContent = window.t("da_applique"); };
        bv.addEventListener("click", () => previsualiser(propose, fini));
        b.append(" ", bv);
        previsualiser(propose, fini);
      }
    } catch (e) {
      attente.remove();
      bulle("bot", "✗ " + e.message);
    } finally {
      clearInterval(minuteur);
    }
    selection = null;
    $("#da-chat-sel").hidden = true;
    actualiserEtat(false);
  }

  async function importer(fichier) {
    if (!fichier) return;
    let t = await fichier.text();
    if (/\.html?$/i.test(fichier.name)) t = new DOMParser().parseFromString(t, "text/html").body.innerText;
    remplacerTexte(t.replace(/\r\n/g, "\n").trim());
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
    document.addEventListener("langue", () => { remplirFiches(); afficherResultats(); afficherMoteur(); $("#da-texte").placeholder = window.t("da_placeholder"); $("#da-chat-entree").placeholder = window.t("da_chat_ph"); });
    $("#da-texte").placeholder = window.t("da_placeholder");
    $("#da-chat-entree").placeholder = window.t("da_chat_ph");

    // Moteur IA, historique, aperçu, assistant, import
    $("#da-mode").addEventListener("change", async (e) => {
      modeMoteur = e.target.value;
      if (modeMoteur !== "navigateur") {
        await fetch(`${API}/fournisseur`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ mode: modeMoteur }) }).catch(() => {});
        await actualiserEtat(true);
      } else afficherMoteur();
    });
    $("#da-confidentiel").addEventListener("change", afficherMoteur);
    $("#da-annuler").addEventListener("click", () => {
      if (!versions.length) return;
      $("#da-texte").value = versions.pop();
      $("#da-annuler").disabled = !versions.length;
      if (dernier) dernier.texte = $("#da-texte").value;
    });
    $("#da-valider").addEventListener("click", () => {
      if (!enAttente) return fermerApercu();
      const { nouveau, apresValidation } = enAttente;
      remplacerTexte(nouveau);
      apresValidation?.();
      fermerApercu();
    });
    $("#da-refuser").addEventListener("click", fermerApercu);
    $("#da-fichier").addEventListener("change", (e) => { importer(e.target.files[0]); e.target.value = ""; });
    $("#da-texte").addEventListener("mouseup", suivreSelection);
    $("#da-texte").addEventListener("keyup", (e) => { if (e.shiftKey) suivreSelection(); });
    $("#da-chat-form").addEventListener("submit", (e) => { e.preventDefault(); const c = $("#da-chat-entree"); envoyer(c.value); c.value = ""; });
    $("#da-chips").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) envoyer(b.textContent); });
    actualiserEtat(true);
  });
})();