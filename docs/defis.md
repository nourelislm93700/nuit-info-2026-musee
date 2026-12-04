# Les 5 défis dans le Musée 2046

Tout est intégré au même site, dans l'interface « ordinateur d'après-guerre ». Lancer le backend (`cd backend` puis `mvn spring-boot:run`) et ouvrir http://localhost:8080.

## All in sur l'expérience utilisateur · `Casino_temporel.exe`
Jeu « Passé réel ou futur imaginé ? » sur les œuvres du musée : jetons, mises 1/5/10, cotes, carte qui se retourne, série et jackpot (5 bonnes réponses), roulette « œuvre au hasard » qui ouvre la visite.
- **IA utile** : un croupier (classifieur bayésien naïf entraîné sur les descriptions des autres œuvres) annonce sa prédiction avec une probabilité, et bluffe 1 fois sur 5 (règle affichée). Les cotes viennent d'un modèle Beta de vos réussites par époque : elles paient plus là où vous êtes faible, et la carte suivante est tirée de préférence dans cette époque (apprentissage).
- **Lien avec le musée** : chaque œuvre consultée dans la visite rapporte 1 jeton ; « Voir dans la visite » après chaque carte.
- **Bonus casino** : page 404 « Rien ne va plus » (`frontend/error/404.html`), sons générés (WebAudio), easter egg : taper `777`.
- Aucun argent réel.

## curl-moi ça · `backend/.../terminal/`
`curl -sL --max-time 10 http://localhost:8080` renvoie le musée en texte brut sur 80 colonnes (`text/plain; charset=utf-8`), à partir des **mêmes données** (`OeuvreService`) que le site. Le navigateur reçoit toujours le site normal.
- Détection : User-Agent d'outil en ligne de commande (curl, wget, HTTPie, PowerShell…) ou en-tête `Accept` sans `text/html`. `?format=text` / `?format=html` forcent la vue.
- **Accueil** (`/`, `/aide`) : logo ASCII, propos en 3 lignes, liste des commandes.
- **Parcours** : `/frise` (tableau avec la bascule 2026), `/passe`, `/futur`, `/oeuvre/webb`, `/visite/1` à `/visite/16`, `/top` ; 404 en texte pour un chemin ou une œuvre inconnus.
- **Interaction** : `curl -d "id=fusee" …/vote` ajoute un vote, visible dans `/top`, la frise et **sur le site** (bouton ♥ des cartels, `GET/POST /api/votes`). Votes en mémoire : remis à zéro au redémarrage.
- **Panache** : couleurs ANSI de la palette, cadres et tableaux, barres, animation `/voyage` (~2 s).
- Code : `FiltreTerminal` (détection et routes), `Ecrans` (contenu), `Ecran` (mise en page 80 colonnes).
- Tests : `TerminalTest` (chaque écran : 80 colonnes au plus hors codes couleur, pas de HTML ; vote visible côté API).
- Sous Windows : `curl.exe -sL http://localhost:8080` (taper `chcp 65001` avant si les accents s'affichent mal).

## Data Detective · `Population_mondiale.exe` → « 🔎 Vérifier ce chiffre »
Résultat contrôlé : **les naissances par seconde**.
1. **Source et règle** : formule affichée, recalcul pays par pays à partir des données Banque mondiale réellement chargées, comparaison avec l'agrégat « Monde » publié, et tableau des 10 plus gros contributeurs.
2. **Rejouer une anomalie** : doublon (un pays importé deux fois), valeur manquante (comptée 0 par un calcul naïf), valeur incohérente (saisie ×10). Pour chacune : résultat initial, résultat avec l'anomalie, résultat après correction, écart en naissances par jour, et contrôle automatique qui l'a détectée.
3. **Décision** : accepter la correction ou laisser à vérifier, avec un motif. Le journal est conservé (localStorage) et exportable en JSON.

## DocAgent · `DocAgent.exe`
Un orchestrateur enchaîne 5 agents sur une fiche du musée ou un texte collé, avec un journal de leur travail :
1. **Analyste** : phrases, mots, lisibilité (Kandel-Moles en français, Flesch sinon), langue, entités.
2. **Correcteur** : LanguageTool (API libre) + règles typographiques locales ; chaque correction s'applique d'un clic.
3. **Cohérence** : contradictions avec la base du musée (ex. « Higgs en 2013 » alors que la base dit 2012), années hors période, valeurs divergentes pour une même unité, informations manquantes (année, source).
4. **Structurant** : fiche JSON (titre, langue, années, nombres, entités, phrases clés).
5. **Synthèse** : IA intégrée au navigateur (Summarizer, sur l'appareil) si disponible, sinon résumé extractif.
- **Mode confidentiel** (RGPD) : aucun texte ne quitte l'appareil (LanguageTool désactivé).
- **Export** : rapport Markdown, fiche JSON, copie du texte corrigé.

## GreenSkill · `.claude/skills/greenskill-analyser/`
Skill au sens de Claude : `SKILL.md` (méthode, priorités, règles), `references/regles.md` (grille détaillée avec exemples du projet), `scripts/analyser.py` (détection automatique JS, CSS, Java).
- S'active quand on demande de réduire la consommation d'un code, ou avec `/greenskill-analyser [chemin]`.
- Appliqué au projet : voir `docs/greenskill-rapport.md` (22 alertes → 7 corrections, les autres justifiées).

## En plus : `Portail_temporel.exe`
Globe 3D (globe.gl, chargé seulement à l'ouverture) ou carte 2D, frise 2006 → 2046 avec bascule visuelle à 2026, sauts rapides et lecture automatique. Les années charnières déclenchent les alertes de la chronologie.
- **Calques** : événements et œuvres, séismes USGS et ISS en temps réel (en 2026), démographie.
- **Clic sur le globe** : climat du lieu (Open-Meteo : 2006 mesuré, aujourd'hui, 2046 selon un modèle climatique), pays, et population avec tendance linéaire.
- **2026–2046** : jalons prospectifs **simulés**, chacun avec sa base (ONU, règlement UE, GIEC AR6).
