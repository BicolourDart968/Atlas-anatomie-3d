---
paths:
  - "topo.js"
  - "outils/topo/**"
  - "outils/topo.mjs"
  - "muettes.js"
  - "outils/muettes/**"
  - "outils/muettes.mjs"
---
# Coupes à dessiner

- `topo.js` : Mode « Coupes à dessiner » (anatomie topologique), lu seulement à son ouverture par `startTopo` d'`app.js` : dessine à la craie, sur un canvas 2D, les coupes de `data/topo.json`, et tient les quatre exercices (observer, nommer, compléter, dessiner). Ne connaît ni three.js ni `app.js` : reçoit une petite `api`.
- Coupes à dessiner (`// ---- « Coupes à dessiner »`) : `startTopo`, `leaveTopo` (appelée par `studyEnter`), `topoIn3d`, `topoModel` (le modèle à côté du tableau : classe `topo3d` du `body`, qui rétrécit `#view` ; filtre `caseKeep`), corrigé à côté du dessin, sur lui ou seul (`#tpSplit`, `choice.view` de `topo.js`, classe `topoSplit`), boutons des étapes toujours au même endroit (`#tpFoot`) ; panneau `#topo`, `body[data-mode]` = `quiz`. Meilleurs scores : clé localStorage `atlas-topo` ; les réponses passent par `reviewRecord`.
- `muettes.js` : Mode « Coupes muettes » (neuroanatomie), ouvert par `startMuettes` d'`app.js` dans le même panneau `#topo` (classe `muettes`) et fermé par `leaveTopo`. Reprend `Board` de `topo.js` (`Plate` : image, épingles, numéros en marge). Quatre exercices : examen (vue, structure absente, vrai ou faux), nommer, montrer, observer. Points : matière `neu`, dernier score `muette:<exercice>.<coupe>` dans le suivi.
- `data/muettes.json` et `data/muettes/*.png` sont écrits par `node outils/muettes.mjs`, qui fait dessiner les coupes par `cutDraw` d'`app.js`. Plans, structures demandées, teintes et affirmations : `outils/muettes/source.mjs`. Ne pas demander les faisceaux : ils ne tombent pas à l'examen. Les coupes viennent du modèle : aucune photo d'examen dans le dépôt.
- `data/topo.json` est écrit par `node outils/topo.mjs`, jamais à la main. Ajouter ou corriger une coupe : skill `contenus-etude`.
