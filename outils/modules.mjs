// Liste des modules de src/, et contrôle de leurs noms. La liste est écrite dans sw.js (MODULES, gardés hors ligne) et dans index.html (modulepreload : sans elle, le navigateur
// découvrirait les modules import après import). Un fichier ajouté ou renommé dans src/ n'a donc rien à déclarer.
// Contrôle : une fonction appelée sans être importée ni déclarée dans le fichier ne se verrait qu'au moment de l'appel, dans le navigateur.
//   node outils/modules.mjs [--check]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fichiers, lire } from "./sources.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), liste = fichiers();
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
// ---- Noms appelés : importés, déclarés dans le fichier, ou donnés par le navigateur.
const NAVIGATEUR = new Set("if for while switch catch return typeof await function super import of in async Boolean Number String addEventListener atlasFatal atob clearInterval clearTimeout confirm fetch matchMedia removeEventListener requestAnimationFrame requestIdleCallback setInterval setTimeout".split(" "));
const inconnus = [];
for (const f of liste) {
  const nu = lire(f).replace(/`(?:\\[^]|[^`\\])*`/g, (t) => (t.match(/\$\{[^{}]*\}/g) || []).join(";") || '""').replace(/"(?:\\.|[^"\\\n])*"/g, '""').replace(/\/\*[^]*?\*\/|(?<![:\\/\[])\/\/.*$/gm, "")
    .replace(/(?<=[(,=:!|&>] ?)\/(?![/*])(?:\\.|\[[^\]]*\]|[^/\\\n[])+\/[a-z]*/g, '""');
  for (const n of new Set([...nu.matchAll(/(?<![\w$#\]]|(?<!\.\.)\.|function |new )([A-Za-z_$][\w$]*)\(/g)].map((m) => m[1]))) {
    const e = n.replace(/\$/g, "\\$&");
    if (!NAVIGATEUR.has(n) && !new RegExp(`(function |async )${e}\\(|(?<![.\\w$])${e}\\([^()]*\\) \\{|(?<![.\\w$])${e}(?![\\w$])\\s*(=(?!=)|[,)}\\]])`).test(nu)) inconnus.push(`${f} : ${n}() n'est ni importé ni déclaré`);
  }
}
if (inconnus.length) console.log(inconnus.join("\n"));
process.exit(inconnus.length || perime && process.argv.includes("--check") ? 1 : 0);
