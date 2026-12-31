# Atlas d'anatomie 3D

Atlas d'anatomie humaine en 3D, dans le navigateur, pour réviser : plus de 4 300 structures et 1 205 repères osseux nommés en français, latin et anglais.

**Ouvrir l'atlas : https://bicolourdart968.github.io/Atlas-anatomie-3d/**

## Ce qu'il fait

- Couches à activer séparément : squelette, articulations, muscles, insertions, artères, veines, cœur, nerfs, viscères, lymphatique, fascias, régions.
- Toucher une structure donne son nom, sa place dans la hiérarchie, ses repères, puis permet de la masquer, l'isoler ou estomper le reste.
- Groupes : chaque niveau de la hiérarchie (« Compartiment antérieur du bras »…) s'ouvre en fiche de groupe, avec la liste des structures incluses, et peut être isolé, estompé ou cadré d'un coup.
- Recherche par nom dans les trois langues ; les groupes sont proposés en premier (« œil » se tape aussi « oeil »).
- Mode Mouvement : 53 mouvements (tête et cou, rachis, épaule, coude, main, hanche, genou, pied) joués sur le modèle, avec les muscles moteurs, synergistes et antagonistes, qui raccourcissent ou s'allongent ; et un quiz « Mouvements ».
- Neuroanatomie : le bouton « Cerveau » isole l'encéphale. « Lobes » retire un hémisphère entier, un lobe ou tout le cortex d'un coup. « Étudier » ouvre 12 thèmes du cours et 8 coupes frontales et horizontale (ou un plan mobile), dont trois (genou du corps calleux, foramens de Monro, postérieure) qui disent quelles structures médianes et latérales sont visibles ou non et par où elles passent, et montre les rapports de chaque structure, dans la fiche et en 3D.
- Vue éclatée : quand une partie est isolée, le curseur « Écarter » écarte les structures pour voir les profondes.
- Mode dissection, quiz « Localiser », « Nommer » et « Fiches musculaires » (origine, terminaison, action, innervation).
- « Réviser » est rangé par cours de l'UCLouvain : WMDS1103 (bac 1, par système) et WMDS1258 (bac 2 : neuroanatomie, dissections, coupes et cas cliniques). Dans chaque matière, on choisit une région, un chapitre ou tout mélangé, et toutes les structures ou seulement celles qui ne sont pas maîtrisées ; un rapport liste les maîtrisées et les non maîtrisées. « Quiz libre » interroge sur les couches affichées.
- « Ma progression » : jours d'affilée, réponses et réussite des 7 derniers jours, maîtrise et travail par matière, notes des derniers examens.
- Fiches en français pour la plupart des structures (plus de 8 sur 10) : situation, rapports, fonction, vascularisation et innervation, clinique.
- Reliefs osseux : la fiche d'un os liste ses reliefs ; toucher un nom le montre sur l'os.
- Révision espacée : chaque réponse aux quiz « Localiser », « Nommer » et « Fiches » programme la prochaine révision (1, 3, 7, 16, puis 35 jours) ; « À revoir aujourd'hui » interroge ce qui est dû.
- Chrono facultatif pour « Nommer » (20, 10 ou 5 secondes par question), réglé dans le menu « Réviser ».
- « Maîtrise en 3D » : une région ou un chapitre coloré selon le niveau de chaque structure. La progression reste sur l'appareil ; elle s'exporte, s'importe et s'efface.
- Cas cliniques : 72 courtes histoires de patients. On touche la structure lésée ou on choisit le déficit, puis la correction s'affiche en 3D. Contenu écrit par IA pour réviser, non relu par un médecin.
- QCM du système nerveux central : 61 questions vrai ou faux, chaque proposition justifiée ; reformulées d'après des annales de Nice (année et numéro cités) ou rédigées par IA d'après le cours.
- Hors ligne : l'atlas s'installe comme une application. Ce qui a déjà été ouvert reste disponible sans réseau ; Réglages > « Garder l'atlas hors ligne » télécharge tout (environ 33 Mo en Fluide). Sur iPhone, l'ajouter d'abord à l'écran d'accueil.
- Icône sur l'écran d'accueil : Réglages > « Ajouter à l'écran d'accueil ».
- Examen de TP, deux versions. « Examen » : 10 stations de 2 minutes, sans retour en arrière ; nom de la structure (0,5 point, corrigé automatiquement) et question d'action, de trajet ou d'innervation (0,5 point, à juger face à la réponse attendue). Ses 176 questions viennent des dissections de 2025-2026 ; les réponses sont rédigées par IA. « Entraînement », sans limite de temps : épingles numérotées dans les régions des TP (abords postérieur et antérieur des membres pelvien et thoracique), placées sur les structures du dossier de TP, en plan superficiel ou profond.
- Vocabulaire du cours reconnu (« nerf honteux », « malléole tibiale », « EIAS »…). `COUVERTURE.md` liste ce que le cours contient et ce qui manque en 3D.
- Deux qualités : « Fluide » (modèles allégés, par défaut sur téléphone) et « Détaillée ».

## Lancer en local

Ouvrir `index.html` directement ne marche pas, le navigateur bloque le chargement des modèles depuis un fichier local. Il faut un petit serveur :

```
python3 -m http.server 8765
```

puis ouvrir http://localhost:8765/. Sous Windows, `Lancer (Windows).bat` fait la même chose sans Python.

## Contenu du dépôt

- `index.html`, `app.js`, `ui.js` : l'application (comportement de l'interface dans `ui.js`).
- `moteur.js`, `moteur.wasm` : calculs de géométrie en C compilé (WebAssembly), source dans `outils/moteur.c`.
- `data/calculs/` : corrections anatomiques calculées d'avance (`outils/precalcul.mjs`), que l'atlas applique en chargeant chaque couche.
- `calculs.js`, `ouvriers.js` : assemblage et corrections de la géométrie, répartis sur les cœurs disponibles (Web Workers).
- `leitner.js`, `suivi.js`, `sw.js`, `horsligne.js`, `manifest.webmanifest`, `icones/` : révision espacée, statistiques, installation et usage hors ligne.
- `vendor/three.bundle.js` : three.js et ses modules, tels quels.
- `models/`, `lite/` : modèles 3D complets et allégés (glb compressé Draco, encodé en base64 dans du JSON).
- `data/` : index des structures, fiches, descriptions et mouvements.
- `draco/` : décodeur Draco.
- `outils/` : outils de développement. `rapports-liste.js` liste les rapports anatomiques du dossier de TP (entre quels muscles passe chaque nerf, chaque vaisseau), `rapports.js` les mesure sur le modèle, `trajets.js` replace les trajets et produit `data/trajets.json`. Voir `COUVERTURE.md`.

## Licence et attribution

Les modèles 3D viennent de « BodyParts3D, © The Database Center for Life Science », sous licence CC BY-SA 2.1 Japon, modifiés par Z-Anatomy (CC BY-SA 4.0). Les ventricules et les noyaux profonds du cerveau sont tirés de l'atlas Allen Human Reference Atlas – 3D, 2020 (Ding et coll., Allen Institute for Brain Science) et de l'atlas de l'hypothalamus de Neudorfer et coll., 2020 (doi 10.5281/zenodo.3942115), CC BY 4.0, recalés sur ce cerveau et lissés. Le noyau rouge et la substance noire viennent de l'atlas CIT168 (Pauli et coll., 2018), CC BY 4.0 ; le trajet des faisceaux de la substance blanche, de l'atlas HCP1065 (Yeh, 2022), CC BY-SA 4.0 ; l'arbre de vie du cervelet et le noyau denté, de l'IRM à 7 T d'Edlow et coll., 2019 (OpenNeuro ds002179), CC0. Les autres viennent, dans l'export web du projet [z-anatomy-atlas](https://github.com/jaydenpcastro-ship-it/z-anatomy-atlas). Les descriptions viennent de Wikipédia en anglais (CC BY-SA). Les fiches en français sont rédigées par IA d'après ces articles (adaptation, CC BY-SA) et le cours ; à vérifier en cas de doute. 59 structures absentes de ces modèles (nerfs, vaisseaux, muscles, ligaments) ont été ajoutées par ce projet, sous la même licence CC BY-SA 4.0. Toute redistribution doit garder cette attribution et la même licence, voir `data/license.txt`.

Outil de révision, pas un avis médical.
