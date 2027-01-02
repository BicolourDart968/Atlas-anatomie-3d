---
paths:
  - "src/**"
---
# src/ : conventions et carte

- Modules ES sans build, démarrés par `src/main.js`. `grep -rn '^// ----' src` donne le plan, `grep -rn 'function nom' src` trouve une fonction.
- **Couches, de bas en haut** : `coeur` < `rendu` < `geometrie` < `explorer` < `modes` < `etude` < `main.js`. Un fichier n'importe que sa couche ou une couche plus basse.
- **Modes** : une couche basse qui a besoin d'un mode passe par `src/coeur/modes.js` : elle y lit son état (`brainKeep`, `motion`, `quizState`, `cut`…) et appelle ses fonctions par `modes.leaveBrain()`. Chaque fichier y range les siennes par `registerMode({ … })`. Un nouveau mode y déclare son filtre, ajouté à `isShown` (`src/coeur/visibilite.js`).
- Dans une même couche, des fichiers s'importent l'un l'autre : au premier niveau d'un fichier, ne lire que des noms de fichiers évalués avant lui (sinon erreur au démarrage, `smoke.mjs --court` la voit). Dans une fonction, tout est permis.
- Une variable importée ne s'affecte pas : `setNom(v)`, à la fin du fichier qui la déclare.
- Exports dans un bloc `export { … }` en fin de fichier, jamais `export function` : `outils/precalcul.mjs` cherche des fonctions par leur nom.
- Deux fichiers de `src/` n'ont jamais le même nom (`outils/profil-page.mjs`). Viser 100 à 400 lignes par fichier.
- Fichier ajouté, renommé ou retiré : `node outils/modules.mjs` met à jour `sw.js` et les préchargements d'`index.html`.
- three.js vient de `vendor/three.bundle.js` sous des alias lisibles (`C as Vector3`…) : r170 + OrbitControls, GLTFLoader, DRACOLoader, three-mesh-bvh, minifiés tels que sortis d'esbuild. Ne pas le modifier ni le remplacer.
- Une fonction ou constante listée dans `outils/precalcul.mjs` (`FONCTIONS`, `CONSTANTES`) a changé : `node outils/tout.mjs`, puis commiter.
- `window.atlas` (`src/main.js`) garde la même forme : les tests et les outils s'en servent.
- Un vieux commentaire qui cite `app.js` parle du code de `src/` (c'était un seul fichier) : chercher le nom de la fonction.

À lire avant de toucher à :
- rendu, shaders, image en mouvement, gestes, `atlas.fx` : skill `rendu-performance` ;
- assemblage des couches, corrections, sommets : `.claude/rules/geometrie.md` et skill `geometrie-moteur` ;
- quiz, révision, cours, maîtrise, QCM : skill `quiz-revision` ;
- cerveau, lobes, coupes, bassin féminin : skill `snc-bassin-feminin` ;
- recherche : `.claude/rules/recherche.md` ; repères et fiches : `.claude/rules/donnees.md` ; lancement des coupes à dessiner : `.claude/rules/topo.md`.

## Données en mémoire

- **Structure** (`structures[i]`) : `{i, id, n, side, sys, grp, meshes, chunk, v0, v1, i0, i1, box, hidden}`. `id` = nom anglais + `.l`/`.r` ; `n` = indice dans `names` ; `side` 0 médian, 1 gauche, 2 droite ; `sys` = indice de couche ; `grp` = groupe parent. `structById`, `structsByEnglishName` pour les retrouver.
- **Nom** : `names[n] = [anglais, français, latin, …alias]` ; `displayName(n)` donne le français (ou l'anglais), `structureLabel(st)` ajoute le côté.
- **Couche** (`layers[k]`) : un système de `index.json` (`skeletal`, `joints`, `insertions`, `muscular`, `fascia`, `arteries`, `veins`, `heart`, `lymphoid`, `nervous`, `visceral`, `regions`, `reference`) avec `on`, `state` (`off`/`loading`/`on`), `structs`, `meshes`, `group` (Group three.js), `xray`, `input`, `fr`.
- **Chunk** (`chunks[k]`) : la géométrie est fusionnée par couche et par zone du corps (`bodyZone`). Une structure n'est pas un mesh : c'est la plage de sommets `[v0, v1)` et d'indices `[i0, i1)` dans `chunk.pos` (Float32 monde) et `chunk.all` (indices). Masquer = reconstruire l'index du chunk (`rebuildChunkIndex`, déclenché par `markChunkDirty` / `markAllChunksDirty`, fait dans `updateChunks` à l'image suivante). `st.meshes[0]` a son propre index sur `chunk.pos` : il ne sert qu'au raycast (BVH). La surbrillance est dessinée par son jumeau (`glowOf`), qui prend les attributs du chunk (`glowSync`, après tout changement d'attribut d'un mode).
- **Groupes** : `atlasIndex.groups[g] = [indiceDuNom, parent]` (534 dans le fichier, plus ceux des ajouts ; `-1` = racine). `groupMembers(g)` = toutes les structures dessous, toutes couches.
- **Contenu et attributs des modes** : normale, couleur, `fib` + `apw` (muscles : fibres, poids tendineux), `bo` (os : creux, rugosité, cartilage) et `ba` sont dans `place` et `vx` ; à part, seulement dans leur mode : `mvw` (mode Mouvement : poids et case de couleur ; cases ≥ 32 = rotation secondaire `mvR2`, la rotule ; uniforms `mvR`/`mvR2`/`mvC`, `#define MOTION` seulement dans le mode), `xpo` (vue éclatée : décalage, uniform `xpK`, `#define EXPLODE`), `lvl` (vue « Ma maîtrise » : niveau par sommet, Uint8, supprimé en sortant ; matériau `masteryMat`, clé `maitrise1`). Les matériaux sont patchés par `onBeforeCompile` ; changer un shader = changer sa `customProgramCacheKey`.

## Fonctions clés

- Chargement : `main`, `loadLayer`, `setLayer(layer, on)`, `loadModelFile`, `ingestModel`, `buildChunk`.
- Rendu : `frame` ne dessine que si `needsRender` ; `requestRender()` le demande.
- Caméra : `flyTo`, `frameStructures(st | [st])`, `frameWholeBody`, `camGo`.
- Sélection : `selectStructure(st, {focus, hit})`, `deselect`, `setHighlight`, `fillSheet`, `pickStructure` (tap), `isShown` / `isGhosted` / `isPickable`.
- Qualité Fluide ou Détaillée : boutons en tête du panneau « Couches » (`#quality`). La changer recharge la page ; `resumeKeep` garde avant, `resumeView` puis `resumeLayers` rendent après (couches, transparence, structures masquées, caméra ; `sessionStorage`, lu une seule fois). Test : `node outils/qualite.mjs`.
- Masquage : `hideStructures([...])` (pousse dans `undoStack`, annulable), `showStructures`, `showAllStructures`, `updateHiddenChip`, `fadeOthers` (Estomper).
- Groupes : `selectGroup(g)` (fiche de groupe via le fil d'Ariane), `groupMembers(g)`, `fillGroupSheet`, `frameGroup` (d'un seul côté : cadre le côté face à la caméra).
- « Retour » (`backSync`, `backClose` d'`ui.js`) ferme ce qui est ouvert : un nouveau panneau ou mode s'ajoute à `isOpen` et `backClose`. Un nouvel écran de question appelle `freshScreen()` (`// ---- Double taps`). `atlasFatal(texte)` (`index.html`) : ce qui arrête l'atlas.
- Modes d'étude (révision, maîtrise, cas) : `studyEnter` quitte tout ce qui tourne ; `studySave` / `studyRestore` gardent et rendent couches, masquées, annulation, Estomper, transparence et caméra.
- Structures ajoutées (`// ---- Added structures`) : `addedMerge`, `addedBuild`, `addedColor`. `?ajouts=cou,tronc` dans l'URL lit les sources de ces régions, `?ajouts=` n'en charge aucune.
- Vue éclatée : `explodeSet(k)` (curseur « Écarter » sous le compteur de masqués ; remis à 0 dès qu'on masque ou réaffiche, pas de sélection au tap tant que k > 0).
- `window.atlas` expose de quoi tester depuis la console ou Playwright (`S`, `SYS`, `select`, `setSystem`, `startQuiz`, `startExam`, `quiz`, `review`, `cases`, `camera`, `controls`, `motion` {`ready`, `state`, `enter`, `leave`, `select`, `seek` (met en pause)}…).
