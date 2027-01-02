# Atlas d'anatomie 3D : notes pour les agents

Atlas d'anatomie 3D en français, servi tel quel par GitHub Pages, utilisé surtout sur téléphone pour réviser.
**`main` est publié en direct** : tout passe par une PR, jamais par un push sur `main`.

## Règles absolues

- Texte d'interface en **français**, commentaires du code en **anglais**, un bloc `// ----` d'en-tête par ajout, noms parlants.
- **Téléphone d'abord** : la qualité Fluide doit rester fluide sur un téléphone moyen. Ne pas charger de couche inutile.
- Pas d'étape de build, pas de dépendance chargée par le site. Seule exception : `outils/moteur.c`, compilé en `moteur.wasm`.
- **Ne jamais modifier** `models/`, `lite/`, `vendor/`, ni à la main un fichier produit par un outil.
  Un prétraitement se fait à l'exécution (avec cache) ou par un outil de `outils/` qui écrit un fichier léger dans `data/`.
- Interface neutre : la couleur est réservée aux structures (pastilles, sélection, rôles des muscles). Bouton actif clair sur sombre.
- Garder l'attribution des licences (BodyParts3D, Z-Anatomy, Wikipédia) dans `index.html` et le README.
- Le trajet d'un nerf ou d'un vaisseau se corrige d'abord dans sa fiche de règles, jamais directement dans la géométrie.
- Aucun document de cours, photo ou annale dans le dépôt (`*.pdf` est ignoré par git).
- Un commit par changement, réversible seul, message en français.

## Carte

| Chemin | Rôle |
|---|---|
| `index.html`, `ui.js` | HTML, CSS, préchargements ; coquille : navigation, menus, fiche, « Retour » |
| `src/main.js` | Démarrage, boutons, `window.atlas` |
| `src/coeur/` | État partagé, scène, visibilité, inscription des modes (`modes.js`) |
| `src/rendu/` | Caméra, gestes, image, matériaux, résolution, vue de loin |
| `src/geometrie/` | Chargement des couches, assemblage, corrections, structures ajoutées |
| `src/explorer/` | Sélection, fiches, groupes, reliefs, recherche, toucher, couches |
| `src/modes/` | Mouvement, cerveau, bassin féminin, vue éclatée |
| `src/etude/` | Quiz, révision, cours, progression, QCM, examens, cas cliniques, coupes à dessiner |
| `topo.js` | Coupes à dessiner |
| `leitner.js`, `suivi.js`, `reponses.js`, `recherche.js` | Fonctions pures : révision, statistiques, correction, recherche |
| `calculs.js`, `moteur.js`, `ouvriers.js`, `ajouts.js` | Géométrie, corrections, workers, structures ajoutées |
| `visibles.js`, `entre.js` | Options de rendu en mouvement |
| `sw.js`, `horsligne.js` | Hors ligne et mises à jour |
| `data/` | Données ; `calculs/`, `modeles/`, `versions.json` et d'autres sont produits par des outils |
| `models/`, `lite/` | Modèles d'origine, qualités Détaillée et Fluide |
| `outils/` | Générateurs et tests, avec un `LISEZMOI.md` par chantier |

Couches de `src/`, de bas en haut : `coeur` < `rendu` < `geometrie` < `explorer` < `modes` < `etude` < `main.js`. Un fichier n'importe
jamais plus haut que lui (`.claude/rules/src.md`). Fichier ajouté ou renommé dans `src/` : `node outils/modules.mjs`. Module ajouté à la racine :
l'ajouter à `CORE` de `sw.js` et, s'il est lu au démarrage, aux préchargements d'`index.html`.

## Glossaire

- **Structure** : `structures[i]`, une plage de sommets et d'indices dans un **chunk** (géométrie fusionnée par couche et zone du corps).
- **Nom** : `names[n] = [anglais, français, latin, …alias]`. Les clés des données sont les noms anglais ; un identifiant peut être
  trompeur, seul `names[n]` fait foi.
- **Couche** : `layers[k]` (os, muscles, artères…). **Groupe** : nœud de la hiérarchie, `atlasIndex.groups`.
- Coordonnées en mètres : x > 0 = gauche du sujet, y = haut, z > 0 = avant. Le côté droit est souvent le miroir du gauche (x changé de signe).

## Commandes

```
python -m http.server 8765        # à la racine ; #fluide ou #detaille dans l'URL force la qualité
node outils/tout.mjs              # régénère ce qui est périmé, dans le bon ordre ; commiter le résultat
node outils/tout.mjs --check      # vérifie seulement (quelques secondes, sans navigateur)
```

Installation, une fois : `cd outils && npm ci`, puis `npx playwright install --only-shell chromium`. Dans un conteneur cloud où
`/opt/pw-browsers/chromium` existe, `npm ci` suffit : `outils/navigateur.mjs` prend ce navigateur.

`tout.mjs` laisse de côté les nerfs, vaisseaux, muscles, cas, stations, fiches, `envers.json`, le SNC et le bassin féminin : voir les skills.

## Tests

- Lance seulement le test le plus court qui couvre ta modification, une fois, à la fin. Pour un texte ou de la doc, aucun test navigateur.
- Ne lance pas en local la suite complète : la CI s'en charge. Ouvre la PR et termine, sans attendre la CI. Si elle est rouge, corrige seulement ce qui a échoué.
- N'ajoute un test que pour un bug corrigé ou une logique qui peut vraiment casser. Pas de test pour un texte, un style ou un réglage.
- Relecture par un autre agent : seulement pour un gros changement.

### Plusieurs agents en parallèle

- **Une seule PR par chantier**, jamais une par agent. Un agent (en général la session principale) a pour tâche de tout réunir.
- Les autres travaillent dans leur worktree, commitent et rendent la main : ni push, ni PR, et au plus le test court de leur partie.
- Les tests se lancent une fois, après la réunion. Ensuite, ne relancer que ce qui a échoué.

| Fichier ou partie touchée | Test le plus court (`node outils/…`) |
|---|---|
| `leitner.js` / `reponses.js` / `suivi.js` | `leitner.test.mjs` / `reponses.test.mjs` / `suivi.test.mjs` |
| `src/etude/examen.js` / `examen-chrono.js` | `examen-test.mjs` / `examen-chrono-test.mjs` |
| `src/modes/mouvement*.js` / `outils/mouvements/*.json` | `smoke.mjs --court` / `mouvements.mjs <région> [id…]` |
| `src/etude/cas.js` | pas de test propre ; `hors-ligne.mjs` joue un cas |
| `topo.js` / QCM, coupes frontales commentées | `topo-test.mjs` / `coupes-qcm.mjs` |
| « Réviser » par cours, progression, maîtrise | `cours-test.mjs` |
| Chrono de « Nommer » | `chrono-test.mjs` |
| « Retour », double appui, pannes | `retour-test.mjs` |
| Recherche / repères et reliefs | `recherche-test.mjs` / `reperes.mjs` |
| Structures ajoutées / bassin féminin | `ajouts-test.mjs --rapide` / `femme-test.mjs` |
| Changement de qualité / gestes au doigt | `qualite.mjs` / `gestes.mjs` |
| `sw.js`, `horsligne.js` | `hors-ligne.mjs` |
| Code de géométrie, sans rien déplacer | `geometrie.mjs <nom>` avant et après, puis `--compare` |
| Données seules | `tout.mjs --check` |
| Reste de `src/`, `ui.js` | `smoke.mjs --court` |

CI (`.github/workflows/ci.yml`), à chaque PR : tests Node et `tout.mjs --check` ; tests navigateur seulement si les fichiers
concernés changent (liste dans `outils/choix-tests.mjs`). Pour le reste de `src/`, seulement `smoke.mjs --court`. Toute la suite se lance à la main
(onglet Actions de GitHub, « CI », « Run workflow »), avant une grosse fusion.

## Où trouver le reste

- `.claude/rules/` : règles par sujet, chargées seules quand on lit un fichier concerné.
- `.claude/skills/` : procédures : `structures-ajoutees`, `trajets-nerfs-vaisseaux`, `muscles`, `mouvements`, `contenus-etude`,
  `quiz-revision`, `snc-bassin-feminin`, `rendu-performance`, `geometrie-moteur`.
