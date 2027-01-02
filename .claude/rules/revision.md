---
paths:
  - "src/etude/revision.js"
  - "src/etude/progression.js"
  - "leitner.js"
  - "suivi.js"
---
# Révision et statistiques

- `leitner.js` : Répétition espacée, fonctions pures sans DOM ni stockage : carte `[boîte, jour dû]`, `answerCard`, `dueNames`, `requeue`, `parse`, `serialize`, `merge`.
- Révision (`// ---- Spaced repetition`, `// ---- Review of the day`) : `reviewRecord(n, juste)` appelée par chaque réponse, `startReview(ensemble)`, `reviewNext`, `reviewEnd` (appelée par `quitQuiz`), `reviewIndex`, `reviewOfTheme`. Clé localStorage `atlas-revision`, rangée par nom anglais.
- Statistiques (`// ---- Study log`, `suivi.js`, clé `atlas-suivi`) : tout nouvel exercice appelle `studyAnswer(matière, juste)` une fois par question ; `reviewRecord` le fait déjà. `progressFill` remplit « Ma progression ». Test : `node outils/suivi.test.mjs`.
- Le reste (quiz, cours, maîtrise, QCM) : skill `quiz-revision`.
