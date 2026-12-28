# ms-haut (axillaires au coude, 30 vaisseaux) : état à la reprise

Coordonnées en mm, côté gauche (x dehors, y haut, z avant). Rien n'a été calculé ni mesuré à droite.

## Où on en est
- **Les fiches actuelles n'ont jamais été calculées telles quelles.** `deplacements/ms-haut.npz` (gauche seule) vient de la version précédente et contient des vaisseaux à l'envers : ne pas le garder. Premier geste : `refaire.py DOSSIER ms-haut`, mesurer, regarder.
- Avant (`--formes --sans`, gauche, règles de forme seules) : 1 conforme sur 30 (céphalique), 210 règles sur 296.
- 1er calcul (gauche, points de passage sans fenêtre) : 1 conforme sur 30, 531 règles sur 661, 130 écarts.
- 2e calcul (gauche, un point tous les 7 à 16 mm, chacun tenu par sa part du trajet, `soi`) : 4 conformes sur 30, 734 sur 933, 199 écarts, dont 138 `passe`. Les totaux ne se comparent pas : le nombre de règles change.
- **Aucune image ni coupe d'après n'a été regardée.** Les trajets voulus viennent de coupes du modèle avant correction.

## Changé depuis le 2e calcul (à vérifier en premier)
- Limite artère axillaire / brachiale remise à celle du modèle, (136,1365,-13). L'avoir descendue à (154,1309,-19) faisait glisser les nœuds de la brachiale, et ses branches, liées à ces nœuds, partaient avec (profonde du bras : 22 mm d'écart à sa naissance ; collatérales ulnaires : 9 et 16 mm). Cause déduite des mesures, pas prouvée.
- Veines thoracique latérale, brachiales et thoracodorsale : `origine` par un point (`par`). Avec `a`, le bout pris pour l'origine n'était pas le bon. Vérifié pour la thoracodorsale ; supposé pour les deux autres (écarts en miroir : 9 à 74 mm, 6 à 17 mm).

## Points demandés par le propriétaire (NON résolus à ce jour)
- Basilique / axillaire : raccord voulu en (147.7,1309,-16), dans le même axe. Au 2e calcul plus de raccord fautif entre elles, mais la veine axillaire garde un coude de 59° en (141,1330,-6) et passe 4 mm à côté de ses points.
- Veine thoracique latérale : trajet voulu (130,1361,-7), (132,1342,19), (128,1310,35), (131,1275,45), (134,1241,50), puis sur le dentelé (143,1213,35), (145,1187,9), (139,1140,-5), (132,1095,-9). Au 2e calcul, trajet faux et pli de 153° en (121,1100,48).

## Bon dans les mesures du 2e calcul (à regarder quand même)
- Conformes : thoraco-acromiale, thoraco-épigastrique, collatérale radiale, cervicale transverse superficielle.
- Circonflexes humérales postérieures, artère et veine : seule la fin manque, bout à 0,3 et 1,2 mm de la limite du deltoïde, (201,1364,-31) et (201,1361,-32) : pousser le dernier point de 2 mm en dehors.
- Circonflexes humérales antérieures ramenées au col chirurgical (y 1350-1354) : reste 1 point dans l'os (0,4 et 0,2 mm) et un bout libre en (200,1359,-26) et (201,1356,-27).
- Veines superficielles de l'avant-bras : dans la géométrie extraite, leurs nœuds sont déjà tous hors du fascia antébrachial (0,5 à 2 mm de marge, deux côtés). Les fiches gardent ce tracé ; revérifier après calcul.

## Défauts restants du 2e calcul
- Artère brachiale au coude : 3 à 5 mm à côté des points voulus, de (193,1150,-15) à (224,1090,-8). Dans le modèle elle passe devant le biceps, hors du fascia. Raccord avec la radiale : axes à 3,9 mm en (225,1086,-9).
- Veines brachiales : pli de 131° en (231,1079,-14), réunion des deux veines. La forme en U du modèle est réelle : si le reste est bon, le dire dans `limites`.
- Profonde du bras : 7 points dans les chefs latéral et médial du triceps, coude de 107° en (171,1254,-29).
- Collatérale moyenne : 6 points sur 29 dans le chef latéral (1,9 mm).
- Collatérale ulnaire inférieure : 7 points dans l'humérus (4,2 mm), coude de 92° en (189,1125,-39).
- Artère suprascapulaire : coude de 88° en (143,1382,-54), au tour de l'épine ; raccord à gauche en (44,1433,4). Veine : 59° en (142,1384,-53).
- Circonflexes scapulaires : 70° en (141,1339,-61) et (144,1335,-64), au bord de la scapula ; `pli` 80 l'admet, la sinuosité (0,62) non. Élargir la boucle.
- Cervicale transverse, branche profonde : 10 points dans le trapèze ascendant (3,7 mm), 7 dans le dentelé postérieur supérieur.
- Artère thoracodorsale : bout à 1,3 mm du grand dorsal, (146,1278,-55).
- Rameaux pectoraux : bout « dans le vide » en (127,1276,51), alors que `fin` est tenue.
- Antébrachiale médiane : 72° en (214,1075,16), avec 23 mm de déplacement non voulu : lui donner des points de passage pris sur le modèle.
- Axillaire : 3 points dans le dentelé antérieur, 1 dans le subclavier.

## Essais qui ont échoué
- Point de passage sans fenêtre : le nœud le plus proche change en route, la ligne se plie en zigzag (jusqu'à 176°).
- Raccourcir beaucoup un tronc à rameaux (thoracique latérale : 385 mm dans le modèle) : la part `soi` change, donc une fenêtre bonne pour le calcul est fausse pour la mesure. Les fenêtres couvrent les deux.

## Outils
- `pres` d'une origine impose la hauteur de naissance, mais ne choisit pas le bout du vaisseau. Cas : `Thoracodorsal vein`, origine `Subscapular vein` : le bout bas (142,1270,22) est pris. Contournement : `par`.
- Une branche est liée à un nœud de son tronc, pas à une hauteur : si le tronc est allongé ou raccourci, elle glisse.

## Modèle : noms et doublons
- « Lateral thoracic vein » contient sous y 1238 le tracé de la thoraco-épigastrique (62 points confondus) et trois rameaux de paroi.
- « Thoracodorsal vein » est tout devant (z +6 à +22), sur le trajet d'une thoracique ; le second morceau de « Subscapular vein » suit le vrai trajet thoracodorsal.
- « Brachial artery » commence en (136,1365,-13), bien au-dessus du bord inférieur du grand rond (y 1309 environ).

## Contacts avec les nerfs (position provisoire, ne pas déformer)
Médian avec les veines brachiales (2 points) et la collatérale ulnaire inférieure (2) ; ulnaire avec la veine circonflexe antérieure (2) ; tronc supérieur du plexus avec la cervicale transverse profonde (2).

## Sources
Dans `src` : « R p. » page imprimée du premier cours, « S p. (pdf) » page du fichier de la synthèse, « A Gray » anatomie classique, sans page lue.
