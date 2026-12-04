---
name: greenskill-analyser
description: Détecte et corrige le code qui surconsomme (CPU, mémoire, réseau, entrées/sorties, batterie) dans le projet Musée 2046 (JavaScript, CSS, Java/Spring Boot). À utiliser quand on demande de réduire la consommation, d'optimiser, d'éco-concevoir un morceau de code, ou avec /greenskill-analyser.
---

# GreenSkill — analyser et alléger le code

Ce skill repère les structures de code qui gaspillent des ressources et propose (ou applique) une version plus sobre, **sans changer le comportement visible**.

## Quand l'utiliser

- L'utilisateur demande de « réduire la consommation », « optimiser », « rendre plus sobre / green », « éco-concevoir » un fichier ou une fonction.
- L'utilisateur tape `/greenskill-analyser` (optionnellement suivi d'un chemin : `/greenskill-analyser frontend/js/population.js`).
- Avant de valider une fonctionnalité qui tourne en continu (animation, minuterie, appel réseau répété).

## Méthode (à suivre dans l'ordre)

1. **Lancer l'analyse automatique** sur le chemin demandé (par défaut tout le dépôt) :
   ```bash
   python3 .claude/skills/greenskill-analyser/scripts/analyser.py frontend backend/src
   ```
   Le script liste chaque problème : fichier, ligne, règle, gravité, correction suggérée. Ajouter `--json` pour une sortie machine.
2. **Relire chaque alerte dans son contexte.** Le script est volontairement prudent (heuristiques par motifs) : écarter les faux positifs en expliquant pourquoi (ex. une boucle de 3 éléments exécutée une seule fois).
3. **Compléter à la main** avec la grille de `references/regles.md` : certaines règles (appels réseau en cascade, données rechargées à chaque requête, animation hors écran) demandent de suivre le flux d'exécution.
4. **Corriger** en appliquant le patron de remplacement de la règle. Une correction = un changement minimal, commenté d'une ligne qui dit ce qu'on économise.
5. **Vérifier** que le comportement est identique (tests existants, capture d'écran, sortie curl) puis **relancer l'analyse** : l'alerte doit disparaître.
6. **Rendre compte** dans un tableau : règle · fichier:ligne · avant → après · ressource économisée · estimation (ex. « 1 objet Intl créé au lieu de 60/s »).

## Priorités

Traiter d'abord ce qui s'exécute **souvent ou longtemps** :
1. boucles d'animation et minuteries (exécutées en continu, même onglet caché),
2. appels réseau (coût serveur + radio + latence),
3. code par requête côté serveur (multiplié par le nombre de visiteurs),
4. le reste.

## Règles principales (détail et exemples dans `references/regles.md`)

| Code | Langage | Problème | Remplacement |
|------|---------|----------|--------------|
| JS01 | JS | `new Intl.*` / `new RegExp` recréé à chaque appel | créer une fois, mettre en cache par langue |
| JS02 | JS | `fetch` dans une boucle | une requête groupée, `Promise.all` borné, cache |
| JS03 | JS | `setInterval` qui tourne onglet caché | tester `document.hidden`, arrêter quand la fenêtre est fermée |
| JS04 | JS | `requestAnimationFrame` sans limite | limiter les images/s, arrêter hors écran / onglet caché |
| JS05 | JS | requête DOM dans une boucle | lire une fois avant la boucle |
| JS06 | JS | `JSON.parse(localStorage…)` répété | lire une fois, garder en mémoire |
| JS07 | JS | concaténation de chaînes / `innerHTML +=` en boucle | tableau + `join`, ou `replaceChildren` en une fois |
| JS08 | JS | écouteur `scroll`/`touchmove` non passif | `{ passive: true }` + `requestAnimationFrame` |
| JA01 | Java | `String +=` dans une boucle | `StringBuilder` (capacité initiale) |
| JA02 | Java | fichier/JSON relu à chaque requête | lecture au démarrage, cache immuable |
| JA03 | Java | recherche linéaire répétée par identifiant | index `Map` construit une fois |
| JA04 | Java | `Pattern`/regex compilé dans une boucle ou par appel | `static final Pattern` |
| CS01 | CSS | `filter` / `backdrop-filter` animés ou sur de grandes surfaces | limiter la surface, animer `opacity`/`transform` |
| CS02 | CSS | animation de `left/top/width/height` | `transform` (composité par le GPU) |
| CS03 | CSS | animation infinie sans `prefers-reduced-motion` | ajouter la media query qui la coupe |

## Ce qu'il ne faut pas faire

- Ne pas « optimiser » au détriment de la lisibilité pour un gain négligeable : le dire et passer.
- Ne pas supprimer une fonctionnalité pour économiser : proposer une version sobre de la même fonctionnalité.
- Ne pas annoncer de gain chiffré sans mesure ou sans calcul explicite.
