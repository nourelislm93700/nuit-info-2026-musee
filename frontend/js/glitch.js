// Écran cassé (fissures générées en SVG) + glitches aléatoires.
// API : window.glitchEcran(type?) déclenche un glitch ; types : "rvb", "tranches", "dechirure", "saut", "neige".
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const calmer = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Hasard reproductible : les fissures restent identiques à chaque chargement
  let graine = 2046;
  const hasard = () => ((graine = (graine * 16807) % 2147483647) / 2147483647);
  const entre = (a, b) => a + hasard() * (b - a);

  function trait(d, largeur) {
    const g = document.createElementNS(NS, "g");
    const ombre = document.createElementNS(NS, "path");
    ombre.setAttribute("d", d); ombre.setAttribute("class", "fissure-ombre");
    ombre.setAttribute("stroke-width", largeur + 1.6);
    ombre.setAttribute("transform", "translate(1 1)");
    const verre = document.createElementNS(NS, "path");
    verre.setAttribute("d", d); verre.setAttribute("class", "fissure");
    verre.setAttribute("stroke-width", largeur);
    g.append(ombre, verre);
    return g;
  }

  // Une fissure = une ligne brisée qui part du choc, avec des ramifications
  function branche(svg, x, y, angle, longueur, largeur, profondeur) {
    let d = `M${x.toFixed(1)} ${y.toFixed(1)}`;
    let reste = longueur;
    while (reste > 0) {
      const pas = entre(18, 60);
      angle += entre(-0.35, 0.35);
      x += Math.cos(angle) * pas; y += Math.sin(angle) * pas; reste -= pas;
      d += ` L${x.toFixed(1)} ${y.toFixed(1)}`;
      if (profondeur > 0 && hasard() < 0.18) {
        branche(svg, x, y, angle + entre(-1.1, 1.1), reste * entre(0.25, 0.6), Math.max(0.5, largeur * 0.6), profondeur - 1);
      }
    }
    svg.append(trait(d, largeur));
  }

  function construireFissures(calque) {
    const l = innerWidth, h = innerHeight;
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", `0 0 ${l} ${h}`);
    svg.setAttribute("preserveAspectRatio", "none");
    const cx = l * 0.8, cy = h * 0.66;
    graine = 2046;

    // Éclats de verre autour du choc
    const n = 9;
    let pts = [];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + entre(-0.2, 0.2), r = entre(26, 58);
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]);
    }
    for (let i = 0; i < n; i += 2) {
      const p = document.createElementNS(NS, "polygon");
      const [a, b] = [pts[i], pts[(i + 1) % n]];
      p.setAttribute("points", `${cx},${cy} ${a[0]},${a[1]} ${b[0]},${b[1]}`);
      p.setAttribute("class", "eclat");
      svg.append(p);
    }
    // Anneaux concentriques brisés
    [40, 85, 150].forEach((r, k) => {
      let d = "";
      for (let i = 0; i <= 14; i++) {
        const a = (i / 14) * Math.PI * 2, rr = r + entre(-r * 0.15, r * 0.15);
        d += `${i ? "L" : "M"}${(cx + Math.cos(a) * rr).toFixed(1)} ${(cy + Math.sin(a) * rr).toFixed(1)} `;
        if (hasard() < 0.25 + k * 0.15) d += "M"; // trous dans l'anneau
      }
      svg.append(trait(d.replace(/M\s*M/g, "M").replace(/M\s*L/g, "M").replace(/M\s*$/, ""), 0.8));
    });
    // Rayons principaux, plus longs vers la gauche (vers le centre de l'écran)
    const rayons = 11;
    for (let i = 0; i < rayons; i++) {
      const a = (i / rayons) * Math.PI * 2 + entre(-0.25, 0.25);
      const versGauche = Math.cos(a) < 0;
      branche(svg, cx, cy, a, entre(versGauche ? 260 : 120, versGauche ? 820 : 380), entre(0.9, 1.6), 2);
    }
    calque.querySelector("svg")?.remove();
    calque.prepend(svg);
    const impact = calque.querySelector(".impact");
    impact.style.left = cx + "px"; impact.style.top = cy + "px";
  }

  function creerCalque() {
    const c = document.createElement("div");
    c.className = "ecran-casse";
    c.setAttribute("aria-hidden", "true");
    c.innerHTML = '<div class="impact"></div>' +
      '<span class="colonne-morte magenta" style="left:31.4%"></span>' +
      '<span class="colonne-morte verte" style="left:57.9%"></span>' +
      '<div class="neige"></div>';
    document.body.append(c);
    return c;
  }

  // ---------- Glitches ----------
  let calque;
  const classeBody = (cls, ms) => {
    document.body.classList.remove(cls); void document.body.offsetWidth;
    document.body.classList.add(cls);
    setTimeout(() => document.body.classList.remove(cls), ms);
  };

  function tranches() {
    const nb = 2 + Math.floor(Math.random() * 4);
    for (let i = 0; i < nb; i++) {
      const t = document.createElement("div");
      const r = Math.random();
      t.className = "tranche" + (r < 0.35 ? " bruit" : r < 0.65 ? " decalee" : "");
      t.style.top = Math.random() * 95 + "%";
      t.style.height = 2 + Math.random() * 38 + "px";
      t.style.transform = `translateX(${(Math.random() - 0.5) * 40}px)`;
      calque.append(t);
      setTimeout(() => t.remove(), 70 + Math.random() * 220);
    }
  }

  function neige() {
    const n = calque.querySelector(".neige");
    n.classList.add("on");
    setTimeout(() => n.classList.remove("on"), 90 + Math.random() * 110);
  }

  const TYPES = {
    rvb: () => classeBody("glitch-rvb", 360),
    tranches,
    dechirure: () => { classeBody("glitch-dechirure", 300); tranches(); },
    saut: () => classeBody("glitch-saut", 320),
    neige,
  };

  function glitch(type) {
    if (calmer || !calque) return;
    const noms = Object.keys(TYPES);
    (TYPES[type] || TYPES[noms[Math.floor(Math.random() * noms.length)]])();
  }
  window.glitchEcran = glitch;

  // Rafales irrégulières : parfois un seul glitch, parfois plusieurs d'affilée
  function planifier() {
    setTimeout(() => {
      if (!document.hidden) {
        const rafale = Math.random() < 0.12 ? 2 : 1;
        for (let i = 0; i < rafale; i++) setTimeout(() => glitch(), i * 140);
      }
      planifier();
    }, 14000 + Math.random() * 16000); // un glitch toutes les 14 à 30 s
  }

  document.addEventListener("DOMContentLoaded", () => {
    calque = creerCalque();
    construireFissures(calque);
    let attente;
    addEventListener("resize", () => { clearTimeout(attente); attente = setTimeout(() => construireFissures(calque), 200); });

    // Le système réagit mal aux actions : petit glitch de temps en temps
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-ouvrir], .cmd, .tache, #demarrer") && Math.random() < 0.1) glitch("tranches");
    });
    // Chaque pop-up d'erreur s'accompagne d'une coupure
    new MutationObserver((mut) => {
      if (mut.some((m) => [...m.addedNodes].some((n) => n.classList?.contains("erreur")))) {
        glitch("neige"); setTimeout(() => glitch("rvb"), 120);
      }
    }).observe(document.querySelector(".bureau") || document.body, { childList: true });

    if (!calmer) planifier();
  });
})();
