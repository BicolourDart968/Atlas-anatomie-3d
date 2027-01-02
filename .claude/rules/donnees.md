---
paths:
  - "data/*.json"
  - "data/fiches/*.json"
---
# Données

- Écrits à la main : `reperes.json`, `recherche.json`, `neuro.json`, `qcm.json`, `femme-etude.json`, `fiches/femme.json`, et dans `cours.json` les clés `alias` et `noms`. Les chapitres Synthèse de `cours.json` viennent d'`outils/themes.cjs`, ses clés `ues`, `matieres` et `regions` d'`outils/matieres.mjs`.
- Produits par un outil, jamais modifiés à la main : `mouvements.json` (sauf les 10 mouvements d'origine), `muscles.json`, `ajouts.json`, `topo.json`, `cas.json`, `stations.json`, `envers.json`, `nerfs.json`, `tubes.json`, `vaisseaux-<qualité>.json`, `snc*.json`, `neuro-voisins.json`, `femme.json`, `bassin.json`, `versions.json`.
- `index.json` : structures, noms, groupes, repères ; sa fin est écrite par `outils/snc/generer.py`.
- `attach.json` vient d'`outils/attaches.cjs`, `reliefs*.json` et `reliefs-geo/` d'`outils/reliefs/` ; `desc/<couche>.json` : descriptions d'origine.
- Déplacements, dans l'ordre : `trajets.json` puis `hors-os.json` (nerfs et vaisseaux), puis `nerfs.json` (nerfs seuls, écrit par `outils/nerfs/corriger.py`), puis `vaisseaux-<qualité>.json` (artères et veines : un déplacement par sommet, écrit par `outils/vaisseaux/refaire.py --assembler` ; lu seulement si `data/calculs` manque). Skill `trajets-nerfs-vaisseaux`.
- Après un changement : `node outils/tout.mjs`, puis commiter aussi les fichiers refaits.
- **Repères** (`landmarks`) : `{n, t, p:[x,y,z]}`, `t` = indice de la structure porteuse. Ce sont des positions d'étiquette, jusqu'à 7 cm de l'os : ne jamais les montrer telles quelles. `data/reperes.json` (écrit à la main) dit où montrer un repère : `relief` (le relief de `data/reliefs-geo` qui est la même chose) ou `point` (sa position est juste) ; sinon la structure est montrée en entier, sans point, et le texte le dit (`showLandmark`, `landmarkPlace`). Sa fiche s'affiche au-dessus de celle de l'os. Test : `node outils/reperes.mjs` (1 minute).
- **`data/attach.json`** : `{id: [ox,oy,oz,or, ix,iy,iz,ir]}` centre et rayon de l'origine et de la terminaison (328 muscles, valeurs `null` possibles).
- **`data/facts.json`** : `{muscles: {nomAnglais: {o, i, a, n}}, rel: {…}}` (origine, terminaison, actions, innervation ; en français). Les listes de liens (noms de structures, `nerves`, `arteries`, `branches`, `articulates`) restent en anglais : ce sont des clés.
- **`data/fiches/<desc>.json`** : `{nomAnglais: {s, r, f, v, c}}`, fiche en français (situation, rapports, fonction, vascularisation et innervation, clinique), un fichier par fichier de `data/desc`, `s` au minimum. Rédigées par IA, assemblées par `node outils/fiches.mjs <dossier des lots>`, qui reconstruit tout le dossier : ne pas le relancer avec des lots incomplets. Chargées à l'ouverture d'une fiche (`showFiche`).
- **`data/muscles.json`** : `{id: {h, n}}`, déformation des muscles, appliquée par `p8All` (`muscleMove` de `calculs.js`) après les autres corrections ; une clé sans `.l`/`.r` vaut des deux côtés. Écrit par `outils/muscles/corriger.py`, jamais à la main. `?avant-muscles` charge sans lui. L'atlas publié ne le lit pas : il lit `data/calculs`, à refaire par `node outils/tout.mjs`.
- **Identifiants trompeurs, noms justes** : la pièce `Rotatores` est le multifide, les pièces `Multifidus …` sont les rotateurs, `Spinalis capitis muscle` est le semi-épineux de la tête, `Superior fibular retinaculum` est le rétinaculum inférieur des extenseurs, les chefs du pouce sont croisés. Seul `names[n]` fait foi.
- **Trapèze** : les identifiants `Ascending part of trapezius muscle` et `Descending part of trapezius muscle` sont croisés dans le modèle ; le nom affiché (`names[n]`) et facts.json, lu par ce nom, sont justes.
- **`data/ajouts.json`** : `{groupes, ajouts[]}`, 59 structures absentes des modèles (nerfs, vaisseaux, muscles, ligaments), en millimètres. `addedMerge` les ajoute à la fin de l'index au démarrage, `addedBuild` fait leur géométrie quand leur couche se charge ; ensuite ce sont des structures comme les autres. Un ajout déclare aussi le groupe « Lymphatic trunks and ducts ». Ne jamais supposer que `data/index.json` contient toutes les structures : un outil qui lit l'index appelle `mergeIndex` (voir `themes.cjs`).
- Mouvements : skill `mouvements`. Cas, coupes, stations, QCM : skill `contenus-etude`.
