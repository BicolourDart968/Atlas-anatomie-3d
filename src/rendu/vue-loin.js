import {
  Xt as BufferAttribute,
  De as BufferGeometry,
  Mt as Color,
  Ve as DoubleSide,
  yn as FrontSide,
  ys as MathUtils,
} from "../../vendor/three.bundle.js";
import { FAR_CELL, FAR_THIN } from "../../calculs.js";
import * as moteur from "../../moteur.js";
import * as ouvriers from "../../ouvriers.js";
import { Lo, camera, canvas, controls, isLite, isTouch, nearMaterial, one, renderer, requestRender, xrayMaterial } from "../coeur/scene.js";
import { FX } from "./reglages.js";
import { $, THIN_LAYERS, chunks, examState, layers, pointersDown, setChunksDirty, yieldMain } from "../coeur/etat.js";
import { brainKeep, cut, masteryKeep, modes, motion } from "../coeur/modes.js";
import { setFibAni } from "./image.js";
import { halfWarm, openSheet, sheetsRead, veilWarm } from "./allegements.js";
import { materials } from "./materiaux.js";
import { setCoupeJob } from "./image-fixe.js";
import { rebuildChunkIndex } from "./surbrillance.js";
import { fadeActive, isSelectedLayer, isSelectedPart, isShown } from "../coeur/visibilite.js";
import { explodeU } from "./deformations.js";

// ---- Far view. Seen whole on a phone, the body has several triangles per pixel: they cost most of the frame and are not seen. While the
// view moves, a chunk far enough is drawn with the triangles of farIndex (calculs.js, a sixth to a half of them), the still image with all.
// A chunk has two views: 0 all its triangles, 1 those from afar. Each keeps the triangles of its shown structures: all (attr), or a
// selection (draw), made when it is first drawn after a change (sig).
// The view from afar has a geometry of its own (geo), with a copy of its few vertices alone (verts: their numbers in the chunk), made again
// when the attribute it comes from changes (farCopy): corrections, tendons, exploded view, movements. Its triangles are asked of a worker once the layers shown
// are loaded (farMake), and only where they serve: on a touch screen.
// Far enough: a cube of farIndex is under FAR_PIXELS pixels (of the screen, not of the page) at the centre of the chunk. FX.far, for the bench: true, false, or null (by itself).
// In Détaillée the cubes are of 2 mm and serve from where they are under 4 pixels (0.9 m on a phone, the body well over the screen): those of 6 mm left
// dents in the sheets of the abdomen and moved the edges of the tendons, and all of it jumped back into place when the body stopped. From 2.5 pixels only (1.4 m), the
// body filling the screen was the slowest view: all triangles, 41 ms per image on a Mali-G68 against 25. 1 mm for the bones and muscles of the head: 2 mm
// opened the seam between the two halves of the lips.
// In Détaillée the bones, joints and muscles have a third view, FAR_AGAIN times coarser (3 mm), by the same rule: from 1.4 m on, the whole body. On a
// Mali-G68, 27 to 22 ms per image. c.far: 0 all the triangles, 1 or 2 the view in force (c.views).
var FAR_AGAIN = 1.5,
  FAR_PIXELS = isLite ? 5 : 4,
  FAR_FINE = 0.002,
  FAR_FACE = 0.001,
  FAR_JOBS = 4,
  farPin = null,
  chunkView = (geo, all, verts) => {
    let attr = new BufferAttribute(all, 1);
    return { geo, all, verts, attr, draw: null, drawAttr: null, sig: 0, index: attr, count: 1 / 0 };
  },
  farSize = (c) => (isLite ? FAR_THIN[layers[c.sys].key] || FAR_CELL : /^(skeletal|muscular|joints)$/.test(layers[c.sys].key) && c.geo.boundingSphere?.center.y > 1.42 ? FAR_FACE : FAR_FINE),
  farAsked = [],
  farBusy = false;
// A geometry draws its identifier with Math.random, at a moment that depends on the workers: smoke.mjs, which replays Math.random from a seed,
// would no longer get the same quiz questions. This identifier is not used.
function farGeometry() {
  let random = Math.random;
  Math.random = () => 0;
  try {
    return new BufferGeometry();
  } finally {
    Math.random = random;
  }
}
async function farMake() {
  if (farBusy || (!isTouch && farPin === null)) return;
  farBusy = true;
  await Promise.race([sheetsRead, new Promise((r) => setTimeout(r, 5000))]); // a network that hangs must not cost the far views
  let running = new Set();
  while (farAsked.length || running.size) {
    if (!farAsked.length) {
      await Promise.race(running); // a second view that comes asks for the third
      continue;
    }
    // Not while a layer is awaited: its files come first, and the copies cost the page a few milliseconds.
    // FX.etale: nor under a finger.
    while (layers.some((l) => l.on && l.state === "loading") || (FX.etale && pointersDown)) await new Promise((r) => setTimeout(r, 50));
    // A few at a time: each one carries a copy of its chunk, and all of them together would take as much memory as the layers.
    while (running.size >= FAR_JOBS) await Promise.race(running);
    let c = farAsked.shift(),
      level = c.views[1] ? 2 : 1,
      structs = c.structs.slice().sort((a, b) => openSheet(b) - openSheet(a)), // two draws at most, see Back faces
      msg = { ranges: structs.map((s) => [s.v0, s.v1, s.i0, s.i1]), size: farSize(c) * (level > 1 ? FAR_AGAIN : 1), least: FAR_THIN[layers[c.sys].key] ? 0.0015 : 0.001 };
    // Up to 15 MB to copy for a chunk of the head: one array per task with FX.etale.
    for (let [k, a] of [["pos", c.pos], ["vx", c.vx], ["index", c.all]]) {
      msg[k] = a.slice();
      if (FX.etale) await yieldMain();
    }
    let job = ouvriers
      .run("far", msg, { rank: () => 1, transfer: [msg.pos.buffer, msg.vx.buffer, msg.index.buffer] })
      .then(({ out }) => {
        c.farOrder = structs;
        let view = chunkView(farGeometry(), out.index, out.verts);
        view.ranges = new Map(structs.map((s, k) => [s, out.ranges[k]]));
        view.sig = -2; // to be made
        c.views[level] = view;
        farCopy(c, level);
        if (level > 1) return;
        if (vus) vus.feed();
        if (!isLite && !FAR_THIN[layers[c.sys].key]) farAsked.push(c); // its third view, after the second of all the others
      })
      .catch((e) => console.warn("Vue de loin", e)) // the chunk keeps all its triangles
      .then(() => running.delete(job));
    running.add(job);
    await yieldMain();
  }
  farBusy = false;
}
// The graphics chip has the copy: the page does not keep its own.
function farSent() {
  this.array = null;
}
// A graphics context lost (a phone does it to a page in the background) and given back: three.js sends every attribute again, but these have
// nothing left to send. They are copied again, all of them (frame), and the setting of the fibre textures too.
canvas.addEventListener("webglcontextrestored", () => {
  for (let c of chunks) for (let w of c.views.slice(1)) if (w) for (let a of Object.values(w.geo.attributes)) a.from = null;
  setFibAni(0);
  setCoupeJob(null); // its first slices are lost
  requestRender(); // nothing else asks for an image
});
// Not given back within a few seconds while the page is in view: say so, and offer to reload where the student was.
var viewLost = 0;
function viewLostCheck() {
  if (!viewLost) return;
  if (document.hidden) return void (viewLost = setTimeout(viewLostCheck, 2000));
  atlasFatal(
    "L'affichage 3D s'est arrêté. Rechargez pour le retrouver, avec les mêmes couches et la même vue.",
    () => {
      if (!examState.on) modes.resumeKeep();
      location.reload();
    },
    true,
  );
}
canvas.addEventListener("webglcontextlost", () => {
  clearTimeout(viewLost);
  viewLost = setTimeout(viewLostCheck, 4000);
});
canvas.addEventListener("webglcontextrestored", () => {
  clearTimeout(viewLost);
  viewLost = 0;
  $("#fatal").hidden = true;
});
function farCopy(c, level) {
  let { geo, verts } = c.views[level],
    from = c.geo.attributes,
    n = verts.length;
  geo.boundingSphere = c.geo.boundingSphere;
  for (let k in geo.attributes) if (!from[k]) geo.deleteAttribute(k);
  for (let k in from) {
    let a = from[k],
      b = geo.attributes[k],
      size = a.itemSize;
    if (b && b.from === a && b.fromVersion === a.version) continue;
    let array = new a.array.constructor(n * size);
    for (let i = 0, o = 0; i < n; i++) for (let j = 0, v = verts[i] * size; j < size; j++) array[o++] = a.array[v++];
    if (!b || b.itemSize !== size || b.kind !== array.constructor || b.normalized !== a.normalized) {
      geo.setAttribute(k, (b = new BufferAttribute(array, size, a.normalized)));
      b.kind = array.constructor;
      b.onUpload(farSent);
    } else b.array = array;
    b.from = a;
    b.fromVersion = a.version;
    b.needsUpdate = true;
  }
}
function showView(c) {
  let w = c.views[c.far];
  if (w.sig !== c.sig) {
    w.sig = c.sig;
    w.index = w.attr;
    w.count = 1 / 0;
    if (!c.structs.every(isShown)) {
      if (!w.draw) {
        w.draw = new w.all.constructor(w.all.length);
        w.drawAttr = new BufferAttribute(w.draw, 1);
      }
      let n = 0,
        from = -1; // the first element of draw that changes: what comes before is on the card already
      for (let s of c.far ? c.farOrder : c.structs) {
        if (!isShown(s)) continue;
        let part = c.far ? w.all.subarray(...w.ranges.get(s)) : w.all.subarray(s.i0, s.i1);
        for (let k = 0; from < 0 && k < part.length; k++) if (w.draw[n + k] !== part[k]) from = n + k;
        if (from >= 0) w.draw.set(part, n);
        n += part.length;
      }
      // FX.etale: only the changed end of the list is sent (all of it the first time, and after a lost context).
      if (!FX.etale) w.drawAttr.clearUpdateRanges();
      else if (from >= 0) w.drawAttr.addUpdateRange(from, n - from);
      if (from >= 0 || !FX.etale) w.drawAttr.needsUpdate = true;
      w.index = w.drawAttr;
      w.count = n;
    }
  }
  w.geo.setIndex(w.index);
  w.geo.setDrawRange(0, w.count);
  c.mesh.geometry = w.geo;
}
Object.defineProperty(FX, "far", {
  get: () => farPin,
  set: (v) => {
    farPin = v;
    farMake();
    farViews(false);
    requestRender();
  },
});
function farViews(moving) {
  let reach = (canvas.clientHeight * Lo) / (2 * Math.tan(MathUtils.degToRad(camera.fov) / 2) * FAR_PIXELS);
  for (let c of chunks) {
    let b = c.geo.boundingSphere,
      away = camera.position.distanceTo(b.center) / (reach * farSize(c)),
      far = !c.views[1] || !(farPin ?? (moving && away > 1)) ? 0 : c.views[2] && away > FAR_AGAIN ? 2 : 1;
    if (far === c.far) continue;
    c.far = far;
    if (!c.empty) showView(c);
  }
}
function updateChunks() {
  setChunksDirty(false);
  if (vus) vus.renew();
  let i = fadeActive(),
    s = renderer.clippingPlanes.length ? DoubleSide : FrontSide;
  for (let m of [materials.bone, materials.muscle]) {
    if (m.side !== s) {
      m.side = s;
      m.needsUpdate = true;
    }
  }
  for (let t of chunks) {
    if (t.dirty) {
      rebuildChunkIndex(t);
      t.dirty = false;
    }
    let e = !examState.on && (i || layers[t.sys].xray);
    t.mesh.visible = !t.empty && (t.open || layers[t.sys].state !== "loading") && !(i && !brainKeep && !isSelectedLayer(t.sys) && t.sys !== 0);
    t.mesh.material = e ? (i && brainKeep ? nearMaterial : xrayMaterial) : masteryKeep ? modes.masteryMat() : t.mat;
    t.mesh.renderOrder = e ? 1 : t.mat.p2ro || 0;
  }
  veilWarm();
  halfWarm();
  if (cut) modes.cutDraw();
}
// ---- Only what can be seen (visibles.js). atlas.fx.vus = true: in motion, from near, on a touch screen, the structures hidden behind others are not
// drawn (on in Détaillée; off in Fluide, and then the file is not even read). atlas.fx.vusEtat: ms of the worker for a view, ms until its answer, frames limited
// and whole, triangles of the last frame and what they would have been.
var vus = null,
  vusOn = false;
Object.defineProperty(FX, "vus", {
  get: () => vusOn,
  set: (v) => {
    vusOn = !!v && isTouch && one;
    if (vusOn && !vus)
      Promise.all([import("../../visibles.js"), moteur.start()])
        .then(([{ visibles }, module]) => {
          vus ||= visibles({
            module,
            chunks,
            camera,
            target: controls.target,
            renderer,
            shown: isShown,
            kept: isSelectedPart,
            thin: (c) => THIN_LAYERS.has(layers[c.sys].key),
            afar: () => FX.vusLoin,
            busy: () => layers.some((l) => l.state === "loading"),
            idle: () => motion.on || examState.on || explodeU.xpK.value > 0 || renderer.clippingPlanes.length > 0,
          });
          vus.on = vusOn;
        })
        .catch((e) => console.warn("Structures visibles", e)); // everything is drawn
    if (vus) vus.on = vusOn;
    requestRender();
  },
});
Object.defineProperty(FX, "vusEtat", { get: () => vus && { ...vus.state } });
if (!isLite && isTouch && one) addEventListener("load", () => setTimeout(() => (FX.vus = true), 1500)); // after the first image
function bodyZone(i) {
  return i.y > 1.42
    ? 0
    : Math.abs(i.x) > 0.165 && i.y > 0.62 && i.y < 1.45
      ? i.x > 0
        ? 1
        : 2
      : i.y < 0.86
        ? i.x > 0
          ? 3
          : 4
        : i.y > 1.12
          ? 5
          : 6;
}
var wS = new Color("#b4483f"),
  RS = new Color("#e3ddd4"),
  dm = new Map(),
  FBR = /^(Linea alba|.*(tendon|aponeuros|retinaculum|iliotibial|thoracolumbar|inguinal ligament|transverse metac|transverse metat))/i,
  FBX = /sheath|bursa|groove|synovial/i,
  FIV = {
    r: Math.round(RS.r * 255),
    g: Math.round(RS.g * 255),
    b: Math.round(RS.b * 255),
    amp: 0.2,
    fb: 1,
  };

export { FBR, FBX, FIV, RS, bodyZone, chunkView, dm, farAsked, farCopy, farMake, farPin, farViews, showView, updateChunks, vus, wS };
