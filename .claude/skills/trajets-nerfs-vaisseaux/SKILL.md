---
name: trajets-nerfs-vaisseaux
description: Corriger le trajet, le calibre, un raccord ou une bifurcation d'un nerf, d'une artère ou d'une veine (outils/nerfs, outils/vaisseaux, outils/tubes, data/nerfs.json, tubes.json, vaisseaux-*.json). Donne l'ordre des étapes, que tout.mjs ne fait pas.
---
# Trajets des nerfs et des vaisseaux

`tout.mjs` ne lance aucune de ces étapes ; il vient à la fin, pour `data/calculs` et `data/versions.json`.

- Lire d'abord `outils/nerfs/LISEZMOI.md` (types de règles, repères), puis `outils/vaisseaux/LISEZMOI.md` ou `outils/tubes/LISEZMOI.md`. Sur une machine sans carte graphique : `CLOUD.md` d'`outils/nerfs` ou d'`outils/vaisseaux`.
- **Trajet d'une artère ou d'une veine** : sa fiche dans `outils/vaisseaux/regles/` d'abord, puis `refaire.py`, `mesurer.py`, l'image, et `--assembler` (`outils/vaisseaux/LISEZMOI.md`). `deplacements/` n'est pas dans git : recalculer les huit régions avant d'assembler, dans l'ordre du LISEZMOI. Les nerfs d'abord : ils sont des obstacles pour les vaisseaux. Après `--assembler`, relancer `outils/vaisseaux/aligner.py` (arc sous-clavière, axillaire, brachiale), `outils/vaisseaux/calibrer.py` (carotides, calibre des collatérales), `outils/tubes/plexus.py` (faisceaux et « M » du plexus brachial, posés sur cette artère), puis `outils/tubes/affiner.py` (calibres et raccords des nerfs, une seule fois). Puis, sur un nouveau relevé, `outils/vaisseaux/retracer.py` (artères redessinées une par une) et, sur un autre relevé, `outils/tubes/reprises.py` (nerfs, posés contre ces artères). En tout dernier, les passages repris à la main, sans effet s'ils sont déjà en place : `outils/tubes/passages.py`, `outils/vaisseaux/limite.py`, puis `outils/vaisseaux/passages.py` sur un nouveau relevé. Après tout cela, sur un dernier relevé, `outils/vaisseaux/jonctions.py` (bifurcations sans marche ; une seule fois par relevé).
- **Trajet d'un nerf** : sa fiche dans `outils/nerfs/regles/` d'abord, puis l'audit et la correction (`outils/nerfs/LISEZMOI.md`). Un nerf de `P3_NERFS` (`calculs.js`) est un tube déjà tracé à sa place : après `generer.py`, `retouches.py` ou `plexus.py`, finir par `outils/tubes/affiner.py` (jamais deux fois sur le même résultat). Pas de clé pour lui dans `trajets.json`, `hors-os.json` ni `nerfs.json`, elle le froisserait, et `"fige"` dans sa fiche.
- Une structure ajoutée ou dont la forme change (vaisseau, nerf, viscère, ligament) : refaire `data/envers.json` (deux relevés de `geometrie.mjs`, puis `node outils/envers.mjs`, en tête de l'outil), sinon elle peut montrer un trou pendant le mouvement.

Fin : `node outils/tout.mjs`, regarder les images de chaque nerf ou vaisseau corrigé, puis commiter les données avec leurs fiches.
