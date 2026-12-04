// Vitrine : un défilé de photos (bande qui avance toute seule) + une grande fiche pour la photo choisie.
// Utilisée par Smartphone_2007 (nouveaux appareils) et Jeux_video.exe.
// window.Vitrine(conteneur, { titre, sousTitre, credit, elements: [{ img, nom, date, meta: [..], texte }], dossier })
// Les images sont cherchées dans le site (img/...), puis dans le dépôt en ligne ; sans image, une tuile avec le nom s'affiche.
(function () {
  const EN_LIGNE = "https://raw.githubusercontent.com/nourelislm93700/nuit-info-2026-musee/main/";
  const elt = (tag, cls, t) => { const e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; };

  // Image avec repli : site → dépôt en ligne → tuile texte
  function image(chemin, nom, classe) {
    const boite = elt("span", "vt-img " + (classe || ""));
    const tuile = () => { boite.replaceChildren(elt("strong", "vt-tuile", nom)); boite.classList.add("sans-image"); };
    if (!chemin) { tuile(); return boite; }
    const im = new Image(); im.alt = nom; im.decoding = "async";
    let essai = 0;
    im.addEventListener("error", () => { essai++; if (essai === 1) im.src = EN_LIGNE + chemin; else tuile(); });
    im.src = chemin;
    boite.append(im);
    return boite;
  }

  window.Vitrine = function (zone, options) {
    const els = options.elements;
    let i = 0, minuteur = null, pause = false;
    const DUREE = 6000;
    zone.classList.add("vt");
    zone.replaceChildren();

    const entete = elt("div", "vt-entete");
    entete.append(elt("h3", null, options.titre), elt("p", null, options.sousTitre));

    // 1. le défilé : la liste est doublée pour boucler sans à-coup
    const defile = elt("div", "vt-defile");
    const piste = elt("div", "vt-piste");
    const vignettes = [];
    [...els, ...els].forEach((e, k) => {
      const b = elt("button", "vt-vignette");
      b.type = "button";
      b.append(image(e.img && options.dossier + e.img, e.nom), elt("span", "vt-vignette-nom", e.nom));
      if (k >= els.length) { b.tabIndex = -1; b.setAttribute("aria-hidden", "true"); }
      else b.setAttribute("aria-label", e.nom + (e.date ? " · " + e.date : ""));
      b.addEventListener("click", () => montrer(k % els.length));
      vignettes.push(b);
      piste.append(b);
    });
    piste.style.setProperty("--duree", els.length * 4 + "s");
    defile.append(piste);

    // 2. la grande fiche
    const scene = elt("div", "vt-scene");
    const photo = elt("div", "vt-photo");
    const infos = elt("div", "vt-infos");
    infos.setAttribute("aria-live", "polite");
    const nav = elt("div", "vt-nav");
    const prec = elt("button", "vt-fleche", "←"), suiv = elt("button", "vt-fleche", "→");
    prec.type = suiv.type = "button";
    prec.setAttribute("aria-label", "←"); suiv.setAttribute("aria-label", "→");
    const pos = elt("span", "vt-pos");
    const barre = elt("span", "vt-barre"); const remplissage = elt("span"); barre.append(remplissage);
    nav.append(prec, pos, suiv, barre);
    prec.addEventListener("click", () => montrer(i - 1));
    suiv.addEventListener("click", () => montrer(i + 1));
    scene.append(photo, infos);

    zone.append(entete, defile, scene, nav, elt("p", "vt-credit", options.credit));

    function montrer(n) {
      i = (n + els.length) % els.length;
      const e = els[i];
      const img = image(e.img && options.dossier + e.img, e.nom, "grande");
      photo.replaceChildren(img);
      photo.classList.remove("entre"); void photo.offsetWidth; photo.classList.add("entre");
      infos.replaceChildren();
      if (e.date) infos.append(elt("span", "vt-date", e.date));
      infos.append(elt("h4", null, e.nom));
      if (e.meta?.length) { const m = elt("div", "vt-meta"); e.meta.forEach((x) => m.append(elt("span", null, x))); infos.append(m); }
      infos.append(elt("p", null, e.texte));
      infos.classList.remove("entre"); void infos.offsetWidth; infos.classList.add("entre");
      pos.textContent = `${i + 1} / ${els.length}`;
      vignettes.forEach((v, k) => v.classList.toggle("actif", k % els.length === i));
      relancer();
    }
    // défilement automatique de la fiche, mis en pause au survol
    function relancer() {
      clearTimeout(minuteur);
      remplissage.style.animation = "none"; void remplissage.offsetWidth;
      if (pause || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      remplissage.style.animation = `vt-progres ${DUREE}ms linear forwards`;
      minuteur = setTimeout(() => { if (zone.offsetParent) montrer(i + 1); else relancer(); }, DUREE);
    }
    const arreter = (v) => { pause = v; zone.classList.toggle("en-pause", v); relancer(); };
    scene.addEventListener("pointerenter", () => arreter(true));
    scene.addEventListener("pointerleave", () => arreter(false));
    zone.addEventListener("keydown", (ev) => {
      const rtl = document.dir === "rtl";
      if (ev.key === "ArrowRight") { ev.preventDefault(); montrer(i + (rtl ? -1 : 1)); }
      if (ev.key === "ArrowLeft") { ev.preventDefault(); montrer(i + (rtl ? 1 : -1)); }
    });
    montrer(i);
    return { montrer, get index() { return i; } };
  };
})();
