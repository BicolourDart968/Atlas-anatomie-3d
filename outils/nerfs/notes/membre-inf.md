# Lot membre-inf

Parti de 55541b3. Géométrie extraite avant et après (`?avant-nerfs`, Détaillée), audit des deux régions et des deux côtés. Chaque nerf ci-dessous a été regardé à gauche et à droite, de face ou de dos, de profil ou en coupe.

| Région | gauche avant → après | droite avant → après |
|---|---|---|
| mi-haut (509 règles) | 457 → 465 | 451 → 466 |
| mi-bas (393 règles) | 373 → 373 | 360 → 364 |

35 règles gagnées, 8 perdues (plus bas). Quatre gains viennent d'une règle corrigée et non d'un nerf déplacé : racine L2 et rein, à gauche et à droite.

« Au mm » : même règle, ligne centrale relue tous les millimètres. L'audit ne lit que les nœuds (environ 9 mm) : une règle à 2 ou 5 points y bascule dès que les nœuds glissent.

## Corrigé

- **Sciatique** (`P3_NERFS`, un tube pour les deux côtés). Vrai défaut, visible à droite : bout de tube ouvert, tibial à côté. Le bout s'affine et finit dans l'axe du tibial. Écart 0,6 / 6,3 → 0,4 / 1,0 mm ; diamètres 8,2 contre 6,0 → 7,6 et 7,3 contre 6,0. Hauts du tibial, du fibulaire commun et du cutané sural médial remis sur cet axe (l, r).
- **Tibial** (l, r). Vrai défaut : il restait en dehors de l'artère poplitée. Il la croise par derrière et finit en dedans : 0 → 100 % aux nœuds, 88 / 100 % au mm. Déplacement de 4 mm au plus.
- **Fémoral** (`P3_NERFS`). Vrai défaut : les racines sortaient du psoas vers y = 1020, et le rameau du vaste médial remontait en surface entre sartorius et droit fémoral. Racines dans le psoas 43 → 68 % (seuil 50) ; rameau sous le sartorius, dans le vaste médial ; points du triangle 6 à 7 → 4 à 5 mm.
- **Rameaux cutanés antérieurs du fémoral** (l, r). Vrai défaut des deux côtés : ils passaient derrière l'artère fémorale. Ils naissent en dehors et la croisent devant.
- **Rameaux cruraux médiaux** (l, r). Vrai défaut : la grande saphène les traversait. Ils passent derrière elle, par l'ouverture du fascia lata, puis devant le long adducteur au lieu d'y entrer.
- **Saphène** (l, r). Vrai défaut : dans le semi-tendineux (2,2 mm à droite, 1,7 à gauche) et contre le tibia à droite. Il descend à la surface médiale du tendon.
- **Ilio-inguinal** (r). Sortie du canal ramenée de 1,5 mm en dedans, comme à gauche.

## Règles corrigées (seuils inchangés)

- Fémoral, racine L2 dans le psoas : le point (46, 1069, -13) était à la hauteur du ganglion L2, 31 mm en dehors ; une racine qui descend n'y passe pas. Remplacé par (49, 1037, -10), au milieu du psoas (S p.320).
- Saphène, rameau du mollet : le point était à 1,6 mm dans le semi-tendineux depuis la correction du muscle ; ramené à la surface. Il échoue encore (0,9 / 0,7 mm pour 0,6) : le seuil est plus fin que l'écart entre deux nœuds.
- Ilio-inguinal, derrière le rein : le trajet était juste. Les points faux (y 1106 à 1100) sont derrière le hile et le psoas, sans rein devant. Fenêtre 0,07 à 0,16 au lieu de 0,04 à 0,16.

## Regardé, laissé en place

- **Fibulaire profond, long fibulaire (l)** : il passe bien entre le muscle et le col. 33 % sur 3 nœuds, 69 % au mm (seuil 60).
- **Fibulaire profond, rétinaculum supérieur (r)** : il passe derrière. `Contexte.rayon` avance par pas de 1 mm et saute cette lame plus fine ; à 0,2 mm : 100 % à droite, 80 % à gauche au mm. À droite le nerf touche la face profonde de la lame (0,3 mm).

## Règles perdues

- Tibial, arcade du soléaire (l, 3,7 mm), malléole (r) et côté du fibulaire commun (r) : tenues au mm, avant comme après (1,5 mm, 96 %, 92 %). Échantillonnage.
- Rameaux cruraux devant le pectiné (l) : 84 → 93 % au mm. Échantillonnage.
- Sciatique sous le long biceps : 87 / 86 → 88 / 85 % au mm, déjà sous le seuil avant. Sous le piriforme (r) : 76 → 81 % au mm.
- Glutéal inférieur contre le sciatique (r) : aucun des deux n'a bougé à cet endroit ; seuls les nœuds du sciatique ont changé.

## Reste faux

- Sciatique : devant le piriforme (69 / 71 %), derrière les jumeaux et le carré fémoral (68 / 66 %), calibre des racines. Pas repris : le haut du nerf serait à redessiner.
- Fémoral, gouttière psoas-iliaque (63 / 62 %, seuil 80) : au-dessus de y = 955, l'iliaque du modèle est à plus de 8 mm du psoas. Sous le sartorius (88 / 83 %) : le bord du muscle ne couvre plus le nerf sous y = 712.
- Rameaux cruraux médiaux : la pièce s'arrête à la cuisse, 318 mm au-dessus du tibia ; c'est le cutané médial de la cuisse, mal nommé dans le modèle.
- Saphène : maillage froissé à la naissance du rameau du mollet, déjà dans le modèle d'origine, plus visible maintenant que le nerf est hors du muscle.
- Ilio-inguinal sous l'aponévrose de l'oblique externe (62 / 75 %) : lame fine et repliée au bord du ligament ; 81 / 93 % avec un rayon à 0,2 mm.
- Hors lot : l'artère tibiale antérieure traverse le rétinaculum supérieur des extenseurs, des deux côtés.

À faire à la réunion : `data/calculs`, `envers.json` et `versions.json` ne sont pas refaits. `smoke.mjs` n'a pas été lancé.

Images (avant, après) dans `images/` : `membre-inf-sciatique-droit`, `-tibial-gauche`, `-femoral-gauche`, `-rameaux-cutanes-droits`, `-saphene-droit`.
