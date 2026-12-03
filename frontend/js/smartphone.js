// Animation « 2007 : le smartphone » : la progression du défilement dans la fenêtre pilote le téléphone.
(function () {
  const APPS = ["#5fb3e8", "#8fd694", "#e0a040", "#d6336c", "#f1f1f1", "#7a6cf0", "#e8d25f", "#4fc1b0", "#e87d5f", "#9aa5ab", "#6fae7c", "#c97fe0"];
  const DOCK = ["#8fd694", "#5fb3e8", "#e0a040", "#f1f1f1"];

  function construire(ecran) {
    const apps = ecran.querySelector(".tel-apps");
    const dock = ecran.querySelector(".tel-dock");
    APPS.forEach((c, i) => {
      const a = document.createElement("span");
      a.className = "tel-app";
      a.style.setProperty("--c", c);
      a.style.setProperty("--i", i);
      apps.append(a);
    });
    DOCK.forEach((c) => {
      const a = document.createElement("span");
      a.className = "tel-app";
      a.style.setProperty("--c", c);
      dock.append(a);
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const scrolly = document.getElementById("scrolly");
    if (!scrolly) return;
    const tel = scrolly.querySelector(".telephone");
    const indice = scrolly.querySelector(".indice-defiler");
    construire(scrolly.querySelector(".tel-ecran"));

    let enAttente = false;
    const maj = () => {
      enAttente = false;
      const max = scrolly.scrollHeight - scrolly.clientHeight;
      const p = max > 0 ? Math.min(1, scrolly.scrollTop / (max * 0.75)) : 1;
      tel.style.setProperty("--p", p.toFixed(3));
      if (indice) indice.hidden = scrolly.scrollTop > 40;
    };
    scrolly.addEventListener("scroll", () => {
      if (!enAttente) { enAttente = true; requestAnimationFrame(maj); }
    }, { passive: true });

    // Les textes apparaissent quand ils entrent dans la fenêtre
    const obs = new IntersectionObserver((entrees) => {
      entrees.forEach((e) => e.target.classList.toggle("visible", e.isIntersecting));
    }, { root: scrolly, threshold: 0.55 });
    scrolly.querySelectorAll(".etape").forEach((el) => obs.observe(el));

    // À l'ouverture de la fenêtre, on repart du début
    document.addEventListener("click", (e) => {
      if (e.target.closest('[data-ouvrir="smartphone"]')) { scrolly.scrollTop = 0; maj(); }
    });
    maj();
  });
})();
