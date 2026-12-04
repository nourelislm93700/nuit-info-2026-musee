# Rapport GreenSkill — Musée 2046

Skill : `.claude/skills/greenskill-analyser/` (SKILL.md, grille `references/regles.md`, script `scripts/analyser.py`).
Déclenchement : demander « réduis la consommation de … » ou taper `/greenskill-analyser [chemin]`.

```bash
python3 .claude/skills/greenskill-analyser/scripts/analyser.py frontend backend/src
```

Première passe : 22 alertes. Après corrections : 15, toutes relues et justifiées ci-dessous.

## Corrections appliquées

| Règle | Fichier | Avant → après | Ressource économisée |
|---|---|---|---|
| JS01 | `frontend/js/population.js`, `verification.js` | un `Intl.DisplayNames` créé à chaque nom de pays affiché → un objet par langue, gardé en cache | CPU / mémoire : plusieurs créations par seconde dans le flux d'événements, et 10 par rendu du tableau de vérification |
| JS01 | `frontend/js/docagent.js` | 37 `RegExp` recompilées à chaque analyse → compilées une fois au chargement | CPU à chaque lancement des agents |
| JS03 | `frontend/js/os.js` | l'horloge se redessinait onglet caché → saute le travail si `document.hidden` | réveils inutiles du processeur |
| JS03 | `frontend/js/chronologie.js` | la lecture automatique avançait onglet caché → en pause | réveils + alertes invisibles |
| JA03 | `backend/.../OeuvreService.java` | `stream().filter().findFirst()` à chaque requête `/api/oeuvres/{id}` → `Map` construite au démarrage | CPU par requête (O(n) → O(1)) |
| JA04 | `backend/.../RenduTerminal.java` | `split("\\s+")` recompilait la regex pour chaque texte → `static final Pattern` | CPU par requête curl |
| CS03 | `frontend/css/donnees.css`, `onboarding.css` | animations infinies sans échappatoire → coupées par `prefers-reduced-motion` | GPU + confort des utilisateurs sensibles au mouvement |

## Déjà sobre (vérifié)

- Données du musée lues **une fois au démarrage** (`OeuvreRepository`), pas à chaque requête (JA02).
- Appels API **regroupés et mis en cache** : Banque mondiale en une requête multi-indicateurs, cache `localStorage` 24 h ; Wikipédia 6 h ; images 7 jours ; traductions sans expiration.
- ISS rafraîchie **seulement fenêtre ouverte et onglet visible** ; fond d'écran de la population à **20 images/s** et en basse résolution, arrêté onglet caché.
- Rendu terminal construit avec un `StringBuilder` dimensionné (JA01).

## Alertes restantes, gardées volontairement

| Règle | Où | Pourquoi on garde |
|---|---|---|
| CS02 | `.iss-point` (transition de `left/top`) | une seule mise à jour toutes les 10 s, sur un point de 10 px |
| CS02 | barres de progression (transition de `width`) | changent seulement au clic |
| CS01 | glitches `rvb`, `saut`, `glitch-demarrer`, `extinction` | durée de 0,3 à 0,6 s, toutes les 14 à 30 s ; coupés par `prefers-reduced-motion` |
| JS07 | `glitch.js` (construction du tracé des fissures) | exécuté une fois au chargement et au redimensionnement |
| JS05 | `app.js`, `i18n-extra.js` | moins de 15 éléments, seulement au clic ou au changement de langue |
| JS04 | boucles d'animation (population, cartes) | déjà limitées ; le script ne voit pas le frein placé dans une autre fonction |
