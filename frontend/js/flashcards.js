// Smartphone_2007 : deux onglets.
// « Nouveautés » : défilé des appareils Apple récents + grande fiche (photos dans img/produits/, visuels © Apple).
// « L'histoire depuis 2007 » : le récit animé d'origine et la frise des vrais smartphones.
(function () {
  const CARTES = [
    { img: "01.jpg", cat: ["Téléphones", "Phones"], nom: "iPhone Pro & iPhone Duo", fr: "Le téléphone haut de gamme à trois caméras, à côté du modèle pliable qui s'ouvre comme un petit livre.", en: "The top-end phone with three cameras, next to the foldable model that opens like a small book." },
    { img: "02.jpg", cat: ["Tablette", "Tablet"], nom: "iPad", fr: "La tablette d'entrée de gamme, en quatre couleurs, avec la puce A16 et deux fois plus de stockage de base.", en: "The entry-level tablet in four colours, with the A16 chip and twice the base storage." },
    { img: "03.jpg", cat: ["Écouteurs", "Earbuds"], nom: "AirPods Pro 3", fr: "Des écouteurs intra-auriculaires avec réduction active du bruit.", en: "In-ear earbuds with active noise cancellation." },
    { img: "04.jpg", cat: ["Tablette", "Tablet"], nom: "iPad Air", fr: "Tablette fine et légère, équipée de la puce M4.", en: "A thin, light tablet powered by the M4 chip." },
    { img: "05.jpg", cat: ["Tablette", "Tablet"], nom: "iPad mini", fr: "La petite tablette qui tient dans une main.", en: "The small tablet that fits in one hand." },
    { img: "06.jpg", cat: ["Téléphone pliable", "Foldable phone"], nom: "iPhone Duo", fr: "Le smartphone pliable : fermé, un téléphone ; ouvert, presque une tablette.", en: "The foldable smartphone: closed, a phone; open, almost a tablet." },
    { img: "07.jpg", cat: ["Téléphone", "Phone"], nom: "iPhone Air", fr: "Le modèle le plus fin de la gamme, avec une seule caméra arrière.", en: "The thinnest model in the range, with a single rear camera." },
    { img: "08.jpg", cat: ["Photo", "Camera"], nom: "iPhone (appareil photo)", fr: "La photo est devenue l'usage numéro un du téléphone : une caméra unique très soignée.", en: "Photography became the phone's number one use: a single, carefully designed camera." },
    { img: "09.jpg", cat: ["Interface", "Interface"], nom: "Liquid Glass", fr: "Le nouveau style d'interface en « verre liquide » : écran verrouillé et écran d'accueil translucides.", en: "The new “liquid glass” interface style: translucent lock screen and home screen." },
    { img: "10.jpg", cat: ["Téléphone", "Phone"], nom: "iPhone Pro", fr: "Le haut de gamme, ici en finition bordeaux.", en: "The top-end model, here in a burgundy finish." },
    { img: "11.jpg", cat: ["Couleurs", "Colours"], nom: "iPhone · la gamme en couleurs", fr: "Le modèle principal décliné en cinq couleurs, avec deux caméras placées l'une au-dessus de l'autre.", en: "The main model in five colours, with two cameras stacked one above the other." },
    { img: "12.jpg", cat: ["Couleurs", "Colours"], nom: "iPhone · nouvelles couleurs", fr: "Une autre palette de couleurs, plus douces : noir, blanc, vert, bleu et mauve.", en: "Another, softer colour palette: black, white, green, blue and lilac." },
    { img: "13.jpg", cat: ["Design", "Design"], nom: "iPhone vert", fr: "Vu de dos et de profil : la double caméra verticale et la tranche fine.", en: "Seen from the back and the side: the vertical dual camera and the thin edge." },
  ];

  const TXT = {
    fr: { onglet1: "📱 Nouveautés", onglet2: "⏳ L'histoire depuis 2007", titre: "Les nouveaux appareils", sous: "Les photos défilent : clique sur une photo pour la voir en grand.", credit: "Visuels © Apple · utilisés ici pour un projet étudiant" },
    en: { onglet1: "📱 What's new", onglet2: "⏳ The story since 2007", titre: "The new devices", sous: "Photos scroll by: click one to see it large.", credit: "Images © Apple · used here for a student project" },
    es: { onglet1: "📱 Novedades", onglet2: "⏳ La historia desde 2007", titre: "Los nuevos dispositivos", sous: "Las fotos desfilan: haz clic en una para verla en grande.", credit: "Imágenes © Apple" },
    it: { onglet1: "📱 Novità", onglet2: "⏳ La storia dal 2007", titre: "I nuovi dispositivi", sous: "Le foto scorrono: clicca su una per vederla in grande.", credit: "Immagini © Apple" },
    pt: { onglet1: "📱 Novidades", onglet2: "⏳ A história desde 2007", titre: "Os novos aparelhos", sous: "As fotos passam: clique numa para vê-la em grande.", credit: "Imagens © Apple" },
    ar: { onglet1: "📱 الجديد", onglet2: "⏳ القصة منذ 2007", titre: "الأجهزة الجديدة", sous: "الصور تمر: انقر على صورة لرؤيتها بحجم كبير.", credit: "الصور © Apple" },
    zh: { onglet1: "📱 新品", onglet2: "⏳ 2007 年以来的故事", titre: "新设备", sous: "照片会自动滚动：点击一张即可放大查看。", credit: "图片 © Apple" },
  };
  const langue = () => window.langueCourante?.() || "fr";
  const txt = (k) => (TXT[langue()] || TXT.en)[k] || TXT.en[k];
  const elt = (tag, cls, t) => { const e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; };

  document.addEventListener("DOMContentLoaded", () => {
    const scrolly = document.getElementById("scrolly");
    if (!scrolly || !window.Vitrine) return;
    const onglets = elt("div", "vt-onglets"); onglets.setAttribute("role", "tablist");
    const b1 = elt("button"), b2 = elt("button");
    const vitrine = elt("div", "contenu"); vitrine.id = "tel-vitrine"; vitrine.tabIndex = 0;
    [b1, b2].forEach((b) => { b.type = "button"; b.setAttribute("role", "tab"); onglets.append(b); });
    scrolly.before(onglets, vitrine);
    function choisir(n) {
      b1.setAttribute("aria-selected", n === 1); b2.setAttribute("aria-selected", n === 2);
      vitrine.hidden = n !== 1; scrolly.hidden = n !== 2;
      if (n === 2) { scrolly.scrollTop = 0; scrolly.dispatchEvent(new Event("scroll")); }
    }
    b1.addEventListener("click", () => choisir(1));
    b2.addEventListener("click", () => choisir(2));
    let vt = null;
    function rendre() {
      b1.textContent = txt("onglet1"); b2.textContent = txt("onglet2");
      const fr = langue() === "fr";
      vt = window.Vitrine(vitrine, {
        titre: txt("titre"), sousTitre: txt("sous"), credit: txt("credit"), dossier: "img/produits/",
        elements: CARTES.map((c) => ({ img: c.img, nom: c.nom, date: fr ? c.cat[0] : c.cat[1], texte: fr ? c.fr : c.en })),
      });
    }
    rendre(); choisir(1);
    document.addEventListener("langue", () => { const i = vt?.index || 0; rendre(); vt.montrer(i); });
  });
})();
