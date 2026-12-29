# Lot tête et cou

Départ : 55541b3. Un commit par nerf. Scores mesurés par `audit.py` sur une extraction refaite après le dernier changement, regardés en image des deux côtés, sous deux angles au moins.

| Nerf | Gauche | Droite | Où |
|---|---|---|---|
| Glosso-pharyngien | 29/31 → 30/31 | 29/31 → 30/31 | `nerfs.json` |
| Facial | 15/24 → 24/25 | 19/24 → 24/25 | `nerfs.json` |
| Grand auriculaire | 15/18 → 17/18 | 15/18 → 17/18 | `nerfs.json` |
| Transverse du cou (suit l'origine du précédent) | 11/14 → 12/14 | 10/14 → 11/14 | `nerfs.json` |
| Accessoire | 17/22 → 22/22 | 19/22 → 22/22 | `nerfs.json` |
| Laryngé supérieur | 17/18 → 18/18 | 17/18 → 18/18 | `nerfs.json` |
| Hypoglosse | 25/29 → 28/29 | 25/29 → 29/29 | `nerfs.json` |
| Oculomoteur | 29/31 → 31/31 | 28/31 → 31/31 | `P3_NERFS` |
| Ophtalmique | 15/17 → 17/17 | 14/17 → 17/17 | `P3_NERFS` |
| Maxillaire | 17/21 → 20/21 | 16/21 → 20/21 | `P3_NERFS` |
| « Rameau méningé du maxillaire » | 11/14 → 13/14 | 10/14 → 13/14 | `nerfs.json` |

## Vrais défauts corrigés
- IX : traversait les carotides et la jugulaire ; il passe entre les deux carotides. VII : dans le masséter et les veines de la parotide, contacts avec l'os et l'artère transverse.
- Grand auriculaire : ne contournait pas le bord postérieur du sterno-cléido-mastoïdien. XI : dans la jugulaire et le digastrique. Laryngé supérieur, XII : mauvais côté de la carotide externe ; XII aussi dans la veine faciale et l'artère vertébrale.
- III : le rameau du droit inférieur manquait. V1 : trop latéral dans le sinus caverneux, rameaux frontaux droits détachés. V2 : tronc plus gros que le foramen rond ne le permet, rameaux labiaux contre les vaisseaux angulaires.
- Le « rameau méningé » est, dans le modèle, l'auriculo-temporal (V3) : il traversait l'artère maxillaire, il passe au-dessus d'elle, derrière le col de la mandibule ; à droite, un rameau détaché est rattaché.

## Règles réécrites (mal mesurées, pas assouplies pour passer)
- IX : points de passage et fenêtres recalés, trois étaient tombés dans la carotide externe déplacée depuis.
- VII : la veine verticale de la parotide porte trois noms dans le modèle, les trois comptent, fenêtre arrêtée à z = 12 ; voisinage du VIII mesuré avec ses deux branches ; distance à la carotide externe 9 → 11 mm. Ajout : le rameau buccal passe en dehors du buccinateur (Gray).
- Grand auriculaire : fenêtres placées sur la portion qui contourne, puis sur celle qui croise. XI : fenêtre du digastrique remontée, plus bas le nerf est déjà sorti. XII : fenêtre de la carotide externe là où elle existe.
- III : règle de la carotide arrêtée à z = 25 au lieu de 27, au-delà le nerf s'écarte vers la fissure orbitaire (un seul point, à 6 mm de l'artère, faisait échouer le côté droit).
- III, V1, V2, VII : calibre donné en liste, car l'audit mesure jusqu'au bout d'une branche terminale plus fine que le tronc.
- Auriculo-temporal : l'artère temporale n'est demandée qu'en dehors de x = 50 mm (le début est sous le foramen ovale, à 26 mm d'elle) ; le col, jusqu'à x = 47 mm.

## Règle perdue
- IX, « contourne le bord latéral du stylo-pharyngien », des deux côtés (5,3 mm) : la carotide externe du modèle est enfoncée dans ce bord. Déclarée `limite` ; il faudrait bouger l'artère.
- Aucune autre règle perdue sur tous les nerfs des fiches tête et cou, voisins compris.

## Ce qui reste
- Transverse du cou : en dedans de la jugulaire externe à 66 % (90 demandés) ; sur la face latérale du sterno-cléido-mastoïdien à 80 % à gauche, 66 % à droite. Pas corrigé : hors de la liste, seulement amélioré.
- XII gauche : 1,6 mm dans le sterno-cléido-mastoïdien, 1,3 mm dans le stylo-hyoïdien (`limite`).
- `pli` en `limite` pour VII, grand auriculaire, V2 et auriculo-temporal (et transverse droit) : fourches et trajets en boucle.
- Carotide externe du modèle très médiale : le laryngé supérieur garde de légers angles pour passer en dedans.
- Trijumeau (tronc, hors de la liste), comme au départ : émergence du pont en échec des deux côtés, trajet dans le pont et ganglion à gauche, calibre et citerne à droite.
- Vague : ni sa clé ni ses scores n'ont changé (lot `cou-thorax`), aucun nerf n'a été poussé dedans.

## À refaire après la réunion
`data/calculs`, `data/envers.json` et `data/versions.json` : `calculs.js` et `nerfs.json` ont changé, l'atlas publié ne montre pas encore ces corrections. `smoke.mjs` n'a pas été lancé.

## Images (avant à gauche, après à droite, côté gauche du corps)
![IX](images/tete-cou-ix.png) ![VII](images/tete-cou-vii.png) ![Grand auriculaire](images/tete-cou-ga.png)
![XI](images/tete-cou-xi.png) ![XII](images/tete-cou-xii.png) ![Auriculo-temporal](images/tete-cou-at.png)
