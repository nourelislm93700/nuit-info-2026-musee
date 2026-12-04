// Données réelles : de vraies API publiques, sans clé, appelées depuis le navigateur.
//  - ISS en direct ............ api.wheretheiss.at (rafraîchie toutes les 10 s, seulement si la fenêtre est ouverte)
//  - Internautes dans le monde  api.worldbank.org, indicateur IT.NET.USER.ZS (mis en cache 24 h)
//  - « Ce jour-là » ............ Wikipédia, flux onthisday dans la langue choisie (cache 6 h)
//  - « Source réelle » d'une œuvre : résumé Wikipédia dans la langue choisie (cache mémoire)
// Chaque bloc affiche sa source et l'heure de récupération (provenance des données).

const TRADUCTIONS_DONNEES = {
  fr: { os_donnees: "Capteurs_reels.exe", don_titre: "Données réelles, en direct", don_desc: "Ces informations viennent en direct de sources publiques reconnues. Chaque bloc indique sa source et l'heure de récupération.", don_iss: "Station spatiale internationale, en direct", don_lat: "Latitude", don_lon: "Longitude", don_alt: "Altitude", don_vit: "Vitesse", don_internet: "Part de l'humanité connectée à Internet", don_jour: "Ce jour-là", don_source: "Source", don_maj: "récupéré à", don_charge: "Connexion au satellite…", don_erreur: "Signal perdu.", don_reessayer: "Réessayer", src_btn: "📡 Source réelle", src_ouvrir: "Lire l'article", src_masquer: "Masquer" },
  en: { os_donnees: "Real_sensors.exe", don_titre: "Real data, live", don_desc: "This information comes live from trusted public sources. Each block shows its source and when it was fetched.", don_iss: "International Space Station, live", don_lat: "Latitude", don_lon: "Longitude", don_alt: "Altitude", don_vit: "Speed", don_internet: "Share of humanity using the Internet", don_jour: "On this day", don_source: "Source", don_maj: "fetched at", don_charge: "Connecting to satellite…", don_erreur: "Signal lost.", don_reessayer: "Retry", src_btn: "📡 Real source", src_ouvrir: "Read the article", src_masquer: "Hide" },
  ar: { os_donnees: "مستشعرات_حقيقية.exe", don_titre: "بيانات حقيقية مباشرة", don_desc: "تأتي هذه المعلومات مباشرة من مصادر عامة موثوقة. يذكر كل قسم مصدره ووقت جلبه.", don_iss: "محطة الفضاء الدولية، مباشرة", don_lat: "خط العرض", don_lon: "خط الطول", don_alt: "الارتفاع", don_vit: "السرعة", don_internet: "نسبة البشر المتصلين بالإنترنت", don_jour: "في مثل هذا اليوم", don_source: "المصدر", don_maj: "جُلب في", don_charge: "جارٍ الاتصال بالقمر الصناعي…", don_erreur: "انقطعت الإشارة.", don_reessayer: "إعادة المحاولة", src_btn: "📡 المصدر الحقيقي", src_ouvrir: "اقرأ المقال", src_masquer: "إخفاء" },
  zh: { os_donnees: "真实传感器.exe", don_titre: "真实数据，实时更新", don_desc: "这些信息实时来自可信的公共来源。每个模块都标明来源和获取时间。", don_iss: "国际空间站，实时位置", don_lat: "纬度", don_lon: "经度", don_alt: "高度", don_vit: "速度", don_internet: "使用互联网的人口比例", don_jour: "历史上的今天", don_source: "来源", don_maj: "获取于", don_charge: "正在连接卫星…", don_erreur: "信号丢失。", don_reessayer: "重试", src_btn: "📡 真实来源", src_ouvrir: "阅读条目", src_masquer: "隐藏" },
  es: { os_donnees: "Sensores_reales.exe", don_titre: "Datos reales, en directo", don_desc: "Esta información llega en directo de fuentes públicas reconocidas. Cada bloque indica su fuente y la hora de obtención.", don_iss: "Estación Espacial Internacional, en directo", don_lat: "Latitud", don_lon: "Longitud", don_alt: "Altitud", don_vit: "Velocidad", don_internet: "Parte de la humanidad conectada a Internet", don_jour: "Tal día como hoy", don_source: "Fuente", don_maj: "obtenido a las", don_charge: "Conectando con el satélite…", don_erreur: "Señal perdida.", don_reessayer: "Reintentar", src_btn: "📡 Fuente real", src_ouvrir: "Leer el artículo", src_masquer: "Ocultar" },
  it: { os_donnees: "Sensori_reali.exe", don_titre: "Dati reali, in diretta", don_desc: "Queste informazioni arrivano in diretta da fonti pubbliche riconosciute. Ogni blocco indica la fonte e l'ora di recupero.", don_iss: "Stazione Spaziale Internazionale, in diretta", don_lat: "Latitudine", don_lon: "Longitudine", don_alt: "Altitudine", don_vit: "Velocità", don_internet: "Quota dell'umanità connessa a Internet", don_jour: "Accadde oggi", don_source: "Fonte", don_maj: "recuperato alle", don_charge: "Connessione al satellite…", don_erreur: "Segnale perso.", don_reessayer: "Riprova", src_btn: "📡 Fonte reale", src_ouvrir: "Leggi la voce", src_masquer: "Nascondi" },
  pt: { os_donnees: "Sensores_reais.exe", don_titre: "Dados reais, ao vivo", don_desc: "Estas informações chegam ao vivo de fontes públicas reconhecidas. Cada bloco indica a fonte e a hora em que foi obtido.", don_iss: "Estação Espacial Internacional, ao vivo", don_lat: "Latitude", don_lon: "Longitude", don_alt: "Altitude", don_vit: "Velocidade", don_internet: "Parcela da humanidade conectada à Internet", don_jour: "Neste dia", don_source: "Fonte", don_maj: "obtido às", don_charge: "Conectando ao satélite…", don_erreur: "Sinal perdido.", don_reessayer: "Tentar de novo", src_btn: "📡 Fonte real", src_ouvrir: "Ler o artigo", src_masquer: "Ocultar" },
};
for (const [langue, textes] of Object.entries(TRADUCTIONS_DONNEES)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const tr = (k) => (typeof t === "function" ? t(k) : k);
  const langue = () => document.documentElement.lang || "fr";
  const heure = (d = new Date()) => d.toLocaleTimeString(langue(), { hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const nombre = (n, dec = 0) => n.toLocaleString(langue(), { maximumFractionDigits: dec, minimumFractionDigits: dec });

  // Titres des articles Wikipédia (anglais) des œuvres réelles ; la version dans la langue choisie est trouvée par l'API.
  const ARTICLES = {
    smartphone: "Smartphone", higgs: "Higgs boson", crispr: "CRISPR gene editing",
    fusee: "Reusable launch vehicle", "accord-paris": "Paris Agreement", "trou-noir": "Event Horizon Telescope",
    arnm: "MRNA vaccine", alphafold: "AlphaFold", webb: "James Webb Space Telescope", "fusion-nif": "National Ignition Facility",
  };
  window.ARTICLES_REELS = ARTICLES;

  // fetch avec délai maximum + cache localStorage (moins de requêtes = moins d'énergie)
  async function charger(url, { cle, duree } = {}) {
    if (cle) {
      try {
        const c = JSON.parse(localStorage.getItem(cle) || "null");
        if (c && Date.now() - c.quand < duree) return { donnees: c.donnees, quand: new Date(c.quand) };
      } catch { /* cache illisible : on recharge */ }
    }
    const ctrl = new AbortController();
    const minuteur = setTimeout(() => ctrl.abort(), 8000);
    try {
      const rep = await fetch(url, { signal: ctrl.signal });
      if (!rep.ok) throw new Error("HTTP " + rep.status);
      const donnees = await rep.json();
      if (cle) { try { localStorage.setItem(cle, JSON.stringify({ quand: Date.now(), donnees })); } catch { /* plein */ } }
      return { donnees, quand: new Date() };
    } finally { clearTimeout(minuteur); }
  }

  function provenance(el, source, url, quand) {
    el.replaceChildren(`${tr("don_source")} : `, Object.assign(document.createElement("a"), { href: url, target: "_blank", rel: "noopener", textContent: source }), ` · ${tr("don_maj")} ${heure(quand)}`);
  }
  function panne(el, relancer) {
    const b = Object.assign(document.createElement("button"), { type: "button", className: "btn", textContent: tr("don_reessayer") });
    b.addEventListener("click", relancer);
    el.replaceChildren(Object.assign(document.createElement("span"), { className: "don-erreur", textContent: "⚠ " + tr("don_erreur") + " " }), b);
    window.glitchEcran?.("tranches");
  }

  /* ---------- ISS ---------- */
  let minuteurIss = null;
  async function iss() {
    const url = "https://api.wheretheiss.at/v1/satellites/25544";
    try {
      const { donnees: d, quand } = await charger(url);
      $("#iss-lat").textContent = `${nombre(Math.abs(d.latitude), 2)}° ${d.latitude >= 0 ? "N" : "S"}`;
      $("#iss-lon").textContent = `${nombre(Math.abs(d.longitude), 2)}° ${d.longitude >= 0 ? "E" : "W"}`;
      $("#iss-alt").textContent = `${nombre(d.altitude)} km`;
      $("#iss-vit").textContent = `${nombre(d.velocity)} km/h`;
      const point = $("#iss-point");
      point.style.left = `${((d.longitude + 180) / 360) * 100}%`;
      point.style.top = `${((90 - d.latitude) / 180) * 100}%`;
      point.hidden = false;
      provenance($("#iss-prov"), "wheretheiss.at", "https://wheretheiss.at/", quand);
    } catch { panne($("#iss-prov"), iss); }
  }
  function demarrerIss() { if (!minuteurIss) { iss(); minuteurIss = setInterval(() => { if (!document.hidden) iss(); }, 10000); } }
  function arreterIss() { clearInterval(minuteurIss); minuteurIss = null; }

  /* ---------- Banque mondiale : % d'internautes ---------- */
  async function internet() {
    const api = `${(/\.vercel\.app$/.test(location.hostname) ? "/wb" : "https://api.worldbank.org/v2")}/country/WLD/indicator/IT.NET.USER.ZS?format=json&date=2006:2030&per_page=40`; // proxy /wb sur Vercel
    const liste = $("#internet-liste");
    try {
      const { donnees, quand } = await charger(api, { cle: "cache-bm-internet", duree: 864e5 });
      const points = (donnees[1] || []).filter((p) => p.value != null).map((p) => ({ annee: +p.date, valeur: p.value })).sort((a, b) => a.annee - b.annee);
      if (!points.length) throw new Error("vide");
      liste.replaceChildren(...points.map((p) => {
        const li = document.createElement("li");
        const plein = Math.round(p.valeur / 4); // 25 cases = 100 %
        li.innerHTML = `<span class="an"></span><span class="barre-ascii"></span><span class="val"></span>`;
        li.children[0].textContent = p.annee;
        li.children[1].textContent = "█".repeat(plein) + "░".repeat(25 - plein);
        li.children[2].textContent = `${nombre(p.valeur, 1)} %`;
        return li;
      }));
      provenance($("#internet-prov"), "Banque mondiale / UIT (IT.NET.USER.ZS)", "https://data.worldbank.org/indicator/IT.NET.USER.ZS", quand);
    } catch { liste.replaceChildren(); panne($("#internet-prov"), internet); }
  }

  /* ---------- Wikipédia : « Ce jour-là » ---------- */
  async function ceJourLa() {
    const d = new Date();
    const mm = String(d.getMonth() + 1).padStart(2, "0"), jj = String(d.getDate()).padStart(2, "0");
    const liste = $("#jour-liste");
    $("#jour-date").textContent = d.toLocaleDateString(langue(), { day: "numeric", month: "long" });
    const essayer = async (l) => {
      const url = `https://${l}.wikipedia.org/api/rest_v1/feed/onthisday/selected/${mm}/${jj}`;
      const r = await charger(url, { cle: `cache-jour-${l}-${mm}${jj}`, duree: 216e5 });
      if (!r.donnees.selected?.length) throw new Error("vide");
      return { ...r, l, url };
    };
    try {
      let r;
      try { r = await essayer(langue()); } catch { r = await essayer("en"); }
      // Les événements de la période du musée (2006 et après) d'abord, puis les plus récents
      const evts = r.donnees.selected.slice().sort((a, b) => (b.year >= 2006) - (a.year >= 2006) || b.year - a.year).slice(0, 5);
      liste.replaceChildren(...evts.map((e) => {
        const li = document.createElement("li");
        const page = e.pages?.[0];
        li.append(Object.assign(document.createElement("strong"), { textContent: e.year + " " }));
        const texte = page?.content_urls?.desktop?.page
          ? Object.assign(document.createElement("a"), { href: page.content_urls.desktop.page, target: "_blank", rel: "noopener", textContent: e.text })
          : Object.assign(document.createElement("span"), { textContent: e.text });
        li.append(texte);
        // Flux indisponible dans la langue choisie : on traduit l'anglais par API
        if (r.l !== langue()) window.traduireApi?.(e.text, r.l, langue()).then((tr) => { if (tr) texte.textContent = tr + " ⇄"; });
        return li;
      }));
      provenance($("#jour-prov"), `${r.l}.wikipedia.org`, `https://${r.l}.wikipedia.org/`, r.quand);
    } catch { liste.replaceChildren(); panne($("#jour-prov"), ceJourLa); }
  }

  /* ---------- « Source réelle » sur les cartels ---------- */
  const resumes = new Map();
  async function resume(id) {
    const titreEn = ARTICLES[id];
    const l = langue();
    const cle = `${id}-${l}`;
    if (resumes.has(cle)) return resumes.get(cle);
    let site = "en", titre = titreEn;
    if (l !== "en") {
      try {
        const { donnees } = await charger(`https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&prop=langlinks&lllang=${l}&titles=${encodeURIComponent(titreEn)}`);
        const page = Object.values(donnees.query.pages)[0];
        const lien = page.langlinks?.[0]?.["*"];
        if (lien) { site = l; titre = lien; }
      } catch { /* on garde l'article anglais */ }
    }
    const { donnees, quand } = await charger(`https://${site}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(titre.replace(/ /g, "_"))}`);
    const r = { texte: donnees.extract, url: donnees.content_urls?.desktop?.page, site, quand };
    resumes.set(cle, r);
    return r;
  }

  document.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-source]");
    if (!b) return;
    const cartel = b.closest(".cartel-corps") || b.parentElement;
    let boite = cartel.querySelector(".source-reelle");
    if (boite) { boite.remove(); b.setAttribute("aria-expanded", "false"); return; }
    boite = document.createElement("div");
    boite.className = "source-reelle";
    boite.setAttribute("role", "status");
    boite.textContent = tr("don_charge");
    b.after(boite);
    b.setAttribute("aria-expanded", "true");
    try {
      const r = await resume(b.dataset.source);
      const p = document.createElement("p");
      p.textContent = r.texte.length > 420 ? r.texte.slice(0, 420).replace(/\s\S*$/, "") + "…" : r.texte;
      // Pas d'article dans la langue choisie : traduction de l'anglais par API
      if (r.site !== langue()) window.traduireApi?.(p.textContent, r.site, langue()).then((tr) => { if (tr) p.textContent = tr + " ⇄"; });
      const prov = document.createElement("small");
      provenance(prov, `${r.site}.wikipedia.org`, r.url, r.quand);
      boite.replaceChildren(p, prov);
    } catch { panne(boite, () => { boite.remove(); b.click(); }); }
  });

  /* ---------- Fenêtre ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    const fen = document.getElementById("fen-donnees");
    if (!fen) return;
    let charge = false;
    const suivre = () => {
      if (fen.hidden) { arreterIss(); return; }
      demarrerIss();
      if (!charge) { charge = true; internet(); ceJourLa(); }
    };
    new MutationObserver(suivre).observe(fen, { attributes: true, attributeFilter: ["hidden"] });
    suivre();
    document.addEventListener("langue", () => {
      resumes.clear();
      document.querySelectorAll(".source-reelle").forEach((x) => x.remove());
      if (charge) { internet(); ceJourLa(); if (!fen.hidden) iss(); }
    });
  });
})();