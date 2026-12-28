# bassin-cuisse : état au passage dans le cloud (43 vaisseaux, coordonnées en mm, côté gauche)

## À faire en premier
**Les règles du JSON sont en avance d'un tour sur `deplacements/bassin-cuisse.npz`** : la dernière version n'a été ni calculée ni mesurée.
Relancer `refaire.py`, puis `mesurer.py --cote lr`, puis regarder. **Le côté droit n'a jamais été calculé** : aucune correction n'y est vérifiée.

## Scores mesurés
| | gauche + médiane | droite |
|---|---|---|
| modèle, sans fiche (formes et contacts seulement, nerfs non corrigés) | 3/43 | 4/38 |
| tours 1 et 2 | 12/43 (696/801 règles), puis 15/43 (712/807) | jamais |
| tour 3 (le .npz actuel) | 20/43, 765/849 | jamais |
| tour 4 (le JSON actuel) | **non calculé** | non calculé |

La première ligne n'exige pas les règles propres : elle ne se compare pas aux suivantes.

## Ce qui est bon à gauche
- Tour 1, image regardée : iliaques communes, externes et internes sans dents de scie, dans l'axe de la veine cave et des iliaques externes.
- Tour 3, coupes : veine iliaque commune gauche en (1, 1010, 24), en avant de l'artère sacrale médiane, qui la touche encore vers (1, 1014, 18).
- Fémoraux : ordre nerf, artère, veine tenu dans le triangle ; canal des adducteurs et hiatus (y 568) tenus.
- Obturatrice : naît de la division antérieure (dans le modèle : de la glutéale inférieure) et passe par le canal obturateur.
- Glutéaux supérieurs au-dessus du piriforme, inférieurs au-dessous ; pudendaux derrière l'épine ischiatique ; épigastriques inférieurs nés
  des iliaques externes, derrière le droit.

## Défauts restants (tour 3) et ce que le tour 4 tente
- **Bifurcation, le défaut signalé** : l'artère iliaque commune droite, encore à sa place du modèle, recouvre d'environ 5 mm la veine gauche vers
  (0, 1015, 25). Ses points de passage (z 37,5 à y 1019) l'écartent vers l'avant ; à vérifier dès que la droite est calculée.
- **Perforantes** : dans le modèle elles passent DEVANT le fémur. Artères : 11/70 points dans l'os, veines : 28/71 (jusqu'à 10,8 mm). Tour 4 :
  une tranche de x par point de passage et les bouts menés jusque dans le vaste latéral.
- **Profondes de la cuisse** : artère encore dans le court adducteur (8 points, 2,4 mm), veine dans le vaste médial (7 points, 2,6 mm), coude vers
  (93, 701, 6) : les perforantes tirent sur elles. À juger une fois celles-ci en place.
- **Branche descendante** (circonflexe latérale) : dans le vaste intermédiaire, 7 points, 4,3 mm ; points de passage manqués de 5 à 15 mm.
- Veines circonflexes : coudes à la naissance, (71, 835, 39) et (76, 829, 29). Naissances déplacées au tour 4.
- Glutéaux supérieurs : coude de 119° (artère) et 86° (veine) vers (61, 916, -48). Le vaisseau se réfléchit sur le bord de la grande échancrure :
  `pli` à 120, mais la sinuosité (0,62 et 0,72 pour 0,80) reste en écart. Veine 2,8 mm dans le piriforme (3 points).
- Obturatrice : 2 points, 1,9 mm dans l'obturateur interne vers y 870-880.
- Honteuse externe superficielle : 4 points dans la veine fémorale vers (38, 857, 60) ; elle doit passer en avant.
- Fémorale : jonction poplitée, artère 0,8 mm, veine 3,2 mm hors de l'axe à (69, 568, -19). jambe-pied a été recalculé entre-temps : refaire
  bassin-cuisse après jambe-pied et abdomen, puis revérifier. Le raccord avec la veine cave refaite n'a pas été contrôlé.
- Dorsale du pénis (6 raccords à 1,0 mm), veine dorsale profonde (1,8 mm à (-1, 827, 37)), appendiculaire (2 raccords) : non traités.

## Essais qui ont échoué
- Fenêtre `soi` étroite (± 0,02) : le correcteur lit la part de longueur du **modèle**, l'audit celle du trajet **refait**. Si les longueurs
  changent, l'audit vise un autre nœud (erreurs de 5 à 15 mm). Le tour 4 réunit les deux parts.
- Beaucoup de `passe` dans une fenêtre large : chacun ne tire que le nœud le plus proche ; les autres restent devant l'os.
- Points de passage serrés sur les iliaques : leurs nœuds sont espacés d'environ 6 mm. Règles `cote` et peu de points, `poids` 60 au croisement.
- `poids` 20 ne suffit pas à faire traverser le fémur ; 80 au tour 3.
## Défauts d'outil
- `f` vaut 0,5 pour les morceaux non reliés à l'origine (3 perforantes sur 4) : `soi` n'y distingue rien, il faut des fenêtres `dela`.
- Pas de tracé de départ : un vaisseau du mauvais côté d'un os doit le traverser pendant le calcul. Un champ `depart` réglerait les perforantes.
- `Inferior gluteal veins` et `Superior gluteal veins` ont un moignon en double du tronc près de (27, 930, -17). Il a un bout libre et les
  artères le repoussent, d'où le `libre` de leurs fiches (l'audit continue de compter les croisements).

## Noms du modèle
- `Descending branch of lateral circumflex femoral artery` : la copie droite n'a pas de suffixe `.r`.
- `Superior medial genicular artery` (jambe-pied) monte de y 556 dans le vaste médial : sans doute la descendante du genou.
- `Appendicular artery` est dans cette région mais naît de l'iléo-colique ; l'appendice du modèle descend à travers les iliaques droits (`limites`).

## Sources
Pages `R` et `S` : lues. `A Gray` : anatomie classique de mémoire, ouvrage **non rouvert** ; à confirmer avant de s'y fier. Les `xyz` viennent de coupes.
