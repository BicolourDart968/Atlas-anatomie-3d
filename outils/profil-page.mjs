// Flame graph (page HTML autonome) des rapports écrits par profil.mjs.
//   node outils/profil-page.mjs <nom> [nom…]     lit outils/captures/profil-<nom>.json, écrit outils/captures/flamegraph.html
//   nom=Titre@chemin/app.js                      titre de la mesure, et l'app.js qu'elle a mesuré s'il a changé depuis
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), OUT = path.join(HERE, "captures");
// app.js et les modules qui en sont sortis, lus à côté de lui (un app.js d'avant le découpage n'en a pas).
const MODULES = ["app.js", "mouvement.js", "examens.js", "cas.js"];
let src = {};
const readSrc = (file = path.join(HERE, "..", "app.js")) => {
  for (const m of MODULES) {
    const f = m === "app.js" ? file : path.join(path.dirname(file), m);
    src[m] = m === "app.js" || fs.existsSync(f) ? fs.readFileSync(f, "utf8").split("\n") : [];
  }
};

// Noms lisibles des fonctions minifiées de vendor/three.bundle.js (fichier figé), par ligne:colonne.
const THREE = {
  "3826:27587": "WebGLRenderer.render", "3826:30351": "renderScene", "3826:32054": "renderObjects", "3826:32277": "renderObject", "3826:24457": "renderBufferDirect",
  "3826:35259": "setProgram", "3774:297": "WebGLProgram.getUniforms", "3767:284": "édition de liens du shader", "3826:29292": "projectObject",
  "3827:51231": "computeBoundsTree", "3827:16996": "new MeshBVH", "3827:3980": "BVH partition", "3827:6355": "BVH bornes", "3827:7233": "BVH splitNode", "3827:46487": "BVH bornes des triangles",
  "3573:13755": "VAO setup", "3826:125714": "raycast intersect", "3827:51333": "acceleratedRaycast",
};
// Une fonction anonyme prend le nom de la déclaration de premier niveau qui la contient.
const owner = (file, line) => {
  for (let k = line - 1; k >= 0; k--) {
    const m = /^(?:async )?function (\w+)|^(?:var|let|const) (\w+)|^  (\w+) = /.exec(src[file][k] || "");
    if (m) return m[1] || m[2] || m[3];
  }
  return file;
};
const label = (n) => {
  if (n === "(program)") return "natif (navigateur, pilote graphique)";
  if (n === "(garbage collector)") return "ramasse-miettes";
  let m = /^(.*) ((?:app|mouvement|examens|cas)\.js):(\d+)$/.exec(n);
  if (m) return m[1] === "(anonyme)" ? `${owner(m[2], +m[3])} › anonyme :${m[3]}` : `${m[1]} :${m[3]}`;
  m = /^(.*) three\.bundle\.js:(\d+:\d+)$/.exec(n);
  return m ? THREE[m[2]] || `${m[1]} (three)` : n;
};
export const CATS = [
  ["fix", "Corrections anatomiques"], ["geo", "Assemblage des couches"], ["ten", "Fibres et tendons"], ["bvh", "Arbres de toucher (BVH)"], ["sha", "Compilation des shaders"],
  ["ren", "Rendu (côté processeur)"], ["mou", "Mode Mouvement"], ["cou", "Coupe du cerveau"], ["gc", "Ramasse-miettes"], ["nat", "Navigateur et pilote"], ["aut", "Autre"],
];
const catOf = (n, up) => {
  if (n === "(garbage collector)") return "gc";
  if (/^(getProgramInfoLog|linkProgram|compileShader)|3774:297$|3767:284$/.test(n)) return "sha";
  if (up !== "aut" && up !== "ren") return up;
  if (n === "(program)") return "nat";
  const m = /^(\S+) ((?:app|mouvement|examens|cas)\.js):(\d+)$/.exec(n);
  if (!m) return up;
  const f = m[1] === "(anonyme)" || m[1] === "step" ? owner(m[2], +m[3]) : m[1];
  if (/^(applyPhase|fix|part|p1|p2|p3|p4)/.test(f)) return "fix";
  if (/^(applyTendonWeights|tendonRounds)$/.test(f)) return "ten";
  if (/^(ingest|chunkSpec|chunkFinish|buildChunk|loadModelFile|addedBuild)/.test(f)) return "geo";
  if (/^bv(Run|Warm)/.test(f)) return "bvh";
  if (/^shaderWarm/.test(f)) return "sha";
  if (f === "cutDraw") return "cou";
  if (/^motion|^enterMotion/.test(f)) return "mou";
  if (f === "frame") return "ren";
  return up;
};
// {n, v, s, c} de profil.mjs -> [nom, µs, catégorie, enfants], sans les branches trop fines pour se voir.
const build = (t, up, min, cats) => {
  const k = catOf(t.n, up);
  cats[k] = (cats[k] || 0) + t.s;
  const kids = t.c.map((x) => build(x, k, min, cats)).filter((x) => x[1] >= min);
  return kids.length ? [label(t.n), t.v, k, kids] : [label(t.n), t.v, k];
};

export function writePage(reports, file) {
  const data = reports.map((r) => {
    readSrc(r.app);
    const phases = r.phases.map((p) => {
      const cats = {}, tree = p.main.c.map((x) => build(x, "aut", Math.max(400, p.main.v / 700), cats));
      return { l: p.label, ready: Math.round(p.ready), done: Math.round(p.done), busy: Math.round(p.busy), longest: Math.round(p.longest), blocking: Math.round(p.blocking), workers: Math.round(p.workerBusy), v: p.main.v, cats, tree };
    });
    const gpus = r.gpus.map((g) => ({ l: g.label, tris: g.fixe.tris, calls: g.fixe.calls, ms: +g.mouvement.passes.reduce((a, b) => a + b, 0).toFixed(1) }));
    return { name: r.name, title: r.title, quality: r.quality, cpu: r.cpu, card: r.card, fixes: r.fixes.slice(0, 12), fixTotal: r.fixes.reduce((a, x) => a + x[1], 0), gpus, phases };
  });
  const json = JSON.stringify({ cats: CATS, data }).replace(/</g, "\\u003c");
  fs.writeFileSync(file, fs.readFileSync(path.join(HERE, "profil-page.html"), "utf8").replace("/*DONNEES*/", () => json));
  return data;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const data = writePage(process.argv.slice(2).map((arg) => {
    const [n, more = ""] = arg.split("="), [title, app] = more.split("@");
    return { ...JSON.parse(fs.readFileSync(path.join(OUT, `profil-${n}.json`))), title, app };
  }), path.join(OUT, "flamegraph.html"));
  for (const r of data) {
    const sum = {};
    for (const p of r.phases) for (const k in p.cats) sum[k] = (sum[k] || 0) + p.cats[k];
    console.log(`\n${r.name} (${r.quality}, processeur ×${r.cpu}) corrections ${r.fixTotal} ms`);
    for (const [k, l] of CATS) if (sum[k]) console.log(`  ${(sum[k] / 1000).toFixed(0).padStart(6)} ms  ${l}`);
    for (const p of r.phases) console.log(`    ${p.l.padEnd(32)} fini ${p.done}  occupé ${p.busy}  max ${p.longest}  ` + CATS.filter(([k]) => p.cats[k] > 30000).map(([k]) => k + " " + (p.cats[k] / 1000).toFixed(0)).join("  "));
  }
}
