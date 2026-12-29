# jambe-pied : état au 28 décembre 2026 (43 vaisseaux, 43 fiches)

Coordonnées en mm (x, y, z), x > 0 des deux côtés. Les deux côtés sont calculés, mesurés et regardés en image (genou av/ar/g/d, jambe entière,
plante, dos du pied). « Regardé » veut dire : image du résultat corrigé.

## Scores (mêmes fiches, celles d'aujourd'hui, avant et après)
| côté | avant (`--sans`) | après | conformes |
|---|---|---|---|
| gauche | 705/1134 | 1092/1137 | 0/43 -> 20/43 |
| droite | 715/1136 | 1082/1139 | 0/43 -> 19/43 |

Restent sans explication 42 écarts à gauche, 54 à droite. Bouts libres : 11 vaisseaux avant, aucun après.

## Corrigé dans cette session
- Côté droit calculé pour la première fois. Il suit les mêmes fiches, avec des tracés de départ propres (`depart_r`) là où les nerfs diffèrent.
- Veines tibiales antérieures : plus de zigzag. Artère poplitée : le coude en (82, 506, -30) a disparu avec le nouveau départ de la supéro-latérale.
- Articulaires supéro-latérale, inféro-latérale, inféro-médiale et supéro-médiale : tracé posé à la main puis relâché contre os, muscles et nerfs.
- Cercle de la rotule fermé (il restait ouvert de 4 mm) ; veines géniculaires raccordées entre elles.
- Arcades plantaires, artère et veine : sorties des métatarsiens. Les métatarsiennes plantaires, qui dépassaient l'arcade, y naissent maintenant.
- Digitales plantaires et dorsales du 2e et du 3e orteil : elles changeaient de bord ou se croisaient ; chacune suit son bord.
- Veines métatarsiennes dorsales : sans vagues ; les cinq intercapitulaires hautes sont rattachées à elles.

## Restent, et pourquoi
- Artère inféro-médiale : 2 points (3 à droite) à 1,5 mm dans gracile et semi-membraneux. Ces tendons touchent le tibia. Un trajet relâché coupe
  encore de 1,3 à 1,7 mm ; plus bas, il entre dans le gastrocnémien. En `limites`.
- Artère supéro-médiale : un repère manqué de 3,2 mm à gauche, trois de 3,2 à 4,6 à droite, où elle ondule un peu au-dessus du condyle ; à droite 72 %
  sous le fascia au lieu de 85. Raccords à l'anastomose à 2 mm des axes : bouts épais sur un vaisseau fin, non visible à l'échelle regardée.
- Veines géniculaires : 12 et 16 points dans des muscles (court biceps 3,3 mm), 4 et 9 repères manqués de 3 à 5 mm, 77 et 66 % sous le fascia. C'est le
  vaisseau le moins bon de la région : l'artère du même nom occupe la place, et le vaste latéral à droite.
- Veine poplitée : un repère à 4,4 mm, des deux côtés. Petite saphène et rameaux calcanéens fibulaires : frôlent le nerf sural (1,2 mm au plus).
- Plantaire latérale : 4 points à 1,5 mm dans le carré plantaire, muscles jointifs. Abducteur de l'hallux et veines plantaires médiales : de même.
- Arcades plantaires : la règle `pli` compte encore 53° ; c'est la courbure de l'arcade, régulière en image.
- Raccord poplitée / tronc tibio-fibulaire : 0,9 mm à gauche, 1,8 à droite ; tronc / fibulaire 1,0.
- Croisements de 2 à 4 points : intercapitulaires et métatarsiennes plantaires vers (105, 26, 10) ; supéro-latérale et veine poplitée (83, 506, -31).
- Os : un point à 0,2 mm au plus (fémur, cunéiforme latéral, phalange du 3e orteil).
- `origine` des veines géniculaires et, à droite, du cercle de la rotule : en `limites`. Le bout est bien posé ; fondu dans sa propre ligne, l'audit ne
  le compte plus comme un bout et mesure le suivant.

## Autres régions
- Refaire `bassin-cuisse` déplace la fémorale et change 1 ou 2 règles ici (raccords de la supéro-médiale) : calculer `bassin-cuisse`, puis `jambe-pied`.
- Aucun croisement avec un vaisseau d'une autre région.

## À savoir pour la suite
- `depart` : garder les deux extrémités du tube **d'origine** (celles du modèle). Sinon les vaisseaux qui y sont attachés se détachent : essai sur les
  veines d'orteil, 6 intercapitulaires dans le vide et une veine tirée de 30 mm.
- Une veine métatarsienne redressée demande de reposer ses intercapitulaires (`origine` avec `pres`).
- Calibre donné à un vaisseau en morceaux séparés : tous prennent le calibre du milieu. Laisser celui du modèle.
- Digitales dorsales : il manque dans le modèle le bord médial du 5e orteil ; le demander étire les métatarsiennes de 42 mm.

## Défauts d'outil
- `passe` tire le nœud le plus proche, sans choisir la branche. Cas : le repère de l'anneau rotulien en (96.5, 417.5, 8.5) était tenu par un bout libre
  à 4 mm de l'autre ; il a fallu l'écrire en `origine` avec `par`.
- `audit.py`, règle `origine` avec `par` : un bout soudé à sa propre ligne n'est plus dans `L.bouts` ; faux écart de 20 à 48 mm.
- Une boucle dans un même vaisseau n'est soudée qu'en arbre.

## Noms douteux
- « Middle genicular artery » : ses rameaux entrent dans les deux chefs du gastrocnémien ; ce sont des artères surales. Nom gardé.
- « Superior medial genicular artery » contient l'artère descendante du genou, née de la fémorale en (63, 562, -10), dans le vaste médial.

## Reprise à la réunion des régions (29 décembre 2026)
Veines géniculaires : cinq points trop serrés, le long de l'artère supéro-médiale, faisaient un tortillon ; ôtés, la courbe est lisse. Regardée à gauche. Les autres défauts de cette veine restent.
