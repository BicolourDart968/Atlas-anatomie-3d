# Couverture du cours d'anatomie (bac 1) dans l'atlas 3D

Ce fichier compare deux documents du cours avec le modèle 3D : la synthèse d'anatomie (549 pages) et le dossier des travaux pratiques de dissection (4 abords).

## En bref

- **TP de dissection** : 323 structures du dossier sont dans l'atlas (259 dans les régions disséquées, 70 repères de l'examen de surface). Environ 30 éléments n'existent pas en 3D (liste plus bas). La plupart sont de petits rameaux nerveux, des espaces ou des repères qui n'ont pas de forme propre.
- **Synthèse** : les chapitres des quiz ont été refaits en décembre 2026 (voir « Contrôle anatomique » plus bas) : ils suivent maintenant la hiérarchie anatomique de l'atlas. Ce qui manque est surtout en splanchnologie : le modèle 3D est masculin, donc pas d'organes génitaux féminins. Il manque aussi l'essentiel des méninges (la faux du cerveau, la tente du cervelet et la dure-mère spinale existent), quelques nerfs du cou et du thorax (phrénique, laryngés), les ligaments du péritoine et certains vaisseaux viscéraux.
- **Neuroanatomie** : les cours 1 à 10 de la synthèse ont leurs propres chapitres ; le relevé cours par cours, avec ce qui manque, est dans `NEUROANATOMIE.md`. 66 structures absentes du modèle (capsules, claustrum, insula, noyaux du thalamus et de l'hypothalamus, faisceaux, noyaux du cervelet, veines profondes, artères striées) ont été reconstruites en 3D d'après ces cours, sous une forme schématique signalée dans leur fiche.
- **Vocabulaire** : beaucoup d'écarts n'étaient que des différences de nom entre le cours et l'atlas, par exemple « malléole tibiale » et « malléole médiale », « nerf honteux » et « nerf pudendal », « EIAS », « extenseur commun des doigts », « semi-tendineux ». 157 synonymes du cours ont été ajoutés : ils marchent dans la recherche, dans les quiz et dans la correction des examens de dissection.
- **Mouvements** : 10 mouvements du mode Mouvement, avec les muscles par rôle et les limites du calcul (voir « Mouvements » à la fin).

## Méthode

1. Le texte des deux PDF a été extrait.
2. Pour le TP, chaque élément à puce a été relié à une structure de l'atlas, à la main quand le nom différait. Certains éléments n'ont pas de forme 3D (« quadrants de la fesse », « pouls fémoral »). Ils sont reliés à la structure correspondante, comme l'artère fémorale pour le pouls fémoral, ou à un repère.
3. Pour la synthèse, les noms de l'atlas (français et latin) et les synonymes du cours ont été cherchés dans le texte de chaque chapitre. Les mentions sans correspondance ont ensuite été relues : les structures citées plusieurs fois ont été vérifiées une par une dans l'index de l'atlas.

Limite : la synthèse est très longue. Une structure citée une seule fois, sous un nom inhabituel, peut avoir échappé au relevé. Les absences listées plus bas ont toutes été vérifiées.

## Structures par chapitre (dans les quiz)

| Chapitre | Structures 3D |
|---|---|
| Ostéologie : colonne et thorax, tête, membre supérieur, membre inférieur | 51, 20, 32, 32 |
| Arthrologie : colonne et tête, membre supérieur, membre inférieur | 19, 39, 52 |
| Myologie : tête et cou, thorax et abdomen, dos et nuque, membre supérieur, membre inférieur | 66, 35, 36, 72, 77 |
| Neurologie : SNC, nerfs spinaux et plexus, nerfs crâniens et SNA | 42, 77, 43 |
| Cœur, artères, veines, lymphatique | 35, 94, 54, 30 |
| Appareils respiratoire, digestif, urogénital | 25, 30, 15 |
| TP : pelvien postérieur, pelvien antérieur, thoracique antérieur, thoracique postérieur | 70, 64, 68, 69 |
| TP : examen de surface (repères) | 70 |

Ces listes sont produites par `node outils/themes.cjs` (les règles y sont écrites). Les articulations de la main et du pied (ligaments du carpe et du tarse) et les disques intervertébraux ne sont pas dans les chapitres d'arthrologie : trop nombreux pour un quiz.

## Absent du modèle 3D

### Dossier de TP

- Nerfs cluniaux (supérieurs, moyens, inférieurs), nerf glutéal inférieur, nerf cutané sural latéral, nerf petit occipital
- Rameaux cutanés du nerf obturateur, rameaux dorsaux des nerfs cervicaux et thoraciques
- Tronc tibio-fibulaire, arcade du muscle soléaire
- Bandelettes prétendineuses de l'aponévrose plantaire
- Ligne semi-lunaire de Spiegel, canal inguinal, cordon spermatique, ligament rond de l'utérus
- Artère et veine circonflexes iliaques superficielles, veine thoraco-épigastrique, vaisseaux thoraco-acromiaux
- Fascia criblé, hiatus saphène, trochlée fibulaire du calcanéus
- Valves aortique et tricuspide (l'atlas n'a que quelques valvules)
- Réseau artériel du coude, artère récurrente radiale, artère interosseuse antérieure, artère principale du pouce, artère scapulaire descendante
- Gaines synoviales du poignet, loges thénar et hypothénar (les muscles, eux, sont présents)
- Triangle de J.-L. Petit, tubercule de Lister, tabatière anatomique, espaces axillaires médial et latéral
- Muscle semi-épineux de la tête (seuls ceux du cou et du thorax existent)

### Synthèse

- Nerf phrénique, nerfs laryngés supérieur et récurrent, nerfs splanchniques, nerf périnéal
- Nerfs grand occipital, grand auriculaire, transverse du cou, supraclaviculaires
- Muscle vocal, muscle crémaster et artère crémastérique (les scalènes et les crico-aryténoïdiens latéral et postérieur sont bien dans l'atlas)
- Faisceaux latéral et médial du plexus brachial (seul le faisceau postérieur existe ; le début du nerf médian tient lieu de faisceau latéral)
- Muscles stylo-glosse, palato-glosse, tenseur et élévateur du voile du palais, muscles du périnée (bulbo-spongieux, ischio-caverneux, transverses), court palmaire, articulaire du genou
- Artères linguale et auriculaire postérieure, péricarde
- Glande mammaire ; ovaire, utérus, vagin, trompes, ligament large (modèle masculin)
- Rectum, canal anal, caecum, iléon (côlon, appendice et jéjunum présents)
- Méninges en nappe : dure-mère crânienne de la voûte et de la base, arachnoïde, pie-mère, faux du cervelet, diaphragme de la selle (la faux du cerveau, la tente du cervelet, la dure-mère spinale, les sinus veineux de la dure-mère et les plexus choroïdes des ventricules latéraux et du V3 sont dans l'atlas)
- Conduit thoracique, conduit lymphatique droit
- Ligaments du péritoine (falciforme, rond du foie, gastro-splénique…), ligament artériel
- Ligament transverse de l'atlas, ligaments atlanto-axoïdiens et alaires, ligaments vestibulaires et vocaux
- Artères thyroïdienne supérieure, gastro-omentales, gastrique droite, ovarique, ombilicale, circonflexe iliaque profonde, cervicale ascendante, intercostales antérieures
- Vaisseaux bronchiques, veines rectales, surrénales et basivertébrales

Ajouter ces structures demanderait de nouveaux modèles 3D. Les données BodyParts3D / Z-Anatomy utilisées ici ne les contiennent pas.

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
- **Rapports mesurés là où ils s'appliquent.** Une vingtaine de rapports étaient mesurés sur tout le trajet, alors qu'ils ne concernent qu'un tronçon, ou sur un tronc que le modèle arrête trop tôt. Ils sont maintenant mesurés sur le bon tronçon ou sur la branche qui prolonge le tronc :
  - « sort sous le piriforme » (nerf sciatique, nerf pudendal, nerf cutané postérieur de la cuisse, vaisseaux glutéaux inférieurs et pudendaux internes) : ne passe ni au-dessus du muscle ni à travers lui, mesuré là où la structure arrive dans la région glutéale ;
  - nerf et artère glutéaux supérieurs entre le moyen et le petit fessier, branche antérieure du nerf obturateur entre le long et le court adducteur, artère poplitée sur le poplité, arcade palmaire profonde derrière les tendons, artère circonflexe antérieure sous le coraco-brachial, artère ulnaire sous le rond pronateur, artère occipitale sous le splénius : mesurés là où la structure est au contact du muscle ;
  - canal honteux sur la partie périnéale du nerf pudendal ; canal obturateur sur la branche antérieure (le tronc du modèle s'arrête au bord du canal) ; canal de Guyon sur le rameau superficiel du nerf ulnaire (le tronc s'arrête au-dessus du poignet) ; passage sous le deltoïde sur les rameaux musculaires du nerf axillaire (le tronc s'arrête à l'entrée de l'espace axillaire latéral) ; milieu de la ligne des malléoles sur l'artère dorsale du pied ;
  - « descend le long du nerf thoraco-dorsal » : mesuré sur l'artère, comme Renard l'écrit ;
  - nerf fibulaire profond « sous le long fibulaire » : il passe dans l'origine du muscle, au col de la fibula ;
  - artère interosseuse postérieure « derrière la membrane » : la membrane la recouvre en avant ; veine céphalique dans le sillon delto-pectoral : au contact des deux muscles.
- **Qualité fluide.** Les muscles allégés ont des surfaces décalées de 1 à 2 mm et les lignes centrales ont moins de points : 18 rapports n'atteignent pas leur seuil (nerf radial dans le sillon, artère ulnaire au rond pronateur, nerfs ilio-inguinal et ilio-hypogastrique, artères fémorales dans la cuisse, arcade plantaire…). Les trajets appliqués sont les mêmes.

Le rapport qui ne tient pas : la veine fémorale, écartée de l'artère fémorale qu'elle traversait, passe en partie dans un muscle voisin (28 % de sa ligne centrale), et les deux parois se mordent encore par endroits. Quatre retouches de `data/trajets.json` ont été faites à la main, hors correcteur : repli de l'artère ulnaire lissé, un nœud de l'artère interosseuse postérieure reculé, haut de la veine basilique aligné sur la veine axillaire, veine fémorale éloignée de l'artère. Un nouveau calcul complet depuis `?brut` ne les reproduirait pas.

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

Le mode Mouvement anime 10 mouvements (`data/mouvements.json`). Pour chacun : l'axe de l'articulation, l'amplitude, les os qui tournent, et les muscles par rôle (moteurs, synergistes, antagonistes). La liste est volontairement courte : un muscle n'y est que si son rôle est sûr **et** si le modèle donne le bon sens de variation de longueur.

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

### Comment c'est calculé

- **Axe.** Il passe entre deux repères osseux (épicondyles du coude et du fémur, malléoles) ou par un centre donné (épaule, hanche, œil). Les repères sont des positions d'étiquettes, à quelques millimètres de l'os : chaque centre a été recalé par congruence. On cherche le point autour duquel la surface articulaire de l'os distal garde la même distance à l'os proximal pendant le mouvement. Écart moyen après recalage : coude 1,2 mm, genou 1,2 mm, cheville 1,3 mm, épaule 2,2 mm, hanche 2,6 mm. Pour l'épaule, les deux recherches (flexion, abduction) donnent la même hauteur de centre à 1 mm près.
- **Rotule.** Si elle tournait avec le tibia, elle traverserait le fémur. Elle tourne de 0,6 fois l'angle du genou autour d'un centre placé 11 mm en avant et 5 mm au-dessus de l'axe, valeurs calées de la même façon (écart 0,7 mm, contre 10,8 mm avec l'axe du genou). Le quadriceps se termine sur la base de la rotule et la suit.
- **Raccourcissement.** Il est calculé en ligne droite, de l'origine à la terminaison (`data/attach.json`). Quand une extrémité manque ou tombe mal, le mouvement en donne une (`terminaisons`, `origines`) : un repère ou un point ramené sur l'os le plus proche, ou le sommet extrême d'un os. Par exemple : le triceps se termine au sommet de l'olécrane, le triceps sural au bord postérieur du calcanéus (le tendon calcanéen est une structure à part, que le gastrocnémien n'atteint pas), le grand dorsal et le grand rond au col chirurgical de l'humérus.

### Limites connues

- **Ligne droite.** Un tendon qui s'enroule autour d'une poulie osseuse donne un faux sens de variation. C'est le cas des tendons qui passent derrière les malléoles (tibial postérieur, longs fléchisseurs des orteils et de l'hallux, fibulaires) : ils ont été retirés de la flexion plantaire. Pour la même raison, la flexion de la hanche s'arrête à 90° : au-delà, le grand fessier « raccourcirait ». Le deltoïde postérieur a été retiré de la flexion de l'épaule. Les obliques de l'œil ont été retirés de l'abduction : en ligne droite, leur longueur ne varie pas.
- **Valeurs.** Les signes sont justes, mais les pourcentages sont plus grands qu'en vrai quand l'origine est proche de l'articulation. Exemples : grand rond −79 % en flexion de l'épaule, chef médial du triceps −23 %, muscle iliaque 32 %. Il faut les lire comme « raccourcit beaucoup / un peu », pas comme des mesures.
- **Épaule.** Seule l'articulation glénohumérale bouge, sans rotation de la scapula : l'amplitude est limitée à 120°.
- **Coude.** Aucun contact entre parties molles : au-delà de 130° de flexion, l'avant-bras entre dans le biceps.
- **Extrémités moyennes.** Une origine étendue (chef médial du triceps, grand dorsal) est réduite à son centre.
- **Côté.** Seul le membre gauche bouge.
