// Ville_3D.exe : le musée en ville 3D, façon jeu en monde ouvert (vue à la 3e personne, en voiture).
//  • Les salles du musée sont des bâtiments avec une enseigne lumineuse : on s'arrête devant et on appuie sur E pour entrer.
//  • Chaque événement 2006–2046 (js/evenements.js) est un point de mission : on passe dedans pour le découvrir.
//  • Mini-carte, compteur de découvertes, flèche vers la prochaine année.
// Three.js est chargé seulement au lancement du mode (rien n'est téléchargé avant). Le bureau reste intact derrière.

const TRADUCTIONS_VILLE = {
  fr: { f_ville: "Ville_3D.exe", vi_titre: "Ville 3D", vi_charge: "Construction de la ville…", vi_erreur: "La ville 3D ne peut pas s'afficher sur cet appareil.", vi_quitter: "Quitter la ville", vi_aide: "Flèches ou ZQSD : conduire · Espace : frein · E : entrer · Échap : quitter", vi_trouves: "Événements découverts", vi_entrer: "Appuie sur E pour entrer", vi_suivant: "Prochaine année", vi_bravo: "Bravo ! Tu as découvert les 41 années, de 2006 à 2046.", vi_projection: "Projection" },
  en: { f_ville: "City_3D.exe", vi_titre: "3D City", vi_charge: "Building the city…", vi_erreur: "The 3D city cannot be shown on this device.", vi_quitter: "Leave the city", vi_aide: "Arrows or WASD: drive · Space: brake · E: enter · Esc: leave", vi_trouves: "Events discovered", vi_entrer: "Press E to enter", vi_suivant: "Next year", vi_bravo: "Well done! You discovered all 41 years, from 2006 to 2046.", vi_projection: "Projection" },
  ar: { f_ville: "المدينة_ثلاثية_الأبعاد.exe", vi_titre: "مدينة ثلاثية الأبعاد", vi_charge: "جارٍ بناء المدينة…", vi_erreur: "لا يمكن عرض المدينة ثلاثية الأبعاد على هذا الجهاز.", vi_quitter: "مغادرة المدينة", vi_aide: "الأسهم: القيادة · المسافة: الفرامل · E: الدخول · Esc: المغادرة", vi_trouves: "الأحداث المكتشفة", vi_entrer: "اضغط E للدخول", vi_suivant: "السنة التالية", vi_bravo: "أحسنت! اكتشفت السنوات الإحدى والأربعين من 2006 إلى 2046.", vi_projection: "إسقاط" },
  zh: { f_ville: "3D城市.exe", vi_titre: "3D 城市", vi_charge: "正在建造城市…", vi_erreur: "此设备无法显示 3D 城市。", vi_quitter: "离开城市", vi_aide: "方向键或 WASD：驾驶 · 空格：刹车 · E：进入 · Esc：离开", vi_trouves: "已发现的事件", vi_entrer: "按 E 进入", vi_suivant: "下一年", vi_bravo: "太棒了！你发现了 2006 到 2046 年的全部 41 年。", vi_projection: "预测" },
  es: { f_ville: "Ciudad_3D.exe", vi_titre: "Ciudad 3D", vi_charge: "Construyendo la ciudad…", vi_erreur: "La ciudad 3D no puede mostrarse en este dispositivo.", vi_quitter: "Salir de la ciudad", vi_aide: "Flechas o WASD: conducir · Espacio: frenar · E: entrar · Esc: salir", vi_trouves: "Acontecimientos descubiertos", vi_entrer: "Pulsa E para entrar", vi_suivant: "Próximo año", vi_bravo: "¡Bravo! Has descubierto los 41 años, de 2006 a 2046.", vi_projection: "Proyección" },
  it: { f_ville: "Città_3D.exe", vi_titre: "Città 3D", vi_charge: "Costruzione della città…", vi_erreur: "La città 3D non può essere mostrata su questo dispositivo.", vi_quitter: "Esci dalla città", vi_aide: "Frecce o WASD: guida · Spazio: freno · E: entra · Esc: esci", vi_trouves: "Eventi scoperti", vi_entrer: "Premi E per entrare", vi_suivant: "Anno successivo", vi_bravo: "Bravo! Hai scoperto tutti i 41 anni, dal 2006 al 2046.", vi_projection: "Proiezione" },
  pt: { f_ville: "Cidade_3D.exe", vi_titre: "Cidade 3D", vi_charge: "Construindo a cidade…", vi_erreur: "A cidade 3D não pode ser exibida neste dispositivo.", vi_quitter: "Sair da cidade", vi_aide: "Setas ou WASD: dirigir · Espaço: frear · E: entrar · Esc: sair", vi_trouves: "Acontecimentos descobertos", vi_entrer: "Aperte E para entrar", vi_suivant: "Próximo ano", vi_bravo: "Parabéns! Você descobriu os 41 anos, de 2006 a 2046.", vi_projection: "Projeção" },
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

  const TAILLE = 560, PAS = 70, ROUTE = 14; // ville de 560 × 560, un pâté de maisons tous les 70, routes de 14 de large
  // Bâtiments repères : une salle du musée par bâtiment (fenêtre ouverte en entrant)
  const REPERES = [
    { app: "passe", nom: { fr: "SALLE DU PASSÉ", en: "PAST ROOM" }, couleur: "#e0a040", case: [-2, -2] },
    { app: "futur", nom: { fr: "SALLE DU FUTUR", en: "FUTURE ROOM" }, couleur: "#5fe0a0", case: [1, -2] },
    { app: "casino", nom: { fr: "CASINO", en: "CASINO" }, couleur: "#ff4f8b", case: [-2, 1] },
    { app: "portail", nom: { fr: "PORTAIL TEMPOREL", en: "TIME PORTAL" }, couleur: "#5fb3ff", case: [1, 1] },
    { app: "alertes", nom: { fr: "FIL DU MONDE", en: "WORLD FEED" }, couleur: "#ffd166", case: [-1, -3] },
    { app: "population", nom: { fr: "POPULATION", en: "POPULATION" }, couleur: "#8fd694", case: [2, -1] },
    { app: "avion", nom: { fr: "AÉROPORT", en: "AIRPORT" }, couleur: "#c9d6ff", case: [-3, 0] },
    { app: "docagent", nom: { fr: "DOCAGENT", en: "DOCAGENT" }, couleur: "#a78bfa", case: [0, 2] },
  ];
  const COULEUR_EV = { critique: 0xff5c85, majeure: 0xf0b450, info: 0x6ee6a8, projection: 0x6ec8ff };

  let THREE, rendu, scene, camera, horloge, racine, anime = null, ouvert = false;
  let voiture, vitesse = 0, cap = 0, touches = {}, obstacles = [], missions = [], decouverts = new Set(), repereProche = null;
  let miniCarte, mctx;

  // ---------- Textures dessinées (aucun fichier image) ----------
  function textureFenetres(couleurBase) {
    const c = document.createElement("canvas"); c.width = 64; c.height = 128;
    const g = c.getContext("2d");
    g.fillStyle = couleurBase; g.fillRect(0, 0, 64, 128);
    for (let y = 6; y < 128; y += 12) for (let x = 5; x < 64; x += 10) {
      const allume = Math.random() < 0.45;
      g.fillStyle = allume ? `rgba(255,${200 + Math.random() * 55 | 0},${120 + Math.random() * 80 | 0},${0.7 + Math.random() * 0.3})` : "rgba(20,30,45,.9)";
      g.fillRect(x, y, 6, 7);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  function textureTexte(texte, couleur, l = 512, h = 128, taille = 64) {
    const c = document.createElement("canvas"); c.width = l; c.height = h;
    const g = c.getContext("2d");
    g.font = `bold ${taille}px Segoe UI, system-ui, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
    g.shadowColor = couleur; g.shadowBlur = 24; g.fillStyle = couleur;
    g.fillText(texte, l / 2, h / 2); g.shadowBlur = 0; g.fillStyle = "#fff"; g.globalAlpha = 0.85; g.fillText(texte, l / 2, h / 2);
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  function textureSol() {
    const c = document.createElement("canvas"); c.width = c.height = 1024;
    const g = c.getContext("2d");
    g.fillStyle = "#1b2430"; g.fillRect(0, 0, 1024, 1024);
    const k = 1024 / TAILLE;
    for (let v = -TAILLE / 2; v <= TAILLE / 2; v += PAS) {
      const p = (v + TAILLE / 2) * k, r = ROUTE * k;
      g.fillStyle = "#2b2f36"; g.fillRect(p - r / 2, 0, r, 1024); g.fillRect(0, p - r / 2, 1024, r);
      g.strokeStyle = "rgba(255,210,90,.7)"; g.setLineDash([10, 10]); g.lineWidth = 1.5;
      g.beginPath(); g.moveTo(p, 0); g.lineTo(p, 1024); g.moveTo(0, p); g.lineTo(1024, p); g.stroke(); g.setLineDash([]);
    }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return tex;
  }

  // ---------- Construction de la ville ----------
  function construire() {
    scene = new THREE.Scene();
    scene.background = new THREE.Color(0x1a1033);
    scene.fog = new THREE.Fog(0x2a1a4a, 90, 320);
    // Ciel de coucher de soleil : grande sphère dégradée
    const ciel = new THREE.Mesh(new THREE.SphereGeometry(600, 24, 12), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: "varying vec3 p; void main(){ float h = normalize(p).y; vec3 bas = vec3(1.0,0.45,0.25); vec3 milieu = vec3(0.55,0.2,0.55); vec3 haut = vec3(0.06,0.05,0.2); vec3 c = h < 0.15 ? mix(bas, milieu, smoothstep(-0.05,0.15,h)) : mix(milieu, haut, smoothstep(0.15,0.6,h)); gl_FragColor = vec4(c,1.0); }",
    }));
    scene.add(ciel);
    scene.add(new THREE.HemisphereLight(0xffc6a0, 0x202040, 0.9));
    const soleil = new THREE.DirectionalLight(0xffb070, 1.1); soleil.position.set(-120, 80, -60); scene.add(soleil);

    const sol = new THREE.Mesh(new THREE.PlaneGeometry(TAILLE + 200, TAILLE + 200), new THREE.MeshLambertMaterial({ map: textureSol() }));
    sol.material.map.repeat.set(1, 1);
    sol.rotation.x = -Math.PI / 2; scene.add(sol);

    // Bâtiments : un ou quatre par pâté, avec fenêtres éclairées
    const couleurs = ["#2c3e5c", "#3b2c5c", "#24414a", "#4a2c3a", "#2f3a2c"];
    const textures = couleurs.map(textureFenetres);
    const pates = TAILLE / PAS;
    for (let i = 0; i < pates; i++) for (let j = 0; j < pates; j++) {
      const cx = -TAILLE / 2 + PAS / 2 + i * PAS, cz = -TAILLE / 2 + PAS / 2 + j * PAS;
      const ci = i - pates / 2, cj = j - pates / 2;
      const repere = REPERES.find((r) => r.case[0] === ci && r.case[1] === cj);
      if (repere) { batimentRepere(repere, cx, cz); continue; }
      if (Math.random() < 0.12) { parc(cx, cz); continue; }
      const div = Math.random() < 0.6 ? 2 : 1, dim = (PAS - ROUTE - 6) / div;
      for (let a = 0; a < div; a++) for (let b = 0; b < div; b++) {
        const x = cx - (PAS - ROUTE) / 2 + 3 + dim / 2 + a * dim, z = cz - (PAS - ROUTE) / 2 + 3 + dim / 2 + b * dim;
        const hauteur = 10 + Math.random() ** 2 * 70, larg = dim - 3;
        const tex = textures[(Math.random() * textures.length) | 0].clone(); tex.needsUpdate = true;
        tex.repeat.set(Math.max(1, larg / 8), Math.max(1, hauteur / 10));
        const m = new THREE.Mesh(new THREE.BoxGeometry(larg, hauteur, larg), new THREE.MeshLambertMaterial({ map: tex, emissive: 0xffffff, emissiveMap: tex, emissiveIntensity: 0.55 }));
        m.position.set(x, hauteur / 2, z); scene.add(m);
        obstacles.push({ x, z, r: larg / 2 + 1.2 });
      }
    }
    // Lampadaires le long des grandes avenues
    const lampe = new THREE.MeshBasicMaterial({ color: 0xffd28a });
    for (let v = -TAILLE / 2 + PAS; v < TAILLE / 2; v += PAS) for (let u = -TAILLE / 2; u < TAILLE / 2; u += 35) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.6, 8, 6), lampe); b.position.set(v + ROUTE / 2 + 0.8, 6, u); scene.add(b);
    }
    construireMissions();
    construireVoiture();
  }

  function batimentRepere(r, cx, cz) {
    const larg = PAS - ROUTE - 10, hauteur = 34;
    const mat = new THREE.MeshLambertMaterial({ color: new THREE.Color(r.couleur).multiplyScalar(0.35), emissive: new THREE.Color(r.couleur), emissiveIntensity: 0.18 });
    const m = new THREE.Mesh(new THREE.BoxGeometry(larg, hauteur, larg), mat);
    m.position.set(cx, hauteur / 2, cz); scene.add(m);
    obstacles.push({ x: cx, z: cz, r: larg / 2 + 1.2 });
    // Enseigne lumineuse sur les quatre faces
    const nom = r.nom[langue()] || r.nom.en || r.nom.fr;
    const tex = textureTexte(nom, r.couleur);
    for (let k = 0; k < 4; k++) {
      const enseigne = new THREE.Mesh(new THREE.PlaneGeometry(larg * 0.95, larg * 0.24), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      const a = k * Math.PI / 2;
      enseigne.position.set(cx + Math.sin(a) * (larg / 2 + 0.2), hauteur * 0.78, cz + Math.cos(a) * (larg / 2 + 0.2));
      enseigne.rotation.y = a; scene.add(enseigne);
    }
    // Zone d'entrée (anneau au sol devant la façade sud)
    const zone = new THREE.Mesh(new THREE.RingGeometry(3.2, 4.2, 32), new THREE.MeshBasicMaterial({ color: r.couleur, transparent: true, opacity: 0.85, side: THREE.DoubleSide }));
    zone.rotation.x = -Math.PI / 2; zone.position.set(cx, 0.06, cz + larg / 2 + 5); scene.add(zone);
    r.entree = { x: cx, z: cz + larg / 2 + 5, anneau: zone };
  }

  function parc(cx, cz) {
    const herbe = new THREE.Mesh(new THREE.PlaneGeometry(PAS - ROUTE, PAS - ROUTE), new THREE.MeshLambertMaterial({ color: 0x1f5a3a }));
    herbe.rotation.x = -Math.PI / 2; herbe.position.set(cx, 0.03, cz); scene.add(herbe);
    for (let k = 0; k < 8; k++) {
      const x = cx + (Math.random() - 0.5) * (PAS - ROUTE - 8), z = cz + (Math.random() - 0.5) * (PAS - ROUTE - 8);
      const tronc = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 3), new THREE.MeshLambertMaterial({ color: 0x5a3a20 }));
      const feuillage = new THREE.Mesh(new THREE.ConeGeometry(2.2, 5, 8), new THREE.MeshLambertMaterial({ color: 0x2f8a4f }));
      tronc.position.set(x, 1.5, z); feuillage.position.set(x, 5, z); scene.add(tronc, feuillage);
      obstacles.push({ x, z, r: 1.2 });
    }
  }

  // Points de mission : un par événement, posés sur les routes, dans l'ordre des années
  function construireMissions() {
    const evs = [...(window.EVENEMENTS_DONNEES || [])].sort((a, b) => a.annee - b.annee);
    const lignes = [];
    for (let v = -TAILLE / 2 + PAS; v < TAILLE / 2; v += PAS) lignes.push(v);
    evs.forEach((ev, i) => {
      // spirale régulière sur les carrefours et milieux de routes
      const a = i * 2.399, rayon = 40 + (i / evs.length) * (TAILLE / 2 - 60);
      let x = Math.cos(a) * rayon, z = Math.sin(a) * rayon;
      // aimanté sur la route la plus proche
      const proche = (v) => lignes.reduce((m, l) => (Math.abs(l - v) < Math.abs(m - v) ? l : m), lignes[0]);
      if (Math.abs(proche(x) - x) < Math.abs(proche(z) - z)) x = proche(x); else z = proche(z);
      const couleur = COULEUR_EV[ev.projection ? "projection" : ev.gravite] || COULEUR_EV.info;
      const faisceau = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.2, 60, 16, 1, true), new THREE.MeshBasicMaterial({ color: couleur, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide }));
      faisceau.position.set(x, 30, z); scene.add(faisceau);
      const etiquette = new THREE.Sprite(new THREE.SpriteMaterial({ map: textureTexte(String(ev.annee), "#" + couleur.toString(16).padStart(6, "0"), 256, 128, 84), depthWrite: false }));
      etiquette.scale.set(10, 5, 1); etiquette.position.set(x, 9, z); scene.add(etiquette);
      missions.push({ ev, x, z, faisceau, etiquette });
    });
  }

  function construireVoiture() {
    voiture = new THREE.Group();
    const caisse = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.9, 4.6), new THREE.MeshLambertMaterial({ color: 0x1e88e5, emissive: 0x0a2a55, emissiveIntensity: 0.4 }));
    caisse.position.y = 0.8;
    const habitacle = new THREE.Mesh(new THREE.BoxGeometry(2, 0.8, 2.2), new THREE.MeshLambertMaterial({ color: 0x0b1a2a }));
    habitacle.position.set(0, 1.6, -0.2);
    const phares = new THREE.Mesh(new THREE.BoxGeometry(2, 0.25, 0.1), new THREE.MeshBasicMaterial({ color: 0xfff2c0 }));
    phares.position.set(0, 0.85, -2.32);
    const feux = new THREE.Mesh(new THREE.BoxGeometry(2, 0.25, 0.1), new THREE.MeshBasicMaterial({ color: 0xff2040 }));
    feux.position.set(0, 0.85, 2.32);
    voiture.add(caisse, habitacle, phares, feux);
    const roue = new THREE.CylinderGeometry(0.45, 0.45, 0.4, 12), noir = new THREE.MeshLambertMaterial({ color: 0x111111 });
    for (const [x, z] of [[-1.25, -1.5], [1.25, -1.5], [-1.25, 1.5], [1.25, 1.5]]) {
      const r = new THREE.Mesh(roue, noir); r.rotation.z = Math.PI / 2; r.position.set(x, 0.45, z); voiture.add(r);
    }
    const phare = new THREE.SpotLight(0xfff0c0, 2.5, 60, 0.5, 0.5); phare.position.set(0, 1, -2.4);
    phare.target.position.set(0, 0, -12); voiture.add(phare, phare.target);
    voiture.position.set(0, 0, TAILLE / 2 - PAS); // départ au sud de la ville
    scene.add(voiture);
  }

  // ---------- Boucle de jeu ----------
  function bloque(x, z) {
    if (Math.abs(x) > TAILLE / 2 - 2 || Math.abs(z) > TAILLE / 2 - 2) return true;
    for (const o of obstacles) if ((o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + 1.4) ** 2 && Math.abs(o.x - x) < o.r + 1.4 && Math.abs(o.z - z) < o.r + 1.4) return true;
    return false;
  }

  function avancer(dt) {
    const avant = touches.ArrowUp || touches.KeyW || touches.KeyZ || touches.tactileHaut;
    const arriere = touches.ArrowDown || touches.KeyS || touches.tactileBas;
    const gauche = touches.ArrowLeft || touches.KeyA || touches.KeyQ || touches.tactileGauche;
    const droite = touches.ArrowRight || touches.KeyD || touches.tactileDroite;
    if (avant) vitesse += 38 * dt; else if (arriere) vitesse -= 30 * dt;
    if (touches.Space) vitesse *= 1 - 3 * dt;
    vitesse *= 1 - 0.9 * dt; // frottement
    vitesse = Math.max(-14, Math.min(46, vitesse));
    const virage = (gauche ? 1 : 0) - (droite ? 1 : 0);
    cap += virage * dt * 1.9 * Math.min(1, Math.abs(vitesse) / 10) * Math.sign(vitesse || 1);
    const nx = voiture.position.x - Math.sin(cap) * vitesse * dt, nz = voiture.position.z - Math.cos(cap) * vitesse * dt;
    if (!bloque(nx, nz)) { voiture.position.x = nx; voiture.position.z = nz; }
    else if (!bloque(nx, voiture.position.z)) voiture.position.x = nx;
    else if (!bloque(voiture.position.x, nz)) voiture.position.z = nz;
    else vitesse *= -0.3; // petit rebond contre un mur
    voiture.rotation.y = cap;
    voiture.children[0].rotation.z = -virage * Math.min(1, Math.abs(vitesse) / 30) * 0.06; // roulis
  }

  function suivreCamera(dt) {
    const recul = 11 + Math.abs(vitesse) * 0.12;
    const cible = new THREE.Vector3(voiture.position.x + Math.sin(cap) * recul, 5.5 + Math.abs(vitesse) * 0.04, voiture.position.z + Math.cos(cap) * recul);
    camera.position.lerp(cible, Math.min(1, dt * 4));
    camera.lookAt(voiture.position.x - Math.sin(cap) * 6, 1.5, voiture.position.z - Math.cos(cap) * 6);
  }

  function verifierMissions(temps) {
    for (const m of missions) {
      const vu = decouverts.has(m.ev.id);
      m.faisceau.material.opacity = vu ? 0.08 : 0.22 + 0.12 * Math.sin(temps * 3 + m.x);
      m.etiquette.material.opacity = vu ? 0.35 : 1;
      if (!vu && (m.x - voiture.position.x) ** 2 + (m.z - voiture.position.z) ** 2 < 4.5 ** 2) decouvrir(m);
    }
    repereProche = REPERES.find((r) => r.entree && (r.entree.x - voiture.position.x) ** 2 + (r.entree.z - voiture.position.z) ** 2 < 5 ** 2) || null;
    $(".vi-entrer", racine).hidden = !repereProche;
    for (const r of REPERES) if (r.entree) r.entree.anneau.rotation.z = temps;
  }

  async function decouvrir(m) {
    decouverts.add(m.ev.id);
    try { localStorage.setItem("ville-decouverts", JSON.stringify([...decouverts])); } catch { /* indisponible */ }
    const tx = window.textesEvenement ? await window.textesEvenement(m.ev) : (langue() === "fr" ? m.ev.fr : m.ev.en);
    const carte = $(".vi-notif", racine);
    carte.className = "vi-notif " + (m.ev.projection ? "projection" : m.ev.gravite);
    carte.replaceChildren(
      elt("span", "vi-annee", String(m.ev.annee) + (m.ev.projection ? " · " + t("vi_projection") : "")),
      elt("strong", null, tx.titre), elt("p", null, tx.texte));
    void carte.offsetWidth; carte.classList.add("visible");
    clearTimeout(decouvrir.minuteur);
    decouvrir.minuteur = setTimeout(() => carte.classList.remove("visible"), 6000);
    majHud();
    const annees = new Set((window.EVENEMENTS_DONNEES || []).filter((e) => decouverts.has(e.id)).map((e) => e.annee));
    if (annees.size >= 41) setTimeout(() => window.notifierMoment?.({ titre: t("vi_bravo") }) || alerteBravo(), 600);
  }
  function alerteBravo() { const c = $(".vi-notif", racine); c.className = "vi-notif visible info"; c.replaceChildren(elt("strong", null, t("vi_bravo"))); }

  function prochaine() { return missions.filter((m) => !decouverts.has(m.ev.id)).sort((a, b) => a.ev.annee - b.ev.annee)[0]; }

  function majHud() {
    $(".vi-compteur", racine).textContent = `${t("vi_trouves")} : ${decouverts.size} / ${missions.length}`;
    const p = prochaine();
    $(".vi-prochaine", racine).textContent = p ? `${t("vi_suivant")} : ${p.ev.annee}` : "";
  }

  function dessinerMiniCarte() {
    const l = miniCarte.width, k = l / TAILLE, c = (v) => (v + TAILLE / 2) * k;
    mctx.fillStyle = "rgba(10,14,30,.85)"; mctx.fillRect(0, 0, l, l);
    mctx.strokeStyle = "rgba(255,255,255,.18)"; mctx.lineWidth = ROUTE * k * 0.6;
    for (let v = -TAILLE / 2; v <= TAILLE / 2; v += PAS) { mctx.beginPath(); mctx.moveTo(c(v), 0); mctx.lineTo(c(v), l); mctx.moveTo(0, c(v)); mctx.lineTo(l, c(v)); mctx.stroke(); }
    for (const r of REPERES) if (r.entree) { mctx.fillStyle = r.couleur; mctx.fillRect(c(r.entree.x) - 4, c(r.entree.z) - 10, 8, 8); }
    const p = prochaine();
    for (const m of missions) {
      mctx.fillStyle = decouverts.has(m.ev.id) ? "rgba(255,255,255,.25)" : "#" + (COULEUR_EV[m.ev.projection ? "projection" : m.ev.gravite] || COULEUR_EV.info).toString(16).padStart(6, "0");
      mctx.beginPath(); mctx.arc(c(m.x), c(m.z), m === p ? 4 : 2.2, 0, Math.PI * 2); mctx.fill();
    }
    // la voiture
    mctx.save(); mctx.translate(c(voiture.position.x), c(voiture.position.z)); mctx.rotate(-cap);
    mctx.fillStyle = "#fff"; mctx.beginPath(); mctx.moveTo(0, -6); mctx.lineTo(4, 5); mctx.lineTo(-4, 5); mctx.fill(); mctx.restore();
    // flèche vers la prochaine année
    if (p) {
      const a = Math.atan2(p.x - voiture.position.x, p.z - voiture.position.z) - cap + Math.PI;
      $(".vi-fleche", racine).style.transform = `rotate(${-a}rad)`;
    }
  }

  let dernierRendu = 0;
  function boucle(temps) {
    anime = requestAnimationFrame(boucle);
    if (document.hidden) return;
    const dt = Math.min(0.05, horloge.getDelta());
    avancer(dt); suivreCamera(dt);
    verifierMissions(temps / 1000);
    rendu.render(scene, camera);
    if (temps - dernierRendu > 100) { dessinerMiniCarte(); dernierRendu = temps; }
  }

  // ---------- Ouverture / fermeture ----------
  function construireInterface() {
    racine = elt("section", "ville3d");
    racine.setAttribute("role", "dialog"); racine.setAttribute("aria-modal", "true");
    racine.innerHTML = `
      <div class="vi-scene"></div>
      <div class="vi-haut"><strong class="vi-titre"></strong><span class="vi-compteur"></span><span class="vi-prochaine"></span><span class="vi-fleche" aria-hidden="true">➤</span></div>
      <canvas class="vi-carte" width="180" height="180" aria-hidden="true"></canvas>
      <div class="vi-notif" role="status"></div>
      <p class="vi-entrer" hidden></p>
      <p class="vi-aide"></p>
      <p class="vi-etat"></p>
      <button type="button" class="vi-quitter"></button>
      <div class="vi-tactile" aria-hidden="true"><button data-t="tactileGauche">◀</button><button data-t="tactileHaut">▲</button><button data-t="tactileBas">▼</button><button data-t="tactileDroite">▶</button><button data-t="entrer">E</button></div>`;
    document.body.append(racine);
    miniCarte = $(".vi-carte", racine); mctx = miniCarte.getContext("2d");
    $(".vi-quitter", racine).addEventListener("click", fermer);
    racine.querySelectorAll(".vi-tactile button").forEach((b) => {
      const k = b.dataset.t;
      const on = (e) => { e.preventDefault(); if (k === "entrer") entrer(); else touches[k] = true; };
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
    $(".vi-entrer", racine).textContent = t("vi_entrer");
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
      if (e.code === "KeyE") { entrer(); return; }
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    }
    touches[e.code] = e.type === "keydown";
  }

  async function ouvrir() {
    if (!racine) construireInterface();
    racine.hidden = false; ouvert = true;
    document.body.classList.add("en-ville");
    $(".vi-etat", racine).textContent = t("vi_charge");
    try {
      if (!THREE) {
        THREE = await import(THREE_URL);
        rendu = new THREE.WebGLRenderer({ antialias: true, powerPreference: "high-performance" });
        rendu.setPixelRatio(Math.min(1.5, devicePixelRatio || 1));
        $(".vi-scene", racine).append(rendu.domElement);
        camera = new THREE.PerspectiveCamera(65, 1, 0.5, 1200);
        horloge = new THREE.Clock();
        try { JSON.parse(localStorage.getItem("ville-decouverts") || "[]").forEach((id) => decouverts.add(id)); } catch { /* vide */ }
        construire();
        camera.position.set(0, 8, voiture.position.z + 14);
      }
      $(".vi-etat", racine).textContent = "";
      redimensionner();
      majHud();
      horloge.getDelta();
      if (!anime) anime = requestAnimationFrame(boucle);
      $(".vi-quitter", racine).focus();
    } catch (err) {
      $(".vi-etat", racine).textContent = t("vi_erreur");
    }
  }
  function fermer() {
    ouvert = false; touches = {};
    cancelAnimationFrame(anime); anime = null;
    if (racine) racine.hidden = true;
    document.body.classList.remove("en-ville");
  }
  function redimensionner() {
    if (!rendu || !ouvert) return;
    const l = innerWidth, h = innerHeight;
    rendu.setSize(l, h); camera.aspect = l / h; camera.updateProjectionMatrix();
  }

  window.ouvrirVille3D = ouvrir;
  document.addEventListener("DOMContentLoaded", () => {
    // L'icône et l'entrée de menu ouvrent la ville en plein écran (et non une fenêtre)
    document.addEventListener("click", (e) => { if (e.target.closest("[data-ville3d]")) { e.preventDefault(); ouvrir(); } });
    addEventListener("keydown", clavier); addEventListener("keyup", clavier);
    addEventListener("resize", redimensionner);
    document.addEventListener("langue", libelles);
  });
})();
