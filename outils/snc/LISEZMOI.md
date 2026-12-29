# Système nerveux central : règles, audit, reconstruction

## Reconstruire

`generer.py` écrit les structures reconstruites (une région par fichier de `regions/`, outils communs dans `formes.py`), `voisins.py` mesure les
voisines, `coupe.py` dessine des coupes.

```
ORIGINE=1 node outils/hors-os/extraire.mjs DOSSIER "" detaille nervous,arteries,veins,visceral,skeletal,reference   # le modèle sans nos formes
python -X utf8 outils/snc/recaler.py DOSSIER      # 3,5 min, une fois : amène les atlas publiés sur ce cerveau (DOSSIER/recalage.npz)
python -X utf8 outils/snc/generer.py DOSSIER      # data/snc.json, data/snc-vaisseaux.json, fin de data/index.json
python -X utf8 outils/snc/voisins.py DOSSIER
node outils/modeles.mjs && node outils/precalcul.mjs
```

Sources à placer soi-même dans `DOSSIER/sources` (CC BY 4.0, liens et tailles dans `SOURCES-3D.md`) : `allen/annotation_full.nii.gz` et
`neudorfer/labels_0.25.nii.gz`. Elles servent à `regions/profonds.py` : ventricules, noyaux gris, thalamus, hypothalamus, subthalamus.

Tronc cérébral (`regions/tronc.py`) : l'enveloppe du modèle (mésencéphale, pont, moelle allongée) ne bouge pas, car les nerfs crâniens et les
vaisseaux sont posés dessus ; tout l'intérieur est redessiné. `SOL` donne le plancher médian (aqueduc, 4e ventricule, canal central) selon la
hauteur : les colonnes de noyaux sont placées par leur distance à lui. Pour essayer une seule région : `generer.py DOSSIER tronc`.

Cervelet (`regions/cervelet.py`) : la surface des lobules du modèle ne bouge pas (tente et vaisseaux posés dessus) ; l'intérieur est repartagé sans
chevauchement, les folia creusés, la substance blanche ramifiée dans les lobules (`ecorce` : épaisseur du gris). Les branches sont DANS les
lobules : `cutDraw` d'`app.js` peint donc les lobules d'abord.

Compléments (`regions/complements.py`) : les structures absentes du modèle qui se posent d'après d'autres. Construits en second, ils lisent les
régions déjà faites (`fait(nom)`) : après un changement ailleurs, relancer aussi `complements`. Une forme déjà allégée s'inscrit dans `FINES`.

Une structure du modèle redessinée est inscrite dans `snc.replaced` de `data/index.json` : `id: [fichier neuf, fichier d'origine]`. L'atlas ignore
alors son ancien maillage, et `modeles.mjs` ne le garde pas en qualité Fluide. `snc.sources` dit d'où vient la forme ; la fiche l'affiche.

Les sections suivantes concernent les règles et l'audit.

Chaque structure a une fiche dans `regles/<région>.json`, présente ou absente du modèle. Régions : `cortex` (gyri, sillons, insula, limbique
cortical), `noyaux` (noyaux gris, thalamus, hypothalamus, région sous-thalamique, capsules), `faisceaux` (substance blanche),
`tronc`, `cervelet`, `moelle`, `ventricules` (cavités, plexus, citernes, méninges), `vaisseaux`.

```
node outils/hors-os/extraire.mjs DOSSIER "" detaille nervous,arteries,veins,visceral,skeletal,reference
python -X utf8 outils/snc/audit.py DOSSIER [--region noyaux] [--nom "Thalamus"] [--tout]
```

## Fiche

```json
"Subthalamic nucleus": {
  "fr": "Noyau subthalamique (de Luys)", "la": "Nucleus subthalamicus",
  "forme": "lentille biconvexe oblique en bas et en dedans",
  "dans": ["Cerebrum"], "morceaux": 1,
  "regles": [
    {"t": "volume", "min": 100, "max": 180, "src": "A Untel 2015, p. 12", "txt": "100 à 180 mm3 par côté"},
    {"t": "cote", "avec": "Substantia nigra", "k": "sup", "src": "S p.72", "txt": "au-dessus de la substance noire"}
  ],
  "conflits": [{"sujet": "limite latérale", "dits": ["S p.72 : …", "A Untel : …"], "retenu": "S"}]
}
```

- La clé est le nom anglais de l'index, sans `.l` ni `.r`. Une structure absente du modèle : nom anglais de la Terminologia Anatomica et
  `"absente": {"interet": 1 à 3, "difficulte": 1 à 3, "cours": true ou false, "note": "…"}` (3 = le plus fort) ; ses règles servent à la construire.
- `src` obligatoire : `S p.72` (synthèse, page du PDF) ; sinon `A` + ouvrage ou article + page ou tableau. `"averifier": true` si la valeur
  vient de la mémoire et n'a pas été relue dans la source.
- `forme` : ce que l'œil doit voir, une ou deux phrases. `dans` : structures qui la contiennent ou qu'elle a le droit de chevaucher (parent, faisceau traversé).
- `morceaux` : nombre de morceaux attendu (1 par défaut).

## Types de règles (longueurs en mm, volumes en mm³ par côté)

| `t` | Champs | Tient quand |
|---|---|---|
| `volume` | `min`, `max` | volume de la structure (d'un côté si elle est paire) |
| `taille` | `axe` `lr` `ap` `si`, ou `grand` `moyen` `petit` (axes propres), `min`, `max` | étendue |
| `acpc` | `lat`, `ant`, `sup`, `tol` | centre à cette place depuis le milieu de la ligne CA-CP (latéral, en avant, au-dessus) |
| `cote` | `avec`, `k` (`med` `lat` `ant` `post` `sup` `inf`), `min` (0,9) | là où les deux se font face le long de `k`, la structure est du côté `k` |
| `contact` | `avec`, `d` (1,5), `min` (0) | surfaces à moins de `d` ; `min` : part de la surface exigée |
| `loin` | `avec`, `d` | jamais à moins de `d` |
| `dans` | `avec`, `min` (0,9) | part du volume à l'intérieur |
| `hors` | `avec`, `max` (0,03) | part du volume à l'intérieur, au plus |
| `entre` | `avec: [A, B]`, `d` (8), `min` (0,8) | entre A et B, à moins de `d` des deux |
| `relie` | `avec: [A, B, …]`, `d` (2) | atteint chacune, d'un seul tenant |
| `croise` | `vrai` | passe la ligne médiane (ou, si faux, ne la passe pas) |
| `rapport` | `avec`, `min`, `max` | volume divisé par celui de `avec` |
| `oeil` | | seulement jugé en image |

`avec` : un nom, ou une liste (l'union) ; `groupe:Thalamic nuclei` pour un groupe ; `@Nom` pour le côté opposé.
`ou` (facultatif) limite la règle : `{"axe": "ap", "soi": [0, 0.3]}` part de sa propre étendue (0 = en bas, en arrière ou en dedans), ou
`{"axe": "si", "niv": "Pons"}` à la hauteur d'une structure.

Vérifié d'office : maillage fermé, nombre de morceaux, symétrie gauche-droite, chevauchement avec toute structure absente de `dans`.

Une règle ne se desserre pas pour faire passer une structure ; une règle changée se dit et se justifie. Un score ne prouve pas une forme : regarder.
