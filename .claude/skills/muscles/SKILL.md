---
name: muscles
description: Corriger la forme ou la position d'un muscle (fiches de outils/muscles/regles, audit, corriger.py, data/muscles.json).
---
# Corriger un muscle

Lire `outils/muscles/LISEZMOI.md` : règles anatomiques par région (`regles/*.json`), audit des deux côtés, correcteur, images. État : `outils/muscles/rapport.md`.

- **`data/muscles.json`** : `{id: {h, n}}`, déformation des muscles, appliquée par `p8All` (`muscleMove` de `calculs.js`) après les autres corrections ; une clé sans `.l`/`.r` vaut des deux côtés. Écrit par `outils/muscles/corriger.py`, jamais à la main. `?avant-muscles` charge sans lui. L'atlas publié ne le lit pas : il lit `data/calculs`, à refaire par `node outils/tout.mjs`.
- **Identifiants trompeurs, noms justes** : la pièce `Rotatores` est le multifide, les pièces `Multifidus …` sont les rotateurs, `Spinalis capitis muscle` est le semi-épineux de la tête, `Superior fibular retinaculum` est le rétinaculum inférieur des extenseurs, les chefs du pouce sont croisés. Seul `names[n]` fait foi.
- **Trapèze** : les identifiants `Ascending part of trapezius muscle` et `Descending part of trapezius muscle` sont croisés dans le modèle ; le nom affiché (`names[n]`) et facts.json, lu par ce nom, sont justes.

Fin : `node outils/tout.mjs` (refait `data/calculs`), puis commiter.
