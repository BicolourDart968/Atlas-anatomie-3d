---
name: contenus-etude
description: Ajouter ou corriger un contenu d'étude - coupe à dessiner (outils/topo), station de l'examen chronométré (outils/stations), cas clinique (cas.json), QCM (qcm.json), fiche de structure (data/fiches).
---
# Contenus d'étude

## Coupes à dessiner

Retirés le 31 décembre 2026 pour une question de droits, les coupes (`data/topo.json`, `outils/topo/coupes/`, `plans.json`) sont revenues à la demande de Maxime le 1er janvier 2027, puis les questions de l'examen chronométré (`data/stations.json`, `outils/stations/source.mjs`) et les QCM adaptés d'annales le 2 janvier. Le réglage « Contenus affichés » les cache. Le code des deux modes reste même sans leurs fichiers ; `matieres.mjs` remet leur entrée dans le menu dès que leur fichier est présent. Aucun document de cours, photo ou annale dans le dépôt (`*.pdf` est ignoré par git).

Les coupes sont des schémas composés à la main, dans la disposition, les couleurs et les sigles du cours : une coupe du modèle 3D n'a ni les fascias, ni les bourses, ni les branches demandées (essayé, abandonné). Une coupe = un fichier de `outils/topo/coupes/`, un élément par ligne (nom, dessin, rapport en une phrase) ; format en tête de `outils/topo.mjs`. Rien ne s'y dessine sans nom ni rapport. Ne pas mettre les photos du tableau dans le dépôt. `outils/topo/plans.json` : plan de coupe et structures montrés par « Voir en 3D ».

```
node outils/topo.mjs                       # refait data/topo.json ; dit un nom inconnu ou un dessin illisible
node outils/topo/voir.mjs <dossier> genou  # image d'une coupe, ou de toutes (2 s)
node outils/tout.mjs                       # coupe ajoutée : son nombre dans « Réviser » (matieres.mjs), versions
node outils/topo-test.mjs telephone        # données et exercices ; sans argument : aussi le bureau
```

## Examen chronométré

Questions et réponses dans `outils/stations/source.mjs`. Après un changement, ou si la géométrie change : `node outils/stations.mjs` (`--voir` pour les images), puis `node outils/tout.mjs`. Test : `node outils/examen-chrono-test.mjs`.

## Cas cliniques

`node outils/cas.mjs <dossier>` valide les cas et écrit `data/cas.json` (format en tête de l'outil), puis `node outils/tout.mjs`. Un nom anglais changé dans `index.json` : le relancer, il vérifie chaque nom.

## QCM

`data/qcm.json`, à compléter à la main, format en tête de `outils/coupes-qcm.mjs`, qui est aussi le test. Une question tirée d'annales le dit dans sa `ref` : le réglage « Contenus affichés » s'en sert. Puis `node outils/tout.mjs`.

## Fiches

- **`data/fiches/<desc>.json`** : `{nomAnglais: {s, r, f, v, c}}`, fiche en français (situation, rapports, fonction, vascularisation et innervation, clinique), un fichier par fichier de `data/desc`, `s` au minimum. Rédigées par IA, assemblées par `node outils/fiches.mjs <dossier des lots>`, qui reconstruit tout le dossier : ne pas le relancer avec des lots incomplets. Chargées à l'ouverture d'une fiche (`showFiche`).
