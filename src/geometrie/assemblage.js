import {
  hS as acceleratedRaycast,
  Vt as Box3,
  Xt as BufferAttribute,
  De as BufferGeometry,
  Dt as Matrix3,
  ge as Mesh,
  Se as Sphere,
  C as Vector3,
} from "../../vendor/three.bundle.js";
import { assemble } from "../../calculs.js";
import * as ouvriers from "../../ouvriers.js";
import { atlasIndex, chunks, groupPath, layers, names } from "../coeur/etat.js";
import { highlightMaterial, materials } from "../rendu/materiaux.js";
import { FBR, FBX, FIV, chunkView, farAsked, farMake } from "../rendu/vue-loin.js";
import { CS } from "../rendu/os.js";
import { fibAt, isVessel } from "./corrections.js";
import { READY, RECORD, layerReveal, listed, patchOf, zoneCount } from "./chargement.js";

// ---- Chunk building: one merged geometry per layer and body zone; a structure is a vertex range [v0, v1) and an index range [i0, i1).
// The arrays are filled by assemble (calculs.js): in a worker for the files of the models (ingestScene), here for the few structures made by
// the page (buildChunk). chunkSpec says what goes in, chunkFinish makes the drawable chunk of what comes out.
// The tree that makes a raycast quick is built at idle (bvWarm), or here when a ray enters the box of a structure that has none yet
// (acceleratedRaycast does it).
function pickRaycast(ray, hits) {
  if (ray.ray.intersectsBox(this.geometry.boundingBox)) acceleratedRaycast.call(this, ray, hits);
}
var bi = new Vector3(),
  pm = new Matrix3();
function buildChunk(i) {
  let step,
    job = assemble(chunkSpec(i));
  while (!(step = job.next()).done);
  chunkFinish(i, step.value);
  chunks.at(-1).open = true; // see layerReveal
}
// Values of an attribute as plain floats, whatever its storage.
var floats = (a) =>
  a.array instanceof Float32Array && !a.isInterleavedBufferAttribute
    ? a.array
    : Float32Array.from({ length: a.count * 3 }, (_, k) => a.getComponent((k / 3) | 0, k % 3));
// ---- Nerve colour and gloss. Every peripheral nerve, cranial nerves, roots and ganglia included, has the same yellow: the model gave them seven
// close ones, with no meaning. Arteries and veins are glossier than the rest of the plain material, and nerves glossier still: chunkFinish says so
// in the last byte of vx (glossOf), which that material leaves unused.
var NERVE_TINT = { r: 226, g: 150, b: 18, amp: 0, fb: 0 },
  nerveGroups = new Map();
function isNerve(st) {
  if (layers[st.sys].key !== "nervous" || st.grp < 0) return false;
  if (!nerveGroups.has(st.grp)) nerveGroups.set(st.grp, groupPath(st.grp).some((g) => names[atlasIndex.groups[g][0]][0] === "Peripheral nervous system"));
  return nerveGroups.get(st.grp);
}
var glossOf = (st) => (isNerve(st) ? 254 : /^(arteries|veins)$/.test(layers[st.sys].key) ? 127 : 0),
  isGlossy = (st) => glossOf(st) > 0;
function chunkSpec(i) {
  let t = layers[i[0].st.sys],
    muscle = t.key === "muscular" || i[0].st.id === "Linea alba",
    bone = t.key === "skeletal";
  return {
    muscle,
    bone,
    vessel: isVessel(i[0].st),
    keep: KEEP || (!t.ready && READY.test(t.key)),
    structs: i.map(({ st, parts }) => ({
      id: st.id,
      attach: muscle ? fibAt(st.id) : null,
      patch: patchOf(st, 7),
      parts: parts.map((T) => {
        let { position, normal, _relief: U } = T.packed ? {} : T.geometry.attributes,
          { r, g, b, amp, fb } = (isNerve(st) && NERVE_TINT) || (FBR.test(st.id) && !FBX.test(st.id) ? FIV : CS(T.material, muscle));
        return {
          ...(T.packed ? { packed: T.packed } : { position: floats(position), normal: floats(normal), index: T.geometry.index.array }),
          matrix: Float64Array.from(T.matrixWorld.elements),
          normalMatrix: Float64Array.from(pm.getNormalMatrix(T.matrixWorld).elements),
          flip: T.matrixWorld.determinant() < 0,
          color: { r, g, b, amp, fb },
          relief: bone && U ? { array: U.array, size: U.itemSize, unit: U.normalized ? { Uint8Array: 255, Uint16Array: 65535 }[U.array.constructor.name] : 1 } : null,
          cartilage: /cartilage/i.test(T.material.name) ? 255 : 0,
        };
      }),
    })),
  };
}
// What was computed for the vertices before they were packed (chunk.full: normal, color, fib, apw, bo, ba): thrown away, but for a layer still to be
// corrected here, or for the tools (?tableaux).
var KEEP = /[?&](calcul|tableaux)(=|&|$)/.test(location.search);
// Colour of a structure, three numbers out of 255.
function tintOf(st) {
  let { vx, place } = st.chunk,
    w = vx[(st.v0 * 4 * vx.length) / place.length + 1];
  return [w & 255, (w >> 8) & 255, (w >> 16) & 255];
}
function chunkFinish(i, { pos: r, place, vx, full, index: l, ranges, boxes }) {
  let t = layers[i[0].st.sys],
    ap = full && full.apw,
    f = new Box3();
  i.forEach(({ st: v }, k) => {
    [v.v0, v.v1, v.i0, v.i1] = ranges[k];
    v.rev = (v.rev || 0) + 1;
    let b = boxes[k];
    if (b) v.box = new Box3(new Vector3(b[0], b[1], b[2]), new Vector3(b[3], b[4], b[5]));
    f.union(v.box);
    let gloss = glossOf(v) << 24;
    if (gloss) for (let o = 2 * v.v0 + 1, end = 2 * v.v1; o < end; o += 2) vx[o] |= gloss;
  });
  let g = new BufferGeometry();
  g.setAttribute("place", new BufferAttribute(place, 4));
  g.setAttribute("vx", new BufferAttribute(vx, (vx.length * 4) / place.length));
  let view = chunkView(g, l);
  g.setIndex(view.attr);
  g.boundingBox = f;
  g.boundingSphere = f.getBoundingSphere(new Sphere());
  let m = t.key === "muscular" || i[0].st.id === "Linea alba" ? materials.muscle : t.key === "skeletal" ? materials.bone : t.key === "fascia" ? materials.fascia : materials.plain,
    p = new Mesh(g, m);
  p.matrixAutoUpdate = false;
  p.raycast = () => {};
  let y = {
    fb: ap && !t.ready && Uint8Array.from(ap),
    sys: t.i,
    structs: i.map((v) => v.st),
    all: l,
    views: [view, null],
    far: 0,
    geo: g,
    mesh: p,
    mat: m,
    pos: r,
    place,
    vx,
    full,
    dirty: true,
    empty: false,
    sig: 0,
  };
  let rays = new BufferAttribute(r, 3); // never given to the card
  for (let { st: v } of i) {
    let x = new BufferGeometry();
    x.setAttribute("position", rays);
    x.setIndex(new BufferAttribute(l.subarray(v.i0, v.i1), 1));
    x.boundingBox = v.box;
    x.boundingSphere = v.box.getBoundingSphere(new Sphere());
    let T = new Mesh(x, highlightMaterial);
    T.matrixAutoUpdate = false;
    T.raycast = pickRaycast;
    T.userData.st = v;
    v.chunk = y;
    v.meshes = [T];
    t.meshes.push(T);
  }
  t.group.add(p);
  chunks.push(y);
  farAsked.push(y);
  setTimeout(farMake);
  if (RECORD) for (let { st: v } of i) v.raw ||= { pos: r.slice(v.v0 * 3, v.v1 * 3), idx: l.slice(v.i0, v.i1).map((x) => x - v.v0), apw: ap && ap.slice(v.v0, v.v1) };
}
// The chunks of a file (lists of structures, as chunkSpec takes them) are put together in pieces of about PIECE vertices by all the workers:
// a phone has two quick cores and six slow ones, and a whole layer used to wait for its one big chunk, given to a slow core. The two sides
// of the body often share their meshes: they go in the same piece, which opens them once. Each structure is copied to its place in the
// arrays of its chunk when it comes, so the result does not depend on the order.
// order: a number per region, the lowest first. apart: the structures of the layers not shown (the veins, when the arteries open: they share
// files) wait until those shown are complete, which do not need them. Not for a layer that waits for all its files whatever they hold (one
// of them is not apart: a file of corrections is missing): each would wait for the other.
var PIECE = 10000;
async function chunksMake(lists, order, apart = false) {
  let pieces = [],
    open = new Map(), // the piece being filled, by kind of chunk
    twins = new Map(),
    failed = false,
    mesh = (x) => x.parts[0].packed || x.parts[0].geometry,
    items = lists.flatMap((list) => {
      let c = { list, n: 0, ni: 0, left: list.length, arrays: null, ranges: [], boxes: [] };
      return list.map((x, k) => {
        let it = { x, c, k, v0: c.n, i0: c.ni, n: 0, taken: false };
        for (let T of x.parts) {
          it.n += T.packed ? T.packed.n : T.geometry.attributes.position.count;
          c.ni += T.packed ? T.packed.ni : T.geometry.index.count;
        }
        c.n += it.n;
        if (!twins.has(mesh(x))) twins.set(mesh(x), []);
        twins.get(mesh(x)).push(it);
        return it;
      });
    });
  for (let it of items) {
    let { st } = it.x,
      kind = st.sys + (st.id === "Linea alba" ? "f" : "");
    for (let o of it.n > PIECE ? [it] : twins.get(mesh(it.x))) {
      if (o.taken || o.x.st.sys !== st.sys) continue;
      let p = open.get(kind);
      if (!p || p.n >= PIECE) {
        open.set(kind, (p = { list: [], n: 0, after: Math.min(0.9, order[it.c.list.zone] / 3) }));
        pieces.push(p);
      }
      o.taken = true;
      p.list.push(o);
      p.n += o.n;
    }
  }
  let uses = new Map(),
    buffers = (msg) =>
      new Set(msg.structs.flatMap((s) => s.parts.flatMap((p) => (p.packed ? [] : [p.position, p.normal, p.index, ...(p.relief ? [p.relief.array] : [])]))).map((a) => a.buffer));
  for (let p of pieces) {
    p.msg = chunkSpec(p.list.map((o) => o.x));
    p.list.forEach((o, k) => (p.msg.structs[k].at = o.v0));
    p.buffers = [...buffers(p.msg)];
    for (let b of p.buffers) uses.set(b, (uses.get(b) || 0) + 1);
  }
  await Promise.all(
    pieces.map(async ({ list, n, msg, buffers, after }) => {
      let layer = layers[list[0].x.st.sys];
      while (apart && !failed && !layer.on && layers.some((l) => l.on && l.state === "loading" && l.files.every((f) => listed.get(f) !== false)))
        await new Promise((r) => setTimeout(r, 30));
      if (failed) return;
      // The arrays of the decoder are given to the worker, not copied, unless two pieces share them. The heaviest structures go
      // first, then the regions by their distance to what the camera looks at.
      if (n > PIECE * 3) after = Math.min(after, 0);
      let { out } = await ouvriers.run("assemble", msg, { rank: () => (layer.on ? 0 : 1) + after, transfer: buffers.filter((b) => uses.get(b) === 1) });
      if (!failed) list.forEach((o, k) => chunkPlace(o, out, k));
    }),
  ).catch((e) => {
    // The chunks not finished are given up at once: another try makes them again, and must not find some of them coming late.
    failed = true;
    for (let c of new Set(items.map((it) => it.c))) if (c.left) zoneCount(c.list, -1);
    throw e;
  });
}
// Structure k of a piece goes to its chunk (o.c), which is finished with its last one.
function chunkPlace({ c, k: at, v0, i0 }, out, k) {
  let [a, b, d, e] = out.ranges[k],
    n = out.pos.length / 3,
    // The arrays of the piece: metres and compact vertices, then those of chunk.full where it is kept (keep in chunkSpec, the same for all the pieces).
    from = { pos: out.pos, place: out.place, vx: out.vx, ...out.full };
  c.arrays ||= Object.fromEntries(Object.entries(from).map(([x, A]) => [x, new A.constructor((c.n * A.length) / n)]));
  c.index ||= new Uint32Array(c.ni);
  for (let x in from) {
    let size = from[x].length / n;
    c.arrays[x].set(from[x].subarray(a * size, b * size), v0 * size);
  }
  c.index.set(out.index.subarray(d, e), i0);
  c.ranges[at] = [v0, v0 + b - a, i0, i0 + e - d];
  c.boxes[at] = out.boxes[k];
  if (--c.left) return;
  let { pos, place, vx, ...full } = c.arrays;
  chunkFinish(c.list, { pos, place, vx, full: out.full ? full : null, index: c.index, ranges: c.ranges, boxes: c.boxes });
  c.arrays = c.index = null;
  let made = chunks.at(-1);
  made.zone = c.list.zone;
  made.mesh.visible = false; // until updateChunks, asked for by layerReveal or by the end of the layer
  zoneCount(c.list, -1);
  layerReveal(layers[c.list[0].st.sys]);
}

export { bi, buildChunk, chunksMake, glossOf, tintOf };
