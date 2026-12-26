// ---- Compiled geometry loops (moteur.wasm, made from outils/moteur.c by outils/moteur.mjs): what app.js runs on every vertex when a layer is
// put together and corrected. Here, only the passing of arrays: each call copies the part of a structure it works on into the module's
// memory, runs, and copies the result back. A call never keeps anything there, except the tendon grid, which has its own instance.
// start() gives the compiled module: main() waits for it before it loads any model, and hands it to the workers, which start on it without
// reading the file again. No JavaScript fallback: every browser with WebGL 2 has WebAssembly.
let work, tendon, started;
export const start = (module) =>
  (started ||= (async () => {
    if (!module) {
      const r = await fetch(new URL("moteur.wasm", import.meta.url));
      if (!r.ok) throw new Error("moteur.wasm " + r.status);
      module = await WebAssembly.compile(await r.arrayBuffer());
    }
    [work, tendon] = await Promise.all([instance(module), instance(module)]);
    return module;
  })());

// Memory of an instance: room(bytes) hands out space from `floor` on, put(array) copies an array in, view() reads one back. Views are made
// after the last room(), which may move the memory.
async function instance(compiled) {
  const { exports: fn } = await WebAssembly.instantiate(compiled);
  let floor = (fn.__heap_base.value + 7) & ~7,
    at = floor;
  const view = (Type, p, n) => new Type(fn.memory.buffer, p, n),
    room = (size) => {
      const p = at;
      at = (at + size + 7) & ~7;
      const missing = at - fn.memory.buffer.byteLength;
      if (missing > 0) fn.memory.grow(Math.ceil(missing / 65536));
      return p;
    },
    put = (a) => {
      const p = room(a.byteLength);
      view(a.constructor, p, a.length).set(a);
      return p;
    };
  return { fn, view, room, put, reset: () => (at = floor), keep: () => (floor = at), origin: floor, rewind: (p) => (floor = at = p) };
}
const bitsOf = (n) => 32 - Math.clz32(n);

// Vertices of a mesh (position and normal as plain floats) to world space, written from vertex `first` of pos and nor.
export function placeVertices(position, normal, matrix, normalMatrix, pos, nor, first) {
  work.reset();
  const n = position.length / 3,
    P = work.put(position),
    N = work.put(normal),
    m = work.put(Float64Array.from(matrix)),
    nm = work.put(Float64Array.from(normalMatrix)),
    p = work.room(n * 12),
    o = work.room(n * 6);
  work.fn.place(n, P, N, m, nm, p, o);
  pos.set(work.view(Float32Array, p, n * 3), first * 3);
  nor.set(work.view(Int16Array, o, n * 3), first * 3);
}
// One normal for the vertices v0..v1 that share a place (triangles idx[i0..i1]).
export function weldNormals(pos, nor, idx, v0, v1, i0, i1) {
  work.reset();
  const n = i1 - i0,
    p = work.put(pos.subarray(v0 * 3, v1 * 3)),
    o = work.put(nor.subarray(v0 * 3, v1 * 3)),
    l = work.put(idx.subarray(i0, i1)),
    tmp = work.room(n * 32 + (8 << bitsOf(n)));
  work.fn.weld(p, o, l, n, v0, tmp);
  nor.set(work.view(Int16Array, o, (v1 - v0) * 3), v0 * 3);
}
// Fibre coordinates (4 per vertex) centred, and scaled if wide, slice by slice.
export function fibreSlices(fib, v0, v1, wide) {
  work.reset();
  const t = work.put(fib.subarray(v0 * 4, v1 * 4));
  work.fn.slices(t, v1 - v0, wide ? 1 : 0);
  fib.set(work.view(Float32Array, t, (v1 - v0) * 4), v0 * 4);
}
// Ends of a muscle along each axis, seen on one vertex out of `step`: length L, centre of the slice at each end, spread across the axis.
export function endSlices(pos, v0, v1, step, origin, axes) {
  if (!axes.length) return [];
  work.reset();
  const P = work.put(pos.subarray(v0 * 3, v1 * 3)),
    O = work.put(Float64Array.from(origin)),
    A = work.put(Float64Array.from(axes.flatMap((a) => [a.x, a.y, a.z]))),
    out = work.room(axes.length * 80);
  work.fn.ends(P, v1 - v0, step, O, A, axes.length, out);
  const r = work.view(Float64Array, out, axes.length * 10);
  return axes.map((_, k) => {
    const v = r.slice(k * 10, k * 10 + 10);
    return { L: v[0], centre: [v.slice(2, 5), v.slice(5, 8)], spread: v[1] ? [v[8], v[9]] : null };
  });
}
// Laplacian smoothing of the weights w of the vertices from v0 on, k passes.
export function smoothWeights(w, v0, idx, i0, i1, k) {
  work.reset();
  const p = work.put(w),
    l = work.put(idx.subarray(i0, i1)),
    tmp = work.room(w.length * 8);
  work.fn.smooth(p, w.length, l, i1 - i0, v0, k, 0, tmp);
  w.set(work.view(Float32Array, p, w.length));
}

// Triangles of the view from afar (farIndex in calculs.js), for the vertices v0..v1 and triangles idx[i0..i1]. A view of the module's memory:
// to copy before the next call.
export function farTriangles(pos, nor, idx, v0, v1, i0, i1, cell, least) {
  work.reset();
  const n = v1 - v0,
    P = work.put(pos.subarray(v0 * 3, v1 * 3)),
    N = work.put(nor.subarray(v0 * 3, v1 * 3)),
    l = work.put(idx.subarray(i0, i1)),
    out = work.room((i1 - i0) * 4),
    tmp = work.room(n * 72 + (4 << bitsOf(n * 2)));
  return work.view(Uint32Array, out, work.fn.far(P, N, n, l, i1 - i0, v0, cell, least, out, tmp));
}

// ---- Tendon weights. tendonGrid: every tendon vertex known (place, chunk number, index in the chunk, distance to the flesh so far).
let tendonD = 0,
  tendonN = 0;
export function tendonGrid(P, C, V, D) {
  tendon.rewind(tendon.origin);
  tendonN = D.length;
  const p = tendon.put(P),
    c = tendon.put(C),
    v = tendon.put(V);
  tendonD = tendon.put(D);
  const tmp = tendon.room(tendonN * 4 + 32 * (1 << bitsOf(tendonN)));
  tendon.fn.tendons(tendonN, p, c, v, tendonD, tmp);
  tendon.keep();
}
export const tendonDistances = () => tendon.view(Float32Array, tendonD, tendonN).slice();
// Weight of the flesh of a structure near the tendons, and which of its vertices are next to the tendon of another structure. pos, fibrous:
// its own vertices, which are those of chunk c from v0 on.
export function fleshWeights(pos, fibrous, c, v0) {
  tendon.reset();
  const n = fibrous.length,
    P = tendon.put(pos),
    fb = tendon.put(fibrous),
    w = tendon.room(n * 4),
    X = tendon.room(n);
  tendon.fn.flesh(n, P, fb, c, v0, w, X);
  return { w: tendon.view(Float32Array, w, n).slice(), other: tendon.view(Uint8Array, X, n).slice() };
}
// Final weights of the structure, written in apw. dist: distance to the flesh of its fibrous vertices, in order; idx counts from v0.
export function blendWeights({ w, other }, fibrous, dist, pos, nor, idx, apw, v0) {
  work.reset();
  const n = fibrous.length,
    a = [w, other, fibrous, dist, pos, nor, idx].map((x) => work.put(x)),
    A = work.put(apw),
    tmp = work.room(n * 32 + (8 << bitsOf(n)));
  work.fn.blend(n, ...a, idx.length, v0, A, tmp);
  apw.set(work.view(Float32Array, A, n));
}

// ---- Anatomical fixes.
// Each vertex takes the displacement of its two nearest nodes (6 floats each); sg = -1 mirrors them.
export function followNodes(pos, v0, v1, nodes, sg) {
  work.reset();
  const P = work.put(pos.subarray(v0 * 3, v1 * 3)),
    K = work.put(nodes);
  work.fn.follow(P, v1 - v0, K, nodes.length / 6, sg);
  pos.set(work.view(Float32Array, P, (v1 - v0) * 3), v0 * 3);
}
// Squared distance of the vertices v0..v1 to the nearest vertex of the parts.
export function nearestSquared(pos, v0, v1, parts) {
  const best = new Float64Array(v1 - v0).fill(1 / 0);
  for (const A of parts) {
    work.reset();
    const P = work.put(pos.subarray(v0 * 3, v1 * 3)),
      Q = work.put(A.pos.subarray(A.v0 * 3, A.v1 * 3)),
      d = work.put(best);
    work.fn.nearest(P, v1 - v0, Q, A.v1 - A.v0, d);
    best.set(work.view(Float64Array, d, v1 - v0));
  }
  return best;
}
// One pass of p1Push: s, the push each vertex needs, becomes the one it takes.
export function spreadPush(pos, v0, n, s, anchorWeight, section, reach) {
  work.reset();
  const P = work.put(pos.subarray(v0 * 3, (v0 + n) * 3)),
    S = work.put(s),
    aw = work.put(anchorWeight),
    tmp = work.room(n * 37 + 32 + (4 << bitsOf(n * 2)));
  work.fn.spread(P, n, S, aw, section, reach, tmp);
  s.set(work.view(Float32Array, S, n));
}

// ---- Corrections computed beforehand (data/calculs). patch: { what, n, ni, bytes, sets, step }, one structure of readPatches (calculs.js),
// applied to its vertices from v0 on and its triangles from i0 on. what: 1 pos, 2 apw, 4 closed triangles, 8 whole mesh, with its normals (nor).
export function applyPatch({ what, n, ni, bytes, sets, step }, idx, i0, pos, apw, v0, nor) {
  work.reset();
  const b = work.put(bytes),
    s = work.put(sets),
    l = work.put(idx.subarray(i0, i0 + ni)),
    P = work.put(pos.subarray(v0 * 3, (v0 + n) * 3)),
    A = work.room(what & 2 ? n * 4 : 0),
    N = work.room(what & 8 ? n * 6 : 0),
    tmp = work.room(n * 16 + ni * 8 + 8);
  work.fn.patch(b, bytes.length, s, what, n, ni, v0, step, l, P, A, N, tmp);
  if (what & 9) pos.set(work.view(Float32Array, P, n * 3), v0 * 3);
  if (what & 2) apw.set(work.view(Float32Array, A, n), v0);
  if (what & 8) nor.set(work.view(Int16Array, N, n * 3));
  if (what & 12) idx.set(work.view(Uint32Array, l, ni), i0);
}

// ---- Mesh of a model file (data/modeles). packed: { what, n, ni, bytes, sets, floats }, one of readModel (calculs.js). Gives what glTF and Draco
// gave: position and normal as plain floats, index; and relief, two bytes per vertex, or null.
export function openMesh({ what, n, ni, bytes, sets, floats }) {
  work.reset();
  const b = work.put(bytes),
    s = work.put(sets),
    f = work.put(floats),
    l = work.room(ni * 4),
    P = work.room(n * 12),
    N = work.room(n * 12),
    R = work.room(what & 2 ? n * 2 : 0),
    tmp = work.room(n * 36 + 8);
  work.fn.mesh(b, bytes.length, s, what, n, ni, f, l, P, N, R, tmp);
  const copy = (Type, p, size) => work.view(Type, p, size).slice();
  return { position: copy(Float32Array, P, n * 3), normal: copy(Float32Array, N, n * 3), index: copy(Uint32Array, l, ni), relief: what & 2 ? copy(Uint8Array, R, n * 2) : null };
}
