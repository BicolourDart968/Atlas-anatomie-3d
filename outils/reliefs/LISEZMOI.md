# Reliefs osseux

Sculpte les reliefs de `data/reliefs.json` (crêtes, lignes, tubercules, fosses…) dans les maillages du
squelette et régénère `models/skeletal.json` et `lite/skeletal.json`.

Prérequis : Python 3 avec numpy et scipy, Node (décodage Draco avec `draco/draco_decoder.js`), Blender 2.91
installé (seulement pour son compresseur Draco, `extern_draco.dll`, chargé directement ; chemin dans `glb.py`).

## Fichiers

- `origine/` : couches du squelette d'origine (avant toute cuisson). La cuisson repart toujours d'elles.
  Pour passer à un maillage plus dense de la même source (mêmes `extras.zid`, même repère), remplacer ces
  deux fichiers et lancer `cuire.py --tout` : les reliefs sont décrits dans le repère monde, ils retombent au
  même endroit (les points de contrôle peuvent aussi être recalculés avec `placer.py`).
- `data/reliefs-geo/<os>.json` : géométrie des reliefs d'un os (clé de `data/reliefs.json`), repère monde
  du modèle, côté gauche (x > 0), mètres. Le côté droit est le miroir en x du gauche.
  `data/reliefs-geo/index.json` : liste des os, régénérée par `cuire.py`, lue par l'application.
- `placeurs/<os>.py` : placement d'un os, une fonction `placer(js, b)` qui renvoie `{clé: primitive}`.
  `placer.py --os <os>` la charge et écrit `data/reliefs-geo/<os>.json`.
- `cuire.py` : subdivision locale, déplacement, normales, creux par sommet, export Draco.
- `normales.py` : ajoute la normale de surface des points de relief aux fichiers existants (placer.py le fait
  déjà pour ceux qu'il écrit) ; `python outils/reliefs/normales.py` pour tous les os.
- `osmod.py`, `geo.py`, `glb.py`, `decoder.cjs` : outillage commun ; `test_reliefs.py` : contrôle rapide
  de la répartition des reliefs entre maillages.

## Travail en parallèle (un agent par région)

Chaque agent ne touche que les fichiers de ses os :

- `outils/reliefs/placeurs/<os>.py`
- `data/reliefs-geo/<os>.json`

Il lance `cuire.py` pour tester en local, mais ne commite jamais `models/*.json`, `lite/*.json`,
`data/index.json` ni `data/reliefs-geo/index.json`. À la fusion, une seule personne lance
`python outils/reliefs/cuire.py --tout` (cache vidé, tout le squelette recuit depuis `origine/`) et commite
ces quatre fichiers. Si un outil commun (`osmod.py`, `cuire.py`…) doit changer, le demander plutôt que de
le modifier dans sa branche.

## Format de `data/reliefs-geo/<os>.json`

```
noeud        nœud de référence (côté gauche ou médian), ex. "Femur.l"
maillages    nœuds de l'os et ceux des reliefs qui débordent sur d'autres os, ex. ["Femur.l", "Femur.r"]
maillages_os nœuds de l'os seul, quand ils diffèrent de maillages (reliefs sans maillages propres)
reliefs.<clé>  un relief (clé de data/reliefs.json) :
  maillages  repris de data/reliefs.json quand le relief les déclare (fosse temporale : temporal, pariétal,
             frontal, sphénoïde) ; il ne s'applique alors qu'à eux
  forme      "courbe" (points : polyligne de contrôle, lissée en Catmull-Rom) ou
             "zone" (spheres : [[x, y, z, rayon], ...], union de sphères)
  elements   à la place de forme/points/spheres : liste de primitives pour un même relief présent sur
             plusieurs maillages (ex. processus épineux de T1 à T12) ; chacune hérite des champs du relief
  symetrique true : relief d'un os médian tracé côté gauche seulement (x > 0), appliqué aussi en miroir
             (ligne mylo-hyoïdienne, ligne oblique de la mandibule) ; cuisson et sélection
  normales   parallèle à points ou spheres : normale de la surface en chaque point (écrite par placer.py,
             ou par normales.py) ; test de face au clic : une zone de la face interne d'une lame mince
             (fosse iliaque, fosse subscapulaire) ne répond pas sur la face externe
  largeur    courbe : largeur totale du profil (m) ; crête en saillie (profil cos) : largeur à mi-hauteur,
             le pied s'étale sur le double (dos d'âne mousse)
  hauteur    + saillie, - creux (m) ; 0 = zone de sélection seulement (surfaces articulaires, trochanters…) ;
             un creux n'est jamais plus profond que le quart de sa largeur (diamètre de la plus petite sphère)
  rugosite   0..1 : grain plus fort dans le matériau des os (normale ; pas de bruit géométrique)
  profil     "cos" (défaut) ou "gauss"
  cartilage  true : s'applique au cartilage (fovéa) ; sinon jamais sur le cartilage articulaire
  fige       true : placer.py ne le recalcule plus (retouche à la main)
  nom, parent  nom affiché et relief dont il fait partie (sélection « ligne âpre — lèvre médiale »)
```

Les profils par défaut selon le type viennent de `PROFILS` dans `placer.py`. Ordres de grandeur : lignes
4 mm × 0,6-0,8 mm, crêtes 8-16 mm × 1,2-2 mm, fosses -1 à -1,5 mm. Un maillage cité par deux os (vertèbre
type et vertèbres thoraciques, carpe et scaphoïde) reçoit les reliefs des deux.

Côtés : un os pair se décrit côté gauche seulement (x > 0) ; son maillage droit est cuit en miroir. Un os
médian (mandibule, frontal, vomer, vertèbre) se décrit tel qu'il est : un relief médian (crête, protubérance)
directement, un relief pair avec `"symetrique": true` (tracé à gauche, miroir automatique). Un relief d'un os
pair qui déborde sur un os médian (fosse temporale sur le frontal et le sphénoïde) y est aussi appliqué en
miroir sans rien ajouter. La sélection suit les mêmes règles.

Jonctions : les primitives d'os d'un maillage (os du coxal, bandes ZP_Suture de la face et du crâne) sont
cuites ensemble, sommets confondus soudés (à 0,1 mm près, écart de quantification) : un relief traverse une
jonction sans fente ni chute. Seul le contact avec le cartilage articulaire bloque le relief (sur 4 mm).

Une zone (sphères) ne déplace que la face de l'os tournée comme la surface en son centre : la fosse iliaque ne
creuse pas la face glutéale à travers l'aile.

## Aides de placement (`osmod.Os`)

`Os(js, b, "<nœud gauche ou médian>")` charge l'os dans le repère monde : `P` (sommets), `I` (triangles),
`cartilage()` (masque des sommets de cartilage articulaire).

- Tous les os : `tir(origine, direction)` (premier point touché par un rayon : depuis l'extérieur, c'est la
  face visible), `projeter(points)` (point de surface le plus proche), `extreme(masque, direction)` (sommet
  le plus avancé), `coupe_plan(origine, normale)` (coupe par un plan quelconque), `axes(masque)` (centre et
  axes principaux, pour un os sans diaphyse : vertèbre, os du carpe), `drape(points, dehors)` (polyligne
  reposée sur la surface ; avec `dehors`, tirée depuis l'extérieur pour rester sur la bonne face d'un os
  mince), `suivre(points, rayon, signe)` (glisse une courbe sur la crête, ou le creux si `signe=-1`, déjà
  visible dans le maillage).
- Os longs : `axe_diaphyse()` donne `t` (0 en bas, 1 en haut) et les directions `post`, `med` ;
  `au_angle(t, angle)` (point de surface d'une coupe, 0° postérieur, +90° médial), `rayon_angle(t)`.
- Primitives : `courbe(points, **profil)`, `zone([(centre, rayon), ...], **profil)`.

Repère du modèle : y vers le haut, z vers l'avant, x vers la gauche du sujet.

## Exemple : os plat (pariétal)

`outils/reliefs/placeurs/parietal.py` :

```python
"""Pariétal : ligne temporale supérieure, angle sphénoïdal."""
import numpy as np

import geo
from osmod import Os, courbe, zone


def placer(js, b):
    o = Os(js, b, 'Parietal bone.l')
    P = o.P
    (y0, z0), (y1, z1) = P[:, 1:].min(0), P[:, 1:].max(0)
    x_dehors = P[:, 0].max() + .05
    # ligne : arc sur la face latérale, chaque point tiré depuis le dehors (+x) pour rester sur la face externe
    f = np.linspace(.1, .9, 7)
    h = y0 + (y1 - y0) * (.35 + .12 * np.sin(np.pi * f))
    pts = [o.tir([x_dehors, hi, z1 - fi * (z1 - z0)], [-1, 0, 0]) for fi, hi in zip(f, h)]
    out = {'ligne_temporale_superieure': courbe(pts)}           # profil « ligne » par défaut
    # zone : sphère autour du sommet antéro-inférieur (sélection seulement)
    coin = o.extreme(~o.cartilage(), geo.unit(np.array([0, -1, 1.])))
    out['angle_sphenoidal'] = zone([(coin, .012)], hauteur=0)
    return out
```

```
python outils/reliefs/placer.py --os parietal     # écrit data/reliefs-geo/parietal.json
python outils/reliefs/cuire.py --os parietal      # test local (models/, lite/ : ne pas commiter)
```

## Ajouter ou corriger un os

1. Écrire `placeurs/<os>.py` (modèles : `placeurs/femur.py`, l'exemple ci-dessus), ou écrire les points à
   la main dans `data/reliefs-geo/<os>.json` avec `"fige": true`.
2. `python outils/reliefs/placer.py --os <os>`
3. Contrôle sans navigateur possible : tracer les courbes sur le maillage (`geo.catmull_rom`, matplotlib).
4. `python outils/reliefs/cuire.py --os <os>` : recuit le squelette (seuls les maillages modifiés sont
   recalculés, les autres viennent de `cache/`), écrit models/ et lite/, relit le résultat avec le décodeur
   de l'application.
5. Recharger l'application sans cache (`#detaille` ou `#fluide`) et vérifier au clic que les noms tombent juste.

Un passage complet (cache vide, `--tout`) prend environ deux minutes.

## Lissage des os grossiers

Avant les reliefs, `cuire.py` lisse la primitive d'os (et les bandes de suture, soudées) des maillages dont
l'angle médian entre faces voisines dépasse `LISSAGE_SEUIL` (8°) : bissection des arêtes dont les normales
des bouts s'écartent de plus de `LISSAGE[qualite]['angle']` et plus longues que `arete_min`, milieux posés
comme des triangles PN (surface interpolée, les sommets d'origine ne bougent pas, l'os ne rétrécit pas),
`tours` passes (1 : un demi-niveau de Loop ; lite n'en fait jamais plus d'une). Écart à la forme d'origine
borné à `ECART_MAX` (0,5 mm, calage des insertions). Les sommets confondus avec le cartilage ou les dents
sont tenus (leurs arêtes ne sont pas coupées). L'ethmoïde, le sphénoïde et les palatins, peu visibles, ne
sont pas lissés (`LISSAGE_EXCLUS`). Le cartilage articulaire est lissé à part, plus finement
(`LISSAGE_CARTILAGE`), son contact avec l'os tenu. `cuire.py --lissage` donne le
détail par maillage (angle, triangles avant/après).
