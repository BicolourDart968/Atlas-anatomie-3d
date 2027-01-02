---
paths:
  - "calculs.js"
  - "moteur.js"
  - "ouvriers.js"
  - "ajouts.js"
  - "organes.js"
  - "outils/moteur.c"
  - "outils/precalcul.mjs"
  - "outils/modeles.mjs"
  - "outils/geometrie.mjs"
---
# Géométrie : modules et sommets

Procédures (compiler, comparer, régénérer) et ordre des corrections : skill `geometrie-moteur`.

- `ajouts.js` : Structures ajoutées : `mergeIndex` (les ajoute à l'index), `buildMesh` (points de passage → maillage). Module partagé par le site et les outils.
- `moteur.js`, `moteur.wasm` : Boucles de géométrie en C compilé (WebAssembly) : mise en place des sommets, normales, fibres, poids des tendons, passes de `p1Push`, `p4Move`, structures visibles (`seen`). `moteur.js` ne fait que passer les tableaux ; source : `outils/moteur.c`. `main` attend `moteur.start()`.
- `calculs.js` : Géométrie sans page ni three.js : assemblage d'un chunk (`assemble`), fibres (`PS`), corrections anatomiques (`p1Fix`, `p2Fix`), fascias et nerfs générés (`p2Gen`, `p3Gen`), tendons ; et le dessin des textures de fibres (`fibres`, demandé par `fibDraw`). Le même fichier tourne dans les workers et, s'ils ne démarrent pas, dans la page. Une tâche (`jobs`) ne voit que les tableaux qu'on lui donne.
- `data/calculs/<qualité>/<couche>.bin` : Corrections, poids des tendons et fascias générés, calculés d'avance par `outils/precalcul.mjs` et décodés en C (`patch` de `moteur.c`) pendant l'assemblage. Fichiers produits, jamais modifiés à la main. S'il en manque un, l'atlas fait les calculs lui-même.
- `ouvriers.js` : Le groupe de workers : un par cœur moins un, créés à la demande, arrêtés après 15 s sans travail. `run(tâche, données, {transfer, shared, rank, on})`. `?fils=N` dans l'URL fixe leur nombre (0 : tout dans la page).
- `draco/` : Décodeur Draco (JS), pour la qualité Détaillée et `outils/modeles.mjs`.
- `models/`, `lite/` : Modèles glTF+Draco encodés en base64 dans du JSON, un fichier par couche ou morceau. `models/` = qualité Détaillée, `lite/` = Fluide. **Ne jamais les modifier.**
- `data/modeles/<nom>.bin` : Ce que lit la qualité Fluide à la place de `lite/` (et de `models/` pour les couches sans version légère) : la même géométrie au bit près, dans un format décodé en C dans les workers (`mesh` de `moteur.c`, `readModel` de `calculs.js`). Fichiers produits par `node outils/modeles.mjs`. `?draco` dans l'URL relit les glTF, pour comparer (`DRACO=1 node outils/geometrie.mjs`).
- **Sommets de la carte graphique** : `chunk.pos` (Float32, mètres) sert à tous les calculs et n'est jamais envoyé à la carte ; elle lit deux attributs compacts, `place` (Uint16 x 4) et `vx` (Uint32 x 2 ou 3), 16 octets par sommet, 20 pour os, muscles et viscères (tissu, creux et place le long de l'organe : `organField`). Écrits par `packVertices` (`calculs.js`, format en tête), ouverts dans les shaders par `withPlace` (`app.js`) : tout matériau qui dessine un chunk doit y passer, en dernier. L'octet haut du second entier de `vx` donne le brillant des structures du matériau `plain` (`glossOf` : 254 nerfs, 127 artères et veines, 0 le reste), écrit par `chunkFinish`. Une valeur changée après l'assemblage passe par `chunkWrite(chunk, v0, v1, {pos, normal, color, fib, apw…})` (`p1Done` le fait pour `pos`). Couleur d'une structure : `tintOf(st)` ; tous les nerfs périphériques et crâniens, racines et ganglions compris (`isNerve`), ont la même (`NERVE_TINT`, choix de Maxime, décembre 2026). `chunk.full` garde `normal`, `color`, `fib`, `apw`, `bo`, `ba` seulement si la couche reste à corriger dans la page, ou avec `?tableaux` / `?calcul` (outils). `geometrie.mjs` vérifie que `place` et `vx` suivent.
