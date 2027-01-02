---
paths:
  - "examens.js"
  - "reponses.js"
  - "data/stations.json"
  - "outils/stations.mjs"
  - "outils/stations/**"
---
# Examens de dissection

- Import circulaire avec app.js : rien qui touche à app.js au premier niveau d'`examens.js`, l'initialisation passe par une fonction qu'app.js appelle ; un `let` importé ne s'affecte pas.
- `reponses.js` : Correction des réponses écrites des examens, fonctions pures : `grader(names).grade(réponse, noms, {kind, near, own, place})`.
- Examen (`examens.js`) : `examState`, `startExam`, `showPin`, `finishExam`, `quitExam` (plans de coupe `renderer.clippingPlanes`). Une réponse écrite est jugée par `reponses.js` (`answerGrade`) : mot par mot, une faute de frappe admise dans un mot, jamais un mot d'anatomie pour un autre, jamais un nom qui convient à une voisine. Tests : `node outils/reponses.test.mjs` (30 s), `node outils/examen-test.mjs`.
- Examen chronométré (`examens.js`, `// ---- Timed dissection exam`) : `examState.timed`, `startTimed`, `stationShow`, `stationPlace` (écarte les structures `ote`), `finishTimed`, `timedClear` (appelée par `quitExam`) ; `clockRun` sert aussi au chrono de « Nommer ». Questions et réponses dans `outils/stations/source.mjs` ; après un changement, ou si la géométrie change : `node outils/stations.mjs` (`--voir` pour les images) puis `node outils/tout.mjs`. Test : `node outils/examen-chrono-test.mjs`.
- Ajouter une station, origine et droits des questions : skill `contenus-etude`.
