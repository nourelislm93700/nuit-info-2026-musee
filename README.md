# Musée 2046 | Nuit de l'Info 2026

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

backend/               API Java Spring Boot (Maven)
  pom.xml              Dépendances et build
  src/main/java/com/nuitinfo/musee/
    MuseeApplication.java   Démarrage (port 8080)
    controller/        Routes REST /api/... (OeuvreController)
    service/           Logique métier (OeuvreService)
    repository/        Accès aux données (OeuvreRepository)
    model/             Objets métier (Oeuvre)
    config/            Configuration (CORS…)
    docagent/          Défi DocAgent : agents IA, bascule Mistral → Ollama, API /api/docagent
  src/main/resources/
    application.properties
    data/oeuvres.json  Les œuvres du musée
  src/test/java/...    Tests

docs/                  Sujet, défis choisis, notes d'équipe
```

## Lancer le projet

Prérequis : **Java 17+** et **Maven** (ou IntelliJ IDEA, qui gère Maven tout seul).

```bash
cd backend
mvn spring-boot:run
```

Puis ouvrir http://localhost:8080 (Spring Boot sert aussi le dossier `frontend/`).

API : `GET /api/oeuvres`, `GET /api/oeuvres?epoque=passe|futur`, `GET /api/oeuvres/{id}`.

### IA de DocAgent (facultatif)

DocAgent utilise Mistral, avec bascule automatique sur Ollama en local, puis sur des agents dans le navigateur si aucune IA ne répond.

```bash
cd backend
cp docagent.properties.exemple docagent.properties   # puis coller la clé MISTRAL_API_KEY (console.mistral.ai)
# Secours local (facultatif) : installer https://ollama.com puis
ollama pull qwen2.5:7b
mvn spring-boot:run
```

`docagent.properties` n'est pas versionné. On peut aussi définir `MISTRAL_API_KEY` en variable d'environnement (par exemple dans la configuration de lancement d'IntelliJ). Détails : `docs/defis.md`.

Avec IntelliJ : ouvrir le dossier `backend/` (il détecte `pom.xml`), puis lancer `MuseeApplication`. Dans ce cas, régler le dossier de travail sur `backend/` pour que le site soit servi.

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
