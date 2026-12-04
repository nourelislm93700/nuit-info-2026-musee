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
  // En ligne (Vercel), on passe par le proxy /wb défini dans vercel.json : même origine, donc ni CORS ni blocage
  // par un bloqueur de pub ; en local (Spring), appel direct à la Banque mondiale.
  const API = /\.vercel\.app$/.test(location.hostname) ? "/wb" : "https://api.worldbank.org/v2";
  const langue = () => document.documentElement.lang || "fr";
  const nombre = (n) => Math.floor(n).toLocaleString(langue());

  async function json(url, cle) {
    try {
      const c = JSON.parse(localStorage.getItem(cle) || "null");
      if (c && Date.now() - c.quand < 864e5) return c.donnees;
    } catch { /* recharge */ }
    const ctrl = new AbortController();
    const m = setTimeout(() => ctrl.abort(), 30000); // l'API de la Banque mondiale peut être lente sur les listes de pays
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
  window.donneesPopulation = () => D; // lu par js/verification.js (défi Data Detective)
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
    const g = $("#pop-gadget-vivants");
    if (g) {
      g.textContent = $("#pop-vivants").textContent;
      $("#pop-gadget-nes").textContent = "＋" + $("#pop-nes").textContent;
      $("#pop-gadget-morts").textContent = "†" + $("#pop-morts").textContent;
    }
  }
  function textesFixes() {
    if (!D) return;
    const f = (n) => n.toLocaleString(langue(), { maximumFractionDigits: 1, minimumFractionDigits: 1 });
    $("#pop-rythme").textContent = window.t("pop_rythme").replace("{n}", f(naissancesSec())).replace("{m}", f(decesSec()));
    $("#pop-note").textContent = window.t("pop_note").replace("{a}", D.anneePop).replace("{b}", D.anneeTaux);
  }

  // ---------- Cartes : fond d'écran du bureau + fenêtre ----------
  // Une seule boucle anime les deux. Les flashs sont stockés en coordonnées 0..1 pour servir aux deux cartes.
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cartes = []; // { canvas, ctx, l, h, fond }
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
  const norm = (p) => [(p.lon + 180) / 360, (90 - p.lat) / 180];

  function ajouterCarte(canvas, fond) {
    const c = { canvas, ctx: canvas.getContext("2d"), l: 0, h: 0, fond };
    cartes.push(c);
    return c;
  }
  function dimensionner(c) {
    const r = c.canvas.getBoundingClientRect();
    const dpr = Math.min(fond(c) ? 1 : 2, devicePixelRatio || 1); // le fond d'écran reste en basse résolution (moins de calcul)
    c.l = r.width; c.h = r.height;
    c.canvas.width = Math.max(1, Math.round(c.l * dpr)); c.canvas.height = Math.max(1, Math.round(c.h * dpr));
    c.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  const fond = (c) => c.fond;
  const visible = (c) => c.canvas.offsetParent !== null && c.l > 0;

  // GreenSkill JS01 : un seul objet Intl.DisplayNames par langue (au lieu d'un par nom affiché)
  const noms = new Map();
  const nomPays = (p) => {
    const l = langue();
    try {
      if (!noms.has(l)) noms.set(l, new Intl.DisplayNames([l], { type: "region" }));
      return noms.get(l).of(p.iso2) || p.nom;
    } catch { return p.nom; }
  };
  function annoncer(type, p) {
    flux.unshift({ type, p, quand: new Date() });
    flux.length = Math.min(flux.length, 6);
  }
  function afficherFlux() {
    const ul = $("#pop-flux");
    if (!ul) return;
    ul.replaceChildren(...flux.map((e) => {
      const li = document.createElement("li");
      li.className = e.type;
      li.textContent = `${e.quand.toLocaleTimeString(langue())}  ${e.type === "nais" ? "＋ " + window.t("pop_naissance") : "† " + window.t("pop_deces")} · ${nomPays(e.p)}`;
      return li;
    }));
  }

  function dessiner(c, t) {
    const { ctx, l, h } = c;
    ctx.clearRect(0, 0, l, h);
    const a = c.fond ? 0.55 : 1; // le fond d'écran est plus discret
    ctx.strokeStyle = `rgba(143,214,148,${0.10 * a})`; ctx.lineWidth = 1;
    for (let i = 1; i < 12; i++) { const x = Math.round((i / 12) * l) + .5; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let i = 1; i < 6; i++) { const y = Math.round((i / 6) * h) + .5; ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(l, y); ctx.stroke(); }
    const echelle = c.fond ? 1.6 : 1;
    ctx.fillStyle = `rgba(143,214,148,${0.38 * a})`;
    for (const p of D.pays) {
      const [nx, ny] = norm(p);
      const s = Math.max(2, Math.min(9, Math.sqrt(p.pop / 1e6) * 0.55)) * echelle;
      ctx.fillRect(Math.round(nx * l - s / 2), Math.round(ny * h - s / 2), Math.round(s), Math.round(s));
    }
    for (const f of flashs) {
      const age = (t - f.t) / 1400;
      if (age > 1) continue;
      const x = f.nx * l, y = f.ny * h, r = (3 + age * 16) * echelle;
      ctx.strokeStyle = f.type === "nais" ? `rgba(143,214,148,${(1 - age) * a})` : `rgba(214,51,108,${(1 - age) * a})`;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x - r, y - r, r * 2, r * 2);
      ctx.fillStyle = f.type === "nais" ? `rgba(220,255,225,${(1 - age) * a})` : `rgba(255,170,190,${(1 - age) * a})`;
      ctx.fillRect(x - 2, y - 2, 4, 4);
    }
  }

  let animation = null, dernier = 0, dernierTexte = 0, dernierFond = 0;
  function boucle(t) {
    const dt = Math.min(0.5, (t - (dernier || t)) / 1000);
    dernier = t;
    if (!calme) {
      resteN += naissancesSec() * dt; resteM += decesSec() * dt;
      let nouveau = false;
      for (const [type, cumul, total] of [["nais", cumulN, totalN], ["deces", cumulM, totalM]]) {
        while ((type === "nais" ? resteN : resteM) >= 1) {
          if (type === "nais") resteN--; else resteM--;
          const p = tirer(cumul, total);
          const [nx, ny] = norm(p);
          flashs.push({ nx, ny, t, type });
          if (Math.random() < 0.08) { annoncer(type, p); nouveau = true; }
        }
      }
      while (flashs.length && t - flashs[0].t > 1400) flashs.shift();
      if (flashs.length > 200) flashs.splice(0, flashs.length - 200);
      if (nouveau) afficherFlux();
    }
    for (const c of cartes) {
      if (!visible(c)) continue;
      if (c.fond) { if (t - dernierFond < 50) continue; } // fond d'écran : 20 images/s suffisent
      dessiner(c, t);
    }
    if (t - dernierFond >= 50) dernierFond = t;
    if (t - dernierTexte > (calme ? 1000 : 100)) { compteurs(); dernierTexte = t; }
    animation = requestAnimationFrame(boucle);
  }
  const demarrer = () => { if (!animation && D) { dernier = 0; cartes.forEach(dimensionner); animation = requestAnimationFrame(boucle); } };
  const arreter = () => { cancelAnimationFrame(animation); animation = null; };

  document.addEventListener("DOMContentLoaded", () => {
    const fen = document.getElementById("fen-population");
    const bureau = document.getElementById("bureau");
    if (!fen || !bureau) return;

    // Fond d'écran : la carte vivante derrière les icônes et les fenêtres
    const toile = document.createElement("canvas");
    toile.className = "pop-fond";
    toile.setAttribute("aria-hidden", "true");
    bureau.prepend(toile);
    ajouterCarte(toile, true);
    const carteFenetre = ajouterCarte(document.getElementById("pop-carte"), false);

    // Gadget façon barre latérale Vista : compteur discret, un clic ouvre la fenêtre
    const gadget = document.createElement("button");
    gadget.type = "button";
    gadget.className = "pop-gadget";
    gadget.dataset.ouvrir = "population";
    gadget.innerHTML = '<span class="g-titre"></span><strong id="pop-gadget-vivants">…</strong><span class="g-ligne"><span class="n" id="pop-gadget-nes"></span> <span class="m" id="pop-gadget-morts"></span></span>';
    bureau.append(gadget);
    const libelleGadget = () => { gadget.querySelector(".g-titre").textContent = window.t("pop_vivants"); gadget.setAttribute("aria-label", window.t("pop_titre")); };
    libelleGadget();

    let chargement = null;
    const lancer = async () => {
      if (document.hidden) { arreter(); return; }
      if (!D) {
        chargement ||= chargerDonnees().then((d) => { D = d; preparerTirage(); textesFixes(); compteurs(); document.dispatchEvent(new Event("population-prete")); })
          .catch(() => {
            chargement = null;
            const b = Object.assign(document.createElement("button"), { type: "button", className: "btn", textContent: window.t("don_reessayer") });
            b.addEventListener("click", lancer);
            $("#pop-note").replaceChildren("⚠ " + window.t("don_erreur") + " ", b);
          });
        await chargement;
      }
      demarrer();
    };
    // Quand la fenêtre s'ouvre, sa carte prend la bonne taille
    new MutationObserver(() => { if (!fen.hidden) requestAnimationFrame(() => dimensionner(carteFenetre)); }).observe(fen, { attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", lancer);
    addEventListener("resize", () => cartes.forEach(dimensionner));
    document.addEventListener("langue", () => { textesFixes(); afficherFlux(); libelleGadget(); });
    lancer();
  });
})();