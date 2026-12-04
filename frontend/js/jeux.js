// Jeux_video.exe : 25 ans de jeux vidéo en cartes à retourner, avec un défilé de jaquettes en arrière-plan.
// Images dans img/jeux/ (visuels © Rockstar Games). Les cartes sans image affichent un grand titre.
(function () {
  const JEUX = [
    { img: "gta3.jpg", nom: "Grand Theft Auto III", date: "22 octobre 2001", dateEn: "22 October 2001", plateforme: "PlayStation 2",
      fr: "Le premier GTA en 3D : une ville entière (Liberty City) à parcourir librement. Il popularise le « monde ouvert ».", en: "The first 3D GTA: a whole city (Liberty City) to roam freely. It popularised the “open world”." },
    { img: "vc.jpg", nom: "GTA : Vice City", date: "29 octobre 2002", dateEn: "29 October 2002", plateforme: "PlayStation 2",
      fr: "Une ville inspirée de Miami dans les années 1980 : néons, musique de l'époque et radio culte.", en: "A Miami-inspired city in the 1980s: neon, period music and a cult radio." },
    { img: "vc-art.jpg", nom: "Vice City · le style", date: "2002", dateEn: "2002", plateforme: "Illustration",
      fr: "Les illustrations façon affiche des années 80 sont devenues la signature visuelle de la série.", en: "The 1980s poster-style artwork became the series' visual signature." },
    { img: "sa.jpg", nom: "GTA : San Andreas", date: "26 octobre 2004", dateEn: "26 October 2004", plateforme: "PlayStation 2",
      fr: "Trois villes, la campagne et le désert : un des jeux les plus vendus de la PS2.", en: "Three cities, countryside and desert: one of the best-selling PS2 games." },
    { img: null, nom: "Wii Sports", date: "novembre 2006", dateEn: "November 2006", plateforme: "Wii",
      fr: "On joue en bougeant le bras : le jeu vidéo séduit les familles et les grands-parents.", en: "You play by moving your arm: video games win over families and grandparents." },
    { img: null, nom: "Minecraft", date: "2009 (version 1.0 en 2011)", dateEn: "2009 (version 1.0 in 2011)", plateforme: "PC, consoles, mobiles",
      fr: "Un monde fait de cubes à construire : c'est le jeu le plus vendu de l'histoire.", en: "A world made of blocks to build: it is the best-selling game in history." },
    { img: null, nom: "Grand Theft Auto V", date: "17 septembre 2013", dateEn: "17 September 2013", plateforme: "PS3, Xbox 360 puis PS4, PC…",
      fr: "Plus de 200 millions d'exemplaires vendus : l'un des produits culturels les plus rentables jamais créés.", en: "More than 200 million copies sold: one of the most profitable cultural products ever made." },
    { img: null, nom: "Pokémon GO", date: "juillet 2016", dateEn: "July 2016", plateforme: "Smartphones",
      fr: "La réalité augmentée dans la rue : des millions de joueurs sortent chasser des Pokémon.", en: "Augmented reality in the street: millions of players go out to catch Pokémon." },
    { img: null, nom: "Fortnite", date: "2017", dateEn: "2017", plateforme: "PC, consoles, mobiles",
      fr: "Le « battle royale » gratuit devient un lieu de rendez-vous, avec même des concerts virtuels.", en: "The free “battle royale” becomes a meeting place, even hosting virtual concerts." },
    { img: "sa-de.jpg", nom: "GTA San Andreas · The Definitive Edition", date: "11 novembre 2021", dateEn: "11 November 2021", plateforme: "PS4, PS5, Xbox, Switch, PC",
      fr: "La trilogie III, Vice City et San Andreas remise à neuf pour les consoles modernes.", en: "The III, Vice City and San Andreas trilogy remastered for modern consoles." },
    { img: "gta6.jpg", nom: "Grand Theft Auto VI", date: "bande-annonce : 5 décembre 2023 · sortie annoncée : 19 novembre 2026", dateEn: "trailer: 5 December 2023 · announced release: 19 November 2026", plateforme: "PS5, Xbox Series X|S",
      fr: "Retour à Vice City après plus de dix ans d'attente. Sa première bande-annonce a battu des records de vues ; la sortie a été repoussée deux fois.", en: "Back to Vice City after more than ten years of waiting. Its first trailer broke viewing records; the release was delayed twice." },
  ];
  const TXT = {
    fr: { intro: "25 ans de jeux vidéo : du monde ouvert de GTA aux jeux sur smartphone. Clique sur une carte pour la retourner.", sortie: "Sortie", support: "Support", credit: "Jaquettes et illustrations © Rockstar Games" },
    en: { intro: "25 years of video games: from GTA's open world to smartphone games. Click a card to flip it.", sortie: "Release", support: "Platform", credit: "Covers and artwork © Rockstar Games" },
  };
  const langue = () => window.langueCourante?.() || "fr";
  const txt = (k) => (TXT[langue()] || TXT.en)[k];
  const elt = (tag, cls, t) => { const e = document.createElement(tag); if (cls) e.className = cls; if (t != null) e.textContent = t; return e; };

  document.addEventListener("DOMContentLoaded", () => {
    const zone = document.getElementById("jeux-zone");
    if (!zone) return;
    let i = 0, retournee = false;
    // défilé des jaquettes en arrière-plan (la liste est doublée pour boucler sans saut)
    const defile = elt("div", "jx-defile"); defile.setAttribute("aria-hidden", "true");
    const bande = elt("div", "jx-bande");
    const avecImage = JEUX.filter((j) => j.img);
    for (const j of [...avecImage, ...avecImage]) { const im = new Image(); im.src = "img/jeux/" + j.img; im.alt = ""; im.addEventListener("error", () => im.remove()); bande.append(im); }
    defile.append(bande);
    const devant = elt("div", "jx-devant");
    zone.append(defile, devant);

    function rendre() {
      const j = JEUX[i];
      devant.replaceChildren(elt("p", "jx-intro", txt("intro")));
      const carte = elt("button", "fc-carte jx-carte" + (retournee ? " retournee" : ""));
      carte.type = "button"; carte.setAttribute("aria-label", `${j.nom} (${i + 1} / ${JEUX.length})`);
      const interieur = elt("span", "fc-interieur");
      const recto = elt("span", "fc-face fc-recto jx-recto");
      if (j.img) { const im = new Image(); im.src = "img/jeux/" + j.img; im.alt = j.nom; im.addEventListener("error", () => recto.replaceChildren(elt("strong", "jx-titre", j.nom))); recto.append(im); }
      else recto.append(elt("strong", "jx-titre", j.nom));
      const verso = elt("span", "fc-face fc-verso");
      verso.append(elt("strong", null, j.nom), elt("span", "jx-meta", `${txt("sortie")} : ${langue() === "fr" ? j.date : j.dateEn}`), elt("span", "jx-meta", `${txt("support")} : ${j.plateforme}`), elt("span", null, langue() === "fr" ? j.fr : j.en));
      interieur.append(recto, verso); carte.append(interieur);
      carte.addEventListener("click", () => { retournee = !retournee; carte.classList.toggle("retournee", retournee); });
      const nav = elt("div", "fc-nav");
      const prec = elt("button", "btn", "←"), suiv = elt("button", "btn", "→"); prec.type = suiv.type = "button";
      prec.addEventListener("click", () => aller(-1)); suiv.addEventListener("click", () => aller(1));
      nav.append(prec, elt("span", "fc-pos", `${i + 1} / ${JEUX.length}`), suiv);
      devant.append(carte, nav, elt("p", "fc-credit", txt("credit")));
    }
    function aller(d) { i = (i + d + JEUX.length) % JEUX.length; retournee = false; rendre(); devant.querySelector(".fc-carte").focus(); }
    zone.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") { e.preventDefault(); aller(document.dir === "rtl" ? -1 : 1); }
      if (e.key === "ArrowLeft") { e.preventDefault(); aller(document.dir === "rtl" ? 1 : -1); }
    });
    rendre();
    document.addEventListener("langue", rendre);
  });
})();
