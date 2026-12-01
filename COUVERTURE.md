# Couverture du cours d'anatomie (bac 1) dans l'atlas 3D

Ce fichier compare deux documents du cours avec le modèle 3D : la synthèse d'anatomie (549 pages) et le dossier des travaux pratiques de dissection (4 abords).

## En bref

- **TP de dissection** : 323 structures du dossier sont dans l'atlas (259 dans les régions disséquées, 70 repères de l'examen de surface). Environ 30 éléments n'existent pas en 3D (liste plus bas). La plupart sont de petits rameaux nerveux, des espaces ou des repères qui n'ont pas de forme propre.
- **Synthèse** : les chapitres des quiz ont été refaits en décembre 2026 (voir « Contrôle anatomique » plus bas) : ils suivent maintenant la hiérarchie anatomique de l'atlas. Ce qui manque est surtout en splanchnologie : le modèle 3D est masculin, donc pas d'organes génitaux féminins. Il manque aussi les méninges, quelques nerfs du cou et du thorax (phrénique, laryngés), les ligaments du péritoine et certains vaisseaux viscéraux.
- **Vocabulaire** : beaucoup d'écarts n'étaient que des différences de nom entre le cours et l'atlas, par exemple « malléole tibiale » et « malléole médiale », « nerf honteux » et « nerf pudendal », « EIAS », « extenseur commun des doigts », « semi-tendineux ». 157 synonymes du cours ont été ajoutés : ils marchent dans la recherche, dans les quiz et dans la correction des examens de dissection.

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
- Méninges (dure-mère, arachnoïde, pie-mère)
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
- **Bras droit.** Les recalages du bras (musculo-cutané, veines brachiales, cutané médial de l'avant-bras, circonflexes humérales) ne s'appliquaient qu'à gauche : le cache des rayons confondait les deux membres, symétriques. Les deux côtés sont maintenant identiques.
- **Trapèze.** Les parties « ascendante » et « descendante » étaient inversées dans les données d'origine (le faisceau supérieur, occipital, s'appelait « ascendant »). Noms, fiches et insertions sont remis dans le bon sens.
- **Chapitres des quiz.** Ils venaient d'une recherche de mots dans le texte du cours : le chapitre « Myologie · membre supérieur » n'avait ni biceps, ni triceps, ni deltoïde, ni grand pectoral (découpés en chefs dans l'atlas) mais contenait des muscles du pied ; l'ostéologie du membre inférieur contenait l'humérus et la scapula ; l'appareil respiratoire contenait l'estomac et pas les poumons. Tous les chapitres sont refaits, et les 95 fiches musculaires sont chacune rangées dans leur chapitre.
- **Fiches.** Les 229 fiches muscles (origine, terminaison, action, innervation), les 95 fiches en français, 75 nerfs, 145 vaisseaux, 46 os et 32 fascias ont été relus. Une erreur : les intertransversaires latéraux des lombes (partie dorsale) sont innervés par les rameaux ventraux, pas dorsaux.
- Les muscles sont chargés (sans être affichés) dès qu'on affiche les nerfs ou les vaisseaux, pour que leur trajet corrigé ne dépende pas des couches cochées.

### Mesuré, pas encore corrigé

Deux contrôles automatiques ont été passés sur les nerfs et vaisseaux des membres et des parois (306 structures, côté gauche, qualité détaillée) :

- **Trajets dans un muscle ou un os.** 77 structures ont plus de la moitié de leurs points à l'intérieur d'un muscle ou d'un os, 80 entre 30 et 50 %, 96 entre 10 et 30 %, 53 moins de 10 %. Une partie est normale (rameaux musculaires, artères perforantes, nerf radial profond dans le supinateur). Le reste vient du modèle d'origine : chaque structure y a été dessinée seule, et les muscles voisins se recouvrent de quelques millimètres. Les plus nets : artère interosseuse postérieure dans le fléchisseur profond des doigts, artère et veines tibiales antérieures dans le tibial antérieur, artère profonde du bras et artère collatérale moyenne dans le chef médial du triceps, veine fémorale profonde dans le vaste médial, vaisseaux circonflexes postérieurs de l'humérus dans l'os, nerfs subscapulaires dans le subscapulaire, nerf plantaire médial dans le long fléchisseur de l'hallux, artères temporales profondes dans le temporal.
- **Continuité.** Nerfs qui ne rejoignent pas leur tronc : cutané latéral supérieur du bras (isolé, devrait naître de l'axillaire), rameaux musculaires du radial (2,5 cm), thoracodorsal et subscapulaires (1,5 cm du faisceau postérieur), rameau profond de l'ulnaire.

Ces corrections se font région par région, comme pour la région pectorale, l'aisselle et le bras : chaque trajet est replacé contre les vraies surfaces des muscles voisins, puis vérifié à l'écran. Régions restantes, par ordre d'intérêt pour les TP : avant-bras et main, région glutéale et cuisse, jambe et pied, puis tête et cou.
