# jambe-pied : état au 28 décembre 2026 (43 vaisseaux, 43 fiches)

Coordonnées en mm (x, y, z), côté gauche. « Regardé » = coupes du modèle d'origine ; **aucune image du résultat corrigé n'a encore été regardée**.

## Scores
- Avant (`--formes --sans`, deux côtés, nerfs pas encore corrigés dans la géométrie) : 607/850 règles, 0/86 conforme (0/43 par côté). À refaire.
- Après, gauche seule, 2 passes : 1010/1069 règles, 12/43 conformes, 59 écarts, aucune `limites`. Les règles propres comptent : pas comparable au « avant ».
- **Droite : jamais calculée.** Os, muscles et vaisseaux sont symétriques à 2 mm près (sauf 5 mm au ligament collatéral tibial) ; les nerfs non : jusqu'à
  16 mm (cutanés dorsaux du pied, fibulaire superficiel), 11 (sural), 5 (plantaire médial, saphène), 4 (tibial). Des `xyz_r` ou `seul` seront sans doute nécessaires.

## Tient à l'audit (gauche)
Ordre poplité et veine accolée (sauf 1 repère), tibiale antérieure par-dessus puis devant la membrane, tibiales postérieures dans la loge
profonde et derrière la malléole, fibulaires hors de l'os, grande saphène sous-cutanée, crosse de la petite saphène, pédieuse, tarsienne latérale.
Digitales réattribuées : dans le modèle les deux rameaux d'un espace vont au même orteil ; ils vont maintenant au bord latéral de l'orteil n et
au bord médial de l'orteil n+1. Artères et veines dorsales n'ont que 8 morceaux : le bord médial du 5e orteil leur manque dans le modèle.

## Défauts restants
- Veines tibiales antérieures : zigzag de 86° en (108, 342, -25). Les `passe` de y 366 à 335 se contredisent : en ôter, garder la veine médiale à l'artère.
- Artère poplitée : coude 60° en (82, 506, -30). Hypothèse : le premier `passe` de l'articulaire supéro-latérale (84, 504, -30.4), trop près de sa naissance, tire
  le tronc. Bout bas à 1,6 mm de l'axe du tronc tibio-fibulaire. Veine poplitée : un repère à 4,4 mm.
- Articulaires supéro-latérale : 1 point à 0,6 mm dans le fémur ; inféro-latérale : coude 81° en (112, 445, -50) ; inféro-médiale : 5 points à 1,8 mm
  dans le tendon du semi-membraneux et 1 dans le tibia, coude 55° en (37, 418, -40) : ce tendon touche l'os, pas de place entre les deux.
- Supéro-médiale : bout libre en (55, 463, 4) ; raccord à 1,9 mm en (62, 450, 12) ; 84 % sous le fascia au lieu de 85.
- Anastomose patellaire : flottait 5 à 10 mm devant le fascia. Coude 121° en (73, 426, 7) ; bout libre en (95, 422, 9), l'anneau est une boucle et la
  soudure de (98, 421, 10) n'est pas tenue ; raccords de 0,7 et 1,7 mm vers (59, 462, 8) et (113, 482, 1).
- Veines géniculaires : 18/221 points dans des muscles (plantaire 4,1 mm, droit fémoral, court biceps), 79 % sous le fascia au lieu de 85, coude 99° en
  (106, 409, -7), 4 repères supéro-médiaux manqués de 3,3 à 4,6 mm (tendon du grand adducteur et poplitée se gênent).
- Arcades plantaires, artère et veine : 5 et 4 points dans les 3e, 4e et 5e métatarsiens (1,1 mm au plus), coudes 52° en (91, 41, 22) et 51° en (72, 32, 15). Couloir
  entre l'adducteur et les métatarsiens : 1 à 3 mm vers (103, 34, 14) et (100, 39, 21).
- Plantaire latérale : 5 points à 1,3 mm dans le carré plantaire (muscles jointifs). Plantaires médiales, veines : 2 points à 1,5 mm dans l'abducteur de l'hallux.
- Petite saphène, rameaux calcanéens fibulaires, dorsale du 5e orteil : frôlent le nerf sural (-0,3, -0,7, 0,3 mm ; règle `loin` à 0,4).
- Métatarsiennes dorsales, veines : 5/122 points dans rétinaculum fibulaire et tendon extenseur. Arc veineux dorsal : 2 points à 1,5 mm dans le même rétinaculum.
- Proper plantar digital : coude 84° en (105, 19, 124), une pointe du 2e orteil. Pointes dorsales et plantaires trop proches en (98, 15, 130) et (148, 11, 94).
- Raccords : tronc tibio-fibulaire / fibulaire 1,1 mm ; rameau perforant de la fibulaire (95, 177, -41) 1,0 ; perforante plantaire (101, 26, 6) 1,8 ;
  rayons un peu trop gros aux bifurcations du pied (0,8 contre 0,7) et en (62, 40, -31).
- Croisements au pied : intercapitulaires en (115, 32, 57) et (105, 26, 9) ; métatarsiennes plantaires en (103, 27, 5).
- Écarts d'un point : cunéiforme latéral (arquée), 3e et 4e métatarsiens, phalanges du 3e orteil ; branche du nerf plantaire médial (veines digitales).

## Essais ratés
- Calibre donné à un vaisseau en morceaux séparés : tous sauf un ont f = 0,5, donc le calibre du milieu. Laisser le calibre du modèle.
- Supéro-médiale avec la poplitée en première origine : le correcteur prend le rameau né de la fémorale et le déplace de 64 mm. Fémorale d'abord, poplitée ensuite.
- Demander un bord médial du 5e orteil aux digitales dorsales : prend la branche latérale et étire les métatarsiennes de 42 mm.
- Arcade plantaire en y 37 à 41 pour z 13 à 17 : dans les métatarsiens de 3 mm.
- Attribuer un bout précis : `origine` avec `a` (os proche) et `pres` ; chaque bout ne sert qu'une fois, dans l'ordre de la liste.

## Défauts d'outil
- `passe` ne tire que le nœud le plus proche, sans choisir le morceau ; hors du composant de l'origine, `soi` vaut 0,5 partout.
- Une boucle dans un même vaisseau (anastomose patellaire) n'est soudée qu'en arbre : le dernier contact s'ouvre.
- Un `passe` proche d'une naissance semble déformer le tronc (attache réciproque) ; non prouvé.

## Noms douteux
- « Middle genicular artery » : ses rameaux entrent dans les deux chefs du gastrocnémien ; ce sont des artères surales. Fiche écrite ainsi, nom gardé.
- « Superior medial genicular artery » contient l'artère descendante du genou, née de la fémorale en (63, 562, -10), dans le vaste médial.

## Suite
Regarder les images (av, ar, pied dessus et dessous), corriger la gauche dans l'ordre ci-dessus, puis calculer et regarder la droite.
