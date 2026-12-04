// « Alertes_mondiales.exe » : le fil du monde de 2006 à 2026, avec de grandes notifications.
// Ajouter un événement : copier un objet de EVENEMENTS ci-dessous.
//   gravite : "critique" (alerte plein écran rouge) | "majeure" (alerte plein écran ambre) | "info" (encart simple)
//   categorie : une clé de CATEGORIES ; ambiance : "covid" | "ia" | "climat" | absent (change l'ambiance du bureau pendant l'alerte)
//   image : { commons: "File:…" (fichier précis sur Wikimedia Commons), requete: "mots clés" (secours : recherche Commons puis Openverse) }
//   fr / en : textes vérifiés ; les 5 autres langues sont traduites en direct par l'API (js/traduction-api.js), repli sur l'anglais.

const EVENEMENTS = [
  { id: "smartphone-2007", annee: 2007, categorie: "tech", gravite: "info",
    image: { commons: "File:First iPhone Macworld 2007 DSCF1286.agr.jpg", requete: "first smartphone 2007" },
    fr: { titre: "Le smartphone tactile arrive", texte: "Un écran tactile remplace le clavier : le téléphone devient un ordinateur de poche connecté.", chiffres: ["Janvier 2007 : présentation du premier smartphone grand public tout tactile", "En 2025, environ 7 milliards d'abonnements mobiles dans le monde"] },
    en: { titre: "The touchscreen smartphone arrives", texte: "A touchscreen replaces the keyboard: the phone becomes a connected pocket computer.", chiffres: ["January 2007: the first mainstream all-touch smartphone is unveiled", "By 2025, around 7 billion mobile subscriptions worldwide"] } },
  { id: "crise-2008", annee: 2008, categorie: "economie", gravite: "majeure",
    image: { commons: "File:Lehman Brothers Times Square by David Shankbone.jpg", requete: "Lehman Brothers 2008" },
    fr: { titre: "Krach financier mondial", texte: "La faillite de la banque Lehman Brothers transforme une crise immobilière américaine en crise financière mondiale.", chiffres: ["15 septembre 2008 : faillite de Lehman Brothers", "2009 : le PIB mondial recule, une première depuis la Seconde Guerre mondiale"] },
    en: { titre: "Global financial crash", texte: "The collapse of Lehman Brothers turns a US housing crisis into a global financial crisis.", chiffres: ["15 September 2008: Lehman Brothers files for bankruptcy", "2009: world GDP shrinks, a first since the Second World War"] } },
  { id: "higgs-2012", annee: 2012, categorie: "science", gravite: "info",
    image: { commons: "File:CERN LHC ATLAS Detector.jpg", requete: "ATLAS detector CERN" },
    fr: { titre: "Le boson de Higgs est découvert", texte: "Au CERN, les expériences ATLAS et CMS observent la particule qui explique la masse.", chiffres: ["4 juillet 2012 : annonce de la découverte", "Prédite en 1964, prix Nobel de physique 2013"] },
    en: { titre: "The Higgs boson is discovered", texte: "At CERN, the ATLAS and CMS experiments observe the particle that explains mass.", chiffres: ["4 July 2012: the discovery is announced", "Predicted in 1964, Nobel Prize in Physics 2013"] } },
  { id: "paris-2015", annee: 2015, categorie: "climat", gravite: "majeure",
    image: { commons: "File:COP21 Climate Negotiations.jpg", requete: "COP21 Paris 2015" },
    fr: { titre: "Accord de Paris sur le climat", texte: "Presque tous les pays s'engagent à limiter le réchauffement climatique.", chiffres: ["12 décembre 2015 : adoption par 196 parties", "Objectif : bien en dessous de +2 °C, en visant +1,5 °C"] },
    en: { titre: "Paris Agreement on climate", texte: "Almost every country commits to limiting global warming.", chiffres: ["12 December 2015: adopted by 196 parties", "Goal: well below +2 °C, aiming for +1.5 °C"] } },
  { id: "alphago-2016", annee: 2016, categorie: "tech", gravite: "info",
    image: { commons: "File:Lee Sedol (B) vs AlphaGo (W) - Game 4.jpg", requete: "AlphaGo Lee Sedol" },
    fr: { titre: "Une IA bat le champion de go", texte: "AlphaGo bat Lee Sedol, un des meilleurs joueurs du monde, à un jeu réputé trop intuitif pour les machines.", chiffres: ["Mars 2016 : victoire 4 manches à 1", "Le go compte plus de positions possibles que d'atomes dans l'Univers observable"] },
    en: { titre: "An AI beats the Go champion", texte: "AlphaGo defeats Lee Sedol, one of the world's best players, at a game thought too intuitive for machines.", chiffres: ["March 2016: a 4–1 victory", "Go has more possible positions than there are atoms in the observable Universe"] } },
  { id: "trou-noir-2019", annee: 2019, categorie: "science", gravite: "info",
    image: { commons: "File:Black hole - Messier 87.jpg", requete: "M87 black hole" },
    fr: { titre: "Première image d'un trou noir", texte: "Un réseau mondial de radiotélescopes photographie l'ombre du trou noir de la galaxie M87.", chiffres: ["10 avril 2019 : publication de l'image", "Environ 6,5 milliards de fois la masse du Soleil"] },
    en: { titre: "First image of a black hole", texte: "A worldwide network of radio telescopes captures the shadow of the black hole in galaxy M87.", chiffres: ["10 April 2019: the image is published", "About 6.5 billion times the mass of the Sun"] } },
  { id: "covid-2020", annee: 2020, categorie: "sante", gravite: "critique", ambiance: "covid",
    image: { commons: "File:Novel Coronavirus SARS-CoV-2 (50098378372).jpg", requete: "SARS-CoV-2" },
    fr: { titre: "Crise mondiale : pandémie de Covid-19", texte: "Un nouveau coronavirus se répand sur toute la planète. Écoles, frontières et commerces ferment ; le quotidien bascule dans le télétravail et les visioconférences.", chiffres: ["11 mars 2020 : l'OMS qualifie la Covid-19 de pandémie", "Avril 2020 : plus de la moitié de l'humanité vit sous une forme de confinement", "Plus de 7 millions de décès signalés à l'OMS"] },
    en: { titre: "Global crisis: the Covid-19 pandemic", texte: "A new coronavirus spreads across the planet. Schools, borders and shops close; daily life switches to remote work and video calls.", chiffres: ["11 March 2020: the WHO declares Covid-19 a pandemic", "April 2020: more than half of humanity lives under some form of lockdown", "Over 7 million deaths reported to the WHO"] } },
  { id: "arnm-2020", annee: 2020, categorie: "sante", gravite: "majeure",
    image: { commons: "File:Solo-mrna-vaccine-5.jpg", requete: "mRNA vaccine" },
    fr: { titre: "Des vaccins en moins d'un an", texte: "Les vaccins à ARN messager sont autorisés moins d'un an après l'identification du virus.", chiffres: ["Décembre 2020 : premières autorisations et premières injections", "Plus de 13 milliards de doses de vaccins contre la Covid-19 administrées dans le monde"] },
    en: { titre: "Vaccines in under a year", texte: "Messenger RNA vaccines are authorised less than a year after the virus was identified.", chiffres: ["December 2020: first authorisations and first injections", "More than 13 billion Covid-19 vaccine doses given worldwide"] } },
  { id: "webb-2021", annee: 2021, categorie: "science", gravite: "info",
    image: { commons: "File:James Webb Primary Mirror.jpg", requete: "James Webb Space Telescope" },
    fr: { titre: "Le télescope James Webb décolle", texte: "Le plus grand télescope spatial jamais lancé observe l'Univers dans l'infrarouge.", chiffres: ["25 décembre 2021 : lancement", "Miroir principal de 6,5 m de diamètre"] },
    en: { titre: "The James Webb telescope lifts off", texte: "The largest space telescope ever launched observes the Universe in infrared.", chiffres: ["25 December 2021: launch", "Primary mirror 6.5 m across"] } },
  { id: "ia-2022", annee: 2022, categorie: "tech", gravite: "majeure", ambiance: "ia",
    image: { commons: "File:Artificial Neural Network with Chip.jpg", requete: "artificial intelligence" },
    fr: { titre: "Révolution de l'IA générative", texte: "Des IA capables d'écrire, de coder et de créer des images deviennent accessibles à tous. Un nouveau cycle technologique commence, avec ses promesses et ses débats.", chiffres: ["2022 : les générateurs d'images (DALL·E 2, Midjourney, Stable Diffusion) se diffusent", "30 novembre 2022 : lancement public de ChatGPT", "Environ 100 millions d'utilisateurs en deux mois (estimation UBS, 2023)"] },
    en: { titre: "The generative AI revolution", texte: "AIs that can write, code and create images become available to everyone. A new technology cycle begins, with its promises and debates.", chiffres: ["2022: image generators (DALL·E 2, Midjourney, Stable Diffusion) spread", "30 November 2022: ChatGPT is released to the public", "About 100 million users in two months (UBS estimate, 2023)"] } },
  { id: "climat-2024", annee: 2024, categorie: "climat", gravite: "critique", ambiance: "climat",
    image: { commons: "File:Global Temperature Anomalies from 1880 to 2024 (SVS5450 - 2024GISTEMPMap).png", requete: "global temperature anomaly" },
    fr: { titre: "Le seuil de +1,5 °C franchi sur une année", texte: "Pour la première fois, une année civile entière dépasse +1,5 °C par rapport à l'ère préindustrielle.", chiffres: ["2024 : année la plus chaude jamais mesurée", "Environ +1,6 °C au-dessus de 1850-1900 (Copernicus)"] },
    en: { titre: "The +1.5 °C threshold crossed for a year", texte: "For the first time, a full calendar year exceeds +1.5 °C above pre-industrial levels.", chiffres: ["2024: the hottest year ever recorded", "About +1.6 °C above 1850–1900 (Copernicus)"] } },
  { id: "nobel-ia-2024", annee: 2024, categorie: "science", gravite: "info",
    image: { requete: "protein structure AlphaFold" },
    fr: { titre: "Deux prix Nobel pour l'IA", texte: "Les prix Nobel de physique et de chimie récompensent des travaux fondateurs de l'intelligence artificielle et de la prédiction des protéines.", chiffres: ["Physique : John Hopfield et Geoffrey Hinton", "Chimie : David Baker, Demis Hassabis et John Jumper"] },
    en: { titre: "Two Nobel Prizes for AI", texte: "The Nobel Prizes in Physics and Chemistry reward founding work in artificial intelligence and protein prediction.", chiffres: ["Physics: John Hopfield and Geoffrey Hinton", "Chemistry: David Baker, Demis Hassabis and John Jumper"] } },
];

const TRADUCTIONS_CHRONO = {
  fr: { f_alertes: "Alertes_mondiales.exe", ch_titre: "Le fil du monde, 2006 → 2026", ch_desc: "Les grands tournants de l'époque. Les événements majeurs déclenchent une alerte plein écran.", ch_annee: "Année", ch_toutes: "Toutes", ch_alertes_on: "🔔 Grandes alertes : activées", ch_alertes_off: "🔕 Grandes alertes : masquées", ch_lecture: "▶ Lecture", ch_pause: "⏸ Pause", ch_rejouer: "↻ Rejouer les alertes", ch_details: "Voir les détails", ch_fermer: "Fermer", ch_aucun: "Aucun événement pour ce filtre.", g_critique: "CRITIQUE", g_majeure: "MAJEURE", g_info: "INFO", c_tous: "Tout", c_sante: "Santé", c_tech: "Tech & IA", c_climat: "Climat", c_science: "Science", c_economie: "Économie", ch_alerte: "ALERTE", ch_traduit: "⇄ traduit par API" },
  en: { f_alertes: "World_alerts.exe", ch_titre: "The world's timeline, 2006 → 2026", ch_desc: "The great turning points of the era. Major events trigger a full-screen alert.", ch_annee: "Year", ch_toutes: "All", ch_alertes_on: "🔔 Major alerts: on", ch_alertes_off: "🔕 Major alerts: hidden", ch_lecture: "▶ Play", ch_pause: "⏸ Pause", ch_rejouer: "↻ Replay alerts", ch_details: "See details", ch_fermer: "Close", ch_aucun: "No event for this filter.", g_critique: "CRITICAL", g_majeure: "MAJOR", g_info: "INFO", c_tous: "All", c_sante: "Health", c_tech: "Tech & AI", c_climat: "Climate", c_science: "Science", c_economie: "Economy", ch_alerte: "ALERT", ch_traduit: "⇄ translated by API" },
  ar: { f_alertes: "تنبيهات_العالم.exe", ch_titre: "مسار العالم، 2006 ← 2026", ch_desc: "المنعطفات الكبرى في هذه الحقبة. تُطلق الأحداث الكبرى تنبيهًا بملء الشاشة.", ch_annee: "السنة", ch_toutes: "الكل", ch_alertes_on: "🔔 التنبيهات الكبرى: مفعّلة", ch_alertes_off: "🔕 التنبيهات الكبرى: مخفية", ch_lecture: "▶ تشغيل", ch_pause: "⏸ إيقاف مؤقت", ch_rejouer: "↻ إعادة التنبيهات", ch_details: "عرض التفاصيل", ch_fermer: "إغلاق", ch_aucun: "لا توجد أحداث لهذا التصفية.", g_critique: "حرج", g_majeure: "كبير", g_info: "معلومة", c_tous: "الكل", c_sante: "الصحة", c_tech: "التقنية والذكاء الاصطناعي", c_climat: "المناخ", c_science: "العلوم", c_economie: "الاقتصاد", ch_alerte: "تنبيه", ch_traduit: "⇄ ترجمة عبر واجهة برمجة" },
  zh: { f_alertes: "世界警报.exe", ch_titre: "世界时间线，2006 → 2026", ch_desc: "这个时代的重大转折。重大事件会触发全屏警报。", ch_annee: "年份", ch_toutes: "全部", ch_alertes_on: "🔔 重大警报：开启", ch_alertes_off: "🔕 重大警报：隐藏", ch_lecture: "▶ 播放", ch_pause: "⏸ 暂停", ch_rejouer: "↻ 重播警报", ch_details: "查看详情", ch_fermer: "关闭", ch_aucun: "此筛选条件下没有事件。", g_critique: "严重", g_majeure: "重大", g_info: "信息", c_tous: "全部", c_sante: "健康", c_tech: "科技与 AI", c_climat: "气候", c_science: "科学", c_economie: "经济", ch_alerte: "警报", ch_traduit: "⇄ 由 API 翻译" },
  es: { f_alertes: "Alertas_mundiales.exe", ch_titre: "La cronología del mundo, 2006 → 2026", ch_desc: "Los grandes giros de la época. Los acontecimientos importantes activan una alerta a pantalla completa.", ch_annee: "Año", ch_toutes: "Todos", ch_alertes_on: "🔔 Grandes alertas: activadas", ch_alertes_off: "🔕 Grandes alertas: ocultas", ch_lecture: "▶ Reproducir", ch_pause: "⏸ Pausa", ch_rejouer: "↻ Repetir alertas", ch_details: "Ver detalles", ch_fermer: "Cerrar", ch_aucun: "No hay acontecimientos para este filtro.", g_critique: "CRÍTICA", g_majeure: "MAYOR", g_info: "INFO", c_tous: "Todo", c_sante: "Salud", c_tech: "Tecnología e IA", c_climat: "Clima", c_science: "Ciencia", c_economie: "Economía", ch_alerte: "ALERTA", ch_traduit: "⇄ traducido por API" },
  it: { f_alertes: "Allerte_mondiali.exe", ch_titre: "La cronologia del mondo, 2006 → 2026", ch_desc: "Le grandi svolte dell'epoca. Gli eventi principali fanno scattare un'allerta a schermo intero.", ch_annee: "Anno", ch_toutes: "Tutti", ch_alertes_on: "🔔 Grandi allerte: attive", ch_alertes_off: "🔕 Grandi allerte: nascoste", ch_lecture: "▶ Riproduci", ch_pause: "⏸ Pausa", ch_rejouer: "↻ Ripeti le allerte", ch_details: "Vedi dettagli", ch_fermer: "Chiudi", ch_aucun: "Nessun evento per questo filtro.", g_critique: "CRITICA", g_majeure: "MAGGIORE", g_info: "INFO", c_tous: "Tutto", c_sante: "Salute", c_tech: "Tech e IA", c_climat: "Clima", c_science: "Scienza", c_economie: "Economia", ch_alerte: "ALLERTA", ch_traduit: "⇄ tradotto via API" },
  pt: { f_alertes: "Alertas_mundiais.exe", ch_titre: "A linha do tempo do mundo, 2006 → 2026", ch_desc: "As grandes viradas da época. Os acontecimentos importantes disparam um alerta em tela cheia.", ch_annee: "Ano", ch_toutes: "Todos", ch_alertes_on: "🔔 Grandes alertas: ativados", ch_alertes_off: "🔕 Grandes alertas: ocultos", ch_lecture: "▶ Reproduzir", ch_pause: "⏸ Pausar", ch_rejouer: "↻ Repetir alertas", ch_details: "Ver detalhes", ch_fermer: "Fechar", ch_aucun: "Nenhum acontecimento para este filtro.", g_critique: "CRÍTICO", g_majeure: "IMPORTANTE", g_info: "INFO", c_tous: "Tudo", c_sante: "Saúde", c_tech: "Tecnologia e IA", c_climat: "Clima", c_science: "Ciência", c_economie: "Economia", ch_alerte: "ALERTA", ch_traduit: "⇄ traduzido por API" },
};
for (const [langue, textes] of Object.entries(TRADUCTIONS_CHRONO)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const CATEGORIES = ["tous", "sante", "tech", "climat", "science", "economie"];
  const langue = () => window.langueCourante?.() || "fr";
  const lire = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch { /* indisponible */ } };

  let filtreAnnee = "toutes", filtreCat = "tous";
  let alertesActives = lire("alertes-actives", "1") === "1";
  const dejaVues = new Set();
  let lecture = null;

  // Texte d'un événement dans la langue courante : fr/en vérifiés, sinon API (repli anglais)
  function textes(ev) { return langue() === "fr" ? ev.fr : ev.en; }
  async function textesTraduits(ev) {
    const l = langue();
    if (l === "fr" || l === "en" || !window.traduireApi) return { ...textes(ev), api: false };
    const morceaux = [ev.fr.titre, ev.fr.texte, ...ev.fr.chiffres];
    const res = await Promise.all(morceaux.map((m) => window.traduireApi(m, "fr", l)));
    if (res.some((r) => !r)) return { ...ev.en, api: false };
    return { titre: res[0], texte: res[1], chiffres: res.slice(2), api: true };
  }

  const elt = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const badge = (g) => elt("span", `gravite ${g}`, window.t("g_" + g));

  // ---------- Filtres ----------
  function construireFiltres() {
    const sel = $("#ch-annee");
    const annees = [...new Set(EVENEMENTS.map((e) => e.annee))].sort();
    sel.replaceChildren(new Option(window.t("ch_toutes"), "toutes"), ...annees.map((a) => new Option(a, a)));
    sel.value = filtreAnnee;
    const cats = $("#ch-cats");
    cats.replaceChildren(...CATEGORIES.map((c) => {
      const b = elt("button", "filtre", window.t("c_" + c));
      b.type = "button";
      b.setAttribute("aria-pressed", String(c === filtreCat));
      b.addEventListener("click", () => { filtreCat = c; construireFiltres(); afficherFil(); });
      return b;
    }));
    $("#ch-toggle").textContent = window.t(alertesActives ? "ch_alertes_on" : "ch_alertes_off");
    $("#ch-toggle").setAttribute("aria-pressed", String(alertesActives));
    $("#ch-lecture").textContent = window.t(lecture ? "ch_pause" : "ch_lecture");
  }
  const visibles = () => EVENEMENTS.filter((e) => (filtreAnnee === "toutes" || e.annee == filtreAnnee) && (filtreCat === "tous" || e.categorie === filtreCat));

  // ---------- Fil d'événements ----------
  let observateur;
  function afficherFil() {
    const fil = $("#ch-fil");
    observateur?.disconnect();
    const liste = visibles();
    if (!liste.length) { fil.replaceChildren(elt("li", "ch-vide", window.t("ch_aucun"))); return; }
    fil.replaceChildren(...liste.map((ev) => {
      const tx = textes(ev);
      const li = elt("li", `evenement ${ev.gravite}`);
      li.dataset.id = ev.id;
      const tete = elt("div", "ev-tete");
      tete.append(elt("span", "ev-annee", ev.annee), badge(ev.gravite), elt("span", "ev-cat", window.t("c_" + ev.categorie)));
      const corps = elt("div", "ev-corps");
      const h3 = elt("h3", null, tx.titre), p = elt("p", null, tx.texte);
      const det = elt("button", "btn", window.t("ch_details"));
      det.type = "button";
      det.addEventListener("click", () => ouvrirAlerte(ev, true));
      corps.append(h3, p, det);
      const vignette = elt("div", "ev-image");
      vignette.dataset.charge = "0";
      li.append(tete, vignette, corps);
      // Traduction API des 5 autres langues
      textesTraduits(ev).then((t) => { if (li.isConnected) { h3.textContent = t.titre; p.textContent = t.texte; if (t.api) p.append(elt("small", "badge-trad", " " + window.t("ch_traduit"))); } });
      return li;
    }));
    // Lazy-loading des images + alertes déclenchées au défilement
    observateur = new IntersectionObserver((entrees) => {
      for (const e of entrees) {
        if (!e.isIntersecting) continue;
        const ev = EVENEMENTS.find((x) => x.id === e.target.dataset.id);
        const v = $(".ev-image", e.target);
        if (v.dataset.charge === "0") { v.dataset.charge = "1"; Images.afficher(v, ev.image, textes(ev).titre); }
        if (ev.gravite !== "info" && alertesActives && !dejaVues.has(ev.id) && e.intersectionRatio > 0.6) ouvrirAlerte(ev);
      }
    }, { root: fil, threshold: [0, 0.6] });
    fil.querySelectorAll(".evenement").forEach((li) => observateur.observe(li));
    Images.precharger(liste.filter((e) => e.gravite !== "info").map((e) => e.image));
  }

  // ---------- Alerte plein écran ----------
  let ouverte = null, focusAvant = null;
  async function ouvrirAlerte(ev, forcer = false) {
    if (!forcer && (!alertesActives || ouverte)) return;
    if (ev.gravite === "info" && !forcer) return;
    dejaVues.add(ev.id);
    fermerAlerte(false);
    focusAvant = document.activeElement;
    const tx = textes(ev);
    const a = $("#alerte-modele").content.firstElementChild.cloneNode(true);
    a.classList.add(ev.gravite);
    $(".al-etiquette", a).textContent = `⚠ ${window.t("ch_alerte")} · ${window.t("c_" + ev.categorie)}`;
    $(".al-badge", a).replaceWith(badge(ev.gravite));
    $(".al-annee", a).textContent = ev.annee;
    $(".al-titre", a).textContent = tx.titre;
    $(".al-texte", a).textContent = tx.texte;
    const ul = $(".al-chiffres", a);
    ul.replaceChildren(...tx.chiffres.map((c) => elt("li", null, c)));
    $(".al-details", a).textContent = window.t("ch_details");
    $(".al-fermer", a).textContent = window.t("ch_fermer");
    $(".al-fermer", a).addEventListener("click", () => fermerAlerte());
    $(".al-croix", a).addEventListener("click", () => fermerAlerte());
    $(".al-croix", a).setAttribute("aria-label", window.t("ch_fermer"));
    $(".al-details", a).addEventListener("click", () => {
      fermerAlerte();
      window.ouvrirFenetre?.("alertes");
      const li = $(`#ch-fil [data-id="${ev.id}"]`);
      li?.scrollIntoView({ block: "center", behavior: "smooth" });
      li?.classList.add("surligne");
      setTimeout(() => li?.classList.remove("surligne"), 2000);
    });
    a.addEventListener("click", (e) => { if (e.target === a) fermerAlerte(); });
    document.body.append(a);
    ouverte = a;
    if (ev.ambiance) document.body.dataset.ambiance = ev.ambiance;
    window.glitchEcran?.("neige"); setTimeout(() => window.glitchEcran?.("rvb"), 150);
    Images.afficher($(".al-image", a), ev.image, tx.titre);
    $(".al-fermer", a).focus();
    // Traduction API pendant que l'alerte s'affiche
    textesTraduits(ev).then((t) => {
      if (ouverte !== a) return;
      $(".al-titre", a).textContent = t.titre; $(".al-texte", a).textContent = t.texte;
      ul.replaceChildren(...t.chiffres.map((c) => elt("li", null, c)));
    });
  }
  function fermerAlerte(rendreFocus = true) {
    if (!ouverte) return;
    ouverte.remove(); ouverte = null;
    delete document.body.dataset.ambiance;
    if (rendreFocus) focusAvant?.focus?.();
  }

  // ---------- Lecture automatique ----------
  function basculerLecture() {
    if (lecture) { clearInterval(lecture); lecture = null; construireFiltres(); return; }
    const liste = visibles();
    let i = 0;
    const etape = () => {
      if (ouverte || document.hidden) return; // on attend que l'alerte soit fermée (et que l'onglet soit visible)
      if (i >= liste.length) { clearInterval(lecture); lecture = null; construireFiltres(); return; }
      const ev = liste[i++];
      const li = $(`#ch-fil [data-id="${ev.id}"]`);
      li?.scrollIntoView({ block: "center", behavior: "smooth" });
      if (ev.gravite !== "info" && alertesActives) setTimeout(() => ouvrirAlerte(ev, true), 500);
    };
    lecture = setInterval(etape, 2600);
    etape();
    construireFiltres();
  }

  // Utilisé par le portail temporel (globe) pour déclencher une alerte en traversant une année charnière
  window.EVENEMENTS_CHRONO = EVENEMENTS;
  window.ouvrirAlerteChrono = (id, forcer = false) => { const ev = EVENEMENTS.find((e) => e.id === id); if (ev) ouvrirAlerte(ev, forcer); };
  window.textesEvenement = textesTraduits;

  document.addEventListener("DOMContentLoaded", () => {
    if (!$("#fen-alertes")) return;
    construireFiltres();
    afficherFil();
    $("#ch-annee").addEventListener("change", (e) => { filtreAnnee = e.target.value; afficherFil(); });
    $("#ch-toggle").addEventListener("click", () => { alertesActives = !alertesActives; ecrire("alertes-actives", alertesActives ? "1" : "0"); construireFiltres(); });
    $("#ch-rejouer").addEventListener("click", () => {
      dejaVues.clear();
      alertesActives = true; ecrire("alertes-actives", "1");
      if (lecture) basculerLecture();
      basculerLecture();
    });
    $("#ch-lecture").addEventListener("click", basculerLecture);
    document.addEventListener("keydown", (e) => { if (e.key === "Escape" && ouverte) { e.stopPropagation(); fermerAlerte(); } }, true);
    document.addEventListener("langue", () => { construireFiltres(); afficherFil(); });
  });
})();
