# Atlas d'anatomie 3D — notes pour les agents

Atlas d'anatomie 3D en français, servi tel quel par GitHub Pages (rien à construire pour le publier), utilisé surtout sur téléphone pour réviser.

## Architecture

| Chemin | Rôle |
|---|---|
| `index.html` | Tout le HTML et le CSS. Le script en tête choisit la qualité (`window.atlasQuality`) et demande d'un coup les fichiers de la première image : y ajouter tout nouveau fichier lu au démarrage. Les panneaux (`#sheet`, `#quiz`, `#exam`, `#quizMenu`, `#motion`, `#progress`, `#mastery`…) existent dès le départ, `app.js` les remplit et bascule `hidden`. |
| `app.js` | Le code de l'atlas, un seul module formaté (Prettier, largeur 140), découpé en blocs `// ---- Section`. Importe three.js depuis `vendor/`. |
| `ui.js` | Coquille d'interface : trois destinations, Explorer / Réviser / Mouvement (`body[data-mode]` vaut aussi `quiz` et `exam` : navigation et couches effacées, seule sortie `#modeQuit`), menu « Réviser » (`#quizMenu`, réglages de l'examen en seconde page), poignée de la fiche, menus, vues, raccourcis, regroupement des couches. Ne remplace jamais les handlers d'`app.js` : lit le DOM et clique sur ses boutons. |
| `ajouts.js` | Structures ajoutées : `mergeIndex` (les ajoute à l'index), `buildMesh` (points de passage → maillage). Module partagé par le site et les outils. |
| `leitner.js` | Répétition espacée, fonctions pures sans DOM ni stockage : carte `[boîte, jour dû]`, `answerCard`, `dueNames`, `requeue`, `parse`, `serialize`, `merge`. |
| `reponses.js` | Correction des réponses écrites des examens, fonctions pures : `grader(names).grade(réponse, noms, {kind, near, own, place})`. |
| `moteur.js`, `moteur.wasm` | Boucles de géométrie en C compilé (WebAssembly) : mise en place des sommets, normales, fibres, poids des tendons, passes de `p1Push`, `p4Move`, structures visibles (`seen`). `moteur.js` ne fait que passer les tableaux ; source : `outils/moteur.c`. `main` attend `moteur.start()`. |
| `calculs.js` | Géométrie sans page ni three.js : assemblage d'un chunk (`assemble`), fibres (`PS`), corrections anatomiques (`p1Fix`, `p2Fix`), fascias et nerfs générés (`p2Gen`, `p3Gen`), tendons ; et le dessin des textures de fibres (`fibres`, demandé par `fibDraw`). Le même fichier tourne dans les workers et, s'ils ne démarrent pas, dans la page. Une tâche (`jobs`) ne voit que les tableaux qu'on lui donne. |
| `data/calculs/<qualité>/<couche>.bin` | Corrections, poids des tendons et fascias générés, calculés d'avance par `outils/precalcul.mjs` et décodés en C (`patch` de `moteur.c`) pendant l'assemblage. Fichiers produits, jamais modifiés à la main. S'il en manque un, l'atlas fait les calculs lui-même. |
| `ouvriers.js` | Le groupe de workers : un par cœur moins un, créés à la demande, arrêtés après 15 s sans travail. `run(tâche, données, {transfer, shared, rank, on})`. `?fils=N` dans l'URL fixe leur nombre (0 : tout dans la page). |
| `entre.js` | Images intermédiaires pendant le mouvement (`atlas.fx.entre`, inactif par défaut, tactile seulement ; `true` ou 2 à 4 tranches), lu seulement quand on l'active : géométrie dessinée sur plusieurs images, dernière image complète reprojetée d'après sa profondeur à chaque image affichée. Appelé par une ligne d'`aoDraw` ; ses passes d'ombre et de lissage sont `aoShade` (`app.js`) : un changement de la fin d'`aoDraw` doit y être reporté. `atlas.fx.entreS` : état. |
| `topo.js` | Mode « Coupes à dessiner » (anatomie topologique), lu seulement à son ouverture par `startTopo` d'`app.js` : dessine à la craie, sur un canvas 2D, les coupes de `data/topo.json`, et tient les quatre exercices (observer, nommer, compléter, dessiner). Ne connaît ni three.js ni `app.js` : reçoit une petite `api`. |
| `sw.js` | Service worker. Un cache par version mise en ligne pour le code et les données (liste `CORE`, à compléter pour tout nouveau module .js, .wasm ou fichier lu au démarrage) ; modèles en cache sous leur empreinte ; jamais de mélange de versions. |
| `horsligne.js` | Enregistre `sw.js` (https ou localhost), bouton « Garder l'atlas hors ligne », bandeau de nouvelle version (cherchée à l'ouverture et à chaque retour sur la fenêtre, `look`), bouton « Ajouter à l'écran d'accueil » (`install`). `app.js` ne le connaît pas. |
| `manifest.webmanifest`, `icones/` | Installation comme application ; icônes dessinées par `outils/icones.py`. |
| `vendor/three.bundle.js` | three.js r170 + OrbitControls, GLTFLoader, DRACOLoader, three-mesh-bvh, minifiés tels que sortis d'esbuild. Ne pas modifier ni remplacer ; `app.js` importe ses classes sous des alias lisibles (`C as Vector3`…). |
| `polices/`, `LICENCES/` | IBM Plex Sans servie par l'atlas (aucun service extérieur) ; licences des logiciels et de la police. |
| `draco/` | Décodeur Draco (JS), pour la qualité Détaillée et `outils/modeles.mjs`. |
| `models/`, `lite/` | Modèles glTF+Draco encodés en base64 dans du JSON, un fichier par couche ou morceau. `models/` = qualité Détaillée, `lite/` = Fluide. **Ne jamais les modifier.** |
| `data/modeles/<nom>.bin` | Ce que lit la qualité Fluide à la place de `lite/` (et de `models/` pour les couches sans version légère) : la même géométrie au bit près, dans un format décodé en C dans les workers (`mesh` de `moteur.c`, `readModel` de `calculs.js`). Fichiers produits par `node outils/modeles.mjs`. `?draco` dans l'URL relit les glTF, pour comparer (`DRACO=1 node outils/geometrie.mjs`). |
| `data/` | `index.json` (structures, noms, groupes, repères), `facts.json`, `attach.json`, `cours.json`, `desc/<couche>.json`, `fiches/<desc>.json`, `reliefs*.json`, `trajets.json` puis `hors-os.json` (déplacements des nerfs et vaisseaux) puis `nerfs.json` (nerfs seuls, écrit par `outils/nerfs/corriger.py`), puis `vaisseaux-<qualité>.json` (artères et veines : un déplacement par sommet, écrit par `outils/vaisseaux/refaire.py --assembler` ; lu seulement si `data/calculs` manque), `muscles.json` (déformation des muscles, voir `outils/muscles`), `mouvements.json`, `topo.json` (coupes à dessiner, écrit par `node outils/topo.mjs`, jamais à la main), `cas.json` (écrit par `node outils/cas.mjs <dossier>`, format en tête de l'outil), `ajouts.json` (structures ajoutées, fichier produit), `versions.json` (écrit par `node outils/versions.mjs`, jamais à la main). |
| `outils/` | Outils hors navigateur : `smoke.mjs` (test de non-régression), générateurs Python/Node (reliefs, méninges, attaches, trajets, hors-os), structures ajoutées (`ajouts/`, `ajouts*.mjs`), mouvements par région (`mouvements/`, `mouvements.mjs`), chapitres de quiz (`themes.cjs`). `outils/package.json` ne sert qu'aux outils. |

## Glossaire des données (dans `app.js`)

- **Structure** (`structures[i]`) : `{i, id, n, side, sys, grp, meshes, chunk, v0, v1, i0, i1, box, hidden}`. `id` = nom anglais + `.l`/`.r` ; `n` = indice dans `names` ; `side` 0 médian, 1 gauche, 2 droite ; `sys` = indice de couche ; `grp` = groupe parent. `structById`, `structsByEnglishName` pour les retrouver.
- **Nom** : `names[n] = [anglais, français, latin, …alias]` ; `displayName(n)` donne le français (ou l'anglais), `structureLabel(st)` ajoute le côté.
- **Couche** (`layers[k]`) : un système de `index.json` (`skeletal`, `joints`, `insertions`, `muscular`, `fascia`, `arteries`, `veins`, `heart`, `lymphoid`, `nervous`, `visceral`, `regions`, `reference`) avec `on`, `state` (`off`/`loading`/`on`), `structs`, `meshes`, `group` (Group three.js), `xray`, `input`, `fr`.
- **Chunk** (`chunks[k]`) : la géométrie est fusionnée par couche et par zone du corps (`bodyZone`). Une structure n'est pas un mesh : c'est la plage de sommets `[v0, v1)` et d'indices `[i0, i1)` dans `chunk.pos` (Float32 monde) et `chunk.all` (indices). Masquer = reconstruire l'index du chunk (`rebuildChunkIndex`, déclenché par `markChunkDirty` / `markAllChunksDirty`, fait dans `updateChunks` à l'image suivante). `st.meshes[0]` a son propre index sur `chunk.pos` : il ne sert qu'au raycast (BVH). La surbrillance est dessinée par son jumeau (`glowOf`), qui prend les attributs du chunk (`glowSync`, après tout changement d'attribut d'un mode).
- **Vue de loin** (`farViews`, `showView`, `farMake`, `farCopy` ; tâche `far` de `calculs.js`) : chaque chunk a une seconde liste de triangles, plus courte, avec une copie de ses seuls sommets utiles (`views[1]` : `geo`, `verts` = leurs numéros dans le chunk ; plages par structure dans `views[1].ranges`). Faite par un worker après l'ouverture des couches, seulement au tactile. `farCopy` recopie tout attribut du chunk qui a changé (`needsUpdate`) : rien à faire pour un nouvel attribut. Au tactile, elle est dessinée pendant le mouvement pour les zones assez loin (`chunk.mesh.geometry` change) ; l'image fixe garde tous les triangles. `atlas.fx.far = true/false/null` la force.
- **Ne dessiner que ce qui se voit** (`visibles.js`, chargé seulement par `atlas.fx.vus = true` ; actif en Détaillée, inactif en Fluide, tactile) : en mouvement, de près, un worker dessine une petite image de profondeur avec la vue de loin (`seen` de `moteur.c`) et la page ne dessine que les structures qui peuvent se voir. Toute réponse est jetée à chaque `updateChunks` (`vus.renew`) ; sans réponse valable, ou dans un mode qui déplace ou coupe (`idle`), tout est dessiné. Un nouveau mode de ce genre s'ajoute à `idle`. `atlas.fx.vusEtat` : chiffres. `atlas.fx.vusLoin` (Détaillée) : aussi quand tout le corps est en vue de loin.
- **Sommets de la carte graphique** : `chunk.pos` (Float32, mètres) sert à tous les calculs et n'est jamais envoyé à la carte ; elle lit deux attributs compacts, `place` (Uint16 x 4) et `vx` (Uint32 x 2 ou 3), 16 octets par sommet, 20 pour os et muscles. Écrits par `packVertices` (`calculs.js`, format en tête), ouverts dans les shaders par `withPlace` (`app.js`) : tout matériau qui dessine un chunk doit y passer, en dernier. L'octet haut du second entier de `vx` donne le brillant des structures du matériau `plain` (`glossOf` : 254 nerfs, 127 artères et veines, 0 le reste), écrit par `chunkFinish`. Une valeur changée après l'assemblage passe par `chunkWrite(chunk, v0, v1, {pos, normal, color, fib, apw…})` (`p1Done` le fait pour `pos`). Couleur d'une structure : `tintOf(st)` ; tous les nerfs périphériques et crâniens, racines et ganglions compris (`isNerve`), ont la même (`NERVE_TINT`, choix de Maxime, décembre 2026). `chunk.full` garde `normal`, `color`, `fib`, `apw`, `bo`, `ba` seulement si la couche reste à corriger dans la page, ou avec `?tableaux` / `?calcul` (outils). `geometrie.mjs` vérifie que `place` et `vx` suivent.
- **Image en mouvement** : l'uniform `FXU.m` (`fxM`, `mo`) y vaut 1 ; les shaders sautent ce qui ne se voit pas (second plan des fibres, échelle fine, ombres à 8 échantillons) et les textures de fibres passent à une anisotropie de 2 (`fibSharp`). En Fluide au tactile, les fibres les plus fines des muscles n'y sont pas (`atlas.fx.fine`). L'image fixe ne doit rien y perdre. **En Détaillée, l'image en mouvement doit ressembler à l'image fixe** (choix de Maxime, décembre 2026) : fibres fines lues en entier (`fine`, sans `lect`), résolution de 100 % jamais sous 85 %, vue de loin à cubes de 2 mm (`FAR_FINE` ; 1 mm pour os et muscles de la tête, `FAR_FACE`), dessinée au-delà de 0,9 m, puis à cubes de 3 mm au-delà de 1,4 m pour os, articulations et muscles (`views[2]`, `FAR_AGAIN` ; `chunk.far` vaut 0, 1 ou 2), `vus` actif pour payer le tout. Un gain qui se voit en mouvement n'y est pas acceptable. `atlas.fx.lisse` (inactif par défaut) : bords multi-échantillonnés comme à l'arrêt. Le flou des ombres en mouvement lit aux coins des texels (`c0`) : à côté, une petite grille grésille sur les tendons.
- **Gestes au doigt** (section `// ---- Fingers`, tactile seulement) : `atlas.fx.colle` (pas d'amortissement sous le doigt ; élan au lâcher, `atlas.fx.elan` ms), `net` (images allégées dès la première, aucune image fixe sous un doigt, une seule à l'arrêt), `vol` (l'horloge d'un vol attend une image en retard), `appr` (résolution apprise d'un geste à l'autre, par scène). Tous actifs, changeables sans recharger. Test : `node outils/gestes.mjs` (vrais touchers, carte graphique ; `--sans` montre l'ancien comportement).
- **Ce qu'une image en mouvement laisse** (tactile, `motionSides`, jamais avec un plan de coupe ni en modes Mouvement et éclaté) : `atlas.fx.envers`, pas de faces arrière au matériau `plain`, sauf aux structures de `data/envers.json` (surfaces ouvertes) ; `atlas.fx.voile`, fascias et couches transparentes en une passe ; `atlas.fx.lect`, fibres lues à un seul niveau (`fibRead`). Les réglages sont rendus après chaque image : l'image fixe et le toucher ne les voient jamais.
- **Demi-précision en mouvement** (`atlas.fx.demi`, tactile, section `// ---- Half precision`) : os, muscles et vaisseaux y sont coloriés en 16 bits par des jumeaux de leurs matériaux (`halves`, `withHalf`), presque deux fois plus vite sur un Mali. Dans ces shaders, tout ce qui touche aux positions, aux coordonnées de texture et à leurs dérivées doit dire `highp`. Un ordinateur ignore `mediump` : tout changement de ces shaders se regarde sur un téléphone.
- **Image fixe par tranches** (`atlas.fx.coupe`, inactif par défaut, tactile) : `coupeStart` (appelé par `frame`), `coupeRun`, `coupeSlice` ; abandonnée au premier doigt, mêmes pixels qu'en une fois. Elle se termine toujours : finie, abandonnée (avec une nouvelle image demandée), ou remplacée par l'image ordinaire après 2 s (`coupeWhole`). Une capture attend `atlas.fx.pret` ; durées : `await atlas.fx.still()`, `atlas.fx.coupeT`.
- **Contenu et attributs des modes** : normale, couleur, `fib` + `apw` (muscles : fibres, poids tendineux), `bo` (os : creux, rugosité, cartilage) et `ba` sont dans `place` et `vx` ; à part, seulement dans leur mode : `mvw` (mode Mouvement : poids et case de couleur ; cases ≥ 32 = rotation secondaire `mvR2`, la rotule ; uniforms `mvR`/`mvR2`/`mvC`, `#define MOTION` seulement dans le mode), `xpo` (vue éclatée : décalage, uniform `xpK`, `#define EXPLODE`), `lvl` (vue « Ma maîtrise » : niveau par sommet, Uint8, supprimé en sortant ; matériau `masteryMat`, clé `maitrise1`). Les matériaux sont patchés par `onBeforeCompile` ; changer un shader = changer sa `customProgramCacheKey`.
- **Groupes** : `atlasIndex.groups[g] = [indiceDuNom, parent]` (534 dans le fichier, plus ceux des ajouts ; `-1` = racine). `groupMembers(g)` = toutes les structures dessous, toutes couches.
- **Repères** (`landmarks`) : `{n, t, p:[x,y,z]}`, `t` = indice de la structure porteuse. Ce sont des positions d'étiquette, parfois à quelques cm de l'os.
- **Coordonnées** : mètres, x > 0 = gauche du sujet, y = haut, z > 0 = avant. Le côté droit est souvent le miroir x → −x des données gauches.
- **`data/attach.json`** : `{id: [ox,oy,oz,or, ix,iy,iz,ir]}` centre et rayon de l'origine et de la terminaison (328 muscles, valeurs `null` possibles).
- **`data/facts.json`** : `{muscles: {nomAnglais: {o, i, a, n}}, rel: {…}}` (origine, terminaison, actions, innervation ; en français). Les listes de liens (noms de structures, `nerves`, `arteries`, `branches`, `articulates`) restent en anglais : ce sont des clés.
- **`data/fiches/<desc>.json`** : `{nomAnglais: {s, r, f, v, c}}`, fiche en français (situation, rapports, fonction, vascularisation et innervation, clinique), un fichier par fichier de `data/desc`, `s` au minimum. Rédigées par IA, assemblées par `node outils/fiches.mjs <dossier des lots>`, qui reconstruit tout le dossier : ne pas le relancer avec des lots incomplets. Chargées à l'ouverture d'une fiche (`showFiche`).
- **`data/mouvements.json`** : 53 mouvements, dont 10 d'origine écrits à la main dans ce fichier et 43 venus de `outils/mouvements/<région>.json` (lignes qui commencent par `{"src":`, **à ne pas modifier ici** : corriger le fichier de la région puis lancer `node outils/mouvements.mjs --assembler`). Un mouvement : `{id, zone, fr, articulation, amplitude, phases, region (groupes affichés), moteurs, synergistes, antagonistes}`, avec soit `os` + `axe` (un seul bloc, plus `secondaire` pour la rotule), soit `segments[]` (chaîne d'os, chacun avec son axe). Facultatifs : `aussi` (muscles qui aident, ni colorés ni mesurés : cités « aide » dans la fiche, jamais comptés faux), `discute` (rôle faible ou contredit : ni cité, ni compté, ni proposé comme fausse réponse), `bilateral`, `tendus`, `fixes`, `droits`, `origines`, `terminaisons`, `vue`, `cadre`, `unite` ; dans un segment `chair`, `direct`, `torsion`, `glisse`, `facteur`, `parent`, `debut`. Format complet, méthode et pièges : `outils/mouvements/LISEZMOI.md`. Limites : `COUVERTURE.md`.
- **Mouvement bilatéral** : un moteur ou synergiste montré d'un seul côté, dont l'autre côté est dans `aussi`, s'affiche « des deux côtés ».
- **`data/muscles.json`** : `{id: {h, n}}`, déformation des muscles, appliquée par `p8All` (`muscleMove` de `calculs.js`) après les autres corrections ; une clé sans `.l`/`.r` vaut des deux côtés. Écrit par `outils/muscles/corriger.py`, jamais à la main. `?avant-muscles` charge sans lui. L'atlas publié ne le lit pas : il lit `data/calculs`, à refaire par `node outils/precalcul.mjs`.
- **Identifiants trompeurs, noms justes** : la pièce `Rotatores` est le multifide, les pièces `Multifidus …` sont les rotateurs, `Spinalis capitis muscle` est le semi-épineux de la tête, `Superior fibular retinaculum` est le rétinaculum inférieur des extenseurs, les chefs du pouce sont croisés. Seul `names[n]` fait foi.
- **Trapèze** : les identifiants `Ascending part of trapezius muscle` et `Descending part of trapezius muscle` sont croisés dans le modèle ; le nom affiché (`names[n]`) et facts.json, lu par ce nom, sont justes.
- **`data/ajouts.json`** : `{groupes, ajouts[]}`, 59 structures absentes des modèles (nerfs, vaisseaux, muscles, ligaments), en millimètres. `addedMerge` les ajoute à la fin de l'index au démarrage, `addedBuild` fait leur géométrie quand leur couche se charge ; ensuite ce sont des structures comme les autres. Un ajout déclare aussi le groupe « Lymphatic trunks and ducts ». Ne jamais supposer que `data/index.json` contient toutes les structures : un outil qui lit l'index appelle `mergeIndex` (voir `themes.cjs`).

## Fonctions clés (cherchez le nom, les sections `// ----` donnent le plan)

- Chargement : `main`, `loadLayer`, `setLayer(layer, on)`, `loadModelFile`, `ingestModel` (assemblage dans les workers), `buildChunk` (dans la page), `chunkSpec`, `chunksMake` (un paquet est fait par morceaux de 10 000 sommets, les deux côtés du corps ensemble), `chunkPlace`, `chunkFinish`.
- Ouverture d'une couche par un toucher (`setLayer(couche, true, true)`) : `layerReveal` montre chaque région (`bodyZone`) dès qu'elle est entière ; `layer.state` reste `loading` jusqu'à la fin. Les modes passent par `setLayer(couche, true)` et ne montrent la couche qu'entière. Une couche qui partage ses fichiers (artères, veines, cœur) est finie dès que ses propres structures le sont ; les autres suivent.
- Corrections prêtes : `readyLoad` (lit `data/calculs`, d'où `layer.ready`), `readyBuild` (maillages donnés entiers). `?calcul` dans l'URL les ignore et refait tout ; `?brut`, `?avant-os` et `?ajouts=` aussi.
- Corrections calculées (outil, ou fichier manquant) : `applyPhase1AnatomicalFixes` les met en file (`fixAdd` : structures lues, structures écrites), `fixPump` lance ensemble celles qui ne se gênent pas et garde l'ordre des autres. Une correction nouvelle déclare tout ce qu'elle lit (`refs`, `anchors`, `opt`) et écrit (`id`, `cuts`), sinon le résultat dépend du hasard. Tendons : `tendonRounds`.
- Rendu : `frame` (boucle, rend seulement si `needsRender` ; `requestRender()` le demande), `updateChunks`, `aoDraw` (AO + FXAA), `setResolutionScale`. La géométrie est dessinée une seule fois par image, au doigt comme à la souris ; `?deux-passes` dans l'URL rend l'ancien chemin des écrans tactiles, pour comparer.
- Matériaux : `materials` (`bone`, `muscle`, `plain`, `fascia`), `withFibreShader`, `boneMat`, `highlightMaterial`, `xrayMaterial`.
- Caméra : `flyTo`, `frameStructures(st | [st])`, `frameWholeBody`, `camGo`.
- Sélection : `selectStructure(st, {focus, hit})`, `deselect`, `setHighlight`, `fillSheet`, `pickStructure` (tap), `isShown` / `isGhosted` / `isPickable`.
- Qualité Fluide ou Détaillée : boutons en tête du panneau « Couches » (`#quality`). La changer recharge la page ; `resumeKeep` garde avant, `resumeView` puis `resumeLayers` rendent après (couches, transparence, structures masquées, caméra ; `sessionStorage`, lu une seule fois). Test : `node outils/qualite.mjs`.
- Masquage : `hideStructures([...])` (pousse dans `undoStack`, annulable), `showStructures`, `showAllStructures`, `updateHiddenChip`, `fadeOthers` (Estomper).
- Groupes : `selectGroup(g)` (fiche de groupe via le fil d'Ariane), `groupMembers(g)`, `fillGroupSheet`, `frameGroup` (d'un seul côté : cadre le côté face à la caméra).
- Recherche : `renderSearch` (champ `#q`, entrées `searchEntries` ; groupes d'abord, un groupe répond aussi aux noms de ses ancêtres, œ/æ = oe/ae).
- Quiz : `quizState`, `startQuizFromMenu(mode)`, `startQuiz`, `nextQuestion`, `answerFind`, `revealAnswer`, `nextFicheQuestion`, `quitQuiz`.
- Quiz, affichage : `nextQuestion` tire la question, `askQuestion(i, t)` l'affiche ; `nextFicheQuestion` tire, `askFiche(P, f)` affiche.
- Chrono de « Nommer » (`// ---- Time limit of the Nommer questions`) : `clockStart(over)` appelée par `askQuestion`, s'arrête seul dès que la question change ; réglage `#qClock`, clé localStorage `atlas-chrono`, 0 par défaut. Test : `node outils/chrono-test.mjs`.
- « Retour » (`backSync`, `backClose` d'`ui.js`) ferme ce qui est ouvert : un nouveau panneau ou mode s'ajoute à `isOpen` et `backClose`. Un nouvel écran de question appelle `freshScreen()` (`// ---- Double taps`). `atlasFatal(texte)` (`index.html`) : ce qui arrête l'atlas.
- Révision (`// ---- Spaced repetition`, `// ---- Review of the day`) : `reviewRecord(n, juste)` appelée par chaque réponse, `startReview(ensemble)`, `reviewNext`, `reviewEnd` (appelée par `quitQuiz`), `reviewIndex`, `reviewOfTheme`. Clé localStorage `atlas-revision`, rangée par nom anglais.
- Modes d'étude (révision, maîtrise, cas) : `studyEnter` quitte tout ce qui tourne ; `studySave` / `studyRestore` gardent et rendent couches, masquées, annulation, Estomper, transparence et caméra.
- Réviser par cours (`// ---- Courses`) : `#quizMenu` a quatre pages (`data-tab` : `quiz`, `cours`, `rapport`, `exam`). Matières, chapitres et régions : clés `ues`, `matieres`, `regions` de `data/cours.json`, écrites par `node outils/matieres.mjs` (`--voir` pour relire les régions ; à relancer après `themes.cjs`, un chapitre, un cas, une coupe ou un QCM ajouté). `subjectOpen`, `subjectPart()` (partie choisie dans `#qTheme`), `subjectFill`, `reportOpen(séance)` ; `quizState.only` limite aux non maîtrisées. Test : `node outils/cours-test.mjs`.
- Statistiques (`// ---- Study log`, `suivi.js`, clé `atlas-suivi`) : tout nouvel exercice appelle `studyAnswer(matière, juste)` une fois par question ; `reviewRecord` le fait déjà. `progressFill` remplit « Ma progression ». Test : `node outils/suivi.test.mjs`.
- Maîtrise : `enterMastery({ t, set })`, `leaveMastery` (appelée par `leaveBrain`, donc à l'entrée de tout autre mode), `masteryKeep` (filtre de `isShown`), `progressExport`, `progressImport`, `progressErase`.
- Cas cliniques (`// ---- Clinical cases`) : `startCases`, `caseNext`, `caseSide` (vue de départ où la cible se voit), `caseTap`, `caseNear` (tolérance au doigt pour les cibles fines), `caseAnswer`, `casesEnd` ; filtre `caseKeep` de `isShown` ; `quizState.mode = "cas"`.
- QCM (`// ---- QCM of past exams`) : `startQcm`, `qcmNext`, `qcmCorrect`, `qcmSection`, `qcmEnd` ; `quizState.mode = "qcm"` ; questions dans `data/qcm.json` (cinq propositions vrai ou faux justifiées), à compléter à la main, format en tête de `outils/coupes-qcm.mjs`.
- Coupes à dessiner (`// ---- « Coupes à dessiner »`) : `startTopo`, `leaveTopo` (appelée par `studyEnter`), `topoIn3d`, `topoModel` (le modèle à côté du tableau : classe `topo3d` du `body`, qui rétrécit `#view` ; filtre `caseKeep`), corrigé à côté du dessin (`splitBoard` de `topo.js`, classe `topoSplit`) ; panneau `#topo`, `body[data-mode]` = `quiz`. Meilleurs scores : clé localStorage `atlas-topo` ; les réponses passent par `reviewRecord`.
- Examen : `examState`, `startExam`, `showPin`, `finishExam`, `quitExam` (plans de coupe `renderer.clippingPlanes`). Une réponse écrite est jugée par `reponses.js` (`answerGrade`) : mot par mot, une faute de frappe admise dans un mot, jamais un mot d'anatomie pour un autre, jamais un nom qui convient à une voisine. Tests : `node outils/reponses.test.mjs` (30 s), `node outils/examen-test.mjs`.
- Examen chronométré (`// ---- Timed dissection exam`) : `examState.timed`, `startTimed`, `stationShow`, `stationPlace` (écarte les structures `ote`), `finishTimed`, `timedClear` (appelée par `quitExam`) ; `clockRun` sert aussi au chrono de « Nommer ». Questions et réponses dans `outils/stations/source.mjs` ; après un changement, ou si la géométrie change : `node outils/stations.mjs` (`--voir` pour les images) puis `node outils/versions.mjs`. Test : `node outils/examen-chrono-test.mjs`.
- Mouvement (section `// ---- Motion mode`) : `enterMotion`, `leaveMotion`, `motionSelect`, `motionBuild`, `motionSeek`, `motionIntersect`, `motionSegments`, `motionSkin`, `motionMenuBuild` (menu replié par région), `motionRolesOf`. Quiz Mouvements : `motionQuizStart` (score dans `quizState`).
- Structures ajoutées (`// ---- Added structures`) : `addedMerge`, `addedBuild`, `addedColor`. `?ajouts=cou,tronc` dans l'URL lit les sources de ces régions, `?ajouts=` n'en charge aucune.
- Vue éclatée : `explodeSet(k)` (curseur « Écarter » sous le compteur de masqués ; remis à 0 dès qu'on masque ou réaffiche, pas de sélection au tap tant que k > 0).
- Neuroanatomie : `toggleBrain`, `leaveBrain`, `brainKeep` (filtre de `isShown`). Lobes (mode cerveau, ou dès que le système nerveux est affiché avec le reste : `lobeReady` ; « Ouvrir le crâne » : `skullList`) : `lobeSet(lobes, côtés, en place)`, `lobeList`, `LOBE_OF` (sillons entre deux lobes).
- Étude du SNC (dans le mode cerveau) : `studyOpen(thème)`, `studyShow(ensemble)`, `studyNear(i)` (structure et voisines), `neuroSheet` (rapports dans la fiche) ; textes et thèmes dans `data/neuro.json` (liens `[nom anglais|texte]`), voisines dans `data/neuro-voisins.json` (généré par `outils/snc/voisins.py`). Coupes : `cutOpen(axe, position)`, `cutDraw` (section remplie, refaite par `updateChunks`), `cutPick`, `cutClose`. Coupes frontales commentées (genou, Monro, postérieure) : `studyCut`, `cutSummary` ; lignes visible ou non dans `bilan` de `data/neuro.json`, contrôlées contre le modèle par `node outils/coupes-qcm.mjs`.
- Structures reconstruites (`atlasIndex.snc.structs <= i.i < atlasIndex.snc.end` ; les structures d'`ajouts.json` viennent après) : `data/snc.json`, `data/snc-vaisseaux.json` et la fin de `data/index.json`, écrits par `outils/snc/generer.py` (méthode : `outils/snc/LISEZMOI.md`). `snc.replaced` : formes du modèle redessinées, dont `ingestModel` ignore l'ancien maillage ; `snc.sources` : origine de la forme, affichée dans la fiche ; `snc.veils` (`st.veil`) : dure-mère et arachnoïde du crâne, citernes, dessinées seulement quand elles sont choisies (`isShown`, `setHighlight`), jamais demandées en quiz ; relancer ensuite `voisins.py`, puis `node outils/modeles.mjs` (la qualité Fluide lit `data/modeles/snc*.bin`).
- `window.atlas` expose de quoi tester depuis la console ou Playwright (`S`, `SYS`, `select`, `setSystem`, `startQuiz`, `startExam`, `quiz`, `review`, `cases`, `camera`, `controls`, `motion` {`ready`, `state`, `enter`, `leave`, `select`, `seek` (met en pause)}…).

## Règles

- Texte d'interface en **français** ; commentaires du code en **anglais**, un bloc `// ----` d'en-tête par ajout, noms parlants.
- **Téléphone d'abord** : la qualité Fluide doit rester fluide sur un téléphone moyen. Ne pas charger de couche inutile ; mesurer le temps d'image avant/après (le test le fait).
- **Langage compilé permis là où il y gagne** (décision de Maxime, décembre 2026) : une boucle de calcul lourde peut être écrite en C dans `outils/moteur.c` et livrée compilée dans `moteur.wasm`. Conditions : gain mesuré avec `profil.mjs`, géométrie inchangée (`geometrie.mjs --compare`), `moteur.wasm` commité avec sa source (`smoke.mjs` échoue si l'un ne vient pas de l'autre), pas de SIMD (Safari avant 16.4), pas de copie de secours en JavaScript. L'interface, les quiz et ce qui touche au DOM ou à three.js restent en JavaScript.
- Hors de ce fichier compilé, pas d'étape de build, et pas de dépendance chargée par le site : il est servi tel quel.
- Ne pas toucher à `models/` ni `lite/`. Un prétraitement se fait à l'exécution (avec cache) ou par un outil de `outils/` qui écrit un JSON léger dans `data/`.
- Garder l'attribution des licences (BodyParts3D CC BY 4.0 (d'origine CC BY-SA 2.1 JP), Z-Anatomy CC BY-SA 4.0, Wikipédia CC BY-SA) dans `index.html` et le README.
- `ui.js` ne remplace pas les handlers d'`app.js`.
- Interface neutre : la couleur est réservée aux structures (pastilles des couches, sélection, rôles des muscles). Un bouton actif ou principal est clair sur sombre (`--solid`), jamais orange. Une commande qui ne sert que dans un état donné (annuler, réafficher, écarter, coupe) va dans `#ctx` et disparaît hors de cet état.
- Ne pas ajouter d'appel à `Math.random` dans les quiz existants : leurs questions changeraient avec la graine de `smoke.mjs`.
- Après tout changement dans `models/`, `lite/`, `vendor/` ou `draco/`, ou tout fichier ajouté ou retiré dans `data/` : `node outils/versions.mjs`, puis commiter `data/versions.json` (`smoke.mjs` échoue sinon).
- Après tout changement dans `lite/` ou `models/`, ou du codage (`mesh` de `moteur.c`, `coder` de `outils/modeles.mjs`) : `node outils/modeles.mjs`, puis commiter `data/modeles/` et `data/versions.json` (`smoke.mjs` échoue sinon). Un format différent : changer `FORMAT` dans l'outil.
- Après tout changement de la géométrie (`calculs.js`, `moteur.js`, `outils/moteur.c`, `ajouts.js`, modèles, `data/index.json`, `ajouts.json`, `trajets.json`, `hors-os.json`, `nerfs.json`, `vaisseaux-*.json`, ou une des fonctions et constantes d'`app.js` listées dans `outils/precalcul.mjs`) : `node outils/precalcul.mjs`, puis commiter `data/calculs/` et `data/versions.json` (`smoke.mjs` échoue sinon).
- Une structure ajoutée ou dont la forme change (vaisseau, nerf, viscère, ligament) : refaire `data/envers.json` (deux relevés de `geometrie.mjs`, puis `node outils/envers.mjs`, en tête de l'outil), sinon elle peut montrer un trou pendant le mouvement.
- **Trajet d'une artère ou d'une veine** : sa fiche dans `outils/vaisseaux/regles/` d'abord, puis `refaire.py`, `mesurer.py`, l'image, et `--assembler` (`outils/vaisseaux/LISEZMOI.md`). `deplacements/` n'est pas dans git : recalculer les huit régions avant d'assembler, dans l'ordre du LISEZMOI. Les nerfs d'abord : ils sont des obstacles pour les vaisseaux. Après `--assembler`, relancer `outils/vaisseaux/aligner.py` (arc sous-clavière, axillaire, brachiale) puis `outils/tubes/plexus.py` (faisceaux et « M » du plexus brachial, posés sur cette artère).
- **Trajet d'un nerf** : sa fiche dans `outils/nerfs/regles/` d'abord, puis l'audit et la correction (`outils/nerfs/LISEZMOI.md`). Un nerf de `P3_NERFS` (`calculs.js`) est un tube déjà tracé à sa place : pas de clé pour lui dans `trajets.json`, `hors-os.json` ni `nerfs.json`, elle le froisserait, et `"fige"` dans sa fiche.
- Un nom anglais changé dans `index.json` : relancer `node outils/cas.mjs <dossier>`, qui vérifie chaque nom.
- Un commit par changement, réversible seul.

## Ajouter ou corriger une structure
Lire `outils/ajouts/LISEZMOI.md`. Modifier `outils/ajouts/<région>.json` (`basmembre`, `cou`, `membres`, `phrenique`, `teteco`, `tronc`), puis :
```
node outils/ajouts-mesure.mjs <région>   # mesure contre la géométrie, les deux côtés, les deux qualités
node outils/ajouts-voir.mjs <région> <mot>   # captures à regarder
node outils/ajouts.mjs                   # refait data/ajouts.json
node outils/precalcul.mjs                # refait data/calculs (sinon l'ajout n'a pas ses corrections)
node outils/themes.cjs                   # refait les chapitres Synthèse de data/cours.json
node outils/ajouts-test.mjs              # recherche, fiche, isolement, groupe, quiz, coût
```
Les muscles et les nerfs entrent seuls dans les chapitres, par leur groupe ; les artères, veines, conduits et ligaments s'écrivent dans `AJOUTER` de `themes.cjs`. Si `app.js`, `data/index.json` ou `data/trajets.json` déplacent la géométrie d'origine, relancer `node outils/ajouts-mesure.mjs tout`.

## Ajouter ou corriger une coupe à dessiner
**Les coupes (`data/topo.json`, `outils/topo/coupes/`, `plans.json`) et les questions de l'examen chronométré (`data/stations.json`, `outils/stations/source.mjs`) ne sont pas dans le dépôt, qui est public : ne pas les y remettre sans l'accord de Maxime.** Le code reste ; `matieres.mjs` remet leur entrée dans le menu dès que leur fichier est présent. Aucun document de cours, photo ou annale dans le dépôt (`*.pdf` est ignoré par git).

Les coupes sont des schémas composés à la main, dans la disposition, les couleurs et les sigles du cours : une coupe du modèle 3D n'a ni les fascias, ni les bourses, ni les branches demandées (essayé, abandonné). Une coupe = un fichier de `outils/topo/coupes/`, un élément par ligne (nom, dessin, rapport en une phrase) ; format en tête de `outils/topo.mjs`. Rien ne s'y dessine sans nom ni rapport. Ne pas mettre les photos du tableau dans le dépôt. `outils/topo/plans.json` : plan de coupe et structures montrés par « Voir en 3D ».
```
node outils/topo.mjs                       # refait data/topo.json ; dit un nom inconnu ou un dessin illisible
node outils/topo/voir.mjs <dossier> genou  # image d'une coupe, ou de toutes (2 s)
node outils/matieres.mjs                   # coupe ajoutée : son nombre dans « Réviser »
node outils/topo-test.mjs                  # données et exercices, téléphone et bureau (80 s, carte graphique)
```

## Corriger un muscle
Lire `outils/muscles/LISEZMOI.md` : règles anatomiques par région (`regles/*.json`), audit des deux côtés, correcteur, images. État : `outils/muscles/rapport.md`.

## Lancer et tester

Serveur local : `python -m http.server 8765` à la racine (ou `Lancer (Windows).bat` / `Lancer (Mac).command`), puis http://localhost:8765/ ; `#fluide` ou `#detaille` dans l'URL force la qualité.

Test de non-régression, à relancer après chaque changement (ne pas en réécrire un autre) :

```
cd outils && npm i && npx playwright install --only-shell chromium   # une fois
node outils/smoke.mjs apres                # captures dans outils/captures/apres (ignoré par git)
node outils/smoke.mjs apres --detaille     # ajoute une passe bureau en qualité Détaillée
node outils/smoke.mjs apres --tel          # seulement la passe téléphone, pour itérer ; --bureau : seulement le bureau (les deux en parallèle vont plus vite)
node outils/smoke.mjs --compare avant apres
```

Il sert le dépôt sur un port libre, ouvre l'atlas en 390×844 (téléphone, Fluide) et 1440×900, sélectionne l'humérus, cherche « biceps », « œil » et « compartiment antérieur du bras », ouvre, isole et réaffiche un groupe, lance les quatre quiz (dont Mouvements), un examen (et sa correction), le mode Cerveau, chaque mouvement à 0, 50 et 100 % et une fiche de muscle, mesure le temps d'image en rotation et en mode Mouvement (`temps-image.json`) et échoue s'il y a une erreur console. `Math.random` est rejoué depuis une graine : les quiz sont identiques d'une passe à l'autre ; les épingles d'examen peuvent changer (three.js consomme aussi `Math.random` pendant le chargement). WebGL est logiciel (SwiftShader) : les temps d'image ne valent que pour comparer deux passes sur la même machine. Une passe complète prend environ 10 minutes (plus avec `--detaille`).

`smoke.mjs` ne lance ni les coupes à dessiner, ni les QCM, ni les cas cliniques, ni « À revoir », ni « Ma maîtrise », et bloque le service worker. Pour ceux-là :

```
node outils/coupes-qcm.mjs     # coupes frontales commentées et QCM (20 s, carte graphique)
node outils/topo-test.mjs      # coupes à dessiner (30 s, carte graphique)
node outils/leitner.test.mjs   # règles de la répétition espacée
node outils/reponses.test.mjs  # correction des réponses écrites (30 s)
node outils/retour-test.mjs    # bouton Retour, double appui, révision après l'examen, pannes (40 s, carte graphique)
node outils/hors-ligne.mjs     # après tout changement de sw.js ou horsligne.js (jusqu'à 4 minutes)
```

Moteur compilé, après tout changement de `outils/moteur.c` (Zig 0.17, archive à décompresser depuis https://ziglang.org/download, rien à installer) :

```
ZIG=chemin/zig.exe node outils/moteur.mjs     # refait moteur.wasm ; --check : est-il à jour ?
```

Performance (carte graphique réelle, pas SwiftShader) :

```
node outils/profil.mjs <nom> [--detaille] [--cpu 4]            # temps par phase (environ 1 minute) ; --couches : chaque couche seule
node outils/profil-page.mjs <nom>…                             # flame graph : outils/captures/flamegraph.html
node outils/geometrie.mjs <nom> [--detaille]                   # géométrie finale de chaque structure ; ORDRE=arteries,muscular… change l'ordre, FILS=0 : sans worker
node outils/precalcul.mjs                                      # refait data/calculs, 25 s ; --check : est-il à jour ?
node outils/geometrie.mjs --compare avant apres                # doit dire « identique » après une optimisation. CALCUL=1 aux deux relevés : le calcul lui-même ; sans : les fichiers, arrondis à 10 µm
```

Sur un vrai téléphone (seule preuve de fluidité) :

```
node outils/mesure.mjs                 # sert l'atlas au téléphone sur le même Wi-Fi ; ouvrir l'adresse affichée (…/?mesure#fluide), 2 minutes
# …/?mesure=pres#fluide : vues de près seules, avec et sans les fibres fines (1 minute)
# …/?mesure=gestes#fluide : gestes courts joués sur la page (première image, trous, image fixe), puis 40 s avec le doigt (2 minutes)
# …/?mesure=distance#detaille : rotation et zoom du corps entier à de près, puis ce qui freine à la distance la plus lente (os, muscles, nerfs, veines ; 3 minutes)
# …/?mesure=essais#fluide : chaque interrupteur de atlas.fx présent, sans et avec, dans la situation où il agit : GAIN ou PERTE si l'écart dépasse le bruit (environ 5 minutes ; &seulement=vus,envers : ceux-là seuls). Un nouvel interrupteur s'ajoute à `SWITCHES` de la page de mesure ; …/?essai=vus,coupe les allume, avec ou sans mesure
node outils/mesure.mjs --lire [a] [b]  # résumé du dernier relevé, ou de deux côte à côte (outils/captures/telephone-*.json)
```

La page de mesure est `outils/mesure-page.js`, chargée par `index.html` seulement avec `?mesure`. `atlas.fx.pin` fixe le niveau de la résolution adaptative (`null` : automatique). `atlas.fx.pince` (tactile) : le pincement cherche son point sans arbre de toucher (`focusPoint`), après l'image suivante. `atlas.fx.etale` (tactile) : textures de fibres envoyées une à une, copies de `farMake` une par tâche et jamais sous un doigt, `showView` ne renvoie que la fin changée d'une liste de triangles.

Règles tenues par le code : assemblage, corrections et tendons se font dans les workers (`ouvriers.js`), la page rend la main toutes les 10 ms (`ingestModel`) ; corrections et poids des tendons partent une fois la couche complète, donc le résultat ne dépend pas de l'ordre d'arrivée des fichiers d'une couche, ni de celui des couches (`p4All` : corrections, puis trajets, puis fascias) ; les arbres de toucher (`bvWarm`) ne sont faits que pour les couches affichées ; les shaders sont demandés avant leur première image (`shaderWarm`) : un nouveau `#define` ou plan de coupe doit y être ajouté.

Mouvements :

```
node outils/mouvements.mjs <région> [id…] --profil   # sens des muscles, axes, pénétrations, images
node outils/mouvements.mjs --assembler               # réécrit la partie « régions » de data/mouvements.json
```

`smoke.mjs` et `ajouts-test.mjs` ne prouvent rien sur la fluidité d'un téléphone.
