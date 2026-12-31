# Règles strictes des trajets de nerfs

Chaque nerf périphérique a une fiche de règles dans `regles/<région>.json`. L'audit les mesure toutes, le correcteur déplace les nerfs
jusqu'à ce qu'elles tiennent. `outils/rapports-liste.js` (plus ancien) reste pour les artères et les veines ; pour un nerf, c'est ici.

Régions : `ms-haut` (plexus brachial, épaule, bras, troncs médian, ulnaire et radial entiers), `ms-bas` (branches de l'avant-bras et de la
main), `mi-haut` (plexus lombaire et sacré, fesse, périnée, cuisse, saphène), `mi-bas` (jambe et pied), `tete` (nerfs crâniens),
`cou-tronc` (X, XI, plexus cervical, phrénique, intercostaux, sympathique).

```
node outils/hors-os/extraire.mjs DOSSIER "?avant-nerfs" detaille skeletal,muscular,nervous,arteries,veins,joints,visceral,fascia
python outils/nerfs/audit.py DOSSIER --region ms-haut [--nerf Median] [--cote lr] [--tout] [--sans]    # --sans : avant correction
python outils/nerfs/corriger.py DOSSIER ms-haut [--nerf "Median nerve;Ulnar nerve"]                    # écrit data/nerfs.json
python outils/nerfs/voir.py --nom x --montre "Median nerve;Humerus" --cadre "Humerus" --cote l --vues av,g,d,ar
node outils/precalcul.mjs && node outils/versions.mjs                                                   # à la fin, une seule fois
```

## Ce qui est exigé de tous les nerfs, sans l'écrire

| Règle | |
|---|---|
| `continu` | un seul morceau, ou chaque morceau attaché à un nerf |
| `os` | aucun point de la ligne centrale dans un os (sauf ceux de `traverse`) |
| `muscle` | 3 % des points au plus à plus de 1 mm sous la surface d'un muscle non déclaré |
| `vaisseau`, `nerf` | la ligne centrale n'entre dans aucun vaisseau ni autre nerf (sauf à moins de 12 mm d'une attache) |
| `pli` | coude de 50° au plus sur 16 mm (`"pli": 80` pour un nerf qui tourne vraiment court), pas de zigzag |
| `couvert` | les règles propres décrivent au moins 80 % du tronc du nerf |

## Fiche d'un nerf

```json
"Median nerve": {
  "origine": [{"a": "Medial cord of brachial plexus", "src": "S p.309"}],
  "fin": [{"a": "Flexor retinaculum of wrist", "d": 5}],
  "traverse": ["Superficial head of pronator teres"],
  "regles": [
    {"t": "cote", "avec": "Brachial artery", "k": "lat+ant", "d": 4, "ou": ["Humerus", 0.14, 0.42], "src": "S p.309", "txt": "latéral à l'artère brachiale au tiers supérieur du bras"}
  ]
}
```

- `origine` : troncs d'où il naît (`a`, liste = l'un d'eux) ; le premier fixe le bout proximal ; `d` mm de tolérance (1,5) ; `pres` : repère où
  il doit naître ; ou `{"par": repère, "d": mm}` pour un bout libre (trou osseux…).
- `fin` : structures atteintes (surface, `d` 2 mm).
- `traverse` : muscles, os ou vaisseaux qu'il traverse **vraiment** en anatomie ; `"*"` = tous les muscles (rameaux musculaires seulement).
- `detache` : nerfs que l'un de ses bouts touche par hasard dans le modèle : le correcteur ne l'y attache pas.
- `regles` : `t` type, `avec` structure(s), `ou` fenêtre, `min` part exigée, `src` source, `txt` énoncé en français, `toutes: true` pour
  mesurer aussi les branches (sinon seulement le tronc : du bout d'origine au bout le plus lointain), `poids` (1,5 ; 4 pour `passe`) pour le correcteur.
- `calibre` : diamètre voulu en mm, ou une liste du début à la fin du nerf (`[4.5, 4, 3.5]`) : le correcteur épaissit ou affine le tube. Valeurs communes dans `calibres.json` ; `null` dans la fiche garde l'épaisseur du modèle (structure ajoutée, déjà au bon rayon).
- `rameaux` : épaisseur des rameaux par rapport au tronc (`0.5`) quand le nerf et ses fins rameaux sont un seul maillage.
- `suite` : structures qui le prolongent (faisceau → nerf) : lignes à 1,5 mm au plus, diamètres dans un rapport de 1,35 au plus.
- Un côté à part : `"seul": "l"` ou `"r"` sur une règle ; un champ suivi de `_l` ou `_r` (`calibre_r`) remplace le champ commun. Coordonnées toujours en x positif.
- `libre` : structures que la correction ne repousse pas (le nerf du modèle doit les retraverser) ; l'audit, lui, les compte.
- `fige` : raison de ne pas déplacer ce nerf (la correction le dégraderait) ; l'audit le mesure quand même.
- `limites` : `{"muscle": "raison"}`, ou `limite` dans une règle : écart impossible à corriger **à cause du modèle**, avec la raison. Il
  reste compté à part, jamais comme juste.

| `t` | Tient quand | Part par défaut |
|---|---|---|
| `cote` | du côté `k` (`ant` `post` `sup` `inf` `lat` `med`, ou `ant+med`) de `avec`, à 60° près, et à moins de `d` mm | 90 % |
| `longe` | surfaces à moins de `d` mm | 90 % |
| `loin` | surfaces à plus de `d` mm | 100 % |
| `entre` | dans l'interstice de `avec: [A, B]` (A et B : un nom ou une liste), à moins de `d` mm des deux | 80 % |
| `sous` / `sur` | `avec` le recouvre / est derrière lui, dans la direction `k` de la surface (`ant` pour la face antérieure du bras) | 90 % |
| `hors` | hors de `avec` | 97 % |
| `dans` | traverse `avec` | 5 % |
| `passe` | passe à moins de `d` mm du repère `par` (et du côté `k`) | un point |
| `frac` | entre les repères `de` et `a`, à une part comprise dans `f: [0.3, 0.6]`, mesurée le long de `k` | 90 % |

Repères : `{"bord": [structure, direction]}` point extrême d'une structure ; `{"centre": structure}` ; `{"entre": [r1, r2, part]}` ;
`{"xyz": [mm]}` côté gauche, en dernier recours.

Fenêtres `ou`, une condition ou une liste (toutes doivent tenir) : `["Humerus", 0.1, 0.4]` part de la longueur d'un os depuis son bout
proximal ; `{"pres": structure, "d": mm}` ; `{"niv": structure, "m": marge}` à sa hauteur ; `{"soi": [0, 0.3]}` part du nerf depuis son
origine ; `{"dela": repère, "vers": "inf"}` au-delà d'un repère.

## Écrire une règle

1. Une règle vient d'une source : `R p.` (dossier de TP), `S p.` (synthèse), ou `A` + ouvrage pour l'anatomie classique que le cours ne dit pas.
2. Dire **de quel côté** et **où**, jamais seulement « longe » : c'est ainsi que le nerf médian était faux avec des règles toutes justes.
3. Tout le trajet est décrit, d'un repère au suivant : origine, chaque passage obligé (canal, arcade, sillon), chaque croisement, fin.
4. Ne jamais desserrer un seuil pour faire passer un nerf. Un écart qui vient du modèle se déclare dans `limites`.
5. Une règle juste ne garantit pas une forme juste : regarder chaque nerf corrigé, de face et de profil.

## Retoucher sans tout refaire : `retoucher.py`

`python outils/nerfs/retoucher.py DOSSIER [--nerf "A;B"] [--cote lr] [--max 9] [--essai]`, DOSSIER étant une extraction `?avant-nerfs`.
`corriger.py` repart du modèle brut ; `retoucher.py` part du tracé actuel et n'écarte un nerf que de ce qu'il touche encore. Une retouche n'est
gardée que si elle gagne sans faire perdre une règle au nerf ni à ses voisins, et sans le plier de plus de 8° nulle part (sinon il ondule entre les
obstacles). Elle écrit `data/nerfs.json` et les tubes `P3_NERFS` de `calculs.js`. Environ 15 minutes pour tous les nerfs ; les résultats sont gardés
dans `DOSSIER/retouches`. Regarder ensuite les nerfs déplacés : l'audit ne voit pas tout.
