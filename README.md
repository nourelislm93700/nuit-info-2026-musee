# Musée 2046 | Nuit de l'Info 2026

**Sujet 1 : le Musée des réussites de l'Humanité.** De retour d'un voyage en 2046, nous devons transmettre ce que nous avons vu : un musée web accessible à tous et pédagogique, qui retrace les inventions, découvertes et aventures humaines de 2006 à 2046.

- **Salle du passé (2006–2026)** : des réussites réelles.
- **Salle du futur (2026–2046)** : des réussites imaginées par l'équipe.

**Démo en ligne : https://REMPLACE-MOI.vercel.app** · API : https://musee-2046.onrender.com/api/oeuvres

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

## DocAgent : assistant documentaire intelligent (défi)

Dans le musée, l'application `DocAgent.exe` aide à rédiger et relire les textes des œuvres (cartels, panneaux, fiches).

| Attendu du défi | Dans DocAgent |
|---|---|
| Analyse d'un contenu | Agent **Analyste** : type de texte, public, ton, score de lisibilité, structure, entités, points clés |
| Interaction en langage naturel | **Assistant** : « simplifie pour un enfant de 10 ans », « écris-le en FALC », « quelles informations manquent ? », sur tout le texte ou seulement la sélection |
| Correction ou amélioration automatique | Agent **Correcteur** (orthographe, grammaire, simplification), contrôlé par un agent **Relecteur** qui écarte les corrections inventées ou qui changent le sens |
| Vérification de cohérence | Agent **Cohérence** : contradictions internes et avec la base des œuvres du musée, chiffres, dates hors période 2006–2046, informations manquantes, gravité et score sur 100 |
| Résultat structuré | Agent **Structurant** : fiche d'œuvre au format de `oeuvres.json` (id, année, époque, titre, texte), synthèse, éléments à compléter ; export Markdown et JSON |
| Validation avant application | Aperçu des différences mot à mot, boutons Valider / Refuser, Annuler |

### Architecture

```mermaid
flowchart LR
  UI["DocAgent.exe<br/>frontend/js/docagent.js"] -- "POST /api/docagent/analyser<br/>flux NDJSON" --> ORCH["DocAgentService<br/>orchestrateur"]
  UI -- "POST /api/docagent/discuter" --> ASS["Assistant"]
  subgraph P1["Phase 1 en parallèle"]
    AN["Analyste"]
    CO["Correcteur"]
    VC["Cohérence<br/>+ base du musée"]
  end
  subgraph P2["Phase 2 en parallèle"]
    RE["Relecteur"]
    ST["Structurant<br/>fiche d'œuvre"]
  end
  ORCH --> AN & CO & VC
  CO --> RE
  VC --> ST
  AN & CO & VC & RE & ST & ASS --> LLM{"LlmClient<br/>bascule auto"}
  LLM -- principal --> M[("Mistral API")]
  LLM -. "en cas de panne" .-> O[("Ollama local")]
  UI -. "si aucune IA ne répond" .-> LOC["Agents du navigateur<br/>LanguageTool, règles, résumé extractif"]
```

- **Multi-agents** : chaque agent a un seul rôle et une consigne courte qui exige une réponse JSON. Les agents tournent en parallèle, et la progression de chacun s'affiche en direct dans le journal (flux NDJSON). Si un agent échoue, seul celui-là est remplacé par son équivalent dans le navigateur.
- **Repli en trois niveaux** : Mistral, puis Ollama (modèle local, disjoncteur de 60 s), puis les agents du navigateur. Le moteur actif est affiché (🟢 / 🟠 / ⚪) et peut être forcé.
- **Fiabilité** : le Relecteur vérifie que chaque correction cite un passage qui existe vraiment ; le serveur recalcule l'identifiant, l'époque et la période de la fiche, et détecte les doublons ; aucune modification n'est appliquée sans validation humaine ; consigne « ne rien inventer », avec des marqueurs « À compléter ».
- **Sécurité et RGPD** : la clé API reste sur le serveur (`backend/docagent.properties`, non versionné) ; le texte analysé est traité comme une donnée (protection contre l'injection de prompt) ; mode confidentiel : aucune API externe, seulement Ollama ou le navigateur.

### Technologies

| Partie | Technologies |
|---|---|
| Backend | Java 17, Spring Boot 3.3 (Web), Jackson, `java.net.http.HttpClient`, JUnit 5 (`DocAgentTest`) |
| IA | Mistral (`mistral-small-latest`, API compatible OpenAI), Ollama (`qwen2.5:7b` ou `3b`) en secours local |
| Frontend | HTML, CSS, JavaScript natif sans framework ni build ; diff mot à mot maison ; LanguageTool et IA intégrée au navigateur pour le mode sans serveur |
| Hébergement | Vercel (site statique, proxy `/api` et `/wb`), Render (backend Spring en Docker) |

API : `GET /api/docagent/etat[?verifier=1]`, `POST /api/docagent/fournisseur`, `POST /api/docagent/analyser`, `POST /api/docagent/discuter`. Détails : `docs/defis.md`.

## Déploiement en ligne

Vercel n'exécute pas de serveur Java : le **site** (`frontend/`) est sur **Vercel**, le **backend Spring** sur **Render** (Docker, offre gratuite). Vercel relaie `/api/...` vers Render et `/wb/...` vers l'API de la Banque mondiale (`frontend/vercel.json`).

1. **Render** : New → Web Service → ce dépôt → langage **Docker** (`Dockerfile` à la racine). Variables d'environnement : `MISTRAL_API_KEY` et `FALLBACK_ENABLED=false` (pas d'Ollama en ligne).
2. **Vercel** : Add New → Project → ce dépôt → Root Directory **`frontend`**, Framework : Other, sans commande de build.

Chaque push sur `main` redéploie les deux services. Le service gratuit de Render s'endort quand il n'est pas utilisé : ouvrir son URL une minute avant une démo.