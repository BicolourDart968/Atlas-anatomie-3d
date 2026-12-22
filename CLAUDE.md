# Atlas d'anatomie 3D — notes pour les agents

Atlas d'anatomie 3D en français, servi tel quel par GitHub Pages (pas d'étape de build), utilisé surtout sur téléphone pour réviser.

## Architecture

| Chemin | Rôle |
|---|---|
| `index.html` | Tout le HTML et le CSS. Les panneaux (`#sheet`, `#quiz`, `#exam`, `#quizMenu`, `#motion`, `#progress`, `#mastery`…) existent dès le départ, `app.js` les remplit et bascule `hidden`. |
| `app.js` | Le code de l'atlas, un seul module formaté (Prettier, largeur 140), découpé en blocs `// ---- Section`. Importe three.js depuis `vendor/`. |
| `ui.js` | Coquille d'interface : bascule Explorer / Quiz / Examen / Mouvement (`body[data-mode]`, `motion` verrouillé pendant l'examen), menus, vues, raccourcis, regroupement des couches. Ne remplace jamais les handlers d'`app.js` : lit le DOM et clique sur ses boutons. |
| `leitner.js` | Répétition espacée, fonctions pures sans DOM ni stockage : carte `[boîte, jour dû]`, `answerCard`, `dueNames`, `requeue`, `parse`, `serialize`, `merge`. |
| `sw.js` | Service worker. Un cache par version mise en ligne pour le code et les données (liste `CORE`, à compléter pour tout nouveau module .js ou fichier lu au démarrage) ; modèles en cache sous leur empreinte ; jamais de mélange de versions. |
| `horsligne.js` | Enregistre `sw.js` (https ou localhost), bouton « Garder l'atlas hors ligne », bandeau de nouvelle version. `app.js` ne le connaît pas. |
| `manifest.webmanifest`, `icones/` | Installation comme application ; icônes dessinées par `outils/icones.py`. |
| `vendor/three.bundle.js` | three.js r170 + OrbitControls, GLTFLoader, DRACOLoader, three-mesh-bvh, minifiés tels que sortis d'esbuild. Ne pas modifier ni remplacer ; `app.js` importe ses classes sous des alias lisibles (`C as Vector3`…). |
| `draco/` | Décodeur Draco (JS). |
| `models/`, `lite/` | Modèles glTF+Draco encodés en base64 dans du JSON, un fichier par couche ou morceau. `models/` = qualité Détaillée, `lite/` = Fluide. **Ne jamais les modifier.** |
| `data/` | `index.json` (structures, noms, groupes, repères), `facts.json`, `attach.json`, `cours.json`, `desc/<couche>.json`, `fiches/<desc>.json`, `reliefs*.json`, `trajets.json`, `mouvements.json`, `cas.json` (écrit par `node outils/cas.mjs <dossier>`, format en tête de l'outil), `versions.json` (écrit par `node outils/versions.mjs`, jamais à la main). |
| `outils/` | Outils hors navigateur : `smoke.mjs` (test de non-régression), générateurs Python/Node (reliefs, méninges, attaches, trajets). `outils/package.json` ne sert qu'aux outils. |

## Glossaire des données (dans `app.js`)

- **Structure** (`structures[i]`) : `{i, id, n, side, sys, grp, meshes, chunk, v0, v1, i0, i1, box, hidden}`. `id` = nom anglais + `.l`/`.r` ; `n` = indice dans `names` ; `side` 0 médian, 1 gauche, 2 droite ; `sys` = indice de couche ; `grp` = groupe parent. `structById`, `structsByEnglishName` pour les retrouver.
- **Nom** : `names[n] = [anglais, français, latin, …alias]` ; `displayName(n)` donne le français (ou l'anglais), `structureLabel(st)` ajoute le côté.
- **Couche** (`layers[k]`) : un système de `index.json` (`skeletal`, `joints`, `insertions`, `muscular`, `fascia`, `arteries`, `veins`, `heart`, `lymphoid`, `nervous`, `visceral`, `regions`, `reference`) avec `on`, `state` (`off`/`loading`/`on`), `structs`, `meshes`, `group` (Group three.js), `xray`, `input`, `fr`.
- **Chunk** (`chunks[k]`) : la géométrie est fusionnée par couche et par zone du corps (`bodyZone`). Une structure n'est pas un mesh : c'est la plage de sommets `[v0, v1)` et d'indices `[i0, i1)` dans `chunk.pos` (Float32 monde) et `chunk.all` (indices). Masquer = reconstruire l'index du chunk (`rebuildChunkIndex`, déclenché par `markChunkDirty` / `markAllChunksDirty`, fait dans `updateChunks` à l'image suivante). `st.meshes[0]` partage les attributs du chunk avec son propre index : il ne sert qu'au raycast (BVH) et à la surbrillance.
- **Attributs** : `position`, `normal` (Int16 normalisé), `color` (Uint8), `fib` + `apw` (muscles : fibres, poids tendineux), `bo` (os : creux, rugosité, cartilage), `mvw` (mode Mouvement : poids et case de couleur ; cases ≥ 32 = rotation secondaire `mvR2`, la rotule ; uniforms `mvR`/`mvR2`/`mvC`, `#define MOTION` seulement dans le mode), `xpo` (vue éclatée : décalage, uniform `xpK`, `#define EXPLODE`), `lvl` (vue « Ma maîtrise » : niveau par sommet, Uint8, supprimé en sortant ; matériau `masteryMat`, clé `maitrise1`). Les matériaux sont patchés par `onBeforeCompile` ; changer un shader = changer sa `customProgramCacheKey`.
- **Groupes** : `atlasIndex.groups[g] = [indiceDuNom, parent]` (521, `-1` = racine). `groupMembers(g)` = toutes les structures dessous, toutes couches.
- **Repères** (`landmarks`) : `{n, t, p:[x,y,z]}`, `t` = indice de la structure porteuse. Ce sont des positions d'étiquette, parfois à quelques cm de l'os.
- **Coordonnées** : mètres, x > 0 = gauche du sujet, y = haut, z > 0 = avant. Le côté droit est souvent le miroir x → −x des données gauches.
- **`data/attach.json`** : `{id: [ox,oy,oz,or, ix,iy,iz,ir]}` centre et rayon de l'origine et de la terminaison (328 muscles, valeurs `null` possibles).
- **`data/facts.json`** : `{muscles: {nomAnglais: {o, i, a, n}}, rel: {…}}` (origine, terminaison, actions, innervation ; en français). Les listes de liens (noms de structures, `nerves`, `arteries`, `branches`, `articulates`) restent en anglais : ce sont des clés.
- **`data/fiches/<desc>.json`** : `{nomAnglais: {s, r, f, v, c}}`, fiche en français (situation, rapports, fonction, vascularisation et innervation, clinique), un fichier par fichier de `data/desc`, `s` au minimum. Rédigées par IA, assemblées par `node outils/fiches.mjs <dossier des lots>`, qui reconstruit tout le dossier : ne pas le relancer avec des lots incomplets. Chargées à l'ouverture d'une fiche (`showFiche`).
- **`data/mouvements.json`** : `mouvements[]` de `{id, fr, articulation, axe: {de, a, decalage} | {centre, direction}, amplitude, phases, os (os distaux), region (groupes, noms anglais), moteurs, synergistes, antagonistes}`, plus `terminaisons`/`origines` (nom de repère, `[x,y,z]` ramené sur l'os, ou `{os, vers}` sommet extrême) et `secondaire {facteur, decalage, os, muscles}` facultatifs. Détails et limites : `COUVERTURE.md`.

## Fonctions clés (cherchez le nom, les sections `// ----` donnent le plan)

- Chargement : `main`, `loadLayer`, `setLayer(layer, on)`, `loadModelFile`, `ingestModel`, `buildChunk`.
- Rendu : `frame` (boucle, rend seulement si `needsRender` ; `requestRender()` le demande), `updateChunks`, `aoDraw` (AO + FXAA), `setResolutionScale`.
- Matériaux : `materials` (`bone`, `muscle`, `plain`, `fascia`), `withFibreShader`, `boneMat`, `highlightMaterial`, `xrayMaterial`.
- Caméra : `flyTo`, `frameStructures(st | [st])`, `frameWholeBody`, `camGo`.
- Sélection : `selectStructure(st, {focus, hit})`, `deselect`, `setHighlight`, `fillSheet`, `pickStructure` (tap), `isShown` / `isGhosted` / `isPickable`.
- Masquage : `hideStructures([...])` (pousse dans `undoStack`, annulable), `showStructures`, `showAllStructures`, `updateHiddenChip`, `fadeOthers` (Estomper).
- Groupes : `selectGroup(g)` (fiche de groupe via le fil d'Ariane), `groupMembers(g)`, `fillGroupSheet`, `frameGroup` (d'un seul côté : cadre le côté face à la caméra).
- Recherche : `renderSearch` (champ `#q`, entrées `searchEntries` ; groupes d'abord, un groupe répond aussi aux noms de ses ancêtres, œ/æ = oe/ae).
- Quiz : `quizState`, `startQuizFromMenu(mode)`, `startQuiz`, `nextQuestion`, `answerFind`, `revealAnswer`, `nextFicheQuestion`, `quitQuiz`.
- Quiz, affichage : `nextQuestion` tire la question, `askQuestion(i, t)` l'affiche ; `nextFicheQuestion` tire, `askFiche(P, f)` affiche.
- Révision (`// ---- Spaced repetition`, `// ---- Review of the day`) : `reviewRecord(n, juste)` appelée par chaque réponse, `startReview`, `reviewNext`, `reviewEnd` (appelée par `quitQuiz`), `reviewIndex`, `reviewOfTheme`. Clé localStorage `atlas-revision`, rangée par nom anglais.
- Modes d'étude (révision, maîtrise, cas) : `studyEnter` quitte tout ce qui tourne ; `studySave` / `studyRestore` gardent et rendent couches, masquées, annulation, Estomper, transparence et caméra.
- Maîtrise : `masteryList`, `enterMastery(theme)`, `leaveMastery` (appelée par `leaveBrain`, donc à l'entrée de tout autre mode), `masteryKeep` (filtre de `isShown`), `progressExport`, `progressImport`, `progressErase`.
- Cas cliniques (`// ---- Clinical cases`) : `startCases`, `caseNext`, `caseSide` (vue de départ où la cible se voit), `caseTap`, `caseNear` (tolérance au doigt pour les cibles fines), `caseAnswer`, `casesEnd` ; filtre `caseKeep` de `isShown` ; `quizState.mode = "cas"`.
- Examen : `examState`, `startExam`, `showPin`, `finishExam`, `quitExam` (plans de coupe `renderer.clippingPlanes`).
- Mouvement (section `// ---- Motion mode`) : `enterMotion`, `leaveMotion`, `motionSelect`, `motionBuild`, `motionSeek`, `motionIntersect`. Quiz Mouvements : `motionQuizStart` (score dans `quizState`).
- Vue éclatée : `explodeSet(k)` (curseur « Écarter » sous le compteur de masqués ; remis à 0 dès qu'on masque ou réaffiche, pas de sélection au tap tant que k > 0).
- Neuroanatomie : `toggleBrain`, `leaveBrain`, `brainKeep` (filtre de `isShown`).
- `window.atlas` expose de quoi tester depuis la console ou Playwright (`S`, `SYS`, `select`, `setSystem`, `startQuiz`, `startExam`, `quiz`, `review`, `cases`, `camera`, `controls`, `motion` {`ready`, `state`, `enter`, `leave`, `select`, `seek` (met en pause)}…).

## Règles

- Texte d'interface en **français** ; commentaires du code en **anglais**, un bloc `// ----` d'en-tête par ajout, noms parlants.
- **Téléphone d'abord** : la qualité Fluide doit rester fluide sur un téléphone moyen. Ne pas charger de couche inutile ; mesurer le temps d'image avant/après (le test le fait).
- Pas d'étape de build, pas de dépendance chargée par le site : il est servi tel quel.
- Ne pas toucher à `models/` ni `lite/`. Un prétraitement se fait à l'exécution (avec cache) ou par un outil de `outils/` qui écrit un JSON léger dans `data/`.
- Garder l'attribution des licences (BodyParts3D CC BY-SA 2.1 JP, Z-Anatomy CC BY-SA 4.0, Wikipédia CC BY-SA) dans `index.html` et le README.
- `ui.js` ne remplace pas les handlers d'`app.js`.
- Ne pas ajouter d'appel à `Math.random` dans les quiz existants : leurs questions changeraient avec la graine de `smoke.mjs`.
- Après tout changement dans `models/`, `lite/`, `vendor/` ou `draco/`, ou tout fichier ajouté ou retiré dans `data/` : `node outils/versions.mjs`, puis commiter `data/versions.json` (`smoke.mjs` échoue sinon).
- Un nom anglais changé dans `index.json` : relancer `node outils/cas.mjs <dossier>`, qui vérifie chaque nom.
- Un commit par changement, réversible seul.

## Lancer et tester

Serveur local : `python -m http.server 8765` à la racine (ou `Lancer (Windows).bat` / `Lancer (Mac).command`), puis http://localhost:8765/ ; `#fluide` ou `#detaille` dans l'URL force la qualité.

Test de non-régression, à relancer après chaque changement (ne pas en réécrire un autre) :

```
cd outils && npm i && npx playwright install --only-shell chromium   # une fois
node outils/smoke.mjs apres                # captures dans outils/captures/apres (ignoré par git)
node outils/smoke.mjs apres --detaille     # ajoute une passe bureau en qualité Détaillée
node outils/smoke.mjs apres --tel          # seulement la passe téléphone, pour itérer
node outils/smoke.mjs --compare avant apres
```

Il sert le dépôt sur un port libre, ouvre l'atlas en 390×844 (téléphone, Fluide) et 1440×900, sélectionne l'humérus, cherche « biceps », « œil » et « compartiment antérieur du bras », ouvre, isole et réaffiche un groupe, lance les quatre quiz (dont Mouvements), un examen (et sa correction), le mode Cerveau, chaque mouvement à 0, 50 et 100 % et une fiche de muscle, mesure le temps d'image en rotation et en mode Mouvement (`temps-image.json`) et échoue s'il y a une erreur console. `Math.random` est rejoué depuis une graine : les quiz sont identiques d'une passe à l'autre ; les épingles d'examen peuvent changer (three.js consomme aussi `Math.random` pendant le chargement). WebGL est logiciel (SwiftShader) : les temps d'image ne valent que pour comparer deux passes sur la même machine. Une passe complète prend environ 10 minutes (plus avec `--detaille`).

`smoke.mjs` ne lance ni les cas cliniques, ni « À revoir », ni « Ma maîtrise », et bloque le service worker. Pour ceux-là :

```
node outils/leitner.test.mjs   # règles de la répétition espacée
node outils/hors-ligne.mjs     # après tout changement de sw.js ou horsligne.js (jusqu'à 4 minutes)
```
