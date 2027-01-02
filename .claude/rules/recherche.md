---
paths:
  - "src/explorer/barre-recherche.js"
  - "recherche.js"
  - "data/recherche.json"
---
# Recherche

- `recherche.js`, `data/recherche.json` : Recherche, fonctions pures sans DOM : classement, abréviations, fautes de frappe (`searchTool`), régions (`regionPlaces`). Les données, écrites à la main : `mots`, `lieux` (canal carpien… : texte, contenu, cadrage), `regions` (« artères de la jambe »), `absents` (le modèle est un corps masculin). Format en tête de `recherche.js`. Lus à la première recherche.
- Recherche : `renderSearch` (champ `#q`, entrées `searchEntries`), `searchLoad` (lit `recherche.js` et `data/recherche.json` à la première recherche), `selectPlace` (fiche d'une région). Noms exacts d'abord, puis régions, groupes, structures ; insertions repliées. Un nom ancien ou courant qui désigne **une seule** structure va dans `alias` de `data/cours.json` (il est aussi accepté comme réponse) ; tout autre mot (abréviation, nom ambigu), région ou organe absent va dans `data/recherche.json`. `noms` de `data/cours.json` : nom français plus précis que celui d'`index.json`. Test : `node outils/recherche-test.mjs` (1 à 2 minutes), à compléter d'une ligne par mot ajouté.
