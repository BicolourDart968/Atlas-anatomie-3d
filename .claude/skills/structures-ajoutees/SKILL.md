---
name: structures-ajoutees
description: Ajouter ou corriger une structure absente des modèles (nerf, vaisseau, muscle, ligament de outils/ajouts/ et data/ajouts.json), ou refaire data/envers.json quand la forme d'une structure change.
---
# Ajouter ou corriger une structure

Lire `outils/ajouts/LISEZMOI.md` (format, pièges). Modifier `outils/ajouts/<région>.json` (`basmembre`, `cou`, `membres`, `phrenique`, `teteco`, `tronc`), puis :

```
node outils/ajouts-mesure.mjs <région>   # mesure contre la géométrie, les deux côtés, les deux qualités
node outils/ajouts-voir.mjs <région> <mot>   # captures à regarder
node outils/tout.mjs                     # refait data/ajouts.json, data/calculs, les chapitres et les versions
node outils/ajouts-test.mjs --rapide     # recherche, fiche, isolement, groupe, quiz ; sans --rapide : aussi le coût
```

- Les muscles et les nerfs entrent seuls dans les chapitres, par leur groupe ; les artères, veines, conduits et ligaments s'écrivent dans `AJOUTER` de `themes.cjs`.
- Si `src/geometrie/`, `data/index.json` ou `data/trajets.json` déplacent la géométrie d'origine, relancer `node outils/ajouts-mesure.mjs tout`.
- Structures ajoutées (`// ---- Added structures`) : `addedMerge`, `addedBuild`, `addedColor`. `?ajouts=cou,tronc` dans l'URL lit les sources de ces régions, `?ajouts=` n'en charge aucune.

## Surfaces ouvertes (data/envers.json), hors de tout.mjs

- Une structure ajoutée ou dont la forme change (vaisseau, nerf, viscère, ligament) : refaire `data/envers.json` (deux relevés de `geometrie.mjs`, puis `node outils/envers.mjs`, en tête de l'outil), sinon elle peut montrer un trou pendant le mouvement.
