# Grille GreenSkill — règles détaillées

Chaque règle : ce qu'on cherche, pourquoi ça consomme, comment corriger. Exemples tirés du Musée 2046.

## JavaScript

### JS01 · Objet coûteux recréé à chaque appel
`new Intl.DisplayNames`, `new Intl.NumberFormat`, `new RegExp(...)` construisent des tables internes. Dans une fonction appelée par image ou par élément de liste, on les recrée des milliers de fois.
```js
// avant : un objet Intl par nom de pays affiché
const nom = (p) => new Intl.DisplayNames([langue()], { type: "region" }).of(p.iso2);
// après : un objet par langue, réutilisé
const cache = new Map();
const nom = (p) => { const l = langue(); if (!cache.has(l)) cache.set(l, new Intl.DisplayNames([l], { type: "region" })); return cache.get(l).of(p.iso2); };
```

### JS02 · Appel réseau dans une boucle
N requêtes séquentielles = N allers-retours radio + N traitements serveur. Regrouper (paramètres multiples dans une seule requête, ex. Banque mondiale `SP.POP.TOTL;SP.DYN.CBRT.IN`), paralléliser de façon bornée, et mettre en cache (`localStorage` avec date d'expiration).

### JS03 · Minuterie qui ne s'arrête jamais
Un `setInterval` continue onglet caché et fenêtre fermée. Démarrer à l'ouverture, arrêter à la fermeture (MutationObserver sur `hidden`), et sauter le travail si `document.hidden`.

### JS04 · Boucle d'animation sans frein
`requestAnimationFrame` = 60 à 144 appels/s. Limiter (ex. 20 images/s pour un fond), ne dessiner que les canevas visibles, réduire la résolution des grandes surfaces, s'arrêter sur `visibilitychange`, respecter `prefers-reduced-motion`.

### JS05 · Requête DOM dans une boucle
`document.querySelector` parcourt l'arbre à chaque tour. Lire la référence une fois avant la boucle.

### JS06 · Stockage relu en boucle
`JSON.parse(localStorage.getItem(...))` est synchrone (lecture disque + analyse). Lire une fois, garder l'objet en mémoire, écrire seulement quand il change.

### JS07 · Construction de chaîne ou de HTML en boucle
`s += ...` / `el.innerHTML += ...` recopie et ré-analyse tout à chaque tour. Construire un tableau puis `join`, ou créer les nœuds et faire un seul `replaceChildren(...)`.

### JS08 · Écouteur de défilement bloquant
Sans `{ passive: true }`, le navigateur attend le script avant de défiler. Ajouter `passive` et ne faire le calcul qu'une fois par image.

## Java / Spring Boot

### JA01 · Concaténation de chaînes dans une boucle
Chaque `+=` crée une nouvelle chaîne (O(n²) en mémoire). Utiliser `StringBuilder` avec une capacité initiale.

### JA02 · Données relues à chaque requête
Relire `oeuvres.json` à chaque appel multiplie les entrées/sorties par le trafic. Charger au démarrage (constructeur du `@Repository`) dans une `List.copyOf` immuable. ✔ déjà le cas dans `OeuvreRepository`.

### JA03 · Recherche linéaire répétée
`findAll().stream().filter(id).findFirst()` parcourt toute la liste à chaque requête. Construire une `Map<String, Oeuvre>` une fois.

### JA04 · Regex compilée à chaque appel
`String.matches`, `split(regex)` et `Pattern.compile` dans une méthode appelée par requête recompilent l'automate. Utiliser un `private static final Pattern`.

## CSS

### CS01 · Filtres coûteux
`filter`, `backdrop-filter`, `box-shadow` animés repeignent toute la surface à chaque image. Limiter la surface, les durées, ou animer `opacity`.

### CS02 · Propriétés de mise en page animées
Animer `left/top/width/height` relance la mise en page. Animer `transform`.

### CS03 · Animation infinie sans échappatoire
Toujours fournir `@media (prefers-reduced-motion: reduce)` qui coupe les animations infinies (scintillement, glitch, rayures).
