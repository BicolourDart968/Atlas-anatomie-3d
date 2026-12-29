# ms-haut (axillaires au coude, 30 vaisseaux) : où en est la région (29 décembre 2026)

Coordonnées en mm, x positif des deux côtés. Les deux côtés ont été calculés et mesurés avec les règles de ce dossier, après `tete-cou`,
puis regardés (aisselle, épaule, thorax latéral, scapula, coude ; gauche et droite, sous plusieurs angles).

## Scores

| | sans correction | fiches de départ | maintenant |
|---|---|---|---|
| gauche, vaisseaux conformes | 1 / 30 | 3 / 30 | 7 / 30 |
| gauche, règles tenues | 567 / 933 | 798 / 933 | 899 / 940 |
| droite, vaisseaux conformes | 1 / 30 | 2 / 30 | 7 / 30 |
| droite, règles tenues | 564 / 933 | 763 / 933 | 897 / 940 |

Écarts restants : 41 à gauche, dont 23 expliqués par une `limite` ; 43 à droite, dont 22. Beaucoup de vaisseaux ne sont pas conformes à cause
d'un contact avec un nerf provisoire, qui compte comme un écart expliqué.

## Points signalés par le propriétaire
- **Basilique et axillaire** : même axe et même calibre au raccord, sans marche à l'image, des deux côtés ; le coude de 59° en
  (141, 1330, -6) a disparu, et avec lui les ondulations de l'axillaire.
- **Thoracique latérale (veine)** : tronc rond, le pli de 153° en (121, 1100, 48) a disparu, des deux côtés. Elle naît de l'axillaire en
  (130, 1362, -10) ; la thoraco-épigastrique y est attachée (raccord à 1,1 mm). Reste un contact d'un point avec le nerf ulnaire provisoire.

## Autres défauts graves corrigés
- Brachiale au coude, profonde du bras et collatérales ulnaires : remises sur leur trajet, sans point dans l'humérus.
- Suprascapulaires : reprises depuis le nouveau tronc thyro-cervical, devant le scalène antérieur, puis autour de l'épine.
- Circonflexes scapulaires et humérales : boucles arrondies ; plus de bout libre, sauf le rameau droit cité plus bas.
- Cervicale transverse, branche profonde : sortie du trapèze et raccordée à son tronc.

## Ce qui reste
- Veines brachiales : 3,0 à 3,9 mm à côté de trois de leurs points ; raccord avec la basilique à 1,9 mm ; petit angle visible devant l'artère au
  coude, vers (225, 1094, -5).
- Brachiale : petite marche au départ de la radiale et de l'ulnaire, qui sont dans `ms-bas`.
- Circonflexe humérale antérieure : artère et veine dans les chefs du biceps (3 et 4 points, 1,7 mm) ; à droite, bout libre du rameau ascendant en
  (169, 1407, -19).
- Circonflexe humérale postérieure, artère : 84 % du bon côté du col (90 demandés), tube irrégulier en (199, 1363, -32), vu anguleux de profil.
- Collatérale moyenne : 3,8 mm à côté d'un point. Circonflexe scapulaire : 2 sections irrégulières en (141, 1364, -53).
- Cervicale transverse superficielle : coude de 54° en (68, 1270, -95) ; elle descend puis remonte, forme douteuse. À droite, 7e côte touchée (0,7 mm).
- Branche profonde : un rameau très fin est à 2,6 mm de son tronc en (65, 1391, -87).

## Écarts mis en `limite` (géométrie du modèle)
- Chef latéral du triceps collé à l'humérus : pas de place pour la profonde du bras et la collatérale moyenne.
- Premier faisceau du dentelé antérieur sur la fin de la subclavière (autre région) ; trapèze qui déborde sur la fosse supra-épineuse.
- Demi-tours réels : circonflexes scapulaires (80°), artère suprascapulaire au tour de l'épine (87°, serré), réunion en U des veines brachiales.

## Contacts avec les nerfs du bras (position provisoire)
Aucun vaisseau déformé pour eux. Contacts en `limites`, à lever côté nerf : médian, ulnaire, radial, troncs et faisceaux du plexus.

## Vaisseaux d'autres régions qui gênent
- Coude : récurrentes ulnaire et radiale à angles vifs, veine médiane du coude et ses raccords (`ms-bas`). Aisselle : fin de la subclavière.

## Outils
- Une branche est liée à un nœud de son tronc, pas à une hauteur : si le tronc change de longueur, elle glisse.
- `pli` lit la réunion des deux veines brachiales comme un coude. Une `origine` avec `pres` sur la thoracique latérale casse
  le calcul de la région (826 règles tenues au lieu de 899) : garder `par`.

## Modèle : noms et doublons (à ne pas renommer)
- « Lateral thoracic vein » contient sous y 1238 le tracé de la thoraco-épigastrique (62 points confondus) et trois rameaux de paroi.
- « Thoracodorsal vein » est tout devant (z +6 à +22), sur le trajet d'une thoracique ; le second morceau de « Subscapular vein » suit le vrai trajet thoracodorsal.
- « Brachial artery » commence en (136, 1365, -13), bien au-dessus du bord inférieur du grand rond (y 1309 environ).

## Reprise à la réunion des régions (29 décembre 2026)
Cervicale transverse superficielle : l'épingle à cheveux est ôtée, l'artère descend seulement, le long du bord médial de la scapula. Regardée à gauche ; la région passe de 9 à 15 vaisseaux conformes sur 60.

## Après les nerfs définitifs (29 décembre 2026)
Les nerfs du bras étaient en `libre`, car provisoires : les vaisseaux les traversaient. Ils sont maintenant des obstacles, sauf pour l'artère axillaire, serrée entre les faisceaux : l'en écarter la plie à 50°.
- Veine axillaire et haut de la basilique : écartées de l'artère, le faisceau médial et le cutané médial de l'avant-bras passent entre les deux. Artère brachiale : en dehors du nerf médian au coude. Veines brachiales : une de chaque côté de l'artère. Les branches suivent leur tronc.
- Points de passage marqués `modèle` : la ligne la plus proche du modèle qui évite nerfs, artère, muscles et os. Ce n'est pas une source de cours ; seul le côté (veine médiale et un peu antérieure, R p. 23) en a une.
- Points dans un nerf, deux côtés : 175, puis 11. Regardé à gauche, de face et de côté ; droite mesurée seulement.
- Reste : artère brachiale jusqu'à 3,2 mm dans le bord du grand dorsal (3 points à gauche, 5 à droite), artère collatérale ulnaire inférieure 2 mm dans le brachial.
