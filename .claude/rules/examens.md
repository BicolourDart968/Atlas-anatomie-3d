---
paths:
  - "examens.js"
  - "reponses.js"
  - "data/stations.json"
  - "outils/stations.mjs"
  - "outils/stations/**"
---
# Examens de dissection

- Import circulaire avec app.js, évalué après ce module : rien n'y lit un nom d'app.js au premier niveau ; un `let` importé ne s'affecte pas (`setViewOffset`… dans app.js).
- `reponses.js` : Correction des réponses écrites des examens, fonctions pures : `grader(names).grade(réponse, noms, {kind, near, own, place})`.
- Examen (`examens.js`) : `examState`, `startExam`, `showPin`, `finishExam`, `quitExam` (plans de coupe `renderer.clippingPlanes`). Épingles (`// ---- Exam pins`) : `pinAdd`, `pinsPlace` (à chaque image : point, trait, numéros rangés des deux côtés), `pinsSettle` (caméra arrêtée : côtés, points cachés en pointillé), `pinCentre` (ramène le point au milieu de la largeur visible de la structure), `pinNear` (« Voir de près »). Une réponse écrite est jugée par `reponses.js` (`answerGrade`) : mot par mot, une faute de frappe admise dans un mot, jamais un mot d'anatomie pour un autre, jamais un nom qui convient à une voisine. Tests : `node outils/reponses.test.mjs` (30 s), `node outils/examen-test.mjs`.
- Examen chronométré (`examens.js`, `// ---- Timed dissection exam`) : `examState.timed`, `startTimed`, `stationShow`, `stationPlace` (écarte les structures `ote`), `finishTimed`, `timedClear` (appelée par `quitExam`) ; `clockRun` sert aussi au chrono de « Nommer ». Questions et réponses dans `outils/stations/source.mjs` ; après un changement, ou si la géométrie change : `node outils/stations.mjs` (`--voir` pour les images) puis `node outils/tout.mjs`. Test : `node outils/examen-chrono-test.mjs`.
- Ajouter une station, origine et droits des questions : skill `contenus-etude`.
