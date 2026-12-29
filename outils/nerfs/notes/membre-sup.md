# Lot membre-sup

Règles tenues (`ms-haut` + `ms-bas`), avant puis après : à gauche 963/1033 puis 985/1036, à droite 956/1033 puis 988/1036. `cou-tronc` inchangé (219/263 et 232/279).
Extraction complète relue après `P3_NERFS` ; `data/calculs` n'est pas refait : il faut lancer `node outils/precalcul.mjs`.

| Nerf (g ; d) | Avant | Après | Ce qui a changé |
|---|---|---|---|
| Médian | 36/44 ; 36/44 | 41/45 ; 42/45 | vrai défaut : en dedans de l'artère dès le haut du bras. Il la croise maintenant par devant au milieu (0 % puis 100 %) |
| Ulnaire | 24/33 ; 27/33 | 28/33 ; 28/33 | vrai défaut : reste en avant du septum avant de le traverser, puis entre ses deux muscles à l'avant-bras |
| Digitaux palmaires propres | 22/22 ; 13/22 | 23/23 ; 23/23 | erreur de mesure à droite : les rameaux y étaient |
| Racines | 23/27 ; 24/27 | 26/27 ; 26/27 | vrai défaut : C6 descend entre les scalènes |
| Troncs, faisceau postérieur | | | rayons raccordés en cône, plus de marche ; tracé gardé |
| Thoracique long | 13/15 ; 13/15 | 14/15 ; 15/15 | vrai défaut : racines dans le scalène moyen ; le rameau de C7 finissait dans le vide |
| Radial | 27/32 ; 27/32 | 31/33 ; 31/33 | vrai défaut : traversait le tendon du grand dorsal. Il passe devant et contourne son bord |
| Musculo-cutané | 26/27 ; 24/27 | 26/27 ; 26/27 | départ dans l'axe du faisceau latéral (2,0 et 1,7 mm d'écart, puis 0,1 et 0,4), même diamètre |
| Suprascapulaire | 16/20 ; 16/20 | 18/20 ; 18/20 | vrai défaut : passe sous le ligament transverse, plus contre son attache |
| Cutané médial du bras | 13/14 ; 13/14 | 12/14 ; 13/14 | vrai défaut : entre artère et veine, puis en dehors de l'artère sous le grand dorsal. Il descend en dedans des veines |
| Interosseux antérieur | 33/35 ; 31/35 | 34/35 ; 33/35 | vrai défaut : courait 2 cm dans le médian, touchait le rond pronateur et l'artère interosseuse commune |

Clés de `nerfs.json`, des deux côtés sauf mention : médian et ses rameaux musculaires, digital commun du médian (g), ulnaire, rameau dorsal de l'ulnaire, rameau palmaire de l'ulnaire (d), suprascapulaire, cutané médial du bras, interosseux antérieur, pectoral médial (g).

## Règles changées
- C8 et T1 sur la première côte : mesuré une fois les racines sorties du dôme pleural ; plus en dedans, aucune côte n'est dessous.
- Radial devant les tendons : fenêtre à la hauteur où il les touche ; l'ancien tracé y échoue encore (50 et 37 %). Le point du croisement était dans le grand dorsal. « En avant puis latéral au chef long » est coupé en deux temps.
- Suprascapulaire sous le trapèze : on mesure que le muscle le couvre, dès 10 % du trajet. L'ancienne règle demandait moins de 15 mm alors que le muscle est à 28 mm au-dessus de l'incisure.
- Cutané médial du bras. Artère brachiale : contrôle jusqu'à 45 % de l'humérus (avant : 36 %), portée de 14 à 18 mm ; l'ancien tracé y échoue (68 et 75 %). Humérus : portée de 34 à 40 mm, car la basilique est déjà à 37 mm de l'os. Fascia : mesuré à partir du milieu du bras (Gray), où le nerf le perce. Ces deux portées sont plus larges : à relire.
- Limites écrites : trapèze et peaucier contre le tronc supérieur et le suprascapulaire, omo-hyoïdien contre le tronc moyen et sa division, fascia du bras.

## Règles perdues, et pourquoi
- Médian g, sous l'arcade du fléchisseur superficiel : 86 %, un nœud sur 15 ; d, rétinaculum : 75 % de 4 nœuds, tracé du poignet inchangé.
- Médian d, racine latérale : un point à 2,7 mm pour 2 ; les sections du tube ne tombent pas dessus.
- Ulnaire d, un point de passage à 4,7 mm pour 4 : il tire le nerf en dehors de l'artère ulnaire, contre une autre règle.
- Thoracique long g, derrière les troncs : 86 %, parce que le rameau de C7 naît dans le tronc.
- Tronc inférieur d, sur la première côte : 83 %, un nœud sur 6, tracé inchangé.
- Interosseux antérieur d, bord du radius : 83 %, un nœud sur 6.
- Cutané médial du bras. Fascia : 41 et 33 %, il est sous la peau contre la basilique, à 5 à 9 mm du fascia. Artère axillaire g : 80 %, un nœud sur 5, car la veine est entre les deux.

## Ce qui reste faux
- Radial : 85 % devant les tendons, un nœud sur 7 encore dans le bord du grand dorsal (3 mm au plus) ; septum latéral 75 % g, 71 % d.
- Médian : 2 points à 2,7 mm au plus dans le chef radial du fléchisseur superficiel ; courbe serrée vers y = 1020 mm.
- Ulnaire : 75 et 87 % en dedans de l'artère au tiers inférieur ; sillon de l'épicondyle 66 % g.
- Interosseux antérieur : loin de son artère au tiers moyen (limite déjà écrite).
- Suprascapulaire : 2 mm au plus dans le trapèze et le peaucier à sa naissance ; crochet de l'épine de la scapula raide (79°).
- Plexus : tronc supérieur g et tronc moyen dans des muscles qui se touchent (2 mm au plus) ; dorsal de la scapula à côté du scalène moyen (déjà avant). Axillaire, thoracodorsal et pectoraux non retouchés.
- Hors du lot, `calculs.js` 1A-6 : cette correction repousse encore le thoracique long, pourtant redessiné. Si les nerfs se chargent avant les muscles, sans `data/calculs`, elle y fait un cran de 7 mm. À retirer.

## Images (avant, puis après)
Chaque nerf de la liste a été regardé en image des deux côtés.
`images/membre-sup-median-bras-{droite,gauche}.png`, `images/membre-sup-M-{droite,gauche}.png`, `images/membre-sup-plexus-radial.png`, `images/membre-sup-cutane-medial.png`.
