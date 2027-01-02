---
paths:
  - "outils/*.mjs"
  - "outils/*.cjs"
---
# Outils et tests

- Un outil Playwright lance Chromium par `launch()` d'`outils/navigateur.mjs` : d3d11 sous Windows, metal sous macOS, SwiftShader ailleurs (`ATLAS_LOGICIEL=1` le force). `smoke.mjs` est toujours en SwiftShader.
- `tout.mjs` connaît l'ordre des générateurs : un nouveau fichier produit s'y ajoute, avec un contrôle sans navigateur pour `--check`.
- `outils/package.json` ne sert qu'aux outils. Les captures vont dans `outils/captures/`, ignoré par git.
- Un outil qui lit `data/index.json` appelle `mergeIndex` (voir `themes.cjs`) : les structures ajoutées n'y sont pas.
- Les durées écrites en tête des tests valent avec une carte graphique ; en SwiftShader, c'est plus long.

## smoke.mjs

```
node outils/smoke.mjs apres --court        # passe téléphone avec un seul mouvement : celle à lancer en local
node outils/smoke.mjs apres --tel          # passe téléphone ; --bureau : seulement le bureau
node outils/smoke.mjs apres --detaille     # ajoute une passe bureau en qualité Détaillée
node outils/smoke.mjs --compare avant apres
```

- Passes `--tel` et `--bureau` lancées en parallèle : plus vite que l'une après l'autre.
- Sans `--tel` ni `--bureau`, c'est la suite complète (environ 10 minutes) : pas en local. Ne pas écrire un autre test de non-régression.
- Il ouvre l'atlas en 390×844 (téléphone, Fluide) et 1440×900, sélectionne l'humérus, cherche « biceps », « œil » et « compartiment antérieur du bras », ouvre, isole et réaffiche un groupe, lance les quatre quiz (dont Mouvements), un examen (et sa correction), le mode Cerveau, chaque mouvement à 0, 50 et 100 % et une fiche de muscle, mesure le temps d'image en rotation et en mode Mouvement (`temps-image.json`) et échoue s'il y a une erreur console.
- `Math.random` est rejoué depuis une graine : les quiz sont identiques d'une passe à l'autre ; les épingles d'examen peuvent changer (three.js consomme aussi `Math.random` pendant le chargement).
- En SwiftShader, les temps d'image ne valent que pour comparer deux passes sur la même machine. `smoke.mjs` et `ajouts-test.mjs` ne prouvent rien sur la fluidité d'un téléphone.
- Il ne lance ni les coupes à dessiner, ni les QCM, ni les cas cliniques, ni « À revoir », ni « Ma maîtrise », et bloque le service worker.
