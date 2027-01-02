# Viscères

Deux choses, séparées :

- **La matière** : `organes.js` donne à chaque organe un tissu et une couleur, et contient le shader. Le grain vient de deux petites textures de
  bruit en trois dimensions, faites par un worker (tâche `tissus` de `calculs.js`). Sur un organe creux il suit l'axe de l'organe
  (`data/axes-visceres.json`), sur un organe plein la place dans le corps. Une ligne de `TISSUES` règle un tissu, une ligne d'`ORGANS` un organe.
- **La forme** : `generer.py` redessine les organes trop grossiers et écrit `data/visceres.json`. Les modèles d'origine ne changent pas.

| Organe | Ce qui est fait |
|---|---|
| Jéjunum | balayé de nouveau le long de son axe, plis légers, anses écartées les unes des autres |
| Grand omentum | tablier refait : épaisseur, lobules de graisse, vaisseaux épiploïques, quelques jours, bord festonné ; il épouse les anses |
| Reins, rate, pancréas | subdivisés, légère lobulation |
| Estomac, petit omentum, mésocôlon | poussés hors du foie, de la rate et du pancréas |
| Vésicule, vessie, duodénum, langue, glandes, testicules | subdivisés une fois, ouvertures fermées |

Le dessin des vaisseaux de l'omentum et de ses jours est inventé (tirage fixe) : il donne l'aspect, pas un trajet à apprendre.

```
ORIGINE=1 node outils/hors-os/extraire.mjs DOSSIER "" detaille visceral,lymphoid,heart
python outils/visceres/generer.py DOSSIER      # data/visceres.json, data/axes-visceres.json, data/index.json (numpy, scipy)
node outils/tout.mjs
node outils/visceres/voir.mjs essai --vues omentum,reins [--fluide]      # captures dans outils/captures/visceres/
```

- `outils/snc/generer.py` réécrit `snc.replaced` et la liste des fichiers de `data/index.json` : relancer ensuite `generer.py` d'ici.
- Une forme changée demande de refaire `data/envers.json` (skill `structures-ajoutees`).
- En Fluide, `outils/modeles.mjs` allège `visceres` (écart permis : 0,15 mm).
