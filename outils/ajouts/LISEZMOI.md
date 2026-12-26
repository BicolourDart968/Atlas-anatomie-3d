# Structures ajoutées à l'atlas

Les modèles 3D n'ont pas toutes les structures du cours. On ajoute celles qui manquent en les décrivant par quelques points : un fichier
par région ici, assemblés dans `data/ajouts.json`. L'atlas en fait des maillages au chargement de la couche (`ajouts.js`) et les traite
ensuite comme les autres structures : couche, recherche, fiche, masquage, groupes, quiz, vue éclatée, deux qualités.

`phrenique.json` est l'exemple complet : un nerf, trois racines, un trajet différent à droite et à gauche.

## Marche à suivre

1. Vérifier que la structure manque vraiment : `node outils/ajouts-geo.mjs cherche <mots>` (français, anglais ou latin).
2. Regarder où elle passe : `coupe`, `proche`, `structure` (voir Commandes).
3. Écrire l'ajout dans `outils/ajouts/<région>.json`, avec `mesure` : à quoi il s'attache, ce qu'il longe et de quel côté.
4. `node outils/ajouts-mesure.mjs <région>` jusqu'à ce qu'il ne reste plus d'ERREUR. `--profil` et `--ajuste` aident à corriger.
5. `node outils/ajouts-voir.mjs <région> <mot>` et **regarder** les images : une mesure juste ne garantit pas une forme juste.
6. `node outils/ajouts.mjs --verifie <région>`, puis commit de la seule source de la région.

`data/ajouts.json` est un fichier produit : une seule personne le refait (`node outils/ajouts.mjs`, puis `node outils/precalcul.mjs` et `node outils/themes.cjs` pour les
chapitres de quiz), une fois toutes les régions finies. Chaque région se travaille et se regarde sans lui.

## Format

Tout est en **millimètres**, dans le repère de l'atlas : `x > 0` = gauche du sujet, `y` = haut, `z > 0` = avant.

```json
{
  "groupes": [{ "id": "English name", "fr": "Nom", "la": "Nomen", "groupe": "Groupe parent (anglais)" }],
  "ajouts": [
    {
      "id": "Phrenic nerve",
      "fr": "Nerf phrénique",
      "la": "Nervus phrenicus",
      "alias": ["autre nom cherché"],
      "couche": "nervous",
      "groupe": "Cervical plexus",
      "formes": [{ "tube": [[27.3, 1496.8, -7.2], [33.7, 1491, -5.2], [34.8, 1480.5, -2.8]], "r": 0.9 }],
      "fiche": { "from": "C3, C4 et C5", "course": "…", "muscles": ["Diaphragm"] },
      "mesure": { "bouts": [["Roots of brachial plexus", "Diaphragm"]], "rapports": [] }
    }
  ]
}
```

| Champ | |
|---|---|
| `id` | nom anglais, unique dans tout l'atlas, sans `.l` ni `.r` |
| `fr`, `la`, `alias` | nom affiché, latin, autres noms trouvés par la recherche (`alias` facultatif) |
| `couche` | `skeletal`, `joints`, `muscular`, `fascia`, `arteries`, `veins`, `heart`, `lymphoid`, `nervous`, `visceral` |
| `groupe` | nom anglais d'un groupe existant, ou déclaré dans `groupes` (facultatif, parents avant enfants) ; il décide aussi du chapitre de quiz |
| `cote` | `gd` (par défaut : la gauche est décrite, la droite est son miroir), `g`, `d` ou `m` (une seule structure, médiane ou impaire) |
| `formes` | une ou plusieurs formes, qui se touchent (branches, chefs) |
| `droite` | corrections du côté droit, voir plus bas |
| `couleur`, `comme` | facultatifs : `#rrggbb`, ou le nom anglais d'une structure de la même couche dont prendre la couleur. Sinon, celle du plus proche parent dans la hiérarchie |
| `fiche` | textes courts en français, clés de `FICHE_LABELS` dans `app.js` : `o` `i` `a` `n` (muscle), `from` `course` `motor` `sensory` `branches` `supplies` `muscles` `drains` `into` `clinical`… Une liste de noms **anglais** de l'atlas devient des liens |
| `mesure`, `note` | pour les outils et les relecteurs, absents du fichier du site |

### Formes

- **Tube** (nerf, vaisseau, ligament rond) : `{"tube": [[x, y, z, r], …], "r": 1}`. `r` = rayon ; par point, ou pour toute la forme.
- **Fuseau** (muscle, tendon, ruban) : `{"fuseau": [[x, y, z, demi-largeur, demi-épaisseur, dx, dy, dz], …], "tendon": [a, b]}`. Section
  elliptique ; `dx, dy, dz` = direction de la largeur, facultative (sinon transportée le long de la ligne : la donner au premier point
  suffit d'habitude). `tendon` : part de la longueur (0 à 1) rendue en tendon, blanche, au début et à la fin : `[0.06, 0.2]`. Les fibres
  suivent l'axe.
- **Nappe** (muscle plat, fascia, membrane) : `{"nappe": [contour, contour, …], "ep": 1, "fibres": "travers", "tendon": [a, b]}`. Chaque
  contour est une ligne de points, tous parcourus dans le même sens ; la surface passe de l'un à l'autre. Un contour d'un seul point fait
  une pointe. `ep` = épaisseur, `"boucle": true` ferme les contours (cône, manchon). `fibres` : `travers` (d'un contour à l'autre, par
  défaut) ou `long` ; `tendon` se compte dans le sens des fibres.

Les points sont lissés (la ligne passe exactement par chacun) et les extrémités fermées. Une branche commence sur la ligne centrale de la
forme qu'elle quitte. Comptez un point tous les 10 à 30 mm, plus serré dans les virages.

### Côté droit

La droite est le miroir de la gauche, mais les modèles ne sont pas toujours symétriques (thorax, abdomen, gros vaisseaux, quelques
muscles). Dans `droite` :

- `"points": {"0.4": [-37, 1435, 9.3]}` remplace le point 4 de la forme 0 (`"forme.contour.point"` pour une nappe). Ce qui suit `z` est
  gardé si on ne le donne pas. Coordonnées de droite, donc `x < 0`.
- `"formes": […]` remplace toutes les formes.
- `"mesure": {…}` remplace les clés données de `mesure`.

### Mesure

```json
"mesure": {
  "bouts": [["Roots of brachial plexus", "Diaphragm"], ["#0", null]],
  "traverse": ["Coracobrachialis"],
  "rapports": [
    { "avec": "Scalenus anterior muscle", "cote": "ant", "de": 0.09, "a": 0.24, "max": 3, "part": 0.9 },
    { "avec": "{Left|Right} subclavian vein", "cote": "post", "max": 5 }
  ]
}
```

- `bouts` : par forme, ce que touchent son début et sa fin. Un nom, une liste (n'importe laquelle), `"#0"` = la forme 0 du même ajout,
  `{"a": "Nom", "max": 3}` pour une autre tolérance que 1 mm, `null` = bout libre (signalé, sans échec).
- `traverse` : ce que la ligne centrale a le droit de traverser. À réserver à ce qui est vrai en anatomie ou à un défaut du modèle, à
  dire alors dans `note`.
- `rapports` : `avec` un nom ou une liste ; `cote` = où se trouve l'ajout par rapport à elle (`ant`, `post`, `lat`, `med`, `sup`, `inf`) ;
  `max` = distance (5 mm par défaut), `min` ; `de` et `a` limitent à une portion de la ligne (0 à 1) ; `part` = la distance doit tenir sur
  cette part de la portion, et pas seulement au plus près ; `forme` (0 par défaut).
- Noms : anglais, sans côté = le même côté que l'ajout ; `{Left|Right} …` pour les structures dont le nom porte le côté.
- Rarement : `dans_max` (part tolérée dans des structures non déclarées, 3 %), `angle_max` (45°), `separe: true` (morceaux disjoints).

## Commandes

```
node outils/ajouts-geo.mjs cherche|structure|proche|distance|reperes|coupe …   interroger la géométrie (aide en tête du fichier)
node outils/ajouts-geo.mjs coupe y=1400,1390 --cadre -70,10,-15,50 --image outils/captures/c
node outils/ajouts-mesure.mjs cou [mot] [--profil] [--ajuste [--pas 8]] [--avec tronc] [--detaille | --fluide]
node outils/ajouts-voir.mjs cou [mot] --vues av,g,60:10 --plus "Internal jugular vein" --cote l
node outils/ajouts.mjs [--verifie [région]]
node outils/ajouts-test.mjs [région]          intégration dans l'atlas (recherche, fiche, quiz…) et coût
```

Dans un navigateur : `http://localhost:8765/?ajouts=cou,tronc` lit directement ces sources, `?ajouts=` aucune.

La géométrie finale (recalages d'`app.js` et `data/trajets.json` compris) est relevée une fois dans `outils/captures/geo-*.bin` ; mesures et
coupes tournent ensuite sans navigateur. Le relevé se refait seul quand `app.js`, `index.json` ou `trajets.json` changent.

## Pièges

- **Se fier à la géométrie, pas au cours.** Le modèle a ses défauts : le scalène moyen passe devant la racine C5, le poumon enveloppe
  l'artère subclavière gauche, il n'y a pas de péricarde. On suit le modèle tel qu'il est et on garde les rapports vrais.
- **Les repères de l'index** sont des positions d'étiquette, parfois à quelques centimètres de l'os.
- **`--ajuste` sort de la structure par la surface la plus proche**, qui peut être la mauvaise (un nerf repoussé derrière la veine au lieu
  de devant). Relire chaque point déplacé ; au-delà de 3 mm, reprendre le trajet à la main.
- **Les surfaces du modèle se recouvrent** d'environ 1 mm, un peu plus en Fluide : jusqu'à 1 mm (2 en Fluide) sous une surface n'est pas
  compté. `note mord sur…` = la ligne est dehors mais le tube entame la voisine : réduire le rayon ou s'écarter.
- **`de`/`a` changent** quand on déplace des points : ce sont des parts de la longueur.
- **Un côté juste ne dit rien de l'autre** : lire les deux sorties, regarder les deux côtés.
- Un nom de musculature peut être `X muscle` ou `X` ; les outils acceptent les deux dans `mesure`, mais `fiche` et `comme` veulent le nom exact.
- `id` sert de clé aux fiches et aux chapitres de quiz : ne plus le changer une fois `data/ajouts.json` publié.
- Ne pas recopier les phrases du cours dans `fiche` : le dépôt est public.
