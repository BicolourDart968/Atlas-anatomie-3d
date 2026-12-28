# ms-bas (avant-bras et main, 27 vaisseaux) : état à la reprise

Coordonnées en mm, côté gauche (x vers le dehors, y vers le haut, z vers l'avant). Rien n'a été mesuré à droite.

## Où on en est
- **Les fiches actuelles n'ont jamais été calculées.** `deplacements/ms-bas.npz` vient d'une version précédente (gauche seule). Premier geste : `refaire.py DOSSIER ms-bas`, puis mesurer et regarder.
- Avant (`--formes --sans`, gauche) : 3 conformes sur 27, 195 règles de forme sur 268.
- Premier calcul (gauche, fiches précédentes, sans le champ `libre`) : 2 conformes sur 27, 496 règles sur 568, 72 écarts. Les deux totaux ne se comparent pas : le second compte aussi les règles de trajet.
- Vu seulement en coupes horizontales (y 1086 à 905). Aucune image 3D d'après n'a été faite ; main et poignet jamais regardés après calcul.

## Bon après le premier calcul (bouts et mesures, avant-bras aussi en coupe)
- Artère ulnaire : sortie du canal carpien, arrive au canal ulnaire en (249,858,32).
- Radiale dans le sillon du brachio-radial ; veines radiales près d'elle ; interosseuse postérieure entre les deux plans d'extenseurs, prolongée jusqu'au dos du carpe (elle finissait dans le vide en (252,904,3)).
- Récurrente ulnaire : conforme, naît de l'ulnaire. Métacarpiennes palmaires : 4 bouts libres rattachés aux digitales communes.
- Arcades superficielles (artère, veine) ramenées de z 24-28 à z 37-40, devant les tendons.

## Défauts du premier calcul, et ce que les nouvelles fiches tentent (non vérifié)
- Digitales propres, tube du bord ulnaire du pouce : demi-tour de 137° en (293,831,42), 2 points dans trapèze et 1er métacarpien. Il était repoussé par le thénar : `traverse` ajouté. Même cause pour le bord radial.
- Artère principale du pouce : bout libre (321,799,58) ; seconde `origine` ajoutée vers les digitales propres.
- Arcade veineuse superficielle : coude de 108° en (249,814,40). Rameau carpien dorsal : 108° en (255,861,9), l'arcade dorsale ayant été tirée de y 838 à 852 par l'interosseuse postérieure. Lignes entières posées.
- Interosseuse antérieure : 9 points dans le fléchisseur profond (3,6 mm), 2 dans le radius (0,4 mm). Ce muscle est collé à la membrane dans le modèle ; nouvelle ligne dans la fente avec le long fléchisseur du pouce (250,970,-7.6). S'il reste un écart, c'est sans doute une limite du modèle.
- Veines ulnaires : dans l'artère vers (223,981,1) et (223,961,-1), 9 points dans les muscles. Nouvelle ligne en dehors de l'artère.
- Artère ulnaire : coude de 57° en (229,1087,-12).

## Défauts sans correction écrite
- Veines radiales : 5 points dans le rond pronateur (3,1 mm), coude de 55° en (238,1047,-5).
- Récurrente interosseuse : 1 point dans l'anconé, 1 dans l'extenseur ulnaire (1,2-1,3 mm). Extenseur de l'index : 2 points de l'interosseuse postérieure (1,9 mm).
- Récurrente radiale : deux règles `cote` à 77 et 66 %, sans doute écrites trop larges ; le tracé d'origine était juste.
- Os, 1 point chacun : digitale dorsale (P1 de l'index, 0,6), métacarpiennes dorsales (hamatum 0,6, capitatum 0,3), arcade profonde (2e métacarpien 0,2).
- Raccords : veines digitales dorsales et palmaires vers (326,772,68), (263,718,89), (226,737,74), axes à 1,3-2 mm ; 1re métacarpienne dorsale (295,813,21), 2,5 mm.
- Veine médiane du coude : bouts (194,1122,-15) et (238,1104,-3) comptés libres après la pose d'autres régions ; à revoir avec ms-haut. Doit rester devant le fascia antébrachial.
- Arcades : la règle `pli` exige une corde de 30 mm presque droite (0,8). Une arcade en U ne peut pas la tenir (0,72 à 0,79 mesurés). Je n'ai pas mis de `limites` : à écrire seulement quand le coude seul est bon.

## Nerfs
Position provisoire ici : ils sont dans `libre`, on ne dévie pas un vaisseau pour eux. Contacts au premier calcul : 10 vaisseaux sur 27, surtout interosseuse postérieure (9 points sur la branche profonde du radial) et artère ulnaire (5). Retirer `libre` quand les nerfs seront fixés.

## Essais qui ont échoué
- Points `passe` sans fenêtre sur une ligne trop longue : le surplus se replie en épingle. D'où `ou: {soi: [a, b]}`, qui répartit les nœuds le long de la ligne.
- `origine` vers un tronc éloigné sans déclarer les muscles traversés : le bout est repoussé et fait demi-tour.

## Défauts d'outil
- `libre` désactive la règle `couvert` de l'audit : la mesurer sur une copie des fiches sans ce champ.
- Si B a A pour `origine`, l'attache du modèle de A vers B est ignorée : le bout de A devient libre (cas de l'artère principale du pouce). Déclarer aussi B en `origine` de A.
- `origine` prend le bout libre le plus proche : avec plusieurs entrées, vérifier lequel a été pris.

## Noms
Aucun vaisseau mal nommé repéré. « Flexor retinaculum of wrist » est dans le modèle une bande superficielle qui entoure le poignet, devant le pisiforme : elle tient lieu de ligament carpien palmaire, l'artère ulnaire passe dessous. « Palmaris longus muscle » contient l'aponévrose palmaire.
