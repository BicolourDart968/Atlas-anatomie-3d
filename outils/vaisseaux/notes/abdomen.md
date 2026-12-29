# Abdomen : état laissé (65 vaisseaux à gauche ou médians, 13 à droite)

Le JSON est celui qui a été calculé et mesuré. « Regardé » veut dire vu sur des images rendues, « mesuré » lu dans `mesurer.py`.

## Scores
| | gauche et médian | droite |
|---|---|---|
| avant (fiches reçues, premier calcul) | 28/64 conformes, 76 écarts | 7/12 conformes, 6 écarts |
| après | **31/65**, 1659/1718 règles, 38 écarts sans explication, 21 expliqués | **8/13**, 215/222 règles, 6 sans explication, 1 expliqué |

Les deux côtés ensemble : 1338/1420 règles avant. **Le total de règles après est gonflé** : 398 points de passage ajoutés aux réseaux des reins
recopient la forme du modèle. Sans eux, il reste environ 1320 règles à gauche pour 59 écarts. Ils gardent la forme, ils ne prouvent pas l'anatomie.

## Défauts graves corrigés (mesurés et regardés)
- **Reins, signalé par le propriétaire** : les quatre réseaux intrarénaux sont continus jusqu'à la veine rénale et aux branches de l'artère, arcades
  fermées. Chaque bout a été mesuré : le plus éloigné est à 1,3 mm de l'axe voisin (artère droite, (-43,5, 1109, -2)), donc dans son tube.
- Bas de la veine cave et bifurcation de l'aorte : alignés sur les iliaques ; la mésentérique supérieure n'entre plus dans la cave.
- Veine porte, splénique et mésentérique supérieure : confluent propre, plus de lacet autour de l'artère pancréaticoduodénale inférieure.
- Gastroduodénale, hépatiques, gastro-omentales, coeliaque : tracés de départ, plus de tube collé à un autre.
- Vaisseaux testiculaires : plus de boucles. `Right testicular artery` n'avait pas de fiche : écrite. Lombaire ascendante droite : sans lacet.

## Ce qui reste
- Aorte : 84 % des points devant la colonne pour 90, point de passage manqué de 4,5 mm. Cave : 5,1 mm. Leurs noeuds sont espacés de 8 mm ; écart d'aspect nul.
- Veine iliolombaire : entre à 4,8 mm de l'axe de la veine iliaque interne (rayon 3,5), des deux côtés ; coude de 60° en (±49, 960, -29).
- Gastrique gauche et droite : 2,2 mm d'écart à leur anastomose (24, 1179, 59). Colique gauche et sigmoïdienne : 2,8 mm en (63, 1008, 18).
- Rameaux du hile de la rate (2 à 3 mm), surrénales inférieures (3 raccords à 2,2 mm, deux côtés) : bases de rameaux écartées dans le modèle.
- Phrénique inférieure : bout à 3,9 mm du diaphragme en (-79, 1238, 74).
- Subcostale : 1,3 mm dans le psoas, 1,0 mm dans le carré des lombes. Testiculaire gauche : un point au contact du rameau fémoral du génitofémoral.
- Lombaires droites : 0,7 mm dans L3 (un point). Coliques et sigmoïdiennes : quelques rameaux libres au bord du côlon, comme dans le modèle.
- Calibres : veine rénale droite, colique droite, branches antérieure droite et postérieure gauche de l'artère rénale, un peu fines.

## Limites écrites dans les fiches
- `pli` : arcades. Le plus long trajet mesuré passe d'un tube à l'autre dans une jonction en T ; l'angle est celui de la jonction, pas un coude du tube.
- `origine` des intrarénaux : bouts déjà réunis ; l'audit ne les compte plus comme bouts et cherche plus loin.
- `muscle` de la phrénique inférieure : le pilier du modèle enveloppe l'aorte à T12, là où l'artère naît.

## Autres régions
- Calculer l'abdomen avant `bassin-cuisse` : la jonction cave-iliaques en dépend.
- Les veines iliaques communes repoussaient le bas de la cave de 9 mm vers l'avant : d'où `libre` et les `detache` de sa fiche.
- Thorax : ses bouts bas (aorte, cave) bougent d'un calcul à l'autre. Raccord non revu ici.

## Défauts d'outil, avec un cas
1. `souder` fait un arbre : une boucle reste ouverte à sa dernière jonction. Cas : intrarénaux. Contourné par une `origine` `par` par bout.
2. Le lissage aplatit les petites arcades (7 mm au pôle inférieur du rein gauche). Contourné par des points de passage tous les 3 mm.
3. Une branche est attachée à la ligne de son tronc **avant** déplacement : un tronc déplacé par `passe` seul perd ses branches. Lui donner aussi un `depart`.
4. `refaire.py --cote lr` sur un ou deux vaisseaux impairs : `IndexError` dans `outils/nerfs/corriger.py:171` (moins de 10 points à droite). Prendre `l`.
5. `Right testicular artery` est comptée absente à gauche et manque dans `regions.json`.

## Noms et structures
- « Anterior inferior pancreaticoduodenal artery » : arcade du mésocôlon transverse. « Middle colic vein », 3e morceau : colique droite.
- « Superior mesenteric vein » contient la boucle iléo-colique. « Right ascending lumbar vein », 3 premiers morceaux : anastomoses entre les deux côtés.
- Absentes : veine hépatique droite, veine rectale supérieure, phrénique inférieure gauche.

## Sources
`S` et `R` : pages reprises des fiches reçues. `A Gray` : anatomie classique de mémoire, **ouvrage non rouvert**, à confirmer.
