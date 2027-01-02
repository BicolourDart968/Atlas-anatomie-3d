import { Vt as Box3, Mt as Color, cm as computeBoundsTree, xn as Group } from "../../vendor/three.bundle.js";
import * as moteur from "../../moteur.js";
import { readModel, readPatches } from "../../calculs.js";
import { controls, gS, isLite, requestRender } from "../coeur/scene.js";
import {
  SLICE,
  atlasIndex,
  chunks,
  examState,
  layers,
  p1Busy,
  p1Q,
  pointersDown,
  setChunksDirty,
  structById,
  structures,
  toast,
  yieldMain,
} from "../coeur/etat.js";
import { modes } from "../coeur/modes.js";
import { Zh, wzP } from "../rendu/camera.js";
import { chunkWrite, gltfLoader } from "../rendu/materiaux.js";
import { shaderWarmLayer } from "../rendu/prechauffe.js";
import { isSelectedLayer } from "../coeur/visibilite.js";
import { bodyZone } from "../rendu/vue-loin.js";
import { coursesLoad, p3Join, p4All } from "./corrections.js";
import { applyPhase1AnatomicalFixes, loadFixMuscles } from "./file-corrections.js";
import { fasciaBuild } from "./fascias.js";
import { applyTendonWeights, fibDraw, twBusy } from "../rendu/fibres.js";
import { bi, chunksMake } from "./assemblage.js";
import { addedBuild, addedMake } from "./structures-ajoutees.js";

// ---- A layer opened by a tap appears region by region (bodyZone), each when all its chunks are there, those near what the camera looks at
// first. Its state is still "loading": nothing can be picked or counted on before the end, as before. Only with the corrections already
// made (layer.ready), once its shaders and its textures are there (layer.look), and never for the modes, which choose what they show.
var ZONES = [[0, 1.6], [0.35, 1.05], [-0.35, 1.05], [0.12, 0.45], [-0.12, 0.45], [0, 1.27], [0, 0.98]], // about the middle of each
  zoneLeft = new Map(), // chunks still to come, by layer and region
  listed = new Map(), // files whose chunks are counted there; true: the layers of the file are complete each on its own (apart)
  zoneCount = (list, by) => {
    let { sys } = list[0].st;
    for (let k of [sys + ":" + list.zone, sys]) zoneLeft.set(k, (zoneLeft.get(k) || 0) + by);
  };
// Every chunk of the layer is there, whatever the other layers of its files still lack: loadLayer goes on (layer.whole).
function layerReveal(layer) {
  if (layer.whole && !zoneLeft.get(layer.i) && layer.files.every((f) => listed.get(f))) layer.whole();
  if (layer.state !== "loading" || !layer.on || !layer.gradual || !layer.look || examState.on) return;
  if ((READY.test(layer.key) && !layer.ready) || !layer.files.every((f) => listed.has(f))) return;
  for (let c of chunks)
    if (c.sys === layer.i && (!c.open || !layer.group.visible) && !zoneLeft.get(c.sys + ":" + c.zone)) {
      c.open = layer.group.visible = setChunksDirty(true);
      requestRender();
    }
}
var LS = new Box3();
// A decoded file: its structures are grouped by zone of the body, and each group put together by a worker. Those loaded hidden, for the
// corrections, wait until no shown layer is loading.
// i: the structures of the file, [{ id, parts }] (sceneParts, packedParts).
async function ingestModel(i, file) {
  let shown = () => layers.some((l) => l.on && l.files.includes(file));
  while (!shown() && layers.some((l) => l.on && l.state === "loading")) await new Promise((r) => setTimeout(r, 30));
  let t = new Map();
  for (let { id, parts: s } of i) {
    let n = structById.get(id),
      place = atlasIndex.snc.replaced?.[id]; // [file, former file]: a mesh of the model that data/snc.json draws again
    if (!n || !s.length || n.chunk || (place && place[0] !== file)) continue; // chunk: made before a failure of the same file
    n.box = new Box3();
    for (let o of s) n.box.union(LS.copy(o.box).applyMatrix4(o.matrixWorld));
    let zone = bodyZone(n.box.getCenter(bi)),
      r = n.sys + ":" + zone + (n.id === "Linea alba" ? "f" : "");
    if (!t.has(r)) t.set(r, Object.assign([], { zone }));
    t.get(r).push({
      st: n,
      parts: s,
    });
  }
  let lists = [...t.values()],
    order = ZONES.map(([x, y]) => Math.hypot(x - controls.target.x, y - controls.target.y));
  lists.sort((a, b) => order[a.zone] - order[b.zone]);
  for (let L of lists) zoneCount(L, 1);
  let users = layers.filter((l) => l.files.includes(file));
  await Promise.all(users.map(readyLoad));
  let apart = !COMPUTE && users.every((l) => l.ready || !READY.test(l.key));
  listed.set(file, apart);
  users.forEach(layerReveal);
  try {
    await chunksMake(lists, order, apart);
  } catch (e) {
    listed.delete(file);
    throw e;
  }
  loadFixMuscles();
  setChunksDirty(true);
  requestRender();
}
var bvI = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 400 }) : setTimeout(f, 40)),
  bvOn = false;
// Raycast trees of the layers shown, built at idle once nothing loads, moves or is being corrected (a correction drops the tree).
function bvWarm() {
  if (bvOn || RECORD) return; // building a tree sorts the triangles
  bvOn = true;
  bvI(bvRun);
}
function bvRun(d) {
  if (pointersDown || wzP || performance.now() - Zh < 500 || p1Busy || p1Q.length || twBusy || layers.some((s) => s.state === "loading"))
    return void setTimeout(() => bvI(bvRun), 200);
  let t = performance.now();
  for (let a of layers) {
    if (!a.on) continue;
    for (let m of a.meshes) {
      if (m.geometry.boundsTree) continue;
      if (d && !d.didTimeout ? d.timeRemaining() < 3 : performance.now() - t > 6) return void bvI(bvRun);
      computeBoundsTree.call(m.geometry);
    }
  }
  bvOn = false;
}

// ---- Corrections computed beforehand (data/calculs/<quality>/<layer>.bin, written by outils/precalcul.mjs): the places after the fixes and
// the courses, the tendon weights, the generated sheets. A layer that has its file (layer.ready: patches by structure number) needs none
// of the fixes below, nor the layers they read. Without it (missing file), or with ?calcul in the URL, everything is computed as before:
// this is how the tool makes the files (?calcul=releve keeps what each structure was before the fixes, in st.raw).
var READY = /^(muscular|nervous|arteries|veins|fascia|lymphoid)$/,
  COMPUTE = /[?&](calcul|brut|avant-os|avant-nerfs|avant-vaisseaux|avant-muscles|avant-tubes|ajouts)(=|&|$)/.test(location.search),
  RECORD = /[?&]calcul=releve(&|$)/.test(location.search),
  patchOf = (st, what) => {
    let p = layers[st.sys].ready && layers[st.sys].ready.get(st.i);
    return p && p.what & what ? p : null;
  };
function readyLoad(layer) {
  if (COMPUTE || !READY.test(layer.key)) return Promise.resolve();
  return (layer.readyP ||= fetch(`data/calculs/${isLite ? "fluide" : "detaille"}/${layer.key}.bin`)
    .then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.arrayBuffer();
    })
    .then((b) => void (layer.ready = readPatches(b)))
    .catch((e) => console.warn("Corrections à calculer : " + layer.key, e)));
}
// The meshes given whole: sheets that no model has, and structures that a fix lengthens.
async function readyBuild(layer) {
  let t = performance.now();
  for (let [i, p] of layer.ready || []) {
    let st = structures[i];
    if (!(p.what & 8) || st.full) continue;
    if (performance.now() - t > SLICE) {
      await yieldMain();
      t = performance.now();
    }
    let m = { pos: new Float32Array(p.n * 3), idx: new Uint32Array(p.ni) },
      nor = new Int16Array(p.n * 3);
    moteur.applyPatch(p, m.idx, 0, m.pos, null, 0, nor);
    st.full = true;
    if (st.chunk) p3Join(st, { ...m, rep: 1 });
    else fasciaBuild(st, m);
    chunkWrite(st.chunk, 0, p.n, { normal: nor });
    if (st.chunk.full) st.chunk.full.normal.set(nor);
  }
}

// ---- Layer loading (loadModelFile, loadLayer, setLayer).
var Rc = {},
  // Moments of the start, up to the skeleton, read by outils/mesure-page.js.
  startMark = (name) => layers[0].state === "loading" && performance.mark("atlas " + name);
// ---- Model files, as the structures ingestModel takes: a part has material (name, color), box, matrixWorld, and geometry or packed.
// - packedParts: data/modeles, the light quality, still packed (the workers open it, see mesh in moteur.c). The same geometry as Draco gives, to
//   the bit, for a tenth of its time. ?draco in the URL reads the glTF files instead, to compare.
// - sceneParts: a glTF scene, for the detailed quality.
var PACKED = isLite && !/[?&]draco(&|$)/.test(location.search);
function packedParts(buffer) {
  let { materials, nodes, meshes } = readModel(buffer),
    M = materials.map(([name, r, g, b]) => ({ name, color: new Color().setRGB(r, g, b) })),
    boxes = new Map(meshes.flat().map((p) => [p, new Box3().setFromArray(p.box)]));
  return nodes.map(({ id, mesh, place: p }) => {
    let o = new Group();
    o.position.fromArray(p, 0);
    o.quaternion.fromArray(p, 3);
    o.scale.fromArray(p, 7);
    o.updateMatrixWorld(true);
    return { id, parts: meshes[mesh].map((x) => ({ material: M[x.material], box: boxes.get(x), matrixWorld: o.matrixWorld, packed: x.packed })) };
  });
}
function sceneParts(scene) {
  let list = [];
  scene.updateMatrixWorld(true);
  scene.traverse((e) => {
    if (!structById.has(e.userData && e.userData.zid)) return;
    let parts = (e.isMesh ? [e] : e.children.filter((o) => o.isMesh)).filter((o) => o.geometry.index && o.geometry.attributes.normal);
    for (let o of parts) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      o.box = o.geometry.boundingBox;
    }
    list.push({ id: e.userData.zid, parts });
  });
  return list;
}
// ---- Progress of the first file, the skeleton: on a slow network it takes seconds, with nothing else on the screen. onReceived is set by main
// for that file only; the others show their progress in the layers panel.
var onReceived = null;
async function receive(r, total, told) {
  if (!told || !r.body || !total) return r.arrayBuffer();
  let reader = r.body.getReader(),
    parts = [],
    n = 0;
  for (let c; !(c = await reader.read()).done; told(Math.min(1, n / total))) parts.push(c.value), (n += c.value.length);
  let all = new Uint8Array(n);
  n = 0;
  for (let p of parts) all.set(p, n), (n += p.length);
  return all.buffer;
}
function loadModelFile(i, t) {
  let told = onReceived;
  if (!Rc[i] && PACKED)
    Rc[i] = fetch("data/modeles/" + atlasIndex.files[i].replace(/^.*\//, "").replace(".glb", ".bin"))
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return receive(r, !r.headers.get("content-encoding") && +r.headers.get("content-length"), told);
      })
      .then((b) => {
        startMark("reçu");
        if (t) t({ loaded: b.byteLength });
        let list = packedParts(b);
        startMark("décodé");
        return ingestModel(list, i);
      })
      .then(() => startMark("assemblé"))
      .catch((e) => {
        throw (delete Rc[i], e);
      });
  if (!Rc[i]) {
    let e = isLite && gS.test(atlasIndex.files[i]) ? "lite/" : "models/";
    Rc[i] = fetch(e + atlasIndex.files[i].replace(".glb", ".json"))
      .then((n) => {
        if (!n.ok) throw new Error("HTTP " + n.status);
        // The size sent is that of the compressed file: the one received is known from the model's, written in base64.
        return told ? receive(n, (atlasIndex.systems[0].bytes[0] * 4) / 3, told).then((b) => JSON.parse(new TextDecoder().decode(b))) : n.json();
      })
      .then((n) => {
        startMark("reçu");
        let r;
        if (Uint8Array.fromBase64) r = Uint8Array.fromBase64(n.glb);
        else {
          let s = atob(n.glb);
          r = new Uint8Array(s.length);
          for (let o = 0; o < s.length; o++) r[o] = s.charCodeAt(o);
        }
        if (t)
          t({
            loaded: r.length,
          });
        return gltfLoader.parseAsync(r.buffer, "");
      })
      .then((n) => (startMark("décodé"), ingestModel(sceneParts(n.scene), i)))
      .then((n) => (startMark("assemblé"), n))
      .catch((n) => {
        throw (delete Rc[i], n);
      });
  }
  return Rc[i];
}
function loadLayer(i) {
  if (i.state === "on") return Promise.resolve();
  if (i.promise) return layerReveal(i), i.promise; // closed, then asked for again
  i.state = "loading";
  let t = i.bytes.reduce((s, r) => s + r, 0),
    e = i.files.map(() => 0),
    n = (s) => {
      i.bar.style.width = Math.min(100, s * 100) + "%";
    };
  n(0.03);
  i.promise = Promise.all([
    addedMake(i),
    Promise.all([shaderWarmLayer(i.key).then(() => startMark("shaders")), i.key === "muscular" && fibDraw()]).then(() => {
      i.look = true;
      layerReveal(i);
    }),
    readyLoad(i).then(() => (i.ready || !READY.test(i.key) ? null : coursesLoad())),
    Promise.race([
      new Promise((ok) => (i.whole = ok)),
      Promise.all(
        i.files.map((s, r) =>
          loadModelFile(s, (o) => {
            e[r] = o.loaded;
            n((e.reduce((a, c) => a + c, 0) / t) * 0.9);
          }),
        ),
      ),
    ]),
  ])
    .then(() => addedBuild(i))
    .then(() => readyBuild(i))
    .then(() => {
      i.state = "on";
      setChunksDirty(true);
      for (let l of layers) l.failed = false; // the network is back
      // Once per layer, not per file: with only some of the tendons known, the weights (and their time) were for nothing. Asked for before
      // the fixes, which wait for the round to have read the muscles (fixPump).
      try {
        applyTendonWeights();
      } catch (e) {
        console.error("Tendon weights", e);
      }
      try {
        applyPhase1AnatomicalFixes();
      } catch (e) {
        console.error("Phase 1", e);
      }
      n(0);
      requestRender();
    })
    .catch((s) => {
      throw (
        (i.state = "off"),
        (i.promise = null),
        (i.on = false),
        (i.input.checked = false),
        (i.group.visible = false),
        n(0),
        (i.failed = true),
        p4All(), // the courses of the other layers were waiting for this one
        toast(`Le chargement de \xAB ${i.fr} \xBB a \xE9chou\xE9. V\xE9rifiez la connexion puis r\xE9essayez.`),
        s
      );
    });
  layerReveal(i); // its files may be there already
  return i.promise;
}
// gradual: asked for by a tap, the layer may appear region by region (layerReveal).
async function setLayer(i, t, gradual = false) {
  i.on = t;
  i.gradual = gradual;
  i.input.checked = t;
  if (t) await loadLayer(i);
  if (t) bvWarm();
  i.group.visible = i.on && !examState.on;
  if (!i.on && isSelectedLayer(i.i)) modes.deselect();
  modes.lobeSync();
  requestRender();
}

// What other files change here (an import is read-only).
function setOnReceived(v) {
  return (onReceived = v);
}

export { READY, RECORD, ZONES, bvWarm, layerReveal, listed, loadLayer, patchOf, setLayer, setOnReceived, zoneCount };
