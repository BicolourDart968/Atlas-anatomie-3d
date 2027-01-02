---
name: rendu-performance
description: Modifier le rendu (src/rendu) (shaders, matériaux, ombres, vue de loin, image en mouvement ou fixe, gestes au doigt, résolution, atlas.fx) ou mesurer la fluidité, au profileur ou sur un vrai téléphone.
---
# Rendu et performance

Mesurer le temps d'image avant et après.

Fichiers de `src/rendu/` : `reglages.js` (`atlas.fx`), `image.js` (`aoDraw`), `boucle.js` (`frame`), `camera.js`, `doigts.js`, `resolution.js`, `allegements.js` (ce qu'une image en mouvement laisse), `vue-loin.js`, `image-fixe.js`, `materiaux.js`, `fibres.js`, `os.js`, `fascia.js`, `deformations.js`, `prechauffe.js`, `surbrillance.js`.

## Image

- Rendu : `frame` (boucle, rend seulement si `needsRender` ; `requestRender()` le demande), `updateChunks`, `aoDraw` (AO + FXAA), `setResolutionScale`. La géométrie est dessinée une seule fois par image, au doigt comme à la souris ; `?deux-passes` dans l'URL rend l'ancien chemin des écrans tactiles, pour comparer.
- Matériaux : `materials` (`bone`, `muscle`, `plain`, `fascia`), `withFibreShader`, `boneMat`, `highlightMaterial`, `xrayMaterial`.
- **Image en mouvement** : l'uniform `FXU.m` (`fxM`, `mo`) y vaut 1 ; les shaders sautent ce qui ne se voit pas (second plan des fibres, échelle fine, ombres à 8 échantillons) et les textures de fibres passent à une anisotropie de 2 (`fibSharp`). En Fluide au tactile, les fibres les plus fines des muscles n'y sont pas (`atlas.fx.fine`). L'image fixe ne doit rien y perdre. **En Détaillée, l'image en mouvement doit ressembler à l'image fixe** (choix de Maxime, décembre 2026) : fibres fines lues en entier (`fine`, sans `lect`), résolution de 100 % jamais sous 85 %, vue de loin à cubes de 2 mm (`FAR_FINE` ; 1 mm pour os et muscles de la tête, `FAR_FACE`), dessinée au-delà de 0,9 m, puis à cubes de 3 mm au-delà de 1,4 m pour os, articulations et muscles (`views[2]`, `FAR_AGAIN` ; `chunk.far` vaut 0, 1 ou 2), `vus` actif pour payer le tout. Un gain qui se voit en mouvement n'y est pas acceptable. `atlas.fx.lisse` (inactif par défaut) : bords multi-échantillonnés comme à l'arrêt. Le flou des ombres en mouvement lit aux coins des texels (`c0`) : à côté, une petite grille grésille sur les tendons.
- **Ce qu'une image en mouvement laisse** (tactile, `motionSides`, jamais avec un plan de coupe ni en modes Mouvement et éclaté) : `atlas.fx.envers`, pas de faces arrière au matériau `plain`, sauf aux structures de `data/envers.json` (surfaces ouvertes) ; `atlas.fx.voile`, fascias et couches transparentes en une passe ; `atlas.fx.lect`, fibres lues à un seul niveau (`fibRead`). Les réglages sont rendus après chaque image : l'image fixe et le toucher ne les voient jamais.
- **Demi-précision en mouvement** (`atlas.fx.demi`, tactile, section `// ---- Half precision`) : os, muscles et vaisseaux y sont coloriés en 16 bits par des jumeaux de leurs matériaux (`halves`, `withHalf`), presque deux fois plus vite sur un Mali. Dans ces shaders, tout ce qui touche aux positions, aux coordonnées de texture et à leurs dérivées doit dire `highp`. Un ordinateur ignore `mediump` : tout changement de ces shaders se regarde sur un téléphone.
- **Image fixe par tranches** (`atlas.fx.coupe`, inactif par défaut, tactile) : `coupeStart` (appelé par `frame`), `coupeRun`, `coupeSlice` ; abandonnée au premier doigt, mêmes pixels qu'en une fois. Elle se termine toujours : finie, abandonnée (avec une nouvelle image demandée), ou remplacée par l'image ordinaire après 2 s (`coupeWhole`). Une capture attend `atlas.fx.pret` ; durées : `await atlas.fx.still()`, `atlas.fx.coupeT`.
- **Vue de loin** (`farViews`, `showView`, `farMake`, `farCopy` ; tâche `far` de `calculs.js`) : chaque chunk a une seconde liste de triangles, plus courte, avec une copie de ses seuls sommets utiles (`views[1]` : `geo`, `verts` = leurs numéros dans le chunk ; plages par structure dans `views[1].ranges`). Faite par un worker après l'ouverture des couches, seulement au tactile. `farCopy` recopie tout attribut du chunk qui a changé (`needsUpdate`) : rien à faire pour un nouvel attribut. Au tactile, elle est dessinée pendant le mouvement pour les zones assez loin (`chunk.mesh.geometry` change) ; l'image fixe garde tous les triangles. `atlas.fx.far = true/false/null` la force.
- Ne dessiner que ce qui se voit (`visibles.js`, `atlas.fx.vus`) et images intermédiaires (`entre.js`, `atlas.fx.entre`) : `.claude/rules/rendu.md`. Un changement de la fin d'`aoDraw` doit être reporté dans `aoShade`.
- Sommets compacts (`place`, `vx`, `withPlace`) : `.claude/rules/geometrie.md`. Attributs des modes : `.claude/rules/src.md`.
- Les shaders sont demandés avant leur première image (`shaderWarm`) : un nouveau `#define` ou plan de coupe doit y être ajouté.

## Gestes

- **Gestes au doigt** (section `// ---- Fingers`, tactile seulement) : `atlas.fx.colle` (pas d'amortissement sous le doigt ; élan au lâcher, `atlas.fx.elan` ms), `net` (images allégées dès la première, aucune image fixe sous un doigt, une seule à l'arrêt), `vol` (l'horloge d'un vol attend une image en retard), `appr` (résolution apprise d'un geste à l'autre, par scène). Tous actifs, changeables sans recharger. Test : `node outils/gestes.mjs` (vrais touchers, carte graphique ; `--sans` montre l'ancien comportement).

## Profil sur ordinateur (carte graphique réelle, pas SwiftShader)

```
node outils/profil.mjs <nom> [--detaille] [--cpu 4]            # temps par phase (environ 1 minute) ; --couches : chaque couche seule
node outils/profil-page.mjs <nom>…                             # flame graph : outils/captures/flamegraph.html
```

## Sur un vrai téléphone (seule preuve de fluidité)

```
node outils/mesure.mjs                 # sert l'atlas au téléphone sur le même Wi-Fi ; ouvrir l'adresse affichée (…/?mesure#fluide), 2 minutes
# …/?mesure=pres#fluide : vues de près seules, avec et sans les fibres fines (1 minute)
# …/?mesure=gestes#fluide : gestes courts joués sur la page (première image, trous, image fixe), puis 40 s avec le doigt (2 minutes)
# …/?mesure=distance#detaille : rotation et zoom du corps entier à de près, puis ce qui freine à la distance la plus lente (os, muscles, nerfs, veines ; 3 minutes)
# …/?mesure=essais#fluide : chaque interrupteur de atlas.fx présent, sans et avec, dans la situation où il agit : GAIN ou PERTE si l'écart dépasse le bruit (environ 5 minutes ; &seulement=vus,envers : ceux-là seuls). Un nouvel interrupteur s'ajoute à `SWITCHES` de la page de mesure ; …/?essai=vus,coupe les allume, avec ou sans mesure
node outils/mesure.mjs --lire [a] [b]  # résumé du dernier relevé, ou de deux côte à côte (outils/captures/telephone-*.json)
```

La page de mesure est `outils/mesure-page.js`, chargée par `index.html` seulement avec `?mesure`. `atlas.fx.pin` fixe le niveau de la résolution adaptative (`null` : automatique). `atlas.fx.pince` (tactile) : le pincement cherche son point sans arbre de toucher (`focusPoint`), après l'image suivante. `atlas.fx.etale` (tactile) : textures de fibres envoyées une à une, copies de `farMake` une par tâche et jamais sous un doigt, `showView` ne renvoie que la fin changée d'une liste de triangles.
