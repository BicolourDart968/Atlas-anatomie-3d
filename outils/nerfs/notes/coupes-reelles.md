# Gros nerfs : l'atlas comparé à des coupes réelles

Relevé du 29 décembre 2026, sur la géométrie de `main` (2a74eb2). C'est la liste de ce qu'il faut corriger ; les points barrés sont faits (sciatique, tibial et fémoral, voir `outils/tubes/coucher.py`), les mesures plus bas restent celles d'avant.

Source : coupes de l'homme du Visible Human Project, une par mm, 0,33 mm par pixel (`https://data.lhncbc.nlm.nih.gov/public/Visible-Human/Male-Images/PNG_format/<région>/a_vm<n>.png`). *Courtesy of the U.S. National Library of Medicine.* Dos en haut, gauche de l'image = droite du sujet. Les images ne sont pas dans le dépôt.

Limites : un seul corps, couché et congelé ; nerfs pointés à l'œil, à 1 ou 2 mm près ; niveaux alignés à 5 mm près sur les os. À utiliser pour les rapports avec les muscles, os et vaisseaux, jamais comme coordonnées. Les nerfs de moins de 1 à 2 mm n'y sont pas suivis. y en mm.

## À corriger, du plus au moins grave

1. ~~**Tibial dans le soléaire**, y 371 à 350, jusqu'à 7,4 mm, des deux côtés.~~ L'arcade du soléaire est ouverte et le nerf passe dessous. L'artère fibulaire entre encore un peu dans le muscle, vers y 330.
2. ~~**Sciatique décollé derrière le carré fémoral**, y 830 à 799, 5 à 19 mm de vide.~~ Carré fémoral épaissi, nerf posé dessus.
3. ~~**Faisceaux latéral et postérieur du plexus brachial finis en cul-de-sac**, y 1394 à 1382.~~ Fait dans `retouches.py` (`plexus`).
4. ~~Vague gauche sans suite sous y 1330.~~ **Corrigé** (`vague` de `retouches.py`) : il suit l'œsophage, bord gauche puis face antérieure, passe dans le hiatus et longe la petite courbure, avec trois rameaux gastriques. Deux filets le relient au vague droit : c'est un schéma du plexus œsophagien, pas un relevé.
5. ~~Vague dans les scalènes, des deux côtés.~~ **Corrigé** : c'est le nerf qui était mal placé. Il descend entre la carotide et la jugulaire, devant les scalènes. La place est juste : il reste des contacts de 1 mm au plus avec les scalènes et, à droite, la carotide et la jugulaire. De y 1492 à 1466 il est entre les deux vaisseaux, pas derrière la veine.
6. ~~**Fémoral trop latéral et décollé** au pli de l'aine, y 890 à 850 : 10 à 14 mm de l'artère, 2 à 5 mm devant l'iliaque.~~ Posé sur le psoas et l'iliaque, aplati, à environ 4 à 7 mm de l'artère. L'artère circonflexe iliaque profonde passe devant lui.
7. **Sciatique dans le piriforme**, y 879 à 875 : reste 2,5 mm à gauche, 2 à droite, dans un passage de 4 à 5 mm ; il y touche aussi les vaisseaux pudendaux internes (1 à 1,6 mm). ~~Décollé du grand adducteur, y 790 à 753.~~
8. ~~**Tibial flottant** à mi-jambe, y 336 à 282 ; trop loin de la veine poplitée, y 487 à 442.~~
9. ~~**Diamètres du plexus**~~ : refaits d'après ces mesures (`retouches.py`).
10. **Petites pénétrations** : fibulaires dans la fibula (environ 1 mm, y 382-377), fibulaire commun dans le long biceps (3,8 mm à droite, y 529), tibial dans le long fléchisseur de l'hallux (1,6 à 1,8 mm, vers y 200 et 93), vague droit dans l'oreillette gauche (1,1 mm, y 1297-1291), et le gauche aussi (2,6 mm, y 1319-1312 et 1278-1269) : la face antérieure de l'œsophage du modèle est elle-même environ 5 mm dans l'oreillette.
11. **Section ronde partout**, alors que les gros nerfs sont plats contre leur muscle. Fait pour le sciatique (environ 16 sur 4 mm à la cuisse) et le tibial ; restent les autres.

## Ne pas copier sur ce corps

- Une partie du sciatique semble traverser le piriforme des deux côtés.
- Un chef du psoas passe derrière le fémoral des deux côtés.
- À gauche, racine médiale du médian derrière l'artère, seconde racine latérale tardive.
- Musculo-cutané plus médial au milieu du bras que dans les règles du cours : un seul corps ne suffit pas à changer la règle.

## Sciatique, mesures

| y | Réel D ; G (largeur × épaisseur) | Atlas | Vide devant le nerf, réel → atlas |
|---|---|---|---|
| 867 | 17×8,5 ; 20×6 | 10,5×7,7 | 0-1 → 1 |
| 856 | 20×5,5 ; 17×6 | 10×8,3 | 0-1 → 3,5 |
| 844 | 16×6,5 ; 12×6 | 10×8,7 | 0-1 → 0,5 |
| 833 | 13,5×5 ; 10×5,5 | 10×8,8 | 0-1 → 1 |
| 828 | 14×5 ; 10×5,5 | 10,5×8,8 | 0-1 → 19 |
| 822 | 16×4,5 ; 11×5 | 10,7×8,8 | 0-1 → 15 |
| 811 | 16,5×4,5 ; 13,5×4,5 | 10,8×8,8 | 0-1 → 7 |
| 800 | 18×4,5 ; 15×4,5 | 10,4×8,8 | 0-1 → 4,6 |
| 781 | 15×4,5 ; 14,5×4,5 | 9,7×8,8 | 0-1 → 3,2 |
| 763 | 13,5×4 ; 14,5×4 | 9,2×8,8 | 0 → 6,5 |
| 753 | 15×4 ; 15×4 | 9,1×8,8 | 0 → 3,6 |
| 715 | 16,5×3,5 ; 16×4 | 8,9×8,8 | 0 → 0 |
| 657 | 14×4 ; 14×4 | 8,9×8,8 | 0 → 0 |


---

## Plexus brachial : coupes du Visible Human (homme) et atlas

Courtesy of the U.S. National Library of Medicine. Un seul corps. Dépôt lu à 2a74eb2, non modifié.

### Méthode
- Coupes horizontales, 0,33 mm par pixel, 1 mm entre coupes, dos en haut, gauche de l'image = droite du sujet.
- Contour semi-automatique (`mes.py`), chaque contour regardé. Précision environ ±0,5 mm, plutôt généreuse.
- Tailles lues SUR LA COUPE HORIZONTALE : un nerf oblique y paraît allongé. « deq » = diamètre du disque de même aire, non corrigé.
- Correction d'obliquité (tableau 2) : aire x cos(angle), angle tiré du déplacement du centre entre coupes. C'est une estimation.
- Hauteur : y = 1405-(n-1282)*318/323 à gauche, 1405-(n-1295)*318/323 à droite (longueur de l'humérus). Valable le long du bras seulement ; au-dessus de l'épaule et sous le coude, y est indicatif ou absent. Épaules hautes : ne pas transposer le plexus par y.
- Noms des racines : déduits des ganglions (C6 coupe 1236, T1 coupe 1296 sous le col de la 1re côte). Non prouvés par dissection.

### 1. Mesures sur coupe horizontale
| structure | coupe | y atlas | petit x grand axe (mm) | aire mm2 | deq | départ du contour (px) |
|---|---|---|---|---|---|---|
| TS.l | 1270 | - | 3.0 x 4.5 | 10.2 | 3.6 | 1148,568 |
| TS.l | 1276 | - | 4.0 x 4.6 | 14.4 | 4.3 | 1168,568 |
| TS.l | 1288 | - | 2.7 x 3.7 | 7.8 | 3.2 | 1200,555 |
| TS.l | 1290 | - | 3.2 x 11.6 | 28.8 | 6.1 | 1191,553 |
| TS.l | 1292 | - | 4.0 x 8.5 | 26.7 | 5.8 | 1198,553 |
| TS.l | 1296 | - | 3.3 x 9.1 | 23.5 | 5.5 | 1225,554 |
| C6.l | 1242 | - | 5.0 x 6.3 | 24.4 | 5.6 | 1102,553 |
| C7.l | 1262 | - | 4.9 x 7.1 | 27.3 | 5.9 | 1097,545 |
| C7.l | 1270 | - | 3.3 x 6.8 | 17.5 | 4.7 | 1126,549 |
| C7.l | 1276 | - | 3.2 x 6.0 | 15.2 | 4.4 | 1142,551 |
| C7.l | 1288 | - | 3.4 x 7.1 | 18.4 | 4.8 | 1175,553 |
| C7.l | 1296 | - | 4.1 x 7.7 | 24.8 | 5.6 | 1196,558 |
| C8.l | 1280 | - | 6.5 x 10.5 | 51.6 | 8.1 | 1107,524 |
| C8.l | 1284 | - | 4.9 x 10.5 | 39.9 | 7.1 | 1122,530 |
| C8.l | 1292 | - | 5.0 x 10.9 | 41.5 | 7.3 | 1153,535 |
| C8.l | 1296 | - | 4.5 x 10.1 | 35.0 | 6.7 | 1171,540 |
| C8.l | 1300 | 1387 | 2.8 x 8.2 | 18.2 | 4.8 | 1200,543 |
| T1/TI.l | 1306 | 1381 | 6.3 x 13.1 | 64.6 | 9.1 | 1202,533 |
| T1/TI.l | 1308 | 1379 | 6.8 x 14.3 | 76.4 | 9.9 | 1212,541 |
| T1.l | 1296 | - | 3.2 x 7.5 | 18.9 | 4.9 | 1127,510 |
| lat.l | 1314 | 1373 | 4.6 x 14.8 | 53.1 | 8.2 | 1293,572 |
| lat.l | 1316 | 1372 | 4.9 x 14.6 | 56.2 | 8.5 | 1303,568 |
| post.l | 1308 | 1379 | 6.0 x 9.2 | 43.1 | 7.4 | 1288,545 |
| post.l | 1312 | 1375 | 5.0 x 8.3 | 32.4 | 6.4 | 1310,546 |
| MCN.l | 1324 | 1364 | 3.2 x 6.5 | 16.4 | 4.6 | 1364,555 |
| MCN.l | 1328 | 1360 | 3.2 x 6.7 | 16.9 | 4.6 | 1385,543 |
| MCN.l | 1330 | 1358 | 3.1 x 5.4 | 13.3 | 4.1 | 1397,537 |
| MCN.l | 1405 | 1284 | 1.9 x 3.8 | 5.8 | 2.7 | 1560,507 |
| RLM.l | 1326 | 1362 | 2.8 x 5.5 | 12.1 | 3.9 | 1346,562 |
| RLM.l | 1328 | 1360 | 2.8 x 5.1 | 11.1 | 3.8 | 1350,559 |
| RLM.l | 1336 | 1352 | 2.7 x 4.3 | 9.1 | 3.4 | 1393,540 |
| RMM.l | 1334 | 1354 | 2.8 x 3.8 | 8.4 | 3.3 | 1365,537 |
| median.l | 1366 | 1322 | 2.8 x 3.6 | 7.8 | 3.2 | 1454,503 |
| median.l | 1384 | 1305 | 3.3 x 5.7 | 14.8 | 4.3 | 1505,469 |
| median.l | 1390 | 1299 | 3.1 x 4.8 | 11.5 | 3.8 | 1514,464 |
| median.l | 1420 | 1269 | 2.5 x 4.4 | 8.5 | 3.3 | 1568,430 |
| median.l | 1440 | 1249 | 2.3 x 3.8 | 6.9 | 3.0 | 1582,415 |
| median.l | 1460 | 1230 | 3.2 x 4.3 | 10.7 | 3.7 | 1592,396 |
| median.l | 1480 | 1210 | 3.9 x 4.7 | 14.4 | 4.3 | 1601,375 |
| median.l | 1500 | 1190 | 2.9 x 5.8 | 12.9 | 4.0 | 1612,360 |
| median.l | 1510 | 1181 | 3.7 x 4.6 | 13.0 | 4.1 | 1617,351 |
| median.l | 1530 | 1161 | 3.2 x 7.7 | 19.2 | 4.9 | 1631,342 |
| median.l | 1550 | 1141 | 2.3 x 5.1 | 8.9 | 3.4 | 1643,333 |
| median.l | 1640 | - | 2.5 x 4.4 | 8.6 | 3.3 | 1634,452 |
| median.l | 1670 | - | 2.7 x 4.4 | 9.3 | 3.4 | 1604,518 |
| ulnaire.l | 1328 | 1360 | 3.3 x 4.9 | 12.6 | 4.0 | 1357,532 |
| ulnaire.l | 1336 | 1352 | 2.9 x 4.1 | 9.3 | 3.4 | 1376,523 |
| ulnaire.l | 1346 | 1342 | 3.3 x 3.7 | 9.4 | 3.5 | 1398,513 |
| ulnaire.l | 1366 | 1322 | 2.3 x 4.0 | 7.1 | 3.0 | 1451,495 |
| ulnaire.l | 1390 | 1299 | 2.3 x 4.4 | 7.8 | 3.1 | 1535,442 |
| ulnaire.l | 1405 | 1284 | 2.1 x 2.9 | 4.8 | 2.5 | 1562,414 |
| ulnaire.l | 1430 | 1259 | 2.6 x 3.7 | 7.4 | 3.1 | 1595,385 |
| ulnaire.l | 1450 | 1240 | 1.8 x 3.3 | 4.7 | 2.5 | 1597,366 |
| ulnaire.l | 1470 | 1220 | 2.4 x 3.9 | 7.3 | 3.1 | 1590,343 |
| ulnaire.l | 1490 | 1200 | 3.2 x 4.1 | 10.1 | 3.6 | 1597,317 |
| ulnaire.l | 1520 | 1171 | 3.6 x 3.9 | 10.8 | 3.7 | 1616,298 |
| ulnaire.l | 1540 | 1151 | 3.0 x 4.4 | 10.1 | 3.6 | 1649,284 |
| ulnaire.l | 1560 | 1131 | 4.2 x 4.4 | 14.3 | 4.3 | 1668,272 |
| ulnaire.l | 1570 | 1121 | 3.9 x 6.5 | 19.7 | 5.0 | 1684,264 |
| ulnaire.l | 1640 | - | 2.4 x 3.9 | 7.4 | 3.1 | 1688,378 |
| ulnaire.l | 1670 | - | 2.0 x 4.3 | 6.7 | 2.9 | 1640,427 |
| ulnaire.l | 1680 | - | 2.5 x 4.1 | 7.8 | 3.2 | 1629,446 |
| radial.l | 1328 | 1360 | 4.0 x 5.3 | 16.3 | 4.5 | 1374,530 |
| radial.l | 1336 | 1352 | 4.0 x 5.1 | 15.7 | 4.5 | 1389,517 |
| radial.l | 1344 | 1344 | 3.0 x 4.7 | 10.9 | 3.7 | 1406,509 |
| radial.l | 1350 | 1338 | 3.2 x 4.6 | 11.4 | 3.8 | 1416,503 |
| radial.l | 1366 | 1322 | 3.0 x 5.7 | 13.4 | 4.1 | 1467,485 |
| radial.l | 1390 | 1299 | 2.6 x 7.6 | 15.8 | 4.5 | 1564,422 |
| radial.l | 1430 | 1259 | 1.2 x 4.0 | 3.7 | 2.2 | 1687,375 |
| radial.l | 1470 | 1220 | 2.9 x 5.5 | 12.7 | 4.0 | 1741,402 |
| radial.l | 1500 | 1190 | 2.0 x 3.4 | 5.2 | 2.6 | 1761,413 |
| radial.l | 1510 | 1181 | 2.6 x 3.8 | 7.7 | 3.1 | 1767,412 |
| radial.l | 1520 | 1171 | 2.3 x 4.4 | 7.8 | 3.2 | 1767,410 |
| axillaire.l | 1324 | 1364 | 2.5 x 3.0 | 6.0 | 2.8 | 1370,526 |
| axillaire.l | 1330 | 1358 | 2.1 x 2.6 | 4.3 | 2.3 | 1388,515 |
| axillaire.l | 1334 | 1354 | 2.4 x 3.0 | 5.5 | 2.6 | 1401,508 |
| lat.r | 1344 | 1357 | 3.9 x 12.9 | 38.8 | 7.0 | 654,564 |
| lat.r | 1346 | 1355 | 3.6 x 11.2 | 30.8 | 6.3 | 645,563 |
| FM.r | 1344 | 1357 | 4.8 x 8.1 | 30.5 | 6.2 | 662,549 |
| FM.r | 1346 | 1355 | 5.3 x 9.0 | 37.4 | 6.9 | 656,549 |
| MCN.r | 1350 | 1351 | 3.1 x 3.6 | 8.6 | 3.3 | 613,553 |
| MCN.r | 1354 | 1347 | 2.8 x 4.1 | 8.8 | 3.4 | 602,546 |
| RLM.r | 1350 | 1351 | 3.6 x 4.4 | 12.5 | 4.0 | 631,556 |
| RLM.r | 1354 | 1347 | 3.3 x 5.5 | 14.2 | 4.3 | 618,551 |
| RMM.r | 1348 | 1353 | 3.1 x 5.0 | 12.3 | 4.0 | 659,554 |
| RMM.r | 1354 | 1347 | 5.2 x 6.6 | 27.2 | 5.9 | 646,556 |
| median.r | 1356 | 1345 | 3.8 x 5.5 | 16.5 | 4.6 | 638,556 |
| median.r | 1358 | 1343 | 3.7 x 7.0 | 20.1 | 5.1 | 627,552 |
| median.r | 1405 | 1297 | 2.5 x 5.5 | 10.8 | 3.7 | 477,469 |
| median.r | 1450 | 1252 | 2.6 x 4.0 | 8.0 | 3.2 | 430,440 |
| median.r | 1460 | 1243 | 3.2 x 5.1 | 12.8 | 4.0 | 431,431 |
| median.r | 1470 | 1233 | 2.2 x 4.1 | 7.1 | 3.0 | 428,421 |
| median.r | 1480 | 1223 | 3.2 x 4.6 | 11.4 | 3.8 | 425,412 |
| median.r | 1490 | 1213 | 3.1 x 5.4 | 13.1 | 4.1 | 420,406 |
| median.r | 1510 | 1193 | 3.8 x 4.5 | 13.1 | 4.1 | 409,390 |
| median.r | 1530 | 1174 | 3.0 x 6.4 | 14.8 | 4.3 | 402,379 |
| median.r | 1550 | 1154 | 4.0 x 4.5 | 13.8 | 4.2 | 395,374 |
| median.r | 1570 | 1134 | 1.9 x 6.4 | 9.2 | 3.4 | 391,376 |
| median.r | 1650 | - | 3.2 x 7.1 | 17.5 | 4.7 | 362,464 |
| median.r | 1660 | - | 2.4 x 4.3 | 8.1 | 3.2 | 384,498 |
| median.r | 1675 | - | 2.8 x 4.3 | 9.3 | 3.4 | 417,536 |
| ulnaire.r | 1354 | 1347 | 2.9 x 4.9 | 11.0 | 3.7 | 632,539 |
| ulnaire.r | 1405 | 1297 | 2.3 x 4.2 | 7.6 | 3.1 | 466,454 |
| ulnaire.r | 1420 | 1282 | 2.9 x 3.7 | 8.5 | 3.3 | 453,434 |
| ulnaire.r | 1440 | 1262 | 2.6 x 3.3 | 6.6 | 2.9 | 438,416 |
| ulnaire.r | 1460 | 1243 | 1.8 x 2.4 | 3.3 | 2.1 | 435,404 |
| ulnaire.r | 1520 | 1183 | 2.7 x 2.9 | 6.2 | 2.8 | 397,317 |
| ulnaire.r | 1530 | 1174 | 2.6 x 3.5 | 7.2 | 3.0 | 385,310 |
| ulnaire.r | 1540 | 1164 | 3.1 x 4.9 | 11.8 | 3.9 | 374,309 |
| ulnaire.r | 1560 | 1144 | 2.3 x 4.2 | 7.5 | 3.1 | 351,305 |
| ulnaire.r | 1580 | 1124 | 2.0 x 3.5 | 5.6 | 2.7 | 332,300 |
| ulnaire.r | 1640 | - | 2.4 x 4.4 | 8.4 | 3.3 | 346,446 |
| ulnaire.r | 1660 | - | 2.9 x 3.9 | 8.6 | 3.3 | 353,415 |
| ulnaire.r | 1675 | - | 2.1 x 4.5 | 7.6 | 3.1 | 391,446 |
| radial.r | 1346 | 1355 | 3.4 x 5.3 | 14.2 | 4.2 | 628,539 |
| radial.r | 1354 | 1347 | 4.3 x 5.4 | 18.3 | 4.8 | 615,533 |
| radial.r | 1360 | 1341 | 3.4 x 5.3 | 14.1 | 4.2 | 596,528 |
| radial.r | 1520 | 1183 | 3.1 x 5.5 | 13.1 | 4.1 | 260,451 |
| radial.r | 1540 | 1164 | 2.7 x 4.9 | 10.2 | 3.6 | 259,458 |
| radial.r | 1575 | 1129 | 2.5 x 4.5 | 8.9 | 3.4 | 267,464 |
| axillaire.r | 1344 | 1357 | 2.8 x 4.6 | 10.0 | 3.6 | 621,537 |
| axillaire.r | 1348 | 1353 | 1.8 x 3.7 | 5.2 | 2.6 | 601,530 |

TS, TI : troncs supérieur, inférieur ; lat, FM, post : faisceaux ; RLM, RMM : racines latérale, médiale du médian ; .l gauche, .r droite. C7 = tronc moyen à partir de 1290 environ. FM.r 1344-1346 contient sans doute déjà l'ulnaire et la racine médiale accolés. RMM.r 1354 : deux paquets en train de s'unir. T1/TI 1306-1308 et post.l 1308 : contours généreux.

### 2. Corrigé de l'obliquité (estimé)
| structure | angle | deq perpendiculaire réel | atlas (coupe perpendiculaire, ronde) |
|---|---|---|---|
| tronc supérieur g. | 43° | 4,6 | 3,5-4,4 |
| C7 / tronc moyen g. | 42° | 4,3 | 3,3-4,3 |
| C8 g. (avant fusion) | 63° | 4,5 | racines 3,5-4,2 |
| T1 / tronc inférieur g. | 70° | 5,2 | 3,8-4,5 |
| faisceau latéral g. / d. | 60° / 56° | 5,8 / 5,2 | 4,1, effilé à 2,6 g. et 2,3 d. |
| faisceau postérieur g. | 61° | 4,8 | 3,6-4,3 |
| faisceau médial d. | 45° | 5,5 | 4,1 |
| musculo-cutané, origine g. / d. | 64° / 47° | 2,9 / 2,8 | 3,4-3,6 |
| racine latérale du médian d. | 48° | 3,4 | 3,0 (début du médian) |
| médian à l'union d. | 57° | 3,5 | 3,0-3,7 |
| radial, origine g. / d. | 47° / 34° | 3,7 / 4,4 | 3,1-3,7 puis 4,5 |
| ulnaire, aisselle g. | 40° | 3,2 | 2,2-2,7 puis 3,6 |
| axillaire g. / d. | 50° / 60° | 2,1 / 2,2 | 3,6 puis 2,5-2,7 |
| médian avant-bras g. | 39° | 3,0 | 3,9 à 3,4 |
| ulnaire avant-bras g. | 37° | 2,8 | 3,3 |

### 3. Position du musculo-cutané dans le bras
Réel : écart au centre de l'humérus estimé à l'oeil sur les planches (±3 mm). Atlas : mesuré.
| côté, coupe / y | % humérus | réel : médial au centre de l'humérus | atlas |
|---|---|---|---|
| g. 1405 / 1283 | 38 | 25 mm | 15 mm médial |
| g. 1430 / 1259 | 46 | 21 mm | 3 mm LATÉRAL (y 1262) |
| g. 1455 / 1234 | 54 | 24 mm | 4 mm LATÉRAL |
| d. 1470 / 1232 | 54 | 22 mm | 4 mm LATÉRAL |
Écart à l'artère brachiale : atlas 29 à 34 mm en dehors (y 1262 à 1190) ; réel gauche, coupes 1425 à 1480 : 3 à 10 mm en dehors, 9 à 19 mm en avant.

### 4. Division des faisceaux
- Droite, disposition classique : faisceau latéral = un ruban devant l'artère (1344-1346) ; partagé en entier en musculo-cutané et racine latérale (1348-1352) ; union du médian devant l'artère (1356-1360). Musculo-cutané dans le coraco-brachial vers 1358-1362.
- Gauche : même partage vers 1320-1326 ; faisceau postérieur partagé en axillaire et radial vers 1318-1326 ; musculo-cutané dans le muscle vers 1334-1338.
- Variante à gauche, à ne pas copier : racine médiale derrière l'artère, seconde racine latérale unie vers 1390-1396, médian croisant derrière l'artère.

### 5. Contours rejetés (mal posés ou graisse comprise)
median.l 1420; median.l 1440; median.l 1550; TS.l 1270; C7.l 1270; radial.l 1328; RMM.l 1328; radial.l 1480; radial.l 1540; radial.l 1560; median.l 1600; ulnaire.l 1660; median.r 1360; ulnaire.r 1346; median.r 1420; median.r 1440; ulnaire.r 1510; FM.l 1324; median.l 1580; median.l 1655.

Non mesurables : côté droit 1326-1342 et 1362-1400 (nerfs effilochés), musculo-cutané sous 1500, nerfs de l'avant-bras sous 1700 environ.

---

## Fémoral, tibial, fibulaire commun : coupes réelles (Visible Human, homme) contre atlas (main 2a74eb2)
Coupes : Courtesy of the U.S. National Library of Medicine. D = droite, G = gauche du sujet. Relevé en lecture seule.

### Méthode
- Coupes lues : 1732-2132, puis tous les 5 à 10 mm jusqu'à 2870, et de 2 à 5 mm au col de la fibula et à la cheville. Tous les fichiers s'ouvrent, mais 2424, 2425, 2430 et 2435 sont des images noires à la source (2422 et 2438 sont bonnes) : trou d'environ 15 mm sous l'arcade du soléaire.
- Réel : axes lus à l'oeil sur les images agrandies, 1 px = 0,33 mm, erreur +-1 mm ; non corrigés de l'obliquité (faible, le petit axe est sûr).
- Atlas : axes de Feret, section ramenée perpendiculaire au nerf (m.py) ; vides et pénétrations dans le plan horizontal, bord à bord (sweep.py, tous les 3 mm, dedans si les 4 rayons concordent : les maillages ouverts ne comptent pas).
- Alignement : hanche et cuisse y = 884 - 0,931 (n - 1853,5) ; sous le genou y = 418 - 0,885 (n - 2347).
  Repères : sommet de la fibula 2347 = y 418 ; interligne latéral environ 2335-2338 = y 430 (426 calculé, 433 par la formule de cuisse) ; dôme du talus 2726 = y 85 (82,6 calculé). Erreur +-5 mm.

### Fémoral
| coupe | y | réel D | réel G |
|---|---|---|---|
| 1732 | 997 | déjà un faisceau, entre le gros du psoas et un petit chef postérieur | idem |
| 1775 | 957 | 11 x 3,5, couvert en arrière par ce chef | même place |
| 1790 | 943 | 11 x 4, sort au bord latéral | dans la gouttière |
| 1805-1822 | 929-913 | 12 x 3, au fond de la gouttière psoas-iliaque | 11,5 x 4 |
| 1850 | 887 | 9 x 2 | 11,5 x 3 |
| 1862 | 876 | 9 x 2, artère à 1 mm (centres 9 mm) | 13 x 2,5, artère à 5 mm (centres 14 mm) |
| 1876 | 863 | 10 x 2,7, artère à 4 mm | 12,5 x 3,3, artère à 4 mm |
| 1896 | 844 | 8 x 6, artère à 4 mm | 9 x 6, artère à 3 mm |
| 1904-1912 | 837-830 | fascicules écartés | idem |
| 1930-1945 | 813-799 | rameaux seulement | rameaux seulement |

Atlas (D et G) : 4,8 x 4,8 de y 957 à 780. Artère, vide bord à bord : y 890-876 14 mm, y 860 10-11,5, y 850 9, y 844 7-8, y 835 6-7. Vide devant l'iliaque : 1,2 à y 887, 2,6 à y 880, 3,7 à y 870, 2,1 à y 860, 4,8 à y 850. Contact avec le psoas ou l'iliaque de y 945 à 895 ; dans le psoas jusqu'à 3,3 mm vers y 984-957 (attendu : racines). Rameaux détachés vers y 865 ; tronc ensuite inchangé jusqu'à y 780.
Dans l'atlas psoas et iliaque sont écartés de 7 à 10 mm à y 957 ; le réel est tassé.

### Division du sciatique et tibial
- Réel : un fascicule fibulaire distinct dès 2190-2200 (y 571-561) des deux côtés, encore accolé (1 mm) ; écart 3 mm vers 2240 G (y 524), 4,5-5,5 mm à 2280 (y 487), 10 mm à 2290-2300.
- Atlas : tibial à partir de y 557, fibulaire de y 548, vide 0-1,5 mm jusqu'à y 500, 7,8 à y 487. Le tronc sciatique continue jusqu'à y 518 G / 525 D, à l'intérieur ou contre ses deux branches.
| coupe | y | tibial réel | atlas |
|---|---|---|---|
| 2230-2260 | 533-505 | 5 x 7-8 | 5,7-5,9 rond |
| 2280 | 487 | D 4,3 x 8 ; G 5,5 x 8 | 5,7 |
| 2300 | 468 | G 3 x 9, veine à 1-2 mm ; D veine à 2-3 mm | 5,6, veine à 7 G, 11 D |
| 2310-2335 | 451-429 | 3-4 x 8, collé à la veine, artère devant la veine | veine à 8 (y 450), 4-5 (y 442), 1,3 (y 437), 0,3 (y 428) |
| 2345 | 420 | D 4 x 3,3 ; G 5 x 5, collé à la veine | 5,1-5,3 |
| 2365 | 402 | 7 x 3, médial à l'artère de 5-6 mm | 5, pile derrière l'artère (0 mm) |
| 2375 | 393 | médial à l'artère de 8-10 mm | médial de 1 mm |
| 2395-2415 | 376-358 | 4,5 x 4,5, dans la graisse de l'arcade, médial aux vaisseaux, hors du soléaire | dans le soléaire de y 371 à 350, 7,4 mm au plus à y 362 |
| 2440 | 336 | 6 x 5 D, 6,5 x 3,5 G, croise les vaisseaux en arrière | 4,8 ; croise aussi en arrière |
| 2460-2480 | 318-300 | 7 x 3, vaisseaux au contact, muscles au contact | 4,6 ; artère à 5-7, soléaire à 2-2,5, tibial postérieur à 4 (y 318) |
| 2560-2620 | 230-176 | 5-6,5 x 4 | 3,9-4,2 ; long fléchisseur de l'hallux pénétré de 2,1 au plus (y 197) |
| 2710-2720 | 97-88 | 4 x 4, contre le long fléchisseur de l'hallux, vaisseaux en dedans et devant | 3,6 ; même place ; pénétration du même muscle 1 mm |
| 2735-2745 | 75-66 | se divise en plantaires | finit à y 58 |

### Fibulaire commun, profond, superficiel
| coupe | y | réel | atlas |
|---|---|---|---|
| 2290 | 478 | 2,6 x 4 | 4,0 |
| 2305 | 463 | G 3 x 4,5 ; D 2,6 x 6,5, entre biceps et chef latéral du gastrocnémien | 4,0, même sillon |
| 2320-2340 | 442-424 | 2,6 x 4,6 puis 2 x 6 | 3,9 |
| 2350 | 415 | 2,6 x 5-8 | 3,8 |
| 2378 | 390 | 5 x 2,6, deux faisceaux, à 3-4 mm de l'os | 3,5, à 4 mm |
| 2386-2398 | 383-373 | deux faisceaux dans la graisse, à 3-5 mm de l'os | deux nerfs contre l'os, 0,8 à 1,1 mm dedans |
| 2402-2422 | 369-352 | profond encore sur la face latérale, G à 1-1,7 mm de l'os | déjà en avant de l'os, 7 à 13 mm |
| 2438-2440 | 337-336 | passé en avant, avec les vaisseaux tibiaux antérieurs sur la membrane | à 1,5 mm de l'artère |
Division réelle à 31-39 mm sous le sommet de la fibula, atlas 31-34 mm.
Les deux branches font moins de 2 mm vers 2407 (G) : suivi arrêté pour le superficiel vers 2422. Le profond n'est pas séparable des vaisseaux un par un après 2440.
Pénétrations atlas : long biceps par le fibulaire commun 3,8 D (y 529), 1,7 G (y 532) ; par le tibial G 2,0 (y 533) ; semi-membraneux par le tibial D 1,2 (y 533) ; superficiel dans le court fibulaire 2,0-2,2 (y 233) ; profond dans le long extenseur des orteils 4,5-4,7 (y 373), attendu (il le traverse).

### Doutes
- Chef postérieur du psoas derrière le fémoral, présent des deux côtés : variante possible, ne pas copier.
- Sur 2365-2395 le bord du nerf se confond avec les fibres blanchâtres de l'arcade du soléaire : position sûre, axes douteux. Hauteur du bord de l'arcade estimée vers 2365-2385.
- Veines vides ou gonflées par la congélation, corps couché, mollet aplati : les écarts nerf-veine de 1 à 3 mm ne prouvent rien.
- Muscle profond de la jambe : environ 36 x 25 mm à l'oeil à 2460 G, contre 24 x 21 pour le tibial postérieur de l'atlas ; un autre muscle peut être compris dans la mesure réelle.

---

## Nerf vague (X) : coupes du Visible Human (homme) contre l'atlas
Coupes : Courtesy of the U.S. National Library of Medicine. Dos en haut, gauche de l'image = droite du sujet, 0,33 mm/px, 1 mm par coupe.
Atlas : géométrie extraite avec `?calcul`, qualité Détaillée, viscères compris, dépôt 2a74eb2. x>0 gauche, z avant, mm.

### Repères
| repère | coupe | atlas y |
|---|---|---|
| fourche carotidienne D / G | 1238 / 1247 | 1477 (1475 à 1488) |
| crosse, haut / bas | 1349 / 1371 | 1397 / 1355 |
| bifurcation trachéale | 1377 | 1358 |
| hiatus / cardia | 1498 / 1506 | 1222 / 1200 |
De la fourche à la bifurcation : 135 mm réels, 119 mm dans l'atlas. Bifurcation-cardia : 130 contre 158.

### Trajet réel suivi (pixels, à l'œil sur images agrandies)
Droite : 1200 (886,580) ; 1216 (884,582) ; 1246 (896,592) ; 1258 (888,596) ; 1270 (891,596) ; 1286 (902,597) ; 1294 (905,600) ; 1302 (910,599) ; 1312 (915,591) ; 1316 (919,585) ; 1318 (923,583) ; 1324 (937,568) ; 1332 (952,553) ; 1340 (962,537) ; 1350 (969,512) ; 1358 (969,495) ; 1366 (985,484) ; 1372 (982,479). Étalé puis perdu entre 1374 et 1380. Tronçon 1326-1360 mince, contre la plèvre : identification probable, pas certaine.
Gauche : 1200 (1112,580) ; 1216 (1120,587) ; 1246 (1128,588) ; 1258 (1114,590) ; 1276 (1112,590) ; 1286 (1113,592) ; 1294 (1107,592) ; 1302 (1099,586) ; 1312 (1087,583) ; 1322 (1077,569) ; 1328 (1075,561) ; 1336 (1077,551) ; 1344 (1080,541) ; 1350 (1080,535) ; 1360 (1093,518) ; 1364 (1111,512) ; 1370 (1111,500) ; 1374 (1108,489) ; 1382 (1107,473) ; 1390 (1105,465) ; 1396 (1090,462) ; 1402 (1091,461). Perdu entre 1404 et 1408 (tissu ponctué : plexus probable). 1376-1380 : gêné par un petit vaisseau.
Au-dessus de 1200 : place seulement probable (tissu gris derrière la carotide interne). Foramen jugulaire non établi.
De 1380 (D) et 1406 (G) à 1522 : aucun tronc vagal reconnu avec certitude ; oesophage distendu par endroits.

### Axes réels (mm, contour à l'œil, +- 0,5)
G : 1276 4,0x2,0 ; 1286 3,6x2,0 ; 1294 4,0x1,8 ; 1312 3,0x1,5 ; 1322 3,0x2,0 ; 1328 2,6x2,6 ; 1336 2,6x2,3 ; 1344 2,3x1,7 ; 1350 4,0x2,1 ; 1360 4,0x2,3 ; 1390 2,6x2,6
D : 1294 4,0x2,6 ; 1302 3,6x3,0 ; 1316 3,0x2,0 ; 1324 2,3x1,3 ; 1332 2,3x1,3 ; 1350 3,0x1,3 ; 1366 4,3x2,0

### Atlas, mesuré
Axes : 2,3 à 2,8 x 2,2 à 2,7 au cou ; au thorax D 2,3 à 3,2 x 2,1 à 2,5 ; G 2,2 à 3,2 x 2,0 à 2,2, puis 1,5 à y 1340 et 0,9 au bout.
Bout du vague gauche : (10, 1329,6, -24,6), 1,7 mm de l'oesophage, soit 26 mm sous le bas de la crosse et 28 mm sous la bifurcation.
Dessous : aucune structure de plexus oesophagien ni de tronc vagal dans l'index ; seul le vague droit continue (tronc jusqu'à y 1209, rameaux jusqu'à 1106).

Pénétrations (section horizontale, tous les 2 mm ; part = part de la section du nerf dans la structure ; profondeur = du bord du nerf) :
| côté | structure | y | pire |
|---|---|---|---|
| D | diaphragme | 1229 à 1213 | 100 %, 5,8 mm, y 1221 |
| D | scalène antérieur | 1479 à 1461 | 100 %, 2,6 mm, y 1475 |
| G | scalène antérieur | 1477 à 1465 | 100 %, 2,3 mm, y 1475 |
| D | scalène moyen | 1497 à 1483 | 84 %, 2,0 mm, y 1487 |
| G | scalène moyen | 1497 à 1485 | 73 %, 1,6 mm, y 1487 |
| D | oreillette gauche | 1297 à 1291 | 44 %, 1,1 mm, y 1293 |
| D | oesophage | 1335 à 1215 | 21 %, 0,8 mm |
| G | crosse de l'aorte | 1391 à 1389 | 26 %, 0,8 mm |
| G | bronche principale | 1349 à 1347 | 35 %, 0,7 mm |
Écartés comme artefacts de maillage ouvert : bronche principale D (y 1373 à 1369), veine subclavière G, artère thyroïdienne inférieure G.

Récurrents : atlas, départ G vers y 1370 à 1360, D vers y 1406. Réel : filet possible à gauche en 1364 (1105,523), non confirmé ; droit non vu.
