// Vol_temporel.exe — Nuit de l'Info 2026
// Un avion de ligne en 3D (moteur canvas maison, aucune librairie) vole de aéroport en aéroport :
// une escale par année de 2006 à 2046, et les archives du musée de l'année s'affichent à l'arrivée.

const TRADUCTIONS_AVION = {
  fr: {
    f_avion: "Vol_temporel.exe",
    av_titre: "Vol temporel : une escale par année",
    av_desc: "L'avion relie un aéroport du monde à chaque année, de 2006 à 2046. À l'escale, les archives de l'année apparaissent.",
    av_lecture: "▶ Lecture", av_pause: "⏸ Pause",
    av_prec: "← Année précédente", av_suiv: "Année suivante →",
    av_envol: "En vol vers {a} · {v}…", av_escale: "Escale : {a} · {v}",
    av_aucune: "Aucune archive du musée pour cette année : le vol continue.",
    av_voir: "Voir l'archive", av_archives: "Archives de {a}",
    av_note: "L'aéroport est l'escale du vol de l'année ; les événements affichés sont ceux du musée.",
    av_passe: "Archive réelle", av_futur: "Chronique de 2046",
    av_curseur: "Année du vol"
  },
  en: {
    f_avion: "Time_flight.exe",
    av_titre: "Time flight: one stopover per year",
    av_desc: "The plane links one airport in the world to each year, from 2006 to 2046. At each stop, that year's archives appear.",
    av_lecture: "▶ Play", av_pause: "⏸ Pause",
    av_prec: "← Previous year", av_suiv: "Next year →",
    av_envol: "Flying to {a} · {v}…", av_escale: "Stopover: {a} · {v}",
    av_aucune: "No museum archive for this year: the flight goes on.",
    av_voir: "Open in tour", av_archives: "Archives of {a}",
    av_note: "The airport is just this year's stopover; the events shown come from the museum.",
    av_passe: "Real archive", av_futur: "Dispatch from 2046",
    av_curseur: "Flight year"
  },
  ar: {
    f_avion: "رحلة_الزمن.exe",
    av_titre: "رحلة الزمن: محطة لكل سنة",
    av_desc: "تربط الطائرة مطارًا في العالم بكل سنة من 2006 إلى 2046. عند كل محطة تظهر أرشيفات تلك السنة.",
    av_lecture: "▶ تشغيل", av_pause: "⏸ إيقاف مؤقت",
    av_prec: "← السنة السابقة", av_suiv: "السنة التالية →",
    av_envol: "تحلّق نحو {a} · {v}…", av_escale: "المحطة: {a} · {v}",
    av_aucune: "لا يوجد أرشيف في المتحف لهذه السنة: تستمر الرحلة.",
    av_voir: "عرض في الجولة", av_archives: "أرشيف {a}",
    av_note: "المطار هو محطة رحلة هذه السنة؛ والأحداث المعروضة من المتحف.",
    av_passe: "أرشيف حقيقي", av_futur: "سجل من 2046",
    av_curseur: "سنة الرحلة"
  }
};
for (const [langue, textes] of Object.entries(TRADUCTIONS_AVION)) {
  if (window.I18N?.[langue]) Object.assign(window.I18N[langue], textes);
}

(function () {
  const $ = (s, r = document) => r.querySelector(s);
  const T = (k) => (window.t ? window.t(k) : k);
  const tr = (k, v = {}) => Object.entries(v).reduce((s, [a, b]) => s.replaceAll(`{${a}}`, b), T(k));
  const elt = (tag, cls, txt) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (txt != null) e.textContent = txt;
    return e;
  };

  // ---------- Aéroports : index 0 = 2006 … index 40 = 2046 ----------
  const AP = [
    ["CDG", "Paris", 49.01, 2.55], ["JFK", "New York", 40.64, -73.78], ["PEK", "Pékin", 40.08, 116.58],
    ["DXB", "Dubaï", 25.25, 55.36], ["GRU", "São Paulo", -23.43, -46.47], ["HND", "Tokyo", 35.55, 139.78],
    ["LHR", "Londres", 51.47, -0.45], ["SYD", "Sydney", -33.94, 151.18], ["JNB", "Johannesburg", -26.14, 28.24],
    ["LAX", "Los Angeles", 33.94, -118.41], ["SIN", "Singapour", 1.36, 103.99], ["FRA", "Francfort", 50.03, 8.57],
    ["DEL", "Delhi", 28.56, 77.10], ["IST", "Istanbul", 41.26, 28.74], ["YYZ", "Toronto", 43.68, -79.63],
    ["MEX", "Mexico", 19.44, -99.07], ["CAI", "Le Caire", 30.12, 31.41], ["ICN", "Séoul", 37.46, 126.44],
    ["AMS", "Amsterdam", 52.31, 4.76], ["BOG", "Bogotá", 4.70, -74.15], ["MAD", "Madrid", 40.49, -3.57],
    ["SVO", "Moscou", 55.97, 37.41], ["NBO", "Nairobi", -1.32, 36.93], ["SFO", "San Francisco", 37.62, -122.38],
    ["HKG", "Hong Kong", 22.31, 113.91], ["EZE", "Buenos Aires", -34.82, -58.54], ["DOH", "Doha", 25.27, 51.61],
    ["BKK", "Bangkok", 13.69, 100.75], ["AKL", "Auckland", -37.01, 174.79], ["CMN", "Casablanca", 33.37, -7.59],
    ["LOS", "Lagos", 6.58, 3.32], ["KEF", "Reykjavik", 63.99, -22.61], ["SCL", "Santiago", -33.39, -70.79],
    ["MUC", "Munich", 48.35, 11.79], ["CGK", "Jakarta", -6.13, 106.66], ["YVR", "Vancouver", 49.19, -123.18],
    ["LIM", "Lima", -12.02, -77.11], ["ADD", "Addis-Abeba", 8.98, 38.80], ["HNL", "Honolulu", 21.32, -157.92],
    ["MNL", "Manille", 14.51, 121.02], ["OSL", "Oslo", 60.19, 11.10]
  ];
  const AN0 = 2006, AN1 = AN0 + AP.length - 1;

  // ---------- Maths 3D ----------
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const ll = (lat, lon) => {
    const p = lat * Math.PI / 180, l = lon * Math.PI / 180;
    return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)];
  };
  const aeroV = AP.map((a) => ll(a[2], a[3]));
  const tangentDe = (p, v) => norm(sub(v, mul(p, dot(v, p))));
  const reperePole = (a) => {
    let e = cross([0, 0, 1], a);
    if (Math.hypot(...e) < 1e-4) e = [1, 0, 0];
    e = norm(e);
    return { E: e, N: cross(a, e) };
  };

  // ---------- Décor : graticule et continents (contours simplifiés) ----------
  const graticule = [];
  for (let lat = -60; lat <= 60; lat += 30) {
    const l = []; for (let lon = 0; lon <= 360; lon += 6) l.push(ll(lat, lon)); graticule.push(l);
  }
  for (let lon = 0; lon < 360; lon += 30) {
    const l = []; for (let lat = -88; lat <= 88; lat += 6) l.push(ll(lat, lon)); graticule.push(l);
  }
  const CONT = [
    [[-168, 66], [-140, 70], [-120, 70], [-95, 72], [-80, 63], [-62, 58], [-55, 50], [-67, 44], [-76, 35], [-81, 31], [-80, 25], [-90, 30], [-97, 26], [-97, 20], [-87, 21], [-88, 16], [-83, 10], [-77, 8], [-80, 7], [-86, 11], [-92, 14], [-105, 20], [-110, 24], [-112, 30], [-117, 32], [-125, 42], [-124, 49], [-135, 58], [-168, 66]],
    [[-77, 8], [-72, 12], [-62, 10], [-52, 5], [-35, -6], [-40, -20], [-48, -27], [-58, -38], [-65, -42], [-68, -52], [-72, -50], [-74, -40], [-71, -25], [-70, -18], [-76, -13], [-81, -5], [-80, 0], [-77, 8]],
    [[-17, 21], [-10, 30], [-6, 36], [10, 37], [20, 32], [32, 31], [34, 28], [43, 12], [51, 12], [40, -3], [40, -15], [35, -25], [27, -34], [18, -34], [12, -17], [9, -1], [9, 4], [-8, 4], [-17, 14], [-17, 21]],
    [[-9, 37], [-9, 43], [-4, 48], [2, 51], [8, 54], [10, 58], [5, 62], [15, 69], [30, 71], [60, 69], [80, 73], [110, 77], [140, 72], [170, 70], [180, 66], [160, 60], [155, 52], [142, 53], [140, 47], [130, 42], [127, 35], [122, 40], [121, 31], [110, 20], [106, 10], [100, 13], [103, 1], [98, 8], [93, 20], [88, 22], [80, 15], [77, 8], [73, 20], [67, 25], [57, 25], [48, 30], [52, 24], [58, 22], [52, 16], [44, 13], [35, 28], [35, 36], [27, 37], [26, 40], [23, 36], [19, 41], [13, 45], [16, 40], [8, 44], [3, 43], [-1, 37], [-9, 37]],
    [[114, -22], [122, -18], [131, -12], [137, -12], [142, -11], [146, -19], [153, -27], [150, -37], [141, -38], [130, -32], [115, -34], [114, -22]],
    [[-55, 60], [-45, 60], [-20, 70], [-20, 82], [-60, 82], [-72, 76], [-55, 60]]
  ].map((poly) => {
    const pts = [];
    for (let i = 0; i < poly.length - 1; i++) {
      const [x0, y0] = poly[i], [x1, y1] = poly[i + 1];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) / 3));
      for (let k = 0; k < n; k++) pts.push(ll(y0 + (y1 - y0) * k / n, x0 + (x1 - x0) * k / n));
    }
    pts.push(pts[0]);
    return pts;
  });

  // ---------- Maillage de l'avion (x = avant, y = haut, z = côté) ----------
  const COUL = {
    blanc: [238, 241, 245], gris: [168, 176, 188], rouge: [193, 18, 47],
    vitre: [26, 42, 70], moteur: [96, 104, 116], aile: [205, 211, 220], noir: [24, 24, 28]
  };
  const FACES = [];
  (function construire() {
    const add1 = (p, c) => FACES.push({ p, c });
    const xs = [-1, -0.82, -0.45, 0.35, 0.72, 0.9, 1];
    const rs = [0.03, 0.08, 0.12, 0.12, 0.1, 0.06, 0.012];
    const ys = [0.13, 0.09, 0.02, 0, -0.005, -0.015, -0.03];
    const n = 10;
    const bague = (i) => Array.from({ length: n }, (_, j) => {
      const a = 2 * Math.PI * j / n;
      return [xs[i], ys[i] + rs[i] * Math.sin(a), rs[i] * Math.cos(a)];
    });
    const R = xs.map((_, i) => bague(i));
    for (let i = 0; i < xs.length - 1; i++) {
      for (let j = 0; j < n; j++) {
        const k = (j + 1) % n, s = Math.sin(2 * Math.PI * (j + 0.5) / n);
        add1([R[i][j], R[i][k], R[i + 1][k], R[i + 1][j]], i >= 4 && s > 0.35 ? COUL.vitre : s < -0.3 ? COUL.gris : COUL.blanc);
      }
    }
    for (const m of [1, -1]) {
      add1([[0.22, -0.05, 0.12 * m], [-0.36, 0.0, 1.0 * m], [-0.56, 0.0, 1.0 * m], [-0.26, -0.05, 0.12 * m]], COUL.aile);
      add1([[-0.5, 0.0, 1.0 * m], [-0.6, 0.0, 1.0 * m], [-0.64, 0.2, 1.02 * m], [-0.52, 0.2, 1.02 * m]], COUL.rouge);
      add1([[-0.72, 0.12, 0.05 * m], [-0.95, 0.14, 0.42 * m], [-1.03, 0.14, 0.42 * m], [-0.93, 0.12, 0.05 * m]], COUL.aile);
      // moteur
      const a = [], b = [];
      for (let j = 0; j < 8; j++) {
        const ang = 2 * Math.PI * j / 8;
        a.push([0.14, -0.13 + 0.065 * Math.sin(ang), 0.4 * m + 0.065 * Math.cos(ang)]);
        b.push([-0.2, -0.13 + 0.065 * Math.sin(ang), 0.4 * m + 0.065 * Math.cos(ang)]);
      }
      for (let j = 0; j < 8; j++) { const k = (j + 1) % 8; add1([a[j], a[k], b[k], b[j]], COUL.moteur); }
      add1(a, COUL.noir);
    }
    add1([[-0.6, 0.15, 0], [-0.86, 0.5, 0], [-1.0, 0.5, 0], [-0.98, 0.12, 0]], COUL.rouge);
  })();

  // ---------- État du vol ----------
  const W = 640, H = 420, D = 2.0, F = 360, TILT = 0.18;
  const sT = Math.sin(TILT), cT = Math.cos(TILT);
  const ECH = 0.2;
  const CX = W / 2;
  const CY = H * 0.5 - F * sT * 1.1 / (D - 1.1 * cT);
  const LUMIERE = norm([-0.4, 0.65, 0.65]);
  const etoiles = Array.from({ length: 70 }, () => [Math.random() * W, Math.random() * H, Math.random() * 1.2 + 0.3]);

  let annee = AN0, jouer = !window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  let mode = "orbite", t = 0, duree = 3, depart = aeroV[0], arrivee = aeroV[0];
  let pu = orbitePoint(aeroV[0], 0), fwd = [0, 0, 1], alt = 0.07, bank = 0;
  let th = 0, sens = 1, attente = 0;
  let cam = norm(pu);
  const trace = [];
  let canvas, ctx;

  function orbitePoint(A, theta) {
    const { E, N } = reperePole(A);
    const r = 0.17;
    return norm(add(mul(A, Math.cos(r)), mul(add(mul(E, Math.cos(theta)), mul(N, Math.sin(theta))), Math.sin(r))));
  }

  function aller(a) {
    a = a > AN1 ? AN0 : a < AN0 ? AN1 : a;
    annee = a;
    const A = aeroV[a - AN0];
    const { E, N } = reperePole(A);
    const dir = sub(pu, mul(A, dot(pu, A)));
    th = Math.hypot(...dir) > 1e-5 ? Math.atan2(dot(dir, N), dot(dir, E)) : 0;
    depart = pu;
    arrivee = orbitePoint(A, th);
    const w = Math.acos(clamp(dot(depart, arrivee), -1, 1));
    duree = clamp(w * 1.5 + 1.2, 1.4, 4.6);
    t = 0;
    mode = "vol";
    trace.length = 0;
    majHud();
    fiche();
  }

  function maj(dt) {
    if (mode === "vol") {
      t += dt / duree;
      const e = clamp(t, 0, 1), s = e * e * (3 - 2 * e);
      const w = Math.acos(clamp(dot(depart, arrivee), -1, 1));
      if (w > 1e-4) {
        const sw = Math.sin(w);
        pu = norm(add(mul(depart, Math.sin((1 - s) * w) / sw), mul(arrivee, Math.sin(s * w) / sw)));
        const d = add(mul(depart, -Math.cos((1 - s) * w)), mul(arrivee, Math.cos(s * w)));
        fwd = tangentDe(pu, d);
      }
      alt = 0.05 + 0.09 * Math.sin(Math.PI * s);
      bank += (0 - bank) * Math.min(1, dt * 3);
      if (t >= 1) {
        mode = "orbite";
        attente = 0;
        const Tg = orbiteTangente(th, 1);
        sens = dot(Tg, fwd) >= 0 ? 1 : -1;
        majHud();
        fiche();
      }
    } else {
      th += sens * dt * 0.55;
      const A = aeroV[annee - AN0];
      pu = orbitePoint(A, th);
      fwd = orbiteTangente(th, sens);
      alt += (0.07 - alt) * Math.min(1, dt * 3);
      bank += (0.5 - bank) * Math.min(1, dt * 2);
      attente += dt;
      if (jouer && attente > 7) aller(annee + 1);
    }
    cam = norm(add(cam, mul(sub(pu, cam), Math.min(1, dt * 3.2))));
    trace.push(mul(pu, 1 + alt));
    if (trace.length > 90) trace.shift();
  }

  function orbiteTangente(theta, s) {
    const A = aeroV[annee - AN0];
    const p = orbitePoint(A, theta), p2 = orbitePoint(A, theta + 0.02 * s);
    return tangentDe(p, sub(p2, p));
  }

  // ---------- Rendu ----------
  let rep = reperePole(cam);
  const vue = (p) => {
    const x = dot(p, rep.E2), y = dot(p, rep.N2), z = dot(p, rep.Z);
    return [x, y * cT - z * sT, y * sT + z * cT];
  };
  const ecran = (v) => { const d = D - v[2]; return [CX + F * v[0] / d, CY - F * v[1] / d, d]; };
  const visible = (v) => v[2] > 1 / D;

  function chemin(points, style, largeur, haut = 1) {
    ctx.beginPath();
    let on = false;
    for (const p of points) {
      const v = vue(mul(p, haut));
      if (visible(v)) { const s = ecran(v); on ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); on = true; } else on = false;
    }
    ctx.strokeStyle = style; ctx.lineWidth = largeur; ctx.stroke();
  }

  function dessiner(tps) {
    const Z = cam;
    const { E, N } = reperePole(Z);
    rep = { E2: E, N2: N, Z };

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#050a14"; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#cfe6ff";
    for (const e of etoiles) { ctx.globalAlpha = 0.5; ctx.fillRect(e[0], e[1], e[2], e[2]); }
    ctx.globalAlpha = 1;

    // Globe
    const rd = F / Math.sqrt(D * D - 1);
    const g = ctx.createRadialGradient(CX - rd * 0.3, CY - rd * 0.3, rd * 0.1, CX, CY, rd);
    g.addColorStop(0, "#245a7c"); g.addColorStop(0.6, "#0f2f47"); g.addColorStop(1, "#06121d");
    ctx.beginPath(); ctx.arc(CX, CY, rd, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    ctx.lineWidth = 5; ctx.strokeStyle = "rgba(120,200,255,.25)"; ctx.stroke();

    for (const l of graticule) chemin(l, "rgba(140,200,240,.16)", 1);
    for (const c of CONT) chemin(c, "rgba(143,214,148,.85)", 1.6, 1.002);

    // Trajet prévu
    if (mode === "vol") {
      const pts = [];
      const w = Math.acos(clamp(dot(depart, arrivee), -1, 1));
      if (w > 1e-4) for (let i = 0; i <= 40; i++) {
        const s = i / 40, sw = Math.sin(w);
        pts.push(add(mul(depart, Math.sin((1 - s) * w) / sw), mul(arrivee, Math.sin(s * w) / sw)));
      }
      ctx.setLineDash([4, 5]); chemin(pts, "rgba(255,209,102,.7)", 1.5, 1.01); ctx.setLineDash([]);
    }

    // Aéroports
    ctx.font = "12px monospace"; ctx.textAlign = "left";
    AP.forEach((a, i) => {
      const v = vue(mul(aeroV[i], 1.003));
      if (!visible(v)) return;
      const s = ecran(v), cur = i === annee - AN0;
      ctx.beginPath(); ctx.arc(s[0], s[1], cur ? 4 : 2.6, 0, Math.PI * 2);
      ctx.fillStyle = cur ? "#fff3bf" : i < annee - AN0 ? "#e6b85c" : "#5fb3e8"; ctx.fill();
      if (cur) {
        const p = (tps * 1.2) % 1;
        ctx.beginPath(); ctx.arc(s[0], s[1], 6 + p * 16, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255,243,191,${1 - p})`; ctx.lineWidth = 1.5; ctx.stroke();
        ctx.fillStyle = "#fff3bf"; ctx.fillText(`${a[0]} ${a[1]}`, s[0] + 10, s[1] - 8);
      }
    });

    // Traînée
    for (let i = 1; i < trace.length; i++) {
      const v0 = vue(trace[i - 1]), v1 = vue(trace[i]);
      const s0 = ecran(v0), s1 = ecran(v1);
      ctx.beginPath(); ctx.moveTo(s0[0], s0[1]); ctx.lineTo(s1[0], s1[1]);
      ctx.strokeStyle = `rgba(255,255,255,${(i / trace.length) * 0.5})`; ctx.lineWidth = 2 * (i / trace.length) + 0.5; ctx.stroke();
    }

    // Ombre
    const vs = vue(mul(pu, 1.002));
    if (visible(vs)) {
      const s = ecran(vs);
      ctx.beginPath(); ctx.ellipse(s[0], s[1], 34, 11, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0,0,0,.35)"; ctx.fill();
    }

    // Avion
    const U0 = pu, F0 = norm(fwd), R0 = norm(cross(F0, U0));
    let signe = 1;
    if (mode === "orbite") signe = dot(sub(aeroV[annee - AN0], pu), R0) >= 0 ? 1 : -1;
    const phi = bank * signe * 0.55;
    const U1 = add(mul(U0, Math.cos(phi)), mul(R0, Math.sin(phi)));
    const R1 = sub(mul(R0, Math.cos(phi)), mul(U0, Math.sin(phi)));
    const base = mul(pu, 1 + alt + Math.sin(tps * 2) * 0.002);
    const place = (q) => add(base, add(mul(F0, q[0] * ECH), add(mul(U1, q[1] * ECH), mul(R1, q[2] * ECH))));

    const liste = FACES.map((f) => {
      const vs2 = f.p.map((q) => vue(place(q)));
      const nrm = norm(cross(sub(vs2[1], vs2[0]), sub(vs2[2], vs2[0])));
      const prof = vs2.reduce((s, v) => s + (D - v[2]), 0) / vs2.length;
      return { vs2, nrm, prof, c: f.c };
    }).sort((a, b) => b.prof - a.prof);

    for (const f of liste) {
      const sh = 0.38 + 0.62 * Math.abs(dot(f.nrm, LUMIERE));
      const col = `rgb(${Math.round(f.c[0] * sh)},${Math.round(f.c[1] * sh)},${Math.round(f.c[2] * sh)})`;
      ctx.beginPath();
      f.vs2.forEach((v, i) => { const s = ecran(v); i ? ctx.lineTo(s[0], s[1]) : ctx.moveTo(s[0], s[1]); });
      ctx.closePath();
      ctx.fillStyle = col; ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 0.6; ctx.stroke();
    }
  }

  // ---------- Interface ----------
  function majHud() {
    const a = AP[annee - AN0];
    $("#av-annee").textContent = annee;
    $("#av-statut").textContent = mode === "vol"
      ? tr("av_envol", { a: a[0], v: a[1] })
      : tr("av_escale", { a: a[0], v: a[1] });
    const c = $("#av-curseur");
    if (c) c.value = annee;
    const b = $("#av-lecture");
    if (b) b.textContent = T(jouer ? "av_pause" : "av_lecture");
  }

  function fiche() {
    const z = $("#av-fiche");
    if (!z) return;
    z.replaceChildren();
    if (mode === "vol") return;
    const liste = (window.OEUVRES || []).filter((o) => +o.annee === annee);
    z.append(elt("h3", null, tr("av_archives", { a: annee })));
    if (!liste.length) z.append(elt("p", "av-vide", T("av_aucune")));
    for (const o of liste) {
      const carte = elt("article", "av-carte " + (o.epoque || ""));
      const titre = window.tTitre ? window.tTitre(o) : o.titre;
      let texte = window.tTexte ? window.tTexte(o) : o.texte || "";
      if (texte.length > 150) texte = texte.slice(0, 147).trimEnd() + "…";
      carte.append(
        elt("strong", null, titre),
        elt("span", "av-badge", T(o.epoque === "futur" ? "av_futur" : "av_passe")),
        elt("p", null, texte)
      );
      const b = elt("button", "btn", T("av_voir"));
      b.type = "button";
      b.addEventListener("click", () => window.allerOeuvre?.(o.id));
      carte.append(b);
      z.append(carte);
    }
    z.append(elt("p", "av-note", T("av_note")));
  }

  function boucle(now) {
    requestAnimationFrame(boucle);
    const fen = $("#fen-avion");
    if (!fen || fen.hidden || !fen.offsetParent) { boucle.last = now; return; }
    const dt = Math.min(0.05, ((now - (boucle.last || now)) / 1000));
    boucle.last = now;
    maj(dt);
    dessiner(now / 1000);
  }

  document.addEventListener("DOMContentLoaded", () => {
    canvas = $("#av-canvas");
    if (!canvas || !canvas.getContext) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    $("#av-prec").addEventListener("click", () => aller(annee - 1));
    $("#av-suiv").addEventListener("click", () => aller(annee + 1));
    $("#av-lecture").addEventListener("click", () => { jouer = !jouer; attente = 0; majHud(); });
    $("#av-curseur").addEventListener("input", (e) => aller(+e.target.value));
    document.addEventListener("langue", () => { majHud(); fiche(); });

    majHud();
    fiche();
    requestAnimationFrame(boucle);
  });
})();