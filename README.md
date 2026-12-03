# Musée 2046 — Nuit de l'Info 2026

**Sujet 1 : le Musée des réussites de l'Humanité.** De retour d'un voyage en 2046, nous devons transmettre ce que nous avons vu : un musée web accessible à tous et pédagogique, qui retrace les inventions, découvertes et aventures humaines de 2006 à 2046.

- **Salle du passé (2006–2026)** : des réussites réelles.
- **Salle du futur (2026–2046)** : des réussites imaginées par l'équipe.

## Arborescence

```
frontend/              Site web (HTML / CSS / JS sans framework)
  index.html           Page d'accueil : frise, salles, visite guidée
  css/                 Styles (style.css contient la palette)
  js/
    app.js             Point d'entrée
    data.js            Données de secours si l'API ne répond pas
    components/        Morceaux réutilisables (cartel, frise, guide…)
    pages/             Logique propre à chaque page
  pages/               Autres pages HTML (mentions légales, à propos…)
  assets/
    images/  icons/  fonts/

backend/               API Node.js + Express
  package.json
  src/
    server.js          Démarrage du serveur (port 3000)
    routes/            Définition des routes /api/...
    controllers/       Logique de chaque route
    models/            Structure des données (Oeuvre, Salle…)
    middlewares/       Middlewares (logs, erreurs…)
    config/            Configuration
    data/oeuvres.json  Les œuvres du musée
  tests/               Tests

docs/                  Sujet, défis choisis, notes d'équipe
```

## Lancer le projet

```bash
cd backend
npm install
npm start
```

Puis ouvrir http://localhost:3000 (le backend sert aussi le frontend).

## Palette

| Jeton | Couleur | Usage |
| --- | --- | --- |
| papier | `#f6f1e7` | Fond |
| papier-2 | `#ebe2d0` | Cartes, cartels |
| encre | `#1e1b2e` | Texte principal |
| encre-douce | `#5c566b` | Texte secondaire |
| passe | `#b8782a` | Salles 2006–2026 |
| futur | `#0b6e6c` | Salles 2026–2046, boutons |
| glitch | `#d6336c` | Souvenirs qui s'effacent, anomalies |

Polices : Fraunces (titres), Instrument Sans (texte), JetBrains Mono (années).

## Défis

À choisir (5 maximum). Voir `docs/`.
