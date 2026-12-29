# tete-cou : où en est la région (29 décembre 2026)

59 vaisseaux à gauche, 57 à droite. Coordonnées en mm, x positif des deux côtés. Les deux côtés ont été calculés et mesurés avec les
règles de ce dossier, puis regardés (cou, visage, base du cou, bifurcation, tempe et nuque ; gauche et droite, face, profil et arrière).

## Scores

| | sans correction | fiches de départ | maintenant |
|---|---|---|---|
| gauche, vaisseaux conformes | 0 / 59 | 16 / 59 | 25 / 59 |
| gauche, règles tenues | 703 / 1004 | 906 / 1003 | 965 / 1029 |
| droite, vaisseaux conformes | 0 / 57 | 16 / 57 | 23 / 57 |
| droite, règles tenues | 666 / 968 | 872 / 967 | 928 / 989 |

Écarts restants : 64 à gauche, dont 21 expliqués par une `limite` ; 61 à droite, dont 22. Le nombre de règles a changé (points ajoutés).

## Défauts graves corrigés
- **Jugulaire interne** : plus de repli à la base du crâne, à droite comme à gauche ; le haut finit en (32,6, 1572, -15) sur le sinus pétreux
  inférieur. Écart à la ligne de `jugulaire.md` (y 1470 à 1540, 36 points par côté) : 0,75 mm au plus à gauche, 0,77 à droite. Le fichier reste valable.
- Bifurcation carotidienne : la commune finit sous l'interne et l'externe, sans bout ouvert. Reste un léger ressaut de calibre (4 contre 3,3).
- Veine thyroïdienne supérieure : la boucle est ôtée, le vaisseau va droit de la glande à la jugulaire.
- Artère cervicale transverse : ses deux tronçons et sa branche profonde, qui flottaient, sont raccordés ; elle ne traverse plus le scalène antérieur.
- Veines faciale, faciale commune, rétromandibulaire, labiales et submentale raccordées ; petit rameau frontal de la temporale raccordé.

## Ce qui reste
- Temporale superficielle : 4 petits rameaux raccordés à 1-1,3 mm près ; veines : bout à 4,6 mm de l'aponévrose épicrânienne, `couvert` 71 %.
- Occipitale : 4 points dans le sterno-cléido-mastoïdien (1,6 mm), 2 dans le temporal (0,7) ; un petit morceau de sa veine et un de l'angulaire sont détachés.
- Veines labiales inférieures : elles s'arrêtent 2 mm avant de se rejoindre au menton ; coude de 69° en (15, 1509, 79).
- Cervicale transverse : coude de 56° en (46, 1438, 7), au croisement du scalène, visible de face.
- Artère faciale : coude de 42° en (37, 1511, 50), sous la mandibule. Carotide externe : 66 % sous le digastrique (90 demandés).
- Jugulaire externe : 88 % sur le sterno-cléido-mastoïdien (90 demandés), à gauche ; légère ondulation vers y 1465-1490.
- Raccords mal ajustés : pharyngienne ascendante (2,2 mm), maxillaire et infra-orbitaire (2,6), nasales, angulaire (1 à 1,5).
- Contacts courts : vertèbre C4 et veine vertébrale (1,1 mm), cervicale profonde (1,5), veine maxillaire (1,7), temporale profonde (1,4), mandibule (0,2).
- Artère du canal ptérygoïdien (rameau) : 57 % sur la cloison (70 demandés). Cervicale ascendante droite : 3,1 et 3,2 mm de ses points.

## Écarts mis en `limite` (géométrie du modèle)
- Platysma collé à la mandibule et épais jusqu'à 10 mm dessous : vaisseaux faciaux, submentaux et labiaux. Il manque devant la jugulaire externe, y 1489-1520.
- Glande submandibulaire petite et en dedans : l'artère faciale la contourne par l'arrière et le dehors.
- Occipitale : l'os le plus proche est la partie pétreuse, en dedans d'elle ; elle est bien en dedans du processus mastoïde.
- Cervicale transverse et thyroïdienne supérieure (veine) : la fenêtre de la règle prend aussi un tronçon qui n'est plus devant le scalène ou la carotide.
- Boucle de la vertébrale sur l'atlas : vraie. Rameau alvéolaire de la maxillaire et rameau mentonnier : ils partent à angle droit.
- **Nerfs du cou provisoires** : aucun vaisseau déformé pour eux, contacts avec IX, XI, phrénique et grand auriculaire à lever côté nerf.

## Choix à relire
- Bifurcation laissée à y 1486 (C5). Règles ajoutées sur la foi de Gray pour `couvert`, `A Gray` sans page lue.
- Veine vertébrale : longe l'artère jusqu'à y 1540, entre dans le foramen de l'atlas (y 1538-1550), et naît contre les muscles obliques (y 1550-1566).

## Défauts d'outil
- `raccord` accuse un tronc plus gros que sa branche : commune et externe, alvéolaire inférieure et mentonnière. Une fiche médiane
  (« Right common carotid artery ») est aussi mesurée à gauche : `cote` 83 % à gauche, rien à droite.
- `depart` : `pres` est comparé après le déplacement des tubes précédents ; un petit tube peut en prendre un autre.
- Le calcul lit `deplacements/cerveau.npz` (carotide interne) : sans ce fichier, la bifurcation paraît cassée. Calculer `cerveau` avant.

## Noms douteux dans le modèle (à ne pas renommer)
- « Artery of pterygoid canal » a le trajet de l'artère sphéno-palatine. Une partie de « Ascending pharyngeal artery », née de la faciale en
  (35, 1522, 14), a celui de la palatine ascendante. « Spinalis capitis muscle » occupe la place du semi-épineux de la tête.

## Après les nerfs définitifs (29 décembre 2026)
Les nerfs du cou sont maintenant des obstacles, sauf pour la jugulaire interne et la carotide externe : essayé, cela mettait la jugulaire dans le sterno-cléido-mastoïdien (14 points, 2,7 mm). Reste donc le nerf accessoire (XI) contre la jugulaire, 5 points de chaque côté : la place manque entre la veine et le muscle.
