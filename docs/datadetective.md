# Data Detective : peut-on faire confiance à ce résultat ?

**Résultat contrôlé :** le nombre de naissances par seconde, affiché dans le Musée 2046.

## Où trouver le contrôle

Sur le site, ouvrir `Population_mondiale.exe`, puis cliquer sur « 🔎 Vérifier ce chiffre ».

Code source : [`frontend/js/verification.js`](../frontend/js/verification.js)

## Comment rejouer le cas

1. Consulter la règle de calcul et les données sources (Banque mondiale).
2. Sous « Rejouer une anomalie », cliquer sur « Doublon » et comparer le résultat initial, le résultat avec l'anomalie et le résultat après correction.
3. Saisir un motif, puis cliquer sur « ✔ Accepter la correction » ou « ⚑ Laisser à vérifier ».
4. Retrouver le choix et son motif dans le « Journal des décisions », exportable en JSON.

## 1. Le résultat

![Règle de calcul, comparaison avec le chiffre mondial et données sources](images/datadetective-1-resultat.png)

Naissances par seconde recalculées pays par pays (4,25 /s), à 0,3 % du chiffre publié par la Banque mondiale (4,24 /s), avec la règle et les données sources.

## 2. L'incohérence

![Doublon rejoué : 4,25, puis 4,99, puis 4,25 naissances par seconde](images/datadetective-2-incoherence.png)

L'Inde importée deux fois fait monter le résultat à 4,99 /s ; le contrôle détecte le doublon et retrouve 4,25 /s.

## 3. La décision enregistrée

![Journal des décisions avec une correction acceptée et une anomalie à vérifier](images/datadetective-3-decision.png)

Une correction acceptée (doublon) et une anomalie laissée à vérifier (valeur manquante) : chaque choix reste consultable avec sa date et son motif, et le journal est exportable en JSON.
