// Jeux_video.exe : 25 ans de jeux vidéo. Les jaquettes défilent en continu ; clic sur une jaquette = grande fiche
// (date de sortie, console, anecdote). Images dans img/jeux/ (visuels © Rockstar Games) ; sans image, une tuile avec le nom.
(function () {
  const JEUX = [
    { an: "2001", img: "gta3.jpg", nom: "Grand Theft Auto III", date: "22 octobre 2001", dateEn: "22 October 2001", plateforme: "PlayStation 2",
      fr: "Le premier GTA en 3D : une ville entière (Liberty City) à parcourir librement. Il popularise le « monde ouvert ».", en: "The first 3D GTA: a whole city (Liberty City) to roam freely. It popularised the “open world”." },
    { an: "2002", img: "vc.jpg", nom: "GTA : Vice City", date: "29 octobre 2002", dateEn: "29 October 2002", plateforme: "PlayStation 2",
      fr: "Une ville inspirée de Miami dans les années 1980 : néons, musique de l'époque et radio culte.", en: "A Miami-inspired city in the 1980s: neon, period music and a cult radio." },
    { an: "2002", img: "vc-art.jpg", nom: "Vice City · le style", date: "2002", dateEn: "2002", plateforme: "Illustration",
      fr: "Les illustrations façon affiche des années 80 sont devenues la signature visuelle de la série.", en: "The 1980s poster-style artwork became the series' visual signature." },
    { an: "2004", img: "sa.jpg", nom: "GTA : San Andreas", date: "26 octobre 2004", dateEn: "26 October 2004", plateforme: "PlayStation 2",
      fr: "Trois villes, la campagne et le désert : un des jeux les plus vendus de la PS2.", en: "Three cities, countryside and desert: one of the best-selling PS2 games." },
    { an: "2006", img: null, nom: "Wii Sports", date: "novembre 2006", dateEn: "November 2006", plateforme: "Wii",
      fr: "On joue en bougeant le bras : le jeu vidéo séduit les familles et les grands-parents.", en: "You play by moving your arm: video games win over families and grandparents." },
    { an: "2009", img: null, nom: "Minecraft", date: "2009 (version 1.0 en 2011)", dateEn: "2009 (version 1.0 in 2011)", plateforme: "PC, consoles, mobiles",
      fr: "Un monde fait de cubes à construire : c'est le jeu le plus vendu de l'histoire.", en: "A world made of blocks to build: it is the best-selling game in history." },
    { an: "2013", img: null, nom: "Grand Theft Auto V", date: "17 septembre 2013", dateEn: "17 September 2013", plateforme: "PS3, Xbox 360 puis PS4, PC…",
      fr: "Plus de 200 millions d'exemplaires vendus : l'un des produits culturels les plus rentables jamais créés.", en: "More than 200 million copies sold: one of the most profitable cultural products ever made." },
    { an: "2016", img: null, nom: "Pokémon GO", date: "juillet 2016", dateEn: "July 2016", plateforme: "Smartphones",
      fr: "La réalité augmentée dans la rue : des millions de joueurs sortent chasser des Pokémon.", en: "Augmented reality in the street: millions of players go out to catch Pokémon." },
    { an: "2017", img: null, nom: "Fortnite", date: "2017", dateEn: "2017", plateforme: "PC, consoles, mobiles",
      fr: "Le « battle royale » gratuit devient un lieu de rendez-vous, avec même des concerts virtuels.", en: "The free “battle royale” becomes a meeting place, even hosting virtual concerts." },
    { an: "2021", img: "sa-de.jpg", nom: "GTA San Andreas · The Definitive Edition", date: "11 novembre 2021", dateEn: "11 November 2021", plateforme: "PS4, PS5, Xbox, Switch, PC",
      fr: "La trilogie III, Vice City et San Andreas remise à neuf pour les consoles modernes.", en: "The III, Vice City and San Andreas trilogy remastered for modern consoles." },
    { an: "2026", img: "gta6.jpg", nom: "Grand Theft Auto VI", date: "bande-annonce : 5 décembre 2023 · sortie annoncée : 19 novembre 2026", dateEn: "trailer: 5 December 2023 · announced release: 19 November 2026", plateforme: "PS5, Xbox Series X|S",
      fr: "Retour à Vice City après plus de dix ans d'attente. Sa première bande-annonce a battu des records de vues ; la sortie a été repoussée deux fois.", en: "Back to Vice City after more than ten years of waiting. Its first trailer broke viewing records; the release was delayed twice." },
  ];

  const TXT = {
    fr: { titre: "25 ans de jeux vidéo", sous: "Les jaquettes défilent : clique sur un jeu pour voir sa fiche.", sortie: "Sortie", credit: "Jaquettes et illustrations © Rockstar Games · utilisées ici pour un projet étudiant" },
    en: { titre: "25 years of video games", sous: "Covers scroll by: click a game to see its card.", sortie: "Release", credit: "Covers and artwork © Rockstar Games · used here for a student project" },
    es: { titre: "25 años de videojuegos", sous: "Las portadas desfilan: haz clic en un juego para ver su ficha.", sortie: "Lanzamiento", credit: "Portadas © Rockstar Games" },
    it: { titre: "25 anni di videogiochi", sous: "Le copertine scorrono: clicca su un gioco per vedere la sua scheda.", sortie: "Uscita", credit: "Copertine © Rockstar Games" },
    pt: { titre: "25 anos de videojogos", sous: "As capas passam: clique num jogo para ver a ficha.", sortie: "Lançamento", credit: "Capas © Rockstar Games" },
    ar: { titre: "25 عامًا من ألعاب الفيديو", sous: "الأغلفة تمر: انقر على لعبة لرؤية بطاقتها.", sortie: "الإصدار", credit: "الأغلفة © Rockstar Games" },
    zh: { titre: "电子游戏 25 年", sous: "封面会自动滚动：点击游戏查看介绍。", sortie: "发行", credit: "封面 © Rockstar Games" },
  };
  const langue = () => window.langueCourante?.() || "fr";
  const txt = (k) => (TXT[langue()] || TXT.en)[k] || TXT.en[k];

  document.addEventListener("DOMContentLoaded", () => {
    const zone = document.getElementById("jeux-zone");
    if (!zone || !window.Vitrine) return;
    zone.classList.add("vt-jeux"); zone.tabIndex = 0;
    let vt = null;
    function rendre() {
      const fr = langue() === "fr";
      vt = window.Vitrine(zone, {
        titre: txt("titre"), sousTitre: txt("sous"), credit: txt("credit"), dossier: "img/jeux/",
        elements: JEUX.map((j) => ({ img: j.img, nom: j.nom, date: j.an, meta: [`${txt("sortie")} : ${fr ? j.date : j.dateEn}`, j.plateforme], texte: fr ? j.fr : j.en })),
      });
    }
    rendre();
    document.addEventListener("langue", () => { const i = vt?.index || 0; rendre(); vt.montrer(i); });
  });
})();
