// Le code du site écrit à la main et qui dessine l'atlas : app.js et les modules voisins, et tout src/. Les outils qui y cherchent une
// fonction ou une constante passent par ici, pour ne pas dépendre du fichier où elle est rangée.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
// Chemins depuis la racine, avec des « / », dans l'ordre alphabétique.
export const fichiers = (racine = ROOT) => [
  ...["app.js", "mouvement.js", "examens.js", "cas.js"].filter((f) => fs.existsSync(path.join(racine, f))),
  ...(fs.existsSync(path.join(racine, "src")) ? fs.readdirSync(path.join(racine, "src"), { recursive: true }) : [])
    .map((f) => "src/" + f.replaceAll("\\", "/")).filter((f) => f.endsWith(".js")).sort(),
];
export const lire = (f, racine = ROOT) => fs.readFileSync(path.join(racine, f), "utf8").replace(/\r/g, "");
export const code = (garder = () => true) => fichiers().filter(garder).map((f) => lire(f)).join("\n");
