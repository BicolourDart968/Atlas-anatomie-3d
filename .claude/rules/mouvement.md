---
paths:
  - "mouvement.js"
---
# mouvement.js : mode Mouvement

- Import circulaire avec app.js, évalué après ce module : rien n'y lit un nom d'app.js au premier niveau ; un `let` importé ne s'affecte pas (`setViewOffset`… dans app.js).
- Mouvement (`mouvement.js`, section `// ---- Motion mode`) : `enterMotion`, `leaveMotion`, `motionSelect`, `motionMake` (générateur : tout le calcul d'un mouvement, par étapes de quelques ms ; `motionWork` l'avance, `motionAhead` prépare le suivant d'avance ; pendant ce temps le mouvement affiché continue, donc rien ne reste dans `mvV`, `mvW`, `mvM` d'un `yield` à l'autre), `motionSeek`, `motionIntersect`, `motionSegments`, `motionSkin`, `motionMenuBuild` et `motionZone` (régions, puis mouvements de la région ; `motionNext(±1)` pour les flèches), `motionRolesOf`. Quiz Mouvements : `motionQuizStart` (score dans `quizState`).
- **Mouvement bilatéral** : un moteur ou synergiste montré d'un seul côté, dont l'autre côté est dans `aussi`, s'affiche « des deux côtés ».
- Attributs du mode : `mvw`, uniforms `mvR`, `mvR2`, `mvC`, `#define MOTION` (détail dans `.claude/rules/app.md`).
- Données, axes, rôles des muscles : skill `mouvements`.
- Test : `node outils/smoke.mjs --court` joue un mouvement et le quiz Mouvements ; `--tel` les joue tous (long), à lancer quand le rendu du mode change.
