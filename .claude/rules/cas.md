---
paths:
  - "cas.js"
  - "data/cas.json"
  - "outils/cas.mjs"
---
# Cas cliniques

- Import circulaire avec app.js, évalué après ce module : rien n'y lit un nom d'app.js au premier niveau ; un `let` importé ne s'affecte pas (`setViewOffset`… dans app.js).
- Cas cliniques (`cas.js`) : `startCases`, `caseNext`, `caseSide` (vue de départ où la cible se voit), `caseTap`, `caseNear` (tolérance au doigt pour les cibles fines), `caseAnswer`, `casesEnd` ; filtre `caseKeep` de `isShown` ; `quizState.mode = "cas"`.
- Modes d'étude (révision, maîtrise, cas) : `studyEnter` quitte tout ce qui tourne ; `studySave` / `studyRestore` gardent et rendent couches, masquées, annulation, Estomper, transparence et caméra.
- `data/cas.json` est écrit par `node outils/cas.mjs <dossier>`, jamais à la main (format en tête de l'outil) ; puis `node outils/tout.mjs`.
- Un nom anglais changé dans `index.json` : relancer `node outils/cas.mjs <dossier>`, qui vérifie chaque nom.
