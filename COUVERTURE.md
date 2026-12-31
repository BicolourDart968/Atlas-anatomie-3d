# Couverture du cours d'anatomie (bac 1) dans l'atlas 3D

Ce fichier compare deux documents du cours avec le modèle 3D : la synthèse d'anatomie (549 pages) et le dossier des travaux pratiques de dissection (4 abords).

## En bref

- **TP de dissection** : 323 structures du dossier sont dans l'atlas (259 dans les régions disséquées, 70 repères de l'examen de surface). Environ 30 éléments n'existent pas en 3D (liste plus bas). La plupart sont de petits rameaux nerveux, des espaces ou des repères qui n'ont pas de forme propre.
- **Synthèse** : les chapitres des quiz ont été refaits en décembre 2026 (voir « Contrôle anatomique » plus bas) : ils suivent maintenant la hiérarchie anatomique de l'atlas. Ce qui manque est surtout en splanchnologie : le modèle 3D est masculin, donc pas d'organes génitaux féminins. Il manque aussi l'essentiel des méninges (la faux du cerveau, la tente du cervelet et la dure-mère spinale existent) et les ligaments du péritoine. 59 structures absentes du modèle ont été ajoutées (voir « Structures ajoutées au modèle »).
- **Neuroanatomie** : les cours 1 à 10 de la synthèse ont leurs propres chapitres ; le relevé cours par cours, avec ce qui manque, est dans `NEUROANATOMIE.md`. 66 structures absentes du modèle (capsules, claustrum, insula, noyaux du thalamus et de l'hypothalamus, faisceaux, noyaux du cervelet, veines profondes, artères striées) ont été reconstruites en 3D d'après ces cours, sous une forme schématique signalée dans leur fiche.
- **Vocabulaire** : beaucoup d'écarts n'étaient que des différences de nom entre le cours et l'atlas, par exemple « malléole tibiale » et « malléole médiale », « nerf honteux » et « nerf pudendal », « EIAS », « extenseur commun des doigts », « semi-tendineux ». 157 synonymes du cours ont été ajoutés : ils marchent dans la recherche, dans les quiz et dans la correction des examens de dissection.
- **Mouvements** : 53 mouvements du mode Mouvement, avec les muscles par rôle et les limites du calcul (voir « Mouvements » à la fin).

## Méthode

1. Le texte des deux PDF a été extrait.
2. Pour le TP, chaque élément à puce a été relié à une structure de l'atlas, à la main quand le nom différait. Certains éléments n'ont pas de forme 3D (« quadrants de la fesse », « pouls fémoral »). Ils sont reliés à la structure correspondante, comme l'artère fémorale pour le pouls fémoral, ou à un repère.
3. Pour la synthèse, les noms de l'atlas (français et latin) et les synonymes du cours ont été cherchés dans le texte de chaque chapitre. Les mentions sans correspondance ont ensuite été relues : les structures citées plusieurs fois ont été vérifiées une par une dans l'index de l'atlas.

Limite : la synthèse est très longue. Une structure citée une seule fois, sous un nom inhabituel, peut avoir échappé au relevé. Les absences listées plus bas ont toutes été vérifiées.

## Structures par chapitre (dans les quiz)

| Chapitre | Structures 3D |
|---|---|
| Ostéologie : colonne et thorax, tête, membre supérieur, membre inférieur | 51, 20, 32, 32 |
| Arthrologie : colonne et tête, membre supérieur, membre inférieur | 21, 39, 52 |
| Myologie : tête et cou, thorax et abdomen, dos et nuque, membre supérieur, membre inférieur | 71, 41, 36, 73, 78 |
| Neurologie : SNC, nerfs spinaux et plexus, nerfs crâniens et SNA | 44, 92, 48 |
| Cœur, artères, veines, lymphatique | 36, 109, 57, 33 |
| Appareils respiratoire, digestif, urogénital | 27, 30, 15 |
| TP : pelvien postérieur, pelvien antérieur, thoracique antérieur, thoracique postérieur | 70, 64, 68, 69 |
| TP : examen de surface (repères) | 70 |

Ces listes sont produites par `node outils/themes.cjs` (les règles y sont écrites). Les articulations de la main et du pied (ligaments du carpe et du tarse) et les disques intervertébraux ne sont pas dans les chapitres d'arthrologie : trop nombreux pour un quiz.

## Absent du modèle 3D

### Dossier de TP

- Rameaux dorsaux des nerfs cervicaux et thoraciques
- Arcade du muscle soléaire
- Bandelettes prétendineuses de l'aponévrose plantaire
- Ligne semi-lunaire de Spiegel, canal inguinal, cordon spermatique, ligament rond de l'utérus
- Rameau acromial des vaisseaux thoraco-acromiaux
- Fascia criblé, hiatus saphène, trochlée fibulaire du calcanéus
- Valves aortique et tricuspide (l'atlas n'a que quelques valvules)
- Réseau artériel du coude (la récurrente radiale existe)
- Gaines synoviales du poignet, loges thénar et hypothénar (les muscles, eux, sont présents)
- Triangle de J.-L. Petit, tubercule de Lister, tabatière anatomique, espaces axillaires médial et latéral

### Synthèse

- Artère crémastérique
- Sphincter externe de l'urètre
- Péricarde
- Glande mammaire ; ovaire, utérus, vagin, trompes, ligament large (modèle masculin)
- Caecum, iléon (côlon, appendice et jéjunum présents ; le rectum et le canal anal font partie de « Côlon sigmoïde »)
- Méninges en nappe : dure-mère crânienne de la voûte et de la base, arachnoïde, pie-mère, faux du cervelet, diaphragme de la selle (la faux du cerveau, la tente du cervelet, la dure-mère spinale, les sinus veineux de la dure-mère et les plexus choroïdes des ventricules latéraux et du V3 sont dans l'atlas)
- Ligaments du péritoine (falciforme, rond du foie, gastro-splénique…)
- Ligaments atlanto-axoïdiens
- Artères ovarique et ombilicale
- Veines bronchiques, rectales et basivertébrales

Les données BodyParts3D / Z-Anatomy utilisées ici ne les contiennent pas.

## Structures ajoutées au modèle

Les modèles 3D n'ont pas toutes les structures du cours. 59 ont été ajoutées en décembre 2026 (108 avec les deux côtés). Elles sont décrites par des points de passage dans `outils/ajouts/`, assemblées dans `data/ajouts.json`, et construites au chargement de leur couche. Elles ont une fiche, se cherchent, se masquent et entrent dans les groupes et les quiz comme les autres.

- **Muscles (13)** : centre tendineux du périnée, transverses superficiel et profond du périnée, ischio-caverneux, bulbo-spongieux, crémaster, court palmaire, articulaire du genou, vocal, élévateur et tenseur du voile du palais, palato-glosse, stylo-glosse.
- **Nerfs (20)** : laryngé supérieur, laryngé récurrent, grand et petit occipitaux, grand auriculaire, transverse du cou, supraclaviculaires, phrénique ; faisceaux latéral et médial du plexus brachial ; glutéal inférieur, cluniaux supérieurs, moyens et inférieurs, cutané sural latéral, périnéal, rameau cutané du nerf obturateur ; grand et petit splanchniques, ganglion cœliaque.
- **Artères (16)** : thyroïdienne supérieure, linguale, auriculaire postérieure, cervicale ascendante, intercostales antérieures (espaces 1 à 5), bronchiques, gastrique droite, gastro-omentales droite et gauche, circonflexes iliaques profonde et superficielle, interosseuse antérieure, récurrente radiale, principale du pouce, tronc tibio-fibulaire, et le ligament artériel.
- **Veines (3)** : surrénale, circonflexe iliaque superficielle, thoraco-épigastrique.
- **Lymphatique (3)** : conduit thoracique, citerne du chyle, conduit lymphatique droit.
- **Ligaments (4)** : transverse de l'atlas, alaires, vocaux, vestibulaires.

**Contrôle.** Tracés posés sur la géométrie du modèle, puis mesurés des deux côtés et dans les deux qualités (attaches, rapports, traversées) et regardés en image. Entre régions, aucun ajout n'en traverse un autre (contacts de 0,5 mm au plus). Ils n'ont pas été relus par un anatomiste.

**Limites des ajouts**
- Les nerfs cutanés finissent en bout libre sous la peau ; l'étendue de leurs branches et les calibres sont indicatifs.
- Nerfs récurrents : le nerf vague du modèle traverse l'arc de l'aorte à gauche et passe derrière l'artère subclavière à droite ; leur départ est adapté à ce défaut.
- Grand occipital et nerfs cluniaux : le modèle n'a pas les rameaux dorsaux des nerfs spinaux ; ils partent des racines ou des ganglions.
- Grand splanchnique : il entre de quelques millimètres dans le lobe inférieur du poumon, comme les vaisseaux intercostaux du modèle.
- Citerne du chyle : devant l'artère rénale droite, que le modèle plaque sur L1.
- Artères bronchiques arrêtées avant le hile.
- Récurrente radiale raccordée sous l'épicondyle latéral, parce que la collatérale radiale du modèle passe sous la capsule du coude.
- Tronc tibio-fibulaire court (17 mm), superposé aux artères d'origine.
- Thoraco-épigastrique superposée à une branche sans nom de la veine thoracique latérale ; auriculaire postérieure superposée à un rameau que le modèle range dans la temporale superficielle.
- Crémaster schématique (quelques anses). Articulaire du genou posé haut, car il suit la bourse suprapatellaire du modèle.

**Toujours absents** : péricarde fibreux, sphincter externe de l'urètre, bandelettes verticales du ligament cruciforme, ligament de l'apex de la dent, membrana tectoria, vraie membrane quadrangulaire, artères intercostales antérieures à partir du 6e espace.

**Défauts et noms du modèle d'origine relevés au passage**
- « Sigmoid colon » descend jusqu'à l'anus : il représente aussi le rectum et le canal anal.
- L'artère scapulaire descendante existe sous « Branche profonde de l'artère transverse du cou ».
- L'artère gastroduodénale passe devant le pylore ; la tonsille palatine est trop haute et trop en dehors.

## Contrôle anatomique (décembre 2026)

Relecture complète après les remarques d'un étudiant (« il manque le coraco-brachial », « le musculo-cutané le perfore puis chemine sous le biceps »).

### Corrigé

- **Nerf musculo-cutané.** Le muscle coraco-brachial existait, mais le nerf du modèle commençait sous le biceps, 8 cm sous le plexus, sans jamais le toucher. Son premier segment est maintenant généré : il quitte le faisceau latéral, entre dans le coraco-brachial par sa face médiale 4 cm sous le processus coracoïde, le traverse obliquement sur 3 cm et rejoint le nerf existant entre biceps et brachial.
- **Nerfs médian et ulnaire au bras.** Ils passaient 1,5 à 2 cm trop en dehors, dans le bord médial du coraco-brachial et du biceps. Ils longent maintenant l'artère brachiale dans le sillon bicipital médial : le médian devant elle (latéral en haut, médial vers le coude), l'ulnaire en arrière et en dedans jusqu'à mi-bras.
- **Veines brachiales.** Le modèle n'en avait qu'une, aplatie en ruban, 1,5 à 2 cm en dehors et en arrière de l'artère, avec un crochet latéral de 3 cm à mi-bras et un bout coupé au-dessus du coude : aucun déplacement ne pouvait la redresser. Elle est remplacée par les deux veines brachiales générées (3 mm de diamètre), satellites de l'artère : elles naissent de l'union des veines radiales et ulnaires au coude, la médiale en dedans de l'artère, la latérale en avant et en dehors. Au tiers inférieur du bras, la latérale passe devant l'artère et se jette dans la médiale, qui se jette dans la veine basilique là où celle-ci rejoint l'artère, en arrière du nerf médian. Plus haut, le modèle ne leur laisse pas de place (biceps contre la face antérieure et latérale de l'artère, nerf médian devant, basilique en dedans, nerf ulnaire en arrière) : c'est la basilique qui mène le sang jusqu'à la veine axillaire. Aucun point de leur ligne centrale n'est dans un muscle, un nerf ou une artère.
- **Nerf médian contre l'artère brachiale.** Après la correction des trajets, sa ligne centrale passait dans l'artère, de mi-bras au bord inférieur du grand rond : les deux se confondaient. Il est maintenant à côté d'elle (environ 1 mm entre les deux surfaces), en dedans au tiers inférieur puis devant et en dedans.
- **Veine basilique.** Superficielle au coude, elle rejoint l'artère à mi-bras comme il faut, mais y entrait d'environ 1 mm : elle est maintenant contre elle, sans la toucher.
- **Fin de l'artère brachiale.** Elle s'arrêtait sur une face plate, 1,5 mm à côté du départ des artères radiale et ulnaire : une marche visible au coude. Sa fin est maintenant centrée dans leur départ commun et la bifurcation forme un Y continu.
- **Nerf cutané médial de l'avant-bras.** Le recalage qui le sortait du biceps déplaçait chaque tranche séparément et dessinait des créneaux le long de l'artère (les « cadres » jaunes du bras). Ce recalage est retiré : le correcteur de trajets le garde hors des muscles et de l'artère, en ligne lisse.
- **Bras droit.** Les recalages du bras (musculo-cutané, circonflexes humérales) ne s'appliquaient qu'à gauche : le cache des rayons confondait les deux membres, symétriques. Les deux côtés sont maintenant identiques.
- **Trapèze.** Les parties « ascendante » et « descendante » étaient inversées dans les données d'origine (le faisceau supérieur, occipital, s'appelait « ascendant »). Noms, fiches et insertions sont remis dans le bon sens.
- **Chapitres des quiz.** Ils venaient d'une recherche de mots dans le texte du cours : le chapitre « Myologie · membre supérieur » n'avait ni biceps, ni triceps, ni deltoïde, ni grand pectoral (découpés en chefs dans l'atlas) mais contenait des muscles du pied ; l'ostéologie du membre inférieur contenait l'humérus et la scapula ; l'appareil respiratoire contenait l'estomac et pas les poumons. Tous les chapitres sont refaits, et les 95 fiches musculaires sont chacune rangées dans leur chapitre.
- **Fiches.** Les 229 fiches muscles (origine, terminaison, action, innervation), les 95 fiches en français, 75 nerfs, 145 vaisseaux, 46 os et 32 fascias ont été relus. Une erreur : les intertransversaires latéraux des lombes (partie dorsale) sont innervés par les rameaux ventraux, pas dorsaux.
- Les muscles sont chargés (sans être affichés) dès qu'on affiche les nerfs ou les vaisseaux, pour que leur trajet corrigé ne dépende pas des couches cochées.

## Rapports des structures (décembre 2026)

Les trajets des nerfs, des artères et des veines sont replacés d'après le dossier de TP d'A. Renard, qui donne pour chaque structure ses rapports (entre quels muscles elle passe, sous quel rétinaculum, le long de quelle artère). La synthèse du cours corrige Renard là où il se trompe.

### Méthode

1. **La liste.** `outils/rapports-liste.js` écrit chaque phrase de Renard comme un rapport mesurable, avec sa page : 309 rapports (dont 7 ajoutés ensuite sur la veine fémorale, les veines ulnaires, la veine basilique et l'artère interosseuse commune, qui se traversaient ou se raccordaient mal) (dont 3 ajoutés en décembre 2026 : le nerf médian, le nerf cutané médial de l'avant-bras et la veine basilique ne traversent pas l'artère brachiale). Exemple pour le nerf médian : accompagne l'artère brachiale au bras, au-devant du septum intermusculaire médial, au milieu du pli du coude, entre les deux chefs du rond pronateur, sous le fléchisseur superficiel des doigts, sur le fléchisseur profond et le long fléchisseur du pouce, sous le rétinaculum des fléchisseurs.
2. **La mesure.** `outils/rapports.js` mesure chaque rapport sur la géométrie chargée, le long de la ligne centrale de la structure (un point tous les 4 à 8 mm) : dans ou hors d'un muscle, entre deux muscles, recouvert par un muscle, à quelle distance d'une autre structure, de quel côté.
3. **La correction.** `outils/trajets.js` déplace la ligne centrale de chaque structure jusqu'à ce que ses rapports tiennent (3 cm au plus), garde les branches attachées à leur tronc, refuse un déplacement qui ferait perdre un rapport, et écrit `data/trajets.json`. L'atlas applique ce fichier au chargement, des deux côtés et dans les deux qualités.

### Résultat

| | Sans `trajets.json` | Avec |
|---|---|---|
| Qualité détaillée, côté gauche | 213 rapports justes sur 299 | 308 sur 309 |
| Qualité détaillée, côté droit | | 308 sur 309 |
| Qualité fluide, côté gauche | 205 | 281 sur 299 (pas remesuré avec les 10 rapports ajoutés ni les derniers trajets) |

130 structures sont déplacées de chaque côté. Les plus nets :

- **Nerf ulnaire** : derrière le septum intermusculaire médial dans la moitié distale du bras, entre les deux chefs du fléchisseur ulnaire du carpe, puis entre ce muscle et le fléchisseur profond des doigts avec l'artère ulnaire (il passait à 1,5 cm de sa loge).
- **Nerf médian** : hors du biceps au bras, entre les deux chefs du rond pronateur, entre les muscles de l'avant-bras (20 % de son trajet les traversait), dans le canal carpien.
- **Nerf radial et artère profonde du bras** : ensemble dans le sillon, entre les chefs latéral et médial du triceps (l'artère passait à 2 cm du nerf).
- **Nerf sciatique** : ses racines en avant du piriforme, sortie sous le muscle sans le traverser, latéral à la tubérosité ischiatique, puis sous le chef long du biceps fémoral, contre le grand adducteur (il passait derrière la tubérosité, dans le biceps sur 70 % de la cuisse).
- **Artère tibiale antérieure et nerf fibulaire profond** : ensemble contre la membrane interosseuse, entre le tibial antérieur et les extenseurs, sous le rétinaculum (l'artère était dans le tibial antérieur).
- **Artère poplitée** : en arrière du muscle poplité, hors des muscles (elle était à 45 % dans le poplité).
- **Nerf saphène** avec la veine grande saphène à la jambe, **nerf sural** avec la veine petite saphène, **nerf tibial** avec l'artère tibiale postérieure, **nerf fémoral** latéral à l'artère fémorale.
- **Artères circonflexes de l'humérus** : l'antérieure rejoint l'artère axillaire (2 cm d'écart), la postérieure sort de l'os et passe au-dessus du grand rond.
- **Artère interosseuse récurrente** : rattachée à l'artère interosseuse postérieure (1 cm d'écart).

### Renard corrigé par la synthèse

- Nerf ulnaire : dans le sillon bicipital médial en haut du bras seulement, puis derrière le septum intermusculaire (Renard l'y met dès le départ).
- Artère tibiale antérieure et nerf fibulaire profond : entre le tibial antérieur et le long **extenseur** des orteils (Renard écrit deux fois « fléchisseur »).
- Artère tibiale postérieure derrière la malléole : entre les tendons du long **fléchisseur** des orteils et du long fléchisseur de l'hallux (Renard écrit « extenseur »).
- Veine petite saphène : à la face **postérieure** de la jambe (Renard écrit « latérale »).

### Ce que « 308 sur 309 » veut dire, et ses limites

Un rapport tient quand la mesure atteint son seuil (par exemple 70 % du tronçon concerné), pas quand le trajet est parfait. Trois choix pèsent sur le chiffre :

- **Tolérance.** Les muscles du modèle se touchent sans espace et se recouvrent souvent de 1 à 3 mm. Un point de la ligne centrale compte « dans un muscle » à partir de 1 mm sous sa surface. « Entre deux muscles » veut dire dans leur interstice ou au fond du sillon qu'ils forment (leurs deux plus proches points vus sous plus de 60°), ou à leur contact.
- **Vaisseaux encore mal placés** (réunion des nerfs, vaisseaux et muscles, 29 décembre 2026) :
  - Veine poplitée : 7 mm au plus dans le grand adducteur, sous le hiatus. Veine fémorale : 4 mm au plus dans le long adducteur et le vaste médial.
  - Grande saphène, à la racine de la cuisse : 2,3 mm au plus hors de la peau, sur 2 à 3 cm ; la place manque entre la peau et le fascia lata.
  - Petits vaisseaux superficiels de l'aine (honteux externes, épigastrique superficielle) : en partie derrière le fascia lata.
- **Rapports mesurés là où ils s'appliquent.** Une vingtaine de rapports étaient mesurés sur tout le trajet, alors qu'ils ne concernent qu'un tronçon, ou sur un tronc que le modèle arrête trop tôt. Ils sont maintenant mesurés sur le bon tronçon ou sur la branche qui prolonge le tronc :
  - « sort sous le piriforme » (nerf sciatique, nerf pudendal, nerf cutané postérieur de la cuisse, vaisseaux glutéaux inférieurs et pudendaux internes) : ne passe ni au-dessus du muscle ni à travers lui, mesuré là où la structure arrive dans la région glutéale ;
  - nerf et artère glutéaux supérieurs entre le moyen et le petit fessier, branche antérieure du nerf obturateur entre le long et le court adducteur, artère poplitée sur le poplité, arcade palmaire profonde derrière les tendons, artère circonflexe antérieure sous le coraco-brachial, artère ulnaire sous le rond pronateur, artère occipitale sous le splénius : mesurés là où la structure est au contact du muscle ;
  - canal honteux sur la partie périnéale du nerf pudendal ; canal obturateur sur la branche antérieure (le tronc du modèle s'arrête au bord du canal) ; canal de Guyon sur le rameau superficiel du nerf ulnaire (le tronc s'arrête au-dessus du poignet) ; passage sous le deltoïde sur les rameaux musculaires du nerf axillaire (le tronc s'arrête à l'entrée de l'espace axillaire latéral) ; milieu de la ligne des malléoles sur l'artère dorsale du pied ;
  - « descend le long du nerf thoraco-dorsal » : mesuré sur l'artère, comme Renard l'écrit ;
  - nerf fibulaire profond « sous le long fibulaire » : il passe dans l'origine du muscle, au col de la fibula ;
  - artère interosseuse postérieure « derrière la membrane » : la membrane la recouvre en avant ; veine céphalique dans le sillon delto-pectoral : au contact des deux muscles.
- **Qualité fluide.** Les muscles allégés ont des surfaces décalées de 1 à 2 mm et les lignes centrales ont moins de points : 18 rapports n'atteignent pas leur seuil (nerf radial dans le sillon, artère ulnaire au rond pronateur, nerfs ilio-inguinal et ilio-hypogastrique, artères fémorales dans la cuisse, arcade plantaire…). Les trajets appliqués sont les mêmes.

Le rapport qui ne tient pas : la veine fémorale, écartée de l'artère fémorale qu'elle traversait, passe en partie dans un muscle voisin (28 % de sa ligne centrale), et les deux parois se mordent encore par endroits. Quatre retouches de `data/trajets.json` ont été faites à la main, hors correcteur : repli de l'artère ulnaire lissé, un nœud de l'artère interosseuse postérieure reculé, haut de la veine basilique aligné sur la veine axillaire, veine fémorale éloignée de l'artère. Un nouveau calcul complet depuis `?brut` ne les reproduirait pas.

### Règles strictes pour chaque nerf (décembre 2026)

`outils/nerfs/` donne à chaque nerf périphérique une fiche de règles (origine, fin, voisins, niveau, épaisseur), l'audite des deux côtés et le corrige dans une troisième étape, `data/nerfs.json`. 5021 règles tenues sur 5354 ; liste des échecs dans `outils/nerfs/audit-final.md`.

- **Redessinés en tubes** (`P3_NERFS` dans `calculs.js`), parce que le maillage d'origine était coupé, froissé ou au mauvais endroit : plexus brachial (racines, troncs, divisions, faisceaux, M du médian), musculo-cutané, radial, thoracique long, vague, sciatique, fémoral, ilio-hypogastrique, pudendal, périnéal, glutéal inférieur, clunéaux inférieurs, maxillaire, ophtalmique, oculomoteur, alvéolaire inférieur, mentonnier, cutané médial de l'avant-bras, rameaux digitaux du fibulaire profond et du plantaire latéral.
- **Nerf radial en haut du bras** : il passait 2 à 9 mm en dehors du musculo-cutané, dans le coraco-brachial. Il descend maintenant derrière l'artère brachiale, puis devant le grand dorsal, avant de gagner le sillon.
- **Reste à corriger** : radial dans le grand dorsal vers y 1302 (jusqu'à 5 mm) ; vague contre l'arc aortique à gauche et dans le diaphragme à droite (hiatus non creusé) ; racine L2 du fémoral ; branche postérieure de l'obturateur dans le petit adducteur ; médian dans les fléchisseurs. Plusieurs viennent d'un muscle ou d'un vaisseau mal placé.
- **De mémoire** : l'épaisseur des nerfs et une partie des règles des nerfs crâniens, sans page de cours.

### Hors des os, et sans coupure (décembre 2026)

`outils/hors-os/` ajoute une seconde étape, `data/hors-os.json`, appliquée après `trajets.json` : la ligne centrale des nerfs, artères et veines du tronc et des membres est repoussée à un rayon + 0,5 mm de l'os, sans entrer dans un muscle où elle n'était pas, et le bout de chaque branche coupée est remis sur l'axe de son tronc.

| Points des nerfs à plus de 0,3 mm dans un os | Avant | Après |
|---|---|---|
| Détaillée, gauche / droite | 6,2 % / 4,8 % | 0,7 % / 0,6 % |
| Fluide, gauche / droite | 6,0 % / 4,7 % | 0,8 % / 0,6 % |

- **Raccords.** Nerf tibial et nerfs plantaires à la cheville (l'axe sautait de 3,5 mm), fibulaire superficiel et ses branches dorsales, obturateur, branches digitales, branches du radial, du médian et de l'ulnaire. Le **nerf saphène**, coupé au-dessus de la cheville, est prolongé en avant de la malléole médiale jusqu'au bord médial du pied (tronçon ajouté dans `p3Gen`).
- **Ce qui reste dans l'os** : les nerfs intercostaux et les racines du plexus brachial à leur sortie des vertèbres, là où l'espace est plus étroit que le nerf. Les nerfs crâniens et les vaisseaux de la tête ne sont pas traités : leurs canaux osseux sont normaux.
- **Prix payé** : 304 rapports sur 309 tiennent (308 avant). Artère profonde du bras et artère fémorale profonde respectaient « hors du muscle » parce qu'elles passaient dans l'os (humérus, fémur) ; contre l'os, elles touchent le muscle sur 20 % et 12 % de leur trajet. Artère ulnaire (7 %) et nerf cutané postérieur de la cuisse (5 %) dépassent leur seuil d'un point.
- Certaines structures droites n'ont pas de suffixe `.r` dans le modèle : elles recevaient le déplacement du côté gauche. Corrigé.

À relire à l'œil, parce que le déplacement atteint 2,5 à 3 cm : nerf thoracique long, nerf obturateur, nerf saphène à la jambe, nerf cutané postérieur de la cuisse, artère fibulaire, nerf sciatique à la fesse, nerf ulnaire à l'avant-bras.

La liste complète, avec les mesures, s'obtient dans la console de l'atlas : `let r = await import('./outils/rapports.js'); await r.couches(); console.table(await r.rapports())`.

Non traités : la tête, les viscères, et les structures absentes du modèle (voir plus haut : nerf glutéal inférieur, artère interosseuse antérieure, tronc tibio-fibulaire…).

### Mesures d'avant la correction des rapports

Deux contrôles automatiques avaient été passés sur les nerfs et vaisseaux des membres et des parois (306 structures, côté gauche, qualité détaillée) :

- **Trajets dans un muscle ou un os.** 77 structures ont plus de la moitié de leurs points à l'intérieur d'un muscle ou d'un os, 80 entre 30 et 50 %, 96 entre 10 et 30 %, 53 moins de 10 %. Une partie est normale (rameaux musculaires, artères perforantes, nerf radial profond dans le supinateur). Le reste vient du modèle d'origine : chaque structure y a été dessinée seule, et les muscles voisins se recouvrent de quelques millimètres. Les plus nets : artère interosseuse postérieure dans le fléchisseur profond des doigts, artère et veines tibiales antérieures dans le tibial antérieur, artère profonde du bras et artère collatérale moyenne dans le chef médial du triceps, veine fémorale profonde dans le vaste médial, vaisseaux circonflexes postérieurs de l'humérus dans l'os, nerfs subscapulaires dans le subscapulaire, nerf plantaire médial dans le long fléchisseur de l'hallux, artères temporales profondes dans le temporal.
- **Continuité.** Nerfs qui ne rejoignent pas leur tronc : cutané latéral supérieur du bras (isolé, devrait naître de l'axillaire), rameaux musculaires du radial (2,5 cm), thoracodorsal et subscapulaires (1,5 cm du faisceau postérieur), rameau profond de l'ulnaire.

Ces mesures ont servi de point de départ à la correction des rapports décrite plus haut.

## Mouvements (décembre 2026)

Le mode Mouvement anime 53 mouvements (`data/mouvements.json`), rangés par région : tête et cou 10, rachis 5, épaule 10, coude et avant-bras 4, poignet et main 10, hanche 6, genou 2, cheville et pied 6. Pour chacun : l'axe de l'articulation, l'amplitude, les os qui tournent, et les muscles par rôle (moteurs, synergistes, antagonistes). Un muscle n'y est que si son rôle est sûr **et** si le modèle donne le bon sens de variation de longueur.

| Mouvement | Amplitude | Moteurs | Synergistes | Antagonistes |
|---|---|---|---|---|
| Flexion du coude | 0→145° | Muscle brachial, Chef long du biceps brachial, Chef court du biceps brachial, Muscle brachioradial | Chef superficiel du rond pronateur | Chef long du triceps brachial, Chef latéral du triceps brachial, Chef médial du triceps brachial |
| Extension du coude | 145→0° | Chef long du triceps brachial, Chef latéral du triceps brachial, Chef médial du triceps brachial | Muscle anconé | Muscle brachial, Chef long du biceps brachial, Chef court du biceps brachial, Muscle brachioradial |
| Flexion du genou | 0→135° | Chef long du biceps fémoral, Chef court du biceps fémoral, Muscle semitendineux, Muscle semimembraneux | Muscle gracile, Muscle sartorius, Muscle poplité, Chef latéral du gastrocnémien, Chef médial du gastrocnémien, Muscle plantaire | Muscle droit fémoral, Muscle vaste latéral, Muscle vaste médial, Muscle vaste intermédiaire |
| Extension du genou | 135→0° | Muscle droit fémoral, Muscle vaste latéral, Muscle vaste médial, Muscle vaste intermédiaire | — | Chef long du biceps fémoral, Chef court du biceps fémoral, Muscle semitendineux, Muscle semimembraneux |
| Flexion dorsale de la cheville | 0→20° | Muscle tibial antérieur, Muscle long extenseur des orteils, Long extenseur de l'hallux, Muscle troisième fibulaire | — | Chef latéral du gastrocnémien, Chef médial du gastrocnémien, Muscle soléaire |
| Flexion plantaire de la cheville | 0→45° | Chef latéral du gastrocnémien, Chef médial du gastrocnémien, Muscle soléaire | Muscle plantaire | Muscle tibial antérieur, Muscle long extenseur des orteils, Long extenseur de l'hallux, Muscle troisième fibulaire |
| Flexion de l'épaule | 0→120° | Partie claviculaire du deltoïde, Chef claviculaire du grand pectoral, Muscle coracobrachial | Chef long du biceps brachial, Chef court du biceps brachial | Muscle grand dorsal, Muscle grand rond, Chef long du triceps brachial |
| Abduction de l'épaule | 0→120° | Partie acromiale du deltoïde, Muscle supra-épineux | — | Muscle grand dorsal, Muscle grand rond, Chef sternocostal du grand pectoral |
| Flexion de la hanche | 0→90° | Grand psoas, Muscle iliaque, Muscle droit fémoral | Muscle sartorius, Muscle tenseur du fascia lata, Muscle pectiné, Long adducteur | Muscle grand fessier, Chef long du biceps fémoral, Muscle semitendineux, Muscle semimembraneux |
| Abduction de l'œil | 0→45° | Muscle droit latéral de l'œil | — | Muscle droit médial de l'œil |
| Pronation | 0→135° | Chef superficiel du rond pronateur, Carré pronateur | Chef profond du rond pronateur | Supinateur, Chef long du biceps brachial, Chef court du biceps brachial |
| Flexion d'un doigt long | 0→80° | Fléchisseur profond des doigts, Chef huméro-ulnaire du fléchisseur superficiel des doigts | Muscles lombricaux de la main | Extenseur des doigts |
| Supination | 135→0° | Supinateur, Chef long du biceps brachial, Chef court du biceps brachial | Muscle brachioradial | Chef superficiel du rond pronateur, Chef profond du rond pronateur, Carré pronateur |
| Flexion du poignet | 0→75° | Fléchisseur radial du carpe, Chef huméral du fléchisseur ulnaire du carpe, Chef ulnaire du fléchisseur ulnaire du carpe | Muscle long palmaire, Chef huméro-ulnaire du fléchisseur superficiel des doigts, Chef radial du fléchisseur superficiel des doigts, Fléchisseur profond des doigts, Muscle long fléchisseur du pouce | Long extenseur radial du carpe, Court extenseur radial du carpe, Chef huméral de l'extenseur ulnaire du carpe, Chef ulnaire de l'extenseur ulnaire du carpe, Extenseur des doigts |
| Extension du poignet | 0→70° | Long extenseur radial du carpe, Court extenseur radial du carpe, Chef huméral de l'extenseur ulnaire du carpe, Chef ulnaire de l'extenseur ulnaire du carpe | Extenseur des doigts, Extenseur du petit doigt, Muscle extenseur de l'index, Long extenseur du pouce | Fléchisseur radial du carpe, Chef huméral du fléchisseur ulnaire du carpe, Chef ulnaire du fléchisseur ulnaire du carpe, Muscle long palmaire, Chef huméro-ulnaire du fléchisseur superficiel des doigts, Fléchisseur profond des doigts |
| Inclinaison radiale du poignet | 0→20° | Fléchisseur radial du carpe, Long extenseur radial du carpe | Court extenseur radial du carpe, Long abducteur du pouce | Chef huméral du fléchisseur ulnaire du carpe, Chef ulnaire du fléchisseur ulnaire du carpe, Chef huméral de l'extenseur ulnaire du carpe, Chef ulnaire de l'extenseur ulnaire du carpe |
| Inclinaison ulnaire du poignet | 0→30° | Chef huméral du fléchisseur ulnaire du carpe, Chef ulnaire du fléchisseur ulnaire du carpe, Chef huméral de l'extenseur ulnaire du carpe, Chef ulnaire de l'extenseur ulnaire du carpe | — | Fléchisseur radial du carpe, Long extenseur radial du carpe, Court extenseur radial du carpe, Long abducteur du pouce |
| Extension des doigts | 70→-8° | Extenseur des doigts | Muscle extenseur de l'index, Extenseur du petit doigt | Fléchisseur profond des doigts, Chef huméro-ulnaire du fléchisseur superficiel des doigts |
| Abduction des doigts | 0→20° | Muscles interosseux dorsaux de la main, Muscle abducteur du petit doigt | — | Muscles interosseux palmaires |
| Adduction des doigts | 20→-6° | Muscles interosseux palmaires | — | Muscles interosseux dorsaux de la main, Muscle abducteur du petit doigt |
| Flexion du pouce | 0→50° | Muscle long fléchisseur du pouce, Chef superficiel du court fléchisseur du pouce, Chef profond du court fléchisseur du pouce | Muscle opposant du pouce | Long extenseur du pouce, Court extenseur du pouce, Long abducteur du pouce |
| Opposition du pouce | 0→53° | Muscle opposant du pouce | Chef superficiel du court fléchisseur du pouce, Chef profond du court fléchisseur du pouce, Court abducteur du pouce, Muscle long fléchisseur du pouce, Muscle opposant du petit doigt, Fléchisseur du petit doigt de la main | Long extenseur du pouce, Court extenseur du pouce |
| Extension de l'épaule | -60→30° | Muscle grand dorsal, Muscle grand rond, Partie scapulaire épineuse du deltoïde | Chef long du triceps brachial | Partie claviculaire du deltoïde, Chef claviculaire du grand pectoral, Muscle coracobrachial, Chef court du biceps brachial |
| Adduction de l'épaule | 70→0° | Chef sternocostal du grand pectoral, Muscle grand dorsal, Muscle grand rond | Chef claviculaire du grand pectoral, Muscle coracobrachial, Chef long du triceps brachial | Partie acromiale du deltoïde, Muscle supra-épineux |
| Rotation médiale de l'épaule | 0→70° | Muscle subscapulaire, Muscle grand rond, Muscle grand dorsal, Chef sternocostal du grand pectoral | Chef claviculaire du grand pectoral, Partie claviculaire du deltoïde | Muscle infra-épineux, Muscle petit rond, Partie scapulaire épineuse du deltoïde |
| Rotation latérale de l'épaule | 0→60° | Muscle infra-épineux, Muscle petit rond | Partie scapulaire épineuse du deltoïde | Muscle subscapulaire, Muscle grand rond, Muscle grand dorsal, Chef sternocostal du grand pectoral, Chef claviculaire du grand pectoral |
| Élévation de la scapula | 0→22° | Partie descendante du trapèze, Muscle élévateur de la scapula | Muscle grand rhomboïde, Muscle petit rhomboïde | Partie ascendante du trapèze, Muscle petit pectoral |
| Abaissement de la scapula | 22→-5° | Partie ascendante du trapèze, Muscle petit pectoral | Muscle subclavier | Partie descendante du trapèze, Muscle élévateur de la scapula, Muscle grand rhomboïde, Muscle petit rhomboïde |
| Protraction de la scapula | 0→20° | Muscle dentelé antérieur | Muscle petit pectoral | Partie transverse du trapèze, Muscle grand rhomboïde, Muscle petit rhomboïde |
| Rétraction de la scapula | 0→15° | Partie transverse du trapèze, Muscle grand rhomboïde, Muscle petit rhomboïde | — | Muscle dentelé antérieur, Muscle petit pectoral |
| Extension de la hanche | 0→20° | Muscle grand fessier, Chef long du biceps fémoral, Muscle semitendineux, Muscle semimembraneux | Grand adducteur | Grand psoas, Muscle iliaque, Muscle droit fémoral |
| Abduction de la hanche | 0→40° | Muscle moyen fessier | Muscle petit fessier, Muscle tenseur du fascia lata, Muscle piriforme, Muscle sartorius | Long adducteur, Court adducteur, Grand adducteur, Muscle pectiné, Muscle gracile |
| Adduction de la hanche | 40→0° | Long adducteur, Grand adducteur | Court adducteur, Muscle pectiné, Muscle gracile | Muscle moyen fessier, Muscle petit fessier, Muscle tenseur du fascia lata |
| Rotation médiale de la hanche | 0→35° | Muscle moyen fessier | Muscle petit fessier | Muscle piriforme, Obturateur interne, Muscle jumeau supérieur, Muscle jumeau inférieur, Muscle carré fémoral, Obturateur externe, Muscle grand fessier |
| Rotation latérale de la hanche | 0→45° | Muscle piriforme, Obturateur interne, Muscle jumeau supérieur, Muscle jumeau inférieur, Muscle carré fémoral | Obturateur externe, Muscle grand fessier | Muscle petit fessier, Muscle tenseur du fascia lata |
| Inversion du pied | 0→25° | Muscle tibial postérieur | Long fléchisseur des orteils, Long fléchisseur de l'hallux | Muscle long fibulaire, Muscle court fibulaire, Muscle troisième fibulaire |
| Éversion du pied | 0→15° | Muscle long fibulaire, Muscle court fibulaire | Muscle troisième fibulaire | Muscle tibial postérieur, Long fléchisseur des orteils, Long fléchisseur de l'hallux |
| Flexion des orteils | 0→35° | Long fléchisseur de l'hallux, Long fléchisseur des orteils, Court fléchisseur des orteils | Chef latéral du court fléchisseur de l'hallux, Chef médial du court fléchisseur de l'hallux, Fléchisseur du petit doigt, Abducteur de l'hallux, Abducteur du petit orteil | Long extenseur de l'hallux, Muscle long extenseur des orteils, Court extenseur de l'hallux, Court extenseur des orteils |
| Extension des orteils | 0→50° | Long extenseur de l'hallux, Muscle long extenseur des orteils | Court extenseur de l'hallux, Court extenseur des orteils | Long fléchisseur de l'hallux, Long fléchisseur des orteils, Court fléchisseur des orteils, Chef latéral du court fléchisseur de l'hallux, Chef médial du court fléchisseur de l'hallux, Fléchisseur du petit doigt |
| Adduction de l'œil | 0→45° | Muscle droit médial de l'œil | — | Muscle droit latéral de l'œil |
| Élévation de l'œil | 0→35° | Muscle droit supérieur de l'œil | Muscle oblique inférieur de l'œil | Muscle droit inférieur de l'œil, Muscle oblique supérieur de l'œil |
| Abaissement de l'œil | 0→35° | Muscle droit inférieur de l'œil | Muscle oblique supérieur de l'œil | Muscle droit supérieur de l'œil, Muscle oblique inférieur de l'œil |
| Ouverture de la bouche | 0→25° | Ventre antérieur du muscle digastrique | Chef inférieur du muscle ptérygoïdien latéral, Muscle géniohyoïdien, Muscle mylohyoïdien | Muscle temporal, Partie superficielle du muscle masséter, Partie profonde du muscle masséter, Muscle ptérygoïdien médial |
| Fermeture de la bouche | 25→0° | Muscle temporal, Partie superficielle du muscle masséter, Partie profonde du muscle masséter, Muscle ptérygoïdien médial | — | Ventre antérieur du muscle digastrique, Chef inférieur du muscle ptérygoïdien latéral, Muscle géniohyoïdien, Muscle mylohyoïdien |
| Flexion du cou | 0→45° | Muscle sternocléidomastoïdien, Muscle long du cou, Muscle long de la tête | Muscle scalène antérieur, Muscle droit antérieur de la tête | Muscle splénius de la tête, Muscle splénius du cou, Muscle longissimus de la tête, Muscle semi-épineux du cou, Muscle grand droit postérieur de la tête, Muscle petit droit postérieur de la tête |
| Extension du cou | 0→50° | Muscle splénius de la tête, Muscle splénius du cou | Muscle longissimus de la tête, Muscle semi-épineux du cou, Muscle grand droit postérieur de la tête, Muscle petit droit postérieur de la tête, Muscle oblique supérieur de la tête | Muscle sternocléidomastoïdien, Muscle long du cou, Muscle long de la tête, Muscle droit antérieur de la tête |
| Inclinaison du cou à gauche | 0→35° | Muscle sternocléidomastoïdien (gauche), Muscle scalène antérieur (gauche), Muscle scalène moyen (gauche), Muscle scalène postérieur (gauche) | Muscle splénius de la tête (gauche), Muscle splénius du cou (gauche), Muscle longissimus de la tête (gauche), Muscle droit latéral de la tête (gauche), Muscle élévateur de la scapula (gauche) | Muscle sternocléidomastoïdien (droite), Muscle scalène antérieur (droite), Muscle scalène moyen (droite), Muscle scalène postérieur (droite), Muscle splénius de la tête (droite), Muscle splénius du cou (droite), Muscle longissimus de la tête (droite) |
| Rotation de la tête à gauche | 0→60° | Muscle sternocléidomastoïdien (droite), Muscle splénius de la tête (gauche), Muscle splénius du cou (gauche), Muscle oblique inférieur de la tête (gauche) | Muscle grand droit postérieur de la tête (gauche) | Muscle sternocléidomastoïdien (gauche), Muscle splénius de la tête (droite), Muscle splénius du cou (droite), Muscle oblique inférieur de la tête (droite), Muscle longissimus de la tête (droite), Muscle grand droit postérieur de la tête (droite) |
| Flexion du tronc | 0→50° | Muscle droit de l'abdomen, Muscle oblique externe de l'abdomen (droite) | Muscle oblique interne de l'abdomen (droite) | Muscle iliocostal des lombes, Muscle longissimus du thorax, Muscle épineux du thorax, Muscles multifides |
| Extension du tronc | 0→25° | Muscle iliocostal des lombes, Muscle longissimus du thorax, Muscle épineux du thorax | Muscles multifides | Muscle droit de l'abdomen, Muscle oblique externe de l'abdomen, Muscle oblique interne de l'abdomen |
| Inclinaison du tronc à gauche | 0→25° | Muscle carré des lombes (gauche), Muscle oblique externe de l'abdomen (gauche) | Muscle oblique interne de l'abdomen (gauche) | Muscle carré des lombes (droite), Muscle oblique externe de l'abdomen (droite), Muscle oblique interne de l'abdomen (droite) |
| Rotation du tronc à gauche | 0→25° | Muscle oblique externe de l'abdomen (droite), Muscle oblique interne de l'abdomen (gauche) | Muscles multifides (droite) | Muscles multifides (gauche), Muscle oblique interne de l'abdomen (droite) |
| Élévation des côtes (inspiration) | 0→15 mm | Muscles intercostaux externes | Muscle scalène antérieur, Muscle scalène moyen, Muscle scalène postérieur, Muscle sternocléidomastoïdien | Muscles intercostaux internes, Muscle dentelé postéro-inférieur, Muscle droit de l'abdomen |

### Comment c'est calculé

- **Axe.** Il passe entre deux repères osseux (épicondyles du coude et du fémur, malléoles) ou par un centre donné (épaule, hanche, œil). Les repères sont des positions d'étiquettes, à quelques millimètres de l'os : chaque centre a été recalé par congruence. On cherche le point autour duquel la surface articulaire de l'os distal garde la même distance à l'os proximal pendant le mouvement. Écart moyen après recalage : coude 1,2 mm, genou 1,2 mm, cheville 1,3 mm, épaule 0,4 à 0,5 mm, hanche 2,6 mm. Les mouvements de l'épaule tournent autour du centre de la tête humérale, une sphère de 22,9 mm ajustée sur la surface articulaire.
- **Chaînes.** Le cou, le tronc, la main, le pied et la scapula sont des chaînes de plusieurs pièces, chacune avec son axe et sa part de l'angle.
- **Rotule.** Si elle tournait avec le tibia, elle traverserait le fémur. Elle tourne de 0,6 fois l'angle du genou autour d'un centre placé 11 mm en avant et 5 mm au-dessus de l'axe, valeurs calées de la même façon (écart 0,7 mm, contre 10,8 mm avec l'axe du genou). Le quadriceps se termine sur la base de la rotule et la suit.
- **Raccourcissement.** Il est calculé en ligne droite, de l'origine à la terminaison (`data/attach.json`). Quand une extrémité manque ou tombe mal, le mouvement en donne une (`terminaisons`, `origines`) : un repère ou un point ramené sur l'os le plus proche, ou le sommet extrême d'un os. Par exemple : le triceps se termine au sommet de l'olécrane, le triceps sural au bord postérieur du calcanéus (le tendon calcanéen est une structure à part, que le gastrocnémien n'atteint pas), le grand dorsal et le grand rond au col chirurgical de l'humérus.

### Limites connues

- **Ligne droite.** Un tendon qui s'enroule autour d'une poulie osseuse donne un faux sens de variation. C'est le cas des tendons qui passent derrière les malléoles (tibial postérieur, longs fléchisseurs des orteils et de l'hallux, fibulaires) : ils ne sont pas colorés dans la flexion plantaire, seulement cités comme muscles qui aident. Pour la même raison, la flexion de la hanche s'arrête à 90° : au-delà, le grand fessier « raccourcirait ». Le deltoïde postérieur a été retiré de la flexion de l'épaule. Les obliques de l'œil ont été retirés de l'abduction : en ligne droite, leur longueur ne varie pas.
- **Valeurs.** Les signes sont justes, mais les pourcentages sont plus grands qu'en vrai quand l'origine est proche de l'articulation. Exemples : grand rond +100 % en flexion de l'épaule, chef médial du triceps −23 %, muscle iliaque 32 %. Il faut les lire comme « raccourcit beaucoup / un peu », pas comme des mesures.
- **Épaule.** Flexion, extension, abduction, adduction et rotations sont gléno-humérales seules. À 120° d'abduction, l'humérus touche la scapula (2,3 mm). Extension limitée à 30°.
- **Scapula.** L'angle affiché est celui de la clavicule ; la scapula et le bras bougent d'un bloc. En fin d'élévation et de protraction, elle s'écarte des côtes d'environ 12 mm de trop. Seuls les muscles listés et ceux du membre supérieur sont affichés, pour que les rhomboïdes, le petit pectoral et le dentelé antérieur se voient.
- **Main.** Angles comptés depuis la position de repos du modèle, donc parfois négatifs. Un seul interosseux palmaire (auriculaire) dans le modèle. L'opposition finit avec l'auriculaire très enroulé.
- **Hanche et pied.** Tenseur du fascia lata (rotation médiale) et tibial antérieur (inversion) sont cités mais non colorés : dans le modèle, le tibial antérieur ne raccourcit pas pendant l'inversion, dont il est pourtant un muscle principal avec le tibial postérieur. L'adduction revient seulement de 40° à 0°. Inversion et éversion utilisent un axe subtalaire unique, talus fixe. Le long extenseur des orteils n'est classé ni inverseur ni éverseur : les sources se contredisent. La rotation du genou fléchi est absente.
- **Tronc.** Thorax d'un bloc au-dessus de L1 (T10 en rotation). Flexion : obliques montrés à droite seulement, pour découvrir le droit de l'abdomen. Rotation : oblique externe à droite, oblique interne à gauche ; l'oblique externe gauche, antagoniste, n'est pas montré. Inclinaison vue de dos ; l'érecteur du rachis est cité, non coloré. Les pourcentages des obliques sont indicatifs.
- **Inspiration.** Le diaphragme est cité mais immobile et non montré ; les intercostaux internes ne sont pas séparés en deux parties.
- **Cou et bouche.** Os hyoïde fixe pendant l'ouverture de la bouche.
- **Côté.** Inclinaisons et rotations du cou et du tronc à gauche seulement ; les mouvements des membres sont à gauche.
- **Quiz.** « Quel mouvement fait ce muscle ? » écarte des fausses réponses tout mouvement où le muscle a un rôle, même faible ou discuté (`aussi`, `discute`).
- **Coude.** Aucun contact entre parties molles : au-delà de 130° de flexion, l'avant-bras entre dans le biceps.
- **Extrémités moyennes.** Une origine étendue (chef médial du triceps, grand dorsal) est réduite à son centre.

## Cas cliniques (décembre 2026)

72 cas : 18 membre supérieur, 18 membre inférieur, 16 tronc, 20 tête, cou et neuro ; 41 au toucher, 31 à choix. Chacun a été résolu à l'aveugle par un second agent, sans désaccord sur les réponses. Aucun n'a été relu par un médecin.

## Muscles : règles, audit et corrections (décembre 2026)

Chaque muscle a une fiche de règles (`outils/muscles/regles/`) : origine et terminaison sur le bon relief, rapports avec les voisins, pas d'entrée dans un os ni dans un autre muscle, un seul tenant, volume, symétrie, nom. L'audit les mesure des deux côtés, `data/muscles.json` déforme les muscles fautifs. Résultats, défauts qui restent, muscles absents et choix à relire : `outils/muscles/rapport.md`.
