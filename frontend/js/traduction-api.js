// Traduction en direct par API (MyMemory, gratuite, sans clé, CORS ouvert).
//  - Les descriptions des œuvres et les contenus récupérés en ligne sont traduits par l'API
//    à partir du français (ou de l'anglais pour Wikipédia), puis gardés en cache localStorage.
//  - Si l'API ne répond pas ou si le quota du jour est atteint (≈ 5 000 caractères / jour / IP),
//    on retombe sur la traduction vérifiée de js/i18n-extra.js : rien ne reste vide.
//  - Les libellés courts de l'interface restent dans le dictionnaire (plus fiable pour « Démarrer », « Fermer »…).
// Mode réglable dans le menu Démarrer : « API en direct » (par défaut) ou « Dictionnaire ».

const TRADUCTIONS_API = {
  fr: { trad_mode: "Traduction", trad_api: "API en direct", trad_dico: "Dictionnaire", trad_badge: "Traduit par API · MyMemory", trad_secours: "Traduction vérifiée (API indisponible)" },
  en: { trad_mode: "Translation", trad_api: "Live API", trad_dico: "Dictionary", trad_badge: "Translated by API · MyMemory", trad_secours: "Verified translation (API unavailable)" },
  ar: { trad_mode: "الترجمة", trad_api: "واجهة برمجة مباشرة", trad_dico: "القاموس", trad_badge: "ترجمة عبر واجهة برمجة · MyMemory", trad_secours: "ترجمة موثقة (الواجهة غير متاحة)" },
  zh: { trad_mode: "翻译", trad_api: "实时 API", trad_dico: "词典", trad_badge: "由 API 翻译 · MyMemory", trad_secours: "已校对译文（API 不可用）" },
  es: { trad_mode: "Traducción", trad_api: "API en directo", trad_dico: "Diccionario", trad_badge: "Traducido por API · MyMemory", trad_secours: "Traducción verificada (API no disponible)" },
  it: { trad_mode: "Traduzione", trad_api: "API in diretta", trad_dico: "Dizionario", trad_badge: "Tradotto via API · MyMemory", trad_secours: "Traduzione verificata (API non disponibile)" },
  pt: { trad_mode: "Tradução", trad_api: "API ao vivo", trad_dico: "Dicionário", trad_badge: "Traduzido por API · MyMemory", trad_secours: "Tradução verificada (API indisponível)" },
};
for (const [langue, textes] of Object.entries(TRADUCTIONS_API)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const CODES = { fr: "fr", en: "en", ar: "ar", zh: "zh-CN", es: "es", it: "it", pt: "pt-BR" };
  const lireMode = () => { try { return localStorage.getItem("mode-traduction") || "api"; } catch { return "api"; } };
  let mode = lireMode();
  let quotaAtteint = false;
  const enCours = new Map();

  const cleCache = (texte, de, vers) => {
    let h = 0;
    for (let i = 0; i < texte.length; i++) h = (h * 31 + texte.charCodeAt(i)) | 0;
    return `trad-${de}-${vers}-${h}`;
  };

  // Traduit un texte ; renvoie null si l'API échoue (l'appelant garde alors son texte de secours).
  async function traduire(texte, de, vers) {
    if (!texte || de === vers || mode !== "api" || quotaAtteint) return null;
    const cle = cleCache(texte, de, vers);
    try { const c = localStorage.getItem(cle); if (c) return c; } catch { /* pas de cache */ }
    if (enCours.has(cle)) return enCours.get(cle);
    const p = (async () => {
      const ctrl = new AbortController();
      const minuteur = setTimeout(() => ctrl.abort(), 8000);
      try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(texte.slice(0, 500))}&langpair=${CODES[de] || de}|${CODES[vers] || vers}`;
        const r = await (await fetch(url, { signal: ctrl.signal })).json();
        if (r.quotaFinished) { quotaAtteint = true; return null; }
        const sortie = r.responseStatus == 200 ? r.responseData?.translatedText : null;
        // MyMemory renvoie parfois un message d'erreur en majuscules à la place du texte
        if (!sortie || /MYMEMORY WARNING|QUERY LENGTH LIMIT|INVALID/i.test(sortie)) return null;
        const propre = new DOMParser().parseFromString(sortie, "text/html").documentElement.textContent;
        try { localStorage.setItem(cle, propre); } catch { /* plein */ }
        return propre;
      } catch { return null; } finally { clearTimeout(minuteur); enCours.delete(cle); }
    })();
    enCours.set(cle, p);
    return p;
  }
  window.traduireApi = traduire;

  function badge(el, viaApi) {
    let b = el.nextElementSibling;
    if (!b || !b.classList.contains("badge-trad")) {
      b = document.createElement("small");
      b.className = "badge-trad";
      el.after(b);
    }
    b.textContent = viaApi ? "⇄ " + window.t("trad_badge") : "✓ " + window.t("trad_secours");
    b.hidden = false;
  }
  function retirerBadge(el) {
    const b = el.nextElementSibling;
    if (b?.classList.contains("badge-trad")) b.hidden = true;
  }

  // Description d'une œuvre : affichage immédiat (traduction vérifiée), puis remplacement par l'API.
  window.traduireOeuvre = async (el, o) => {
    const langue = window.langueCourante();
    el.dataset.oeuvre = o.id;
    if (langue === "fr" || mode !== "api") { retirerBadge(el); return; }
    const res = await traduire(o.texte, "fr", langue);
    if (el.dataset.oeuvre !== o.id || window.langueCourante() !== langue) return; // l'élément a changé entre-temps
    if (res) { el.textContent = res; badge(el, true); } else badge(el, false);
  };

  // Menu Démarrer : choix du mode
  document.addEventListener("DOMContentLoaded", () => {
    const menu = document.querySelector("#menu-demarrer ul");
    if (!menu) return;
    const li = document.createElement("li");
    const b = document.createElement("button");
    b.type = "button";
    b.id = "mode-traduction";
    const libelle = () => { b.textContent = `⇄ ${window.t("trad_mode")} : ${window.t(mode === "api" ? "trad_api" : "trad_dico")}`; };
    b.addEventListener("click", () => {
      mode = mode === "api" ? "dico" : "api";
      try { localStorage.setItem("mode-traduction", mode); } catch { /* indisponible */ }
      libelle();
      window.changerLangue(window.langueCourante()); // re-rendu complet dans le nouveau mode
    });
    li.append(b);
    menu.append(li);
    libelle();
    document.addEventListener("langue", libelle);
  });
})();
