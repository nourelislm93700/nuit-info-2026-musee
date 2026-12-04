// Fond d'écran animé en 3D : un globe de points qui tourne, et un point lumineux par événement (2006–2046).
// Le globe se tourne tout seul vers chaque événement, année après année, et affiche son titre.
// Un clic sur un point ouvre l'événement dans le fil du monde. Aucune bibliothèque : canvas 2D + projection 3D maison.
// Données : js/evenements.js (lieux), js/population.js (positions des pays, quand elles sont chargées).
// Sobriété : 30 images/s au plus, arrêt onglet caché, version immobile si l'utilisateur demande moins d'animations.

(function () {
  const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const RAD = Math.PI / 180;
  const N_POINTS = 1100;          // points du globe
  const PAUSE_EVENEMENT = 4200;   // ms passées sur chaque événement
  const COULEURS = { critique: "255,107,142", majeure: "240,180,80", info: "120,230,170", projection: "110,200,255" };

  let toile, ctx, l = 0, h = 0, dpr = 1;
  let sphere = [], pays = [], etoiles = [];
  let evenements = [], textes = new Map();
  let rotation = 0, rotationCible = 0, inclinaison = 0.32;
  let indice = -1, depuis = 0, dernier = 0, survol = null;
  let marqueursEcran = [];

  // Points répartis régulièrement sur la sphère (spirale de Fibonacci)
  function construireSphere() {
    sphere = [];
    const or = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N_POINTS; i++) {
      const y = 1 - (i / (N_POINTS - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * or;
      sphere.push([Math.cos(a) * r, y, Math.sin(a) * r]);
    }
    etoiles = Array.from({ length: 140 }, () => [Math.random(), Math.random(), Math.random() * 1.2 + 0.2, Math.random() * Math.PI * 2]);
  }
  // latitude/longitude → point 3D unitaire
  const versXYZ = (lat, lng) => [Math.cos(lat * RAD) * Math.sin(lng * RAD), Math.sin(lat * RAD), Math.cos(lat * RAD) * Math.cos(lng * RAD)];

  function centre() { return { cx: l * (l > 900 ? 0.6 : 0.5), cy: h * 0.47, R: Math.min(l, h) * (l > 900 ? 0.36 : 0.32) }; }

  // Rotation autour de l'axe vertical puis inclinaison, puis projection en perspective
  function projeter(p, c) {
    const cr = Math.cos(rotation), sr = Math.sin(rotation);
    let x = p[0] * cr + p[2] * sr, z = -p[0] * sr + p[2] * cr, y = p[1];
    const ci = Math.cos(inclinaison), si = Math.sin(inclinaison);
    const y2 = y * ci - z * si; z = y * si + z * ci;
    const f = 3.2 / (3.2 - z);
    return { x: c.cx + x * c.R * f, y: c.cy - y2 * c.R * f, z, f };
  }

  function dimensionner() {
    const r = toile.getBoundingClientRect();
    dpr = Math.min(1.5, devicePixelRatio || 1);
    l = r.width; h = r.height;
    toile.width = Math.max(1, Math.round(l * dpr)); toile.height = Math.max(1, Math.round(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const titre = (ev) => textes.get(ev.id) || (window.langueCourante?.() === "fr" ? ev.fr.titre : ev.en.titre);
  async function traduireTitres() {
    textes = new Map();
    if (!window.textesEvenement) return;
    for (const ev of evenements) window.textesEvenement(ev).then((t) => textes.set(ev.id, t.titre)).catch(() => {});
  }

  // Passe à l'événement suivant et fait tourner le globe pour l'amener face à nous
  function suivant() {
    if (!evenements.length) return;
    indice = (indice + 1) % evenements.length;
    const ev = evenements[indice];
    let cible = -ev.lieu[1] * RAD;
    while (cible - rotation > Math.PI) cible -= 2 * Math.PI;
    while (cible - rotation < -Math.PI) cible += 2 * Math.PI;
    rotationCible = cible;
    depuis = performance.now();
  }

  function dessiner(t) {
    const c = centre();
    ctx.clearRect(0, 0, l, h);
    // Étoiles qui scintillent
    for (const s of etoiles) {
      const a = 0.25 + 0.35 * Math.sin(t / 900 + s[3]);
      ctx.fillStyle = `rgba(190,225,255,${a})`;
      ctx.fillRect(s[0] * l, s[1] * h, s[2], s[2]);
    }
    // Halo du globe
    const halo = ctx.createRadialGradient(c.cx, c.cy, c.R * 0.6, c.cx, c.cy, c.R * 1.35);
    halo.addColorStop(0, "rgba(60,170,255,0.10)"); halo.addColorStop(1, "rgba(60,170,255,0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(c.cx, c.cy, c.R * 1.35, 0, Math.PI * 2); ctx.fill();
    // Points du globe (plus lumineux devant)
    for (const p of sphere) {
      const q = projeter(p, c);
      const a = q.z > 0 ? 0.28 + q.z * 0.5 : 0.07;
      ctx.fillStyle = `rgba(130,200,255,${a})`;
      const s = q.z > 0 ? 1.6 * q.f : 1;
      ctx.fillRect(q.x - s / 2, q.y - s / 2, s, s);
    }
    // Pays (données de population) : points plus marqués, comme des continents
    for (const p of pays) {
      const q = projeter(p.v, c);
      if (q.z <= 0) continue;
      ctx.fillStyle = `rgba(170,240,220,${0.25 + q.z * 0.45})`;
      const s = Math.max(2, Math.min(5, p.taille)) * q.f;
      ctx.fillRect(q.x - s / 2, q.y - s / 2, s, s);
    }
    // Événements
    marqueursEcran = [];
    const actif = evenements[indice];
    for (const ev of evenements) {
      const q = projeter(ev.v, c);
      if (q.z <= -0.05) continue;
      const coul = COULEURS[ev.projection ? "projection" : ev.gravite] || COULEURS.info;
      const est = ev === actif || ev === survol;
      const pulse = (t / 1400 + ev.phase) % 1;
      const r0 = (est ? 5 : 3) * q.f;
      ctx.strokeStyle = `rgba(${coul},${(1 - pulse) * (est ? 0.9 : 0.5)})`;
      ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(q.x, q.y, r0 + pulse * (est ? 22 : 12), 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = `rgba(${coul},${0.55 + q.z * 0.45})`;
      ctx.beginPath(); ctx.arc(q.x, q.y, r0, 0, Math.PI * 2); ctx.fill();
      if (ev.projection) { ctx.strokeStyle = `rgba(${coul},.9)`; ctx.setLineDash([2, 2]); ctx.beginPath(); ctx.arc(q.x, q.y, r0 + 3, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
      if (q.z > 0) marqueursEcran.push({ ev, x: q.x, y: q.y });
    }
    // Étiquette de l'événement mis en avant
    const cible = survol || actif;
    if (cible) {
      const q = projeter(cible.v, c);
      if (q.z > 0) etiquette(cible, q, c, survol ? 1 : Math.min(1, (t - depuis) / 600));
    }
    // Année en grand, en filigrane
    if (actif) {
      ctx.font = `bold ${Math.round(c.R * 0.42)}px "VT323", monospace`;
      ctx.textAlign = "center";
      ctx.fillStyle = actif.projection ? "rgba(110,200,255,0.10)" : "rgba(255,255,255,0.07)";
      ctx.fillText(String(actif.annee), c.cx, c.cy + c.R + c.R * 0.42);
      ctx.textAlign = "start";
    }
  }

  function etiquette(ev, q, c, a) {
    const coul = COULEURS[ev.projection ? "projection" : ev.gravite] || COULEURS.info;
    const droite = q.x < c.cx + c.R * 0.2;
    const x2 = q.x + (droite ? 60 : -60), y2 = q.y - 46;
    ctx.globalAlpha = a;
    ctx.strokeStyle = `rgba(${coul},.9)`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(q.x, q.y); ctx.lineTo(x2, y2); ctx.stroke();
    const ligne1 = `${ev.annee}${ev.projection ? " · " + (window.t?.("ch_projection") || "Projection") : ""}`;
    const ligne2 = titre(ev);
    ctx.font = "bold 13px Segoe UI, system-ui, sans-serif";
    const w = Math.min(320, Math.max(ctx.measureText(ligne1).width, ctx.measureText(ligne2).width) + 20);
    const bx = droite ? x2 : x2 - w, by = y2 - 40;
    ctx.fillStyle = "rgba(8,24,40,.78)"; ctx.strokeStyle = `rgba(${coul},.8)`;
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, w, 44, 8) : ctx.rect(bx, by, w, 44); ctx.fill(); ctx.stroke();
    ctx.fillStyle = `rgb(${coul})`; ctx.fillText(ligne1, bx + 10, by + 17);
    ctx.fillStyle = "#eaf6ff"; ctx.font = "13px Segoe UI, system-ui, sans-serif";
    let texte = ligne2;
    while (ctx.measureText(texte).width > w - 20 && texte.length > 4) texte = texte.slice(0, -2);
    ctx.fillText(texte === ligne2 ? texte : texte + "…", bx + 10, by + 35);
    ctx.globalAlpha = 1;
  }

  let animation = null;
  function boucle(t) {
    animation = requestAnimationFrame(boucle);
    if (t - dernier < 33) return; // 30 images/s au plus
    const dt = Math.min(0.1, (t - (dernier || t)) / 1000);
    dernier = t;
    if (!survol && t - depuis > PAUSE_EVENEMENT) suivant();
    // Rotation douce vers l'événement, puis lente dérive
    rotation += (rotationCible - rotation) * Math.min(1, dt * 2.2);
    rotationCible += dt * 0.05;
    dessiner(t);
  }
  function demarrer() { if (!animation && !calme) { dernier = 0; animation = requestAnimationFrame(boucle); } }
  function arreter() { cancelAnimationFrame(animation); animation = null; }

  // Version immobile (moins d'animations) : on change d'événement sans mouvement continu
  function modeCalme() {
    suivant(); rotation = rotationCible; dessiner(performance.now());
    setInterval(() => { if (!document.hidden) { suivant(); rotation = rotationCible; dessiner(performance.now()); } }, 8000);
  }

  function chargerPays() {
    const D = window.donneesPopulation?.();
    if (!D) return;
    pays = D.pays.map((p) => ({ v: versXYZ(p.lat, p.lon), taille: Math.sqrt(p.pop / 1e6) * 0.5 + 1.5 }));
    if (calme) dessiner(performance.now());
  }

  function chercher(x, y) {
    let meilleur = null, d = 14 * 14;
    for (const m of marqueursEcran) {
      const dd = (m.x - x) ** 2 + (m.y - y) ** 2;
      if (dd < d) { d = dd; meilleur = m.ev; }
    }
    return meilleur;
  }

  document.addEventListener("DOMContentLoaded", () => {
    const bureau = document.getElementById("bureau");
    if (!bureau) return;
    toile = document.createElement("canvas");
    toile.className = "fond3d";
    toile.setAttribute("aria-hidden", "true");
    bureau.prepend(toile);
    ctx = toile.getContext("2d");
    evenements = (window.EVENEMENTS_DONNEES || []).filter((e) => e.lieu)
      .map((e) => ({ ...e, v: versXYZ(e.lieu[0], e.lieu[1]), phase: Math.random() }))
      .sort((a, b) => a.annee - b.annee);
    construireSphere();
    dimensionner();
    traduireTitres();
    addEventListener("resize", () => { dimensionner(); if (calme) dessiner(performance.now()); });
    document.addEventListener("langue", traduireTitres);
    document.addEventListener("population-prete", chargerPays);
    chargerPays();
    document.addEventListener("visibilitychange", () => (document.hidden ? arreter() : demarrer()));
    // Survol et clic sur les points (le fond est sous les icônes et les fenêtres)
    toile.addEventListener("pointermove", (e) => {
      const r = toile.getBoundingClientRect();
      survol = chercher(e.clientX - r.left, e.clientY - r.top);
      toile.style.cursor = survol ? "pointer" : "";
      if (calme) dessiner(performance.now());
    });
    toile.addEventListener("pointerleave", () => { survol = null; depuis = performance.now(); });
    toile.addEventListener("click", (e) => {
      const r = toile.getBoundingClientRect();
      const ev = chercher(e.clientX - r.left, e.clientY - r.top);
      if (ev) window.montrerEvenement?.(ev.id);
    });
    if (calme) modeCalme(); else { suivant(); rotation = rotationCible; demarrer(); }
  });
})();
