# Sujet 1 — Le Musée des réussites de l'Humanité

Projetés en 2046, nous avons vu une humanité qui a trouvé une façon plus intelligente de vivre. De retour en 2026, nos souvenirs s'effacent : nous devons les transmettre.

**Question :** que s'est-il passé entre 2006 et 2046 ? Quelles inventions, découvertes, innovations et aventures humaines méritent d'être exposées ?

**Mission :** créer un musée des réussites de l'Humanité. Pistes : visites guidées, salles thématiques, collections insolites, expositions permanentes ou éphémères.

**Contraintes :** accessible à tous, pédagogique (transmettre, inspirer, donner envie de construire ce futur).

Source : https://www.nuitdelinfo.com/materiel_communication/2026/sujets/

## Défis choisis (5)

1. [All in sur l'expérience utilisateur](https://www.nuitdelinfo.com/defis/01a231bc-3fea-7c6d-a36e-69908c2c7d69) (CGI) : une fonctionnalité inspirée du casino (roulette, jetons, cartes…) avec une composante d'IA, sans argent réel, bien intégrée au musée.
2. [curl-moi ça](https://www.nuitdelinfo.com/defis/01a22bfb-7700-71ba-8812-1cc70aa7f82b) : le jury tape `curl https://notre-site` sans navigateur. Le serveur détecte curl (en-têtes `User-Agent` / `Accept`) et renvoie une version texte du musée sur 80 colonnes en `text/plain` ; le navigateur garde le site HTML. Mêmes données, autre affichage → à faire dans Spring Boot.
3. [Data Detective : peut-on faire confiance à ce résultat ?](https://www.nuitdelinfo.com/defis/01a22d88-5efb-7525-a26f-c1dae37cd544) (BGH) : sur un résultat affiché, montrer les données sources, rejouer une incohérence (doublon, donnée manquante), accepter ou refuser la correction avec historique.
4. [DocAgent: Intelligent Multi-Agent Document Editing System](https://www.nuitdelinfo.com/defis/01a1d982-924b-7b7d-b297-cd380d92dcf2) : assistant IA de documents intégré au musée : analyser un texte, corriger/simplifier, repérer les incohérences, structurer un texte brut, produire une synthèse exportable. Idée : rédiger/relire les cartels des œuvres.
5. [GreenSkill](https://www.nuitdelinfo.com/defis/01a21f23-42c9-7c60-89c8-11ec0c8b6ee4) (Salvia Développement) : un skill Claude qui détecte et corrige le code gourmand en ressources, appliqué au code du projet.

## Répartition (à compléter)

| Défi | Qui | Où dans le code |
| --- | --- | --- |
| All in (casino + IA) | | frontend + appel IA |
| curl-moi ça | | backend (contrôleur qui détecte curl) |
| Data Detective | | frontend + `GET /api/oeuvres` |
| DocAgent | | backend (appel LLM) + page d'édition |
| GreenSkill | | dossier `skills/greenskill/` |
