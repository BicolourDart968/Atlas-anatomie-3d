# Région `cerveau` : état au 28 décembre 2026 (74 fiches, 62 vaisseaux à droite)

Coordonnées en mm, x > 0 des deux côtés ; sauf mention, le défaut est le même à droite. Les deux côtés sont calculés, mesurés et regardés en
image : face latérale, cercle artériel, orbite, sinus. Regardés à gauche seulement : cou, cervelet, face médiale.

## Scores (mêmes fiches, celles d'aujourd'hui, avant et après)
| côté | avant (`--sans`) | après | sans les points de sinuosité ajoutés | conformes |
|---|---|---|---|---|
| gauche | 1032/1412 | 1318/1411 | 820/1019 -> 929/1018 | 6/74 -> 29/74 |
| droite | 915/1256 | 1167/1256 | 714/878 -> 796/878 | 6/62 -> 21/62 |

La troisième colonne est la plus honnête : les points ajoutés décrivent la forme voulue, ils sont faciles à tenir. Points dans l'os : 211 -> 30 à
gauche, 192 -> 23 à droite. Restent sans explication 90 écarts à gauche, 88 à droite.

## Corrigé dans cette session
- M2 et M3 de droite : elles existent dans le modèle, sous un autre nom qu'à gauche (« Insular branches of middle cerebral artery (M2) », « Middle
  cerebral artery (M3-segment) »). Fiches écrites, branches corticales droites rattachées à elles : plus d'étirement de 13 mm ni de coude à 95 et 108°.
- Branches corticales : le correcteur les raidissait en épines droites. Des points relevés sur la ligne du modèle, poussés hors de l'os et du cortex,
  leur rendent leurs sinuosités.
- Callosomarginales et pariéto-occipitales : les deux côtés se traversaient sur la ligne médiane ; elles ne se touchent plus.
- M3 gauche hors du cortex à 92 % (76 avant cette session).
- Ophtalmique : canal optique, passage au-dessus du nerf puis vers la paroi médiale, conforme en image des deux côtés.

## Restent, et pourquoi
- Os, 1 à 5 points par vaisseau, 1,9 mm au plus : précentrale, frontobasale latérale, temporales, angulaire, préfrontale, callosomarginale en haut. La
  place existe entre l'os et le cortex ; le correcteur ne plie pas assez la ligne pour la suivre, même avec des points à 0,5 mm.
- `hors` du cortex à 75-96 % sur 13 artères à gauche et 8 à droite, 1,6 mm au plus : même cause.
- Callosomarginale : règle `loin` de la faux à 81 et 83 %. Raccords à 1,0 mm (3,1690,29) et 1,5 mm (7,1643,63), sur des rameaux de 0,1 à 0,2 mm.
- Carotide interne : au cou, (31.5,1497,-5) manqué de 3,5 mm (4,4 à droite) ; à droite aussi l'entrée du canal (3,0) et le coude du siphon (2,6). 1 point dans
  la lame osseuse qui ferme le canal carotidien, en `limites`. Petit ressaut en image au raccord avec la carotide commune (région `tete-cou`).
- Ophtalmique : 1 point dans le sphénoïde (2 à droite, 0,9 mm), 2 dans le nerf optique ; repères manqués de 1,0 à 1,5 mm. Presque pas de place entre II, III et VI.
- Ciliaires courtes : à 0,1 mm de la limite, deux repères à 1,8 mm ; presque droites en image.
- Communicante antérieure : pièce de 3 nœuds, bouts à 1,0 et 2,4 mm des axes, cachés dans les cérébrales antérieures.
- Basilaire : règle `sur` le pont à 10 %, distance 1,0 mm, alors qu'elle suit la face antérieure du pont en image. Cause non trouvée.
- Raccords internes : cérébrale postérieure (15,1612,-17), PICA (12,1561,-47) et (49,1583,-51), temporale postérieure (55,1603,-59), M3 et sillon central
  (48,1622,16) à 0,9 mm. Rameaux de 0,1 à 0,4 mm sauf le dernier.
- Rameaux pontiques : traversent le plexus basilaire (5 points, 7 à droite), que le modèle place contre le pont et non contre le clivus.
- Rameaux septaux des ethmoïdales : s'arrêtent à 2 à 4 mm du vomer. Pariétale postérieure : un bout libre de trop, r 0,1.
- PICA : lissée, moins sinueuse que l'artère réelle.

## Figés : la forme d'origine est meilleure
- Sinus caverneux et plexus basilaire (lacs et réseau) ; artère centrale de la rétine (78 rameaux de 0,04 à 0,35 mm) ; centrales postérieures ;
  lenticulo-striées latérales et médiales, à droite seulement (pièces non tubulaires). Elles gardent leurs écarts d'origine.

## Essais qui ont échoué
- Carotide : des `passe` sans fenêtre `soi`, ou aux fenêtres qui se chevauchent, plient le siphon à 125°.
- Ophtalmique : passer en (20,1598.8,37.6) tombe dans la branche inférieure du III.
- Points serrés à 0,5 mm sur toutes les artères corticales : 23 et 20 repères manqués de plus, sans gain sur l'os. Gardés pour la callosomarginale seule.

## Défauts d'outil
- `nerfs/corriger.py`, lignes 87-88 : 12 lissages de la ligne de référence, puis courbure voulue multipliée par 0,3. Bon pour un nerf, faux pour une
  artère corticale : la préfrontale perd ses sinuosités. Avec 3 lissages et 0,9, la forme est gardée. Un réglage par fiche (`sinueux`) éviterait les points.
- `passe` tire le nœud le plus proche de n'importe quelle branche : repères de la frontobasale latérale et de la temporale antérieure.
- Structure présente d'un seul côté : fiche au nom complet, avec suffixe `.l` à gauche ; à droite, fiche sans suffixe, donc comptée absente à gauche (`limites_l`).
- `raccord` compte un bout plus gros que la plus fine de ses suites, et ne peut pas tenir sur un lac figé.

## Noms
- M2 et M3 portent deux noms différents à gauche et à droite (voir plus haut) : à unifier dans `data/index.json`.
