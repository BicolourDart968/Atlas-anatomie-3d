---
name: quiz-revision
description: Modifier dans src/etude les quiz (Localiser, Nommer, Fiches), le chrono, « À revoir », « Réviser » par cours, « Ma maîtrise », « Ma progression », les contenus affichés ou les QCM.
---
# Quiz et révision

- Ne pas ajouter d'appel à `Math.random` dans les quiz existants : leurs questions changeraient avec la graine de `smoke.mjs`.

Fichiers de `src/etude/` : `quiz.js` (Localiser, Nommer, chrono), `quiz-fiches.js` (chapitres, Fiches musculaires), `revision.js`, `cours.js`, `progression.js` (suivi, maîtrise, export), `qcm.js`, `coupes.js`.

## Quiz

- Quiz : `quizState`, `startQuizFromMenu(mode)`, `startQuiz`, `nextQuestion`, `answerFind`, `revealAnswer`, `nextFicheQuestion`, `quitQuiz`.
- Quiz, affichage : `nextQuestion` tire la question, `askQuestion(i, t)` l'affiche ; `nextFicheQuestion` tire, `askFiche(P, f)` affiche.
- Chrono de « Nommer » (`// ---- Time limit of the Nommer questions`) : `clockStart(over)` appelée par `askQuestion`, s'arrête seul dès que la question change ; réglage `#qClock`, clé localStorage `atlas-chrono`, 0 par défaut. Test : `node outils/chrono-test.mjs`.

## Révision

- Révision (`// ---- Spaced repetition`, `// ---- Review of the day`) : `reviewRecord(n, juste)` appelée par chaque réponse, `startReview(ensemble)`, `reviewNext`, `reviewEnd` (appelée par `quitQuiz`), `reviewIndex`, `reviewOfTheme`. Clé localStorage `atlas-revision`, rangée par nom anglais.
- Modes d'étude (révision, maîtrise, cas) : `studyEnter` quitte tout ce qui tourne ; `studySave` / `studyRestore` gardent et rendent couches, masquées, annulation, Estomper, transparence et caméra.
- Réviser par cours (`// ---- Courses`) : `#quizMenu` a quatre pages (`data-tab` : `quiz`, `cours`, `rapport`, `exam`). Matières, chapitres et régions : clés `ues`, `matieres`, `regions` de `data/cours.json`, écrites par `node outils/matieres.mjs` (`--voir` pour relire les régions ; à refaire après `themes.cjs`, un chapitre, un cas, une coupe ou un QCM ajouté : `node outils/tout.mjs`). `subjectOpen`, `subjectPart()` (partie choisie dans `#qTheme`), `subjectFill`, `reportOpen(séance)` ; `quizState.only` limite aux non maîtrisées. Test : `node outils/cours-test.mjs`.
- Contenus affichés (`// ---- Contents shown or not`, réglage `#shownSet` en bas de la première page de « Réviser », clé localStorage `atlas-contenus`) : cache les coupes à dessiner, ou les questions d'annales (examen chronométré, QCM dont la `ref` cite des annales). `shownApply` refait `ex`, `nb` et `t` des matières ; un choix n'est proposé que si l'atlas a le contenu. Test : `cours-test.mjs`.
- Statistiques (`// ---- Study log`, `suivi.js`, clé `atlas-suivi`) : tout nouvel exercice appelle `studyAnswer(matière, juste)` une fois par question ; `reviewRecord` le fait déjà. `progressFill` remplit « Ma progression ». Test : `node outils/suivi.test.mjs`.
- Maîtrise : `enterMastery({ t, set })`, `leaveMastery` (appelée par `leaveBrain`, donc à l'entrée de tout autre mode), `masteryKeep` (filtre de `isShown`), `progressExport`, `progressImport`, `progressErase`.

## QCM

- QCM (`// ---- QCM of past exams`) : `startQcm`, `qcmNext`, `qcmCorrect`, `qcmSection`, `qcmEnd` ; `quizState.mode = "qcm"` ; questions dans `data/qcm.json` (cinq propositions vrai ou faux justifiées), à compléter à la main, format en tête de `outils/coupes-qcm.mjs`.

Ailleurs : examens (`.claude/rules/examens.md`), cas cliniques (`.claude/rules/cas.md`), coupes à dessiner (`.claude/rules/topo.md`), quiz Mouvements (`.claude/rules/mouvement.md`).
