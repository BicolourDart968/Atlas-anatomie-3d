# Abdomen — état laissé (64 vaisseaux, 76 avec les côtés : 64 gauche ou médians, 12 droits)

**Attention : `regles/abdomen.json` a été corrigé après la dernière mesure. Cette version n'a jamais été calculée.** Commencer par `refaire.py`, puis `mesurer.py --cote lr`.

## Scores mesurés
| Version | Règles tenues | Conformes, gauche ou médian | Conformes, droite |
|---|---|---|---|
| Modèle (règles universelles seules) | – | 4 / 64 | 0 / 12 |
| 1re version des fiches | 1198 / 1345 | 19 / 64 | 5 / 12 |
| 2e version (dernière mesurée) | 1211 / 1353 | 25 / 64 | 8 / 12 |

Seule la 2e a les tracés ordonnés du gonadique et de la lombaire ascendante droite : ils ont échoué et ajoutent à eux seuls une cinquantaine d'écarts `passe`.

## Ce qui est bon (mesuré et regardé sur les images de la 2e version)
- Aorte à gauche de la cave ; cave descendue jusqu'à y = 1005 (L5), à droite de la ligne médiane ; veine rénale gauche en avant de l'aorte, sous la mésentérique
  supérieure ; artère rénale droite derrière la cave.
- Veine porte oblique, du confluent derrière le pancréas vers le hile (elle montait tout droit dans le lobe caudé) ; splénique derrière le pancréas ; arcade de la grande
  courbure sortie de l'estomac ; mésentérique inférieure et sa veine, latérale à elle.
- Veines intrarénales gauches : reliées à la veine rénale, 6 des 7 écarts entre bouts fermés. Il reste le pôle inférieur (ci-dessous).

## Défauts restants à la 2e version, et correction écrite mais NON calculée
- **Reins (signalé par le propriétaire, pas fini)** : à gauche, deux petits bouts libres vers (63, 1080, -13) et (66, 1080, -13), remontés de 7 mm par le lissage ; à droite,
  trou vers (-36, 1125, -6). Écrit : deux points de passage forts par paire de bouts, au lieu d'une `origine`. À regarder en premier, veines et artères, des deux côtés.
- Vaisseaux testiculaires : lacet dans la fosse iliaque (y 870 à 930). Écrit : un point tous les 12 mm, bout dans l'épididyme vers (21, 752, 51).
- Lombaire ascendante droite : `soi` y est faux (son tronc passe par une anastomose transversale) ; revenu à des points sans rang. Bout bas à mener dans la veine iliaque commune.
- Porte : coude de 89° en (-21, 1173, 35). Splénique : coude vers (82, 1159, 7). Gastro-omentale droite (veine) : elle faisait le tour du duodénum. Phrénique inférieure :
  3,6 mm dans le pilier droit, bout vers (-79, 1234, 76). Gastroduodénale : à passer derrière D1 (à x = -14, le duodénum va de z 43 à 57).
- Raccords de calibre (tronc coeliaque, hépatiques, porte et mésentérique) : calibres ajustés, non mesurés.
- Arcades coliques : bouts libres de la veine colique moyenne (-63, 1087, 23) et (-20, 1103, 46) ; côté droit, marginale et colique de l'iléo-colique se doublent (y 1030 à 1060).
- Artères lombaires droites : contact avec la veine iliaque commune droite vers (-3, 1032, 20), 0,1 mm dans L3. Rameau iliaque droit : 1,3 mm dans l'os coxal.
- Subcostale : un point dans la lombaire ascendante gauche (22, 1143, -20), un dans la veine subcostale gauche (53, 1106, -64).

## Limites probables, à écrire dans `limites` une fois confirmées
- `pli` des réseaux en arcades (coliques, sigmoïdiennes, marginale, intrarénaux) : le plus long trajet passe d'une arcade à l'autre à angle vif.
- `raccord` des petits rameaux (spléniques, surrénales inférieures, intrarénaux, hépatique propre, gastrique gauche) : voir le défaut d'outil 1. Vérifier d'abord sur une image
  rapprochée que le rameau touche bien son tronc : à la surrénale inférieure l'écart est de 2,2 mm pour un tronc de 0,9 mm de rayon.

## Raccords avec les autres régions
- Bassin-cuisse : les iliaques communes commençaient encore à y = 1030 ; elles doivent partir de l'aorte vers (6,5, 1018, 29) et de la cave vers (-11, 1003, 20), l'artère droite
  passant en avant de la confluence. L'aspect final de la jonction cave-iliaques reste à voir.
- Thorax : ses bouts bas ont bougé entre deux calculs (aorte vers (22, 1205, -12), cave vers (-7, 1184, 22)), d'où un coude en haut des deux gros troncs. Calculer le thorax
  d'abord, puis l'abdomen, et revoir y 1150 à 1200.

## Essais qui ont échoué
- Réunir deux bouts face à face par deux `origine` `par` : si l'écart est petit, le bout est déjà soudé et l'outil déplace un autre bout ; l'audit, lui, compte la paire réunie
  comme un écart de 16 mm.
- Tracé ordonné par `soi` avec des points espacés de plus de 20 mm : la ligne garde ses boucles entre deux points.
- `pres` sur deux bouts d'un même tronc : l'outil choisit le bout le plus proche du tronc, pas de `pres`.

## Défauts d'outil
1. Les soudures entre morceaux d'un même vaisseau gardent l'écart du modèle (`resoudre`, matrice des soudures) : une base de rameau à 2 mm de l'axe y reste, et `raccord` échoue.
2. Une arcade en V très fermé, soudée à sa pointe, est raccourcie par le lissage (7 mm au pôle inférieur du rein gauche).
3. `passe` mesure la distance aux nœuds, espacés de 8 mm sur l'aorte et la cave : `d` y est mis à 4,5 pour cette seule raison.
4. `commun.tour` appelé deux fois dans un même processus se bloque lui-même et bloque toute la file.

## Structures mal nommées ou manquantes
- « Anterior inferior pancreaticoduodenal artery » : arcade du mésocôlon transverse jusqu'à l'angle gauche. « Middle colic vein », 3e morceau : veine colique droite.
- « Superior mesenteric vein » contient la boucle de l'iléo-colique. « Right ascending lumbar vein », 3 premiers morceaux : anastomoses entre lombaires gauches et droites.
- `Right testicular artery.r` n'est dans aucune région : elle garde son ancien trajet, à travers le psoas.
- Absentes : veine hépatique droite, veine rectale supérieure, artère phrénique inférieure gauche.
