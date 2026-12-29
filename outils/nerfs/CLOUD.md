# Reprendre un lot de nerfs dans une session cloud

Lire d'abord `LISEZMOI.md`, puis les défauts de ton lot dans `audit-final.md`.

1. **Machine** (4 cœurs, 16 Go, pas de carte graphique) :
   ```
   mkdir -p outils/node_modules && ln -s /usr/local/lib/node_modules_global/playwright outils/node_modules/playwright
   python3 -m venv /tmp/venv && /tmp/venv/bin/pip install numpy==2.1.3 scipy==1.15.3
   node outils/hors-os/extraire.mjs /tmp/geo "?avant-nerfs" detaille skeletal,muscular,nervous,arteries,veins,joints,visceral,fascia
   ```
   Toujours ces huit couches, dans cet ordre : sinon le thoracique long se place à 5 ou 6 mm de l'atlas affiché. Refaire l'extraction après chaque changement de `P3_NERFS` (`calculs.js`).
   Garder une copie de la première extraction et du premier audit : c'est la référence.
2. **Vérifier avant de corriger.** Pour chaque défaut, regarder le nerf en image (`voir.py`) avec ses voisins, des deux côtés, sous deux angles au moins.
   Trois cas : vrai défaut (corriger), règle mal écrite ou mal mesurée (la corriger avec une source, et le dire), limite du modèle (`limite`, avec sa vraie raison).
   Ne jamais desserrer un seuil pour faire passer une règle.
3. **Corriger.** Un nerf en tube se corrige dans `P3_NERFS` (points en mètres, x > 0 des deux côtés ; `{l, r}` pour deux côtés différents), les autres dans
   `data/nerfs.json`, par `corriger.py --nerf` ou `retoucher.py --nerf`. Reprendre tous les morceaux et tous les rameaux du nerf. Diamètres réalistes, sans marche ni pli.
   Os, muscles, vaisseaux et fascias ne bougent pas : s'ils sont en cause, l'écrire dans la note.
4. **Contrôler.** Audit des deux côtés de toutes les régions touchées, comparé à la référence : aucune règle perdue sans raison écrite, ni pour ce nerf ni pour ses
   voisins. Puis regarder le résultat : un nerf qui ondule, fait un crochet, finit dans le vide ou traverse un organe n'est pas fini, même si l'audit est vert.
5. **Fichiers permis** : `calculs.js` (seulement les entrées `P3_NERFS` de ton lot), `data/nerfs.json` (seulement les clés de ton lot, une clé par ligne, triées),
   `outils/nerfs/regles/` (seulement les nerfs de ton lot), `outils/nerfs/notes/<lot>.md`, `outils/nerfs/notes/images/<lot>-*.png`. Ne pas toucher à `data/calculs`, `envers.json`,
   `versions.json`, `audit-final.md`, `models/`, `lite/` : ils se refont à la fin, sur le PC.
6. **Rendre.** Un commit par nerf, réversible seul, message en français. Pousser sur ta propre branche ; pas de pull request, jamais `main`.
7. **Note** `notes/<lot>.md`, 60 lignes au plus : clés modifiées, scores avant et après, ce qui était un vrai défaut ou non, ce qui reste et pourquoi. N'y dire vérifié que ce qui
   a été mesuré ou regardé. Joindre 2 à 6 images avant/après des nerfs corrigés.

**Signal de fin** : quand tout est poussé et la note écrite, et seulement alors, pousser le même commit sur la branche signal de la consigne.

## Lots

- `tete-cou` : IX des deux côtés (jugulaire interne, carotide externe, passage entre les deux carotides), VII (veine rétromandibulaire, masséter), grand auriculaire (derrière la
  jugulaire externe), XI (jugulaire, digastrique), laryngé supérieur, XII, III, V1 et V2, rameau méningé du maxillaire.
- `cou-thorax` : vague des deux côtés (le droit d'abord : gaine carotidienne, devant la subclavière, contre la trachée, derrière l'œsophage, traversée du diaphragme), phréniques,
  tronc sympathique, supraclaviculaires, intercostaux (morceaux sans attache).
- `membre-sup` : médian des deux côtés (croisement devant l'artère brachiale, fléchisseurs), rameaux digitaux palmaires de l'ulnaire droit (nerf médial du petit doigt absent ?), racines
  C8 et T1 au-dessus de la première côte, C5-C6 entre les scalènes, suprascapulaire, radial, cutané médial du bras, interosseux antérieur droit, ulnaire droit, thoracique long. Le M du plexus doit rester bien visible.
- `membre-inf` : sciatique droit (trou de 6 mm avant le tibial), tibial (côté médial de l'artère poplitée), saphène et ses rameaux cruraux (semi-tendineux, grande saphène), fémoral
  (racine L2, triangle fémoral), fibulaire profond, ilio-inguinal.
