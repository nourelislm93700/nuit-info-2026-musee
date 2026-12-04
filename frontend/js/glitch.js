// Glitches aléatoires et passagers (parasites d'un vieil écran), sans fissures.
// API : window.glitchEcran(type?) déclenche un glitch ; types : "rvb", "tranches", "dechirure", "saut", "neige".
(function () {
  const calmer = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Calque des glitches (au-dessus du CRT, ne capte jamais la souris). Plus d'écran fissuré : seulement des parasites passagers.
  function creerCalque() {
    const c = document.createElement("div");
    c.className = "calque-glitch";
    c.setAttribute("aria-hidden", "true");
    c.innerHTML = '<div class="neige"></div>';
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

  // Glitches automatiques rares et légers (jamais de déchirure ni de saut d'image)
  const DOUX = ["rvb", "tranches"];
  function planifier() {
    setTimeout(() => {
      if (!document.hidden) {
        glitch(DOUX[Math.floor(Math.random() * DOUX.length)]);
      }
      planifier();
    }, 45000 + Math.random() * 45000); // un petit glitch discret toutes les 45 à 90 s
  }

  document.addEventListener("DOMContentLoaded", () => {
    calque = creerCalque();

    // Le système réagit mal aux actions : petit glitch de temps en temps
    document.addEventListener("click", (e) => {
      if (e.target.closest("[data-ouvrir], .cmd, .tache, #demarrer") && Math.random() < 0.03) glitch("tranches");
    });
    // Chaque pop-up d'erreur s'accompagne d'une coupure
    new MutationObserver((mut) => {
      if (mut.some((m) => [...m.addedNodes].some((n) => n.classList?.contains("erreur")))) {
        glitch("rvb");
      }
    }).observe(document.querySelector(".bureau") || document.body, { childList: true });

    if (!calmer) planifier();
  });
})();
