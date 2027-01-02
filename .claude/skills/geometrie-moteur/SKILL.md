---
name: geometrie-moteur
description: Modifier l'assemblage des couches, les corrections anatomiques calculées, les tendons, les workers, le format de data/calculs ou data/modeles, ou le moteur compilé (outils/moteur.c, Zig, moteur.wasm), et vérifier que la géométrie n'a pas bougé.
---
# Géométrie et moteur compilé

Rôle de chaque module et format des sommets : `.claude/rules/geometrie.md`.

## Chargement et corrections

- Chargement : `main`, `loadLayer`, `setLayer(layer, on)`, `loadModelFile`, `ingestModel` (assemblage dans les workers), `buildChunk` (dans la page), `chunkSpec`, `chunksMake` (un paquet est fait par morceaux de 10 000 sommets, les deux côtés du corps ensemble), `chunkPlace`, `chunkFinish`.
- Ouverture d'une couche par un toucher (`setLayer(couche, true, true)`) : `layerReveal` montre chaque région (`bodyZone`) dès qu'elle est entière ; `layer.state` reste `loading` jusqu'à la fin. Les modes passent par `setLayer(couche, true)` et ne montrent la couche qu'entière. Une couche qui partage ses fichiers (artères, veines, cœur) est finie dès que ses propres structures le sont ; les autres suivent.
- Corrections prêtes : `readyLoad` (lit `data/calculs`, d'où `layer.ready`), `readyBuild` (maillages donnés entiers). `?calcul` dans l'URL les ignore et refait tout ; `?brut`, `?avant-os` et `?ajouts=` aussi.
- Corrections calculées (outil, ou fichier manquant) : `applyPhase1AnatomicalFixes` les met en file (`fixAdd` : structures lues, structures écrites), `fixPump` lance ensemble celles qui ne se gênent pas et garde l'ordre des autres. Une correction nouvelle déclare tout ce qu'elle lit (`refs`, `anchors`, `opt`) et écrit (`id`, `cuts`), sinon le résultat dépend du hasard. Tendons : `tendonRounds`.

Règles tenues par le code : assemblage, corrections et tendons se font dans les workers (`ouvriers.js`), la page rend la main toutes les 10 ms (`ingestModel`) ; corrections et poids des tendons partent une fois la couche complète, donc le résultat ne dépend pas de l'ordre d'arrivée des fichiers d'une couche, ni de celui des couches (`p4All` : corrections, puis trajets, puis fascias) ; les arbres de toucher (`bvWarm`) ne sont faits que pour les couches affichées ; les shaders sont demandés avant leur première image (`shaderWarm`) : un nouveau `#define` ou plan de coupe doit y être ajouté.

## Régénérer

- Géométrie changée (`calculs.js`, `moteur.js`, `outils/moteur.c`, `ajouts.js`, modèles, `data/index.json`, `ajouts.json`, `trajets.json`, `hors-os.json`, `nerfs.json`, `tubes.json`, `muscles.json`, `vaisseaux-*.json`, ou une fonction ou constante d'`app.js` listée dans `outils/precalcul.mjs`), ou codage des modèles changé (`mesh` de `moteur.c`, `coder` de `outils/modeles.mjs`) : `node outils/tout.mjs`, puis commiter `data/calculs/`, `data/modeles/` et `data/versions.json`. La CI échoue sinon.
- Un format de modèle différent : changer `FORMAT` dans `outils/modeles.mjs`.
- Une structure dont la forme change : refaire aussi `data/envers.json` (skill `structures-ajoutees`) et, si elle sert à l'examen chronométré, les stations (skill `contenus-etude`).

## Moteur compilé

- **Langage compilé permis là où il y gagne** (décision de Maxime, décembre 2026) : une boucle de calcul lourde peut être écrite en C dans `outils/moteur.c` et livrée compilée dans `moteur.wasm`. Conditions : gain mesuré avec `profil.mjs`, géométrie inchangée (`geometrie.mjs --compare`), `moteur.wasm` commité avec sa source (la CI échoue si l'un ne vient pas de l'autre), pas de SIMD (Safari avant 16.4), pas de copie de secours en JavaScript. L'interface, les quiz et ce qui touche au DOM ou à three.js restent en JavaScript.

Zig 0.17, archive à décompresser depuis https://ziglang.org/download, rien à installer. Après tout changement de `outils/moteur.c` :

```
ZIG=chemin/zig.exe node outils/moteur.mjs     # refait moteur.wasm ; --check : est-il à jour ?
```

## Comparer la géométrie

```
node outils/geometrie.mjs <nom> [--detaille]                   # géométrie finale de chaque structure ; ORDRE=arteries,muscular… change l'ordre, FILS=0 : sans worker
node outils/geometrie.mjs --compare avant apres                # doit dire « identique » après une optimisation. CALCUL=1 aux deux relevés : le calcul lui-même ; sans : les fichiers, arrondis à 10 µm
```
