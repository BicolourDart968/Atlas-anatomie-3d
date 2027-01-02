---
paths:
  - "topo.js"
  - "src/etude/coupes.js"
  - "outils/topo/**"
  - "outils/topo.mjs"
---
# Coupes à dessiner

- `topo.js` : Mode « Coupes à dessiner » (anatomie topologique), lu seulement à son ouverture par `startTopo` (`src/etude/coupes.js`) : dessine à la craie, sur un canvas 2D, les coupes de `data/topo.json`, et tient les quatre exercices (observer, nommer, compléter, dessiner). Ne connaît ni three.js ni `src/` : reçoit une petite `api`.
- Coupes à dessiner (`// ---- « Coupes à dessiner »`) : `startTopo`, `leaveTopo` (appelée par `studyEnter`), `topoIn3d`, `topoModel` (le modèle à côté du tableau : classe `topo3d` du `body`, qui rétrécit `#view` ; filtre `caseKeep`), corrigé à côté du dessin (`splitBoard` de `topo.js`, classe `topoSplit`) ; panneau `#topo`, `body[data-mode]` = `quiz`. Meilleurs scores : clé localStorage `atlas-topo` ; les réponses passent par `reviewRecord`.
- `data/topo.json` est écrit par `node outils/topo.mjs`, jamais à la main. Ajouter ou corriger une coupe : skill `contenus-etude`.
