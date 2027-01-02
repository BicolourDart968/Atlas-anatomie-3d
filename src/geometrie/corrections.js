import {
  Xt as BufferAttribute,
  De as BufferGeometry,
  Mt as Color,
  ge as Mesh,
  Se as Sphere,
  C as Vector3,
} from "../../vendor/three.bundle.js";
import * as moteur from "../../moteur.js";
import { p1Fix, p2Fix, p3Gen, renormal } from "../../calculs.js";
import { layers, p1Busy, p1Q, selected, setChunksDirty, structById } from "../coeur/etat.js";
import { isLite } from "../coeur/scene.js";
import { chunkWrite } from "../rendu/materiaux.js";
import { setHighlight } from "../rendu/surbrillance.js";
import { fixAdd, fixStart, p1Log } from "./file-corrections.js";
import { applyPhase2FasciaFixes, p2Open } from "./fascias.js";
import { buildChunk, tintOf } from "./assemblage.js";

// ---- Attachment surfaces, which guide the muscle fibres (PS in calculs.js).
// Attachment surfaces of a muscle (data/attach.json: centre and radius of its origin and insertion; which is which is not reliable there,
// only the places are). Its own (o, e), then for a head or part those of the whole muscle (po, pe: the heads of pectoralis major share
// one insertion). A side missing on the left is mirrored from the right.
var fAt = {};
function fibAt(id) {
  let m = id.match(/^(.*)\.([lr])$/),
    r = {};
  if (!m) return r;
  let par = m[1].match(/(?:head|part|belly) of (.+?)\)?$/),
    get = (nm, pre) => {
      for (let [sd, sg] of [
        [m[2], 1],
        [m[2] === "l" ? "r" : "l", -1],
      ]) {
        let v = fAt[nm + "." + sd];
        if (v)
          for (let [k, j] of [
            ["o", 0],
            ["e", 4],
          ]) {
            if (!(r[pre + k] || v[j] == null))
              r[pre + k] = {
                p: [v[j] * sg, v[j + 1], v[j + 2]],
                r: v[j + 3],
              };
          }
      }
    };
  get(m[1], "");
  if (par) get(par[1][0].toUpperCase() + par[1].slice(1), "p");
  return r;
}
// ---- Phase 1 anatomical fixes: the fixes themselves are in calculs.js (p1Fix, p3Gen); here, their data, their order and their results.
// Add the mesh g {pos, idx} to a loaded structure (or put it in place of its own mesh if g.rep): the structure is rebuilt in a chunk of its own (its vertices + g) and leaves the
// shared chunk's draw list; the fixes already applied keep their marks (they follow the new chunk).
function p3Join(st, g) {
  let c = st.chunk,
    n = g.rep ? 0 : st.v1 - st.v0,
    ni = g.rep ? 0 : st.i1 - st.i0,
    pos = new Float32Array(n * 3 + g.pos.length),
    idx = new Uint32Array(ni + g.idx.length),
    sy = layers[st.sys];
  pos.set(c.pos.subarray(st.v0 * 3, st.v0 * 3 + n * 3));
  pos.set(g.pos, n * 3);
  for (let t = 0; t < ni; t++) idx[t] = c.all[st.i0 + t] - st.v0;
  for (let t = 0; t < g.idx.length; t++) idx[ni + t] = g.idx[t] + n;
  let G = new BufferGeometry();
  G.setAttribute("position", new BufferAttribute(pos, 3));
  G.setIndex(new BufferAttribute(idx, 1));
  G.computeVertexNormals();
  G.computeBoundingBox();
  let me = new Mesh(G, {
    color: new Color().setRGB(...tintOf(st).map((x) => x / 255)),
    name: "p3",
  });
  me.updateMatrixWorld();
  c.structs.splice(c.structs.indexOf(st), 1);
  // Its old triangles stay in the shared index: flattened, or a chunk drawn whole (showView) would show the old course beside the new one, and
  // no click would answer on it.
  for (let w of c.views) {
    if (!w) continue;
    let [a, b] = w === c.views[0] ? [st.i0, st.i1] : w.ranges.get(st) || [0, 0];
    w.all.fill(w.all[a], a, b);
    w.attr.needsUpdate = true;
  }
  if (c.farOrder) c.farOrder = c.farOrder.filter((s) => s !== st);
  c.sig = -1;
  c.dirty = true;
  sy.meshes.splice(sy.meshes.indexOf(st.meshes[0]), 1);
  st.box = G.boundingBox.clone();
  buildChunk([
    {
      st,
      parts: [me],
    },
  ]);
  for (let k in st) {
    if (/^p[12]c/.test(k) && st[k] === c) st[k] = st.chunk;
  }
  if (selected === st) setHighlight(st);
  setChunksDirty(true);
}
// 4. Courses rebuilt from the relations of the course (dissection file, checked against the synthesis): outils/rapports-liste.js
// states each relation (between which muscles, under which retinaculum, along which artery), outils/rapports.js measures it on the
// geometry, outils/trajets.js moves the centre line of each nerve and vessel until the relations hold and writes data/trajets.json:
// per structure, nodes of its centre line and their displacement, flat [x,y,z,dx,dy,dz,...] in tenths of a millimetre, left side
// (x mirrored on the right). Each vertex takes the displacement of its two nearest nodes (inverse square distance). Applied once the
// fixes above are done for the structure, since the nodes were measured on their result. ?brut in the URL loads without it.
// data/hors-os.json (outils/hors-os.py), same format, comes second: its nodes are measured on the result of the first. It takes nerves and
// vessels out of the bones and puts the cut ends of the nerves back on their trunk. ?avant-os in the URL loads without it.
// data/nerfs.json (outils/nerfs), same format, comes last: the nerves follow the strict rules of outils/nerfs/regles, measured on the result
// of the first two; its keys end in .l or .r, one per side, because the body is not symmetrical. ?avant-nerfs in the URL loads without it.
// data/vaisseaux-<quality>.json (outils/vaisseaux) does the same for arteries and veins, last: one displacement per vertex (Int16 x 3, 1/50 mm,
// base64), in the order of the model, since their tubes are made anew. ?avant-vaisseaux in the URL loads without it.
// data/muscles.json (outils/muscles) moves the muscles, by a smooth field over their surface: { id: { h, n } }, see muscleMove in calculs.js; a
// key with no side holds for both. The fixes of the nerves and vessels were set on the muscles as they were: they go on reading them so
// (st.still), whatever comes first; only the fascias read the moved ones. ?avant-muscles in the URL loads without it.
// data/tubes.json (outils/tubes) is the very last: the peripheral nerves made anew, as smooth tubes along the courses above, joined to each
// other: { id: [tube, ...] }, a tube being flat [x,y,z,radius,...] in millimetres. ?avant-tubes in the URL loads without it.
var P4 = null,
  P5 = {},
  P6 = {},
  P7 = {},
  P8 = {},
  P9 = {},
  buildTubes;
// One structure at once, for outils/trajets.js.
function p4Move(st, N, sg) {
  moteur.followNodes(st.chunk.pos, st.v0, st.v1, N, sg);
  p1Done(st);
}
function p4All() {
  // Always in this order, whatever the layer that came first: phase 1, these courses, then the fascias, which lean on both.
  if (!P4 || p1Busy || p1Q.length || layers.some((s) => s.state === "loading")) return;
  let batch = [],
    size = 0,
    flush = () => {
      let L = batch;
      batch = [];
      size = 0;
      if (!L.length) return;
      fixAdd({
        writes: L.map((x) => x.st),
        make: () => ({
          kind: "follow",
          msg: { list: L.map(({ st, moves, sg, add }) => ({ pos: st.chunk.pos.slice(st.v0 * 3, st.v1 * 3), moves, sg, add })) },
        }),
        done: (out) => L.forEach(({ st }, k) => (st.chunk.pos.set(out[k], st.v0 * 3), vesselLight(st), p1Done(st))),
      });
    };
  for (let sd of ["l", "r"])
    for (let id of new Set([P4, P5, P6, P7].flatMap(Object.keys).map((k) => k.replace(/\.[lr]$/, "")))) {
      let st = structById.get(id + "." + sd) || structById.get(id);
      if (!st || !st.chunk || layers[st.sys].ready || st.p4 === st.chunk) continue;
      if (p1Fix.some((F, fi) => (F.ids || [F.id]).includes(id) && st["p1c" + fi] !== st.chunk) || p3Gen.some((G) => G.id === id && !st.p3))
        continue;
      let sg = st.id.endsWith(".r") || (st.id === id && structById.has(id + ".l")) ? -1 : 1; // some right copies have no suffix
      batch.push({ st, moves: [P4, P5, P6].map((P) => P[id + "." + sd] || P[id]).filter(Boolean), sg, add: P7[st.id] });
      if ((size += st.v1 - st.v0) > 20000) flush();
      st.p4 = st.chunk;
    }
  flush();
  p8All();
  if (!p1Q.length)
    for (let sd of ["l", "r"]) {
      let S = (k) => structById.get(k + "." + sd) || structById.get(k);
      applyPhase2FasciaFixes(sd, S, (k) => p1Part(S(k)));
    }
  if (!p1Q.length) tubesAll();
  fixStart();
}
// The nerves of data/tubes.json take the place of their mesh.
function tubesAll() {
  for (let id in P9) {
    let st = structById.get(id);
    if (!st || !st.chunk || st.tube || layers[st.sys].ready) continue;
    st.tube = true;
    let formes = P9[id].map((t) =>
        t.axe
          ? // A flat nerve: the radius r becomes half-width r * k and half-thickness r / k, the width lying along w, curved by creux.
            {
              fuseau: Array.from({ length: t.axe.length / 4 }, (_, i) => {
                let [x, y, z, r] = t.axe.slice(i * 4, i * 4 + 4),
                  [k, ...w] = t.plat.slice(i * 4, i * 4 + 4);
                return [x, y, z, r * k, r / k, ...w, t.creux?.[i] || 0];
              }),
              rond: 1,
            }
          : { tube: Array.from({ length: t.length / 4 }, (_, k) => t.slice(k * 4, k * 4 + 4)), rond: 1 },
      ),
      { pos, idx } = buildTubes({ formes }, 0, isLite);
    p3Join(st, { pos, idx, rep: 1 });
    st.p4 = st.chunk;
    p1Log.push({ id, tubes: formes.length });
  }
}
// The muscles of data/muscles.json, a few at a time.
function p8All() {
  let list = [];
  for (let sd of ["l", "r"])
    for (let id of new Set(Object.keys(P8).map((k) => k.replace(/\.[lr]$/, "")))) {
      let st = structById.get(id + "." + sd) || structById.get(id),
        field = P8[id + "." + sd] || P8[id];
      if (!st || !st.chunk || !field || layers[st.sys].ready || st.p8 === st.chunk) continue;
      st.p8 = st.chunk;
      st.still = null;
      list.push({ st, field, sg: st.id.endsWith(".r") || (st.id === id && structById.has(id + ".l")) ? -1 : 1 });
    }
  for (let i = 0; i < list.length; i += 8) {
    let L = list.slice(i, i + 8);
    fixAdd({
      writes: L.map((x) => x.st),
      make: () => ({ kind: "muscles", msg: { list: L.map(({ st, field, sg }) => ({ ...partCopy(st), field, sg })) } }),
      done: (out) =>
        L.forEach(({ st }, k) => {
          st.still = partCopy(st);
          st.chunk.pos.set(out[k], st.v0 * 3);
          p1Done(st);
        }),
    });
  }
}
// Read only when a layer has to be corrected here.
var coursesP;
function coursesLoad() {
  if (/[?&]brut(&|$)/.test(location.search)) P4 = {};
  if (P4) return;
  let sans = (w) => new RegExp("[?&]avant-(" + w + ")(&|$)").test(location.search);
  return (coursesP ||= Promise.all(
    [
      "trajets",
      ...(sans("os") ? [] : ["hors-os"]),
      ...(sans("os|nerfs") ? [] : ["nerfs"]),
      ...(sans("os|vaisseaux") ? [] : ["vaisseaux-" + (isLite ? "fluide" : "detaille")]),
      ...(sans("os|muscles") ? [] : ["muscles"]),
      ...(sans("os|nerfs|tubes") ? [] : ["tubes"]),
    ].map((f) => fetch("data/" + f + ".json").then((r) => (r.ok ? r.json().then((j) => [f.replace(/-(fluide|detaille)$/, ""), j]) : Promise.reject(new Error(f + " " + r.status))))),
  )
    .then(async (L) => {
      buildTubes = (await import("../../ajouts.js")).buildMesh;
      let J = Object.fromEntries(L),
        nodes = (j = {}) => {
          for (let k in j) j[k] = Float32Array.from(j[k], (v) => v / 1e4);
          return j;
        };
      P5 = nodes(J["hors-os"]);
      P6 = nodes(J.nerfs);
      P7 = J.vaisseaux || {};
      for (let k in P7) P7[k] = new Int16Array(Uint8Array.from(atob(P7[k]), (c) => c.charCodeAt(0)).buffer);
      P8 = J.muscles || {};
      for (let k in P8) P8[k] = { h: P8[k].h / 1e3, n: Float32Array.from(P8[k].n, (v, i) => v / [1e4, 100, 1e5][Math.floor((i % 9) / 3)]) };
      P9 = J.tubes || {};
      P4 = nodes(J.trajets);
    })
    .catch((e) => {
      // Without them the nerves would stay out of place with no sign of it: the layer fails, and asks again at the next tap.
      coursesP = null;
      throw e;
    }));
}
// 2. Abdominal wall: aponeurotic weight 0..1 per vertex (the muscle shader sharpens it with the fibre noise into pearly ivory), fleshy parts left as they are. Landmarks from the real geometry: the
// linea semilunaris is the lateral border of rectus abdominis (per height), the anterior superior iliac spine is the bony landmark.
// Transversus and internal oblique turn aponeurotic at the linea semilunaris. External oblique: its fleshy fibres end on a line from the
// top of the linea semilunaris (9th costal cartilage) to the ASIS, and none run in front of / below the ASIS (inguinal ligament,
// aponeurosis of the groin). Front wall only (in front of rectus' back face less 3 cm): the posterior aponeurosis of transversus is left.
var P1_APO = ["External abdominal oblique muscle", "Internal abdominal oblique muscle", "Transversus abdominis muscle"];
function p1Apo(T, ra, asis, eo, apw) {
  let P = ra.pos,
    b = new Map();
  for (let i = ra.v0; i < ra.v1; i++) {
    let k = Math.round(P[i * 3 + 1] * 100),
      m = b.get(k);
    if (!m) b.set(k, (m = [0, 1 / 0]));
    m[0] = Math.max(m[0], Math.abs(P[i * 3]));
    m[1] = Math.min(m[1], P[i * 3 + 2]);
  }
  let ks = [...b.keys()].sort((x, y) => x - y),
    at = (y) => {
      let k = Math.min(ks[ks.length - 1], Math.max(ks[0], y * 100)),
        i = Math.floor(k),
        f = k - i,
        u = b.get(i) || b.get(i + 1) || b.get(i - 1),
        v = b.get(i + 1) || u;
      return u ? [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f] : [0, -1 / 0];
    },
    yt = ks[ks.length - 1] / 100,
    xt = at(yt)[0],
    ax = Math.abs(asis[0]),
    ss = (a, c, x) => {
      let t = Math.min(1, Math.max(0, (x - a) / (c - a)));
      return t * t * (3 - 2 * t);
    };
  for (let i = T.v0; i < T.v1; i++) {
    let x = Math.abs(T.pos[i * 3]),
      y = T.pos[i * 3 + 1],
      z = T.pos[i * 3 + 2],
      [xs, zb] = at(y),
      a;
    if (eo) {
      let xj = xt + (ax - xt) * Math.min(1, Math.max(0, (yt - y) / (yt - asis[1])));
      a = Math.max(1 - ss(xj - 0.018, xj + 0.022, x), ss(asis[1] + 0.01, asis[1] - 0.005, y) * ss(asis[2] - 0.03, asis[2] - 0.012, z));
    } else a = 1 - ss(xs - 0.018, xs + 0.022, x);
    a *= ss(zb - 0.035, zb - 0.025, z);
    if (a > apw[i]) apw[i] = a;
  }
}
// Phase 1 pass, run each time a file is decoded (DS): a fix is queued once its targets and all its refs are loaded, in whichever quality
// (models/ or lite/) they came from, and again if they are reloaded (new chunk). Moves are made on the merged world-space positions; a
// group is copied into one array, moved, and copied back. The queue runs one fix per idle callback, so loading never freezes for the
// whole set, and drops the shared ray structures when it is done.
function p1Part(st) {
  let c = st && st.chunk;
  return (
    c && {
      pos: c.pos,
      idx: c.all,
      v0: st.v0,
      v1: st.v1,
      i0: st.i0,
      i1: st.i1,
    }
  );
}
// A vessel moved in the page gets the normals of its new shape (renormal, calculs.js; assemble does it for data/calculs).
var isVessel = (st) => /^(arteries|veins)$/.test(layers[st.sys].key);
function vesselLight(st) {
  let c = st.chunk;
  if (!isVessel(st) || !c.full) return;
  renormal(c.pos, c.full.normal, c.all, st.v0, st.v1, st.i0, st.i1);
  chunkWrite(c, st.v0, st.v1, { normal: c.full.normal });
}
function p1Done(st) {
  let c = st.chunk,
    m = st.meshes[0],
    P = c.pos,
    v = new Vector3();
  st.box.makeEmpty();
  for (let i = st.v0; i < st.v1; i++) st.box.expandByPoint(v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]));
  st.box.getBoundingSphere(m.geometry.boundingSphere); // the same one as its highlight
  chunkWrite(c, st.v0, st.v1, { pos: P });
  c.geo.boundingBox.union(st.box);
  c.geo.boundingSphere = c.geo.boundingBox.getBoundingSphere(new Sphere());
  m.geometry.boundsTree = null;
  st.rev++;
}
// A structure as the jobs of calculs.js read it: to move (partCopy), or only to lean on (partShared: sent once to each worker as long as it
// does not move, st.rev).
var partCopy = (st) => ({ pos: st.chunk.pos.slice(st.v0 * 3, st.v1 * 3), idx: st.chunk.all.slice(st.i0, st.i1), base: st.v0 }),
  partKey = (st) => st.id + "#" + st.rev,
  partShared = (st) => ({ key: partKey(st), kind: "part", data: () => partCopy(st) });
// refs of a job: name -> structure, or both sides for a name ending in *. still: the muscles as they were before data/muscles.json.
function partRefs(names, S, still) {
  let refs = {},
    shared = [],
    use = (st) => {
      if (still && st.still) return (shared.push({ key: st.id + "#still", kind: "part", data: () => st.still }), st.id + "#still");
      return (shared.push(partShared(st)), partKey(st));
    };
  for (let k of names) {
    let L = k.endsWith("*") ? ["l", "r"].map((s) => structById.get(k.slice(0, -1) + "." + s)) : S(k);
    if (Array.isArray(L)) refs[k] = L.filter((st) => st && st.chunk).map(use);
    else if (L && L.chunk) refs[k] = use(L);
  }
  return { refs, shared };
}
// Fix n of a list (1: p1Fix, 2: p2Fix) on its loaded targets.
function fixRun(list, n, S, valid) {
  let F = (list === 1 ? p1Fix : p2Fix)[n],
    ids = F.ids || [F.id],
    names = [...F.refs, ...(F.anchors || [])],
    Ts;
  fixAdd({
    reads: names.flatMap((k) => (k.endsWith("*") ? ["l", "r"].map((s) => structById.get(k.slice(0, -1) + "." + s)) : S(k))),
    writes: ids.map(S),
    make() {
      if (!valid()) return null;
      let on = ids.filter((k) => S(k) && S(k).chunk),
        R = partRefs(F.refs, S, list === 1),
        A = partRefs(F.anchors || [], S, list === 1);
      Ts = on.map(S);
      return {
        kind: "fix",
        msg: { list, n, ids: on, targets: Ts.map(partCopy), refs: R.refs, anchors: A.refs },
        shared: [...R.shared, ...A.shared],
      };
    },
    done({ res, pos, cut }) {
      Ts.forEach((st, k) => {
        st.chunk.pos.set(pos[k], st.v0 * 3);
        p1Done(st);
      });
      if (cut) p2Open(Ts[0], cut);
      return { id: Ts.map((st) => st.id).join(" + "), ...res };
    },
  });
}

// What other files change here (an import is read-only).
function setFAt(v) {
  return (fAt = v);
}

export { P1_APO, P7, coursesLoad, fAt, fibAt, fixRun, isVessel, p1Apo, p1Done, p1Part, p3Join, p4All, p4Move, partCopy, partRefs, setFAt };
