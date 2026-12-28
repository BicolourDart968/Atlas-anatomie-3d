# Reprendre deux régions dans une session cloud

Sept points, dans l'ordre. Lire `LISEZMOI.md`, puis `../nerfs/LISEZMOI.md`, puis `notes/<région>.md` : l'état laissé par l'agent précédent.

1. **Machine** (4 cœurs, 16 Go, pas de carte graphique) :
   ```
   mkdir -p outils/node_modules && ln -s /usr/local/lib/node_modules_global/playwright outils/node_modules/playwright
   python3 -m venv /tmp/venv && /tmp/venv/bin/pip install numpy==2.1.3 scipy==1.15.3
   node outils/hors-os/extraire.mjs /tmp/geo "?avant-vaisseaux" detaille skeletal,muscular,nervous,arteries,veins,heart,joints,visceral,fascia,lymphoid
   ```
   L'extraction (environ 1 min) contient les nerfs corrigés de `data/nerfs.json`. Au plus deux calculs lourds à la fois, un par région.
2. **Toutes les régions d'abord** : `deplacements/` n'est pas dans git. Calculer une fois chaque fichier de `regles/` (`refaire.py /tmp/geo <région>`), pour que tes
   vaisseaux se raccordent à des voisins déjà refaits.
3. **Tes deux régions** : la liste des vaisseaux est dans `regions.json` ; tous ont une fiche. `refaire.py`, `mesurer.py --cote lr`, puis **regarder les images**
   (`image.py`, rendu sans carte graphique) sous plusieurs angles, avec les os et les voisins, avant (`--avant`) et après. Corriger les règles et recommencer.
   Un audit vert avec une image laide n'est pas fini : dents de scie, tube écrasé, bout dans le vide, marche à un raccord, traversée d'un os ou d'un cartilage.
4. **Règles** : garder les sources déjà citées. Le texte du cours n'est pas dans le dépôt : une règle nouvelle cite un traité (`A Gray`…), jamais une page de cours.
   Ne jamais desserrer un seuil ; un écart irréductible va dans `limites` avec sa vraie raison.
5. **Fichiers permis** : `regles/<région>.json` et `notes/<région>.md` de tes deux régions. Un défaut du code partagé se décrit dans la note, avec un cas précis ; ne pas
   toucher aux autres régions, à `data/`, ni à `models/` et `lite/`.
6. **Rendre** : commiter souvent (un commit par région au moins, message en français, sans nom de modèle) et pousser sur ta propre branche. Pas de pull request, jamais `main`.
7. **Note finale** par région, 60 lignes au plus : scores avant et après par côté, défauts graves corrigés, ce qui reste et pourquoi, vaisseaux d'une autre région qui gênent,
   structures mal nommées. N'y dire vérifié que ce qui a été mesuré ou regardé.

Les corrections du site (`data/vaisseaux-*.json`, `data/calculs`) se refont à la fin, sur le PC, une fois toutes les régions réunies.
