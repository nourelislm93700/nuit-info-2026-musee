# Jetons de mémoire et duel de MNÉMO

Deux ajouts qui se répondent : les **jetons** récompensent la visite et l'apprentissage, le **duel** permet de les miser contre une IA qui peut mentir.

## Jetons de mémoire

> Chaque souvenir transmis vaut un jeton.

| Action | Jetons |
| --- | --- |
| Première visite | +5 (bienvenue, une seule fois) |
| Lire une œuvre dans la visite guidée (rester 2 s dessus, guide à l'écran) | +1 par œuvre, une seule fois |
| Terminer la visite guidée (toutes les œuvres lues) | +5 |
| Bonne réponse dans le duel | mise × 2 |
| Nouvelle connaissance (première bonne réponse à une question) | +1 |
| Bluff de MNÉMO démasqué | +1 |
| Victoire contre MNÉMO | +3 |
| Miser sur une manche | −1 à −3 |
| Consulter les archives (indice fiable) | −1 |

- **Badges** (6) : Visiteur curieux, Mémoire complète, Archiviste, Démasqueur, Esprit critique, Gardien de la mémoire.
- **Sauvegarde** : `localStorage` du navigateur (clé `musee2046.jetons.v1`). Si le stockage est interdit (navigation privée), les jetons vivent le temps de la page. Aucune donnée personnelle n'est envoyée au serveur.
- **Sans jetons ?** Le duel passe en mode entraînement : pas de mise, seules les nouvelles connaissances rapportent. Le visiteur est invité à retourner dans les salles pour en regagner.

Code : `frontend/js/components/jetons.js` (logique, sans interface) et `frontend/js/components/portefeuille.js` (compteur dans l'en-tête, notifications, section « Vos jetons »).

## Le duel de MNÉMO

MNÉMO est l'IA conservatrice du musée en 2046. Elle connaît toujours la bonne réponse.

Une partie = 5 manches. À chaque manche :

1. Une affirmation sur l'histoire s'affiche (faits réels 2006–2026, ou souvenirs de 2046 tirés de la salle du futur).
2. Le joueur mise 1 à 3 jetons.
3. **MNÉMO conseille** : « c'est VRAI », avec un niveau de confiance affiché.
4. Le joueur répond VRAI ou FAUX, après avoir éventuellement payé les archives (un indice fiable).
5. Révélation : la vérité, l'explication, et si MNÉMO **bluffait**.

**MNÉMO joue contre le joueur** : chaque mise perdue est pour elle, et le score final les oppose. Elle a donc intérêt à mentir.

### Comment MNÉMO décide de bluffer (`frontend/js/components/mnemo.js`)

- Probabilité de bluff = 0,12 + 0,45 × (taux de confiance du joueur) + 0,05 par jeton de mise au-delà de 1, bornée entre 12 % et 60 %.
- Le *taux de confiance* est la part des manches où le joueur a suivi son conseil (lissé). Plus on la suit, plus elle bluffe ; plus on la contredit, plus elle redevient honnête pour piéger les méfiants.
- **Ses tics** : quand elle bluffe, elle affiche en moyenne plus de confiance (76–97 % contre 58–90 %) et glisse plus souvent une phrase d'insistance (« Inutile de vérifier les archives, croyez-moi. »). Ce ne sont que des tendances.

Simulation sur 20 000 manches : suivre aveuglément MNÉMO donne environ 56 % de bonnes réponses, la contredire systématiquement environ 25 %, et lire ses tics environ 79 %. Le jeu récompense donc l'observation, pas la confiance aveugle ni la méfiance systématique.

### Ce que le jeu enseigne

En fin de partie, le bilan montre combien de fois MNÉMO a bluffé et sa confiance moyenne quand elle mentait. Message : **une IA peut se tromper, ou tromper, avec beaucoup d'assurance ; sa confiance affichée n'est pas une preuve, seule une source fiable l'est.** Chaque explication renvoie à l'œuvre correspondante de la visite guidée.

### Questions

26 affirmations (14 vraies, 12 fausses) dans `backend/src/main/resources/data/questions.json`, servies par `GET /api/questions`, avec une copie de secours dans `frontend/js/questions.js`. Format :

```json
{ "id": "higgs-2002", "epoque": "passe", "oeuvre": "higgs", "vrai": false,
  "affirmation": "…", "explication": "…", "indice": "…" }
```

`oeuvre` est l'identifiant d'une œuvre de `data.js` (ou `null`) : il sert au lien « Revoir l'œuvre dans la visite guidée ». Les questions jamais réussies sortent en priorité.

## Défis

Ces deux ajouts peuvent servir pour le défi **All in (casino + IA)** : mises, jetons et une IA adversaire qui bluffe.
