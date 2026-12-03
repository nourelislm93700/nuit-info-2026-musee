// Population mondiale en direct : vivants, naissances et décès du jour, avec une carte dynamique.
// Données réelles : API Banque mondiale (sans clé, CORS ouvert), mises en cache 24 h.
//   SP.POP.TOTL   population totale        SP.DYN.CBRT.IN  natalité (‰ par an)
//   SP.DYN.CDRT.IN mortalité (‰ par an)    /v2/country     coordonnées des capitales
// Les compteurs sont une estimation en temps réel : population de référence (au 1er juillet de son année)
// + (naissances − décès) écoulés depuis, au rythme publié par la Banque mondiale. Même principe que les horloges démographiques.

const TRADUCTIONS_POPULATION = {
  fr: { pop_titre: "Population mondiale, en direct", pop_vivants: "Humains vivants", pop_nes: "Naissances aujourd'hui", pop_morts: "Décès aujourd'hui", pop_croissance: "Croissance aujourd'hui", pop_rythme: "{n} naissances et {m} décès par seconde", pop_naissance: "Naissance", pop_deces: "Décès", pop_note: "Estimation en temps réel à partir de la population et des taux de natalité et de mortalité publiés par la Banque mondiale (population {a}, taux {b}). Les points de la carte tirent les événements au hasard, pondérés par les naissances et décès réels de chaque pays.", pop_charge: "Recensement en cours…" },
  en: { pop_titre: "World population, live", pop_vivants: "Humans alive", pop_nes: "Births today", pop_morts: "Deaths today", pop_croissance: "Growth today", pop_rythme: "{n} births and {m} deaths per second", pop_naissance: "Birth", pop_deces: "Death", pop_note: "Real-time estimate based on the population and the birth and death rates published by the World Bank (population {a}, rates {b}). Map points draw events at random, weighted by each country's real births and deaths.", pop_charge: "Census in progress…" },
  ar: { pop_titre: "سكان العالم، مباشرة", pop_vivants: "البشر الأحياء", pop_nes: "المواليد اليوم", pop_morts: "الوفيات اليوم", pop_croissance: "النمو اليوم", pop_rythme: "{n} مولود و{m} وفاة في الثانية", pop_naissance: "ولادة", pop_deces: "وفاة", pop_note: "تقدير لحظي يستند إلى عدد السكان ومعدلات المواليد والوفيات التي ينشرها البنك الدولي (السكان {a}، المعدلات {b}). تظهر نقاط الخريطة أحداثًا عشوائية موزونة بالمواليد والوفيات الحقيقية لكل بلد.", pop_charge: "جارٍ الإحصاء…" },
  zh: { pop_titre: "世界人口，实时", pop_vivants: "在世人口", pop_nes: "今日出生", pop_morts: "今日死亡", pop_croissance: "今日增长", pop_rythme: "每秒 {n} 人出生，{m} 人死亡", pop_naissance: "出生", pop_deces: "死亡", pop_note: "根据世界银行公布的人口及出生率、死亡率实时估算（人口 {a} 年，比率 {b} 年）。地图上的点按各国真实出生和死亡人数加权随机生成。", pop_charge: "正在统计…" },
  es: { pop_titre: "Población mundial, en directo", pop_vivants: "Humanos vivos", pop_nes: "Nacimientos hoy", pop_morts: "Muertes hoy", pop_croissance: "Crecimiento hoy", pop_rythme: "{n} nacimientos y {m} muertes por segundo", pop_naissance: "Nacimiento", pop_deces: "Muerte", pop_note: "Estimación en tiempo real a partir de la población y las tasas de natalidad y mortalidad publicadas por el Banco Mundial (población {a}, tasas {b}). Los puntos del mapa sortean los eventos, ponderados por los nacimientos y muertes reales de cada país.", pop_charge: "Censo en curso…" },
  it: { pop_titre: "Popolazione mondiale, in diretta", pop_vivants: "Esseri umani in vita", pop_nes: "Nascite oggi", pop_morts: "Decessi oggi", pop_croissance: "Crescita oggi", pop_rythme: "{n} nascite e {m} decessi al secondo", pop_naissance: "Nascita", pop_deces: "Decesso", pop_note: "Stima in tempo reale basata sulla popolazione e sui tassi di natalità e mortalità pubblicati dalla Banca Mondiale (popolazione {a}, tassi {b}). I punti della mappa estraggono gli eventi a caso, pesati sulle nascite e i decessi reali di ogni paese.", pop_charge: "Censimento in corso…" },
  pt: { pop_titre: "População mundial, ao vivo", pop_vivants: "Seres humanos vivos", pop_nes: "Nascimentos hoje", pop_morts: "Mortes hoje", pop_croissance: "Crescimento hoje", pop_rythme: "{n} nascimentos e {m} mortes por segundo", pop_naissance: "Nascimento", pop_deces: "Morte", pop_note: "Estimativa em tempo real a partir da população e das taxas de natalidade e mortalidade publicadas pelo Banco Mundial (população {a}, taxas {b}). Os pontos do mapa sorteiam os eventos, ponderados pelos nascimentos e mortes reais de cada país.", pop_charge: "Recenseamento em andamento…" },
};
for (const [langue, textes] of Object.entries(TRADUCTIONS_POPULATION)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const $ = (s) => document.querySelector(s);
  const AN = 365.25 * 86400; // secondes par an
  const API = "https://api.worldbank.org/v2";
  const langue = () => document.documentElement.lang || "fr";
  const nombre = (n) => Math.floor(n).toLocaleString(langue());

  async function json(url, cle) {
    try {
      const c = JSON.parse(localStorage.getItem(cle) || "null");
      if (c && Date.now() - c.quand < 864e5) return c.donnees;
    } catch { /* recharge */ }
    const ctrl = new AbortController();
    const m = setTimeout(() => ctrl.abort(), 10000);
    try {
      const r = await fetch(url, { signal: ctrl.signal });
      if (!r.ok) throw new Error("HTTP " + r.status);
      const d = await r.json();
      try { localStorage.setItem(cle, JSON.stringify({ quand: Date.now(), donnees: d })); } catch { /* plein */ }
      return d;
    } finally { clearTimeout(m); }
  }

  // ---------- Chargement des données ----------
  async function chargerDonnees() {
    const [monde, pays, pop, nat, mort] = await Promise.all([
      json(`${API}/country/WLD/indicator/SP.POP.TOTL;SP.DYN.CBRT.IN;SP.DYN.CDRT.IN?format=json&mrnev=1&source=2`, "cache-pop-monde"),
      json(`${API}/country?format=json&per_page=400`, "cache-pop-pays"),
      json(`${API}/country/all/indicator/SP.POP.TOTL?format=json&mrnev=1&per_page=400`, "cache-pop-pop"),
      json(`${API}/country/all/indicator/SP.DYN.CBRT.IN?format=json&mrnev=1&per_page=400`, "cache-pop-nat"),
      json(`${API}/country/all/indicator/SP.DYN.CDRT.IN?format=json&mrnev=1&per_page=400`, "cache-pop-mort"),
    ]);
    const val = (id) => monde[1].find((x) => x.indicator.id === id);
    const P = val("SP.POP.TOTL"), N = val("SP.DYN.CBRT.IN"), M = val("SP.DYN.CDRT.IN");
    const parIso = (d) => Object.fromEntries((d[1] || []).filter((x) => x.value != null).map((x) => [x.countryiso3code, x.value]));
    const pp = parIso(pop), nn = parIso(nat), mm = parIso(mort);
    const liste = (pays[1] || [])
      .filter((c) => c.region.id !== "NA" && c.latitude && c.longitude && pp[c.id])
      .map((c) => ({ iso2: c.iso2Code, nom: c.name, lat: +c.latitude, lon: +c.longitude, pop: pp[c.id], nais: pp[c.id] * (nn[c.id] ?? N.value) / 1000, deces: pp[c.id] * (mm[c.id] ?? M.value) / 1000 }));
    return {
      pop: P.value, anneePop: +P.date, natalite: N.value, mortalite: M.value, anneeTaux: +N.date, pays: liste,
    };
  }

  // ---------- Compteurs ----------
  let D = null;
  const naissancesSec = () => (D.pop * D.natalite) / 1000 / AN;
  const decesSec = () => (D.pop * D.mortalite) / 1000 / AN;
  function compteurs() {
    const maintenant = Date.now();
    const reference = Date.UTC(D.anneePop, 6, 1); // les populations Banque mondiale sont des moyennes au 1er juillet
    const minuit = new Date(); minuit.setHours(0, 0, 0, 0);
    const ecoule = (maintenant - reference) / 1000;
    const aujourdhui = (maintenant - minuit) / 1000;
    $("#pop-vivants").textContent = nombre(D.pop + ecoule * (naissancesSec() - decesSec()));
    $("#pop-nes").textContent = nombre(aujourdhui * naissancesSec());
    $("#pop-morts").textContent = nombre(aujourdhui * decesSec());
    $("#pop-croissance").textContent = "+" + nombre(aujourdhui * (naissancesSec() - decesSec()));
  }
  function textesFixes() {
    if (!D) return;
    const f = (n) => n.toLocaleString(langue(), { maximumFractionDigits: 1, minimumFractionDigits: 1 });
    $("#pop-rythme").textContent = window.t("pop_rythme").replace("{n}", f(naissancesSec())).replace("{m}", f(decesSec()));
    $("#pop-note").textContent = window.t("pop_note").replace("{a}", D.anneePop).replace("{b}", D.anneeTaux);
  }

  // ---------- Carte ----------
  let canvas, ctx, largeur = 0, hauteur = 0;
  let cumulN = [], cumulM = [], totalN = 0, totalM = 0;
  const flashs = [];
  let resteN = 0, resteM = 0;
  const flux = [];

  function preparerTirage() {
    let a = 0, b = 0;
    cumulN = D.pays.map((p) => (a += p.nais)); totalN = a;
    cumulM = D.pays.map((p) => (b += p.deces)); totalM = b;
  }
  function tirer(cumul, total) {
    const x = Math.random() * total;
    let lo = 0, hi = cumul.length - 1;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (cumul[mid] < x) lo = mid + 1; else hi = mid; }
    return D.pays[lo];
  }
  const proj = (p) => [((p.lon + 180) / 360) * largeur, ((90 - p.lat) / 180) * hauteur];

  function dimensionner() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    largeur = r.width; hauteur = r.height;
    canvas.width = Math.round(largeur * dpr); canvas.height = Math.round(hauteur * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const nomPays = (p) => {
    try { return new Intl.DisplayNames([langue()], { type: "region" }).of(p.iso2) || p.nom; } catch { return p.nom; }
  };
  function annoncer(type, p) {
    flux.unshift({ type, p, quand: new Date() });
    flux.length = Math.min(flux.length, 6);
  }
  function afficherFlux() {
    const ul = $("#pop-flux");
    ul.replaceChildren(...flux.map((e) => {
      const li = document.createElement("li");
      li.className = e.type;
      li.textContent = `${e.quand.toLocaleTimeString(langue())}  ${e.type === "nais" ? "＋ " + window.t("pop_naissance") : "† " + window.t("pop_deces")} · ${nomPays(e.p)}`;
      return li;
    }));
  }

  function dessiner(t) {
    ctx.clearRect(0, 0, largeur, hauteur);
    // quadrillage
    ctx.strokeStyle = "rgba(143,214,148,.10)"; ctx.lineWidth = 1;
    for (let i = 1; i < 12; i++) { const x = Math.round((i / 12) * largeur) + .5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, hauteur); ctx.stroke(); }
    for (let i = 1; i < 6; i++) { const y = Math.round((i / 6) * hauteur) + .5; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(largeur, y); ctx.stroke(); }
    // pays : un carré par capitale, taille selon la population
    for (const p of D.pays) {
      const [x, y] = proj(p);
      const s = Math.max(2, Math.min(9, Math.sqrt(p.pop / 1e6) * 0.55));
      ctx.fillStyle = "rgba(143,214,148,.38)";
      ctx.fillRect(Math.round(x - s / 2), Math.round(y - s / 2), Math.round(s), Math.round(s));
    }
    // flashs
    for (let i = flashs.length - 1; i >= 0; i--) {
      const f = flashs[i], age = (t - f.t) / 1400;
      if (age > 1) { flashs.splice(i, 1); continue; }
      const r = 3 + age * 16;
      ctx.strokeStyle = f.type === "nais" ? `rgba(143,214,148,${1 - age})` : `rgba(214,51,108,${1 - age})`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(f.x - r, f.y - r, r * 2, r * 2);
      ctx.fillStyle = f.type === "nais" ? `rgba(220,255,225,${1 - age})` : `rgba(255,170,190,${1 - age})`;
      ctx.fillRect(f.x - 2, f.y - 2, 4, 4);
    }
  }

  let animation = null, dernier = 0, dernierTexte = 0;
  function boucle(t) {
    const dt = Math.min(0.5, (t - (dernier || t)) / 1000);
    dernier = t;
    resteN += naissancesSec() * dt; resteM += decesSec() * dt;
    let nouveau = false;
    while (resteN >= 1) { resteN--; const p = tirer(cumulN, totalN); const [x, y] = proj(p); flashs.push({ x, y, t, type: "nais" }); if (Math.random() < 0.08) { annoncer("nais", p); nouveau = true; } }
    while (resteM >= 1) { resteM--; const p = tirer(cumulM, totalM); const [x, y] = proj(p); flashs.push({ x, y, t, type: "deces" }); if (Math.random() < 0.08) { annoncer("deces", p); nouveau = true; } }
    if (flashs.length > 200) flashs.splice(0, flashs.length - 200);
    dessiner(t);
    if (t - dernierTexte > 100) { compteurs(); dernierTexte = t; }
    if (nouveau) afficherFlux();
    animation = requestAnimationFrame(boucle);
  }
  const demarrer = () => { if (!animation && D) { dernier = 0; dimensionner(); animation = requestAnimationFrame(boucle); } };
  const arreter = () => { cancelAnimationFrame(animation); animation = null; };

  document.addEventListener("DOMContentLoaded", () => {
    const fen = document.getElementById("fen-population");
    if (!fen) return;
    canvas = document.getElementById("pop-carte");
    ctx = canvas.getContext("2d");
    let chargement = null;
    const suivre = async () => {
      if (fen.hidden || document.hidden) { arreter(); return; }
      if (!D) {
        chargement ||= chargerDonnees().then((d) => { D = d; preparerTirage(); textesFixes(); compteurs(); })
          .catch(() => {
            chargement = null;
            const b = Object.assign(document.createElement("button"), { type: "button", className: "btn", textContent: window.t("don_reessayer") });
            b.addEventListener("click", suivre);
            $("#pop-note").replaceChildren("⚠ " + window.t("don_erreur") + " ", b);
            window.glitchEcran?.("tranches");
          });
        await chargement;
      }
      if (!fen.hidden) demarrer();
    };
    new MutationObserver(suivre).observe(fen, { attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", suivre);
    addEventListener("resize", () => { if (animation) dimensionner(); });
    document.addEventListener("langue", () => { textesFixes(); afficherFlux(); });
    suivre();
  });
})();
