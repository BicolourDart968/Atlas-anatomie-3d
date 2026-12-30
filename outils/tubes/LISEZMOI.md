# Nerfs refaits en tubes

`data/tubes.json` remplace, en tout dernier, le maillage de 282 nerfs périphériques (dont ceux de `data/ajouts.json` et les ganglions sympathiques) par des tubes lisses. Les corrections de trajet (`trajets`, `hors-os`, `nerfs`) déplaçaient les points des vieux maillages : le trajet était juste, la surface restait froissée, avec des raccords ouverts et des bouts coupés. Les tubes suivent la ligne centrale de ces trajets corrigés ; ils ne changent pas l'anatomie voulue par les règles de `outils/nerfs`.

## Refaire les données

1. Géométrie corrigée **sans** les tubes : `node outils/hors-os/extraire.mjs <dossier> "?avant-tubes" detaille`.
2. `python outils/tubes/generer.py <dossier>` écrit `data/tubes.json` (environ une minute, trois processus).
3. `node outils/precalcul.mjs` refait `data/calculs` et `data/versions.json`.

## Ce que fait generer.py

- ligne centrale de chaque nerf, coupée en chaînes (tronc, branches) ; les V des nerfs des doigts sont séparés à la pointe ;
- lissage : pas de virage plus serré qu'un nerf ne peut le faire (11 mm, 5 mm pour les nerfs crâniens), sans s'éloigner de plus de quelques millimètres ;
- raccords bout à bout ou sur le côté d'un autre nerf, seulement entre nerfs parents ; un tronc qui se divise se réduit au calibre de ses branches ;
- `dessous` : le plexus brachial passe sous le trapèze et le platysma ; les nerfs cutanés du cou percent le platysma une seule fois ;
- `prolonger`, `plaquer` : les nerfs couchés sur un muscle ou un os (liste `COUCHES` : thoracique long, subscapulaires, thoraco-dorsal, suprascapulaire, radial…) le touchent, ni dedans ni au-dessus ; le thoracique long descend jusqu'au bas du dentelé ;
- `separer` : deux nerfs différents ne passent pas l'un dans l'autre ;
- `repousser` : écartement des os, des vaisseaux et des muscles où l'ancien nerf n'entrait pas ;
- `ganglions` : renflements fusiformes enfilés sur la chaîne sympathique, à la place de ceux du modèle ;
- un bout libre s'affine ; les miettes isolées de moins de 8 mm sont ôtées.

Ne sont pas refaits : ganglions autres que sympathiques, racines et noyaux.

## Retouches à la main

`retouches.py` repasse sur `data/tubes.json` là où la ligne centrale du modèle est fausse ; `generer.py` l'appelle à la fin, et on peut le lancer seul : `python outils/tubes/retouches.py <dossier>` (géométrie de `extraire.mjs`), puis `node outils/precalcul.mjs`. Les points sont écrits pour le côté gauche, le droit est leur miroir.

- `jambe` : bifurcation du sciatique ; le sural médial naît du tibial, la branche communicante du fibulaire commun, et les deux forment le nerf sural au milieu du mollet (`UNION`). La branche communicante est posée sur le chef latéral du gastrocnémien ;
- `cuisse` : le rameau cutané médial naît sur l'axe du nerf fémoral. Son identifiant dans le modèle (« Medial crural cutaneous branches of saphenous nerve ») est faux, son nom affiché est juste ;
- `racines` : les racines des nerfs spinaux descendent de leur segment de moelle à leur trou, en trois radicelles (`outils/snc/moelle_axe.py`) ;
- `bulbe` : nerfs IX, X et XI derrière l'olive, XII entre elle et la pyramide (`bulbe.json`) ; ces deux-là se refont seuls avec `--moelle` ;
- `plexus` : les faisceaux finissent où leurs branches se séparent, sans bout qui dépasse. Leurs tubes d'`outils/ajouts/membres.json` ne servent plus que de secours ;
- `RAYONS` et `PROFILS` : calibre médian, ou calibre selon la hauteur, pour que l'épaisseur suive la hiérarchie (faisceau, nerf, branche cutanée). Les proportions du plexus et du bras viennent de coupes réelles (Visible Human, un seul corps, ± 0,5 mm).

## Contrôler

- `python outils/tubes/coudes.py` : coudes de plus de 42° et gros bouts sans suite.
- `node outils/tubes/clics.mjs` : chaque nerf répond au clic.
- `node outils/tubes/voir.mjs <nom> "x,y,z" <champ mm> <az:el> [couches]` : image avec les couches entières, **rien de masqué**. Regarder aussi **avec les muscles** (`skeletal,muscular,nervous`) : un nerf qui flotte ou qui perce un muscle ne se voit pas sans eux. `CACHE="motif"` et `NERF="nom"` masquent des plans ou sélectionnent un nerf. Une capture qui isole une structure ne montre ni les doublons ni les raccords.
- `node outils/hors-os/extraire.mjs <dossier> "?calcul" detaille` puis `python outils/nerfs/audit.py <dossier> --deja` : règles de trajet. Les tubes ayant moins d’anneaux que les anciens maillages, l’audit y prend moins de points : un pourcentage qui baisse un peu se vérifie à l’écart en mm.
