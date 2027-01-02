---
paths:
  - "src/modes/mouvement*.js"
  - "src/etude/quiz-mouvements.js"
---
# Mode Mouvement

- `mouvement.js` (entrer, quitter, jouer), `mouvement-calcul.js` (axes, extrémités et longueurs des muscles), `mouvement-segments.js` (plusieurs pièces qui tournent), `mouvement-fiche.js` (panneau, courbe, menu) ; shader dans `src/rendu/deformations.js`, `motionKeep` et `motion` dans `src/coeur/modes.js`.
- Fonctions : `enterMotion`, `leaveMotion`, `motionSelect`, `motionBuild`, `motionSeek`, `motionIntersect`, `motionSegments`, `motionSkin`, `motionMenuBuild` (menu replié par région), `motionRolesOf`. Quiz Mouvements : `motionQuizStart` (score dans `quizState`).
- **Mouvement bilatéral** : un moteur ou synergiste montré d'un seul côté, dont l'autre côté est dans `aussi`, s'affiche « des deux côtés ».
- Attributs du mode : `mvw`, uniforms `mvR`, `mvR2`, `mvC`, `#define MOTION` (détail dans `.claude/rules/src.md`).
- Données, axes, rôles des muscles : skill `mouvements`.
- Test : `node outils/smoke.mjs --court` joue un mouvement et le quiz Mouvements ; `--tel` les joue tous (long), à lancer quand le rendu du mode change.
