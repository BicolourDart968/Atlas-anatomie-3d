# Nerfs refaits en tubes

`data/tubes.json` remplace, en tout dernier, le maillage de 242 nerfs périphériques par des tubes lisses. Les corrections de trajet (`trajets`, `hors-os`, `nerfs`) déplaçaient les points des vieux maillages : le trajet était juste, la surface restait froissée, avec des raccords ouverts et des bouts coupés. Les tubes suivent la ligne centrale de ces trajets corrigés ; ils ne changent pas l'anatomie voulue par les règles de `outils/nerfs`.

## Refaire les données

1. Géométrie corrigée **sans** les tubes : `node outils/hors-os/extraire.mjs <dossier> "?avant-tubes" detaille`.
2. `python outils/tubes/generer.py <dossier>` écrit `data/tubes.json` (environ 20 s).
3. `node outils/precalcul.mjs` refait `data/calculs` et `data/versions.json`.

## Ce que fait generer.py

- ligne centrale de chaque nerf, coupée en chaînes (tronc, branches) ; les V des nerfs des doigts sont séparés à la pointe ;
- lissage : pas de virage plus serré qu'un nerf ne peut le faire (11 mm, 5 mm pour les nerfs crâniens), sans s'éloigner de plus de quelques millimètres ;
- raccords bout à bout ou sur le côté d'un autre nerf, seulement entre nerfs parents ; un tronc qui se divise se réduit au calibre de ses branches ;
- écartement des os et des vaisseaux où l'ancien nerf n'entrait pas ;
- un bout libre s'affine ; les miettes isolées de moins de 8 mm sont ôtées.

Ne sont pas refaits : ganglions, racines et noyaux, et les nerfs de `data/ajouts.json`, déjà des tubes.

## Contrôler

- `python outils/tubes/coudes.py` : coudes de plus de 42° et gros bouts sans suite.
- `node outils/tubes/clics.mjs` : chaque nerf répond au clic.
- `node outils/tubes/voir.mjs <nom> "x,y,z" <champ mm> <az:el> [couches]` : image avec les couches entières, **rien de masqué**. Une capture qui isole une structure ne montre ni les doublons ni les raccords.
- `node outils/hors-os/extraire.mjs <dossier> "?calcul" detaille` puis `python outils/nerfs/audit.py <dossier> --deja` : règles de trajet. Les tubes ayant moins d’anneaux que les anciens maillages, l’audit y prend moins de points : un pourcentage qui baisse un peu se vérifie à l’écart en mm.
