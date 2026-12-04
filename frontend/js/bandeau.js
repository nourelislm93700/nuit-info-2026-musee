// Bandeau d'actualités en bas de l'écran, façon cours de la Bourse.
// Remplace les alertes plein écran : les grands événements 2006–2026 défilent en continu,
// mêlés à des données en direct (population mondiale, séismes USGS des dernières 24 h, position de l'ISS).
// Un clic sur une nouvelle ouvre le fil du monde sur l'événement. Le portail temporel y pousse des « FLASH ».
// Sobriété : défilement en CSS (composité par le GPU), mises à jour en direct seulement onglet visible.

const TRADUCTIONS_BANDEAU = {
  fr: { bd_aria: "Fil d'actualités", bd_direct: "EN DIRECT", bd_pop: "Humains vivants", bd_seisme: "Séisme", bd_iss: "ISS", bd_pause: "Mettre le bandeau en pause", bd_reprendre: "Relancer le bandeau", bd_flash: "FLASH", bd_il_y_a: "il y a {n} h", bd_fermer: "Masquer le bandeau" },
  en: { bd_aria: "News ticker", bd_direct: "LIVE", bd_pop: "Humans alive", bd_seisme: "Earthquake", bd_iss: "ISS", bd_pause: "Pause the ticker", bd_reprendre: "Resume the ticker", bd_flash: "FLASH", bd_il_y_a: "{n} h ago", bd_fermer: "Hide the ticker" },
  ar: { bd_aria: "شريط الأخبار", bd_direct: "مباشر", bd_pop: "البشر الأحياء", bd_seisme: "زلزال", bd_iss: "محطة الفضاء", bd_pause: "إيقاف الشريط مؤقتًا", bd_reprendre: "استئناف الشريط", bd_flash: "عاجل", bd_il_y_a: "منذ {n} س", bd_fermer: "إخفاء الشريط" },
  zh: { bd_aria: "新闻滚动条", bd_direct: "直播", bd_pop: "在世人口", bd_seisme: "地震", bd_iss: "国际空间站", bd_pause: "暂停滚动条", bd_reprendre: "继续滚动", bd_flash: "快讯", bd_il_y_a: "{n} 小时前", bd_fermer: "隐藏滚动条" },
  es: { bd_aria: "Cinta de noticias", bd_direct: "EN DIRECTO", bd_pop: "Humanos vivos", bd_seisme: "Terremoto", bd_iss: "EEI", bd_pause: "Pausar la cinta", bd_reprendre: "Reanudar la cinta", bd_flash: "ÚLTIMA HORA", bd_il_y_a: "hace {n} h", bd_fermer: "Ocultar la cinta" },
  it: { bd_aria: "Barra delle notizie", bd_direct: "IN DIRETTA", bd_pop: "Esseri umani in vita", bd_seisme: "Terremoto", bd_iss: "ISS", bd_pause: "Metti in pausa la barra", bd_reprendre: "Riprendi la barra", bd_flash: "FLASH", bd_il_y_a: "{n} h fa", bd_fermer: "Nascondi la barra" },
  pt: { bd_aria: "Faixa de notícias", bd_direct: "AO VIVO", bd_pop: "Seres humanos vivos", bd_seisme: "Terremoto", bd_iss: "ISS", bd_pause: "Pausar a faixa", bd_reprendre: "Retomar a faixa", bd_flash: "URGENTE", bd_il_y_a: "há {n} h", bd_fermer: "Ocultar a faixa" },
};
for (const [langue, textes] of Object.entries(TRADUCTIONS_BANDEAU)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const elt = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const langue = () => window.langueCourante?.() || "fr";
  const nb = (n, d = 0) => n.toLocaleString(langue(), { maximumFractionDigits: d, minimumFractionDigits: d });
  const lire = (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } };
  const ecrire = (k, v) => { try { localStorage.setItem(k, v); } catch { /* indisponible */ } };
  const FLECHE = { critique: "▼", majeure: "◆", info: "▲" };
  const VITESSE = 70; // pixels par seconde

  let actif = lire("bandeau-actif", "1") === "1";
  let enPause = false;
  let seismes = [], iss = null, flashs = [];
  let racine, piste;

  // ---------- Contenu ----------
  async function nouvellesEvenements() {
    const evs = window.EVENEMENTS_CHRONO || [];
    const traduits = await Promise.all(evs.map((ev) => (window.textesEvenement ? window.textesEvenement(ev) : Promise.resolve(langue() === "fr" ? ev.fr : ev.en)).catch(() => ev.en)));
    return evs.map((ev, i) => ({ type: "evenement", id: ev.id, gravite: ev.gravite, annee: ev.annee, projection: ev.projection, fleche: ev.projection ? "◇" : undefined, titre: traduits[i].titre, detail: traduits[i].chiffres?.[0] || "" }));
  }

  function article(n, copie) {
    const b = elt(n.id ? "button" : "span", `bd-item ${n.gravite || "info"}${n.type === "flash" ? " flash" : ""}${n.projection ? " projection" : ""}`);
    if (n.id) { b.type = "button"; b.dataset.id = n.id; }
    if (copie) { b.setAttribute("aria-hidden", "true"); b.tabIndex = -1; }
    if (n.type === "flash") b.append(elt("span", "bd-etiquette", window.t("bd_flash")));
    b.append(elt("span", "bd-fleche", n.fleche || FLECHE[n.gravite] || "▲"));
    if (n.annee) b.append(elt("b", "bd-annee", String(n.annee)));
    if (n.projection) b.append(elt("span", "bd-projection", window.t("ch_projection")));
    b.append(elt("span", "bd-titre", n.titre));
    if (n.valeur) { const v = elt("span", "bd-valeur", n.valeur); if (n.classeValeur) v.classList.add(n.classeValeur); b.append(v); }
    if (n.detail) b.append(elt("span", "bd-detail", n.detail));
    return b;
  }

  function nouvellesDirect() {
    const liste = [];
    const pop = $("#pop-vivants")?.textContent;
    liste.push({ type: "direct", gravite: "info", fleche: "●", titre: window.t("bd_pop"), valeur: pop && pop !== "…" ? pop : "…", classeValeur: "bd-pop" });
    for (const s of seismes) {
      const h = Math.max(0, Math.round((Date.now() - s.quand) / 36e5));
      liste.push({ type: "direct", gravite: s.mag >= 6 ? "critique" : "majeure", fleche: "≋", titre: `${window.t("bd_seisme")} M${nb(s.mag, 1)}`, detail: `${s.lieu} · ${window.t("bd_il_y_a").replace("{n}", h)}` });
    }
    if (iss) liste.push({ type: "direct", gravite: "info", fleche: "🛰", titre: window.t("bd_iss"), valeur: `${nb(iss.lat, 1)}°, ${nb(iss.lon, 1)}°`, classeValeur: "bd-iss", detail: `${nb(iss.vitesse)} km/h` });
    return liste;
  }

  let evenements = [];
  function rendre() {
    if (!piste) return;
    // Ordre : flashs, direct, puis événements entrecoupés de données en direct
    const direct = nouvellesDirect();
    const liste = [...flashs, ...direct.slice(0, 1)];
    evenements.forEach((e, i) => { liste.push(e); if (i % 4 === 3 && direct[1 + Math.floor(i / 4)]) liste.push(direct[1 + Math.floor(i / 4)]); });
    liste.push(...direct.slice(1 + Math.ceil(evenements.length / 4)));
    const moitie = (copie) => { const d = elt("div", "bd-moitie"); liste.forEach((n) => d.append(article(n, copie))); return d; };
    piste.replaceChildren(moitie(false), moitie(true));
    // Durée proportionnelle à la longueur : même vitesse quel que soit le contenu
    requestAnimationFrame(() => {
      const l = piste.firstElementChild?.getBoundingClientRect().width || 1000;
      piste.style.setProperty("--duree", `${Math.round(l / VITESSE)}s`);
    });
  }

  // Valeurs en direct mises à jour sans tout reconstruire (le défilement ne saute pas)
  function majValeurs() {
    const pop = $("#pop-vivants")?.textContent;
    if (pop && pop !== "…") piste?.querySelectorAll(".bd-pop").forEach((e) => { e.textContent = pop; });
    if (iss) piste?.querySelectorAll(".bd-iss").forEach((e) => { e.textContent = `${nb(iss.lat, 1)}°, ${nb(iss.lon, 1)}°`; });
  }

  // ---------- Données en direct ----------
  async function chargerSeismes() {
    try {
      const j = await (await fetch("https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson")).json();
      seismes = j.features.sort((a, b) => b.properties.mag - a.properties.mag).slice(0, 4)
        .map((f) => ({ mag: f.properties.mag, lieu: f.properties.place || "?", quand: f.properties.time }));
      rendre();
    } catch { /* hors ligne : le bandeau garde les événements */ }
  }
  async function chargerIss() {
    try {
      const d = await (await fetch("https://api.wheretheiss.at/v1/satellites/25544")).json();
      const premier = !iss;
      iss = { lat: d.latitude, lon: d.longitude, vitesse: d.velocity };
      if (premier) rendre(); else majValeurs();
    } catch { /* hors ligne */ }
  }

  // ---------- Commandes ----------
  function appliquerEtat() {
    document.body.classList.toggle("avec-bandeau", actif);
    racine.hidden = !actif;
    racine.classList.toggle("en-pause", enPause);
    const b = $(".bd-pause", racine);
    b.textContent = enPause ? "▶" : "⏸";
    b.setAttribute("aria-label", window.t(enPause ? "bd_reprendre" : "bd_pause"));
    b.setAttribute("aria-pressed", String(enPause));
    b.title = b.getAttribute("aria-label");
  }
  window.bandeauActif = () => actif;
  window.basculerBandeau = () => { actif = !actif; ecrire("bandeau-actif", actif ? "1" : "0"); appliquerEtat(); };

  // FLASH : nouvelle mise en tête du bandeau (utilisé par le portail temporel)
  window.flashActu = (id) => {
    const ev = evenements.find((e) => e.id === id);
    if (!ev) return;
    flashs = [{ ...ev, type: "flash" }];
    rendre();
    piste.style.animation = "none"; void piste.offsetWidth; piste.style.animation = "";
    racine.classList.remove("eclair"); void racine.offsetWidth; racine.classList.add("eclair");
    clearTimeout(window.flashActu.minuteur);
    window.flashActu.minuteur = setTimeout(() => { flashs = []; rendre(); }, 60000);
  };

  function libelles() {
    racine.setAttribute("aria-label", window.t("bd_aria"));
    $(".bd-direct", racine).textContent = "● " + window.t("bd_direct");
    $(".bd-fermer", racine).setAttribute("aria-label", window.t("bd_fermer"));
    $(".bd-fermer", racine).title = window.t("bd_fermer");
    appliquerEtat();
  }

  document.addEventListener("DOMContentLoaded", async () => {
    racine = elt("section", "bandeau");
    racine.innerHTML = '<span class="bd-direct"></span><div class="bd-fenetre"><div class="bd-piste"></div></div><button type="button" class="bd-pause"></button><button type="button" class="bd-fermer">×</button>';
    document.body.append(racine);
    piste = $(".bd-piste", racine);
    piste.dir = "ltr";
    libelles();
    racine.addEventListener("click", (e) => {
      const item = e.target.closest(".bd-item[data-id]");
      if (item) window.montrerEvenement?.(item.dataset.id);
    });
    $(".bd-pause", racine).addEventListener("click", () => { enPause = !enPause; appliquerEtat(); });
    $(".bd-fermer", racine).addEventListener("click", () => { window.basculerBandeau(); document.dispatchEvent(new Event("bandeau")); });

    evenements = await nouvellesEvenements();
    rendre();
    chargerSeismes();
    chargerIss();
    // Direct : population chaque seconde (simple lecture du compteur), ISS toutes les 30 s, séismes toutes les 15 min — onglet visible et bandeau affiché seulement
    setInterval(() => { if (!document.hidden && actif) majValeurs(); }, 1000);
    setInterval(() => { if (!document.hidden && actif) chargerIss(); }, 30000);
    setInterval(() => { if (!document.hidden && actif) chargerSeismes(); }, 15 * 60000);
    document.addEventListener("population-prete", rendre);
    document.addEventListener("langue", async () => { libelles(); evenements = await nouvellesEvenements(); rendre(); });
    addEventListener("resize", () => rendre());
  });
})();
