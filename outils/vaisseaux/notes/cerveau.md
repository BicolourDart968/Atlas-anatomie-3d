# Région `cerveau` : état au 28 décembre 2026 (72 vaisseaux)

Coordonnées en mm, côté gauche ; sauf mention, le défaut est le même à droite (x négatif).

## Scores
- Avant, gauche seulement : 3/72 conformes, 534 règles sur 699 (audit `--formes`, sans fiches). La droite n'a pas été mesurée avant.
- Dernier calcul (3e) : gauche 26/72 (924 règles sur 1014), droite 19/60 (755 sur 851). Les fiches ajoutent des règles : les deux audits ne mesurent pas la même chose.
- Après ce calcul, une seule retouche des fiches : retrait des `limites` posées en bloc sur les artères corticales (raisons non vérifiées, parfois fausses). Les 34 et 38 écarts qu'elles couvraient redeviennent « sans explication ». Rien n'a été recalculé.
- Images regardées après le 1er calcul seulement (cercle, sinus, orbite, cortex). Le siphon et l'orbite du 3e calcul n'ont pas été vus en image.

## Bon
- Sinus (vus en image, 1er calcul) : sagittal supérieur continu et régulier ; sagittal inférieur arrêté au sinus droit (il repartait en boucle vers (0,1610,-27)) ; confluent sorti de l'os, vers (0,1584,-74) ; transverses à 6 mm (2 à 3 avant) ; sigmoïde et pétreux inférieur jusqu'à la jugulaire interne.
- Communicante antérieure posée entre les deux cérébrales antérieures (3.6,1611,34.6) ; elle flottait en (0,1610,23).
- Carotide interne : 1 point dans l'os contre 10 ; elle passe par le canal carotidien et le sinus caverneux (points de passage du siphon tenus à 2 mm).
- Cortex : points dans l'os très réduits (préfrontale 27 -> 1, temporale antérieure 32 -> 2, frontobasale 16 -> 1).

## Défauts restants
- Carotide interne : au cou, passage (31.5,1497,-5) manqué de 2,8 mm (3,0 à droite) ; coude de 66° en (24,1575,2) (règle `pli` : sinuosité 0,80) ; 1 point dans l'os, à la lame qui ferme le canal vers (24,1572,-1).
- Ophtalmique : 1 point dans le sphénoïde (2 à droite), 2 dans le nerf optique ; deux passages manqués, vers (18.2,1598.6,34.8) et (18.3,1600,38.4). Entre II, III et VI il n'y a presque pas de place.
- Ciliaires courtes : s'arrêtaient à 12 mm de l'œil, maintenant à 0,1 mm de la limite ; passages (22.5,1598,51.8) et (25.8,1596.6,52) manqués de 1,8 mm.
- Communicante antérieure : raccords à 1,0 et 2,4 mm des axes (pièce non tubulaire, 2 nœuds).
- Basilaire : la règle `sur` le pont (k ant) est à 0 % alors que `hors` et `longe` tiennent ; cause non trouvée (sillon médian du maillage du pont ?). Raccord avec la cérébrale postérieure à 0,7 mm.
- Callosomarginales : les deux côtés se croisent vers (0,1646,57) ; la règle `loin` (0,1 mm) échoue à 76 %.
- Raccords internes dégradés par le correcteur (bons avant) : callosomarginale (1,1687,29), pariéto-occipitale (0,1650,-66), postcentrale (65,1657,-15), temporale postérieure (54,1603,-60), temporale antérieure droite (-53,1626,20).
- Déjà fautifs avant ou non comparés : cérébrale postérieure (15,1612,-17), PICA (13,1562,-46) et (49,1583,-51), pariétale postérieure (51,1653,-66).
- `hors` du cortex à 76-96 % sur une dizaine d'artères, 1,1 à 2,1 mm d'enfoncement ; M3 est tombée à 76 % au 3e calcul (96 % au 1er).
- `os` de 1 à 4 points : précentrale, angulaire (2 sur 7), callosomarginale (2,2 mm dans le frontal).
- Rameaux pontiques médiaux : traversent le plexus basilaire (5 points, 7 à droite), que le modèle place contre le pont et non contre le clivus.
- Cérébelleuse supérieure : coude près de (10,1599,8), à droite 1 point dans le sinus caverneux. Pétreux supérieur : finit à 2 mm de l'axe du caverneux (r 5,4).
- Droite : M2 et M3 n'existent pas dans le modèle. Les artères corticales y partaient du vide ; elles sont maintenant accrochées à M1 ou à la voisine, tirées de 13 à 14 mm. Ce n'est pas leur vrai trajet : coudes de 95° (-66,1655,-16) et 108° (-67,1644,-28). Vrai remède : ajouter M2 et M3 à droite dans `ajouts.json`.

## Figés
- Sinus caverneux et plexus basilaire (lacs et réseau, pas des tubes) ; artère centrale de la rétine (78 rameaux de 0,04 à 0,35 mm) ; artères centrales postérieures ; lenticulo-striées latérales et médiales à droite seulement (pièces non tubulaires).
- La centrale de la rétine garde ses écarts d'origine ; son tronc est à 4 mm de l'axe du nerf optique corrigé vers (24.5,1591.8,44).

## Essais qui ont échoué
- Carotide : des `passe` sans fenêtre, ou avec des fenêtres `soi` qui se chevauchent, font tirer le même nœud par deux points ; le siphon fait un crochet (coude de 125°, puis 103°). Il faut des fenêtres `soi` disjointes.
- Ophtalmique : passer en (20,1598.8,37.6) tombe dans la branche inférieure du III.
- `cote` « ant » puis « ant+inf » du pont pour la basilaire : 20 %.

## Défauts d'outil
- `fige_r` / `fige_l` : `refaire.py` ne retire de l'ancien .npz que les vaisseaux au `fige` commun. Les lenticulo-striées droites y sont donc restées déplacées (origine à 22,6 et 18,3 mm). Effacer `deplacements/cerveau.npz` avant de recalculer.
- Une structure présente d'un seul côté doit avoir sa fiche au nom suffixé (`… (M2-segment).l`), sinon l'audit droit la compte absente. `refaire.py` affiche quand même « structure absente » à droite.
- `raccord` compte un bout plus gros que la plus fine de ses suites (cérébrale interne et veine du septum, r 0,9 et 0,4), et ne peut pas tenir sur un lac figé.
- Une pièce branchue n'est que déformée : ses raccords ne se règlent pas par une fiche.

## Noms
- Aucun vaisseau mal nommé relevé.
