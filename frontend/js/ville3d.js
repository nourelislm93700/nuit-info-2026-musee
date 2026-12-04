// Ville_3D.exe : le musée devient une ville en 3D, façon jeu en monde ouvert des années 2000
// (ville originale : docks, centre-ville, quartier de briques, avenues, métro aérien, pluie, circulation).
//  • En voiture ou à pied : F pour sortir de la voiture ou monter dans une autre.
//  • Les salles du musée sont des bâtiments à enseigne lumineuse : on s'arrête sur l'anneau et on appuie sur E.
//  • Chaque événement 2006–2046 (js/evenements.js) est une balise lumineuse sur la route : on passe dedans pour le découvrir.
//  • Radar tournant, heure du jeu, compteur de découvertes, flèche vers la prochaine année.
// Three.js est chargé seulement au lancement (rien n'est téléchargé avant). Le bureau reste intact derrière.
// Toutes les textures sont dessinées par le code (aucun fichier image) ; les bâtiments sont fusionnés en quelques
// maillages pour rester fluide sur un ordinateur modeste.

const TRADUCTIONS_VILLE = {
  fr: { f_ville: "Ville_3D.exe", vi_titre: "Ville 3D", vi_charge: "Construction de la ville…", vi_erreur: "La ville 3D ne peut pas s'afficher sur cet appareil.", vi_quitter: "Quitter la ville", vi_aide: "Flèches / ZQSD : conduire ou marcher · Espace : frein à main · F : sortir / monter · E : entrer · H : klaxon · M : son · Échap : quitter", vi_trouves: "Événements découverts", vi_entrer: "E : entrer dans la salle", vi_monter: "F : monter dans la voiture", vi_suivant: "Prochaine année", vi_bravo: "Bravo ! Tu as découvert les 41 années, de 2006 à 2046.", vi_projection: "Projection", vi_q_docks: "Les Docks", vi_q_centre: "Centre-ville", vi_q_briques: "Quartier des Briques", vi_q_mixte: "Les Avenues" },
  en: { f_ville: "City_3D.exe", vi_titre: "3D City", vi_charge: "Building the city…", vi_erreur: "The 3D city cannot be shown on this device.", vi_quitter: "Leave the city", vi_aide: "Arrows / WASD: drive or walk · Space: handbrake · F: get out / in · E: enter · H: horn · M: sound · Esc: leave", vi_trouves: "Events discovered", vi_entrer: "E: enter the room", vi_monter: "F: get in the car", vi_suivant: "Next year", vi_bravo: "Well done! You discovered all 41 years, from 2006 to 2046.", vi_projection: "Projection", vi_q_docks: "The Docks", vi_q_centre: "Downtown", vi_q_briques: "Brickside", vi_q_mixte: "The Avenues" },
  ar: { f_ville: "المدينة_ثلاثية_الأبعاد.exe", vi_titre: "مدينة ثلاثية الأبعاد", vi_charge: "جارٍ بناء المدينة…", vi_erreur: "لا يمكن عرض المدينة ثلاثية الأبعاد على هذا الجهاز.", vi_quitter: "مغادرة المدينة", vi_aide: "الأسهم: القيادة أو المشي · المسافة: فرامل اليد · F: النزول / الركوب · E: الدخول · H: البوق · M: الصوت · Esc: المغادرة", vi_trouves: "الأحداث المكتشفة", vi_entrer: "E: ادخل القاعة", vi_monter: "F: اركب السيارة", vi_suivant: "السنة التالية", vi_bravo: "أحسنت! اكتشفت السنوات الإحدى والأربعين من 2006 إلى 2046.", vi_projection: "إسقاط", vi_q_docks: "الأرصفة", vi_q_centre: "وسط المدينة", vi_q_briques: "حي الطوب", vi_q_mixte: "الشوارع الكبرى" },
  zh: { f_ville: "3D城市.exe", vi_titre: "3D 城市", vi_charge: "正在建造城市…", vi_erreur: "此设备无法显示 3D 城市。", vi_quitter: "离开城市", vi_aide: "方向键 / WASD：驾驶或步行 · 空格：手刹 · F：下车 / 上车 · E：进入 · H：喇叭 · M：声音 · Esc：离开", vi_trouves: "已发现的事件", vi_entrer: "E：进入展厅", vi_monter: "F：上车", vi_suivant: "下一年", vi_bravo: "太棒了！你发现了 2006 到 2046 年的全部 41 年。", vi_projection: "预测", vi_q_docks: "码头区", vi_q_centre: "市中心", vi_q_briques: "红砖区", vi_q_mixte: "大道区" },
  es: { f_ville: "Ciudad_3D.exe", vi_titre: "Ciudad 3D", vi_charge: "Construyendo la ciudad…", vi_erreur: "La ciudad 3D no puede mostrarse en este dispositivo.", vi_quitter: "Salir de la ciudad", vi_aide: "Flechas / WASD: conducir o caminar · Espacio: freno de mano · F: bajar / subir · E: entrar · H: claxon · M: sonido · Esc: salir", vi_trouves: "Acontecimientos descubiertos", vi_entrer: "E: entrar en la sala", vi_monter: "F: subir al coche", vi_suivant: "Próximo año", vi_bravo: "¡Bravo! Has descubierto los 41 años, de 2006 a 2046.", vi_projection: "Proyección", vi_q_docks: "Los Muelles", vi_q_centre: "Centro", vi_q_briques: "Barrio de Ladrillo", vi_q_mixte: "Las Avenidas" },
  it: { f_ville: "Città_3D.exe", vi_titre: "Città 3D", vi_charge: "Costruzione della città…", vi_erreur: "La città 3D non può essere mostrata su questo dispositivo.", vi_quitter: "Esci dalla città", vi_aide: "Frecce / WASD: guida o cammina · Spazio: freno a mano · F: scendi / sali · E: entra · H: clacson · M: suono · Esc: esci", vi_trouves: "Eventi scoperti", vi_entrer: "E: entra nella sala", vi_monter: "F: sali in macchina", vi_suivant: "Anno successivo", vi_bravo: "Bravo! Hai scoperto tutti i 41 anni, dal 2006 al 2046.", vi_projection: "Proiezione", vi_q_docks: "Il Porto", vi_q_centre: "Centro", vi_q_briques: "Quartiere dei Mattoni", vi_q_mixte: "I Viali" },
  pt: { f_ville: "Cidade_3D.exe", vi_titre: "Cidade 3D", vi_charge: "Construindo a cidade…", vi_erreur: "A cidade 3D não pode ser exibida neste dispositivo.", vi_quitter: "Sair da cidade", vi_aide: "Setas / WASD: dirigir ou andar · Espaço: freio de mão · F: descer / subir · E: entrar · H: buzina · M: som · Esc: sair", vi_trouves: "Acontecimentos descobertos", vi_entrer: "E: entrar na sala", vi_monter: "F: entrar no carro", vi_suivant: "Próximo ano", vi_bravo: "Parabéns! Você descobriu os 41 anos, de 2006 a 2046.", vi_projection: "Projeção", vi_q_docks: "As Docas", vi_q_centre: "Centro", vi_q_briques: "Bairro dos Tijolos", vi_q_mixte: "As Avenidas" },
};
for (const [langue, textes] of Object.entries(TRADUCTIONS_VILLE)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const THREE_URL = "https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js";
  const $ = (s, r = document) => r.querySelector(s);
  const elt = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };
  const t = (k) => window.t(k);
  const langue = () => window.langueCourante?.() || "fr";
  const borne = (v, a, b) => Math.max(a, Math.min(b, v));

  // ---------- Plan de la ville ----------
  // 9 × 9 pâtés de 60 m, routes de 16 m (une voie par sens), quai et eau tout autour.
  const N = 9, BLOC = 60, ROUTE = 16, P = BLOC + ROUTE, DEMI = (N * P) / 2, BORD = DEMI + ROUTE / 2, QUAI = 7;
  const LIGNES = Array.from({ length: N + 1 }, (_, k) => -DEMI + k * P); // axes des routes
  const VOIE = 4; // décalage d'une voie par rapport à l'axe (on roule à droite)
  const quartier = (ci, cj) => (Math.max(Math.abs(ci), Math.abs(cj)) <= 1 ? "centre" : cj >= 3 ? "docks" : ci <= -2 ? "briques" : "mixte");
  // Une salle du musée par bâtiment repère (case = position du pâté, 0 = centre)
  const REPERES = [
    { app: "portail", nom: { fr: "PORTAIL TEMPOREL", en: "TIME PORTAL" }, couleur: "#5fb3ff", case: [0, 0] },
    { app: "passe", nom: { fr: "SALLE DU PASSÉ", en: "PAST ROOM" }, couleur: "#e0a040", case: [-2, -2] },
    { app: "futur", nom: { fr: "SALLE DU FUTUR", en: "FUTURE ROOM" }, couleur: "#5fe0a0", case: [2, -2] },
    { app: "casino", nom: { fr: "CASINO", en: "CASINO" }, couleur: "#ff4f8b", case: [-2, 2] },
    { app: "alertes", nom: { fr: "FIL DU MONDE", en: "WORLD FEED" }, couleur: "#ffd166", case: [0, -3] },
    { app: "population", nom: { fr: "POPULATION", en: "POPULATION" }, couleur: "#8fd694", case: [3, 0] },
    { app: "avion", nom: { fr: "AÉROPORT", en: "AIRPORT" }, couleur: "#c9d6ff", case: [-3, 0] },
    { app: "docagent", nom: { fr: "DOCAGENT", en: "DOCAGENT" }, couleur: "#a78bfa", case: [2, 2] },
  ];
  const COULEUR_EV = { critique: 0xff5c85, majeure: 0xf0b450, info: 0x6ee6a8, projection: 0x6ec8ff };
  const COULEURS_VOITURES = [0x8a1c1c, 0x1f3b73, 0x2e4d2e, 0xb8b8b8, 0x222222, 0x6b4a2b, 0x5a2a6b, 0x9c7a2a, 0x2a6b6b];

  // Hasard reproductible : la ville est la même à chaque visite
  let graine = 2046;
  const hasard = () => { graine |= 0; graine = (graine + 0x6d2b79f5) | 0; let x = Math.imul(graine ^ (graine >>> 15), 1 | graine); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const entre = (a, b) => a + hasard() * (b - a);

  let THREE, rendu, scene, camera, horloge, racine, anime = null, ouvert = false;
  let touches = {}, rects = [], cercles = [], missions = [], decouverts = new Set(), repereProche = null, voitureProche = null;
  let vehicules = [], pietons = [], train = null, joueur = null, perso = null, aPied = false, pluie = null;
  let radar, rctx, audio = null, moteur = null, sonActif = true, minutesJeu = 19 * 60 + 30, quartierCourant = "";
  const G = {}; // géométries partagées

  // ---------- Textures dessinées ----------
  function toile(l, h) { const c = document.createElement("canvas"); c.width = l; c.height = h; return [c, c.getContext("2d")]; }
  function versTexture(c, repeter = true) {
    const x = new THREE.CanvasTexture(c);
    x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4;
    if (repeter) x.wrapS = x.wrapT = THREE.RepeatWrapping;
    return x;
  }
  function taches(g, l, h, n, a) {
    for (let i = 0; i < n; i++) { g.fillStyle = `rgba(0,0,0,${hasard() * a})`; g.fillRect(hasard() * l, hasard() * h, 2 + hasard() * 7, 2 + hasard() * 7); }
  }

  // Façades : une texture couvre 16 m de large et 24 m de haut. Deux toiles : couleur et fenêtres allumées.
  function facade(type) {
    const L = 512, H = 512;
    const [c, g] = toile(L, H), [ce, ge] = toile(L, H);
    ge.fillStyle = "#000"; ge.fillRect(0, 0, L, H);
    const cfg = {
      briques: { fond: "#7a3e2f", cols: 4, etages: 6, fw: 0.4, fh: 0.5, vitre: "#1b2128", lumiere: 0.28 },
      beton: { fond: "#8b8d90", cols: 5, etages: 6, fw: 0.56, fh: 0.42, vitre: "#202830", lumiere: 0.3 },
      verre: { fond: "#33485a", cols: 8, etages: 8, fw: 0.92, fh: 0.82, vitre: "#2b3f50", lumiere: 0.38 },
      entrepot: { fond: "#686c70", cols: 6, etages: 2, fw: 0.6, fh: 0.16, vitre: "#2a3036", lumiere: 0.2 },
    }[type];
    g.fillStyle = cfg.fond; g.fillRect(0, 0, L, H);
    if (type === "briques") for (let y = 0; y < H; y += 6) { g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(0, y, L, 1); for (let x = ((y / 6) % 2) * 7; x < L; x += 14) g.fillRect(x, y, 1, 6); }
    if (type === "entrepot") for (let x = 0; x < L; x += 8) { g.fillStyle = "rgba(255,255,255,.07)"; g.fillRect(x, 0, 3, H); g.fillStyle = "rgba(0,0,0,.16)"; g.fillRect(x + 4, 0, 2, H); }
    if (type === "beton") for (let e = 0; e < cfg.etages; e++) { g.fillStyle = "rgba(0,0,0,.13)"; g.fillRect(0, (e * H) / cfg.etages, L, 5); }
    taches(g, L, H, 900, 0.12);
    // coulures de pluie
    for (let i = 0; i < 40; i++) { g.fillStyle = "rgba(0,0,0,.08)"; g.fillRect(hasard() * L, hasard() * H, 2, 30 + hasard() * 80); }
    const cw = L / cfg.cols, eh = H / cfg.etages;
    for (let e = 0; e < cfg.etages; e++) for (let k = 0; k < cfg.cols; k++) {
      if (type === "entrepot" && e > 0) continue;
      const w = cw * cfg.fw, h = eh * cfg.fh;
      const x = k * cw + (cw - w) / 2, y = e * eh + (type === "entrepot" ? eh * 0.1 : (eh - h) / 2);
      g.fillStyle = cfg.vitre; g.fillRect(x, y, w, h);
      if (type !== "verre") { g.fillStyle = "rgba(255,255,255,.1)"; g.fillRect(x - 2, y - 3, w + 4, 3); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(x - 2, y + h, w + 4, 4); }
      if (hasard() < cfg.lumiere) {
        const teinte = type === "verre" ? `rgb(${(195 + hasard() * 50) | 0},${(215 + hasard() * 35) | 0},255)` : `rgb(255,${(185 + hasard() * 55) | 0},${(105 + hasard() * 60) | 0})`;
        ge.fillStyle = teinte; ge.fillRect(x + 1, y + 1, w - 2, h - 2);
        g.globalAlpha = 0.55; g.fillStyle = teinte; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.globalAlpha = 1;
      }
    }
    if (type === "verre") {
      g.strokeStyle = "rgba(200,220,235,.25)"; g.lineWidth = 2;
      for (let k = 0; k <= cfg.cols; k++) { g.beginPath(); g.moveTo(k * cw, 0); g.lineTo(k * cw, H); g.stroke(); }
      for (let e = 0; e <= cfg.etages; e++) { g.beginPath(); g.moveTo(0, e * eh); g.lineTo(L, e * eh); g.stroke(); }
    }
    if (type === "briques") { // escaliers de secours en fer
      g.strokeStyle = "#121212"; g.lineWidth = 3;
      const x0 = cw * 0.75, x1 = cw * 2.25;
      for (let e = 0; e < cfg.etages - 1; e++) {
        const y = e * eh + eh * 0.82;
        g.strokeRect(x0, y - 3, x1 - x0, 3);
        for (let x = x0; x <= x1; x += 12) { g.beginPath(); g.moveTo(x, y - 3); g.lineTo(x, y - 14); g.stroke(); }
        g.beginPath(); g.moveTo(e % 2 ? x0 : x1, y); g.lineTo(e % 2 ? x1 : x0, y + eh); g.stroke();
      }
    }
    return { map: versTexture(c), emis: versTexture(ce) };
  }
  function textureUnie(fond, n = 500, motif) {
    const [c, g] = toile(256, 256);
    g.fillStyle = fond; g.fillRect(0, 0, 256, 256);
    if (motif) motif(g);
    taches(g, 256, 256, n, 0.15);
    return versTexture(c);
  }
  function textureTexte(texte, couleur, l = 512, h = 128, taille = 64) {
    const [c, g] = toile(l, h);
    g.font = `bold ${taille}px Segoe UI, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = couleur; g.shadowBlur = 24; g.fillStyle = couleur;
    g.fillText(texte, l / 2, h / 2); g.shadowBlur = 0; g.fillStyle = "#fff"; g.globalAlpha = 0.85; g.fillText(texte, l / 2, h / 2);
    return versTexture(c, false);
  }
  // Panneau publicitaire du musée : année + titre d'un événement
  function textureAffiche(ev) {
    const [c, g] = toile(512, 192);
    const tx = langue() === "fr" ? ev.fr : ev.en;
    const coul = "#" + (COULEUR_EV[ev.projection ? "projection" : ev.gravite] || COULEUR_EV.info).toString(16).padStart(6, "0");
    const fond = g.createLinearGradient(0, 0, 512, 192); fond.addColorStop(0, "#101820"); fond.addColorStop(1, "#24303c");
    g.fillStyle = fond; g.fillRect(0, 0, 512, 192);
    g.fillStyle = coul; g.fillRect(0, 0, 12, 192);
    g.font = "bold 78px Segoe UI, system-ui, sans-serif"; g.fillStyle = coul; g.fillText(String(ev.annee), 30, 86);
    g.font = "bold 15px Segoe UI, system-ui, sans-serif"; g.fillStyle = "#9fb3c5"; g.fillText("MUSÉE 2046", 230, 40);
    g.font = "bold 26px Segoe UI, system-ui, sans-serif"; g.fillStyle = "#fff";
    let titre = tx.titre;
    while (g.measureText(titre).width > 460 && titre.length > 6) titre = titre.slice(0, -2);
    g.fillText(titre === tx.titre ? titre : titre + "…", 30, 150);
    return versTexture(c, false);
  }
  function textureSol() {
    const T = 2048, S = 2 * BORD, k = T / S, px = (v) => (v + BORD) * k;
    const [c, g] = toile(T, T);
    g.fillStyle = "#26282c"; g.fillRect(0, 0, T, T);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${hasard() < 0.5 ? "0,0,0" : "255,255,255"},${hasard() * 0.05})`; g.fillRect(hasard() * T, hasard() * T, 3, 3); }
    // flaques (plus sombres)
    for (let i = 0; i < 260; i++) { g.fillStyle = "rgba(10,14,20,.35)"; g.beginPath(); g.ellipse(hasard() * T, hasard() * T, 6 + hasard() * 18, 3 + hasard() * 8, hasard() * 3, 0, Math.PI * 2); g.fill(); }
    // marquages
    for (const L of LIGNES) {
      const p = px(L);
      g.fillStyle = "#c9a227"; g.fillRect(p - 1.6, 0, 1.2, T); g.fillRect(p + 0.4, 0, 1.2, T); g.fillRect(0, p - 1.6, T, 1.2); g.fillRect(0, p + 0.4, T, 1.2);
      g.fillStyle = "rgba(230,230,230,.55)"; const b = (ROUTE / 2 - 0.8) * k;
      g.fillRect(p - b, 0, 1, T); g.fillRect(p + b, 0, 1, T); g.fillRect(0, p - b, T, 1); g.fillRect(0, p + b, T, 1);
    }
    // carrefours : on efface les lignes et on peint des passages piétons
    for (const A of LIGNES) for (const B of LIGNES) {
      const x = px(A), y = px(B), r = (ROUTE / 2) * k;
      g.fillStyle = "#28292d"; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      g.fillStyle = "rgba(225,225,225,.6)";
      for (let s = -r + 3; s < r - 3; s += 5) { g.fillRect(x + s, y - r - 9, 2.6, 8); g.fillRect(x + s, y + r + 1, 2.6, 8); g.fillRect(x - r - 9, y + s, 8, 2.6); g.fillRect(x + r + 1, y + s, 8, 2.6); }
    }
    return versTexture(c, false);
  }

  // ---------- Fusion de géométries (quelques maillages pour toute la ville) ----------
  const nouveauLot = () => ({ p: [], n: [], uv: [], i: [] });
  function quad(lot, a, b, c, d, nrm, uw, vh, u0 = 0) {
    const base = lot.p.length / 3;
    lot.p.push(...a, ...b, ...c, ...d);
    for (let k = 0; k < 4; k++) lot.n.push(...nrm);
    lot.uv.push(u0, 0, u0 + uw, 0, u0 + uw, vh, u0, vh);
    lot.i.push(base, base + 1, base + 2, base, base + 2, base + 3);
  }
  // Boîte posée au sol ; UV en mètres (tx × ty par répétition de texture)
  function boite(cotes, toit, x, z, w, d, h, y0 = 0, tx = 16, ty = 24) {
    const x0 = x - w / 2, x1 = x + w / 2, z0 = z - d / 2, z1 = z + d / 2, y1 = y0 + h, u0 = Math.floor(hasard() * 4) / 4, v = h / ty;
    quad(cotes, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [0, 0, 1], w / tx, v, u0);
    quad(cotes, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [0, 0, -1], w / tx, v, u0 + 0.5);
    quad(cotes, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [1, 0, 0], d / tx, v, u0 + 0.25);
    quad(cotes, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [-1, 0, 0], d / tx, v, u0 + 0.75);
    if (toit) quad(toit, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [0, 1, 0], w / 8, d / 8);
  }
  // Ajoute une géométrie Three.js déjà placée (cylindres, cônes…) dans un lot
  function ajouterGeo(lot, geo, x, y, z, ry = 0) {
    const g = geo.clone();
    if (ry) g.rotateY(ry);
    g.translate(x, y, z);
    const base = lot.p.length / 3, pos = g.attributes.position, nor = g.attributes.normal, uv = g.attributes.uv;
    for (let k = 0; k < pos.count; k++) {
      lot.p.push(pos.getX(k), pos.getY(k), pos.getZ(k));
      lot.n.push(nor.getX(k), nor.getY(k), nor.getZ(k));
      lot.uv.push(uv ? uv.getX(k) : 0, uv ? uv.getY(k) : 0);
    }
    if (g.index) for (let k = 0; k < g.index.count; k++) lot.i.push(base + g.index.getX(k));
    else for (let k = 0; k < pos.count; k++) lot.i.push(base + k);
    g.dispose();
  }
  function maillage(lot, materiau) {
    if (!lot.p.length) return null;
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(lot.p, 3));
    geo.setAttribute("normal", new THREE.Float32BufferAttribute(lot.n, 3));
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(lot.uv, 2));
    geo.setIndex(lot.i);
    geo.computeBoundingSphere();
    const m = new THREE.Mesh(geo, materiau);
    scene.add(m);
    return m;
  }

  // ---------- Construction ----------
  function construire() {
    graine = 2046;
    scene = new THREE.Scene();
    const brume = 0x9aa4af;
    scene.background = new THREE.Color(brume);
    scene.fog = new THREE.Fog(brume, 50, 330);
    // Ciel couvert de fin de journée
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(900, 24, 12), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "varying vec3 p; void main(){ float h = normalize(p).y; vec3 horizon = vec3(0.604,0.643,0.686); vec3 zenith = vec3(0.27,0.32,0.40); vec3 c = mix(horizon, zenith, smoothstep(0.0,0.55,h)); c += vec3(0.16,0.08,0.02) * exp(-abs(h-0.03)*22.0); gl_FragColor = vec4(c,1.0); }",
    })));
    scene.add(new THREE.HemisphereLight(0xc9d3e0, 0x4a4540, 1.15));
    const soleil = new THREE.DirectionalLight(0xffe2c4, 0.6); soleil.position.set(-1, 0.8, 0.4); scene.add(soleil);

    // Eau et sol
    const eau = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000), new THREE.MeshPhongMaterial({ color: 0x22323d, shininess: 90, specular: 0x667788 }));
    eau.rotation.x = -Math.PI / 2; eau.position.y = -1.4; scene.add(eau);
    const sol = new THREE.Mesh(new THREE.PlaneGeometry(2 * BORD, 2 * BORD), new THREE.MeshPhongMaterial({ map: textureSol(), shininess: 45, specular: 0x3a3f46 }));
    sol.rotation.x = -Math.PI / 2; scene.add(sol);

    // Matériaux
    const mats = {};
    for (const type of ["briques", "beton", "verre", "entrepot"]) {
      const tx = facade(type);
      mats[type] = new THREE.MeshLambertMaterial({ map: tx.map, emissive: 0xffffff, emissiveMap: tx.emis, emissiveIntensity: 0.6 });
    }
    const texDalles = textureUnie("#8f9194", 300, (g) => { g.strokeStyle = "rgba(0,0,0,.25)"; for (let v = 0; v <= 256; v += 64) { g.beginPath(); g.moveTo(v, 0); g.lineTo(v, 256); g.moveTo(0, v); g.lineTo(256, v); g.stroke(); } });
    mats.trottoir = new THREE.MeshLambertMaterial({ map: texDalles });
    mats.toit = new THREE.MeshLambertMaterial({ map: textureUnie("#3b3d40", 2500) });
    mats.quai = new THREE.MeshLambertMaterial({ map: textureUnie("#6e6a63", 900) });
    const lots = {};
    for (const k of ["briques", "beton", "verre", "entrepot", "toit", "trottoir", "quai", "poteau", "lampe", "citerne", "herbe", "tronc", "arbre", "viaduc", "rail", "grue", "c0", "c1", "c2", "c3", "antenne"]) lots[k] = nouveauLot();

    G.cyl = new THREE.CylinderGeometry(1, 1, 1, 10);
    G.cone = new THREE.ConeGeometry(1, 1, 8);

    // Pâtés de maisons
    for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
      const x0 = LIGNES[i] + ROUTE / 2, x1 = LIGNES[i + 1] - ROUTE / 2, z0 = LIGNES[j] + ROUTE / 2, z1 = LIGNES[j + 1] - ROUTE / 2;
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, ci = i - (N - 1) / 2, cj = j - (N - 1) / 2;
      // trottoirs surélevés + sol du pâté
      boite(lots.trottoir, lots.trottoir, cx, z0 + 1.5, BLOC, 3, 0.18, 0, 4, 4);
      boite(lots.trottoir, lots.trottoir, cx, z1 - 1.5, BLOC, 3, 0.18, 0, 4, 4);
      boite(lots.trottoir, lots.trottoir, x0 + 1.5, cz, 3, BLOC - 6, 0.18, 0, 4, 4);
      boite(lots.trottoir, lots.trottoir, x1 - 1.5, cz, 3, BLOC - 6, 0.18, 0, 4, 4);
      boite(lots.trottoir, lots.toit, cx, cz, BLOC - 6, BLOC - 6, 0.1, 0, 8, 8);
      const repere = REPERES.find((r) => r.case[0] === ci && r.case[1] === cj);
      if (repere) { batimentRepere(repere, cx, cz, z1); continue; }
      const q = quartier(ci, cj);
      if (q === "centre") centreVille(lots, cx, cz);
      else if (q === "docks") docks(lots, cx, cz, j === N - 1);
      else if (hasard() < 0.1) parc(lots, cx, cz);
      else if (q === "briques") briques(lots, cx, cz);
      else avenues(lots, cx, cz);
    }
    lampadaires(lots);
    quais(lots);
    viaduc(lots);

    const coul = (c) => new THREE.MeshLambertMaterial({ color: c });
    for (const type of ["briques", "beton", "verre", "entrepot", "toit", "trottoir", "quai"]) maillage(lots[type], mats[type]);
    maillage(lots.poteau, coul(0x2c2e31));
    maillage(lots.lampe, new THREE.MeshBasicMaterial({ color: 0xffe2a0 }));
    maillage(lots.citerne, coul(0x5b4632));
    maillage(lots.herbe, coul(0x2f5a33));
    maillage(lots.tronc, coul(0x4a3420));
    maillage(lots.arbre, coul(0x2c6a3a));
    maillage(lots.viaduc, coul(0x6a6c70));
    maillage(lots.rail, coul(0x2a2420));
    maillage(lots.grue, coul(0xc98a1c));
    maillage(lots.antenne, coul(0x9a9ea3));
    [0x8a2a22, 0x1f4a7a, 0x2f6b3d, 0xb5762a].forEach((c, k) => maillage(lots["c" + k], coul(c)));

    affiches();
    construireMissions();
    construireTrain();
    construireVehicules();
    construirePietons();
    construirePerso();
    construirePluie();
  }

  const ajouterRect = (x, z, w, d) => rects.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2 });
  const toitsAffiches = []; // emplacements possibles pour les panneaux

  function immeuble(lots, type, x, z, w, d, h) {
    boite(lots[type], lots.toit, x, z, w, d, h);
    ajouterRect(x, z, w, d);
    return h;
  }
  function centreVille(lots, cx, cz) {
    boite(lots.beton, lots.toit, cx, cz, 50, 50, 7); ajouterRect(cx, cz, 50, 50);
    if (hasard() < 0.5) {
      const w = entre(28, 36), h = entre(90, 165);
      boite(lots.verre, lots.toit, cx, cz, w, w, h, 7);
      boite(lots.beton, lots.toit, cx, cz, w * 0.7, w * 0.7, 6, 7 + h);
      if (hasard() < 0.6) boite(lots.antenne, null, cx, cz, 0.6, 0.6, 18, 7 + h + 6);
    } else {
      for (const [dx, dz] of [[-12, -12], [12, 12]]) {
        const h = entre(55, 130), type = hasard() < 0.6 ? "verre" : "beton";
        boite(lots[type], lots.toit, cx + dx, cz + dz, 22, 22, h, 7);
      }
      toitsAffiches.push({ x: cx + 12, z: cz - 12, y: 7, face: 0 });
    }
  }
  function briques(lots, cx, cz) {
    for (const dx of [-18, 0, 18]) for (const dz of [-18, 0, 18]) {
      if (dx === 0 && dz === 0 && hasard() < 0.7) continue; // cour intérieure
      const h = entre(10, 28), w = entre(14, 17), d = entre(14, 17);
      immeuble(lots, hasard() < 0.85 ? "briques" : "beton", cx + dx, cz + dz, w, d, h);
      if (hasard() < 0.4) { // citerne d'eau sur pilotis
        const x = cx + dx + entre(-3, 3), z = cz + dz + entre(-3, 3);
        ajouterGeo(lots.citerne, new THREE.CylinderGeometry(1.7, 1.7, 3.2, 12), x, h + 2.6, z);
        ajouterGeo(lots.citerne, new THREE.ConeGeometry(1.8, 1, 12), x, h + 4.7, z);
        for (const [a, b] of [[-1, -1], [1, 1], [-1, 1], [1, -1]]) boite(lots.poteau, null, x + a, z + b, 0.2, 0.2, 1, h);
      }
      if (hasard() < 0.5) boite(lots.antenne, null, cx + dx + 3, cz + dz - 3, 2.2, 1.6, 1.2, h); // climatiseur
    }
  }
  function avenues(lots, cx, cz) {
    for (const dx of [-13, 13]) for (const dz of [-13, 13]) {
      const h = entre(14, 52), type = hasard() < 0.55 ? "beton" : hasard() < 0.6 ? "briques" : "verre";
      immeuble(lots, type, cx + dx, cz + dz, 24, 24, h);
      if (hasard() < 0.35) toitsAffiches.push({ x: cx + dx, z: cz + dz, y: h, face: Math.floor(hasard() * 4) });
    }
  }
  function docks(lots, cx, cz, auBordDeLEau) {
    immeuble(lots, "entrepot", cx, cz - 10, 48, 28, entre(8, 13));
    // conteneurs empilés
    for (let r = 0; r < 3; r++) for (let k = 0; k < 6; k++) {
      if (hasard() < 0.25) continue;
      const etages = 1 + Math.floor(hasard() * 3), x = cx - 20 + k * 7.6, z = cz + 10 + r * 5.2;
      for (let e = 0; e < etages; e++) boite(lots["c" + Math.floor(hasard() * 4)], lots["c" + Math.floor(hasard() * 4)], x, z, 6.2, 2.5, 2.6, e * 2.6, 4, 4);
      ajouterRect(x, z, 6.2, 2.5);
    }
    if (auBordDeLEau) { // grue de quai
      const x = cx + entre(-15, 15), z = BORD + QUAI / 2;
      for (const dx of [-4, 4]) for (const dz of [-2.5, 2.5]) boite(lots.grue, null, x + dx, z + dz, 0.9, 0.9, 26);
      boite(lots.grue, null, x, z, 10, 6, 2, 26);
      boite(lots.grue, null, x, z + 10, 1.6, 34, 1.6, 30);
      boite(lots.grue, null, x, z - 4, 4, 4, 3, 28);
      boite(lots.poteau, null, x, z + 22, 0.15, 0.15, 14, 16);
      cercles.push({ x: x - 4, z: z - 2.5, r: 1 }, { x: x + 4, z: z - 2.5, r: 1 });
    }
  }
  function parc(lots, cx, cz) {
    boite(lots.herbe, lots.herbe, cx, cz, BLOC - 6, BLOC - 6, 0.25, 0, 8, 8);
    for (let k = 0; k < 14; k++) {
      const x = cx + entre(-23, 23), z = cz + entre(-23, 23), h = entre(4, 7);
      ajouterGeo(lots.tronc, new THREE.CylinderGeometry(0.3, 0.4, 2.4, 6), x, 1.2, z);
      ajouterGeo(lots.arbre, new THREE.ConeGeometry(entre(1.8, 2.6), h, 7), x, 2.2 + h / 2, z);
      cercles.push({ x, z, r: 0.7 });
    }
  }
  function batimentRepere(r, cx, cz, z1) {
    const larg = 40, h = r.app === "portail" ? 70 : 34;
    const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color(r.couleur).multiplyScalar(0.3), emissive: new THREE.Color(r.couleur), emissiveIntensity: 0.16 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(larg, h, larg), mat);
    m.position.set(cx, h / 2, cz); scene.add(m);
    ajouterRect(cx, cz, larg, larg);
    const nom = r.nom[langue()] || r.nom.en || r.nom.fr;
    const tex = textureTexte(nom, r.couleur);
    for (let k = 0; k < 4; k++) {
      const enseigne = new THREE.Mesh(new THREE.PlaneGeometry(larg * 0.95, larg * 0.24), new THREE.MeshBasicMaterial({ map: tex, transparent: true, fog: false }));
      const a = (k * Math.PI) / 2;
      enseigne.position.set(cx + Math.sin(a) * (larg / 2 + 0.2), Math.min(h - 6, 26), cz + Math.cos(a) * (larg / 2 + 0.2));
      enseigne.rotation.y = a; scene.add(enseigne);
    }
    // porte lumineuse + anneau d'entrée sur le trottoir
    const porte = new THREE.Mesh(new THREE.PlaneGeometry(6, 4), new THREE.MeshBasicMaterial({ color: r.couleur }));
    porte.position.set(cx, 2, cz + larg / 2 + 0.05); scene.add(porte);
    const zone = new THREE.Mesh(new THREE.RingGeometry(2.6, 3.4, 32), new THREE.MeshBasicMaterial({ color: r.couleur, transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
    zone.rotation.x = -Math.PI / 2; zone.position.set(cx, 0.25, z1 - 1.5); scene.add(zone);
    r.entree = { x: cx, z: z1 - 1.5, anneau: zone };
  }
  function lampadaires(lots) {
    const loin = (v) => LIGNES.every((L) => Math.abs(L - v) > 12);
    for (const L of LIGNES) for (let u = -DEMI; u <= DEMI; u += 26) {
      if (!loin(u)) continue;
      for (const cote of [-1, 1]) {
        const o = L + cote * (ROUTE / 2 + 0.7);
        // lampadaires le long des routes nord-sud (axe z) puis est-ouest (axe x)
        boite(lots.poteau, null, o, u, 0.22, 0.22, 7); boite(lots.poteau, null, o - cote * 1.1, u, 2.2, 0.15, 0.15, 7); boite(lots.lampe, null, o - cote * 2, u, 0.9, 0.5, 0.25, 6.8);
        boite(lots.poteau, null, u, o, 0.22, 0.22, 7); boite(lots.poteau, null, u, o - cote * 1.1, 0.15, 2.2, 0.15, 7); boite(lots.lampe, null, u, o - cote * 2, 0.5, 0.9, 0.25, 6.8);
        cercles.push({ x: o, z: u, r: 0.35 }, { x: u, z: o, r: 0.35 });
      }
    }
  }
  function quais(lots) {
    const e = QUAI;
    boite(lots.quai, lots.quai, 0, -BORD - e / 2, 2 * BORD + 2 * e, e, 1.4, -1.4, 8, 8);
    boite(lots.quai, lots.quai, 0, BORD + e / 2, 2 * BORD + 2 * e, e, 1.4, -1.4, 8, 8);
    boite(lots.quai, lots.quai, -BORD - e / 2, 0, e, 2 * BORD, 1.4, -1.4, 8, 8);
    boite(lots.quai, lots.quai, BORD + e / 2, 0, e, 2 * BORD, 1.4, -1.4, 8, 8);
    // bittes d'amarrage
    for (let u = -BORD; u < BORD; u += 18) for (const [x, z] of [[u, BORD + e - 0.8], [u, -BORD - e + 0.8], [BORD + e - 0.8, u], [-BORD - e + 0.8, u]]) {
      ajouterGeo(lots.poteau, new THREE.CylinderGeometry(0.35, 0.45, 0.8, 8), x, 0.4, z);
    }
  }

  // Métro aérien : une boucle carrée au-dessus des routes
  const BOUCLE = { a: LIGNES[2], b: LIGNES[7], y: 10 };
  function viaduc(lots) {
    const { a, b, y } = BOUCLE, l = b - a, mil = (a + b) / 2;
    boite(lots.viaduc, lots.viaduc, mil, a, l + 7, 7, 1.2, y, 8, 8);
    boite(lots.viaduc, lots.viaduc, mil, b, l + 7, 7, 1.2, y, 8, 8);
    boite(lots.viaduc, lots.viaduc, a, mil, 7, l - 7, 1.2, y, 8, 8);
    boite(lots.viaduc, lots.viaduc, b, mil, 7, l - 7, 1.2, y, 8, 8);
    for (const s of [-1.6, 1.6]) {
      boite(lots.rail, null, mil, a + s, l + 3.2, 0.25, 0.25, y + 1.2); boite(lots.rail, null, mil, b + s, l + 3.2, 0.25, 0.25, y + 1.2);
      boite(lots.rail, null, a + s, mil, 0.25, l + 3.2, 0.25, y + 1.2); boite(lots.rail, null, b + s, mil, 0.25, l + 3.2, 0.25, y + 1.2);
    }
    const loin = (v) => LIGNES.every((L) => Math.abs(L - v) > 10);
    for (let u = a; u <= b; u += 19) {
      if (!loin(u)) continue;
      for (const [x, z] of [[u, a], [u, b], [a, u], [b, u]]) { boite(lots.viaduc, null, x, z, 1.3, 1.3, y); boite(lots.viaduc, null, x, z, 4.5, 1.6, 1, y - 1); cercles.push({ x, z, r: 1.1 }); }
    }
  }
  function construireTrain() {
    const { a, b, y } = BOUCLE;
    const [c, g] = toile(256, 64);
    g.fillStyle = "#b9bec4"; g.fillRect(0, 0, 256, 64);
    g.fillStyle = "#7a1f2b"; g.fillRect(0, 44, 256, 8);
    for (let x = 10; x < 256; x += 36) { g.fillStyle = "#1c2630"; g.fillRect(x, 12, 24, 22); g.fillStyle = "rgba(255,230,170,.7)"; g.fillRect(x + 2, 14, 20, 18); }
    const tex = versTexture(c);
    const mat = new THREE.MeshLambertMaterial({ map: tex, emissive: 0x332a1a, emissiveIntensity: 0.6 });
    const groupe = new THREE.Group();
    const voitures = [];
    for (let k = 0; k < 4; k++) { const v = new THREE.Mesh(new THREE.BoxGeometry(3, 3.4, 12), mat); groupe.add(v); voitures.push(v); }
    scene.add(groupe);
    train = { voitures, s: 0, longueur: 4 * (b - a), y: y + 1.2 + 1.7 };
  }
  function pointBoucle(s) {
    const { a, b } = BOUCLE, l = b - a;
    s = ((s % (4 * l)) + 4 * l) % (4 * l);
    if (s < l) return { x: a + s, z: a, r: Math.PI / 2 };
    if (s < 2 * l) return { x: b, z: a + (s - l), r: 0 };
    if (s < 3 * l) return { x: b - (s - 2 * l), z: b, r: Math.PI / 2 };
    return { x: a, z: b - (s - 3 * l), r: 0 };
  }

  // Panneaux publicitaires du musée sur les toits
  function affiches() {
    const evs = window.EVENEMENTS_DONNEES || [];
    toitsAffiches.slice(0, 18).forEach((p, k) => {
      const ev = evs[(k * 7) % evs.length];
      if (!ev) return;
      const panneau = new THREE.Mesh(new THREE.PlaneGeometry(16, 6), new THREE.MeshBasicMaterial({ map: textureAffiche(ev), side: THREE.DoubleSide }));
      const a = (p.face * Math.PI) / 2;
      panneau.position.set(p.x + Math.sin(a) * 4, p.y + 6, p.z + Math.cos(a) * 4);
      panneau.rotation.y = a; scene.add(panneau);
      for (const s of [-5, 5]) { const pied = new THREE.Mesh(new THREE.BoxGeometry(0.3, 4, 0.3), new THREE.MeshLambertMaterial({ color: 0x333333 })); pied.position.set(p.x + Math.sin(a) * 4 + Math.cos(a) * s, p.y + 2, p.z + Math.cos(a) * 4 - Math.sin(a) * s); scene.add(pied); }
    });
  }

  // Balises des événements, posées sur l'axe des routes
  function construireMissions() {
    const evs = [...(window.EVENEMENTS_DONNEES || [])].sort((a, b) => a.annee - b.annee);
    const proche = (v) => LIGNES.reduce((m, l) => (Math.abs(l - v) < Math.abs(m - v) ? l : m), LIGNES[0]);
    evs.forEach((ev, i) => {
      const a = i * 2.399, rayon = 50 + (i / evs.length) * (DEMI - 70);
      let x = Math.cos(a) * rayon, z = Math.sin(a) * rayon;
      if (Math.abs(proche(x) - x) < Math.abs(proche(z) - z)) x = proche(x); else z = proche(z);
      const couleur = COULEUR_EV[ev.projection ? "projection" : ev.gravite] || COULEUR_EV.info;
      const faisceau = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 2.4, 70, 16, 1, true), new THREE.MeshBasicMaterial({ color: couleur, transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, fog: false }));
      faisceau.position.set(x, 35, z); scene.add(faisceau);
      const etiquette = new THREE.Sprite(new THREE.SpriteMaterial({ map: textureTexte(String(ev.annee), "#" + couleur.toString(16).padStart(6, "0"), 256, 128, 84), depthWrite: false, fog: false }));
      etiquette.scale.set(10, 5, 1); etiquette.position.set(x, 8, z); scene.add(etiquette);
      missions.push({ ev, x, z, faisceau, etiquette });
    });
  }

  // ---------- Véhicules ----------
  const matsVoiture = new Map();
  function matCouleur(c) {
    if (!matsVoiture.has(c)) matsVoiture.set(c, new THREE.MeshPhongMaterial({ color: c, shininess: 90, specular: 0x666666 }));
    return matsVoiture.get(c);
  }
  function fabriquerVoiture(couleur, genre) {
    if (!G.caisse) {
      G.caisse = new THREE.BoxGeometry(2.1, 0.75, 4.6); G.capot = new THREE.BoxGeometry(2.1, 0.3, 1.2);
      G.cabine = new THREE.BoxGeometry(1.85, 0.7, 2.3); G.fourgon = new THREE.BoxGeometry(2.2, 1.7, 3.4);
      G.roue = new THREE.CylinderGeometry(0.42, 0.42, 0.35, 12); G.roue.rotateZ(Math.PI / 2);
      G.feu = new THREE.BoxGeometry(0.5, 0.18, 0.05); G.enseigne = new THREE.BoxGeometry(0.9, 0.3, 0.4);
      G.vitre = new THREE.MeshPhongMaterial({ color: 0x2a3a4a, shininess: 120, specular: 0xaabbcc });
      G.pneu = new THREE.MeshLambertMaterial({ color: 0x111111 });
      G.phare = new THREE.MeshBasicMaterial({ color: 0xfff3c8 }); G.arriere = new THREE.MeshBasicMaterial({ color: 0xff2a3a });
      G.taxi = new THREE.MeshBasicMaterial({ color: 0xffe066 });
    }
    const g = new THREE.Group(), corps = new THREE.Group();
    const caisse = new THREE.Mesh(G.caisse, matCouleur(couleur)); caisse.position.y = 0.75; corps.add(caisse);
    if (genre === "fourgon") { const f = new THREE.Mesh(G.fourgon, matCouleur(couleur)); f.position.set(0, 1.95, 0.5); corps.add(f); const v = new THREE.Mesh(G.cabine, G.vitre); v.scale.set(1.05, 0.9, 0.35); v.position.set(0, 1.55, -1.45); corps.add(v); }
    else { const cab = new THREE.Mesh(G.cabine, G.vitre); cab.position.set(0, 1.45, 0.25); corps.add(cab); }
    for (const sx of [-0.7, 0.7]) {
      const ph = new THREE.Mesh(G.feu, G.phare); ph.position.set(sx, 0.8, -2.31); corps.add(ph);
      const ar = new THREE.Mesh(G.feu, G.arriere); ar.position.set(sx, 0.85, 2.31); corps.add(ar);
    }
    if (genre === "taxi") { const s = new THREE.Mesh(G.enseigne, G.taxi); s.position.set(0, 1.95, 0.3); corps.add(s); }
    g.add(corps);
    for (const [x, z] of [[-1, -1.45], [1, -1.45], [-1, 1.45], [1, 1.45]]) { const r = new THREE.Mesh(G.roue, G.pneu); r.position.set(x, 0.42, z); g.add(r); }
    g.userData.corps = corps;
    scene.add(g);
    return g;
  }
  const decalage = (axe, dir) => (axe === "x" ? dir * VOIE : -dir * VOIE);
  function construireVehicules() {
    // la voiture du joueur : départ au sud du centre-ville
    const m = fabriquerVoiture(0x1e5fb4, "berline");
    joueur = { mesh: m, mode: "joueur", x: LIGNES[5] + VOIE, z: 150, cap: 0, vx: 0, vz: 0, vitesse: 0 };
    vehicules.push(joueur);
    for (let k = 0; k < 38; k++) {
      const genre = k % 6 === 0 ? "taxi" : k % 7 === 3 ? "fourgon" : "berline";
      const couleur = genre === "taxi" ? 0xe8b818 : COULEURS_VOITURES[k % COULEURS_VOITURES.length];
      const axe = hasard() < 0.5 ? "x" : "z", dir = hasard() < 0.5 ? 1 : -1;
      const pres = hasard() < 0.6; // plus de circulation autour du centre
      const ligne = pres ? LIGNES[3 + Math.floor(hasard() * 4)] : LIGNES[1 + Math.floor(hasard() * (N - 1))];
      let u = pres ? entre(-160, 160) : entre(-DEMI + 10, DEMI - 10);
      while (LIGNES.some((L) => Math.abs(L - u) < 12)) u += 13;
      const v = { mesh: fabriquerVoiture(couleur, genre), mode: "trafic", axe, dir, ligne, vitesse: 0, vmax: entre(9, 15), attente: 0, cap: 0 };
      if (axe === "x") { v.x = u; v.z = ligne + decalage("x", dir); } else { v.z = u; v.x = ligne + decalage("z", dir); }
      v.cap = Math.atan2(-(axe === "x" ? dir : 0), -(axe === "z" ? dir : 0));
      v.mesh.position.set(v.x, 0, v.z); v.mesh.rotation.y = v.cap;
      vehicules.push(v);
    }
  }
  function carrefour(v, L) {
    const choix = [];
    const sortie = (ligne, d) => (ligne === LIGNES[0] && d === -1) || (ligne === LIGNES[N] && d === 1);
    if (!sortie(L, v.dir)) choix.push("tout", "tout", "tout");
    for (const d2 of [-1, 1]) if (!sortie(v.ligne, d2)) choix.push(d2);
    const c = choix[Math.floor(Math.random() * choix.length)];
    if (c === "tout" || c === undefined) return;
    if (v.axe === "x") { v.x = L + decalage("z", c); v.axe = "z"; }
    else { v.z = L + decalage("x", c); v.axe = "x"; }
    v.ligne = L; v.dir = c;
  }
  function devant(v, o, portee) {
    const fx = -Math.sin(v.cap), fz = -Math.cos(v.cap), dx = o.x - v.x, dz = o.z - v.z;
    const d = dx * fx + dz * fz, lat = Math.abs(dx * fz - dz * fx);
    return d > 0 && d < portee && lat < 2.6;
  }
  function circulation(dt) {
    const cible = aPied ? perso : joueur;
    for (const v of vehicules) {
      if (v.mode !== "trafic") continue;
      v.cap = Math.atan2(-(v.axe === "x" ? v.dir : 0), -(v.axe === "z" ? v.dir : 0));
      let libre = !devant(v, cible, 10);
      if (libre) for (const p of pietons) if (p.etat && devant(v, p.mesh.position, 11)) { libre = false; break; }
      if (libre) for (const o of vehicules) if (o !== v && devant(v, o, 8.5)) { libre = false; break; }
      if (!libre) { v.attente += dt; if (v.attente > 5) libre = true; } else v.attente = 0;
      if (v.attente > 1.5 && !v.klaxon) { v.klaxon = true; if (Math.hypot(v.x - camera.position.x, v.z - camera.position.z) < 40) klaxon(0.25); }
      if (v.attente === 0) v.klaxon = false;
      v.vitesse += ((libre ? v.vmax : 0) - v.vitesse) * Math.min(1, dt * (libre ? 1.2 : 5));
      const avant = v.axe === "x" ? v.x : v.z, pas = v.dir * v.vitesse * dt, apres = avant + pas;
      if (v.axe === "x") v.x = apres; else v.z = apres;
      for (const L of LIGNES) if ((avant - L) * (apres - L) < 0 || (apres === L && avant !== L)) { carrefour(v, L); break; }
      // affichage lissé (les virages restent doux)
      v.mesh.position.x += (v.x - v.mesh.position.x) * Math.min(1, dt * 6);
      v.mesh.position.z += (v.z - v.mesh.position.z) * Math.min(1, dt * 6);
      let dc = v.cap - v.mesh.rotation.y; while (dc > Math.PI) dc -= 2 * Math.PI; while (dc < -Math.PI) dc += 2 * Math.PI;
      v.mesh.rotation.y += dc * Math.min(1, dt * 5);
    }
  }

  // ---------- Piétons et personnage ----------
  function fabriquerPersonne(haut, bas, peau = 0xd9a77e) {
    if (!G.torse) { G.torse = new THREE.BoxGeometry(0.55, 0.75, 0.32); G.tete = new THREE.BoxGeometry(0.32, 0.34, 0.32); G.jambe = new THREE.BoxGeometry(0.2, 0.8, 0.22); G.jambe.translate(0, -0.4, 0); G.bras = new THREE.BoxGeometry(0.16, 0.7, 0.18); G.bras.translate(0, -0.35, 0); }
    const g = new THREE.Group();
    const mh = new THREE.MeshLambertMaterial({ color: haut }), mb = new THREE.MeshLambertMaterial({ color: bas }), mp = new THREE.MeshLambertMaterial({ color: peau });
    const torse = new THREE.Mesh(G.torse, mh); torse.position.y = 1.2; g.add(torse);
    const tete = new THREE.Mesh(G.tete, mp); tete.position.y = 1.77; g.add(tete);
    const jambes = [-0.13, 0.13].map((x) => { const j = new THREE.Mesh(G.jambe, mb); j.position.set(x, 0.82, 0); g.add(j); return j; });
    const bras = [-0.36, 0.36].map((x) => { const b = new THREE.Mesh(G.bras, mh); b.position.set(x, 1.55, 0); g.add(b); return b; });
    g.userData = { jambes, bras, phase: Math.random() * 6 };
    scene.add(g);
    return g;
  }
  function animerMarche(g, vitesse, dt) {
    const u = g.userData; u.phase += dt * vitesse * 2.6;
    const a = Math.sin(u.phase) * Math.min(0.8, vitesse * 0.2);
    u.jambes[0].rotation.x = a; u.jambes[1].rotation.x = -a; u.bras[0].rotation.x = -a * 0.8; u.bras[1].rotation.x = a * 0.8;
  }
  function construirePietons() {
    const hauts = [0x3a4a6a, 0x6a2a2a, 0x2a5a3a, 0x8a7a5a, 0x222222, 0x7a5a8a, 0xb0a090], bas = [0x1f2630, 0x3a3a3a, 0x2a2420, 0x40506a];
    for (let k = 0; k < 90; k++) {
      const pres = hasard() < 0.6, i = pres ? 2 + Math.floor(hasard() * 5) : Math.floor(hasard() * N), j = pres ? 2 + Math.floor(hasard() * 5) : Math.floor(hasard() * N);
      const x0 = LIGNES[i] + ROUTE / 2 + 1.5, x1 = LIGNES[i + 1] - ROUTE / 2 - 1.5, z0 = LIGNES[j] + ROUTE / 2 + 1.5, z1 = LIGNES[j + 1] - ROUTE / 2 - 1.5;
      const p = { mesh: fabriquerPersonne(hauts[k % hauts.length], bas[k % bas.length], [0xd9a77e, 0x8d5a3b, 0xf0c8a0, 0x5a3a28][k % 4]), x0, x1, z0, z1, s: hasard() * 4 * (x1 - x0), sens: hasard() < 0.5 ? 1 : -1, v: entre(1.1, 1.8), fuite: 0, ex: 0, ez: 0, vx: 0, vz: 0 };
      pietons.push(p);
    }
  }
  // Piétons : marche sur le trottoir, esquive, et accidents (ils tombent, restent au sol, se relèvent en colère)
  const CRIS = { fr: ["Aïe !", "Hé !", "Attention !", "Non mais ça va pas ?"], en: ["Ouch!", "Hey!", "Watch out!", "Are you crazy?"], es: ["¡Ay!", "¡Oye!", "¡Cuidado!"], it: ["Ahi!", "Ehi!", "Attenzione!"], pt: ["Ai!", "Ei!", "Cuidado!"], ar: ["آه!", "انتبه!"], zh: ["哎哟！", "小心！"] };
  let secousse = 0, texEx = null;
  function crier() {
    if (!sonActif || !window.speechSynthesis || speechSynthesis.speaking) return;
    const l = CRIS[langue()] ? langue() : "en", liste = CRIS[l];
    const u = new SpeechSynthesisUtterance(liste[Math.floor(Math.random() * liste.length)]);
    u.lang = { fr: "fr-FR", en: "en-US", es: "es-ES", it: "it-IT", pt: "pt-PT", ar: "ar-SA", zh: "zh-CN" }[l]; u.volume = 0.7; u.pitch = 0.8 + Math.random() * 0.6; u.rate = 1.15;
    speechSynthesis.speak(u);
  }
  function choc() { // bruit sourd du choc
    if (!audio || !sonActif) return;
    const now = audio.currentTime, o = audio.createOscillator(), g = audio.createGain();
    o.type = "sine"; o.frequency.setValueAtTime(140, now); o.frequency.exponentialRampToValueAtTime(45, now + 0.25);
    g.gain.setValueAtTime(0.25, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    o.connect(g).connect(audio.destination); o.start(now); o.stop(now + 0.32);
  }
  function exclamation(p) { // « ! » au-dessus de la tête quand le piéton est en colère
    if (!texEx) texEx = textureTexte("!", "#ff5c5c", 128, 128, 110);
    if (!p.ex3) { p.ex3 = new THREE.Sprite(new THREE.SpriteMaterial({ map: texEx, depthWrite: false })); p.ex3.scale.set(0.8, 0.8, 1); p.ex3.position.y = 2.5; p.mesh.add(p.ex3); }
    return p.ex3;
  }
  function renverser(p, v, x, z) {
    const fx = -Math.sin(v.cap), fz = -Math.cos(v.cap), s = Math.abs(v.vitesse);
    const ax = x + p.ex - v.x, az = z + p.ez - v.z, d = Math.hypot(ax, az) || 1;
    p.etat = "tombe"; p.t = 0; p.y = 0;
    p.vx = fx * s * 0.65 * Math.sign(v.vitesse || 1) + (ax / d) * 2.5; p.vz = fz * s * 0.65 * Math.sign(v.vitesse || 1) + (az / d) * 2.5; p.vy = 2.5 + s * 0.12;
    p.dirChute = Math.atan2(p.vx, p.vz);
    v.vx *= 0.72; v.vz *= 0.72; secousse = Math.min(0.6, 0.15 + s * 0.015);
    choc(); crier();
    // les passants autour prennent peur et s'écartent
    for (const q of pietons) {
      if (q === p || q.etat) continue;
      const dx = q.mesh.position.x - x, dz = q.mesh.position.z - z, dq = Math.hypot(dx, dz);
      if (dq < 14) { q.vx = (dx / (dq || 1)) * 6; q.vz = (dz / (dq || 1)) * 6; q.fuite = 1.2; }
    }
  }
  function marchePietons(dt) {
    const menace = aPied ? null : joueur;
    for (const p of pietons) {
      const l = p.x1 - p.x0, per = 4 * l;
      if (!p.etat) p.s = (((p.s + p.sens * p.v * dt) % per) + per) % per;
      let x, z, r;
      if (p.s < l) { x = p.x0 + p.s; z = p.z0; r = -Math.PI / 2; } else if (p.s < 2 * l) { x = p.x1; z = p.z0 + p.s - l; r = Math.PI; }
      else if (p.s < 3 * l) { x = p.x1 - (p.s - 2 * l); z = p.z1; r = Math.PI / 2; } else { x = p.x0; z = p.z1 - (p.s - 3 * l); r = 0; }
      if (p.sens < 0) r += Math.PI;

      if (p.etat === "tombe") { // projeté puis allongé au sol
        p.t += dt;
        p.ex += p.vx * dt; p.ez += p.vz * dt; p.vy -= 22 * dt; p.y = Math.max(0, p.y + p.vy * dt);
        if (p.y === 0) { p.vy = 0; p.vx *= Math.max(0, 1 - 5 * dt); p.vz *= Math.max(0, 1 - 5 * dt); }
        p.mesh.position.set(x + p.ex, 0.12 + p.y, z + p.ez);
        p.mesh.rotation.set(-Math.min(Math.PI / 2, p.t * 7), p.dirChute, 0, "YXZ");
        p.mesh.userData.bras.forEach((b, k) => (b.rotation.x = -1.2 - k * 0.6));
        if (p.t > 3.6) { p.etat = "releve"; p.t = 0; }
        continue;
      }
      if (p.etat === "releve") { // se relève doucement
        p.t += dt;
        p.mesh.rotation.set(-Math.PI / 2 * Math.max(0, 1 - p.t / 0.9), p.dirChute, 0, "YXZ");
        p.mesh.position.set(x + p.ex, 0.18, z + p.ez);
        if (p.t > 0.9) { p.etat = "colere"; p.t = 0; exclamation(p).visible = true; }
        continue;
      }
      if (p.etat === "colere") { // bras en l'air, se tourne vers la voiture
        p.t += dt;
        const cible = menace || joueur;
        p.mesh.rotation.set(0, Math.atan2(cible.x - p.mesh.position.x, cible.z - p.mesh.position.z), 0);
        const a = Math.sin(p.t * 14) * 0.3;
        p.mesh.userData.bras[0].rotation.x = -2.7 + a; p.mesh.userData.bras[1].rotation.x = -2.7 - a;
        p.mesh.userData.jambes.forEach((j) => (j.rotation.x = 0));
        if (p.t > 2.2) { p.etat = null; if (p.ex3) p.ex3.visible = false; }
        continue;
      }

      if (menace) {
        const dx = x + p.ex - menace.x, dz = z + p.ez - menace.z, d2 = dx * dx + dz * dz, vit = Math.abs(menace.vitesse);
        // choc : trop vite, trop près
        if (d2 < 2.4 * 2.4 && vit > 5) { renverser(p, menace, x, z); continue; }
        // esquive : décidée une fois quand la voiture approche (impossible si elle roule très vite)
        if (d2 < 30 && vit > 4 && !p.decide && p.fuite <= 0) {
          p.decide = true;
          if (vit < 13 && Math.random() < 0.55) { const d = Math.sqrt(d2) || 1; p.vx = (dx / d) * 7; p.vz = (dz / d) * 7; p.fuite = 0.7; }
        }
        if (d2 > 80) p.decide = false;
      }
      if (p.fuite > 0) { p.fuite -= dt; p.ex += p.vx * dt; p.ez += p.vz * dt; r = Math.atan2(p.vx, p.vz) + Math.PI; }
      else { p.ex *= 1 - Math.min(1, dt * 0.6); p.ez *= 1 - Math.min(1, dt * 0.6); }
      p.mesh.position.set(x + p.ex, 0.18, z + p.ez); p.mesh.rotation.set(0, r, 0);
      animerMarche(p.mesh, p.fuite > 0 ? 6 : p.v, dt);
    }
  }
  function construirePerso() {
    perso = { mesh: fabriquerPersonne(0x2b4f7a, 0x1d2430, 0xc89470), x: 0, z: 0, cap: 0, vitesse: 0 };
    perso.mesh.visible = false;
  }

  // Pluie fine autour de la caméra
  function construirePluie() {
    const n = 1400, pos = new Float32Array(n * 6);
    for (let k = 0; k < n; k++) { const x = (Math.random() - 0.5) * 80, y = Math.random() * 40, z = (Math.random() - 0.5) * 80; pos.set([x, y, z, x + 0.05, y + 0.9, z], k * 6); }
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    pluie = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xb8c4d0, transparent: true, opacity: 0.35 }));
    pluie.frustumCulled = false;
    scene.add(pluie);
  }
  function animerPluie(dt) {
    const pos = pluie.geometry.attributes.position.array, cx = camera.position.x, cz = camera.position.z, cy = camera.position.y;
    for (let k = 0; k < pos.length; k += 6) {
      pos[k + 1] -= 28 * dt; pos[k + 4] -= 28 * dt;
      if (pos[k + 1] < cy - 15) { const x = cx + (Math.random() - 0.5) * 80, z = cz + (Math.random() - 0.5) * 80, y = cy + 25; pos[k] = x; pos[k + 1] = y; pos[k + 2] = z; pos[k + 3] = x + 0.05; pos[k + 4] = y + 0.9; pos[k + 5] = z; }
    }
    pluie.geometry.attributes.position.needsUpdate = true;
  }

  // ---------- Collisions ----------
  function bloque(x, z, r) {
    const lim = BORD + QUAI - r;
    if (Math.abs(x) > lim || Math.abs(z) > lim) return true;
    for (const b of rects) {
      if (x < b.x0 - r || x > b.x1 + r || z < b.z0 - r || z > b.z1 + r) continue;
      const dx = Math.max(b.x0 - x, 0, x - b.x1), dz = Math.max(b.z0 - z, 0, z - b.z1);
      if (dx * dx + dz * dz < r * r) return true;
    }
    for (const c of cercles) { const dx = c.x - x, dz = c.z - z, rr = c.r + r; if (dx * dx + dz * dz < rr * rr) return true; }
    return false;
  }

  // ---------- Conduite et marche ----------
  function conduire(dt) {
    const v = joueur;
    const avant = touches.ArrowUp || touches.KeyW || touches.KeyZ || touches.tactileHaut;
    const arriere = touches.ArrowDown || touches.KeyS || touches.tactileBas;
    const gauche = touches.ArrowLeft || touches.KeyA || touches.KeyQ || touches.tactileGauche;
    const droite = touches.ArrowRight || touches.KeyD || touches.tactileDroite;
    const frein = touches.Space;
    const fx = -Math.sin(v.cap), fz = -Math.cos(v.cap);
    let long = v.vx * fx + v.vz * fz, lat = v.vx * -fz + v.vz * fx;
    if (avant) long += 24 * dt; else if (arriere) long -= (long > 0 ? 38 : 13) * dt;
    long *= 1 - (avant || arriere ? 0.45 : 1.3) * dt;
    if (frein) long *= 1 - 2.2 * dt;
    long = borne(long, -12, 47);
    lat *= Math.max(0, 1 - (frein ? 1.2 : 7.5) * dt);
    const virage = (gauche ? 1 : 0) - (droite ? 1 : 0);
    v.cap += virage * dt * 2.2 * Math.min(1, Math.abs(long) / 7) * Math.sign(long || 1) * (frein ? 1.4 : 1);
    v.vx = fx * long - fz * lat; v.vz = fz * long + fx * lat;
    v.vitesse = long;
    const nx = v.x + v.vx * dt, nz = v.z + v.vz * dt;
    if (!bloque(nx, nz, 1.9)) { v.x = nx; v.z = nz; }
    else if (!bloque(nx, v.z, 1.9)) { v.x = nx; v.vz *= -0.2; }
    else if (!bloque(v.x, nz, 1.9)) { v.z = nz; v.vx *= -0.2; }
    else { v.vx *= -0.3; v.vz *= -0.3; if (Math.abs(long) > 12) klaxon(0.08, 90); }
    // chocs avec les autres voitures
    for (const o of vehicules) {
      if (o === v) continue;
      const dx = o.x - v.x, dz = o.z - v.z, d2 = dx * dx + dz * dz;
      if (d2 < 3.6 * 3.6) {
        const d = Math.sqrt(d2) || 1;
        v.x -= (dx / d) * (3.6 - d) * 0.6; v.z -= (dz / d) * (3.6 - d) * 0.6;
        v.vx *= -0.35; v.vz *= -0.35;
        if (o.mode === "trafic") { o.vitesse = 0; o.attente = 0; }
      }
    }
    v.mesh.position.set(v.x, 0, v.z);
    v.mesh.rotation.y = v.cap;
    const corps = v.mesh.userData.corps;
    corps.rotation.z = borne(-lat * 0.012 - virage * Math.abs(long) * 0.002, -0.1, 0.1);
    corps.rotation.x = borne((avant ? -0.02 : 0) + (frein || arriere ? 0.03 : 0), -0.05, 0.05);
    v.mesh.children.slice(1).forEach((r, k) => { r.rotation.x -= long * dt / 0.42; if (k < 2) r.rotation.y = virage * 0.35; });
  }
  function marcher(dt) {
    const p = perso;
    const avant = touches.ArrowUp || touches.KeyW || touches.KeyZ || touches.tactileHaut;
    const arriere = touches.ArrowDown || touches.KeyS || touches.tactileBas;
    const gauche = touches.ArrowLeft || touches.KeyA || touches.KeyQ || touches.tactileGauche;
    const droite = touches.ArrowRight || touches.KeyD || touches.tactileDroite;
    const course = touches.ShiftLeft || touches.ShiftRight;
    p.cap += ((gauche ? 1 : 0) - (droite ? 1 : 0)) * dt * 2.8;
    const cible = avant ? (course ? 8 : 4.2) : arriere ? -2 : 0;
    p.vitesse += (cible - p.vitesse) * Math.min(1, dt * 8);
    const nx = p.x - Math.sin(p.cap) * p.vitesse * dt, nz = p.z - Math.cos(p.cap) * p.vitesse * dt;
    if (!bloque(nx, nz, 0.4)) { p.x = nx; p.z = nz; } else if (!bloque(nx, p.z, 0.4)) p.x = nx; else if (!bloque(p.x, nz, 0.4)) p.z = nz;
    for (const o of vehicules) { const dx = p.x - o.x, dz = p.z - o.z, d = Math.hypot(dx, dz); if (d < 2.2 && d > 0) { p.x = o.x + (dx / d) * 2.2; p.z = o.z + (dz / d) * 2.2; } }
    p.mesh.position.set(p.x, surTrottoir(p.x, p.z) ? 0.18 : 0, p.z);
    p.mesh.rotation.y = p.cap + Math.PI;
    animerMarche(p.mesh, Math.abs(p.vitesse), dt);
  }
  function surTrottoir(x, z) {
    const dans = (v) => { const r = (((v + DEMI) % P) + P) % P; return r > ROUTE / 2 && r < P - ROUTE / 2; };
    return Math.abs(x) < DEMI && Math.abs(z) < DEMI && dans(x) && dans(z);
  }
  function monterDescendre() {
    if (aPied) {
      if (!voitureProche) return;
      const v = voitureProche;
      if (joueur && joueur !== v && joueur.mode === "joueur") joueur.mode = "garee";
      v.mode = "joueur"; v.cap = v.mesh.rotation.y; v.x = v.mesh.position.x; v.z = v.mesh.position.z; v.vx = v.vz = 0; v.vitesse = 0;
      joueur = v; aPied = false; perso.mesh.visible = false;
    } else if (Math.abs(joueur.vitesse) < 7) {
      joueur.mode = "garee"; joueur.vx = joueur.vz = 0; joueur.vitesse = 0;
      const gx = -Math.cos(joueur.cap), gz = Math.sin(joueur.cap); // côté gauche
      perso.x = joueur.x + gx * 2.3; perso.z = joueur.z + gz * 2.3;
      if (bloque(perso.x, perso.z, 0.4)) { perso.x = joueur.x - gx * 2.3; perso.z = joueur.z - gz * 2.3; }
      perso.cap = joueur.cap; perso.vitesse = 0; aPied = true; perso.mesh.visible = true;
    }
  }

  function suivreCamera(dt) {
    let cible, regard;
    if (aPied) {
      const fx = -Math.sin(perso.cap), fz = -Math.cos(perso.cap);
      cible = new THREE.Vector3(perso.x - fx * 5.5, 2.9, perso.z - fz * 5.5);
      regard = new THREE.Vector3(perso.x + fx * 2, 1.6, perso.z + fz * 2);
    } else {
      const fx = -Math.sin(joueur.cap), fz = -Math.cos(joueur.cap), recul = 9.5 + Math.abs(joueur.vitesse) * 0.1;
      cible = new THREE.Vector3(joueur.x - fx * recul, 3.9 + Math.abs(joueur.vitesse) * 0.03, joueur.z - fz * recul);
      regard = new THREE.Vector3(joueur.x + fx * 5, 1.4, joueur.z + fz * 5);
    }
    camera.position.lerp(cible, Math.min(1, dt * (aPied ? 6 : 4.5)));
    if (secousse > 0) { camera.position.x += (Math.random() - 0.5) * secousse; camera.position.y += (Math.random() - 0.5) * secousse; secousse = Math.max(0, secousse - dt * 1.5); }
    camera.lookAt(regard);
  }

  // ---------- Missions, HUD, radar ----------
  function position() { return aPied ? perso : joueur; }
  function verifier(temps) {
    const moi = position();
    for (const m of missions) {
      const vu = decouverts.has(m.ev.id);
      m.faisceau.material.opacity = vu ? 0.07 : 0.24 + 0.12 * Math.sin(temps * 3 + m.x);
      m.etiquette.material.opacity = vu ? 0.3 : 1;
      if (!vu && (m.x - moi.x) ** 2 + (m.z - moi.z) ** 2 < 5 ** 2) decouvrir(m);
    }
    repereProche = REPERES.find((r) => r.entree && (r.entree.x - moi.x) ** 2 + (r.entree.z - moi.z) ** 2 < 4.5 ** 2) || null;
    voitureProche = null;
    if (aPied) { let best = 4.5 ** 2; for (const v of vehicules) { const d = (v.mesh.position.x - perso.x) ** 2 + (v.mesh.position.z - perso.z) ** 2; if (d < best) { best = d; voitureProche = v; } } }
    const invite = $(".vi-entrer", racine);
    invite.hidden = !repereProche && !voitureProche;
    invite.textContent = repereProche ? t("vi_entrer") : voitureProche ? t("vi_monter") : "";
    for (const r of REPERES) if (r.entree) r.entree.anneau.rotation.z = temps;
    // nom du quartier, comme dans les jeux de ville
    const i = borne(Math.floor((moi.x + DEMI) / P), 0, N - 1), j = borne(Math.floor((moi.z + DEMI) / P), 0, N - 1);
    const q = quartier(i - (N - 1) / 2, j - (N - 1) / 2);
    if (q !== quartierCourant) { quartierCourant = q; const e = $(".vi-quartier", racine); e.textContent = t("vi_q_" + q); e.classList.remove("visible"); void e.offsetWidth; e.classList.add("visible"); clearTimeout(verifier.m); verifier.m = setTimeout(() => e.classList.remove("visible"), 3200); }
  }

  async function decouvrir(m) {
    decouverts.add(m.ev.id);
    try { localStorage.setItem("ville-decouverts", JSON.stringify([...decouverts])); } catch { /* indisponible */ }
    const tx = window.textesEvenement ? await window.textesEvenement(m.ev) : langue() === "fr" ? m.ev.fr : m.ev.en;
    const grand = $(".vi-grand", racine);
    grand.textContent = `${m.ev.annee} · ${tx.titre}`;
    grand.classList.remove("visible"); void grand.offsetWidth; grand.classList.add("visible");
    const carte = $(".vi-notif", racine);
    carte.className = "vi-notif " + (m.ev.projection ? "projection" : m.ev.gravite);
    carte.replaceChildren(elt("span", "vi-annee", String(m.ev.annee) + (m.ev.projection ? " · " + t("vi_projection") : "")), elt("strong", null, tx.titre), elt("p", null, tx.texte));
    void carte.offsetWidth; carte.classList.add("visible");
    clearTimeout(decouvrir.minuteur);
    decouvrir.minuteur = setTimeout(() => { carte.classList.remove("visible"); grand.classList.remove("visible"); }, 6500);
    jingle();
    majHud();
    const annees = new Set((window.EVENEMENTS_DONNEES || []).filter((e) => decouverts.has(e.id)).map((e) => e.annee));
    if (annees.size >= 41) setTimeout(() => { grand.textContent = t("vi_bravo"); grand.classList.add("visible"); }, 2500);
  }
  const prochaine = () => missions.filter((m) => !decouverts.has(m.ev.id)).sort((a, b) => a.ev.annee - b.ev.annee)[0];

  function majHud() {
    $(".vi-compteur", racine).textContent = `${t("vi_trouves")} : ${decouverts.size} / ${missions.length}`;
    const p = prochaine();
    $(".vi-prochaine", racine).textContent = p ? `${t("vi_suivant")} : ${p.ev.annee}` : "";
    const h = Math.floor(minutesJeu / 60) % 24, mn = Math.floor(minutesJeu % 60);
    $(".vi-heure", racine).textContent = `${String(h).padStart(2, "0")}:${String(mn).padStart(2, "0")}`;
  }

  // Radar rond qui tourne avec le joueur (le haut = devant)
  function dessinerRadar() {
    const l = radar.width, c = l / 2, ech = c / 170, moi = position(), cap = aPied ? perso.cap : joueur.cap;
    rctx.save();
    rctx.clearRect(0, 0, l, l);
    rctx.beginPath(); rctx.arc(c, c, c - 2, 0, Math.PI * 2); rctx.clip();
    rctx.fillStyle = "#2b4a5c"; rctx.fillRect(0, 0, l, l); // eau
    rctx.translate(c, c); rctx.rotate(cap);
    const X = (x) => (x - moi.x) * ech, Z = (z) => (z - moi.z) * ech;
    rctx.fillStyle = "#4b5056"; rctx.fillRect(X(-BORD - QUAI), Z(-BORD - QUAI), 2 * (BORD + QUAI) * ech, 2 * (BORD + QUAI) * ech);
    rctx.fillStyle = "#24272b";
    for (const L of LIGNES) { rctx.fillRect(X(L - ROUTE / 2), Z(-BORD), ROUTE * ech, 2 * BORD * ech); rctx.fillRect(X(-BORD), Z(L - ROUTE / 2), 2 * BORD * ech, ROUTE * ech); }
    for (const r of REPERES) if (r.entree) { rctx.fillStyle = r.couleur; rctx.fillRect(X(r.entree.x) - 5, Z(r.entree.z) - 14, 10, 10); }
    rctx.fillStyle = "rgba(220,220,220,.55)";
    for (const v of vehicules) if (v !== joueur || aPied) rctx.fillRect(X(v.mesh.position.x) - 1.5, Z(v.mesh.position.z) - 1.5, 3, 3);
    const p = prochaine();
    for (const m of missions) {
      if (decouverts.has(m.ev.id)) continue;
      let x = X(m.x), z = Z(m.z);
      const d = Math.hypot(x, z), max = c - 8;
      if (m === p && d > max) { x *= max / d; z *= max / d; } else if (d > max + 4) continue;
      rctx.fillStyle = "#" + (COULEUR_EV[m.ev.projection ? "projection" : m.ev.gravite] || COULEUR_EV.info).toString(16).padStart(6, "0");
      rctx.beginPath(); rctx.arc(x, z, m === p ? 5 : 3, 0, Math.PI * 2); rctx.fill();
      if (m === p) { rctx.strokeStyle = "#fff"; rctx.lineWidth = 1.5; rctx.stroke(); }
    }
    rctx.restore();
    // le joueur au centre
    rctx.fillStyle = "#fff"; rctx.beginPath(); rctx.moveTo(c, c - 8); rctx.lineTo(c + 6, c + 6); rctx.lineTo(c, c + 3); rctx.lineTo(c - 6, c + 6); rctx.fill();
    rctx.strokeStyle = "rgba(0,0,0,.6)"; rctx.lineWidth = 3; rctx.beginPath(); rctx.arc(c, c, c - 2, 0, Math.PI * 2); rctx.stroke();
    if (p) { const a = Math.atan2(p.x - moi.x, p.z - moi.z) - cap + Math.PI; $(".vi-fleche", racine).style.transform = `rotate(${-a}rad)`; }
  }

  // ---------- Sons (synthétisés, aucun fichier) ----------
  function demarrerSon() {
    if (audio) { audio.resume?.(); return; }
    try { audio = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    const osc = audio.createOscillator(), osc2 = audio.createOscillator(), filtre = audio.createBiquadFilter(), gain = audio.createGain();
    osc.type = "sawtooth"; osc2.type = "square"; filtre.type = "lowpass"; filtre.frequency.value = 380; gain.gain.value = 0;
    osc.connect(filtre); osc2.connect(filtre); filtre.connect(gain).connect(audio.destination); osc.start(); osc2.start();
    moteur = { osc, osc2, gain, filtre };
  }
  function sonMoteur() {
    if (!moteur) return;
    const v = aPied ? 0 : Math.abs(joueur.vitesse), now = audio.currentTime;
    moteur.gain.gain.setTargetAtTime(sonActif && ouvert && !aPied ? 0.03 + v * 0.0006 : 0, now, 0.1);
    moteur.osc.frequency.setTargetAtTime(42 + v * 2.4, now, 0.08);
    moteur.osc2.frequency.setTargetAtTime(21 + v * 1.2, now, 0.08);
  }
  function klaxon(duree = 0.35, f = 370) {
    if (!audio || !sonActif || audio.state !== "running") return;
    const now = audio.currentTime, g = audio.createGain(); g.gain.setValueAtTime(0.06, now); g.gain.exponentialRampToValueAtTime(0.001, now + duree);
    for (const fr of [f, f * 1.19]) { const o = audio.createOscillator(); o.type = "square"; o.frequency.value = fr; o.connect(g); o.start(now); o.stop(now + duree); }
    g.connect(audio.destination);
  }
  function jingle() {
    if (!audio || !sonActif) return;
    const now = audio.currentTime;
    [523, 659, 784, 1047].forEach((f, k) => { const o = audio.createOscillator(), g = audio.createGain(); o.type = "triangle"; o.frequency.value = f; g.gain.setValueAtTime(0.07, now + k * 0.09); g.gain.exponentialRampToValueAtTime(0.001, now + k * 0.09 + 0.25); o.connect(g).connect(audio.destination); o.start(now + k * 0.09); o.stop(now + k * 0.09 + 0.3); });
  }

  // ---------- Boucle ----------
  let dernierRadar = 0, dernierHud = 0;
  function boucle(temps) {
    anime = requestAnimationFrame(boucle);
    if (document.hidden) return;
    const dt = Math.min(0.05, horloge.getDelta());
    if (aPied) marcher(dt); else conduire(dt);
    circulation(dt);
    marchePietons(dt);
    train.s += 17 * dt;
    train.voitures.forEach((v, k) => { const p = pointBoucle(train.s - k * 12.6); v.position.set(p.x, train.y, p.z); v.rotation.y = p.r; });
    suivreCamera(dt);
    animerPluie(dt);
    verifier(temps / 1000);
    minutesJeu += dt;
    sonMoteur();
    rendu.render(scene, camera);
    if (temps - dernierRadar > 66) { dessinerRadar(); dernierRadar = temps; }
    if (temps - dernierHud > 500) { majHud(); dernierHud = temps; }
  }

  // ---------- Interface ----------
  function construireInterface() {
    racine = elt("section", "ville3d");
    racine.setAttribute("role", "dialog"); racine.setAttribute("aria-modal", "true");
    racine.innerHTML = `
      <div class="vi-scene"></div>
      <div class="vi-haut"><strong class="vi-titre"></strong><span class="vi-compteur"></span><span class="vi-prochaine"></span><span class="vi-fleche" aria-hidden="true">➤</span></div>
      <div class="vi-coin"><span class="vi-heure"></span></div>
      <canvas class="vi-carte" width="190" height="190" aria-hidden="true"></canvas>
      <p class="vi-grand" role="status"></p>
      <p class="vi-quartier" aria-hidden="true"></p>
      <div class="vi-notif" role="status"></div>
      <p class="vi-entrer" hidden></p>
      <p class="vi-aide"></p>
      <p class="vi-etat"></p>
      <button type="button" class="vi-quitter"></button>
      <div class="vi-tactile" aria-hidden="true"><button data-t="tactileGauche">◀</button><button data-t="tactileHaut">▲</button><button data-t="tactileBas">▼</button><button data-t="tactileDroite">▶</button><button data-t="monter">F</button><button data-t="entrer">E</button></div>`;
    document.body.append(racine);
    radar = $(".vi-carte", racine); rctx = radar.getContext("2d");
    $(".vi-quitter", racine).addEventListener("click", fermer);
    racine.querySelectorAll(".vi-tactile button").forEach((b) => {
      const k = b.dataset.t;
      const on = (e) => { e.preventDefault(); if (k === "entrer") entrer(); else if (k === "monter") monterDescendre(); else touches[k] = true; };
      const off = () => { touches[k] = false; };
      b.addEventListener("pointerdown", on); b.addEventListener("pointerup", off); b.addEventListener("pointerleave", off);
    });
    libelles();
  }
  function libelles() {
    if (!racine) return;
    $(".vi-titre", racine).textContent = t("vi_titre");
    $(".vi-quitter", racine).textContent = "✕ " + t("vi_quitter");
    $(".vi-aide", racine).textContent = t("vi_aide");
    racine.setAttribute("aria-label", t("vi_titre"));
    if (missions.length) majHud();
  }
  function entrer() {
    if (!repereProche) return;
    const app = repereProche.app;
    fermer();
    window.ouvrirFenetre?.(app);
  }
  function clavier(e) {
    if (!ouvert) return;
    if (e.type === "keydown") {
      if (e.code === "Escape") { fermer(); return; }
      if (e.code === "KeyE" && !e.repeat) { entrer(); return; }
      if (e.code === "KeyF" && !e.repeat) { monterDescendre(); return; }
      if (e.code === "KeyH" && !e.repeat) klaxon();
      if (e.code === "KeyM" && !e.repeat) sonActif = !sonActif;
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    }
    touches[e.code] = e.type === "keydown";
  }

  async function ouvrir() {
    if (!racine) construireInterface();
    racine.hidden = false; ouvert = true;
    document.body.classList.add("en-ville");
    demarrerSon();
    $(".vi-etat", racine).textContent = t("vi_charge");
    try {
      if (!THREE) {
        const module = await import(THREE_URL);
        THREE = module;
        rendu = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
        rendu.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
        $(".vi-scene", racine).append(rendu.domElement);
        camera = new THREE.PerspectiveCamera(62, 1, 0.3, 1400);
        horloge = new THREE.Clock();
        try { JSON.parse(localStorage.getItem("ville-decouverts") || "[]").forEach((id) => decouverts.add(id)); } catch { /* vide */ }
        construire();
        camera.position.set(joueur.x, 6, joueur.z + 14);
      }
      $(".vi-etat", racine).textContent = "";
      redimensionner();
      majHud();
      horloge.getDelta();
      if (!anime) anime = requestAnimationFrame(boucle);
      $(".vi-quitter", racine).focus();
    } catch (err) {
      console.warn(err);
      $(".vi-etat", racine).textContent = t("vi_erreur");
    }
  }
  function fermer() {
    ouvert = false; touches = {};
    cancelAnimationFrame(anime); anime = null;
    if (racine) racine.hidden = true;
    document.body.classList.remove("en-ville");
    audio?.suspend?.();
  }
  function redimensionner() {
    if (!rendu || !ouvert) return;
    const l = innerWidth, h = innerHeight;
    rendu.setSize(l, h); camera.aspect = l / h; camera.updateProjectionMatrix();
  }

  window.ouvrirVille3D = ouvrir;
  window.ouvrirVille3D._dev = () => ({ pietons, joueur }); // pour les tests automatiques
  window.ouvrirVille3D.etat = () => ({ aPied, vehicules: vehicules.map((v) => [v.mode, Math.round(v.x), Math.round(v.z)]), pietons: pietons.length, auSol: pietons.filter((p) => p.etat).length, joueur: joueur && [Math.round(joueur.x), Math.round(joueur.z), joueur.vitesse] });
  document.addEventListener("DOMContentLoaded", () => {
    // L'icône et l'entrée de menu ouvrent la ville en plein écran (et non une fenêtre)
    document.addEventListener("click", (e) => { if (e.target.closest("[data-ville3d]")) { e.preventDefault(); ouvrir(); } });
    addEventListener("keydown", clavier); addEventListener("keyup", clavier);
    addEventListener("resize", redimensionner);
    document.addEventListener("langue", libelles);
  });
})();
