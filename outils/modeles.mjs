// Modèles de la qualité Fluide dans le format de l'atlas : data/modeles/<nom>.bin, lus par app.js (« Model files ») et décodés dans les workers par
// moteur.c (mesh). Même géométrie que lite/ (ou models/ pour les couches sans version légère, data/ pour les structures reconstruites), au bit près : l'outil décode chaque fichier et le
// compare à ce que donne Draco. Plus petit que le JSON d'origine, et bien plus vite décodé sur un téléphone.
//   node outils/modeles.mjs            refait les fichiers, puis data/versions.json (moins d'une minute)
//   node outils/modeles.mjs --check    échoue si un modèle ou le format a changé depuis (smoke.mjs le vérifie aussi)
//
// Format : « ATM1 », longueur de l'en-tête (u32), en-tête JSON {source, used, materials, nodes, meshes}, modèles de départ du codeur (un octet
// chacun, 105 par ensemble de `used`), zéros jusqu'à un multiple de 4, nombres (f32 : 10 par nœud, translation, rotation, échelle ; 14 par morceau,
// origine et pas des positions, des normales, boîte), puis une suite d'octets par morceau. materials : [nom, r, g, b] ; nodes : [structure, maillage], et
// le placement en double précision s'il le faut ;
// meshes : morceaux [matériau, what, sommets, indices, octets]. Le codage d'un morceau est décrit dans moteur.c.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import * as moteur from "../moteur.js";
import { readModel } from "../calculs.js";
import { alleger } from "./alleger.mjs";
import { Codeur, SET } from "./precalcul.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, ".."), OUT = process.env.MODELES || path.join(ROOT, "data", "modeles");
const FORMAT = "1", SETS = 54, POS = 0, NOR = 15, REL = 30, VERT = 45, BITS = 52;
const f32 = Math.fround;
// Couches sans version légère dans lite/ et trop lourdes pour un téléphone : distance permise à la surface d'origine, en mètres.
const ALLEGER = { insertions: 1e-4, visceres: 1.5e-4 };

// Les modèles que charge la qualité Fluide : la version de lite/ s'il y en a une. Ceux de data/ (snc, écrits par outils/snc/generer.py ;
// visceres, par outils/visceres/generer.py ; bassin, le bassin féminin, par outils/femme/generer.py) sont
// en glTF sans Draco.
const modeles = () => JSON.parse(fs.readFileSync(path.join(ROOT, "data/index.json"), "utf8")).files.concat("../data/bassin.glb").map((f) => {
  const nom = f.replace(/^.*\//, "").replace(".glb", ""), lite = `lite/${nom}.json`;
  return { nom, src: f.includes("/") ? `data/${nom}.json` : fs.existsSync(path.join(ROOT, lite)) ? lite : `models/${nom}.json` };
});
// Les formes que data/snc.json et data/visceres.json refont (snc.replaced dans data/index.json) ne sont plus lues dans leur ancien fichier : elles n'y restent pas.
const index = () => JSON.parse(fs.readFileSync(path.join(ROOT, "data/index.json"), "utf8"));
const retires = (nom) => {
  const { files, snc } = index(), k = files.findIndex((f) => f.replace(/^.*\//, "").replace(".glb", "") === nom);
  return Object.keys(snc.replaced ?? {}).filter((id) => snc.replaced[id][1] === k).sort();
};
function elaguer(m, ids) {
  const g = m.g, garde = g.nodes.filter((n) => !ids.includes(n.extras.zid)), num = [...new Set(garde.map((n) => n.mesh))].sort((a, b) => a - b);
  g.nodes = garde.map((n) => ({ ...n, mesh: num.indexOf(n.mesh) }));
  g.meshes = num.map((k) => g.meshes[k]);
  m.meshes = num.map((k) => m.meshes[k]);
}
const empreinte = (b, nom) => crypto.createHash("sha256").update(FORMAT + (ALLEGER[nom] ?? "") + retires(nom).join()).update(b).digest("hex").slice(0, 16);
export function modelesCheck() {
  for (const { nom, src } of modeles()) {
    const f = path.join(OUT, nom + ".bin"), b = fs.existsSync(f) && fs.readFileSync(f);
    if (!b || JSON.parse(b.subarray(8, 8 + b.readUInt32LE(4))).source !== empreinte(fs.readFileSync(path.join(ROOT, src)), nom)) return `data/modeles/${nom}.bin ne vient pas de ${src} : lancez node outils/modeles.mjs`;
  }
  return "";
}

// ---- Lecture d'un modèle glTF + Draco. Chaque attribut deux fois : les entiers écrits par Draco, et les nombres qu'il en tire.
function lireDraco(D, src) {
  const b = Buffer.from(JSON.parse(fs.readFileSync(path.join(ROOT, src), "utf8")).glb, "base64"), long = b.readUInt32LE(12);
  const g = JSON.parse(b.subarray(20, 20 + long)), bin = b.subarray(28 + long);
  if (g.nodes.some((n) => n.children || n.matrix) || g.scenes[0].nodes.some((n, k) => n !== k)) throw new Error(`${src} : arbre de nœuds non prévu`);
  const meshes = g.meshes.map((m) => m.primitives.map((p) => {
    const x = p.extensions.KHR_draco_mesh_compression, v = g.bufferViews[x.bufferView], bytes = bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength);
    const decoder = (brut) => {
      const buf = new D.DecoderBuffer(), dec = new D.Decoder(), mesh = new D.Mesh();
      buf.Init(new Int8Array(bytes), bytes.length);
      if (brut) for (const t of [D.POSITION, D.NORMAL]) dec.SkipAttributeTransform(t);
      if (!dec.DecodeBufferToMesh(buf, mesh).ok()) throw new Error(`${src} : maillage illisible`);
      const n = mesh.num_points(), ni = mesh.num_faces() * 3, lire = (Type, taille, f) => {
        const q = D._malloc(taille * 4);
        f(q);
        const a = new Type(D.HEAPF32.buffer, q, taille).slice();
        D._free(q);
        return a;
      };
      const r = { n, ni, idx: lire(Uint32Array, ni, (q) => dec.GetTrianglesUInt32Array(mesh, ni * 4, q)) };
      for (const [nom, cle] of [["POSITION", "pos"], ["NORMAL", "nor"], ["_RELIEF", "rel"]]) {
        if (!(nom in x.attributes)) continue;
        const a = dec.GetAttributeByUniqueId(mesh, x.attributes[nom]), c = a.num_components(), entier = brut && cle !== "rel";
        r[cle] = lire(entier ? Int32Array : Float32Array, n * c, (q) => dec.GetAttributeDataArrayForAllPoints(mesh, a, entier ? D.DT_INT32 : D.DT_FLOAT32, n * c * 4, q));
        r[cle + "Dim"] = c;
        if (!entier) continue;
        const q = new D.AttributeQuantizationTransform(), o = new D.AttributeOctahedronTransform();
        if (q.InitFromAttribute(a)) r[cle + "Q"] = [...[0, 1, 2].map((k) => q.min_value(k)), f32(q.range() / ((1 << q.quantization_bits()) - 1))];
        else if (o.InitFromAttribute(a)) (r[cle + "Q"] = [0, 0, 0, f32(2 / ((1 << o.quantization_bits()) - 2))]), (r.octa = true);
        else throw new Error(`${src} : attribut non quantifié`);
      }
      [mesh, dec, buf].forEach((o) => D.destroy(o));
      return r;
    };
    const e = decoder(true), juste = decoder(false), box = g.accessors[p.attributes.POSITION];
    const rel = juste.rel && Uint8Array.from({ length: e.n * 2 }, (_, k) => Math.floor(juste.rel[(k >> 1) * juste.relDim + (k & 1)] * 255));
    return { mat: p.material, what: (e.octa ? 1 : 0) | (rel ? 2 : 0), n: e.n, ni: e.ni, idx: e.idx, P: e.pos, N: e.nor, dims: e.octa ? 2 : 3, rel, juste, nombres: [...e.posQ, ...e.norQ, ...box.min, ...box.max] };
  }));
  return { g, meshes };
}

// Un modèle glTF sans Draco : positions en entiers de 16 bits, normales en octets. Le placement des nœuds y est écrit en double précision : il est
// gardé tel quel dans l'en-tête, pour une géométrie identique au bit près.
function lireEntiers(src) {
  const b = Buffer.from(JSON.parse(fs.readFileSync(path.join(ROOT, src), "utf8")).glb, "base64"), long = b.readUInt32LE(12);
  const g = JSON.parse(b.subarray(20, 20 + long)), bin = b.subarray(28 + long);
  if (g.nodes.some((n) => n.children || n.matrix) || g.scenes[0].nodes.some((n, k) => n !== k)) throw new Error(`${src} : arbre de nœuds non prévu`);
  const lire = (i, type, taille, dim, nom) => {
    const a = g.accessors[i], v = g.bufferViews[a.bufferView], debut = (v.byteOffset || 0) + (a.byteOffset || 0), pas = v.byteStride || taille * dim;
    if (a.componentType !== type || a.sparse) throw new Error(`${src} : attribut non prévu`);
    return Int32Array.from({ length: a.count * dim }, (_, k) => bin[nom](debut + Math.floor(k / dim) * pas + (k % dim) * taille));
  };
  const meshes = g.meshes.map((m) => m.primitives.map((p) => {
    const box = g.accessors[p.attributes.POSITION], P = lire(p.attributes.POSITION, 5122, 2, 3, "readInt16LE"), N = lire(p.attributes.NORMAL, 5120, 1, 3, "readInt8");
    const idx = Uint32Array.from(lire(p.indices, 5123, 2, 1, "readUInt16LE"));
    if (N.includes(-128)) throw new Error(`${src} : normale non prévue`);
    return { mat: p.material, what: 4, n: P.length / 3, ni: idx.length, idx, P, N, dims: 3, rel: null, juste: { idx, pos: Float32Array.from(P), nor: Float32Array.from(N, (v) => v / 127) }, nombres: [0, 0, 0, 1, 0, 0, 0, 1, ...box.min, ...box.max] };
  }));
  for (const n of g.nodes) n.exact = place(n);
  return { g, meshes };
}
const place = (n) => [...(n.translation || [0, 0, 0]), ...(n.rotation || [0, 0, 0, 1]), ...(n.scale || [1, 1, 1])];

// Garde les sommets utiles (alleger.mjs). Leurs nombres ne changent pas : le reste de l'outil ne voit qu'un modèle plus petit.
function reduire({ g, meshes }, erreur) {
  const echelle = meshes.map((_, i) => Math.max(...g.nodes.filter((n) => n.mesh === i).flatMap((n) => (n.scale || [1]).map(Math.abs))));
  meshes.forEach((L, i) => L.forEach((m) => {
    const { garde, idx } = alleger({ pos: m.juste.pos, nor: m.juste.nor, idx: m.idx }, { erreur: erreur / echelle[i], part: 0.1 });
    const prendre = (a, dim) => a.constructor.from({ length: garde.length * dim }, (_, k) => a[garde[Math.floor(k / dim)] * dim + (k % dim)]);
    Object.assign(m, { n: garde.length, ni: idx.length, idx, P: prendre(m.P, 3), N: prendre(m.N, m.dims), rel: m.rel && prendre(m.rel, 2) });
    m.juste = { idx, pos: prendre(m.juste.pos, 3), nor: prendre(m.juste.nor, 3) };
  }));
}

// ---- Codeur d'un morceau, l'inverse de mesh dans moteur.c. Ce qui n'a pas encore été écrit vaut 0, comme chez celui qui lit.
function coder({ n, idx, P: P0, N: N0, dims, rel }, depart, seen) {
  const c = new Codeur(depart, seen), P = new Int32Array(n * 3), N = new Int32Array(n * dims), R = new Uint8Array(n * 2);
  const vu = new Uint8Array(n), before = new Int32Array(n).fill(-1), after = new Int32Array(n).fill(-1), l = new Int32Array(8);
  let again = 0, next = 0, s1 = 0, s2 = 0, t = [-1, -1, -1];
  const dire = (set, i, k, v) => (l[i] = c.number(set + Math.min(14, l[i] + l[k]), v, true));
  const sommet = (v, a, b, o) => {
    vu[v] = 1;
    const pareil = v > 0 && [0, 1, 2].every((k) => P0[v * 3 + k] === P[v * 3 - 3 + k]);
    again = c.bit(BITS * SET + 201 + again, pareil ? 1 : 0);
    for (let k = 0; k < 3; k++) {
      const i = v * 3 + k, g = a < 0 ? (v ? P[i - 3] : 0) : o < 0 ? P[a * 3 + k] : P[a * 3 + k] + P[b * 3 + k] - P[o * 3 + k];
      P[i] = P0[i];
      if (!pareil) dire(POS, k, k ? k - 1 : 2, P[i] - g);
    }
    for (let k = 0; k < dims; k++) {
      const i = v * dims + k, g = a < 0 ? (v ? N[i - dims] : 0) : (N[a * dims + k] + N[b * dims + k]) >> 1;
      N[i] = N0[i];
      dire(NOR, 3 + k, 3 + (k ? k - 1 : dims - 1), N[i] - g);
    }
    if (rel)
      for (let k = 0; k < 2; k++) {
        const g = a < 0 ? 0 : (R[a * 2 + k] + R[b * 2 + k]) >> 1;
        R[v * 2 + k] = rel[v * 2 + k];
        dire(REL, 6 + k, 7 - k, R[v * 2 + k] - g);
      }
  };
  for (let i = 0; i < idx.length; i += 3) {
    const tri = [idx[i], idx[i + 1], idx[i + 2]], [p0, p1, p2] = t;
    let s = 4, x = -1, milieu = 0;
    if (i && tri[2] === p2 && tri[0] === p1) (x = tri[1]), (milieu = 1), (s = x === before[p1] ? 0 : x === next ? 2 : 3);
    else if (i && tri[0] === p2 && tri[1] === p1) (x = tri[2]), (s = x === next ? 1 : 3);
    for (let k = 2, m = 1; k >= 0; k--) m = m * 2 + c.bit(BITS * SET + (s1 * 5 + s2) * 8 + m, (s >> k) & 1);
    s2 = s1;
    s1 = s;
    if (s === 4) {
      const seul = s2 === 4 ? 3 : 0;
      for (let k = 0; k < 3; k++) {
        const v = tri[k];
        c.number(VERT + 1 + seul + k, next - v, true);
        if (!vu[v]) sommet(v, k ? tri[0] : -1, k ? tri[k - 1] : -1, -1);
        next = Math.max(next, v + 1);
      }
    } else {
      if (s === 3) c.bit(BITS * SET + 200, milieu), c.number(VERT, next - x, true);
      if (!vu[x]) sommet(x, p1, p2, p0);
      next = Math.max(next, x + 1);
    }
    const ouvertes = [];
    for (let k = 0; k < 3; k++) {
      const u = tri[k], w = tri[(k + 1) % 3];
      if (after[w] === u) {
        after[w] = -1;
        if (before[u] === w) before[u] = -1;
      } else ouvertes.push([u, w]);
    }
    for (const [u, w] of ouvertes) (after[u] = w), (before[w] = u);
    t = tri;
  }
  for (let v = 0; v < n; v++) if (!vu[v]) sommet(v, -1, -1, -1);
  return c.end();
}

function fichier({ g, meshes }, source) {
  const list = meshes.flat(), seen = new Float64Array(SETS * SET * 2), neutre = new Uint16Array(SETS * SET * 2).fill(32768);
  list.forEach((m) => coder(m, neutre, seen)); // pour compter, d'où les modèles de départ
  const used = [], octets = [], depart = neutre.slice();
  for (let k = 0; k < SETS; k++) {
    if (!seen.subarray(k * SET * 2, (k + 1) * SET * 2).some((v) => v)) continue;
    used.push(k);
    for (let m = k * SET * 2; m < (k + 1) * SET * 2; m += 2) {
      const o = Math.min(255, Math.max(0, Math.floor(((seen[m] + 0.4) / (seen[m] + seen[m + 1] + 0.8)) * 256)));
      octets.push(o);
      depart[m] = depart[m + 1] = o * 256 + 128;
    }
  }
  const flux = new Map(list.map((m) => [m, coder(m, depart, seen)]));
  const nombres = Float32Array.from([...g.nodes.flatMap(place), ...list.flatMap((m) => m.nombres)]);
  const entete = Buffer.from(JSON.stringify({
    source, used,
    materials: g.materials.map((m) => [m.name, ...m.pbrMetallicRoughness.baseColorFactor.slice(0, 3)]),
    nodes: g.nodes.map((n) => [n.extras.zid, n.mesh, ...(n.exact ? [n.exact] : [])]),
    meshes: meshes.map((L) => L.map((m) => [m.mat, m.what, m.n, m.ni, flux.get(m).length])),
  }));
  const debut = Buffer.alloc(8);
  debut.write("ATM1");
  debut.writeUInt32LE(entete.length, 4);
  const avant = Buffer.concat([debut, entete, Buffer.from(octets)]);
  return Buffer.concat([avant, Buffer.alloc(-avant.length & 3), Buffer.from(nombres.buffer), ...list.map((m) => flux.get(m))]);
}

// ---- Le fichier est décodé par le code de l'atlas et comparé à Draco, nombre par nombre.
function relire(b, { g, meshes }, nom) {
  const lu = readModel(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), pareil = (x, y) => x.length === y.length && x.every((v, k) => v === y[k]);
  let ms = 0;
  lu.meshes.forEach((L, i) => L.forEach((m, j) => {
    const t0 = performance.now(), o = moteur.openMesh(m.packed), d = meshes[i][j];
    ms += performance.now() - t0;
    for (const [quoi, x, y] of [["triangles", o.index, d.juste.idx], ["positions", o.position, d.juste.pos], ["normales", o.normal, d.juste.nor], ["relief", o.relief || [], d.rel || []], ["boîte", m.box, d.nombres.slice(8).map(f32)]])
      if (!pareil(x, y)) throw new Error(`${nom}, ${g.meshes[i].name} : ${quoi} mal relus`);
  }));
  lu.nodes.forEach((n, i) => {
    const s = g.nodes[i];
    if (n.id !== s.extras.zid || n.mesh !== s.mesh || !pareil([...n.place], s.exact || place(s).map(f32))) throw new Error(`${nom}, ${s.name} : placement mal relu`);
  });
  return ms;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    const e = modelesCheck();
    console.log(e || "data/modeles est à jour.");
    process.exit(e ? 1 : 0);
  }
  await moteur.start(new WebAssembly.Module(fs.readFileSync(path.join(ROOT, "moteur.wasm"))));
  const D = await createRequire(import.meta.url)("../draco/draco_decoder.js")(), seul = process.argv[2];
  fs.mkdirSync(OUT, { recursive: true });
  for (const { nom, src } of modeles()) {
    if (seul && seul !== nom) continue;
    const m = src.startsWith("data/") ? lireEntiers(src) : lireDraco(D, src);
    elaguer(m, retires(nom));
    if (ALLEGER[nom]) reduire(m, ALLEGER[nom]);
    const brut = fs.readFileSync(path.join(ROOT, src)), b = fichier(m, empreinte(brut, nom)), ms = relire(b, m, nom);
    fs.writeFileSync(path.join(OUT, nom + ".bin"), b);
    console.log(`${nom} : ${b.length >> 10} ko (${src} : ${brut.length >> 10}), ${m.meshes.flat().reduce((a, x) => a + x.ni / 3, 0)} triangles, décodé en ${ms.toFixed(0)} ms`);
  }
  if (!process.env.MODELES) execFileSync(process.execPath, [path.join(HERE, "versions.mjs")], { stdio: "inherit" });
}
