// Portail_temporel.exe : un globe 3D pour voyager de 2006 à 2046.
//  • Globe : globe.gl (Three.js), chargé seulement à la première ouverture de la fenêtre (rien n'est téléchargé avant).
//  • Vue 2D : la même carte « à plat » (projection équirectangulaire), sans WebGL.
//  • Frise 2006 → 2046 avec bascule visuelle à 2026 (« portail ») ; sauts rapides ; lecture automatique.
//  • En traversant une année charnière, l'alerte de la chronologie se déclenche (js/chronologie.js).
//  • Calques : événements (chronologie + œuvres du musée), séismes USGS et ISS en temps réel (en 2026), démographie (Banque mondiale).
//  • Clic sur le globe : climat du lieu (Open-Meteo : 2006 mesuré, aujourd'hui, 2046 modèle climatique) + pays (BigDataCloud, Banque mondiale).
//  • 2026–2046 : jalons prospectifs SIMULÉS, chacun documenté par sa base (voir PROSPECTIVE ci-dessous).

const TRADUCTIONS_PORTAIL = {
  fr: { f_portail: "Portail_temporel.exe", po_titre: "Portail temporel 2006 → 2046", po_archives: "Archives & réel", po_prospective: "Prospective & simulations", po_lecture: "▶ Lecture", po_pause: "⏸ Pause", po_vue3d: "Globe 3D", po_vue2d: "Carte 2D", po_calques: "Calques", po_evenements: "Événements", po_seismes: "Séismes (temps réel)", po_iss: "ISS (temps réel)", po_demo: "Démographie", po_present: "2026 · Présent : données en temps réel", po_cliquer: "Cliquez sur un marqueur, ou n'importe où sur le globe pour le climat du lieu.", po_climat: "Climat ici", po_t2006: "2006 (mesuré)", po_tauj: "Aujourd'hui", po_t2046: "2046 (modèle)", po_modele: "Moyenne annuelle ; 2046 : modèle climatique EC-Earth3P-HR (Open-Meteo), scénario du modèle, pas une prévision.", po_pop: "Population", po_tendance: "tendance linéaire 2046 (simple extrapolation)", po_simule: "Jalon simulé", po_base: "Base", po_voir: "Ouvrir dans la visite", po_alerte: "Voir l'alerte", po_chargement: "Chargement du globe…", po_webgl: "WebGL indisponible : la carte 2D reste utilisable.", po_magnitude: "Magnitude", po_aucun: "Aucun événement cette année.", po_imaginee: "Œuvre imaginée" },
  en: { f_portail: "Time_portal.exe", po_titre: "Time portal 2006 → 2046", po_archives: "Archives & real", po_prospective: "Foresight & simulations", po_lecture: "▶ Play", po_pause: "⏸ Pause", po_vue3d: "3D globe", po_vue2d: "2D map", po_calques: "Layers", po_evenements: "Events", po_seismes: "Earthquakes (live)", po_iss: "ISS (live)", po_demo: "Demography", po_present: "2026 · Present: live data", po_cliquer: "Click a marker, or anywhere on the globe for the local climate.", po_climat: "Climate here", po_t2006: "2006 (measured)", po_tauj: "Today", po_t2046: "2046 (model)", po_modele: "Annual mean; 2046: EC-Earth3P-HR climate model (Open-Meteo), a model scenario, not a forecast.", po_pop: "Population", po_tendance: "2046 linear trend (simple extrapolation)", po_simule: "Simulated milestone", po_base: "Basis", po_voir: "Open in the tour", po_alerte: "See the alert", po_chargement: "Loading the globe…", po_webgl: "WebGL unavailable: the 2D map still works.", po_magnitude: "Magnitude", po_aucun: "No event this year.", po_imaginee: "Imagined piece" },
  ar: { f_portail: "بوابة_الزمن.exe", po_titre: "بوابة الزمن 2006 ← 2046", po_archives: "أرشيف وواقع", po_prospective: "استشراف ومحاكاة", po_lecture: "▶ تشغيل", po_pause: "⏸ إيقاف مؤقت", po_vue3d: "كرة ثلاثية الأبعاد", po_vue2d: "خريطة مسطحة", po_calques: "الطبقات", po_evenements: "الأحداث", po_seismes: "الزلازل (مباشر)", po_iss: "محطة الفضاء (مباشر)", po_demo: "الديموغرافيا", po_present: "2026 · الحاضر: بيانات مباشرة", po_cliquer: "انقر على علامة، أو في أي مكان على الكرة لمعرفة مناخ المكان.", po_climat: "المناخ هنا", po_t2006: "2006 (مقاس)", po_tauj: "اليوم", po_t2046: "2046 (نموذج)", po_modele: "متوسط سنوي؛ 2046: نموذج المناخ EC-Earth3P-HR (Open-Meteo)، سيناريو نموذجي وليس تنبؤًا.", po_pop: "السكان", po_tendance: "اتجاه خطي حتى 2046 (استقراء بسيط)", po_simule: "محطة محاكاة", po_base: "الأساس", po_voir: "فتح في الجولة", po_alerte: "عرض التنبيه", po_chargement: "جارٍ تحميل الكرة…", po_webgl: "WebGL غير متاح: الخريطة المسطحة تعمل.", po_magnitude: "القوة", po_aucun: "لا أحداث هذا العام.", po_imaginee: "قطعة متخيَّلة" },
  zh: { f_portail: "时间之门.exe", po_titre: "时间之门 2006 → 2046", po_archives: "档案与现实", po_prospective: "展望与模拟", po_lecture: "▶ 播放", po_pause: "⏸ 暂停", po_vue3d: "3D 地球", po_vue2d: "2D 地图", po_calques: "图层", po_evenements: "事件", po_seismes: "地震（实时）", po_iss: "国际空间站（实时）", po_demo: "人口", po_present: "2026 · 现在：实时数据", po_cliquer: "点击标记，或点击地球任意位置查看当地气候。", po_climat: "此地气候", po_t2006: "2006（实测）", po_tauj: "今天", po_t2046: "2046（模型）", po_modele: "年平均值；2046：EC-Earth3P-HR 气候模型（Open-Meteo），为模型情景，并非预报。", po_pop: "人口", po_tendance: "2046 线性趋势（简单外推）", po_simule: "模拟里程碑", po_base: "依据", po_voir: "在导览中打开", po_alerte: "查看警报", po_chargement: "正在加载地球…", po_webgl: "WebGL 不可用：2D 地图仍可使用。", po_magnitude: "震级", po_aucun: "今年没有事件。", po_imaginee: "想象的展品" },
  es: { f_portail: "Portal_temporal.exe", po_titre: "Portal temporal 2006 → 2046", po_archives: "Archivos y realidad", po_prospective: "Prospectiva y simulaciones", po_lecture: "▶ Reproducir", po_pause: "⏸ Pausa", po_vue3d: "Globo 3D", po_vue2d: "Mapa 2D", po_calques: "Capas", po_evenements: "Acontecimientos", po_seismes: "Terremotos (en directo)", po_iss: "EEI (en directo)", po_demo: "Demografía", po_present: "2026 · Presente: datos en tiempo real", po_cliquer: "Haz clic en un marcador, o en cualquier punto del globo para ver su clima.", po_climat: "Clima aquí", po_t2006: "2006 (medido)", po_tauj: "Hoy", po_t2046: "2046 (modelo)", po_modele: "Media anual; 2046: modelo climático EC-Earth3P-HR (Open-Meteo), un escenario del modelo, no una previsión.", po_pop: "Población", po_tendance: "tendencia lineal 2046 (extrapolación simple)", po_simule: "Hito simulado", po_base: "Base", po_voir: "Abrir en la visita", po_alerte: "Ver la alerta", po_chargement: "Cargando el globo…", po_webgl: "WebGL no disponible: el mapa 2D sigue funcionando.", po_magnitude: "Magnitud", po_aucun: "Ningún acontecimiento este año.", po_imaginee: "Obra imaginada" },
  it: { f_portail: "Portale_temporale.exe", po_titre: "Portale temporale 2006 → 2046", po_archives: "Archivi e realtà", po_prospective: "Prospettiva e simulazioni", po_lecture: "▶ Riproduci", po_pause: "⏸ Pausa", po_vue3d: "Globo 3D", po_vue2d: "Mappa 2D", po_calques: "Livelli", po_evenements: "Eventi", po_seismes: "Terremoti (in diretta)", po_iss: "ISS (in diretta)", po_demo: "Demografia", po_present: "2026 · Presente: dati in tempo reale", po_cliquer: "Clicca su un indicatore, o in qualsiasi punto del globo per il clima del luogo.", po_climat: "Clima qui", po_t2006: "2006 (misurato)", po_tauj: "Oggi", po_t2046: "2046 (modello)", po_modele: "Media annuale; 2046: modello climatico EC-Earth3P-HR (Open-Meteo), uno scenario del modello, non una previsione.", po_pop: "Popolazione", po_tendance: "tendenza lineare 2046 (semplice estrapolazione)", po_simule: "Tappa simulata", po_base: "Base", po_voir: "Apri nella visita", po_alerte: "Vedi l'allerta", po_chargement: "Caricamento del globo…", po_webgl: "WebGL non disponibile: la mappa 2D funziona comunque.", po_magnitude: "Magnitudo", po_aucun: "Nessun evento quest'anno.", po_imaginee: "Opera immaginata" },
  pt: { f_portail: "Portal_temporal.exe", po_titre: "Portal temporal 2006 → 2046", po_archives: "Arquivos e realidade", po_prospective: "Prospectiva e simulações", po_lecture: "▶ Reproduzir", po_pause: "⏸ Pausar", po_vue3d: "Globo 3D", po_vue2d: "Mapa 2D", po_calques: "Camadas", po_evenements: "Acontecimentos", po_seismes: "Terremotos (ao vivo)", po_iss: "ISS (ao vivo)", po_demo: "Demografia", po_present: "2026 · Presente: dados em tempo real", po_cliquer: "Clique num marcador, ou em qualquer ponto do globo para ver o clima local.", po_climat: "Clima aqui", po_t2006: "2006 (medido)", po_tauj: "Hoje", po_t2046: "2046 (modelo)", po_modele: "Média anual; 2046: modelo climático EC-Earth3P-HR (Open-Meteo), um cenário do modelo, não uma previsão.", po_pop: "População", po_tendance: "tendência linear 2046 (extrapolação simples)", po_simule: "Marco simulado", po_base: "Base", po_voir: "Abrir na visita", po_alerte: "Ver o alerta", po_chargement: "Carregando o globo…", po_webgl: "WebGL indisponível: o mapa 2D continua funcionando.", po_magnitude: "Magnitude", po_aucun: "Nenhum acontecimento neste ano.", po_imaginee: "Obra imaginada" },
};
for (const [langue, textes] of Object.entries(TRADUCTIONS_PORTAIL)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const elt = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const langue = () => window.langueCourante?.() || "fr";
  const nb = (n, d = 0) => n.toLocaleString(langue(), { maximumFractionDigits: d, minimumFractionDigits: d });
  const TEXTURE_JOUR = "https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-blue-marble.jpg";
  const TEXTURE_NUIT = "https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-night.jpg";
  const TEXTURE_RELIEF = "https://cdn.jsdelivr.net/npm/three-globe/example/img/earth-topology.png";
  const GLOBE_JS = "https://cdn.jsdelivr.net/npm/globe.gl@2/dist/globe.gl.min.js";
  const PIVOTS = [2008, 2020, 2022, 2026, 2030, 2040, 2046];

  // Lieux des événements de la chronologie et des œuvres du musée [lat, lng]
  const LIEUX = {
    "smartphone-2007": [37.78, -122.42], "crise-2008": [40.71, -74.01], "higgs-2012": [46.23, 6.05], "paris-2015": [48.94, 2.44],
    "alphago-2016": [37.57, 126.98], "trou-noir-2019": [-23.03, -67.75], "covid-2020": [46.23, 6.13], "arnm-2020": [49.99, 8.27],
    "webb-2021": [5.16, -52.65], "ia-2022": [37.77, -122.41], "climat-2024": [51.44, -0.94], "nobel-ia-2024": [59.33, 18.07],
    smartphone: [37.78, -122.42], higgs: [46.23, 6.05], crispr: [37.87, -122.26], fusee: [28.49, -80.58], "accord-paris": [48.94, 2.44],
    "trou-noir": [-23.03, -67.75], arnm: [49.99, 8.27], alphafold: [51.53, -0.13], webb: [5.16, -52.65], "fusion-nif": [37.69, -121.7],
    traducteur: [-1.29, 36.82], reparation: [12.97, 77.59], "fusion-reseau": [43.71, 5.76], "vaccin-grippe": [14.72, -17.47], "villes-forets": [55.68, 12.57], ocean: [-18.29, 147.7],
  };

  // Jalons prospectifs SIMULÉS (2026–2046), chacun avec sa base documentée
  const PROSPECTIVE = [
    { id: "p2030", annee: 2030, lieu: [40.75, -73.97], fr: ["Bilan des Objectifs de développement durable", "Échéance réelle des 17 ODD adoptés par l'ONU en 2015 : le musée imagine le bilan."], en: ["Sustainable Development Goals review", "Real deadline of the 17 SDGs adopted by the UN in 2015: the museum imagines the review."], base: "ONU, Programme 2030 (2015)" },
    { id: "p2035", annee: 2035, lieu: [50.85, 4.35], fr: ["Fin des voitures neuves thermiques dans l'UE", "Échéance prévue par le règlement européen de 2023 sur les émissions des voitures neuves."], en: ["End of new combustion cars in the EU", "Deadline set by the 2023 EU regulation on new car emissions."], base: "Règlement (UE) 2023/851" },
    { id: "p2040", annee: 2040, lieu: [28.57, -80.65], fr: ["Présence humaine durable sur la Lune", "Scénario du musée, inspiré des programmes lunaires en cours (Artemis, ILRS) ; les dates réelles glissent souvent."], en: ["Lasting human presence on the Moon", "Museum scenario inspired by current lunar programmes (Artemis, ILRS); real dates often slip."], base: "Scénario du musée" },
    { id: "p2046", annee: 2046, lieu: [46.22, 6.14], fr: ["Climat : environ +2 °C", "Pour 2041–2060, le GIEC estime le réchauffement à ≈ +2,0 °C (fourchette probable 1,6–2,5 °C) dans le scénario intermédiaire SSP2-4.5."], en: ["Climate: about +2 °C", "For 2041–2060, the IPCC estimates warming at ≈ +2.0 °C (likely range 1.6–2.5 °C) in the intermediate SSP2-4.5 scenario."], base: "GIEC AR6, WG1 SPM, tableau SPM.1" },
  ];

  // ---------- État ----------
  let annee = 2006, vue = "3d", globe = null, chargementGlobe = null, lecture = null, anneePrec = 2006;
  const calques = { evenements: true, seismes: true, iss: true, demo: false };
  let seismes = [], iss = null, minuteurIss = null;

  // ---------- Marqueurs de l'année ----------
  function marqueurs() {
    const liste = [];
    if (calques.evenements) {
      for (const ev of window.EVENEMENTS_CHRONO || []) {
        if (ev.annee !== annee || !LIEUX[ev.id]) continue;
        const t = langue() === "fr" ? ev.fr : ev.en;
        liste.push({ type: "evenement", id: ev.id, lat: LIEUX[ev.id][0], lng: LIEUX[ev.id][1], titre: t.titre, texte: t.texte, gravite: ev.gravite, image: ev.image, couleur: ev.gravite === "critique" ? "#d6336c" : ev.gravite === "majeure" ? "#e0a040" : "#8fd694", taille: ev.gravite === "info" ? 0.5 : 0.9 });
      }
      for (const o of window.OEUVRES || []) {
        if (o.annee !== annee || !LIEUX[o.id]) continue;
        liste.push({ type: "oeuvre", id: o.id, lat: LIEUX[o.id][0], lng: LIEUX[o.id][1], titre: window.tTitre ? tTitre(o) : o.titre, texte: window.tTexte ? tTexte(o) : o.texte, epoque: o.epoque, couleur: o.epoque === "futur" ? "#8fd694" : "#f3d98b", taille: 0.6 });
      }
      for (const p of PROSPECTIVE) {
        if (p.annee !== annee) continue;
        const t = langue() === "fr" ? p.fr : p.en;
        liste.push({ type: "prospective", id: p.id, lat: p.lieu[0], lng: p.lieu[1], titre: t[0], texte: t[1], base: p.base, couleur: "#5fb3e8", taille: 0.8 });
      }
    }
    if (annee === 2026 && calques.seismes) seismes.forEach((s) => liste.push(s));
    if (annee === 2026 && calques.iss && iss) liste.push(iss);
    return liste;
  }
  function anneauxDemo() {
    const D = window.donneesPopulation?.();
    if (!calques.demo || !D) return [];
    return [...D.pays].sort((a, b) => b.pop - a.pop).slice(0, 25).map((p) => ({ lat: p.lat, lng: p.lon, r: Math.sqrt(p.pop / 1e6) * 0.35 }));
  }

  // ---------- Globe 3D (chargé à la demande) ----------
  function chargerGlobe() {
    if (chargementGlobe) return chargementGlobe;
    chargementGlobe = new Promise((ok, ko) => {
      if (window.Globe) return ok();
      const s = document.createElement("script");
      s.src = GLOBE_JS; s.async = true;
      s.onload = ok; s.onerror = ko;
      document.head.append(s);
    }).then(() => {
      const conteneur = $("#po-globe");
      conteneur.replaceChildren();
      const r = conteneur.getBoundingClientRect();
      globe = Globe({ rendererConfig: { antialias: false, powerPreference: "low-power" } })(conteneur)
        .width(r.width).height(r.height)
        .backgroundColor("rgba(0,0,0,0)")
        .globeImageUrl(TEXTURE_JOUR).bumpImageUrl(TEXTURE_RELIEF)
        .showAtmosphere(true).atmosphereColor("#e0a040").atmosphereAltitude(0.18)
        .pointLat("lat").pointLng("lng").pointColor("couleur").pointAltitude((d) => d.taille * 0.12).pointRadius((d) => d.taille * 0.9)
        .pointLabel((d) => `<b>${d.titre}</b>`)
        .onPointClick((d) => ouvrirFiche(d))
        .onGlobeClick(({ lat, lng }) => climatIci(lat, lng))
        .ringLat("lat").ringLng("lng").ringMaxRadius("r").ringColor(() => (t) => `rgba(143,214,148,${1 - t})`).ringPropagationSpeed(1.5).ringRepeatPeriod(2200);
      globe.controls().autoRotate = true;
      globe.controls().autoRotateSpeed = 0.35;
      globe.pointOfView({ lat: 25, lng: 10, altitude: 2.3 });
      majCarte();
    }).catch(() => {
      $("#po-globe").replaceChildren(elt("p", "po-info", window.t("po_webgl")));
      basculerVue("2d");
    });
    return chargementGlobe;
  }

  // ---------- Carte 2D (sans WebGL) ----------
  function dessiner2D(liste) {
    const carte = $("#po-carte2d");
    carte.querySelectorAll(".po-point").forEach((p) => p.remove());
    for (const d of liste) {
      const b = elt("button", "po-point " + d.type);
      b.type = "button";
      b.style.left = `${((d.lng + 180) / 360) * 100}%`;
      b.style.top = `${((90 - d.lat) / 180) * 100}%`;
      b.style.setProperty("--c", d.couleur);
      b.title = d.titre;
      b.setAttribute("aria-label", d.titre);
      b.addEventListener("click", (e) => { e.stopPropagation(); ouvrirFiche(d); });
      carte.append(b);
    }
  }

  function majCarte() {
    const liste = marqueurs();
    if (globe) {
      globe.pointsData(liste).ringsData(anneauxDemo());
      const futur = annee > 2026;
      globe.globeImageUrl(futur ? TEXTURE_NUIT : TEXTURE_JOUR).atmosphereColor(futur ? "#8fd694" : "#e0a040");
    }
    dessiner2D(liste);
    const fen = $("#fen-portail");
    fen.classList.toggle("futur", annee > 2026);
    $("#po-annee").textContent = annee;
    $("#po-ere").textContent = window.t(annee > 2026 ? "po_prospective" : "po_archives");
    $("#po-curseur").value = annee;
    $("#po-curseur").setAttribute("aria-valuetext", `${annee} · ${$("#po-ere").textContent}`);
    $("#po-statut").textContent = liste.length ? `${liste.length} ●` : window.t("po_aucun");
  }

  // ---------- Changement d'année ----------
  function allerA(a, depuisLecture = false) {
    a = Math.max(2006, Math.min(2046, a));
    const passe = anneePrec;
    annee = a;
    // Effet « portail » en franchissant 2026 dans un sens ou dans l'autre
    if ((passe <= 2026) !== (a <= 2026)) {
      const fen = $("#fen-portail");
      fen.classList.remove("portail-flash"); void fen.offsetWidth; fen.classList.add("portail-flash");
      window.glitchEcran?.("neige");
    }
    if (a === 2026 && passe !== 2026) { banniere(window.t("po_present")); chargerTempsReel(); }
    // Alertes des années charnières traversées (une seule par saut)
    const lo = Math.min(passe, a), hi = Math.max(passe, a);
    const traversees = (window.EVENEMENTS_CHRONO || []).filter((e) => e.gravite !== "info" && e.annee > lo && e.annee <= hi && (passe < a ? true : e.annee === a));
    if (traversees.length && depuisLecture !== "silence") window.ouvrirAlerteChrono?.(traversees[traversees.length - 1].id);
    const jalon = PROSPECTIVE.find((p) => p.annee === a);
    if (jalon) banniere(`${window.t("po_simule")} · ${(langue() === "fr" ? jalon.fr : jalon.en)[0]}`);
    anneePrec = a;
    $("#po-fiche").dataset.climat = "";
    majCarte();
    const premier = marqueurs()[0];
    if (premier && globe) globe.pointOfView({ lat: premier.lat, lng: premier.lng, altitude: 2 }, 900);
  }

  function banniere(texte) {
    const b = $("#po-banniere");
    b.textContent = texte;
    b.classList.remove("visible"); void b.offsetWidth; b.classList.add("visible");
  }

  // ---------- Fiche latérale ----------
  function ouvrirFiche(d) {
    const fiche = $("#po-fiche");
    fiche.dataset.climat = "";
    fiche.replaceChildren();
    if (globe) { globe.controls().autoRotate = false; globe.pointOfView({ lat: d.lat, lng: d.lng, altitude: 1.4 }, 1200); }
    const etiquette = d.type === "prospective" ? window.t("po_simule") : d.type === "seisme" ? "USGS" : d.type === "iss" ? "ISS" : d.epoque === "futur" ? window.t("po_imaginee") : String(annee);
    fiche.append(elt("span", "po-etiquette " + d.type, etiquette), elt("h3", null, d.titre), elt("p", null, d.texte || ""));
    if (d.base) fiche.append(elt("p", "po-base", `${window.t("po_base")} : ${d.base}`));
    if (d.image && window.Images) { const img = elt("div", "po-image"); fiche.append(img); Images.afficher(img, d.image, d.titre); }
    const actions = elt("div", "actions");
    if (d.type === "oeuvre") { const b = elt("button", "btn", window.t("po_voir")); b.type = "button"; b.addEventListener("click", () => window.allerOeuvre?.(d.id)); actions.append(b); }
    if (d.type === "evenement") { const b = elt("button", "btn", window.t("po_alerte")); b.type = "button"; b.addEventListener("click", () => window.ouvrirAlerteChrono?.(d.id, true)); actions.append(b); }
    if (actions.children.length) fiche.append(actions);
  }

  // ---------- Climat du lieu cliqué (Open-Meteo) + pays ----------
  async function climatIci(lat, lng) {
    const fiche = $("#po-fiche");
    fiche.dataset.climat = "1";
    fiche.replaceChildren(elt("h3", null, `${window.t("po_climat")} · ${nb(lat, 1)}°, ${nb(lng, 1)}°`), elt("p", "po-info", "…"));
    const moyenne = (j) => { const v = (j?.daily?.temperature_2m_mean || []).filter((x) => x != null); return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null; };
    const prendre = (u) => fetch(u).then((r) => r.ok ? r.json() : null).catch(() => null);
    const [ar, au, cl, pays] = await Promise.all([
      prendre(`https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lng}&start_date=2006-01-01&end_date=2006-12-31&daily=temperature_2m_mean&timezone=UTC`),
      prendre(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m`),
      prendre(`https://climate-api.open-meteo.com/v1/climate?latitude=${lat}&longitude=${lng}&start_date=2046-01-01&end_date=2046-12-31&models=EC_Earth3P_HR&daily=temperature_2m_mean`),
      prendre(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=${langue()}`),
    ]);
    if (fiche.dataset.climat !== "1") return;
    const t06 = moyenne(ar), t46 = moyenne(cl), tnow = au?.current?.temperature_2m;
    const lieu = [pays?.city || pays?.locality, pays?.countryName].filter(Boolean).join(", ");
    fiche.replaceChildren(elt("h3", null, `${window.t("po_climat")}${lieu ? " · " + lieu : ""}`));
    const grille = elt("div", "po-temps");
    [["po_t2006", t06], ["po_tauj", tnow], ["po_t2046", t46]].forEach(([k, v]) => { const c = elt("div"); c.append(elt("span", null, window.t(k)), elt("strong", null, v == null ? "—" : `${nb(v, 1)} °C`)); grille.append(c); });
    fiche.append(grille, elt("p", "po-base", window.t("po_modele")));
    const src = elt("p", "po-base");
    const a = elt("a", null, "Open-Meteo"); a.href = "https://open-meteo.com/"; a.target = "_blank"; a.rel = "noopener";
    src.append("Source : ", a, " · BigDataCloud");
    fiche.append(src);
    // Population du pays (Banque mondiale) + tendance linéaire jusqu'en 2046
    const iso = pays?.countryCode;
    if (iso) {
      const j = await prendre(`https://api.worldbank.org/v2/country/${iso}/indicator/SP.POP.TOTL?format=json&date=2006:2030&per_page=40`);
      const pts = (j?.[1] || []).filter((p) => p.value != null).map((p) => [+p.date, p.value]).sort((x, y) => x[0] - y[0]);
      if (pts.length > 3 && fiche.dataset.climat === "1") {
        const n = pts.length, mx = pts.reduce((s, p) => s + p[0], 0) / n, my = pts.reduce((s, p) => s + p[1], 0) / n;
        const pente = pts.reduce((s, p) => s + (p[0] - mx) * (p[1] - my), 0) / pts.reduce((s, p) => s + (p[0] - mx) ** 2, 0);
        const p46 = my + pente * (2046 - mx);
        const [a0, v0] = pts[0], [a1, v1] = pts[n - 1];
        fiche.append(elt("p", "po-pop", `${window.t("po_pop")} : ${a0} ${nb(v0 / 1e6, 1)} M → ${a1} ${nb(v1 / 1e6, 1)} M → 2046 ≈ ${nb(Math.max(0, p46) / 1e6, 1)} M`), elt("p", "po-base", `${window.t("po_tendance")} · Banque mondiale SP.POP.TOTL`));
      }
    }
  }

  // ---------- Temps réel (2026) : séismes USGS + ISS ----------
  async function chargerTempsReel() {
    try {
      const j = await (await fetch("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_week.geojson")).json();
      seismes = j.features.slice(0, 60).map((f) => ({ type: "seisme", id: f.id, lat: f.geometry.coordinates[1], lng: f.geometry.coordinates[0], titre: `M${f.properties.mag.toFixed(1)} · ${f.properties.place}`, texte: `${window.t("po_magnitude")} ${f.properties.mag.toFixed(1)} · ${new Date(f.properties.time).toLocaleString(langue())}`, couleur: "#ff6b3d", taille: Math.max(0.3, (f.properties.mag - 4) / 3) }));
    } catch { seismes = []; }
    majIss();
    clearInterval(minuteurIss);
    minuteurIss = setInterval(() => { if (!document.hidden && annee === 2026 && !$("#fen-portail").hidden) majIss(); }, 15000);
    majCarte();
  }
  async function majIss() {
    try {
      const d = await (await fetch("https://api.wheretheiss.at/v1/satellites/25544")).json();
      iss = { type: "iss", id: "iss", lat: d.latitude, lng: d.longitude, titre: "ISS", texte: `${nb(d.altitude)} km · ${nb(d.velocity)} km/h`, couleur: "#ffffff", taille: 0.7 };
      if (annee === 2026) majCarte();
    } catch { /* hors ligne */ }
  }

  // ---------- Lecture automatique ----------
  function basculerLecture() {
    if (lecture) { clearInterval(lecture); lecture = null; }
    else {
      if (annee >= 2046) allerA(2006, "silence");
      lecture = setInterval(() => {
        if (document.hidden || document.querySelector(".alerte-ecran")) return; // pause pendant une alerte
        if (annee >= 2046) { basculerLecture(); return; }
        allerA(annee + 1, true);
      }, 1300);
    }
    $("#po-lecture").textContent = window.t(lecture ? "po_pause" : "po_lecture");
  }

  function basculerVue(v) {
    vue = v;
    $("#po-globe").hidden = v !== "3d";
    $("#po-carte2d").hidden = v !== "2d";
    document.querySelectorAll(".po-vue").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.vue === v)));
    if (v === "3d") chargerGlobe(); else globe?.pauseAnimation();
    if (v === "3d") globe?.resumeAnimation();
  }

  function libelles() {
    $("#po-lecture").textContent = window.t(lecture ? "po_pause" : "po_lecture");
    majCarte();
  }

  document.addEventListener("DOMContentLoaded", () => {
    const fen = $("#fen-portail");
    if (!fen) return;
    // Sauts rapides
    const sauts = $("#po-sauts");
    PIVOTS.forEach((a) => { const b = elt("button", "filtre", String(a)); b.type = "button"; b.addEventListener("click", () => allerA(a)); sauts.append(b); });
    $("#po-curseur").addEventListener("input", (e) => allerA(+e.target.value));
    $("#po-lecture").addEventListener("click", basculerLecture);
    document.querySelectorAll(".po-vue").forEach((b) => b.addEventListener("click", () => basculerVue(b.dataset.vue)));
    document.querySelectorAll("#po-calques input").forEach((c) => c.addEventListener("change", () => { calques[c.value] = c.checked; majCarte(); }));
    $("#po-carte2d").addEventListener("click", (e) => {
      const r = e.currentTarget.getBoundingClientRect();
      climatIci(90 - ((e.clientY - r.top) / r.height) * 180, ((e.clientX - r.left) / r.width) * 360 - 180);
    });
    // Le globe ne se charge et ne tourne que fenêtre ouverte
    new MutationObserver(() => {
      if (fen.hidden) { globe?.pauseAnimation(); if (lecture) basculerLecture(); return; }
      if (vue === "3d") { chargerGlobe().then(() => { globe?.resumeAnimation(); const r = $("#po-globe").getBoundingClientRect(); globe?.width(r.width).height(r.height); }); }
    }).observe(fen, { attributes: true, attributeFilter: ["hidden"] });
    document.addEventListener("visibilitychange", () => { if (document.hidden) globe?.pauseAnimation(); else if (!fen.hidden && vue === "3d") globe?.resumeAnimation(); });
    addEventListener("resize", () => { if (globe && !fen.hidden) { const r = $("#po-globe").getBoundingClientRect(); globe.width(r.width).height(r.height); } });
    document.addEventListener("langue", libelles);
    $("#po-fiche").replaceChildren(elt("p", "po-info", window.t("po_cliquer")));
    libelles();
  });
})();
