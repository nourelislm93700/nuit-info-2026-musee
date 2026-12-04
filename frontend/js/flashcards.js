// Cartes à retourner dans Smartphone_2007 : les appareils Apple récents (photos dans img/produits/, visuels © Apple).
// Recto : la photo. Verso : le nom et une courte description. Clic, Espace ou Entrée : retourner ; flèches : carte suivante.
(function () {
  const CARTES = [
    { img: "01.jpg", nom: "iPhone Pro & iPhone Duo", fr: "Le téléphone haut de gamme à trois caméras, à côté du modèle pliable qui s'ouvre comme un petit livre.", en: "The top-end phone with three cameras, next to the foldable model that opens like a small book." },
    { img: "02.jpg", nom: "iPad", fr: "La tablette d'entrée de gamme, en quatre couleurs, avec la puce A16 et deux fois plus de stockage de base.", en: "The entry-level tablet in four colours, with the A16 chip and twice the base storage." },
    { img: "03.jpg", nom: "AirPods Pro 3", fr: "Des écouteurs intra-auriculaires avec réduction active du bruit.", en: "In-ear earbuds with active noise cancellation." },
    { img: "04.jpg", nom: "iPad Air", fr: "Tablette fine et légère, équipée de la puce M4.", en: "A thin, light tablet powered by the M4 chip." },
    { img: "05.jpg", nom: "iPad mini", fr: "La petite tablette qui tient dans une main.", en: "The small tablet that fits in one hand." },
    { img: "06.jpg", nom: "iPhone Duo", fr: "Le smartphone pliable : fermé, un téléphone ; ouvert, presque une tablette.", en: "The foldable smartphone: closed, a phone; open, almost a tablet." },
    { img: "07.jpg", nom: "iPhone Air", fr: "Le modèle le plus fin de la gamme, avec une seule caméra arrière.", en: "The thinnest model in the range, with a single rear camera." },
    { img: "08.jpg", nom: "iPhone (appareil photo)", fr: "La photo est devenue l'usage numéro un du téléphone : une caméra unique très soignée.", en: "Photography became the phone's number one use: a single, carefully designed camera." },
    { img: "09.jpg", nom: "Liquid Glass", fr: "Le nouveau style d'interface en « verre liquide » : écran verrouillé et écran d'accueil translucides.", en: "The new “liquid glass” interface style: translucent lock screen and home screen." },
    { img: "10.jpg", nom: "iPhone Pro", fr: "Le haut de gamme, ici en finition bordeaux.", en: "The top-end model, here in a burgundy finish." },
  ];
  const TXT = {
    fr: { titre: "Cartes : les appareils d'aujourd'hui", aide: "Clique sur la carte pour la retourner · ← → pour changer", credit: "Visuels © Apple" },
    en: { titre: "Cards: today's devices", aide: "Click the card to flip it · ← → to change", credit: "Images © Apple" },
  };
  const langue = () => window.langueCourante?.() || "fr";
  const txt = (k) => (TXT[langue()] || TXT.en)[k];
  const elt = (tag, cls, t) => { const e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; };

  document.addEventListener("DOMContentLoaded", () => {
    const scrolly = document.getElementById("scrolly");
    if (!scrolly) return;
    const zone = elt("section", "fc");
    let i = 0, retournee = false;
    function rendre() {
      const c = CARTES[i];
      zone.replaceChildren(elt("h3", null, txt("titre")), elt("p", "fc-aide", txt("aide")));
      const carte = elt("button", "fc-carte" + (retournee ? " retournee" : ""));
      carte.type = "button";
      carte.setAttribute("aria-label", `${c.nom} (${i + 1} / ${CARTES.length})`);
      const interieur = elt("span", "fc-interieur");
      const recto = elt("span", "fc-face fc-recto");
      const img = new Image(); img.src = "img/produits/" + c.img; img.alt = c.nom; img.loading = "lazy";
      img.addEventListener("error", () => { recto.textContent = c.nom; });
      recto.append(img);
      const verso = elt("span", "fc-face fc-verso");
      verso.append(elt("strong", null, c.nom), elt("span", null, langue() === "fr" ? c.fr : c.en));
      interieur.append(recto, verso); carte.append(interieur);
      carte.addEventListener("click", () => { retournee = !retournee; carte.classList.toggle("retournee", retournee); });
      const nav = elt("div", "fc-nav");
      const prec = elt("button", "btn", "←"), suiv = elt("button", "btn", "→");
      prec.type = suiv.type = "button";
      prec.addEventListener("click", () => aller(-1)); suiv.addEventListener("click", () => aller(1));
      nav.append(prec, elt("span", "fc-pos", `${i + 1} / ${CARTES.length}`), suiv);
      zone.append(carte, nav, elt("p", "fc-credit", txt("credit")));
    }
    function aller(d) { i = (i + d + CARTES.length) % CARTES.length; retournee = false; rendre(); zone.querySelector(".fc-carte").focus(); }
    zone.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); aller(document.dir === "rtl" ? -1 : 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); aller(document.dir === "rtl" ? 1 : -1); }
    });
    rendre();
    scrolly.append(zone);
    document.addEventListener("langue", rendre);
  });
})();
