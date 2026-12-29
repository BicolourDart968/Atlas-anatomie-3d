// Écrit data/versions.json, lu par sw.js : empreinte et taille des fichiers lourds (models, lite, vendor, draco, data/calculs, data/modeles), taille des données à garder
// hors ligne. À relancer dès qu'un de ces fichiers change, est ajouté ou retiré, sinon les visiteurs gardent l'ancien modèle.
//   node outils/versions.mjs            écrit le fichier
//   node outils/versions.mjs --check    échoue s'il n'est plus à jour (smoke.mjs le vérifie aussi)
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "data", "versions.json");
const list = (dir) => fs.readdirSync(path.join(ROOT, dir), { recursive: true, withFileTypes: true }).filter((f) => f.isFile())
  .map((f) => path.relative(ROOT, path.join(f.parentPath, f.name)).replaceAll("\\", "/")).sort();

function compute() {
  const files = {}, data = {};
  for (const f of ["draco", "lite", "models", "vendor", "data/calculs", "data/modeles"].flatMap(list)) {
    let b = fs.readFileSync(path.join(ROOT, f));
    // Fins de ligne de Windows ignorées, comme dans sw.js (heavyHash).
    if (f.endsWith(".js")) b = b.filter((c) => c !== 13);
    files[f] = [b.length, crypto.createHash("sha256").update(b).digest("hex").slice(0, 16)];
  }
  // reliefs.json ne sert qu'aux outils ; trajets, hors-os, nerfs, muscles et vaisseaux-*.json, qu'à eux et si data/calculs manque.
  for (const f of list("data")) if (f.endsWith(".json") && !["data/versions.json", "data/reliefs.json", "data/trajets.json", "data/hors-os.json", "data/nerfs.json", "data/tubes.json", "data/muscles.json", "data/vaisseaux-detaille.json", "data/vaisseaux-fluide.json"].includes(f)) data[f] = fs.statSync(path.join(ROOT, f)).size;
  return { files, data };
}

// Message d'erreur, ou "" si le fichier est à jour. La taille des données n'est qu'annoncée : 10 % d'écart sont tolérés.
export function checkVersions() {
  const now = compute(), old = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : { files: {}, data: {} };
  const sum = (d) => Object.values(d).reduce((a, b) => a + b, 0);
  const diff = [...new Set([...Object.keys(now.files), ...Object.keys(old.files)])].filter((f) => String(now.files[f]) !== String(old.files[f]));
  diff.push(...[...new Set([...Object.keys(now.data), ...Object.keys(old.data)])].filter((f) => !(f in now.data && f in old.data)));
  if (!diff.length && Math.abs(sum(now.data) - sum(old.data)) > sum(now.data) / 10) diff.push("taille des données");
  return diff.length ? `data/versions.json n'est plus à jour (${diff.slice(0, 5).join(", ")}) : lancez node outils/versions.mjs` : "";
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    const e = checkVersions();
    console.log(e || "data/versions.json est à jour.");
    process.exitCode = e ? 1 : 0;
  } else fs.writeFileSync(OUT, JSON.stringify(compute()) + "\n");
}
