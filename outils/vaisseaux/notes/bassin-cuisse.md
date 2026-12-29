# Bassin et cuisse : état laissé (43 vaisseaux à gauche ou médians, 38 à droite)

Le JSON est celui qui a été calculé et mesuré, des deux côtés. « Regardé » veut dire vu sur des images rendues, « mesuré » lu dans `mesurer.py`.

## Scores
| | gauche et médian | droite |
|---|---|---|
| avant (fiches reçues, premier calcul) | 21/43 conformes, 809/859 règles, 50 écarts | 16/38 conformes, 723/771 règles, 48 écarts |
| après | **24/43**, 843/871, 22 écarts sans explication, 6 expliqués | **18/38**, 752/784, 26 sans explication, 6 expliqués |

## Défauts graves corrigés (mesurés et regardés)
- **Veines iliaques communes, signalé par le propriétaire** : jonction lisse avec la cave et les iliaques externes, des deux côtés, sans dents de scie (vues
  avant, arrière et côtés). L'artère iliaque commune droite passe en pont devant la veine gauche : recouvrement
  des surfaces mesuré à 0 mm, comme avec la cave. Bifurcation et confluent alignés.
- **Perforantes de la cuisse** : elles traversaient le fémur. Artères et veines passent derrière, des deux côtés (`depart`).
- Artère iliaque externe droite : le décrochement vers (-34, 958, 7) a disparu ; elle suit le trajet de la gauche.
- Veine iliaque externe et veine fémorale : coude de 1 cm à la jonction, sous le ligament inguinal, supprimé. La règle « médiale à l'artère » lisait la seule
  iliaque externe, plus courte que la veine ; elle lit maintenant l'iliaque externe et la fémorale. Seuil inchangé.
- Branche descendante de la circonflexe latérale : menée jusqu'à l'anastomose du genou (elle s'arrêtait à 7,5 mm).
- Artère iliaque interne : honteuse interne et glutéale inférieure naissent dans la division antérieure (jour d'1 mm fermé).
- Circonflexe médiale droite : bout libre ramené à la fosse trochantérique.

## Ce qui reste
- **Artère fémorale profonde** : 66 à 70 % des points postéro-latéraux à la fémorale et 73 à 80 % au bord du pectiné, pour 90. Bosse légère vers (92, 770, 10).
  Veine droite : coude de 53° en (-90, 779, 17). Le trajet est bon à l'oeil, pas au sens strict des règles.
- Veine fémorale : petite ondulation au croisement de l'artère, y 720 à 760. Droite : 80 % des points derrière l'artère au sommet du triangle, pour 90.
- Division antérieure de l'iliaque interne : axes à 1,5 mm (gauche) et 2,1 mm (droite), tubes au contact. La honteuse interne et la glutéale inférieure
  touchent le moignon en double de `Inferior gluteal veins` sur 1 à 3 points, et la honteuse gauche mord 1,4 mm dans le coccygien.
- Iliaque commune droite : 60 % des points médiaux au psoas ; elle vient de l'autre côté de la ligne médiane. Là où artère et veine se longent, les tubes
  se recouvrent encore de 0,9 mm (droite), 1,4 mm (communes gauches) et 1,3 mm (externes gauches) ; l'audit le tolère.
- Obturatrice : 1,4 à 2,1 mm dans l'obturateur interne. Veines glutéales supérieures : 1,6 mm dans le piriforme.
- Veine circonflexe médiale : 1,3 mm dans le pectiné et un contact avec son artère à gauche, (92, 827, -31).
- Honteuses externes : coude de 71 à 79° en (±24, 829, 52). Pénis : dorsales et veine profonde, raccords à 1 à 2 mm.
- Appendiculaire : 4 raccords mal lus ; l'appendice du modèle descend à travers les vaisseaux iliaques droits et l'artère le suit.

## Limites écrites dans les fiches
- `muscle` des fémorales profondes : les muscles du modèle se touchent ou se recouvrent sur ce trajet. Un calcul de chemin a cherché un passage : le meilleur
  mord encore de 1,7 mm ; les autres passent derrière le court adducteur, ce qui est faux.
- `muscle` des veines perforantes : la première traverse l'insertion du pectiné sur 3 points, 3,6 mm.
- `pli` des glutéaux supérieurs : réflexion sur le bord de la grande échancrure et division au même endroit. `pli` des circonflexes médiales : demi-cercle.

## Vaisseaux d'une autre région qui gênent
- `Popliteal artery` et `Popliteal vein` (jambe-pied) : raccord à 2,0 à 2,2 mm de l'axe, vers (64, 557, -13) et (70, 568, -19). Tubes au contact.
  Refaire `bassin-cuisse` après `jambe-pied` et `abdomen` : non fait avec la version finale de `jambe-pied`.
- `Iliolumbar vein` (abdomen) : 4,8 mm de l'axe de la veine iliaque interne, des deux côtés.

## Défauts d'outil, avec un cas
1. `libre` est sans effet entre deux vaisseaux déplacés ensemble dans certains cas : glutéale inférieure et ses veines, à droite.
2. `Inferior gluteal veins` : tronc en double près de (27, 930, -17). Un des deux tubes devrait être retiré du modèle.
3. Un résultat change de quelques règles (2 à 5) d'un calcul à l'autre quand l'abdomen a bougé d'une fraction de millimètre.
4. Une `cote` sur un voisin plus court que le vaisseau tire le bout de travers (cas de la veine iliaque externe) : donner la liste des deux voisins.

## Noms du modèle
- `Descending branch of lateral circumflex femoral artery` : la copie droite n'a pas de suffixe `.r`.
- `Superior medial genicular artery` (jambe-pied) monte dans le vaste médial : sans doute la descendante du genou.
- `Appendicular artery` est rangée ici mais naît de l'iléo-colique.

## Sources
`R` et `S` : pages reprises des fiches reçues. `A Gray` : anatomie classique de mémoire, **ouvrage non rouvert**, à confirmer. Les `xyz` viennent de coupes.

## Reprise à la réunion des régions (29 décembre 2026)
Fémorale et profonde de la cuisse, artères et veines : le premier calcul les laissait plus ondulées que le modèle. Tracés repris (`depart` et `passe` réguliers), mesurés et regardés à gauche.
Reste un léger coude de la veine fémorale vers (73, 728, 29), là où elle passe derrière l'artère, et 1,7 mm au plus dans le vaste médial.
