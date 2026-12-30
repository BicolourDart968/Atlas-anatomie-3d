# Lot `cou-thorax`

Départ : `claude/regles-trajets-reunis` (55541b3). Audit des deux côtés, qualité Détaillée, contre la géométrie de départ.

## Clés modifiées
- `calculs.js`, `P3_NERFS` : `Vagus nerve (X)`, `l` et `r`.
- `data/nerfs.json`, `.l` et `.r` : `Recurrent laryngeal nerve`, `Phrenic nerve`, `Sympathetic trunk`, `Ganglia of sympathetic trunk`, `Sympathetic nerves`, `Supraclavicular nerves`, `Intercostal nerves`.
- `regles/cou-tronc.json` : limites écrites (vague, phrénique, tronc sympathique, supraclaviculaires). Aucun seuil baissé.
- Règles du vague changées (source A Gray, raison dans sa fiche) : « en dehors de la trachée » ne vaut plus qu'à droite et sous le manubrium (elle échouait à gauche, où la carotide puis l'arc aortique séparent le nerf de la trachée) ; « derrière l'œsophage dans son hiatus » s'arrête au passage sur l'estomac ; une règle ajoutée pour les rameaux gastriques. Le total gauche baisse donc d'une règle, le droit monte d'une.

## Scores (règles tenues / règles)
| | gauche avant | gauche après | droite avant | droite après |
|---|---|---|---|---|
| Vague | 15/26 | 21/25 | 22/39 | 34/40 |
| Récurrent | 17/20 | 17/20 | 22/24 | 22/24 |
| Phrénique | 16/18 | 16/18 | 16/18 | 17/18 |
| Tronc sympathique | 19/24 | 21/24 | 20/24 | 22/24 |
| Supraclaviculaires | 14/15 | 14/15 | 14/15 | 14/15 |
| Intercostaux | 8/13 | 11/13 | 7/13 | 10/13 |
| Région `cou-tronc` | 219/263 | 230/262 | 232/279 | 250/280 |

`cou-tronc-ganglions` : 25/25 des deux côtés (24/25 à droite avant). `tete` et `ms-haut` : inchangés, aucune règle perdue.

## Vrais défauts corrigés
- **Vague droit** : hors de la gaine carotidienne, loin de la trachée et de l'œsophage. Il descend dans la gaine, croise la subclavière, longe la trachée, passe derrière l'œsophage.
- **Vague gauche** : traversait l'arc aortique et finissait en crochet. Il passe entre carotide commune et subclavière, puis sur l'arc.
- **Phréniques** : dans la jugulaire interne et le poumon ; à gauche, 5 mm dans le ventricule. Ils sont entre plèvre et cœur.
- **Tronc sympathique** : dans la paroi du pharynx, de l'œsophage et de la thyroïde (y 1500 à 1445). Il est derrière la carotide.
- **Supraclaviculaires** : à gauche ils traversaient la jugulaire interne et leurs petits rameaux flottaient ; à droite ils touchaient le phrénique.
- **Intercostaux** : points dans les muscles ramenés de 78 à 14 à gauche et de 93 à 20 à droite (2,3 mm au plus) ; un crochet de 107° à gauche (x 94, y 1143) redressé.

## Pas un défaut
Intercostaux « 11 morceaux, 5 sans attache » : un nerf par espace. Leur origine est au plus à 6,7 mm du ganglion ; les plus écartées touchent un rameau communicant.

## Règles perdues
- Vague, « entre carotide interne et jugulaire », 85 → 66 % à gauche, 89 → 75 % à droite : de y 1484 à 1530 la jugulaire du modèle est en avant et en dedans de la carotide. Le nerf est maintenant derrière la veine.
- Supraclaviculaires gauches, « bord postérieur du sterno-cléido-mastoïdien », 100 → 50 % : le nerf quitte la jugulaire et reste profond de y 1470 à 1488 ; il se dégage à 7 mm du bord. À droite la règle échouait déjà.
- Phrénique gauche, « derrière la veine subclavière », 2/2 → 2/3 points : le point fautif (y 1422) est encore au-dessus de la veine.
- Tronc sympathique gauche, « ganglion stellaire », 6/6 → 4/5 points : le point fautif (y 1419) est juste sous le col de la première côte.

## Ce qui reste faux
- Tronc sympathique devant les vaisseaux intercostaux : 10 % à gauche, 14 % à droite, comme avant. Les artères du modèle coupent tout droit 5 à 8 mm devant les corps vertébraux ; ce sont elles qu'il faudrait reprendre.
- Vague gauche : s'arrêtait vers y 1331, derrière la bronche (suite et cou redessinés depuis, voir `coupes-reelles.md`, points 4 et 5). Un point sur trois mal placé derrière la bronche, deux sur huit sur l'arc (écart au phrénique 33 mm pour 30 permis), un point contre le phrénique et un contre le plexus brachial.
- Vague droit : traverse le diaphragme avec l'œsophage (pas d'orifice dans le modèle) ; la crosse azygos, enfoncée dans la trachée, ne laisse pas de place en dedans d'elle.
- Récurrents : à gauche, un point dans l'arc aortique et une fin à 4,6 mm des muscles du larynx ; à droite, fin à 0,6 mm au-delà de la limite. Mêmes règles manquées qu'au départ.
- Intercostaux : 14 et 20 points encore dans un muscle, sous la tolérance de la règle. À droite, sous l'artère sur 81 % du trajet (90 demandés). Un point (0,2 mm) à gauche et trois (0,9 mm au plus) à droite dans un cartilage costal ou le sternum.
- Phréniques, en dehors de la jugulaire : 60 et 66 % ; au-dessus de y 1478 la veine du modèle est plus latérale que le scalène antérieur.

## Contrôles
Chaque nerf regardé des deux côtés, sous deux angles au moins ; les récurrents avec le vague. Images avant (à gauche) et après : `images/cou-thorax-*.png`.
Non fait : `data/calculs` et `envers.json` (à refaire à la réunion des lots), `smoke.mjs`, qualité Fluide.
