# Règles strictes des trajets d'artères et de veines

Même méthode que les nerfs (`outils/nerfs/LISEZMOI.md`, à lire d'abord : types de règles, repères, fenêtres `ou`, champs des fiches), et même
code. Chaque vaisseau a une fiche dans `regles/<région>.json` ; l'audit mesure ses règles, le correcteur replace sa ligne centrale puis
**refait son tube à neuf** : sections rondes, rayon régulier, bouts arrondis, chaque branche entrant dans son tronc.

Régions : `tete-cou` (hors du crâne), `cerveau` (intracrâniens, orbite), `thorax`, `abdomen`, `bassin-cuisse`, `jambe-pied`, `ms-haut` (subclaviers
exclus, axillaires au coude), `ms-bas` (avant-bras, main).

```
node outils/hors-os/extraire.mjs DOSSIER "?avant-vaisseaux" detaille skeletal,muscular,nervous,arteries,veins,heart,joints,visceral,fascia,lymphoid
python outils/vaisseaux/mesurer.py DOSSIER --region thorax --cote lr [--vaisseau "Azygos vein"] [--tout] [--resume] [--sans]
python outils/vaisseaux/mesurer.py DOSSIER --formes --vaisseau "Azygos vein"      # sans fiche : seulement les défauts de forme et de contact
python outils/vaisseaux/refaire.py DOSSIER thorax [--vaisseau "Azygos vein;Hemi-azygos vein"]   # écrit deplacements/thorax.npz
python outils/vaisseaux/image.py DOSSIER x.png --montre "Azygos vein;Thoracic aorta;skeletal" --vif "Azygos vein" --vues av,g --avant
# à la fin, une seule fois, les huit régions recalculées dans cet ordre (deux tours pour les quatre premières) :
#   thorax abdomen bassin-cuisse jambe-pied cerveau tete-cou ms-haut ms-bas thorax abdomen bassin-cuisse jambe-pied
python outils/vaisseaux/retoucher.py DOSSIER                                     # une fois, après tout calcul de la cuisse, du genou ou du thorax
python outils/vaisseaux/retoucher.py DOSSIER --traces                            # ensuite : grande saphène posée sur sa ligne écrite (TRACES)
python outils/vaisseaux/retoucher.py DOSSIER --fourche                           # et la fourche des carotides (FOURCHE)
# assembler depuis deux extractions SANS la couche fascia (sinon les veines superficielles sont déjà déplacées par p2Fix, et finissent à côté) :
node outils/hors-os/extraire.mjs DOSSIER_NU "?avant-vaisseaux" detaille skeletal,muscular,nervous,arteries,veins,heart,joints,visceral,lymphoid
node outils/hors-os/extraire.mjs DOSSIER_FLUIDE "?avant-vaisseaux" fluide (mêmes couches, sans fascia)
python outils/vaisseaux/refaire.py DOSSIER_NU --assembler DOSSIER_FLUIDE          # data/vaisseaux-detaille.json et -fluide.json
# puis l'arc sous-clavière, axillaire, brachiale, sur la géométrie affichée (aligner.py, en tête) ; les nerfs du plexus se posent dessus :
python outils/vaisseaux/aligner.py DOSSIER DOSSIER_FLUIDE --essai ESSAI && python outils/vaisseaux/aligner.py DOSSIER DOSSIER_FLUIDE
# puis, sur la géométrie affichée d'après aligner.py, carotides et axillaire régulières, collatérales plus fines (calibrer.py, en tête) ;
# une seule fois : relancé sur son résultat, il adoucirait encore les axes
python outils/vaisseaux/calibrer.py DOSSIER DOSSIER_FLUIDE --essai ESSAI
python outils/tubes/plexus.py ESSAI && python outils/tubes/affiner.py ESSAI
# puis, sur un nouveau relevé avec ?calcul (détaillé puis fluide) : les artères reprises une par une (retracer.py une seule fois par relevé), puis les nerfs, sur un autre relevé qui a ces artères
python outils/vaisseaux/retracer.py DOSSIER DOSSIER_FLUIDE
python outils/tubes/reprises.py NOUVEAU_DOSSIER
# en tout dernier, jamais avant calibrer.py (ses rayons sont comptés depuis cette limite), sur un nouveau relevé : la limite axillaire / brachiale au bord inférieur du grand rond (y 1296) : même ligne, seuls les deux noms se partagent autrement
python outils/vaisseaux/limite.py DOSSIER DOSSIER_FLUIDE
# puis, sur un nouveau relevé, les passages repris à la main (passages.json : ophtalmique dans le canal optique, tibiale antérieure sous le rétinaculum, thoraciques internes devant les poumons)
python outils/vaisseaux/passages.py DOSSIER DOSSIER_FLUIDE
python outils/tubes/passages.py  # nerfs repris à la main
# après tout le reste, sur un nouveau relevé (?calcul, détaillé puis fluide) : les jonctions, une seule fois par relevé
python outils/vaisseaux/jonctions.py DOSSIER DOSSIER_FLUIDE
# enfin, sur un nouveau relevé des deux qualités, les jonctions et petites artères reprises une par une (raccords.json)
python outils/vaisseaux/raccords.py DOSSIER DOSSIER_FLUIDE
node outils/precalcul.mjs && node outils/versions.mjs
```

## Ce qui est exigé de tous, sans l'écrire

| Règle | |
|---|---|
| `continu` | chaque morceau attaché à un vaisseau de même nature |
| `raccord` | chaque bout est dans l'axe de son tronc et n'est pas plus gros que lui |
| `bouts` | aucun bout dans le vide : il rejoint un vaisseau ou une structure de `fin` ; `"libres": n` en admet n (rameaux qui s'épuisent dans un muscle, la peau, un organe) |
| `ecrase`, `regulier` | sections rondes ; ni étranglement ni renflement |
| `os` | hors des os **et des cartilages costaux** |
| `muscle` | 3 % des points au plus à plus de 1 mm dans un muscle non déclaré |
| `croise` | la ligne centrale n'entre dans aucun autre vaisseau, sauf près de leur jonction |
| `vaisseau` | n'entre dans aucun **nerf** (nom hérité des nerfs) |
| `pli` | coude de 50° au plus sur 16 mm, sinon `"pli": 80` avec une vraie raison anatomique |
| `couvert` | les règles propres décrivent 80 % du tronc (pas exigé avec `"mineur": true`) |

## Ce qui change dans une fiche

- `origine` : **côté cœur** pour les artères comme pour les veines. Une veine se décrit depuis le vaisseau où elle se jette (`"a": "Axillary vein"`).
  Une liste veut dire « l'un d'eux ». Le cœur et ses cavités sont permis.
- `calibre` : diamètre en mm, ou liste du début à la fin. Sans lui, le rayon du modèle, lissé. `rayon_min` : 0,3 mm par défaut.
- `mineur` : petit vaisseau (réseau, rameau cutané, digital) : `origine`, `fin` et une ou deux règles suffisent.
- Structure impaire : résolue avec la gauche. `lat` = vers la **gauche** du corps, `med` = vers la droite, x réel (négatif à droite).
- `traverse`, `detache`, `fige`, `limites`, `pli`, `libre`, champs `_l` / `_r`, `seul` : comme pour les nerfs.
- `depart` : `[{"pres": [x, y, z], "par": [[x, y, z], …]}]` : le tube le plus proche de `pres` part de la courbe `par` (bouts compris) au lieu de sa place dans le
  modèle. Pour un vaisseau du mauvais côté d'un os, qu'il devrait sinon traverser pendant le calcul. Les règles font le reste ; `depart_r` pour la droite, x > 0 des deux côtés.
- La gauche et la ligne médiane sont résolues d'abord, la droite ensuite.

## Trois choses à savoir

- Le modèle a des tubes dont l'ordre des anneaux est juste même quand ils sont écrasés : tout se refait. Une forme qui reste laide vient
  donc de la **ligne** : ajouter des `passe` (repères `xyz`) et baisser le nombre de points contradictoires.
- Un vaisseau peut porter le nom d'un autre dans le modèle (la « veine intercostale supérieure droite » contient toutes les intercostales
  droites). Le signaler, ne pas le renommer.
- Ne jamais desserrer un seuil. Un écart qui vient du modèle va dans `limites`, avec la raison.

## Artères reprises une par une

`retracer.py` (demande de Maxime, janvier 2027 : plus d'artère qui perce un os et en ressort, plus de moignon, calibres plus fins). Tout est en tête du fichier : `TRACES` (lignes redessinées ou tubes rentrés dans leur tronc), `AMINCIS`, `RENTREES` (artères du cerveau qui sortaient de la voûte), `SORTIES`, `ECARTES` (veine dégagée d'un muscle), `RACCORDS` (fémorale et poplitée, faciale et angulaire sur une seule ligne). Au-dessus du cou, le bout libre d'une artère fine est effilé.

Restent dans l'os celles qui ont un canal : alvéolaire inférieure, infra-orbitaire, palatines, ethmoïdales, méningée moyenne, ophtalmique, carotide interne. Le troisième tube de « Superior medial genicular artery », qui partait de la fémorale et tournait devant le fémur, est rentré : c'était une artère descendante du genou mal nommée.

`jonctions.py` (demande de Maxime, janvier 2027 : plus de marche ni de dent entre un tronc et ses branches). Un bout « attaché » dont le dernier anneau dépasse du vaisseau qui le continue est un ressaut (`--mesure --liste` les donne). Chaque bifurcation est redessinée : les branches partent de l'axe du tronc, leur rayon passe progressivement du sien au leur, les deux tubes partagent les mêmes sommets à la jonction, et le creux entre les branches est arrondi. En Fluide, les tubes se touchent anneau contre anneau, sans recouvrement ; les structures ajoutées, qui y ont leurs propres anneaux, sont reposées une par une (`reposer`). Ne sont pas touchés : les rameaux qui sortent du flanc d'un vaisseau, les bouts ouverts dans le cœur, les branches qui repartent en arrière et les virages de plus de 100° (`VIRAGE`). Une branche garde un peu du calibre de son tronc au départ : l'audit y signale donc des calibres trop forts, c'est voulu.

`raccords.py` reprend ce que `jonctions.py` laisse : les 76 marches de plus de 2 mm de large qui restaient, regardées une par une. Presque toutes étaient des rameaux posés contre le flanc de leur tronc, dont le bord du dernier anneau dépassait : leur ligne entre maintenant jusqu'à l'axe du tronc, et le bout froissé est refait. Le cercle de la rotule et les artères du genou qui s'y jettent sont redessinés des deux côtés, et quelques artères et veines s'écartent du nerf qu'elles traversaient. La hauteur de ressaut de `jonctions.py --mesure` compte aussi un rameau aussi gros que son tronc qui y entre de biais, sans bord visible : elle ne descend donc pas à zéro. Les marches laissées exprès sont dans `voulues` de `raccords.json`, avec la raison. `doux` (`ecarts`) : lissage de l'écart en mm, à augmenter si le vaisseau fait un angle.
