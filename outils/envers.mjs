// Surfaces ouvertes : les structures qu'on ne peut pas dessiner sans leurs faces arrière (feuillets fins, capsules, vaisseaux coupés, maillages
// retournés). app.js ne dessine pas l'envers des vaisseaux, nerfs, viscères et ligaments pendant le mouvement (atlas.fx.envers), sauf le leur.
//   node outils/geometrie.mjs envers && node outils/geometrie.mjs envers-d --detaille     la géométrie finale des deux qualités
//   node outils/envers.mjs envers envers-d       écrit data/envers.json (4 minutes, sans navigateur), puis lancer outils/versions.mjs
// Chaque structure est dessinée seule, en projection, depuis 48 directions (24 et leurs opposées), avec tous ses triangles puis avec ceux de
// la vue de loin. Un point est faux si la surface la plus proche montre son envers et qu'aucune face avant n'est juste derrière (EPS) : c'est là
// que l'image change. La structure entre dans la liste si, dans la pire vue, les points faux dépassent une part de sa silhouette ET une aire en
// mm², ou une grande aire à eux seuls (PRES : tous les triangles ; LOIN : ceux de la vue de loin). --tout affiche les mesures de chacune.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as moteur from "../moteur.js";
import { FAR_CELL, FAR_THIN } from "../calculs.js";
import { mergeIndex } from "../ajouts.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), CAP = path.join(ROOT, "outils", "captures");
const PRES = [0.05, 10, 60], LOIN = [0.1, 20, 100], EPS = 0.0004, VUES = 24, FIN = 0.00025, COTE = 500;
const TYPES = { Float32Array, Int16Array, Int8Array, Uint8Array, Uint16Array, Uint32Array };
const json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
await moteur.start(await WebAssembly.compile(fs.readFileSync(path.join(ROOT, "moteur.wasm"))));
const index = json("data/index.json");
mergeIndex(index, json("data/ajouts.json"));
const layerOf = new Map(index.structs.map(([id, , , s]) => [id, index.systems[s].key]));

const S = COTE + 4, near = new Float32Array(S * S), nearF = new Float32Array(S * S), far = new Float32Array(S * S), farF = new Float32Array(S * S);
// Pire vue : part de la silhouette fausse, et aire fausse (mm²).
function worst(pos, idx, pixel, eps) {
  const box = [1 / 0, 1 / 0, 1 / 0, -1 / 0, -1 / 0, -1 / 0];
  for (const v of idx) for (let k = 0; k < 3; k++) { const x = pos[v * 3 + k]; if (x < box[k]) box[k] = x; if (x > box[k + 3]) box[k + 3] = x; }
  const c = [0, 1, 2].map((k) => (box[k] + box[k + 3]) / 2), r = Math.hypot(box[3] - box[0], box[4] - box[1], box[5] - box[2]) / 2, px = Math.max(pixel, (2 * r) / COTE);
  const W = Math.min(S, Math.ceil((2 * r) / px) + 3), H = W / 2, out = { part: 0, aire: 0 }, P = new Float32Array(pos.length);
  for (let d = 0; d < VUES; d++) {
    // Une demi-sphère de directions ; chacune donne aussi la vue opposée (les points les plus loin, faces inversées).
    const z = (d + 0.5) / VUES, a = d * 2.399963, q = Math.sqrt(1 - z * z), D = [q * Math.cos(a), z, q * Math.sin(a)], n = Math.hypot(D[0], D[2]);
    const U = [D[2] / n, 0, -D[0] / n], V = [D[1] * U[2], D[2] * U[0] - D[0] * U[2], -D[1] * U[0]]; // V = D x U ; U x V = D : D va vers l'œil
    for (let i = 0; i < pos.length; i += 3) {
      const x = pos[i] - c[0], y = pos[i + 1] - c[1], w = pos[i + 2] - c[2];
      P[i] = (x * U[0] + w * U[2]) / px + H;
      P[i + 1] = (x * V[0] + y * V[1] + w * V[2]) / px + H;
      P[i + 2] = x * D[0] + y * D[1] + w * D[2];
    }
    const N = W * W;
    near.fill(-1e9, 0, N); nearF.fill(-1e9, 0, N); far.fill(1e9, 0, N); farF.fill(1e9, 0, N);
    for (let t = 0; t < idx.length; t += 3) {
      const A = idx[t] * 3, B = idx[t + 1] * 3, C = idx[t + 2] * 3, ax = P[A], ay = P[A + 1], bx = P[B], by = P[B + 1], cx = P[C], cy = P[C + 1];
      const s = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
      if (!s) continue;
      const x0 = Math.ceil(Math.min(ax, bx, cx)), x1 = Math.floor(Math.max(ax, bx, cx)), y0 = Math.ceil(Math.min(ay, by, cy)), y1 = Math.floor(Math.max(ay, by, cy));
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        const wb = ((x - ax) * (cy - ay) - (y - ay) * (cx - ax)) / s, wc = ((bx - ax) * (y - ay) - (by - ay) * (x - ax)) / s;
        if (wb < 0 || wc < 0 || wb + wc > 1) continue;
        const h = P[A + 2] * (1 - wb - wc) + P[B + 2] * wb + P[C + 2] * wc, k = y * W + x;
        if (h > near[k]) near[k] = h;
        if (h < far[k]) far[k] = h;
        if (s > 0) { if (h > nearF[k]) nearF[k] = h; } else if (h < farF[k]) farF[k] = h;
      }
    }
    let all = 0, f1 = 0, f2 = 0;
    for (let k = 0; k < N; k++) if (near[k] > -1e8) { all++; if (near[k] - nearF[k] > eps) f1++; if (farF[k] - far[k] > eps) f2++; }
    const f = Math.max(f1, f2);
    if (all) { out.part = Math.max(out.part, f / all); out.aire = Math.max(out.aire, f * px * px * 1e6); }
  }
  return out;
}

const [a, ...more] = process.argv.slice(2).filter((x) => !x.startsWith("--")), found = new Map();
for (const name of [a, ...more]) {
  const bin = fs.readFileSync(path.join(CAP, `geo-${name}.bin`));
  let o = 0, tris = 0, kept = 0, n = 0;
  for (const [id, parts] of JSON.parse(fs.readFileSync(path.join(CAP, `geo-${name}.json`), "utf8"))) {
    const g = {};
    for (const [k, T, l] of parts) { g[k] = new TYPES[T](Uint8Array.from(bin.subarray(o, o + l)).buffer); o += l; }
    const layer = layerOf.get(id);
    if (/^(skeletal|muscular|fascia)$/.test(layer) || id === "Linea alba") continue;
    const idx = Uint32Array.from(g.index), cell = FAR_THIN[layer] || FAR_CELL;
    const p = worst(g.position, idx, FIN, EPS);
    const loin = moteur.farTriangles(g.position, g.normal, idx, 0, g.position.length / 3, 0, idx.length, cell, cell === FAR_CELL ? 0.001 : 0.0015).slice();
    const l = loin.length ? worst(g.position, loin, 0.001, 0.002) : { part: 0, aire: 0 };
    const open = (x, [part, aire, grande]) => (x.part > part && x.aire > aire) || x.aire > grande;
    n++;
    tris += idx.length / 3;
    if (process.argv.includes("--tout")) console.log([name, layer, idx.length / 3, p.part.toFixed(3), p.aire.toFixed(1), l.part.toFixed(3), l.aire.toFixed(1), id].join("\t"));
    if (open(p, PRES) || open(l, LOIN)) { found.set(id, layer); kept += idx.length / 3; }
  }
  console.error(`${name} : ${n} structures, ${tris} triangles, dont ${((100 * kept) / tris).toFixed(1)} % gardent leur envers`);
}
fs.writeFileSync(path.join(ROOT, "data", "envers.json"), JSON.stringify([...found.keys()].sort()) + "\n");
console.error(`data/envers.json : ${found.size} structures`);
