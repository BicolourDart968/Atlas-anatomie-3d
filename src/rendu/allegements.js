import { Ve as DoubleSide, yn as FrontSide } from "../../vendor/three.bundle.js";
import {
  camera,
  controls,
  isTouch,
  landmarkMarker,
  msaa,
  one,
  renderer,
  requestRender,
  rsc,
  scene,
  setResolutionScale,
  xrayMaterial,
} from "../coeur/scene.js";
import { FX, FXU } from "./reglages.js";
import { chunks, femaleFile } from "../coeur/etat.js";
import { exploded, motion } from "../coeur/modes.js";
import { aoInit, aoS, mot, setAoS } from "./image.js";
import { backFront, chunkMaterials, materials, withPlace } from "./materiaux.js";
import { shaderWarm } from "./prechauffe.js";
import { RS0, RSL, noAo, rsPin, rsSeen, rsl, setRsF, setRsG, setRsKey, setRsP, setRsPin, setRsW, setRsX, setRsl } from "./resolution.js";
import { isShown } from "../coeur/visibilite.js";
import { vus } from "./vue-loin.js";
import { explodeU } from "./deformations.js";

// ---- Back faces and Veils: what a frame in motion leaves out. motionSides(true) before the scene is drawn, motionSides(false) after it: a
// still frame, a tap or a compilation never sees these settings. Not with a clipping plane (the inside shows), nor in the motion mode and the
// exploded view (shaders of their own).
// Back faces (FX.envers): bones and muscles never draw theirs, the plain material does, for the sheets and the open vessels, half of its
// triangles for nothing. In motion they go, except those of the structures of data/envers.json (outils/envers.mjs), which would show a hole:
// in a chunk that has both kinds, the runs of triangles of one kind are the groups of the geometry, and material.onBeforeRender sets the side
// of each. A group is one more draw for the processor, so a run without back faces shorter than RUN_LEAST triangles keeps them, with its
// neighbours; the far view has its sheets first (farMake), two runs at most. three.js reads the side at every draw; without needsUpdate the
// program stays the same one. Not on highlightMaterial, which the taps use.
// Veils (FX.voile): three.js draws a transparent double-sided mesh twice, back faces then front faces, and looks for its program again
// each time. Once is enough on a picture that moves; that program is asked for as soon as a veil shows, and waited for (veilWarm).
var RUN_LEAST = 8000,
  openSheets = null, // ids, once read
  openSheet = (s) => +!!openSheets?.has(s.id);
var backMixed = [], // among them, those with groups
  veilReady = new Set(),
  sheetsRead =
    one &&
    isTouch &&
    new Promise((go) => addEventListener("load", () => setTimeout(go, 1500)))
      .then(() => fetch("data/envers.json"))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then(async (ids) => void (openSheets = new Set(ids.concat((await femaleFile)?.ouvertes || []))))
      .catch((e) => console.warn("Faces arrière", e)); // everything keeps its back faces
// The runs of a view of a chunk: groups (materialIndex 1: with back faces), or a boolean if it is all of one kind (true: no back faces).
function backRuns(c) {
  let w = c.views[c.far];
  if (w.runs !== undefined && w.runSig === w.sig && w.runIndex === w.index) return w.runs;
  let groups = [],
    at = 0,
    add = (list, start, count, materialIndex) => {
      let last = list[list.length - 1];
      if (last && last.materialIndex === materialIndex && last.start + last.count === start) last.count += count;
      else list.push({ start, count, materialIndex });
      return list;
    };
  for (let s of c.far ? c.farOrder : c.structs) {
    let [a, b] = c.far ? w.ranges.get(s) : [s.i0, s.i1];
    if (w.index !== w.attr) {
      if (!isShown(s)) continue;
      b = at + b - a;
      a = at;
    } else if (a > at) add(groups, at, a - at, 1); // triangles that no structure claims any more (p3Join): drawn, as in a still frame
    at = Math.max(at, b);
    if (b > a) add(groups, a, b - a, openSheet(s));
  }
  if (w.index === w.attr && w.all.length > at) add(groups, at, w.all.length - at, 1);
  if (groups.length > 2) {
    let kept = [];
    for (let g of groups) add(kept, g.start, g.count, g.count < RUN_LEAST * 3 ? 1 : g.materialIndex);
    groups = kept;
  }
  w.runSig = w.sig;
  w.runIndex = w.index;
  return (w.runs = groups.length > 1 ? groups : !groups[0]?.materialIndex);
}
function motionSides(on) {
  let plain = materials.plain;
  if (!on) {
    for (let m of backMixed) {
      m.material = plain;
      m.geometry.groups = [];
    }
    backMixed.length = 0;
    backFront.clear();
    plain.side = DoubleSide;
    for (let [m, usual] of halfDrawn) m.material = usual;
    halfDrawn.clear();
    if (halves) halves.plain.side = DoubleSide;
    for (let m of [materials.fascia, xrayMaterial]) {
      if (m.forceSinglePass) m.userData.once = m.version;
      m.forceSinglePass = false;
    }
    return;
  }
  if (renderer.clippingPlanes.length || motion.on || exploded) return;
  if (FX.envers && openSheets)
    for (let c of chunks) {
      if (c.empty || !c.mesh.visible || c.mesh.material !== plain) continue;
      let runs = backRuns(c);
      if (!runs) continue;
      backFront.add(c.mesh);
      if (runs === true) continue;
      c.mesh.geometry.groups = runs;
      c.mesh.material = [plain, plain];
      backMixed.push(c.mesh);
    }
  if (FX.voile)
    for (let m of [materials.fascia, xrayMaterial]) {
      if (!veilReady.has(m)) continue;
      m.forceSinglePass = true;
      if (m.version !== m.userData.once) m.needsUpdate = true; // drawn in two passes since: back to the program of both sides
    }
  if (FX.demi && halves)
    for (let c of chunks) {
      if (c.empty || !c.mesh.visible) continue;
      let usual = c.mesh.material,
        list = Array.isArray(usual),
        kind = halfKind(list ? usual[0] : usual);
      if (!kind || !halfReady.has(kind)) continue;
      c.mesh.material = list ? [halves[kind], halves[kind]] : halves[kind];
      halfDrawn.set(c.mesh, list ? plain : usual);
    }
}
// ---- Half precision (FX.demi): on the graphics chip of a phone, numbers of 16 bits are worked out twice as fast as those of 32, and the
// colour of the muscles is most of a frame. In motion, the opaque chunks are drawn with twins of their materials (halves), the same shaders
// with mediump by default; what needs more (positions, texture coordinates and their derivatives, the noise of the bones) says highp in the
// shader itself, which changes nothing for the still image. On a Mali-G68: 49 to 27 ms per image, bones and muscles; colours within 1/255.
// A computer ignores mediump: any change of these shaders has to be looked at on a phone.
// EPSILON: three.js divides 0.5 by it on the edge of a muscle, more than 16 bits can hold, and the pixel came out black.
var halves = null,
  halfReady = new Set(), // kinds whose program is there
  halfAsked = new Set(),
  halfDrawn = new Map(), // mesh: its usual material, during a frame in motion
  halfKind = (m) => (m === materials.muscle ? "muscle" : m === materials.bone ? "bone" : m === materials.plain ? "plain" : null);
function withHalf(m) {
  let prev = m.onBeforeCompile,
    key = m.customProgramCacheKey() + " half";
  m.onBeforeCompile = (t, r) => {
    prev.call(m, t, r);
    t.fragmentShader =
      "precision mediump float;\nprecision mediump sampler2D;\n" +
      t.fragmentShader
        .replace("varying vec3 vViewPosition;", "varying highp vec3 vViewPosition;")
        .replace("#include <common>", "#include <common>\n#undef EPSILON\n#define EPSILON 1e-4\n");
  };
  m.customProgramCacheKey = () => key;
}
function halfWarm() {
  if (!one || !isTouch || !FX.demi) return;
  for (let kind of ["bone", "muscle", "plain"]) {
    if (halfAsked.has(kind) || !chunks.some((c) => c.mesh.visible && c.mesh.material === materials[kind])) continue;
    halfAsked.add(kind);
    let random = Math.random; // see farGeometry
    Math.random = () => 0;
    try {
      if (!halves) {
        halves = chunkMaterials();
        for (let m of Object.values(halves)) {
          withPlace(m);
          withHalf(m);
        }
        halves.bone.side = halves.muscle.side = FrontSide; // as updateChunks sets the usual ones without a clipping plane
      }
      shaderWarm("half " + kind, [halves[kind]]).then(() => {
        halfReady.add(kind);
        requestRender();
      });
    } finally {
      Math.random = random;
    }
  }
}
function veilWarm() {
  if (!one || !isTouch) return;
  for (let m of [materials.fascia, xrayMaterial]) {
    if (m.userData.asked || !chunks.some((c) => c.mesh.visible && c.mesh.material === m)) continue;
    m.userData.asked = true;
    m.forceSinglePass = true;
    let random = Math.random; // see farGeometry
    Math.random = () => 0;
    try {
      shaderWarm("veil " + m.type, [m]).then(() => veilReady.add(m));
    } finally {
      Math.random = random;
      m.forceSinglePass = false;
    }
  }
}
// ---- Images in between (FX.entre, off by default; touch screens): during a movement the geometry is drawn over several frames, and each one shows
// the last whole image seen from where the camera is now. The whole of it is in entre.js, loaded when it is turned on: true, slices as
// needed; 2, 3 or 4, that many; false. FX.entreS: {n: slices in force, pictures: geometry images, shown: frames that show one, usual: frames drawn as without it}.
var entre = null,
  entreOn = false;
Object.defineProperty(FX, "entre", {
  get: () => entreOn,
  set: async (on) => {
    entreOn = on;
    if (on && one && isTouch && !entre) {
      let { create } = await import("../../entre.js").catch(() => ({}));
      if (!create) return void console.warn("entre.js n'a pas pu être lu");
      if (!aoS) setAoS(aoInit());
      if (entreOn && !entre)
        entre = create({ renderer, scene, camera, controls, chunks, live: landmarkMarker, passes: () => aoS, usual: aoShade, key: () => [explodeU.xpK.value, FXU.w.value, FXU.b.value, FXU.m.value, +FX.ao], again: requestRender, heavy: (m) => m === materials.muscle, posed: () => vus?.posed() });
    }
    if (entre && !entreOn) {
      entre.dispose();
      entre = null;
    }
    entre?.set(+entreOn);
  },
});
Object.defineProperty(FX, "entreS", { get: () => entre?.state });
// The passes that follow the scene in aoDraw, for a target D in motion: its shadows, then its colour times them, smoothed, into the target to.
function aoShade(D, to, ao) {
  let { A, mA, mC, q, cam } = aoS,
    w = Math.max(1, D.width >> 1),
    h = Math.max(1, D.height >> 1),
    u = mA.uniforms,
    v = mC.uniforms;
  if (A.width !== w || A.height !== h) A.setSize(w, h);
  if (ao) {
    u.tD.value = D.depthTexture;
    u.pI.value.copy(camera.projectionMatrixInverse);
    u.px.value.set(1 / w, 1 / h);
    u.asp.value = w / h;
    u.prj.value = camera.projectionMatrix.elements[5] * 0.5;
    u.rad.value = 0.014 * Math.min(3, Math.max(1, camera.position.distanceTo(controls.target) / 0.5));
    q.material = mA;
    renderer.setRenderTarget(A);
    renderer.render(q, cam);
  }
  v.tD.value = D.depthTexture;
  v.tC.value = D.texture;
  v.px.value.set(1 / w, 1 / h);
  v.cp.value.set(1 / D.width, 1 / D.height);
  v.on.value = +ao;
  v.aa.value = +(msaa && FX.aa);
  q.material = mC;
  renderer.setRenderTarget(to);
  renderer.render(q, cam);
}
Object.defineProperty(FX, "st", {
  get: () => [rsl, mot, noAo, rsc],
});
Object.defineProperty(FX, "pin", {
  get: () => rsPin,
  set: (l) => {
    setRsPin(l);
    setRsl(l ?? RS0);
    if (one && l !== null) setResolutionScale(RSL[l]); // at once: FX.draw() does not go through frame
    setRsF([]);
    setRsP(setRsG(setRsX(0)));
    setRsW(4);
    rsSeen.clear();
    setRsKey(null);
  },
});

export { entre, halfWarm, motionSides, openSheet, sheetsRead, veilWarm };
