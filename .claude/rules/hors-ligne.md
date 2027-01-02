---
paths:
  - "sw.js"
  - "horsligne.js"
  - "manifest.webmanifest"
  - "outils/versions.mjs"
---
# Hors ligne et versions

- `sw.js` : Service worker. Un cache par version mise en ligne pour le code et les données (liste `CORE`, à compléter pour tout nouveau module de la racine, .wasm ou fichier lu au démarrage ; `MODULES`, ceux de `src/`, est écrite par `node outils/modules.mjs`) ; modèles en cache sous leur empreinte ; jamais de mélange de versions.
- `horsligne.js` : Enregistre `sw.js` (https ou localhost), bouton « Garder l'atlas hors ligne », bandeau de nouvelle version (cherchée à l'ouverture et à chaque retour sur la fenêtre, `look`), bouton « Ajouter à l'écran d'accueil » (`install`). `src/` ne le connaît pas.
- `manifest.webmanifest`, `icones/` : Installation comme application ; icônes dessinées par `outils/icones.py`.
- `data/versions.json` (empreintes et tailles) se refait par `node outils/tout.mjs` dès qu'un fichier change dans `models/`, `lite/`, `vendor/`, `draco/`, `data/calculs/` ou `data/modeles/`, ou qu'un fichier est ajouté ou retiré dans `data/`. Sinon les visiteurs gardent l'ancien fichier, et la CI échoue.
- Test : `node outils/hors-ligne.mjs` (jusqu'à 4 minutes). `smoke.mjs` bloque le service worker et ne voit rien de tout cela.
