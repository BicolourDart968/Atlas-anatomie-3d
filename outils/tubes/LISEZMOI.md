# Nerfs refaits en tubes

`data/tubes.json` remplace, en tout dernier, le maillage de 282 nerfs périphériques (dont ceux de `data/ajouts.json` et les ganglions sympathiques) par des tubes lisses. Les corrections de trajet (`trajets`, `hors-os`, `nerfs`) déplaçaient les points des vieux maillages : le trajet était juste, la surface restait froissée, avec des raccords ouverts et des bouts coupés. Les tubes suivent la ligne centrale de ces trajets corrigés ; ils ne changent pas l'anatomie voulue par les règles de `outils/nerfs`.

## Refaire les données

1. Géométrie corrigée **sans** les tubes : `node outils/hors-os/extraire.mjs <dossier> "?avant-tubes" detaille`.
2. `python outils/tubes/generer.py <dossier>` écrit `data/tubes.json` (environ une minute, trois processus).
3. `python outils/tubes/plexus.py <dossier>` repose le plexus brachial (ci-dessous). Sans cette étape, l'ancien « M » revient.
4. `python outils/tubes/affiner.py <dossier>`, en tout dernier et une seule fois : calibres et raccords (ci-dessous).
5. `python outils/tubes/reprises.py <dossier>` : nerfs redessinés un par un (ci-dessous). Ses lignes sont absolues, on peut le relancer.
5. `node outils/precalcul.mjs` refait `data/calculs` et `data/versions.json`.

## Ce que fait generer.py

- ligne centrale de chaque nerf, coupée en chaînes (tronc, branches) ; les V des nerfs des doigts sont séparés à la pointe ;
- lissage : pas de virage plus serré qu'un nerf ne peut le faire (11 mm, 5 mm pour les nerfs crâniens), sans s'éloigner de plus de quelques millimètres ;
- raccords bout à bout ou sur le côté d'un autre nerf, seulement entre nerfs parents ; un tronc qui se divise se réduit au calibre de ses branches ;
- `dessous` : le plexus brachial passe sous le trapèze et le platysma ; les nerfs cutanés du cou percent le platysma une seule fois ;
- `prolonger`, `plaquer` : les nerfs couchés sur un muscle ou un os (liste `COUCHES` : thoracique long, subscapulaires, thoraco-dorsal, suprascapulaire, radial…) le touchent, ni dedans ni au-dessus ; le thoracique long descend jusqu'au bas du dentelé ;
- `separer` : deux nerfs différents ne passent pas l'un dans l'autre ;
- `repousser` : écartement des os, des vaisseaux et des muscles où l'ancien nerf n'entrait pas ;
- `ganglions` : renflements fusiformes enfilés sur la chaîne sympathique, à la place de ceux du modèle ;
- un bout libre s'affine ; les miettes isolées de moins de 8 mm sont ôtées.

Ne sont pas refaits : ganglions autres que sympathiques, racines et noyaux.

## Retouches à la main

`retouches.py` repasse sur `data/tubes.json` là où la ligne centrale du modèle est fausse ; `generer.py` l'appelle à la fin, et on peut le lancer seul : `python outils/tubes/retouches.py <dossier>` (géométrie de `extraire.mjs`), puis `node outils/precalcul.mjs`. Sauf pour le vague, les points sont écrits pour le côté gauche, le droit est leur miroir.

- `jambe` : bifurcation du sciatique ; le sural médial naît du tibial, la branche communicante du fibulaire commun, et les deux forment le nerf sural au milieu du mollet (`UNION`). La branche communicante est posée sur le chef latéral du gastrocnémien ;
- `cuisse` : le rameau cutané médial naît sur l'axe du nerf fémoral. Son identifiant dans le modèle (« Medial crural cutaneous branches of saphenous nerve ») est faux, son nom affiché est juste ;
- `racines` : les racines des nerfs spinaux descendent de leur segment de moelle à leur trou, en trois radicelles (`outils/snc/moelle_axe.py`) ;
- `bulbe` : nerfs IX, X et XI derrière l'olive, XII entre elle et la pyramide (`bulbe.json`) ; ces deux-là se refont seuls avec `--moelle`. Le vague n'est pris dans `bulbe.json` qu'au-dessus de y 1549,5 (`COUPE`), le reste vient de `vague` ;
- `plexus` : première mise en place des faisceaux, que `plexus.py` retrace ensuite. Leurs tubes d'`outils/ajouts/membres.json` ne servent plus que de secours ;
- `vague` : au cou, entre la carotide et la jugulaire, devant les scalènes ; à gauche, la suite absente du modèle (œsophage, hiatus, petite courbure, rameaux gastriques antérieurs, deux filets du plexus œsophagien). Points écrits côté par côté (`VAGUE`), car le thorax n'est pas symétrique ;
- `RAYONS` et `PROFILS` : calibre médian, ou calibre selon la hauteur, pour que l'épaisseur suive la hiérarchie (faisceau, nerf, branche cutanée). Les proportions du plexus et du bras viennent de coupes réelles (Visible Human, un seul corps, ± 0,5 mm).

## Nerfs couchés

`coucher.py` passe en dernier (`generer.py` l'appelle ; seul : `python outils/tubes/coucher.py <dossier>`, à relancer après `retouches.py` ; si le rameau cutané médial a été redessiné, repartir de `generer.py`). Il repose les gros nerfs sur leur plan, avec une section aplatie comme sur les coupes réelles (`outils/nerfs/notes/coupes-reelles.md`) :

- sciatique, y 893 à 588 : sur les jumeaux, l'obturateur interne, le carré fémoral, puis le grand adducteur ;
- tibial, y 526 à 95 : contre la veine poplitée, sous l'arcade du soléaire, puis sur le tibial postérieur, croisant l'artère en arrière ;
- fémoral, y 936 à 798 : sur le psoas et l'iliaque, près de l'artère ; ses branches suivent.

Un nerf couché s'écrit `{"axe": [x, y, z, r…], "plat": [k, wx, wy, wz…]}` au lieu de `[x, y, z, r…]` : demi-largeur `r × k` le long de `w`, demi-épaisseur `r / k`, donc la même aire qu'un tube rond de rayon `r`. `creux` (facultatif, un nombre par point) courbe ce ruban dans sa largeur, en 1/mm, vers le produit vectoriel ligne × `w` : le nerf épouse l'artère. `tubesAll` (`app.js`) les ouvre ; l'audit compare leur calibre au nerf rond de même section (`aplati`, `outils/nerfs/geo.py`). Les muscles d'abord : si le soléaire ou le carré fémoral change, relancer `coucher.py`.

## Plexus brachial

`plexus.py` passe après tous les autres, y compris quand `retouches.py` ou `coucher.py` est lancé seul. Il pose les faisceaux, le « M » et le début des branches terminales contre l'artère axillaire, d'après l'application Anatomy Learning (demande de Maxime, décembre 2026) :

- l'artère d'abord : `outils/vaisseaux/aligner.py` lui donne un arc régulier sous la clavicule. `outils/vaisseaux/calibrer.py` son calibre. `plexus.py` lit ce rayon le long de l’artère. Si elle bouge, relancer `plexus.py` puis `affiner.py` ;
- le musculo-cutané quitte le faisceau latéral environ 20 mm au-dessus de la pointe du M ;
- le faisceau médial finit au bas de la 2e côte (y 1378) et donne l'ulnaire et la racine médiale du médian ;
- la pointe du M est devant l'artère, entre la 2e et la 3e côte (y 1370) ; l'ulnaire reste contre le bord médial de l'artère ;
- `racines`, `fourches` : racines, troncs, divisions et faisceaux se fondent l'un dans l'autre (côte à côte puis dans l'axe, pendant que l'un s'amincit et que l'autre grossit) ; aucun bout rond ne doit se voir. Contrôler clavicule masquée : `CACHE="skeletal:(Clavicle|Scapula)" node outils/tubes/voir.mjs …`. `--troncs` ne refait que cette partie, sans toucher aux branches ;
- chaque nerf au contact est un ruban (demi-largeur, demi-épaisseur) courbé comme l'artère. À une fourche, les branches commencent côte à côte dans la largeur du ruban et le tronc s'efface dessous : c'est ce qui évite le ressaut au bout d'un faisceau ;
- `CALIBRES` : rayon au plus des faisceaux et des nerfs du bras ; `COLLATERALES` : celui des collatérales de tous les plexus et des branches cutanées, nettement plus fines pour que médian, ulnaire et musculo-cutané se lisent d'abord.

Le nerf cutané médial du bras garde son tracé et son calibre ; seuls ses 5 premiers millimètres s'affinent, dans le faisceau médial.

## Calibres, raccords, nerfs contre une artère

`affiner.py` passe après `plexus.py`, sur sa sortie (demande de Maxime, décembre 2026 : collatérales nettement plus fines, aucun ressaut entre un gros nerf et un petit). Le relancer sur son propre résultat adoucirait encore les tracés : repartir de `plexus.py`.

- `CALIBRES` : rayon au plus de chaque nerf, collatérales surtout. `GROS` : sciatique, tibial et fibulaire commun gardent le leur. `FIXES` : racines, ganglions, sympathique, nerfs du crâne et plexus haut, laissés tels quels. Ces calibres sont **plus fins que l'anatomie** (`outils/nerfs/calibres.json`) : c'est un choix de lisibilité, donc la règle « calibre » de l'audit n'est plus tenue pour ces nerfs-là ;
- `chaines` : les tubes bout à bout font une seule ligne, dont l'axe et le rayon sont adoucis à travers le raccord ; les branches suivent leur tronc et n'y sont jamais plus grosses que lui ;
- `contre` : au contact d'une artère, la section s'aplatit et se courbe contre elle, à aire égale ;
- `Voisins.pousser` : la ligne adoucie n'entre pas dans un vaisseau, ni plus loin qu'avant dans un os ou un muscle.

## Passages repris à la main

`passages.py` passe en tout dernier (après `plexus.py` et `affiner.py`), sans dossier de relevé : `python outils/tubes/passages.py [nom…]`. Il ne change que les points d'un passage faux et garde le calibre en place ; relancé, il ne change plus rien. Après une régénération ou une fusion qui réécrit ces lignes, le relancer.

- `hypoglosse` : le XII passe par le centre de son canal (il traversait le condyle occipital) ;
- `cutane_lateral` : fin du musculo-cutané et début du cutané latéral de l'avant-bras entre biceps et brachial, puis au bord latéral du tendon du biceps ;
- `cutane_femoral` : cutané fémoral latéral droit, derrière le rein et le côlon ascendant ;
- `vague` : tronc vagal antérieur le long de la petite courbure, hors du foie ;
- `retinaculum` : rétinaculum des fléchisseurs, une bande de la couche des muscles, du pisiforme et de l'hamulus au scaphoïde et au trapèze. La gaine commune des fléchisseurs, dessous, est abaissée par `outils/muscles/gaine.py`.

## Contrôler

- `python outils/tubes/coudes.py` : coudes de plus de 42° et gros bouts sans suite.
- `node outils/tubes/clics.mjs` : chaque nerf répond au clic.
- `node outils/tubes/voir.mjs <nom> "x,y,z" <champ mm> <az:el> [couches]` : image avec les couches entières, **rien de masqué**. Regarder aussi **avec les muscles** (`skeletal,muscular,nervous`) : un nerf qui flotte ou qui perce un muscle ne se voit pas sans eux. `CACHE="motif"` et `NERF="nom"` masquent des plans ou sélectionnent un nerf. Une capture qui isole une structure ne montre ni les doublons ni les raccords.
- `node outils/hors-os/extraire.mjs <dossier> "?calcul" detaille` puis `python outils/nerfs/audit.py <dossier> --deja` : règles de trajet. Les tubes ayant moins d’anneaux que les anciens maillages, l’audit y prend moins de points : un pourcentage qui baisse un peu se vérifie à l’écart en mm.

## Nerfs repris un par un

`reprises.py` (demande de Maxime, janvier 2027) passe après `affiner.py` et `outils/vaisseaux/retracer.py`, sur un relevé qui a déjà ces artères, et ne touche que ses nerfs. Un tracé = des points à gauche, leur miroir à droite, puis chaque côté est poussé hors de ses os, vaisseaux et muscles ; `libre` dit ce qu'il peut traverser, `entre` les deux muscles entre lesquels il chemine.

- obturateur : les racines L2, L3 et L4 passent devant celles du fémoral et font un seul tronc au bord médial du grand psoas (il y avait deux brins emmêlés) ;
- iliohypogastrique et ilio-inguinal : même racine L1, puis l'un au-dessus de l'autre ; le premier s'arrêtait sur le second, il va maintenant jusqu'au-dessus de l'anneau inguinal superficiel ;
- fémoral : le tronc finit sous le ligament inguinal, en éventail (`EVENTAIL` : sartorius, droit fémoral, trois vastes, pectiné), avec le saphène et les rameaux cutanés (`CONTINUES`). Source : fiche du nerf et `data/facts.json` ;
- suprascapulaire : un tronc d'un seul tenant par les deux incisures, rameaux fins dans chaque fosse ;
- petit occipital : le crochet sous le nerf accessoire, plus large ;
- rameaux mentonniers, infra-orbitaires et supra-orbitaires : fins dès leur sortie du foramen ; rameaux dentaires de l'alvéolaire inférieur : fins et dans l'os (`dents`), ils perçaient la mandibule devant.
