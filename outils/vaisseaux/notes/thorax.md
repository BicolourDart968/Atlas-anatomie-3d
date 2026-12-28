# Thorax : état à la reprise

Coordonnées en mm (x > 0 = gauche du sujet, y haut, z avant). `regles/thorax.json` : 92 fiches sur 92, chaque règle a sa source ; à éditer directement (le script qui l'a produit n'est pas dans le dépôt).

## Scores (`mesurer.py --region thorax --cote lr`)
| | gauche et médians | droite | règles tenues |
|---|---|---|---|
| avant (modèle, premières règles, nerfs non corrigés) | 19/92 | 2/13 | 1223/1433 |
| essai 1, tout refait | 34/92 | 5/13 | 1376/1512 |
| essai 2, coeur figé | 34/92 | 6/13 | 1378/1527 |
| essai 3, état actuel, 74 fiches figées | 30/92 | 6/13 | 1376/1533 |

Les règles, les nerfs et les régions voisines ont changé entre les relevés : comparaison indicative. L'essai 3 a moins de conformes que l'essai 2 mais de meilleures images. Aucune `limites` n'est déclarée : les 157 écarts restent à traiter ou à justifier.

## Bon (mesuré et vu à l'image)
- Ordre veine, artère, nerf sous les côtes. À droite, la veine passait sous l'artère du 3e au 9e espace ; à l'essai 1, l'artère a la veine au-dessus d'elle sur 90 à 100 % des points du 3e au 8e espace, des deux côtés (essai 3 : mesuré seulement tous espaces confondus, 86 % à gauche, 82 % à droite).
- Artères intercostales postérieures : elles finissent dans l'aorte ; à droite, plaquées aux corps vertébraux sur 89 % des points (avant : jusqu'à 3 mm dans l'os aux espaces 7 à 10, 2 à 6,6 mm de vide aux espaces 3 à 6).
- Tronc de l'azygos : droit et lisse (il ondulait). Thoraciques internes : écartées du sternum (elles étaient derrière lui), tracé encore ondulé.
- Phréniques supérieures : raccordées à l'aorte (artère) et à la veine cave inférieure (veine) ; elles s'arrêtaient à 40 et 27 mm.

## À corriger, par priorité
1. Azygos, crosse : dans le modèle elle traverse la bronche droite (y 1357 à 1362, sommet de la bronche à 1375 pour x -10, 1358 pour x -20). L'essai 3 la fait passer au-dessus mais avec une bosse, coude de 79° en (-16, 1379, -4). Viser un arc simple : (-15,1354,-32), (-21,1365,-22), (-22,1368,-10), (-19,1367,6), entrée dans la veine cave vers (-17,1366,17), sans entrer dans la trachée (x > -14 au-dessus de y 1370). Alléger les `passe` (poids 10).
2. Right superior intercostal vein : encore 12 points dans l'os ; cartilages 9 et 8 (jusqu'à 4,0 mm), 2e côte et son cartilage (0,4 mm). Pièces m0 et m1 (1er et 2e espaces) : deux boucles presque superposées, sans drainage postérieur ; un bout libre en (-17,1369,47).
3. Left superior intercostal vein : 6 points dans T3 et T4 (1,9 mm) ; m9 (3e espace) allait jusqu'en (-21,1384,-39), à droite de la ligne médiane, ramenée à l'hémi-azygos accessoire mais tordue vers (20,1374,-45).
4. Zigzags des artères intercostales postérieures près de l'aorte aux 3e à 5e espaces (gauche) et coude de 74° en (-6,1335,-33) (droite) : l'ancrage dans l'axe de l'aorte les tire en avant. Ancrer sur la face postérieure de l'aorte (`pres`).
5. Thoraciques internes : ondulent ; coudes de 67° en (-28,1344,66) et 57° en (17,1289,85). Les points de passage (x 31 artère, 26 veine) sont manqués de 4 à 5 mm : en mettre moins, et les écarter des naissances d'intercostales.
6. 1re et 2e intercostales : petites ondulations en arrière, 52° en (-51,1415,-40). Bouts antérieurs en crochet des intercostales des espaces 5 à 7.
7. 10e et 11e espaces : le nerf intercostal est au-dessus de l'artère (11e : 0 à 2 % de points justes, essai 1). La place manque entre l'os et l'artère (1,4 à 2,7 mm) : à voir côté nerfs.
8. Hémi-azygos dans T9 (5 points, 0,9 mm), accessoire dans T8 (2 points, 1,1 mm) : régression, le modèle n'y entrait pas mais traversait l'aorte.
9. Thoracique latérale : 3 à 4 points dans la 7e côte (2,6 mm à droite), coude de 77° en (-133,1205,49).

## Figés : le modèle est propre à l'image, le refaire l'abîmait
- Gros vaisseaux : refaits, les subclaviers ondulaient, la veine cave supérieure entrait dans l'aorte, le tronc pulmonaire se pliait. Reste : subclavières trop fines (4,9 à 6,7 mm pour 5,2 à 8,5 voulus).
- Coeur : le solveur ne connaît pas sa surface (coronaire droite déplacée de 15 mm à l'essai 1). Restent des croisements : interventriculaire antérieure et grande veine en (53,1284,70), circonflexe et veine inférieure en (74,1269,9), coronaire droite et veines en (17,1266,77).
- Poumons : restent la veine supérieure droite et la veine apicale droite dans l'artère pulmonaire droite, vers (-37,1329,0) et (-33,1335,0) ; artères basales dans le transverse de l'abdomen (3,4 à 4,0 mm) ; bronchique droite née d'une intercostale, règle de contact à 33 %.

## Essais qui ont échoué
- « Intercostale suprême devant le col de la 1re côte » : le vaisseau du modèle fait 9 mm, la règle l'arrachait de 18 mm. « Intercostales antérieures au bord inférieur » les confondait avec les postérieures ; « au bord supérieur de la côte du dessous » les faisait sauter par-dessus les cartilages. Garder seulement `hors`.
- Origine de l'azygos à (-14,1373,20) : la crosse entrait dans la trachée.

## Défauts d'outil
- `passe`, `origine` et `fin` ne peuvent pas viser une pièce précise d'un vaisseau en plusieurs morceaux (m0, m1 et m10 de la veine droite, m9 de la gauche).
- `origine` avec `par` prend le bout le plus proche même s'il est déjà pris : deux points voisins tombent sur le même bout.
- `"calibre": "modele"` écrit dans une fiche fait planter `mesurer.py` (conversion en nombre).
- Le coeur, les bronches et la trachée ne sont pas des obstacles.
- Les noeuds du squelette sont renumérotés après `appliquer` : comparer avant et après par les bouts de `morceaux`, pas par indice.

## Noms à vérifier
- Right / Left superior intercostal vein contiennent toutes les intercostales postérieures de leur côté ; la vraie supérieure gauche est le haut de Accessory hemi-azygos vein, qui monte à la brachio-céphalique gauche.
- Artères basales antérieure et latérale : chacune suit la bronche de l'autre, des deux côtés. À droite, la basale médiale suit la bronche postérieure ; à gauche, la basale postérieure suit la bronche médiale (BVII).
