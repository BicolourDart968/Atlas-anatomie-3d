# Muscles : rapport du chantier (décembre 2026)

Branche `claude/regles-muscles`, partie de `claude/regles-trajets-nerfs`. Méthode, formats et commandes : `LISEZMOI.md`.

**À savoir avant tout**

- **L'atlas publié ne montre pas encore les corrections de forme.** Il lit `data/calculs`, volontairement pas refait. Pour les voir : `?calcul` dans
  l'adresse. Pour comparer avec l'ancien : `?calcul&avant-muscles`. Une fois les nerfs, les vaisseaux et les muscles réunis :
  `node outils/precalcul.mjs && node outils/versions.mjs`, et refaire `data/envers.json` (voir `CLAUDE.md`). Les noms, eux, sont déjà corrigés partout.
- **Le score n'est pas une note d'exactitude.** Il compte des règles écrites, avec des seuils ; un muscle conforme peut garder un défaut que personne
  n'a mis en règle. 257 fiches sur 538 (les deux côtés comptés) ont encore au moins une règle fausse.
- **125 pièces déformées** (`data/muscles.json`) : 108 qui ont une fiche, 17 gaines ou bourses qui les suivent. Calcul fait à gauche, reporté à droite par miroir (les muscles et les
  os du modèle sont symétriques), puis audité des deux côtés : les scores diffèrent un peu parce que nerfs, vaisseaux et viscères ne le sont pas.

## Scores

Mêmes règles, avant et après, noms et formes (détail règle par règle : `comparaison.md` ; état final : `audit-apres.md`).

| Région et côté | Règles | Tenues avant | Tenues après | Gagnées | Perdues |
|---|---|---|---|---|---|
| avant-bras-main, droite | 683 | 605 | 638 | 34 | 1 |
| avant-bras-main, gauche | 683 | 605 | 640 | 35 | 0 |
| bassin-cuisse, droite | 627 | 586 | 607 | 24 | 3 |
| bassin-cuisse, gauche | 627 | 583 | 607 | 26 | 2 |
| epaule-bras, droite | 511 | 457 | 488 | 34 | 3 |
| epaule-bras, gauche | 511 | 456 | 490 | 34 | 0 |
| jambe-pied, droite | 586 | 535 | 563 | 29 | 1 |
| jambe-pied, gauche | 586 | 536 | 564 | 28 | 0 |
| tete-cou, droite | 1080 | 973 | 1006 | 33 | 0 |
| tete-cou, gauche | 1090 | 983 | 1019 | 36 | 0 |
| tronc-dos, droite | 827 | 746 | 778 | 34 | 2 |
| tronc-dos, gauche | 834 | 752 | 783 | 34 | 3 |
| **Total** | 8645 | 7817 | 8183 | 381 | 15 |

- 381 règles gagnées, dont 81 de nom ; 15 perdues, en 8 endroits (ci-dessous). Plus rien ne traverse au-delà du seuil dans 518 pièces sur 538 pour les os
  (446 avant), 466 sur 493 pour les autres muscles (365 avant).
- `audit-avant.md` est l'audit fait avant toute correction, avec les premières règles : 7715/8505, 156 fiches conformes. Les règles ont ensuite été relues
  par un agent qui ne les avait pas écrites, puis durcies ou corrigées ; d'où un « avant » différent ici.
- Après correction s'ajoute un contrôle de surface par muscle déplacé (plis, triangles retournés) et un contrôle de recouvrement : tous tenus.

**Règles perdues, assumées** : sartorius sur semi-tendineux à la patte d'oie (trop peu de recouvrement pour mesurer), dentelé postéro-supérieur derrière
l'iliocostal (89 % pour 90), interépineux des lombes (87 % à gauche) ; à droite seulement : chef huméral de l'extenseur ulnaire du carpe sous le rétinaculum (88 %), coccygien sur
son ligament (86 %), deltoïde claviculaire/acromial (87 %), trapèze sur T11 (à peine plus de 3 mm), tibial postérieur derrière la malléole (86 %).

## Les défauts que tu avais relevés

| Défaut | Vérifié | Résultat |
|---|---|---|
| Chef médial du triceps trop haut | oui, sommet à y 1322 | descendu à y 1280, sous le nerf radial ; le tendon s'arrête sur l'olécrane au lieu d'y entrer |
| Chef latéral du triceps collé à l'os | oui | décollé au passage du nerf radial : le nerf n'est plus dans aucun des deux chefs (6,3 % et 5,6 % avant) |
| Coraco-brachial dans le grand dorsal | oui | passe devant ; il reste 3,5 mm sur 3 % de sa surface (4,5 mm sur 8 % avant) |
| Fléchisseurs profond et superficiel confondus, y 950-918 | non confirmé | 0,9 mm de recouvrement au plus, sous le seuil : rien changé |
| Trapèzes ascendant et descendant inversés | à moitié | les identifiants internes sont croisés, les noms affichés sont justes : rien changé |
| Semi-épineux de la tête absent | non | présent sous le nom « épineux de la tête » : renommé. Il reste trop petit et s'arrête à T1 ; c'est l'épineux de la tête qui est absent |
| « Superior fibular retinaculum » | oui | c'est le rétinaculum inférieur des extenseurs : renommé |
| Diaphragme sans passage pour l'œsophage | oui | la nappe coupe l'œsophage vers y 1214-1226 ; un déplacement ne perce pas de trou : **pas corrigé** |

## Ce qui était faux et a été corrigé

**Noms** (identifiants inchangés ; fiches, cours et mouvements suivis)
- Pièces mal nommées : « épineux de la tête » → semi-épineux de la tête ; « rotateurs » → multifides ; « multifides » des lombes, du thorax et du cou → rotateurs ;
  lignes supracondylaires du fémur croisées ; trois rétinaculums de la cheville.
- Le mouvement de rotation du tronc utilise maintenant le vrai multifide.
- Orthographe et latin : sternocléidomastoïdien, petit orteil, malléole médiale, gaines tendineuses, latin de l'avant-bras, du triceps et du larynx…

**Formes**, les plus grands déplacements (liste complète avec la zone et les nerfs et vaisseaux voisins : `deplaces.json`, 230 pièces, les deux côtés)

| Muscle | mm | Pourquoi |
|---|---|---|
| Transverse de l'abdomen | 164 | montait sur la face externe du diaphragme jusqu'à la 8e côte ; ramené au rebord costal |
| Chef médial du triceps | 43 | sommet au-dessus du nerf radial |
| Semi-membraneux | 33 | finissait trop en avant ; ramené derrière le condyle médial du tibia |
| Oblique externe | 25 | n'atteignait pas le tubercule du pubis |
| Dentelé postéro-supérieur | 23 | n'atteignait pas T3 |
| Extenseur ulnaire du carpe, chef ulnaire | 14 | dans l'ulna, du mauvais côté du chef huméral |
| Long extenseur de l'hallux | 11 | s'arrêtait trop tôt ; atteint P1, toujours pas P2 |
| Grand pectoral abdominal | 9 | derrière l'oblique externe |
| Muscles du larynx (crico-aryténoïdiens, cricothyroïdien droit) | 6-8 | flottaient ou entraient dans le larynx |

**Ajout du 29 décembre 2026**, d'après les coupes du Visible Human
- Soléaire : arcade tendineuse ouverte entre la fibula et le tibia ; le nerf tibial y passe sans toucher le muscle (il y entrait de 6,7 mm).
- Carré fémoral : deux fois plus épais (12,9 → 24 cm³), attaches en place ; le nerf sciatique repose dessus.

## Ce qui reste faux

Tout est listé, muscle par muscle, dans `audit-apres.md` : 380 échecs avec une raison (`limite`), 82 sans. L'essentiel :

- **Absents du modèle, signalés et pas inventés** : 2 interosseux palmaires sur 3, bandelettes latérales des doigts, aponévrose bicipitale, petit psoas,
  lombricaux 2 à 4 du pied, vrais rétinaculums des fibulaires, épineux de la tête, premier intercostal interne, petit scalène, aryténoïdien oblique,
  intrinsèques de la langue, uvule, salpingo-pharyngien, muscles auriculaires et de l'oreille moyenne, centre tendineux du diaphragme.
- **Faisceaux absents** : scalènes sur C3-C4, hyo-glosse sur la grande corne, iliocostal, longissimus de la tête, semi-épineux.
- **Diaphragme** : pas d'orifices ; la nappe entre aussi dans l'aorte (10 mm) et la veine cave (7 mm).
- **Trop gros ou trop minces** : diaphragme 639 cm³, grand pectoral sterno-costal 440, long biceps fémoral 378, deltoïde épineux 183, plantaire 33 ; subscapulaire trop mince.
- **Tronc** : longissimus de la tête du mauvais côté du semi-épineux (31 %), interépineux du thorax dans le splénius, oblique externe sur les côtes (85 %).
- **Membre supérieur** : rétinaculum des fléchisseurs 1 à 2 cm trop haut (laissé : les nerfs voisins sont réglés sur lui), grand rond dans l'humérus et le grand
  dorsal, trapèzes transverse et ascendant superposés, coin du chef ulnaire du fléchisseur ulnaire du carpe dans l'olécrane.
- **Membre inférieur** : psoas 7 mm dans le petit trochanter, hiatus de l'adducteur trop bas, ligne âpre couverte à 32 %, plantaire dans le fémur, insertions du
  court fléchisseur et de l'adducteur de l'hallux, chef oblique mal croisé par le long fibulaire (38 %).
- **Petits défauts d'image** : dentelé antérieur à 3-5 mm du bord de la scapula, long triceps à 3-4 mm du col de la glène, fin jour entre les chefs sterno-costal et abdominal du
  grand pectoral, petite pointe à l'origine du semi-membraneux, rétinaculum supérieur et gaine des fibulaires en partie traversés (déjà avant), bourse du
  semi-membraneux restée à son ancienne place.

## Images

Chaque muscle déplacé a été regardé avant et après, de deux côtés opposés au moins, par l'agent de sa région, puis par un relecteur qui n'avait pas écrit les règles.
Le côté droit, miroir exact du gauche, n'a été vu que pour une partie. Rendu de contrôle (`voir.py`), plus l'atlas lui-même pour trois muscles seulement (transverse, chef
médial du triceps, semi-membraneux). Première relecture : 10 formes dégradées sur 62, toutes reprises ou rendues ; deuxième : 6 autres, reprises ; dernière : rien à rendre.
Acceptables, mais à regarder si tu passes par là : stries du transverse sur le flanc, gaine des fibulaires, bout du grand pectoral abdominal, dent de 1 mm au bord du grand adducteur.

**Non regardés un par un** (non déplacés ; vus seulement comme voisins, sinon jugés par les mesures) : la plupart des 17 bourses, gaines et rétinaculums qui suivent les muscles, et :

- `avant-bras-main` : abducteur du petit doigt, brachioradial, carré pronateur, chef huméral du fléchisseur ulnaire du carpe, chef huméro-ulnaire du fléchisseur superficiel des doigts, chef oblique de l'adducteur du pouce, chef radial du fléchisseur superficiel des doigts, chef superficiel du rond pronateur, chef transverse de l'adducteur du pouce, court extenseur du pouce, court extenseur radial du carpe, court fléchisseur du petit doigt de la main, court palmaire, extenseur de l'index, extenseur des doigts, extenseur du petit doigt, fléchisseur profond des doigts, fléchisseur radial du carpe, gaine tendineuse commune des fléchisseurs, interosseux dorsaux de la main, interosseux palmaires, ligament métacarpien transverse superficiel, lombricaux de la main, long extenseur radial du carpe, long fléchisseur du pouce, long palmaire, opposant du petit doigt, opposant du pouce, rétinaculum des extenseurs du poignet, rétinaculum des fléchisseurs du poignet, supinateur.
- `bassin-cuisse` : arcade iliopectinée, arcade tendineuse de l'élévateur de l'anus, articulaire du genou, bulbo-spongieux, crémaster, iliaque, iliococcygien, ischio-caverneux, jumeau supérieur, moyen fessier, obturateur interne, petit fessier, piriforme, pubo-anal, pubococcygien, rétinaculum patellaire latéral, rétinaculum patellaire médial, sartorius, sphincter anal externe, tenseur du fascia lata, tractus iliotibial, transverse profond du périnée, transverse superficiel du périnée, vaste intermédiaire.
- `jambe-pied` : (Opposant du petit orteil), bandelette latérale du fascia dorsal du pied, carré plantaire, chef latéral du court fléchisseur de l'hallux, chef médial du court fléchisseur de l'hallux, court extenseur des orteils, court fléchisseur des orteils, court fléchisseur du petit orteil, interosseux dorsaux du pied, interosseux plantaires, lombricaux du pied, long extenseur des orteils, long fléchisseur des orteils, tendon calcanéen, tendon du long extenseur des orteils, troisième fibulaire.
- `tronc-dos` : courts élévateurs des côtes, iliocostal du cou, interépineux du cou, interépineux du thorax, ligne blanche, longs élévateurs des côtes, parties ventrales des muscles intertransversaires latéraux des lombes, rotateurs des lombes, rotateurs du cou, semi-épineux du cou, semi-épineux du thorax, splénius de la tête, splénius du cou, transverse du thorax, épineux du cou, épineux du thorax.

## Nerfs et vaisseaux à réauditer

Le correcteur ne connaît que les os et les muscles. `voisins.md` compare avant et après : 107 couples nerf ou vaisseau/muscle dégagés, 49 davantage pris. Les plus gênés :
veine poplitée (13 → 21 %) et nerf sciatique dans le grand adducteur ; veine thoracique latérale dans l'oblique externe ; nerfs ilio-inguinal, ilio-hypogastrique
et cutané latéral de la cuisse dans le transverse ; nerf tibial dans le long fléchisseur de l'hallux ; fibulaire profond dans le tibial antérieur ; saphène dans le semi-tendineux ;
supraclaviculaires dans le platysma. Pour la plupart, c'est le nerf ou la veine qu'il faudra reculer : le muscle est sorti d'un os.

## Tests

Lancés sur l'état final (les formes n'ont plus bougé depuis), en rendu logiciel.

| Test | Résultat |
|---|---|
| Géométrie de l'atlas avec `?calcul` contre celle de l'outil | identique à 2 µm près pour les 639 pièces musculaires et les 277 os, en Fluide et en Détaillée |
| `smoke.mjs --tel` | **1 échec** : `data/calculs/fluide/muscular.bin ne vient pas des sources présentes` |
| `smoke.mjs --bureau` | **2 échecs** : le même, et `bureau: muscles sans leur couleur (4.2 % de pixels rouges)` |
| `precalcul.mjs --check` | **échoue**, même raison : `data/calculs` n'a pas été refait, comme demandé |
| `ajouts-test.mjs` | OK (un premier essai avait été coupé par mon délai de 10 minutes) |
| `coupes-qcm.mjs`, `leitner.test.mjs`, `hors-ligne.mjs` | OK |
| `moteur.mjs --check`, `modeles.mjs --check`, `versions.mjs --check` | à jour |
| `cas.mjs` (lancé après les changements de noms) | 72 cas valides |

Les deux échecs de `smoke.mjs --bureau` existent à l'identique sur `claude/regles-trajets-nerfs`. À l'image, les muscles ont leur couleur : le corps occupe trop peu de la fenêtre pour
le seuil du test (10 %). Au téléphone, ce même contrôle est à la limite : 9,9 % à un passage précédent (et sur la branche de départ), passé au dernier.

Non lancés : ce qui demande une vraie carte graphique ou un téléphone (`profil.mjs`, `gestes.mjs`, `mesure.mjs`). La fluidité n'a donc pas été mesurée.

## Choix faits sans toi

- **Transverse de l'abdomen rabattu de 16 cm** : le plus gros changement. Pour l'annuler : `"fige": "…"` sur sa fiche, puis `corriger.py DOSSIER tronc-dos --muscle "Transversus abdominis"`.
- **La forme avant le score** : un muscle abîmé par sa correction a gardé son ancienne forme (`fige`, avec la raison) : pyramidal du nez, court fibulaire, grand rond, trapèze transverse,
  deltoïde claviculaire, interépineux, plantaire…
- **Révision** : la progression est rangée par nom anglais. Celle des quelques pièces renommées (multifides, rotateurs, semi-épineux, rétinaculums) repart de zéro.
- **Nerfs et vaisseaux non touchés**, même gênés. Identifiants des parties ventrale et dorsale des intertransversaires des lombes peut-être croisés : pas prouvé, pas changé.
- **Sources** : fiches et cours du dépôt d'abord ; le reste est marqué « de mémoire » (Gray), surtout les volumes. À relire en priorité.
- **Reproductibilité** : la correction s'est faite en plusieurs passes par muscle. Relancer `corriger.py tout` donnera une forme proche, pas identique : `data/muscles.json` fait foi.
- **Ombrage** : les normales du modèle ne sont pas recalculées après déplacement ; rien de visible aux captures.
