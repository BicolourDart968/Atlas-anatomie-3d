---
paths:
  - "index.html"
  - "ui.js"
---
# Interface

- `index.html` : Tout le HTML et le CSS. Le script en tête choisit la qualité (`window.atlasQuality`) et demande d'un coup les fichiers de la première image : y ajouter tout nouveau fichier lu au démarrage. Les panneaux (`#sheet`, `#quiz`, `#exam`, `#quizMenu`, `#motion`, `#progress`, `#mastery`…) existent dès le départ, `app.js` les remplit et bascule `hidden`.
- `ui.js` : Coquille d'interface : trois destinations, Explorer / Réviser / Mouvement (`body[data-mode]` vaut aussi `quiz` et `exam` : navigation et couches effacées, seule sortie `#modeQuit`), menu « Réviser » (`#quizMenu`, réglages de l'examen en seconde page), poignée de la fiche, menus, vues, raccourcis, regroupement des couches. Ne remplace jamais les handlers d'`app.js` : lit le DOM et clique sur ses boutons.
- `ui.js` ne remplace pas les handlers d'`app.js`.
- Interface neutre : la couleur est réservée aux structures (pastilles des couches, sélection, rôles des muscles). Un bouton actif ou principal est clair sur sombre (`--solid`), jamais orange. Une commande qui ne sert que dans un état donné (annuler, réafficher, écarter, coupe) va dans `#ctx` et disparaît hors de cet état.
- Licences à garder citées dans `index.html` et le README : BodyParts3D CC BY 4.0 (d'origine CC BY-SA 2.1 JP), Z-Anatomy CC BY-SA 4.0, Wikipédia CC BY-SA.
- `polices/`, `LICENCES/` : IBM Plex Sans servie par l'atlas (aucun service extérieur) ; licences des logiciels et de la police.
- « Retour » (`backSync`, `backClose` d'`ui.js`) ferme ce qui est ouvert : un nouveau panneau ou mode s'ajoute à `isOpen` et `backClose`. Un nouvel écran de question appelle `freshScreen()` (`// ---- Double taps`). `atlasFatal(texte)` (`index.html`) : ce qui arrête l'atlas.
