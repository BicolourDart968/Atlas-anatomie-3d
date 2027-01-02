// Liste des modules de src/, écrite dans sw.js (MODULES, gardés hors ligne) et dans index.html (modulepreload : sans elle, le navigateur
// découvrirait les modules import après import). Un fichier ajouté ou renommé dans src/ n'a donc rien à déclarer.
//   node outils/modules.mjs [--check]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fichiers } from "./sources.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), liste = fichiers().filter((f) => f.startsWith("src/"));
const CIBLES = [
  ["sw.js", /^const MODULES = .*$/m, `const MODULES = ${JSON.stringify(liste).replaceAll(",", ", ")}; // outils/modules.mjs`],
  ["index.html", /^\[.*\]\.forEach\(function \(f\) \{ early\("modulepreload", "src\/" \+ f\); \}\);.*$/m,
    `${JSON.stringify(liste.map((f) => f.slice(4))).replaceAll(",", ", ")}.forEach(function (f) { early("modulepreload", "src/" + f); }); // outils/modules.mjs`],
];
let perime = false;
for (const [f, ligne, voulu] of CIBLES) {
  const p = path.join(ROOT, f), texte = fs.readFileSync(p, "utf8"), m = ligne.exec(texte);
  if (!m) throw new Error(`${f} : la ligne de la liste des modules a disparu`);
  if (m[0].replace(/\r$/, "") === voulu) continue;
  perime = true;
  if (process.argv.includes("--check")) console.log(`${f} : la liste des modules de src/ n'est pas à jour, lancez node outils/modules.mjs`);
  else fs.writeFileSync(p, texte.replace(ligne, () => voulu)), console.log(`${f} : ${liste.length} modules`);
}
process.exit(perime && process.argv.includes("--check") ? 1 : 0);
