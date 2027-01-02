---
paths:
  - "mouvement.js"
---
# mouvement.js : mode Mouvement

- Import circulaire avec app.js : rien qui touche à app.js au premier niveau, l'initialisation passe par une fonction qu'app.js appelle ; un `let` importé ne s'affecte pas.
- Mouvement (`mouvement.js`, section `// ---- Motion mode`) : `enterMotion`, `leaveMotion`, `motionSelect`, `motionBuild`, `motionSeek`, `motionIntersect`, `motionSegments`, `motionSkin`, `motionMenuBuild` (menu replié par région), `motionRolesOf`. Quiz Mouvements : `motionQuizStart` (score dans `quizState`).
- **Mouvement bilatéral** : un moteur ou synergiste montré d'un seul côté, dont l'autre côté est dans `aussi`, s'affiche « des deux côtés ».
- Attributs du mode : `mvw`, uniforms `mvR`, `mvR2`, `mvC`, `#define MOTION` (détail dans `.claude/rules/app.md`).
- Données, axes, rôles des muscles : skill `mouvements`.
- Test : `node outils/smoke.mjs --tel` joue chaque mouvement à 0, 50 et 100 % et le quiz Mouvements.
