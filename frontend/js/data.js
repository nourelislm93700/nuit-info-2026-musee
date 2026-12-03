// Œuvres du musée (aussi servies par le backend : backend/src/main/resources/data/oeuvres.json).
// Ce fichier sert de secours si l'API ne répond pas (ex. index.html ouvert directement).
// Format : { id, annee, epoque: "passe" | "futur", titre, texte }
window.OEUVRES = [
  { "id": "smartphone", "annee": 2007, "epoque": "passe", "titre": "Le smartphone tactile",
    "texte": "Un écran, plus de clavier : le téléphone devient un ordinateur de poche. En quelques années, des milliards de personnes accèdent à Internet, aux cartes et au savoir du monde entier." },
  { "id": "higgs", "annee": 2012, "epoque": "passe", "titre": "Le boson de Higgs",
    "texte": "Au CERN, des milliers de chercheurs confirment l'existence d'une particule prédite près de cinquante ans plus tôt. Elle explique pourquoi la matière a une masse." },
  { "id": "crispr", "annee": 2012, "epoque": "passe", "titre": "Les ciseaux génétiques CRISPR",
    "texte": "Emmanuelle Charpentier et Jennifer Doudna décrivent un outil capable de modifier l'ADN avec précision. Il ouvre la voie à de nouveaux traitements et leur vaut le prix Nobel de chimie 2020." },
  { "id": "fusee", "annee": 2015, "epoque": "passe", "titre": "La fusée qui revient se poser",
    "texte": "Pour la première fois, le premier étage d'une fusée orbitale revient se poser debout après un lancement. Réutiliser les fusées fait chuter le coût d'accès à l'espace." },
  { "id": "accord-paris", "annee": 2015, "epoque": "passe", "titre": "L'Accord de Paris",
    "texte": "Lors de la COP21, presque tous les pays du monde s'engagent ensemble à limiter le réchauffement climatique. Une première dans l'histoire de la diplomatie." },
  { "id": "trou-noir", "annee": 2019, "epoque": "passe", "titre": "La première image d'un trou noir",
    "texte": "En reliant des télescopes sur toute la planète, une collaboration internationale photographie l'ombre d'un trou noir géant au cœur de la galaxie M87." },
  { "id": "arnm", "annee": 2020, "epoque": "passe", "titre": "Les vaccins à ARN messager",
    "texte": "Fruit de décennies de recherche, une nouvelle technologie permet de concevoir des vaccins en un temps record pendant la pandémie de Covid-19." },
  { "id": "alphafold", "annee": 2020, "epoque": "passe", "titre": "AlphaFold et le repliement des protéines",
    "texte": "Une intelligence artificielle prédit la forme 3D des protéines, un problème resté ouvert pendant cinquante ans. Ses créateurs reçoivent le prix Nobel de chimie 2024." },
  { "id": "webb", "annee": 2021, "epoque": "passe", "titre": "Le télescope spatial James Webb",
    "texte": "Lancé le jour de Noël, il observe l'Univers dans l'infrarouge et remonte jusqu'aux toutes premières galaxies." },
  { "id": "fusion-nif", "annee": 2022, "epoque": "passe", "titre": "La fusion qui produit plus qu'elle ne reçoit",
    "texte": "Aux États-Unis, une expérience de fusion nucléaire libère pour la première fois plus d'énergie que celle apportée par les lasers à la cible. Un pas vers une énergie propre et abondante." },

  { "id": "traducteur", "annee": 2029, "epoque": "futur", "titre": "Le traducteur universel hors ligne",
    "texte": "Une petite IA frugale traduit toutes les langues du monde sans connexion. Plus personne n'est exclu d'une conversation, d'un soin ou d'un cours à cause de sa langue." },
  { "id": "reparation", "annee": 2032, "epoque": "futur", "titre": "Le droit universel à la réparation",
    "texte": "Tous les objets sont vendus avec leurs plans et leurs pièces. Les ateliers de quartier remplacent les décharges et un téléphone dure vingt ans." },
  { "id": "fusion-reseau", "annee": 2035, "epoque": "futur", "titre": "La première centrale à fusion reliée au réseau",
    "texte": "Une centrale à fusion alimente une ville entière, sans déchets à vie longue ni émissions de CO₂. Les centrales à charbon ferment les unes après les autres." },
  { "id": "vaccin-grippe", "annee": 2038, "epoque": "futur", "titre": "Le vaccin universel contre la grippe",
    "texte": "Une seule injection protège contre toutes les grippes, présentes et futures. Les épidémies saisonnières deviennent un souvenir." },
  { "id": "villes-forets", "annee": 2041, "epoque": "futur", "titre": "Les villes-forêts",
    "texte": "Les rues libérées des voitures individuelles deviennent des forêts. Les villes rafraîchissent l'été, abritent la biodiversité et se parcourent à pied." },
  { "id": "ocean", "annee": 2044, "epoque": "futur", "titre": "L'océan guéri",
    "texte": "Grâce aux aires protégées et à la fin du plastique jetable, les grands récifs repartent. Les baleines reviennent en nombre dans des eaux qu'elles avaient désertées." }
];

