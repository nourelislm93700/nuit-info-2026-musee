// Musée enrichi : voix (lecture à haute voix + commandes vocales), visite guidée illustrée,
// salles du passé et du futur avec photos et galerie d'événements, galerie des smartphones (2007 → aujourd'hui).
// S'appuie sur : js/app.js (visite, salles), js/images.js (photos libres + crédits), js/evenements.js, js/chronologie.js, js/os.js.
// Voix : Web Speech API du navigateur (aucun service externe). Les commandes vocales marchent dans Chrome et Edge.

const TRADUCTIONS_MUSEE_PLUS = {
  fr: { mp_ecouter: "🔊 Écouter", mp_stop: "■ Stop", mp_auto: "▶ Visite automatique", mp_pause: "⏸ Pause", mp_micro: "🎙️ Parler au musée", mp_ecoute: "🎙️ J'écoute…", mp_aide_voix: "Dites par exemple : « suivant », « précédent », « lis », « stop », « salle du futur », « salle du passé », « casino », « ville », « année 2020 ».", mp_non_compris: "Je n'ai pas compris : « {t} »", mp_pas_micro: "Les commandes vocales ne sont pas disponibles dans ce navigateur (essayez Chrome ou Edge).", mp_annee: "Cette année-là dans le monde", mp_galerie_passe: "Galerie : 20 ans d'événements réels", mp_galerie_futur: "Galerie : les projections 2027–2046", mp_tout: "Tout", mp_base: "D'après : {b}", mp_tel_titre: "Les smartphones, de 2007 à aujourd'hui", mp_tel_desc: "Photos réelles, libres de droits, avec leurs crédits.", mp_lu: "Lecture : {t}" },
  en: { mp_ecouter: "🔊 Listen", mp_stop: "■ Stop", mp_auto: "▶ Automatic tour", mp_pause: "⏸ Pause", mp_micro: "🎙️ Talk to the museum", mp_ecoute: "🎙️ Listening…", mp_aide_voix: "Say for example: “next”, “previous”, “read”, “stop”, “future room”, “past room”, “casino”, “city”, “year 2020”.", mp_non_compris: "I didn't understand: “{t}”", mp_pas_micro: "Voice commands are not available in this browser (try Chrome or Edge).", mp_annee: "That year in the world", mp_galerie_passe: "Gallery: 20 years of real events", mp_galerie_futur: "Gallery: projections 2027–2046", mp_tout: "All", mp_base: "Based on: {b}", mp_tel_titre: "Smartphones, from 2007 to today", mp_tel_desc: "Real, free-to-use photos, with their credits.", mp_lu: "Reading: {t}" },
  ar: { mp_ecouter: "🔊 استمع", mp_stop: "■ إيقاف", mp_auto: "▶ جولة تلقائية", mp_pause: "⏸ إيقاف مؤقت", mp_micro: "🎙️ تحدّث إلى المتحف", mp_ecoute: "🎙️ أستمع…", mp_aide_voix: "قل مثلًا: « التالي »، « السابق »، « اقرأ »، « توقف »، « قاعة المستقبل »، « قاعة الماضي »، « سنة 2020 ».", mp_non_compris: "لم أفهم: « {t} »", mp_pas_micro: "الأوامر الصوتية غير متاحة في هذا المتصفح (جرّب Chrome أو Edge).", mp_annee: "في تلك السنة حول العالم", mp_galerie_passe: "معرض: 20 عامًا من الأحداث الحقيقية", mp_galerie_futur: "معرض: إسقاطات 2027–2046", mp_tout: "الكل", mp_base: "استنادًا إلى: {b}", mp_tel_titre: "الهواتف الذكية من 2007 حتى اليوم", mp_tel_desc: "صور حقيقية حرة الاستخدام مع ذكر أصحابها.", mp_lu: "قراءة: {t}" },
  zh: { mp_ecouter: "🔊 收听", mp_stop: "■ 停止", mp_auto: "▶ 自动导览", mp_pause: "⏸ 暂停", mp_micro: "🎙️ 和博物馆说话", mp_ecoute: "🎙️ 正在听…", mp_aide_voix: "例如说：“下一个”“上一个”“朗读”“停止”“未来展厅”“过去展厅”“2020 年”。", mp_non_compris: "我没听懂：“{t}”", mp_pas_micro: "此浏览器不支持语音命令（请试试 Chrome 或 Edge）。", mp_annee: "这一年的世界", mp_galerie_passe: "画廊：20 年真实事件", mp_galerie_futur: "画廊：2027–2046 年预测", mp_tout: "全部", mp_base: "依据：{b}", mp_tel_titre: "智能手机：从 2007 年到今天", mp_tel_desc: "真实、可自由使用的照片，并注明作者。", mp_lu: "朗读：{t}" },
  es: { mp_ecouter: "🔊 Escuchar", mp_stop: "■ Parar", mp_auto: "▶ Visita automática", mp_pause: "⏸ Pausa", mp_micro: "🎙️ Hablar con el museo", mp_ecoute: "🎙️ Escuchando…", mp_aide_voix: "Di por ejemplo: «siguiente», «anterior», «lee», «para», «sala del futuro», «sala del pasado», «año 2020».", mp_non_compris: "No he entendido: «{t}»", mp_pas_micro: "Los comandos de voz no están disponibles en este navegador (prueba Chrome o Edge).", mp_annee: "Ese año en el mundo", mp_galerie_passe: "Galería: 20 años de acontecimientos reales", mp_galerie_futur: "Galería: proyecciones 2027–2046", mp_tout: "Todo", mp_base: "Según: {b}", mp_tel_titre: "Los smartphones, de 2007 a hoy", mp_tel_desc: "Fotos reales y libres, con sus créditos.", mp_lu: "Leyendo: {t}" },
  it: { mp_ecouter: "🔊 Ascolta", mp_stop: "■ Stop", mp_auto: "▶ Visita automatica", mp_pause: "⏸ Pausa", mp_micro: "🎙️ Parla al museo", mp_ecoute: "🎙️ Ascolto…", mp_aide_voix: "Dì per esempio: «avanti», «indietro», «leggi», «stop», «sala del futuro», «sala del passato», «anno 2020».", mp_non_compris: "Non ho capito: «{t}»", mp_pas_micro: "I comandi vocali non sono disponibili in questo browser (prova Chrome o Edge).", mp_annee: "Quell'anno nel mondo", mp_galerie_passe: "Galleria: 20 anni di eventi reali", mp_galerie_futur: "Galleria: proiezioni 2027–2046", mp_tout: "Tutto", mp_base: "Secondo: {b}", mp_tel_titre: "Gli smartphone, dal 2007 a oggi", mp_tel_desc: "Foto reali e libere, con i loro crediti.", mp_lu: "Lettura: {t}" },
  pt: { mp_ecouter: "🔊 Ouvir", mp_stop: "■ Parar", mp_auto: "▶ Visita automática", mp_pause: "⏸ Pausa", mp_micro: "🎙️ Falar com o museu", mp_ecoute: "🎙️ Ouvindo…", mp_aide_voix: "Diga por exemplo: «próximo», «anterior», «leia», «pare», «sala do futuro», «sala do passado», «ano 2020».", mp_non_compris: "Não entendi: «{t}»", mp_pas_micro: "Os comandos de voz não estão disponíveis neste navegador (experimente o Chrome ou o Edge).", mp_annee: "Naquele ano no mundo", mp_galerie_passe: "Galeria: 20 anos de acontecimentos reais", mp_galerie_futur: "Galeria: projeções 2027–2046", mp_tout: "Tudo", mp_base: "Segundo: {b}", mp_tel_titre: "Os smartphones, de 2007 até hoje", mp_tel_desc: "Fotos reais e livres, com os créditos.", mp_lu: "Lendo: {t}" },
};
for (const [langue, textes] of Object.entries(TRADUCTIONS_MUSEE_PLUS)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

// ---------- Voix : lecture et commandes ----------
window.Voix = (function () {
  const CODES = { fr: "fr-FR", en: "en-US", ar: "ar-SA", zh: "zh-CN", es: "es-ES", it: "it-IT", pt: "pt-PT" };
  const langue = () => window.langueCourante?.() || "fr";
  const synth = window.speechSynthesis;
  const Reco = window.SpeechRecognition || window.webkitSpeechRecognition;
  function voixPour(code) {
    const toutes = synth?.getVoices() || [];
    return toutes.find((v) => v.lang === code) || toutes.find((v) => v.lang?.startsWith(code.slice(0, 2)));
  }
  function parler(texte, fin) {
    if (!synth || !texte) { fin?.(); return; }
    synth.cancel();
    const u = new SpeechSynthesisUtterance(texte);
    u.lang = CODES[langue()] || "fr-FR";
    const v = voixPour(u.lang); if (v) u.voice = v;
    u.rate = 1; u.pitch = 1;
    u.onend = () => fin?.(); u.onerror = () => fin?.();
    synth.speak(u);
  }
  const taire = () => synth?.cancel();
  const parle = () => !!synth?.speaking;
  function ecouter(surTexte, surFin) {
    if (!Reco) return false;
    const r = new Reco();
    r.lang = CODES[langue()] || "fr-FR"; r.interimResults = false; r.maxAlternatives = 3;
    r.onresult = (e) => surTexte([...e.results[0]].map((a) => a.transcript.toLowerCase().trim()));
    r.onend = () => surFin?.(); r.onerror = () => surFin?.();
    r.start();
    return true;
  }
  return { parler, taire, parle, ecouter, disponible: !!Reco };
})();

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const T = (k) => (window.t ? window.t(k) : k);
  const tr = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, b), T(k));
  const langue = () => window.langueCourante?.() || "fr";
  const elt = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const bouton = (cls, txt, fn) => { const b = elt("button", "btn " + (cls || ""), txt); b.type = "button"; if (fn) b.addEventListener("click", fn); return b; };
  const evs = () => window.EVENEMENTS_DONNEES || [];
  const texteEv = (ev) => (langue() === "fr" ? ev.fr : ev.en);

  // Photo de chaque œuvre du musée (recherche de photos libres sur Wikimedia Commons, puis Openverse)
  const PHOTOS_OEUVRES = {
    smartphone: { commons: "File:First iPhone Macworld 2007 DSCF1286.agr.jpg", requete: "original iPhone 2007" },
    higgs: { commons: "File:CERN LHC ATLAS Detector.jpg", requete: "ATLAS detector CERN" },
    crispr: { requete: "CRISPR Cas9 protein" }, fusee: { requete: "Falcon 9 first stage landing" },
    "accord-paris": { commons: "File:COP21 Climate Negotiations.jpg", requete: "COP21 Paris" },
    "trou-noir": { commons: "File:Black hole - Messier 87.jpg", requete: "M87 black hole" },
    arnm: { commons: "File:Solo-mrna-vaccine-5.jpg", requete: "mRNA vaccine" }, alphafold: { requete: "protein structure ribbon" },
    webb: { commons: "File:James Webb Primary Mirror.jpg", requete: "James Webb Space Telescope" }, "fusion-nif": { requete: "National Ignition Facility" },
    traducteur: { requete: "people talking languages" }, reparation: { requete: "repair electronics workshop" }, "fusion-reseau": { requete: "ITER tokamak" },
    "vaccin-grippe": { requete: "influenza vaccine" }, "villes-forets": { requete: "Bosco Verticale Milan" }, ocean: { requete: "coral reef fish" },
  };
  const photo = (conteneur, demande, alt) => window.Images?.afficher(conteneur, demande, alt);

  // ---------- 1. Visite guidée : photo, voix, visite automatique, contexte de l'année ----------
  let auto = false, minuteurAuto = null;
  function oeuvreCourante() {
    const titre = $("#guide-titre")?.textContent;
    return (window.OEUVRES || []).find((o) => (window.tTitre ? window.tTitre(o) : o.titre) === titre || o.titre === titre)
      || (window.OEUVRES || []).find((o) => String(o.annee) === $("#guide-arche-annee")?.textContent);
  }
  function lireGuide(fin) {
    const t = `${$("#guide-annee")?.textContent}. ${$("#guide-titre")?.textContent}. ${$("#guide-texte")?.textContent}`;
    $(".mp-etat-voix") && ($(".mp-etat-voix").textContent = tr("mp_lu", { t: $("#guide-titre").textContent }));
    window.Voix.parler(t, fin);
  }
  function etapeAuto() {
    if (!auto) return;
    lireGuide(() => {
      if (!auto) return;
      const suiv = $("#guide-suiv");
      minuteurAuto = setTimeout(() => { if (!auto) return; if (suiv.disabled) { arreterAuto(); return; } suiv.click(); etapeAuto(); }, 900);
    });
  }
  function arreterAuto() { auto = false; clearTimeout(minuteurAuto); window.Voix.taire(); const b = $(".mp-auto"); if (b) b.textContent = T("mp_auto"); }
  function majVisite() {
    const o = oeuvreCourante();
    const cadre = $(".mp-photo-guide");
    if (o && cadre) photo(cadre, PHOTOS_OEUVRES[o.id] || { requete: o.titre }, o.titre);
    const z = $(".mp-annee");
    if (!z || !o) return;
    z.replaceChildren(elt("h4", null, `${T("mp_annee")} · ${o.annee}`));
    const liste = evs().filter((e) => e.annee === o.annee);
    const ul = elt("ul");
    for (const ev of liste) {
      const li = elt("li");
      const b = bouton("mp-lien", texteEv(ev).titre, () => window.montrerEvenement?.(ev.id));
      li.append(b); ul.append(li);
    }
    if (!liste.length) ul.append(elt("li", null, "—"));
    z.append(ul);
  }
  function enrichirVisite() {
    const guide = $("#guide");
    if (!guide || $(".mp-photo-guide")) return;
    const cadre = elt("div", "mp-photo-guide");
    guide.prepend(cadre);
    const barre = elt("div", "mp-voix");
    barre.append(
      bouton("mp-ecouter", T("mp_ecouter"), () => { arreterAuto(); lireGuide(); }),
      bouton("", T("mp_stop"), arreterAuto),
      bouton("btn-primary mp-auto", T("mp_auto"), (e) => { if (auto) { arreterAuto(); return; } auto = true; e.target.textContent = T("mp_pause"); etapeAuto(); }),
      boutonMicro(),
      elt("span", "mp-etat-voix"),
    );
    guide.after(barre, elt("div", "mp-annee"));
    new MutationObserver(majVisite).observe($("#guide-titre"), { childList: true, characterData: true, subtree: true });
    majVisite();
  }

  // ---------- Commandes vocales (partout) ----------
  function boutonMicro() {
    const b = bouton("mp-micro", T("mp_micro"), () => {
      if (!window.Voix.disponible) { annoncer(T("mp_pas_micro")); return; }
      b.textContent = T("mp_ecoute"); b.classList.add("ecoute");
      window.Voix.ecouter(executer, () => { b.textContent = T("mp_micro"); b.classList.remove("ecoute"); });
    });
    b.title = T("mp_aide_voix");
    return b;
  }
  function annoncer(msg) {
    const t = elt("div", "toast", msg); t.setAttribute("role", "status"); document.body.append(t);
    setTimeout(() => t.classList.add("part"), 3200); setTimeout(() => t.remove(), 3800);
  }
  // Mots-clés reconnus en plusieurs langues
  const COMMANDES = [
    [/suivant|next|siguiente|avanti|pr[oó]ximo|التالي|下一/, () => { window.ouvrirFenetre?.("visite"); $("#guide-suiv")?.click(); lireGuide(); }],
    [/pr[ée]c[ée]dent|previous|back|anterior|indietro|السابق|上一/, () => { window.ouvrirFenetre?.("visite"); $("#guide-prec")?.click(); lireGuide(); }],
    [/stop|arr[êe]te|tais|para|pare|توقف|停/, () => arreterAuto()],
    [/lis|lire|read|lee|leggi|leia|اقرأ|朗读|读/, () => lireGuide()],
    [/futur|future|futuro|المستقبل|未来/, () => window.ouvrirFenetre?.("futur")],
    [/pass[ée]|past|pasado|passato|passado|الماضي|过去/, () => window.ouvrirFenetre?.("passe")],
    [/casino|cassino|كازينو|赌场/, () => window.ouvrirFenetre?.("casino")],
    [/ville|city|ciudad|citt[àa]|cidade|مدينة|城市|gta/, () => window.ouvrirVille3D?.()],
    [/visite|tour|visita|جولة|导览/, () => { window.ouvrirFenetre?.("visite"); }],
    [/t[ée]l[ée]phone|smartphone|phone|iphone|هاتف|手机/, () => window.ouvrirFenetre?.("smartphone")],
    [/fil|monde|world|feed|actu/, () => window.ouvrirFenetre?.("alertes")],
  ];
  function executer(phrases) {
    for (const p of phrases) {
      const annee = p.match(/(20[0-4]\d)/);
      if (annee) {
        const a = +annee[1], ev = evs().find((e) => e.annee === a);
        const o = (window.OEUVRES || []).find((x) => x.annee === a);
        if (o) { window.allerOeuvre?.(o.id); setTimeout(lireGuide, 300); return; }
        if (ev) { window.montrerEvenement?.(ev.id); window.Voix.parler(`${a}. ${texteEv(ev).titre}. ${texteEv(ev).texte}`); return; }
      }
      for (const [motif, action] of COMMANDES) if (motif.test(p)) { action(); return; }
    }
    annoncer(tr("mp_non_compris", { t: phrases[0] || "…" }));
  }

  // ---------- 2. Salles : photos sur les cartels + galerie d'événements filtrable ----------
  const CATS = ["sante", "tech", "climat", "science", "economie", "societe"];
  function enrichirSalle(idCartels, futur) {
    const conteneur = document.getElementById(idCartels);
    if (!conteneur) return;
    const decorer = () => {
      conteneur.querySelectorAll(".cartel").forEach((c) => {
        if (c.dataset.mp) return; c.dataset.mp = "1";
        const titre = c.querySelector("h3")?.textContent;
        const o = (window.OEUVRES || []).find((x) => (window.tTitre ? window.tTitre(x) : x.titre) === titre);
        const visuel = c.querySelector(".cartel-visuel");
        if (o && visuel) {
          const cadre = elt("div", "mp-photo-cartel"); visuel.append(cadre);
          photo(cadre, PHOTOS_OEUVRES[o.id] || { requete: o.titre }, titre);
          c.querySelector(".cartel-corps")?.append(bouton("mp-ecouter-cartel", T("mp_ecouter"), () => window.Voix.parler(`${o.annee}. ${titre}. ${c.querySelector("p")?.textContent || ""}`)));
        }
      });
    };
    new MutationObserver(decorer).observe(conteneur, { childList: true });
    decorer();
    // galerie des événements de la période
    const galerie = elt("section", "mp-galerie");
    conteneur.after(galerie);
    let filtre = "tout";
    const rendre = () => {
      const liste = evs().filter((e) => (futur ? e.projection : !e.projection) && (filtre === "tout" || e.categorie === filtre)).sort((a, b) => a.annee - b.annee);
      galerie.replaceChildren(elt("h3", null, T(futur ? "mp_galerie_futur" : "mp_galerie_passe")));
      const filtres = elt("div", "mp-filtres");
      for (const c of ["tout", ...CATS]) {
        const b = bouton("mp-filtre" + (c === filtre ? " actif" : ""), c === "tout" ? T("mp_tout") : T("c_" + c), () => { filtre = c; rendre(); });
        b.setAttribute("aria-pressed", String(c === filtre)); filtres.append(b);
      }
      galerie.append(filtres);
      const grille = elt("div", "mp-grille");
      for (const ev of liste) {
        const tx = texteEv(ev);
        const carte = elt("article", "mp-carte " + (ev.projection ? "projection" : ev.gravite));
        const img = elt("div", "mp-carte-img");
        carte.append(img, elt("span", "mp-carte-annee", String(ev.annee)), elt("h4", null, tx.titre), elt("p", null, tx.texte));
        if (ev.base) carte.append(elt("p", "mp-base", tr("mp_base", { b: ev.base })));
        const actions = elt("div", "mp-carte-actions");
        actions.append(bouton("", "🔊", () => window.Voix.parler(`${ev.annee}. ${tx.titre}. ${tx.texte}`)), bouton("", "↗", () => window.montrerEvenement?.(ev.id)));
        carte.append(actions);
        // la photo n'est cherchée que quand la carte devient visible
        new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); photo(img, ev.image || { requete: tx.titre }, tx.titre); } }).observe(carte);
        // effet 3D : la carte s'incline vers la souris
        carte.addEventListener("pointermove", (e) => { const r = carte.getBoundingClientRect(); carte.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`); carte.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 12}deg`); });
        carte.addEventListener("pointerleave", () => { carte.style.setProperty("--rx", "0deg"); carte.style.setProperty("--ry", "0deg"); });
        grille.append(carte);
      }
      galerie.append(grille);
    };
    rendre();
    document.addEventListener("langue", rendre);
  }

  // ---------- 3. Smartphone_2007 : galerie de vrais smartphones ----------
  const TELEPHONES = [
    { annee: 2007, nom: "iPhone (1re génération)", demande: { commons: "File:First iPhone Macworld 2007 DSCF1286.agr.jpg", requete: "original iPhone 2007" }, fr: "Présenté le 9 janvier 2007 : écran tactile, un seul bouton, pas de clavier.", en: "Unveiled on 9 January 2007: touchscreen, a single button, no keyboard." },
    { annee: 2008, nom: "iPhone 3G", demande: { requete: "iPhone 3G" }, fr: "Arrivée de l'App Store en juillet 2008 : les applications changent tout.", en: "The App Store opens in July 2008: apps change everything." },
    { annee: 2008, nom: "HTC Dream (T-Mobile G1)", demande: { requete: "HTC Dream T-Mobile G1" }, fr: "Le premier téléphone Android, sorti en octobre 2008.", en: "The first Android phone, released in October 2008." },
    { annee: 2010, nom: "iPhone 4", demande: { requete: "iPhone 4" }, fr: "Écran « Retina » très fin et caméra avant pour les appels vidéo.", en: "Very sharp “Retina” screen and a front camera for video calls." },
    { annee: 2014, nom: "iPhone 6", demande: { requete: "iPhone 6" }, fr: "Les écrans grandissent : le téléphone devient l'écran principal de beaucoup de gens.", en: "Screens get bigger: the phone becomes many people's main screen." },
    { annee: 2017, nom: "iPhone X", demande: { requete: "iPhone X" }, fr: "Plus de bouton d'accueil : on déverrouille avec son visage.", en: "No more home button: you unlock it with your face." },
    { annee: 2023, nom: "iPhone 15", demande: { requete: "iPhone 15" }, fr: "Prise USB-C, imposée par une règle européenne sur les chargeurs.", en: "USB-C port, required by a European rule on chargers." },
  ];
  function galerieTelephones() {
    const scrolly = $("#scrolly");
    if (!scrolly || $(".mp-tel")) return;
    const s = elt("section", "mp-tel");
    const rendre = () => {
      s.replaceChildren(elt("h3", null, T("mp_tel_titre")), elt("p", "mp-tel-desc", T("mp_tel_desc")));
      const frise = elt("div", "mp-tel-frise");
      for (const tph of TELEPHONES) {
        const c = elt("article", "mp-tel-carte");
        const img = elt("div", "mp-tel-img");
        c.append(img, elt("span", "mp-carte-annee", String(tph.annee)), elt("h4", null, tph.nom), elt("p", null, langue() === "fr" ? tph.fr : tph.en));
        new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); photo(img, tph.demande, tph.nom); } }, { root: scrolly }).observe(c);
        frise.append(c);
      }
      s.append(frise);
    };
    rendre();
    scrolly.append(s);
    document.addEventListener("langue", rendre);
  }

  // Bouton micro global dans la barre des tâches
  function microBarre() {
    const barre = document.querySelector(".barre-taches");
    if (!barre || $(".mp-micro-barre")) return;
    const b = bouton("mp-micro-barre", "🎙️", () => {
      if (!window.Voix.disponible) { annoncer(T("mp_pas_micro")); return; }
      b.classList.add("ecoute"); annoncer(T("mp_aide_voix"));
      window.Voix.ecouter(executer, () => b.classList.remove("ecoute"));
    });
    b.setAttribute("aria-label", T("mp_micro")); b.title = T("mp_aide_voix");
    const zone = barre.querySelector(".zone-notif");
    zone ? zone.prepend(b) : barre.append(b);
  }

  document.addEventListener("DOMContentLoaded", () => {
    // app.js construit la visite et les salles de façon asynchrone : on attend qu'elles soient prêtes
    const pret = () => document.querySelector("#guide-titre")?.textContent;
    const demarrer = () => {
      enrichirVisite();
      enrichirSalle("cartels-passe", false);
      enrichirSalle("cartels-futur", true);
      galerieTelephones();
      microBarre();
    };
    if (pret()) demarrer();
    else { const o = new MutationObserver(() => { if (pret()) { o.disconnect(); demarrer(); } }); o.observe(document.getElementById("guide-titre") || document.body, { childList: true, subtree: true, characterData: true }); }
    document.addEventListener("langue", () => { arreterAuto(); });
    // couper la voix quand on ferme la visite
    document.addEventListener("click", (e) => { if (e.target.closest("#fen-visite [data-fermer]")) arreterAuto(); });
  });
})();

// Menu Démarrer : une petite icône devant chaque ligne (copie de l'icône du bureau correspondante).
// Le texte passe dans un <span data-i18n> pour que le changement de langue ne supprime pas l'icône.
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("#menu-demarrer li button").forEach((b) => {
    if (b.querySelector("svg")) return;
    const source = document.querySelector(b.dataset.ouvrir ? `.icone[data-ouvrir="${b.dataset.ouvrir}"] svg` : b.hasAttribute("data-ville3d") ? ".icone[data-ville3d] svg" : null);
    const texte = document.createElement("span");
    texte.textContent = b.textContent;
    if (b.dataset.i18n) { texte.dataset.i18n = b.dataset.i18n; b.removeAttribute("data-i18n"); }
    b.replaceChildren();
    if (source) { const ic = source.cloneNode(true); ic.setAttribute("aria-hidden", "true"); ic.classList.add("md-icone"); b.append(ic); }
    else b.append(Object.assign(document.createElement("span"), { className: "md-icone md-vide" }));
    b.append(texte);
  });
});
