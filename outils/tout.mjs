// Régénère les fichiers produits qui sont périmés, et eux seuls, dans l'ordre où ils dépendent les uns des autres.
//   node outils/tout.mjs            refait ce qui est périmé (rien à faire : quelques secondes)
//   node outils/tout.mjs --check    dit seulement ce qui est périmé (code 1) : n'écrit rien, sans navigateur ni Zig
// Chaque étape est un outil qui sait déjà se vérifier (--check) ; une étape nouvelle s'ajoute à ETAPES, après celles dont elle dépend.
//
// Laissé de côté, à lancer à la main :
// - nerfs et vaisseaux (outils/nerfs, outils/vaisseaux, outils/tubes) : une chaîne à part, voir leurs LISEZMOI ;
// - ce qui part de sources absentes du dépôt : cas.mjs, fiches.mjs, snc/, femme/, muscles/ et hors-os/ (extraction, atlas de référence) ;
// - ce qui écrit dans models/ et lite/ : reliefs/ (il faut Blender) et meninges/ ;
// - stations.mjs et envers.mjs : mesurés dans un navigateur, sans empreinte de leurs sources. À refaire après un changement de
//   outils/stations/source.mjs ou de la géométrie (en tête de chacun) ;
// - un changement du codage dans modeles.mjs ou precalcul.mjs : leur --check ne voit que les sources (modeles.mjs : changer FORMAT).
import fs from "node:fs";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), verifier = process.argv.includes("--check");
// [nom, commande, étapes dont le résultat est lu]. versions.mjs en dernier : il relève l'empreinte des autres fichiers.
const ETAPES = [
  ["attaches", "attaches.cjs", []],
  ["mouvements", "mouvements.mjs --assembler", []],
  ["ajouts", "ajouts.mjs", []],
  ["themes", "themes.cjs", ["ajouts"]],
  // Sans data/topo.json, les coupes sont retirées exprès de l'atlas : ne pas les faire revenir.
  ...(fs.existsSync(path.join(ROOT, "data/topo.json")) ? [["topo", "topo.mjs", ["ajouts"]]] : []),
  ["matieres", "matieres.mjs", ["themes", "topo"]],
  ["moteur", "moteur.mjs", []],
  ["modeles", "modeles.mjs", ["moteur"]],
  ["precalcul", "precalcul.mjs", ["ajouts", "attaches", "moteur", "modeles"]],
  ["muettes", "muettes.mjs", ["precalcul"]],
  ["versions", "versions.mjs", []],
];
const args = (commande) => { const [outil, ...reste] = commande.split(" "); return [path.join(ROOT, "outils", outil), ...reste]; };
// "" si l'étape est à jour, sinon ce que dit l'outil.
const perime = (commande) => new Promise((ok) => {
  const p = spawn(process.execPath, [...args(commande), "--check"], { cwd: ROOT });
  let dit = "";
  for (const s of [p.stdout, p.stderr]) s.setEncoding("utf8").on("data", (t) => (dit += t));
  p.on("close", (code) => ok(code ? dit.trim() || `code ${code}` : ""));
});

// Toutes les vérifications à la fois ; en régénération, celles d'aval sont refaites une fois l'amont à jour.
const debut = await Promise.all(ETAPES.map(([, commande]) => perime(commande)));
if (verifier) {
  debut.filter(Boolean).forEach((dit) => console.log(dit));
  console.log(debut.some(Boolean) ? "\nPérimé. Pour tout refaire dans l'ordre : node outils/tout.mjs" : "Tout est à jour.");
  process.exit(debut.some(Boolean) ? 1 : 0);
}
const rates = new Set();
let refait = 0;
for (const [i, [nom, commande, amont]] of ETAPES.entries()) {
  if (!(refait ? await perime(commande) : debut[i])) continue;
  const attend = amont.filter((a) => rates.has(a));
  if (attend.length) {
    rates.add(nom);
    console.error(`\n${nom} : périmé, mais attend ${attend.join(", ")}.`);
    continue;
  }
  if (nom === "moteur" && spawnSync(process.env.ZIG || "zig", ["version"]).error) {
    rates.add(nom);
    console.error("\nmoteur : outils/moteur.c a changé, il faut Zig 0.17 pour le compiler (https://ziglang.org/download, archive à décompresser), puis\n  ZIG=chemin/zig node outils/tout.mjs");
    continue;
  }
  console.log(`\n== node outils/${commande}`);
  const { status } = spawnSync(process.execPath, args(commande), { cwd: ROOT, stdio: "inherit" }), reste = status ? "" : await perime(commande);
  refait++;
  if (status || reste) {
    rates.add(nom);
    console.error(`${nom} : échec. ${reste}`);
  }
}
console.log(rates.size ? `\nPas à jour : ${[...rates].join(", ")}.` : refait ? "\nTout est à jour." : "Tout était à jour.");
process.exit(rates.size ? 1 : 0);
