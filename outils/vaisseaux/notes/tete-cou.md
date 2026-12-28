# tete-cou : où en est la région (28 décembre 2026)

`regles/tete-cou.json` a une fiche pour chacun des 59 vaisseaux. Un seul calcul de toute la région a été fait avec elles, et **aucune image
n'a été regardée depuis** (seule la jugulaire interne, seule, l'avait été avant). Coordonnées en mm, côté gauche ; le droit est presque pareil.

## Scores mesurés
- Départ, sans fiche (`--formes`, forme et contacts seulement) : 5 vaisseaux conformes sur 59 à gauche, 4 sur 57 à droite.
- Premier calcul avec fiches : 11 sur 59 à gauche, 15 sur 57 à droite ; 1724 règles sur 1940. Les deux comptes n'ont pas les mêmes règles.
- Écarts qui restent : raccord 49, pli 30, muscle 29, cote 29, fin 16, couvert 14, vaisseau 12, os 10, passe 10, sous 8, croise 3.
- **Quatre fiches changées après ce calcul, donc jamais essayées** : veine thyroïdienne supérieure, artère du canal ptérygoïdien, artère
  cervicale transverse (`fin` : un des trois muscles suffit) ; et la jugulaire interne en dépend.

## À refaire en premier
- **Jugulaire interne** : ses propres points sont bons, mais ce calcul l'a déformée : coude de 147° en (22, 1478, 11). Cause : l'outil a
  attaché à la jugulaire le bout thyroïdien de la veine thyroïdienne supérieure, au lieu de l'autre. La fiche de cette veine fixe maintenant
  d'abord le bout de la glande. Vérifier que la jugulaire ne fait plus de coude avant tout le reste.
- **Artère du canal ptérygoïdien** : tirée à y 1557 par une règle fausse (ôtée), avec les branches nasales (jusqu'à 22 mm). Attendue vers y 1571-1576.

## Ce qui tient
- Carotide externe : passe en dedans du digastrique et du stylo-hyoïdien (elle était en dehors) ; tous ses `passe` tiennent à gauche.
- Artère cervicale profonde : entre semi-épineux de la tête et du cou (elle montait dans le trapèze) ; reste 2 points, 1,6 mm, en (29, 1454, -39).
- Tronc thyro-cervical et artère vertébrale naissent de la subclavière (ils partaient de la thoracique interne).
- Méningée moyenne, infra-orbitaire, palatine, faciale transverse, buccale, labiales supérieures, thyroïdienne supérieure : conformes des deux côtés.
- Bifurcation carotidienne du modèle à y 1486, soit C5 (accepté par S p.275 ; C3-C4 chez d'autres). Laissée en place.

## Défauts restants
- Thyroïdienne inférieure : à 1,5 mm de la glande, coude 54° en (29, 1457, -2) ; à droite elle ne passe pas derrière la carotide (3 `passe` à 6-11 mm),
  la carotide commune droite étant plus en avant : lui donner ses propres points (`seul: "r"`).
- Cervicale ascendante : scalène antérieur 1,4 mm en (26, 1471, -5) et (26, 1485, -6), nerf phrénique en (27, 1503, -5).
- Cervicale transverse : dans le scalène antérieur (2,4 mm) en (43, 1434, 6) ; coude 79° en (51, 1464, -2).
- Artère et veine faciales : platysma 1,9 mm sous la mandibule, vers (37, 1513, 49) et (38, 1513, 46) ; coude vrai en (34, 1508, 41).
- Submentale, artère : coude 92° en (17, 1498, 59) ; veine : 15 points sur 20 dans le platysma (1,7 mm).
- Veines labiales inférieures : mandibule 2,2 mm vers (26, 1509, 56) et (11, 1499, 68).
- Pharyngienne ascendante : coude 88° en (28, 1548, 22), stylo-pharyngien en (25, 1532, 14).
- Occipitale : naît trop haut, (43, 1553, 4), au lieu du bord inférieur du digastrique ; sterno-cléido-mastoïdien 1,4 mm vers (54, 1570, -36).
- Temporale superficielle : coude 72° en (66, 1641, 17) ; ses petits rameaux suivent mal (raccords à 1-2 mm).
- Maxillaire : un morceau détaché, coude 85° en (30, 1571, 42), rameaux dentaires mal raccordés (26 à 28, 1549 à 1560, 48 à 56).
- Branches nasales latérales : coude de 150° en (6, 1584, 72), à découper en deux trajets.
- Vertébrale : coude 76° en (18, 1553, -27) sur l'atlas, vrai coude ; seule la sinuosité dépasse. Veine vertébrale dans la jugulaire en (27, 1411, 17).
- Jugulaire antérieure : coude 60° en (8, 1425, 25). Linguale, veine : à 3 mm de la langue. Carotides communes, veine vertébrale : règles à compléter (`couvert`).
- Nerfs du cou (IX, XI, phrénique, grand auriculaire) : contacts notés, trajets provisoires, à ne pas éviter en déformant un vaisseau.

## Ce qui a échoué, ce qui marche
- Corriger la jugulaire par `cote` seul : elle s'enroule autour de la carotide. Marche : obstacles à franchir dans `libre`, un `passe` tous
  les 6 mm (`d` 2, `poids` 30) et `poids` 0,3 à 0,5 sur `cote` et `sous`.
- Points de la jugulaire à y 1532-1538 trop en avant : ils tombent dans le digastrique ; (36.2, 1531, -3.4) et (35.5, 1536, -5) l'évitent.
- `passe` ne vise que le tronc : une petite branche ne se guide pas ainsi, sauf avec `toutes`.

## Défauts d'outil
- `raccord` accuse un tronc d'être plus gros que sa branche : carotide commune (30, 1489, 0) « dans » la carotide externe, rayons 4,0 et 3,3 ;
  de même carotide externe et temporale, alvéolaire inférieure et mentonnière.
- `origine` avec `pres` : le bout attaché est le plus proche du tronc dans le modèle, pas de `pres` (cause du coude de la jugulaire).
- L'artère suprascapulaire (`ms-haut`) part du tronc thyro-cervical, qui a bougé : la recalculer après cette région.

## Noms douteux dans le modèle (à ne pas renommer)
- « Artery of pterygoid canal » a le trajet de l'artère sphéno-palatine. Une partie de « Ascending pharyngeal artery », née de la faciale en
  (35, 1522, 14), a celui de la palatine ascendante. « Spinalis capitis muscle » occupe la place du semi-épineux de la tête.
