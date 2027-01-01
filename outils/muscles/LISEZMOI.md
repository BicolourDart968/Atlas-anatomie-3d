# Règles strictes des muscles

Chaque muscle a une fiche de règles dans `regles/<région>.json`. L'audit les mesure toutes, des deux côtés ; le correcteur déforme les
muscles jusqu'à ce qu'elles tiennent. Même principe que `outils/nerfs`.

Régions : `tete-cou`, `tronc-dos`, `epaule-bras`, `avant-bras-main`, `bassin-cuisse`, `jambe-pied`.

```
python3 -m venv VENV && VENV/bin/pip install numpy==2.1.3 scipy==1.15.3 pillow
node outils/hors-os/extraire.mjs DOSSIER "?calcul&avant-muscles" detaille skeletal,muscular,nervous,arteries,veins,joints,visceral,fascia,insertions
python outils/muscles/decrire.py DOSSIER "Humerus"                                  # reliefs d'un os, voisins d'un muscle, noms (--cherche)
python outils/muscles/audit.py DOSSIER --region jambe-pied [--muscle Soleus] [--cote l] [--tout] [--sans]    # --sans : avant correction
python outils/muscles/corriger.py DOSSIER jambe-pied [--muscle "Soleus;Plantaris"]                           # écrit data/muscles.json
python outils/muscles/voir.py DOSSIER --montre "Soleus muscle;Fibula;Tibia" --vues av,ar,g --coupe 300 --nom essai    # avant | après
python outils/muscles/deplaces.py DOSSIER            # deplaces.json : muscles déplacés de plus de 1 mm
python outils/muscles/voisins.py DOSSIER --md outils/muscles/voisins.md    # nerfs et vaisseaux gênés ou libérés
node outils/precalcul.mjs && node outils/versions.mjs                                                        # à la fin, une seule fois
```

`data/muscles.json` est appliqué par l'app après les corrections existantes. Tant que `data/calculs` n'est pas refait, il ne se voit qu'avec
`?calcul` dans l'adresse ; `?avant-muscles` charge l'atlas sans lui.

## Ce qui est exigé de tous les muscles, sans l'écrire

| Règle | |
|---|---|
| `fiche` | au moins une origine, une terminaison et deux rapports |
| `nom` | le nom affiché est celui de la fiche (`"nom": "…"` en français, ou `{"fr": …, "en": …, "la": …}`) |
| `continu` | un seul morceau, ou `pieces` morceaux (interosseux, élévateurs des côtes…) : un écart de plus de 1 mm sépare |
| `os` | 3 % au plus de la surface à plus de 1 mm dans un os, jamais plus de 3 mm |
| `muscle` | la même chose dans tout autre muscle, sauf ceux de `fusion` |
| `fusion` | un recouvrement admis par `fusion` et sous le seuil à l'origine le reste après correction ; la mesure dit les recouvrements d'origine |
| `volume` | entre les deux bornes de `volume` (cm³), si la fiche en donne |
| `symetrie` | même forme des deux côtés, à 4 mm |
| `surface` | après correction, 2 % au plus de la surface tournée de plus de 40°, 0,2 % retournée |

Les gaines, bourses, rétinaculums, ligaments et aponévroses de la couche (`"autre": true`, reconnus à leur nom) enveloppent leurs voisins : ni
`fiche` ni `muscle` pour eux.

## Fiche d'un muscle

```json
"Brachialis muscle": {
  "nom": "Muscle brachial",
  "origine": [{"a": "Humerus", "zone": [["f", 0.45, 0.95], ["face", "ant", 80]], "src": "fiche", "txt": "moitié inférieure de la face antérieure de l'humérus"}],
  "fin": [{"a": "Ulna", "zone": [["pres", "Coronoid process of ulna", 25]], "src": "fiche", "txt": "tubérosité de l'ulna"}],
  "fusion": ["…"], "fusion_src": "pourquoi ces deux muscles sont vraiment confondus",
  "volume": [80, 250], "volume_src": "de mémoire : …",
  "regles": [{"t": "sous", "avec": "Short head of biceps brachii", "k": "ant", "ou": ["Humerus", 0.5, 0.95], "src": "Gray", "txt": "en arrière du biceps"}]
}
```

- `origine`, `fin` : `a` structure (os, membrane, aponévrose, tendon…), `zone` sur elle, `d` mm de tolérance (2). Une ligne par insertion.
- `fusion` : muscles réellement unis ou digités avec lui (tendon commun, chefs d'un même muscle là où ils s'unissent). Jamais pour cacher un défaut.
  `{"avec": "…", "ou": fenêtre}` quand ils ne sont unis que là (tendon commun). Le correcteur tolère leur recouvrement d'origine, pas davantage.
- Un muscle partagé en plusieurs chefs a une fiche par chef.
- `limites` : `{"os": "raison"}` ou `limite` dans une règle : écart impossible à corriger à cause du modèle. Il reste compté comme faux, à part.
- `fige` : raison de ne pas déformer ce muscle (la correction le dégraderait).

Zone (toutes les conditions tiennent) :

| | |
|---|---|
| `["f", 0.1, 0.4]` | part de la longueur de l'os depuis son bout proximal (haut ; arrière du pied ; dedans pour un os transversal) |
| `["ant", 0, 0.5]` | part de l'étendue de l'os le long d'une direction, 0 au bord `ant` |
| `["face", "ant+med", 70]` | normale à moins de 70° de cette direction |
| `["pres", "Greater trochanter", 20]` | à moins de 20 mm d'un repère de l'atlas (ramené sur l'os), ou d'un repère calculé |

Fenêtre `ou` d'une règle (points du muscle) : `["Humerus", 0.1, 0.4]`, `["Hip bone", 0, 0.3, "ant"]`, `{"pres": structure, "d": mm}`,
`{"niv": structure, "m": marge}`, `{"dela": repère, "vers": "inf"}`, ou une liste. Repères : `{"repere": nom, "dans": os}`, `{"bord": [structure,
direction]}`, `{"centre": structure}`, `{"entre": [r1, r2, part]}`, `{"xyz": [mm]}` côté gauche, en dernier recours.
Directions : `ant` `post` `sup` `inf` `lat` `med`, sommes (`ant+med`) ou `[x, y, z]`. L'avant-bras du modèle est en supination, le bras écarté.

| `t` | Tient quand | Part |
|---|---|---|
| `sur` / `sous` | superficiel à / profond par rapport à `avec`, la surface étant du côté `k` ; mesuré là où ils se recouvrent | 90 % |
| `cote` | tranche par tranche (le long de `axe`, `sup` par défaut), son centre est du côté `k` de celui de `avec`, à 60° près ; `d` : et à moins de d mm | 90 % |
| `longe` / `loin` | surfaces à moins / à plus de `d` mm, dans chaque tranche | 90 / 100 % |
| `entre` | entre les deux structures de `avec` | 80 % |
| `passe` | un point à moins de `d` mm d'un repère ou d'une zone (`"par": {"os": "Tibia", "zone": […]}`) : gouttière, poulie | |
| `etendue` | le long de l'os `sur` (ou de `k`), commence dans `debut` et finit dans `fin` (parts, hors de 0-1 permis) | |
| `bout` | son extrémité `vers` une direction est à moins de `d` mm de la zone de `a` | |
| `insere` | couvre au moins `min` de la zone de `a` (insertion large), à `d` mm (4) près | 50 % |

## Correction

`corrige` règle le correcteur, sans toucher à la mesure : `lisse` (1 ; plus grand = plus raide), `portee` (2.6 ; portée d'un nœud, en nombre de `pas` ; 5 à 6 pour un déplacement de plusieurs centimètres, sinon la surface plisse), `cede` (1 ; 0 = ne cède pas à ses voisins, 3 = cède
beaucoup), `libre` (voisins que le calcul ignore), `pas` (mm entre nœuds), `ordres` :

- `{"t": "etire", "sur": "Humerus", "de": 0.27, "a": 0.36, "fixe": 0.7}` : la partie du muscle à 0,27 de l'os va à 0,36, ce qui est au-delà de 0,7 ne bouge pas ;
- `{"t": "vers", "ou": fenêtre, "a": structure, "zone": […], "d": 1, "ensemble": true}` : amène ces points contre une structure ;
- `{"t": "champ", "ou": fenêtre, "pts": [[x, y, z, dx, dy, dz], …]}` : déplacement connu en quelques points (mm, côté gauche), interpolé entre eux ;
- `{"t": "pousse", "ou": fenêtre, "mm": [x, y, z]}` : en dernier recours.

`origine` et `fin` non tenues tirent toutes seules le bout du muscle vers la zone quand il en est à 8 mm au plus (`"tire": true` pour tirer de plus loin, `false`
pour l'empêcher).

La gaine commune des fléchisseurs a son propre outil, `gaine.py DOSSIER` : son toit suit une hauteur choisie, sous le long palmaire et sous le rétinaculum tracé par `outils/tubes/passages.py`. Le correcteur ne la connaît pas.

## Écrire une règle

1. Une règle vient d'une source : `fiche` (data/fiches, data/facts.json, data/desc), `S p.` ou `R p.` (synthèse, dossier de TP) si le texte est dans le dépôt,
   `Gray` pour l'anatomie classique, avec « de mémoire » pour ce qui n'a pas été relu. Aucune référence inventée.
2. Elle décrit le corps, jamais la position actuelle du modèle. `decrire.py` sert à trouver où est un relief sur l'os.
3. Origine et terminaison avec leur relief, superficiel ou profond par rapport à quels voisins, de quel côté, par quelle gouttière.
4. Aucun seuil desserré pour faire passer un muscle.
5. Une règle juste ne garantit pas une forme juste : regarder chaque muscle corrigé, de deux côtés et en coupe.
