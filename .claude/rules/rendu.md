---
paths:
  - "src/rendu/**"
  - "visibles.js"
  - "entre.js"
  - "outils/mesure-page.js"
  - "outils/mesure.mjs"
---
# Options de rendu en mouvement

Contexte, autres réglages et mesures : skill `rendu-performance`.

- `entre.js` : Images intermédiaires pendant le mouvement (`atlas.fx.entre`, inactif par défaut, tactile seulement ; `true` ou 2 à 4 tranches), lu seulement quand on l'active : géométrie dessinée sur plusieurs images, dernière image complète reprojetée d'après sa profondeur à chaque image affichée. Appelé par une ligne d'`aoDraw` ; ses passes d'ombre et de lissage sont `aoShade` (`src/rendu/image.js`) : un changement de la fin d'`aoDraw` doit y être reporté. `atlas.fx.entreS` : état.
- **Ne dessiner que ce qui se voit** (`visibles.js`, chargé seulement par `atlas.fx.vus = true` ; actif en Détaillée, inactif en Fluide, tactile) : en mouvement, de près, un worker dessine une petite image de profondeur avec la vue de loin (`seen` de `moteur.c`) et la page ne dessine que les structures qui peuvent se voir. Toute réponse est jetée à chaque `updateChunks` (`vus.renew`) ; sans réponse valable, ou dans un mode qui déplace ou coupe (`idle`), tout est dessiné. Un nouveau mode de ce genre s'ajoute à `idle`. `atlas.fx.vusEtat` : chiffres. `atlas.fx.vusLoin` (Détaillée) : aussi quand tout le corps est en vue de loin.
- Un nouvel interrupteur d'`atlas.fx` s'ajoute à `SWITCHES` de la page de mesure (`outils/mesure-page.js`).
