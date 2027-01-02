---
name: snc-bassin-feminin
description: Travailler sur le mode Cerveau (lobes, étude du SNC, coupes du cerveau, structures reconstruites de outils/snc) ou sur le bassin féminin (outils/femme, data/femme*.json, data/bassin.json).
---
# Système nerveux central et bassin féminin

Les générateurs Python de ces deux chantiers sont hors de `tout.mjs`.

Code dans `src/modes/` : `cerveau.js` (mode, lobes), `etude-snc.js` (étude, rapports), `coupes-cerveau.js`, `bassin.js`.

## Mode Cerveau

- Neuroanatomie : `toggleBrain`, `leaveBrain`, `brainKeep` (filtre de `isShown`). Lobes (mode cerveau, ou dès que le système nerveux est affiché avec le reste : `lobeReady` ; « Ouvrir le crâne » : `skullList`) : `lobeSet(lobes, côtés, en place)`, `lobeList`, `LOBE_OF` (sillons entre deux lobes).
- Étude du SNC (dans le mode cerveau) : `studyOpen(thème)`, `studyShow(ensemble)`, `studyNear(i)` (structure et voisines), `neuroSheet` (rapports dans la fiche) ; textes et thèmes dans `data/neuro.json` (liens `[nom anglais|texte]`), voisines dans `data/neuro-voisins.json` (généré par `outils/snc/voisins.py`). Coupes : `cutOpen(axe, position)`, `cutDraw` (section remplie, refaite par `updateChunks`), `cutPick`, `cutClose`. Coupes frontales commentées (genou, Monro, postérieure) : `studyCut`, `cutSummary` ; lignes visible ou non dans `bilan` de `data/neuro.json`, contrôlées contre le modèle par `node outils/coupes-qcm.mjs`.
- Structures reconstruites (`atlasIndex.snc.structs <= i.i < atlasIndex.snc.end` ; les structures d'`ajouts.json` viennent après) : `data/snc.json`, `data/snc-vaisseaux.json` et la fin de `data/index.json`, écrits par `outils/snc/generer.py` (méthode : `outils/snc/LISEZMOI.md`). `snc.replaced` : formes du modèle redessinées, dont `ingestModel` ignore l'ancien maillage ; `snc.sources` : origine de la forme, affichée dans la fiche ; `snc.veils` (`st.veil`) : dure-mère et arachnoïde du crâne, citernes, dessinées seulement quand elles sont choisies (`isShown`, `setHighlight`), jamais demandées en quiz ; relancer ensuite `voisins.py`, puis `node outils/tout.mjs` (la qualité Fluide lit `data/modeles/snc*.bin`).

## Bassin féminin

- Bassin féminin (`data/femme.json`, `data/bassin.json`, `data/femme-etude.json`, `data/fiches/femme.json`) : une couche à part, `female`, ajoutée en dernier à l'index par `femaleMerge`, absente de la liste des couches et chargée seulement dans son mode (`toggleFemale`, calqué sur `toggleBrain` ; `soloState`, `soloShow` partagés). Les noms d'indice ≥ `female.names` sont les siens (`isFemale`) : jamais dans les quiz, les examens, la révision ni la correction des réponses du reste. Choisir une de ses structures ouvre le mode, en choisir une autre le quitte. `femaleMenu` : thèmes, coupes, quiz ; `femaleSheet` : origine de la forme (`sources` : `hra`, `atlas`, `schema`). Formes écrites par `outils/femme/generer.py` (`outils/femme/LISEZMOI.md`), fiches et thèmes à la main. Test : `node outils/femme-test.mjs`.
