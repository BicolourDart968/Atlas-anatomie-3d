# ms-bas (avant-bras et main) : état final de la session 1

Coordonnées en mm, côté gauche (x vers le dehors, y haut, z avant) ; la droite est son miroir. 27 fiches, les deux côtés calculés et mesurés.

## Scores (`mesurer.py --region ms-bas`, règles tenues ; vaisseaux tout à fait conformes)
| | gauche | droite |
|---|---|---|
| fiches reçues, calculées | 521/596 ; 2/27 | 523/596 ; 3/27 |
| règles finales, modèle d'origine (`--sans`) | 376/620 ; 1/27 | 379/620 ; 1/27 |
| règles finales, calculées | 582/620 ; 5/27 | 579/620 ; 4/27 |
| les mêmes sans les `passe` : modèle, puis calculé | 304, puis 392/423 | 307, puis 389/423 |

Il reste 38 et 41 écarts, chacun avec sa raison dans `limites`. Aucun seuil n'a été changé.
Deux fenêtres ont changé : la règle « sur les côtés des doigts » ne lit plus le pouce au-dessus de (280,824,45), et les points de l'arcade profonde sont recentrés sur le tracé réel (largeur égale).

## Fait, mesuré et vu à l'image (deux côtés, face et oblique ; dos sur l'état juste avant les dernières retouches)
- Pouce : l'artère du bord radial faisait un zigzag. La règle `cote` des doigts la tirait vers les métacarpiens 2 à 5. Artère principale : coudes de 89 et 106°, ramenés à 32° ; elle s'attachait au bout de l'artère de l'index.
- Index : artère du bord radial remise à sa place. Digitales propres : plus aucun point dans l'os, coude de 50° à droite ramené à 4°.
- Veines ulnaires : contre l'artère, en dehors puis devant elle, sans zigzag. 17 règles sur 18 de chaque côté, `passe` à part (14 et 15 avant).
- Veines radiales : 6 points dans le rond pronateur (3,0 mm), plus aucun ; coude de 55° ramené à 26°. Toutes les règles hors `passe` tiennent.
- Interosseuse postérieure : 9 points dans la branche profonde du radial ; 0 à gauche, 1 à droite. Récurrente interosseuse retracée avec elle.
- Interosseuse antérieure : branche perforante raccordée à la postérieure ; 4 points dans le radius à gauche, encore 1.
- Nerfs : le champ `libre` est retiré partout, ils sont de nouveau des obstacles. Contacts : 3 vaisseaux sur 27 à gauche, 5 à droite, 1 ou 2 points chacun. Avec `libre`, un essai proche en comptait 13 et 17.

## Ce qui reste, et pourquoi
- Quatre arcades, règle `pli` : elles sont en U, la corde de 30 mm vaut moins de 0,8. Courbes lisses à l'image.
- Interosseuse antérieure : de y 990 à 950, le fléchisseur profond du modèle est collé à la membrane, pas de place devant elle (mesuré). 3 à 4 points y entrent, de 2,3 à 2,6 mm.
- Veines ulnaires : recouvrent l'artère de 0,7 mm au plus vers y 950 (à droite aussi vers y 1018 et 863). Il y a au moins 2 mm libres à chaque coupe, mais le passage change de côté : une meilleure ligne existe peut-être.
- Artère ulnaire : s'arrête à l'entrée du canal de Guyon ; c'est Superficial palmar arch qui le traverse. La règle du canal n'a donc aucun point à lire.
- Récurrente radiale : 3 ou 4 points sur 10, aux deux bouts, ne sont pas devant le radius ; règle écrite trop large.
- Récurrente interosseuse : effleure l'humérus (1 point, 0,3 mm) près de la collatérale moyenne.
- Règles de 3 à 10 points manquées par un ou deux points au bout du vaisseau : rameaux carpiens, arcade dorsale, tabatière, arcade profonde.
- Raccords à la pulpe : réseaux dorsal et palmaire se touchent sans être soudés, axes à 1,3-2,1 mm, vers (262,718,89), (226,737,74), (311,715,82).
- 1re métacarpienne dorsale : 2,4 mm d'axe à axe en (295,813,21).

## Autres régions qui gênent
- Lateral antebrachial cutaneous nerve descend jusqu'à l'artère ulnaire à sa naissance (227,1089,-11).
- La récurrente ulnaire rejoint Superior ulnar collateral artery (ms-haut) ; la veine médiane du coude, Basilic et Cephalic vein : à remesurer quand ms-haut changera.

## Défauts d'outil, avec un cas
- `origine` prend le bout libre le plus proche, même d'une autre pièce : l'artère du pouce prenait celui de l'index. Mettre `pres` sur un bout propre à la pièce.
- Déclarer la jonction de la 1re métacarpienne dorsale en (295,813,21) détache les trois autres : 3 bouts dans le vide.
- Les attaches du modèle sont lues après `depart` : une branche à plus de 1,5 mm du nouveau tracé se détache. Essayé sur les arcades palmaires, abandonné.
- `ou: {soi}` est une fraction de longueur : elle se décale dès que le tracé change (arcade profonde, points annoncés à 4 mm alors qu'il y passe à 0,8).
- Les fascias ne sont pas des obstacles ; `libre` désactive aussi la règle `couvert`.

## Noms
Aucun vaisseau mal nommé repéré. « Flexor retinaculum of wrist » tient lieu de ligament carpien palmaire. « Palmaris longus muscle » contient l'aponévrose palmaire.
