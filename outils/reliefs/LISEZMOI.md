# Reliefs osseux

Sculpte les reliefs de `data/reliefs.json` (crêtes, lignes, tubercules, fosses…) dans les maillages du
squelette et régénère `models/skeletal.json` et `lite/skeletal.json`.

Prérequis : Python 3 avec numpy et scipy, Node (décodage Draco avec `draco/draco_decoder.js`), Blender 2.91
installé (seulement pour son compresseur Draco, `extern_draco.dll`, chargé directement ; chemin dans `glb.py`).

## Fichiers

- `origine/` : couches du squelette d'origine (avant toute cuisson). La cuisson repart toujours d'elles.
  Pour passer à un maillage plus dense de la même source (mêmes `extras.zid`, même repère), remplacer ces
  deux fichiers et relancer `cuire.py` : les reliefs sont décrits dans le repère monde, ils retombent au même
  endroit (les points de contrôle peuvent aussi être recalculés avec `placer.py`).
- `data/reliefs-geo.json` : géométrie des reliefs, repère monde du modèle, côté gauche (x > 0), mètres.
  Le côté droit est le miroir en x du gauche (le fémur droit partage le maillage du gauche).
- `placer.py` : aides de placement, une fonction par os (`PLACEURS`), qui écrit `reliefs-geo.json`.
- `cuire.py` : subdivision locale, déplacement, normales, creux par sommet, export Draco.
- `osmod.py`, `geo.py`, `glb.py`, `decoder.cjs` : outillage commun.

## Format de `reliefs-geo.json`

```
os.<clé de l'os>.noeud       nœud de référence (côté gauche), ex. "Femur.l"
os.<clé>.maillages           nœuds concernés, ex. ["Femur.l", "Femur.r"]
os.<clé>.reliefs.<clé>       un relief (clé de data/reliefs.json) :
  forme      "courbe" (points : polyligne de contrôle, lissée en Catmull-Rom) ou
             "zone" (spheres : [[x, y, z, rayon], ...], union de sphères)
  largeur    courbe : largeur totale du profil (m)
  hauteur    + saillie, - creux (m) ; 0 = zone de sélection seulement (surfaces articulaires, trochanters…)
  rugosite   0..1 : bruit dans la zone (géométrie si hauteur ≠ 0) et grain plus fort dans le matériau
  profil     "cos" (défaut) ou "gauss"
  cartilage  true : s'applique au cartilage (fovéa) ; sinon jamais sur le cartilage articulaire
  fige       true : placer.py ne le recalcule plus (retouche à la main)
  nom, parent  nom affiché et relief dont il fait partie (sélection « ligne âpre — lèvre médiale »)
```

Ordres de grandeur : lignes 4 mm × 0,6-0,8 mm, crêtes 8-16 mm × 1,2-2 mm, fosses -1 à -1,5 mm.

## Ajouter ou corriger un os

1. Écrire `placer_<os>(js, b)` dans `placer.py` (modèle : `placer_femur`) et l'ajouter à `PLACEURS`, ou
   écrire les points à la main dans `reliefs-geo.json` avec `"fige": true`. Aides de `osmod.Os` :
   `axe_diaphyse()` (repère d'os long : `t` 0 en bas, 1 en haut ; angles 0° postérieur, +90° médial),
   `au_angle(t, angle)` (point de surface d'une coupe), `rayon_angle(t)` (contour d'une coupe),
   `tir(origine, direction)` (premier point touché), `extreme(masque, direction)`,
   `suivre(points, rayon)` (glisse une courbe sur la crête déjà présente dans le maillage).
2. `python outils/reliefs/placer.py --os <os>`
3. Contrôle sans navigateur possible : tracer les courbes sur le maillage (voir `osmod.Os`, `geo.catmull_rom`).
4. `python outils/reliefs/cuire.py --os <os>` : recuit tout le squelette (seuls les maillages modifiés sont
   recalculés, les autres viennent de `cache/`), écrit models/ et lite/, met à jour la taille dans
   `data/index.json`, relit le résultat avec le décodeur de l'application.
5. Recharger l'application sans cache (`#detaille` ou `#fluide`) et vérifier au clic que les noms tombent juste.

Un premier passage complet (cache vide) prend environ deux minutes.
