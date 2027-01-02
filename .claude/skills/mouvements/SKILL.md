---
name: mouvements
description: Ajouter ou corriger un mouvement du mode Mouvement (axe, amplitude, segments, moteurs, synergistes, antagonistes) dans outils/mouvements/<région>.json et data/mouvements.json.
---
# Mouvements

Le code du mode est dans `src/modes/mouvement*.js` ; ici, ses données.

- **`data/mouvements.json`** : 53 mouvements, dont 10 d'origine écrits à la main dans ce fichier et 43 venus de `outils/mouvements/<région>.json` (lignes qui commencent par `{"src":`, **à ne pas modifier ici** : corriger le fichier de la région puis lancer `node outils/mouvements.mjs --assembler`, ou `node outils/tout.mjs`). Un mouvement : `{id, zone, fr, articulation, amplitude, phases, region (groupes affichés), moteurs, synergistes, antagonistes}`, avec soit `os` + `axe` (un seul bloc, plus `secondaire` pour la rotule), soit `segments[]` (chaîne d'os, chacun avec son axe). Facultatifs : `aussi` (muscles qui aident, ni colorés ni mesurés : cités « aide » dans la fiche, jamais comptés faux), `discute` (rôle faible ou contredit : ni cité, ni compté, ni proposé comme fausse réponse), `bilateral`, `tendus`, `fixes`, `droits`, `origines`, `terminaisons`, `vue`, `cadre`, `unite` ; dans un segment `chair`, `direct`, `torsion`, `glisse`, `facteur`, `parent`, `debut`. Format complet, méthode et pièges : `outils/mouvements/LISEZMOI.md`. Limites : `COUVERTURE.md`.
- **Mouvement bilatéral** : un moteur ou synergiste montré d'un seul côté, dont l'autre côté est dans `aussi`, s'affiche « des deux côtés ».

```
node outils/mouvements.mjs <région> [id…] --profil   # sens des muscles, axes, pénétrations, images
node outils/mouvements.mjs --assembler               # réécrit la partie « régions » de data/mouvements.json
```
