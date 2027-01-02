# Atlas d'anatomie 3D

Atlas d'anatomie humaine en 3D, dans le navigateur, pour réviser : plus de 4 300 structures et 1 205 repères osseux nommés en français, latin et anglais.

**Ouvrir l'atlas : https://bicolourdart968.github.io/Atlas-anatomie-3d/**

## Ce qu'il fait

- Couches à activer séparément : squelette, articulations, muscles, insertions, artères, veines, cœur, nerfs, viscères, lymphatique, fascias, régions.
- Toucher une structure donne son nom, sa place dans la hiérarchie, ses repères, puis permet de la masquer, l'isoler ou estomper le reste.
- Groupes : chaque niveau de la hiérarchie (« Compartiment antérieur du bras »…) s'ouvre en fiche de groupe, avec la liste des structures incluses, et peut être isolé, estompé ou cadré d'un coup.
- Recherche par nom dans les trois langues ; les groupes sont proposés en premier (« œil » se tape aussi « oeil »).
- Mode Mouvement : 53 mouvements (tête et cou, rachis, épaule, coude, main, hanche, genou, pied) joués sur le modèle, avec les muscles moteurs, synergistes et antagonistes, qui raccourcissent ou s'allongent ; et un quiz « Mouvements ».
- Bassin féminin : le bouton « Bassin ♀ » ouvre un second bassin, avec ses propres os, l'utérus, les trompes, les ovaires, le vagin, la vulve, leurs ligaments, le plancher pelvien, l'uretère et les vaisseaux. « Étudier » y ouvre 6 thèmes, 3 coupes et un quiz. Chaque fiche dit si la forme vient d'un corps réel ou si elle est schématique.
- Neuroanatomie : le bouton « Cerveau » isole l'encéphale. « Lobes » retire un hémisphère entier, un lobe ou tout le cortex d'un coup. « Étudier » ouvre 12 thèmes du cours et 8 coupes frontales et horizontale (ou un plan mobile), dont trois (genou du corps calleux, foramens de Monro, postérieure) qui disent quelles structures médianes et latérales sont visibles ou non et par où elles passent, et montre les rapports de chaque structure, dans la fiche et en 3D.
- Vue éclatée : quand une partie est isolée, le curseur « Écarter » écarte les structures pour voir les profondes.
- Mode dissection, quiz « Localiser », « Nommer » et « Fiches musculaires » (origine, terminaison, action, innervation).
- « Réviser » est rangé par cours de l'UCLouvain : WMDS1103 (bac 1, par système) et WMDS1258 (bac 2 : neuroanatomie, dissections et cas cliniques). Dans chaque matière, on choisit une région, un chapitre ou tout mélangé, et toutes les structures ou seulement celles qui ne sont pas maîtrisées ; un rapport liste les maîtrisées et les non maîtrisées. « Quiz libre » interroge sur les couches affichées.
- « Ma progression » : jours d'affilée, réponses et réussite des 7 derniers jours, maîtrise et travail par matière, notes des derniers examens.
- Fiches en français pour la plupart des structures (plus de 8 sur 10) : situation, rapports, fonction, vascularisation et innervation, clinique.
- Reliefs osseux : la fiche d'un os liste ses reliefs ; toucher un nom le montre sur l'os.
- Révision espacée : chaque réponse aux quiz « Localiser », « Nommer » et « Fiches » programme la prochaine révision (1, 3, 7, 16, puis 35 jours) ; « À revoir aujourd'hui » interroge ce qui est dû.
- Chrono facultatif pour « Nommer » (20, 10 ou 5 secondes par question), réglé dans le menu « Réviser ».
- « Maîtrise en 3D » : une région ou un chapitre coloré selon le niveau de chaque structure. La progression reste sur l'appareil ; elle s'exporte, s'importe et s'efface.
- Cas cliniques : 72 courtes histoires de patients. On touche la structure lésée ou on choisit le déficit, puis la correction s'affiche en 3D. Contenu écrit par IA pour réviser, non relu par un médecin.
- QCM du système nerveux central : 45 questions vrai ou faux, chaque proposition justifiée, rédigées par IA.
- Hors ligne : l'atlas s'installe comme une application. Ce qui a déjà été ouvert reste disponible sans réseau ; Réglages > « Garder l'atlas hors ligne » télécharge tout (environ 33 Mo en Fluide). Sur iPhone, l'ajouter d'abord à l'écran d'accueil.
- Icône sur l'écran d'accueil : Réglages > « Ajouter à l'écran d'accueil ».
- Examen de TP, pour s'entraîner sans limite de temps : épingles numérotées dans chaque région (abords postérieur et antérieur des membres pelvien et thoracique), en plan superficiel ou profond, à nommer puis à corriger.
- Vocabulaire du cours reconnu (« nerf honteux », « malléole tibiale », « EIAS »…). `COUVERTURE.md` liste ce que le cours contient et ce qui manque en 3D.
- Deux qualités : « Fluide » (modèles allégés, par défaut sur téléphone) et « Détaillée ».

## Lancer en local

Ouvrir `index.html` directement ne marche pas, le navigateur bloque le chargement des modèles depuis un fichier local. Il faut un petit serveur :

```
python3 -m http.server 8765
```

puis ouvrir http://localhost:8765/. Sous Windows, `Lancer (Windows).bat` fait la même chose sans Python.

## Contenu du dépôt

- `index.html`, `ui.js` : la page et le comportement de l'interface.
- `src/` : l'application. `main.js` la démarre ; `coeur/` (état partagé), `rendu/` (image, caméra, gestes), `geometrie/` (chargement et corrections), `explorer/` (sélection, fiches, recherche), `modes/` (Mouvement, cerveau, bassin féminin), `etude/` (quiz, révision, examens, cas cliniques).
- `moteur.js`, `moteur.wasm` : calculs de géométrie en C compilé (WebAssembly), source dans `outils/moteur.c`.
- `data/calculs/` : corrections anatomiques calculées d'avance (`outils/precalcul.mjs`), que l'atlas applique en chargeant chaque couche.
- `calculs.js`, `ouvriers.js` : assemblage et corrections de la géométrie, répartis sur les cœurs disponibles (Web Workers).
- `leitner.js`, `suivi.js`, `sw.js`, `horsligne.js`, `manifest.webmanifest`, `icones/` : révision espacée, statistiques, installation et usage hors ligne.
- `vendor/three.bundle.js` : three.js et ses modules, tels quels.
- `models/`, `lite/` : modèles 3D complets et allégés (glb compressé Draco, encodé en base64 dans du JSON).
- `data/` : index des structures, fiches, descriptions et mouvements.
- `draco/` : décodeur Draco.
- `outils/` : outils de développement. `rapports-liste.js` liste les rapports anatomiques (entre quels muscles passe chaque nerf, chaque vaisseau), `rapports.js` les mesure sur le modèle, `trajets.js` replace les trajets et produit `data/trajets.json`. Voir `COUVERTURE.md`.

## Licence et attribution

**Projet personnel et gratuit.** Il n'est ni produit, ni validé, ni soutenu par l'UCLouvain ou ses enseignants. Les codes de cours servent seulement à se repérer.

**Modèles 3D.** « BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International » ([CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) ; version d'origine : [CC BY-SA 2.1 Japon](https://creativecommons.org/licenses/by-sa/2.1/jp/)), modifiés par [Z-Anatomy](https://www.z-anatomy.com/) ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)), avec ses noms français (traduction : Gauthier Kervyn), dans l'export web de [z-anatomy-atlas](https://github.com/jaydenpcastro-ship-it/z-anatomy-atlas). Modèles de référence cités par Z-Anatomy : « Brainder » et « White matter », Anderson Winkler (CC BY-SA 3.0) ; « Cranial Nerves and Foramina », University of Dundee, CAHID (CC BY 4.0) ; « Anatomy of the Inner Ear », University of Dundee School of Medicine (CC BY-NC-SA 4.0) ; « Kidney », Lissie Cowley (CC BY-NC 4.0) ; « Kidney », cgmac (CC BY). Modifications ici : maillages allégés, trajets et muscles corrigés, 59 structures ajoutées.

**Bassin féminin.** Human Reference Atlas 3D Reference Object Library (HuBMAP Consortium, [humanatlas.io](https://humanatlas.io/)), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) : bassin v1.3, utérus v1.2, trompes v1.2, ovaires v1.3, vessie v1.2, uretères v1.2, vaisseaux v1.3, d'après le Visible Human Project (National Library of Medicine, corps d'une femme de 59 ans), et gros intestin v1.3 ; formes allégées, recalées et complétées. Muscles, ligaments, vaisseaux et nerfs manquants : ceux du modèle 3D ci-dessus, amenés sur ces os. Vulve, vagin et ligaments de l'utérus : dessinés pour l'atlas, schématiques.

**Cerveau** (formes recalées et lissées). © 2019 Allen Institute for Brain Science, Allen Human Reference Atlas – 3D, 2020 (Ding et coll., RRID:SCR_017764, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)) ; Neudorfer et coll., 2020 (doi 10.5281/zenodo.3942115, CC BY 4.0) ; CIT168, Pauli et coll., 2018 (doi 10.1038/sdata.2018.63, CC BY 4.0) ; HCP1065, Yeh, 2022 (doi 10.1038/s41467-022-32595-4, CC BY-SA 4.0) ; Edlow et coll., 2019 (OpenNeuro ds002179, CC0). Pour HCP1065, Neudorfer et CIT168 : Data were provided in part by the Human Connectome Project, WU-Minn Consortium (Principal Investigators: David Van Essen and Kamil Ugurbil; 1U54MH091657) funded by the 16 NIH Institutes and Centers that support the NIH Blueprint for Neuroscience Research; and by the McDonnell Center for Systems Neuroscience at Washington University.

**Textes.** Descriptions : Wikipédia en anglais, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Fiches en français : rédigées par IA, d'après ces articles (adaptation) et le cours, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/) ; à vérifier en cas de doute. Origines, terminaisons, innervations et relations : z-anatomy-atlas, traduites et corrigées.

**Logiciels.** three.js, © 2010-2024 three.js authors, et three-mesh-bvh, © 2018 Garrett Johnson (MIT) ; Draco, Google (Apache 2.0) ; IBM Plex Sans, © 2017 IBM Corp. (OFL 1.1). Textes complets dans le dossier [LICENCES](https://github.com/BicolourDart968/Atlas-anatomie-3d/tree/main/LICENCES).

**Ce que la licence couvre.** CC BY-SA 4.0 vaut pour les modèles 3D, les descriptions et les fiches en français. Elle ne couvre pas l'oreille interne et les reins (licence en cours de vérification), les textes venus de z-anatomy-atlas, ni les questions, QCM et cas cliniques.

**Vos données.** Votre progression reste sur votre appareil ; vous pouvez l'effacer dans « Ma progression ». Le site est hébergé par GitHub, qui reçoit l'adresse IP des visiteurs.

Le code n'a pas encore de licence. Toute redistribution des modèles doit garder cette attribution et la même licence, voir `data/license.txt`.

Outil de révision, pas un avis médical.
