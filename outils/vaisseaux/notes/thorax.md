# Thorax : état final de la session 1

Coordonnées en mm (x > 0 = gauche du sujet, y haut, z avant). 92 fiches. Les vaisseaux impairs et médians sont comptés à gauche.

## Scores (`mesurer.py --region thorax`, règles tenues ; vaisseaux tout à fait conformes)
| | gauche et médians | droite |
|---|---|---|
| fiches reçues, calculées | 1206/1321 ; 32/92 | 192/212 ; 7/13 |
| règles finales, modèle d'origine (`--sans`) | 1409/1971 ; 29/92 | 264/439 ; 2/13 |
| règles finales, calculées | 1871/1971 ; 33/92 | 426/439 ; 8/13 |
| les mêmes sans les `passe` : modèle, puis calculé | 1158, puis 1222/1321 | 166, puis 191/204 |

Le total a grossi : 854 points `passe` tiennent maintenant les tracés. Comparer les lignes « sans les `passe` ». Le nombre de conformes bouge peu, car 100 et 13 écarts restent ; chacun a sa raison dans `limites`, aucun seuil n'a été changé.

## Fait, mesuré et vu à l'image (face, dos, quatre obliques)
- Right superior intercostal vein : 11 points dans l'os (cartilages, 2e côte), plus aucun. Pièces du 1er et du 2e espace séparées. Bouts avant dans la veine thoracique interne.
- Left superior intercostal vein : 6 points dans T3 et T4, plus aucun ; 15 points dans l'artère voisine, encore 4 au bord du sternum.
- Crosse de l'azygos : arc simple au-dessus de la bronche droite, coude de 80° ramené à 42°.
- Hémi-azygos : 4 points dans T9, encore 1 (1,0 mm). Accessoire : 2 points dans T8, de 1,1 à 0,4 mm.
- Thoraciques internes : lisses. Artère, coude le plus fort 45° à gauche et 67° à droite, ramené à 19° et 24° ; veines 57° et 42°, ramené à 26° et 23°.
- Intercostales postérieures : tracées sous le bord mesuré de chaque côte, sans zigzag à la sortie de l'aorte (3e espace gauche repris).
- Thoracique latérale : 6 et 4 points dans la 7e côte, plus aucun ; coude de 84° ramené à 34° au plus. Épigastrique supérieure redressée.

## Ce qui reste, et pourquoi
- Cœur, poumons, gros vaisseaux : gardés figés, donc leurs défauts sont ceux du modèle. Cette session ne les a pas refaits ; la raison (cœur, bronches et trachée ne sont pas des obstacles, les refaire les abîmait) vient des essais de la session précédente. C'est l'essentiel des écarts à gauche. À voir d'abord : interventriculaire antérieure et grande veine (53,1284,70), circonflexe et veine inférieure (74,1269,9), coronaire droite (17,1266,77), veines supérieure et apicale droites dans l'artère pulmonaire (-37,1329,0), subclavières trop fines.
- Azygos et hémi-azygos : leur bout inférieur s'unit aux veines sous-costale et lombaire ascendante, d'une autre région, à 0,9 et 2,6 mm d'axe à axe : (-14,1152,0) et (22,1149,-20).
- Hémi-azygos : l'aorte du modèle est à 2 mm des corps vertébraux et la veine a 2,4 mm de diamètre ; elle effleure T9 en passant derrière.
- Bouts avant des veines intercostales : axe à 0,8-1,4 mm de celui de la thoracique interne, donc dans le tronc mais pas centrés.
- 1re et 2e intercostales, règle « sous la côte » : ces côtes sont horizontales et concentriques, la direction verticale ne s'y mesure pas.
- 4e artère intercostale droite : sinuosité 0,79 pour 0,80 en (-47,1275,91), le cartilage remonte à cet endroit.
- Sorties de l'aorte et de l'azygos : le vaisseau quitte le corps vertébral pour passer le col de la côte, la règle `longe` compte ce tronçon.

## Nerfs et autres régions qui gênent
- Nerfs intercostaux trop hauts aux espaces 1, 2 et 9 à 11 : dans le sillon ou au-dessus, à la place des vaisseaux.
- Grand splanchnique et chaîne sympathique droits collés aux vertèbres : 3 points de la veine droite, 1 de l'artère droite.
- Aisselle : la veine axillaire et le nerf pectoral latéral touchent l'artère axillaire où naît la thoracique latérale (111,1386,0).

## Défauts d'outil, avec un cas
- Une veine impaire est calculée à gauche, avant les troncs `.r` : la veine droite vise une thoracique interne droite encore à la place du modèle. Contourné par des points fixes `{"par": xyz}` ; si `Internal thoracic veins` change, refaire ces points.
- Le lissage redresse fort une ligne posée par `depart` : il a fallu des `passe` tous les 12 mm environ.
- Les nœuds sont à 3 mm : un `d` de 2 mm peut être manqué par une ligne qui passe juste.
- `origine` prend le bout libre le plus proche, même d'une autre pièce ; un bout soudé ne compte plus comme bout.
- Cœur, bronches et trachée absents des obstacles ; `"calibre": "modele"` écrit dans une fiche fait planter `mesurer.py`.

## Échecs à ne pas refaire
- Origine de l'azygos à (-14,1373,20) : la crosse entre dans la trachée.
- Viser la thoracique interne lue dans le dernier calcul : la cible bouge à chaque tour, les raccords se dégradent.

## Noms à vérifier
- Right / Left superior intercostal vein contiennent toutes les intercostales postérieures de leur côté ; la vraie supérieure gauche est le haut de Accessory hemi-azygos vein.
- Artères basales antérieure et latérale : chacune suit la bronche de l'autre, des deux côtés. À droite, la basale médiale suit la bronche postérieure ; à gauche, la basale postérieure suit la bronche médiale. (Relevé de la session précédente, non revu.)
