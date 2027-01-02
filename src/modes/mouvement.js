import { Vt as Box3, Mt as Color, yt as Matrix4, C as Vector3 } from "../../vendor/three.bundle.js";
import { $, chunks, examState, fadeOthers, layers, setDissecting, setFadeOthers, structures, toast, undoStack } from "../coeur/etat.js";
import { modes, motion, quizState, registerMode, setMotionKeep } from "../coeur/modes.js";
import { camera, cameraTween, controls, requestRender, setViewOffset } from "../coeur/scene.js";
import { camGo, camRM, flyTo } from "../rendu/camera.js";
import { aoS } from "../rendu/image.js";
import { highlightMaterial, materials } from "../rendu/materiaux.js";
import { shaderWarm } from "../rendu/prechauffe.js";
import { setHighlight } from "../rendu/surbrillance.js";
import { markAllChunksDirty } from "../coeur/visibilite.js";
import { setLayer } from "../geometrie/chargement.js";
import { deselect, updateHiddenChip } from "../explorer/selection.js";
import { raycaster } from "../explorer/toucher.js";
import { closeOverlays } from "../explorer/couches.js";
import { leaveBrain } from "./cerveau.js";
import { motionU } from "../rendu/deformations.js";
import { motionAngle, motionAttributes, motionBuild, motionLength, motionLoad, mvV, mvW } from "./mouvement-calcul.js";
import { motionCard, motionMenu, motionMenuBuild, motionPanel, motionPanelUpdate } from "./mouvement-fiche.js";
import { motionAt, motionBones, motionPose, motionRigid } from "./mouvement-segments.js";

// ---- Motion mode (Mouvement). A movement of data/mouvements.json is played on the real models: the bones of the distal segment
// turn rigidly about the joint axis; a muscle wholly on the distal side turns with them, one wholly proximal stays, one that crosses
// the joint is skinned between the two (linear blend: weight 0 at its proximal end, 1 at its distal end, from the projection of each
// vertex on its end-to-end segment, smoothed over a few cm around the joint). Movements with "segments" (a chain of joints, a spread
// or lengthwise rotation) are skinned from the distance to the bones instead: see "Motion segments". It all happens on the GPU. On
// entering, every chunk gets an attribute mvw (Uint8 x 4: weight, colour slot of a listed muscle, the two frames blended; one buffer
// per chunk, kept for the next time) and the shared materials get #define MOTION, which moves positions and normals by the frames of
// the uniform mvM (3 rows each, frame 0 = at rest) in their vertex shader and tints the listed muscles (uniform mvC: colour and
// strength per slot). Explorer never compiles that code.
// The CPU copy of the vertices (chunk.pos) does not move: picking turns the ray into the frame of the rigid structures and skins the
// others on the CPU when a finger lands (motionIntersect); lengths are computed from the muscle's path (its two ends, or its tendon).
// Only the skeleton and the muscles of the movement's region are shown (motionKeep, a filter of isShown like brainKeep; for the eye,
// the eyeball too); the other layers are switched off. Leaving restores layers, hidden structures, undo stack, Estomper and camera.
// Muscle length: a straight line between its two ends (attach.json; the extreme vertices of the mesh where a point is missing), the
// distal end turned with the segment. Shortening is relative to the start of the movement. The state is the change of length along
// the timeline: under 2 % of the length per run of the timeline, « maintient ».
// ponytail: one fixed axis per movement, no scapulohumeral rhythm, no patellar track; lengths are chords, not paths around bones.
var MV_COLORS = { moteur: "#ffb21f", synergiste: "#38b6ff", antagoniste: "#b48cff" },
  MV_ROLES = { moteur: "Moteur principal", synergiste: "Synergiste", antagoniste: "Antagoniste" };
var MV_DURATION = 4500;
function motionMaterials() {
  let L = [materials.bone, materials.muscle, materials.plain, highlightMaterial];
  if (aoS && aoS.dm) L.push(aoS.dm);
  return L;
}
function setMotionDefine(on) {
  for (let m of motionMaterials()) {
    let d = { ...(m.defines || {}) };
    if (on) d.MOTION = "";
    else delete d.MOTION;
    m.defines = d;
    m.needsUpdate = true;
  }
}
// Picking while segments are turned: a rigid structure is hit in its rest frame (the ray goes through the inverse of its frame, the
// hit comes back); one that bends is skinned on the CPU, once per position of the timeline, and hit triangle by triangle.
function motionIntersect(list) {
  let b = motion.ready && motion.b;
  if (!b) return raycaster.intersectObjects(list, false);
  let F = motionU.mvM.value,
    ray = raycaster.ray.clone(),
    hits = [],
    rigid = new Map(),
    p = [new Vector3(), new Vector3(), new Vector3()];
  if (b.bentAt !== motion.t) Object.assign(b, { bent: new Map(), bentAt: motion.t });
  for (let o of list) {
    let st = o.userData.st,
      A = b.weights.get(st.chunk),
      f = motionRigid(st, A);
    if (f >= 0) {
      if (!rigid.has(f)) rigid.set(f, []);
      rigid.get(f).push(o);
      continue;
    }
    let c = b.bent.get(st),
      ix = st.chunk.all;
    if (!c) {
      b.bent.set(st, (c = { box: new Box3(), P: new Float32Array((st.v1 - st.v0) * 3) }));
      for (let v = st.v0; v < st.v1; v++) {
        motionAt(F, mvW.fromArray(st.chunk.pos, v * 3), A[v * 4 + 2], A[v * 4 + 3], A[v * 4] / 255, mvV).toArray(c.P, (v - st.v0) * 3);
        c.box.expandByPoint(mvV);
      }
    }
    if (!ray.intersectsBox(c.box)) continue;
    for (let i = st.i0; i < st.i1; i += 3) {
      for (let j = 0; j < 3; j++) p[j].fromArray(c.P, (ix[i + j] - st.v0) * 3);
      if (ray.intersectTriangle(p[0], p[1], p[2], true, mvV)) hits.push({ object: o, point: mvV.clone(), distance: mvV.distanceTo(ray.origin), face: null });
    }
  }
  for (let [f, objs] of rigid) {
    let R = new Matrix4().set(...F.subarray(f * 12, f * 12 + 12), 0, 0, 0, 1);
    raycaster.ray.copy(ray).applyMatrix4(R.clone().invert());
    for (let h of raycaster.intersectObjects(objs, false)) {
      h.point.applyMatrix4(R);
      hits.push(h);
    }
  }
  raycaster.ray.copy(ray);
  return hits.sort((a, c) => a.distance - c.distance);
}
function motionFrame(imm) {
  let b = motion.b;
  if (!b) return;
  let d = b.ax.d.clone(),
    dir = Math.abs(d.y) > 0.7 ? new Vector3(0, 0.15, 1) : d.multiplyScalar(d.x < 0 ? -1 : 1).add(new Vector3(0, 0.15, 0.45));
  if (b.mv.vue) dir.fromArray(b.mv.vue);
  flyTo(b.ax.o.clone(), b.radius * 1.15, dir.normalize());
  if (imm && cameraTween) cameraTween.t0 = -1e9;
}
async function enterMotion(opts = {}) {
  if (motion.on || examState.on) return;
  leaveBrain();
  if (quizState.on) modes.quitQuiz();
  closeOverlays();
  deselect();
  setDissecting(false);
  $("#tDissect").setAttribute("aria-pressed", "false");
  motion.saved = {
    lay: layers.map((r) => r.on),
    hid: new Set(structures.filter((s) => s.hidden)),
    nc: undoStack.slice(),
    fade: fadeOthers,
    t: (cameraTween ? cameraTween.toT : controls.target).clone(),
    p: (cameraTween ? cameraTween.toP : camera.position).clone(),
  };
  let entry = motion.saved; // the mode can be left, and entered again, during each wait below: only the latest entry goes on
  Object.assign(motion, { on: true, ready: false, playing: false, quiz: null, card: null, b: null, mv: null });
  setFadeOthers(false);
  for (let s of structures) s.hidden = false;
  undoStack.length = 0;
  $("#motion").hidden = false;
  $("#bar").hidden = true;
  $("#tools").hidden = true;
  $("#mvNote").textContent = "";
  $("#mvMain").textContent = "";
  updateHiddenChip();
  setViewOffset(-1);
  try {
    let data = await motionLoad();
    motion.defs = data.mouvements;
    motion.lists = { ...data.listes, ...data.listesRegions };
    motion.zones = data.zones;
  } catch {
    if (motion.saved !== entry) return;
    toast("Les mouvements n'ont pas pu être chargés.");
    return leaveMotion();
  }
  if (!motion.on || motion.saved !== entry) return;
  motionMenuBuild(motion.zones);
  await shaderWarm("motion", motionMaterials().filter((m) => m !== aoS.dm), { motion: true });
  if (!motion.on || motion.saved !== entry) return;
  setMotionDefine(true);
  if (opts.quiz) modes.motionQuizStart();
  else if (!motion.mv) await motionSelect(opts.id || motion.defs[0].id);
}
function leaveMotion() {
  if (!motion.on) return;
  let q = motion.quiz,
    s = motion.saved;
  Object.assign(motion, { on: false, ready: false, playing: false, quiz: null, card: null, b: null, mv: null });
  clearTimeout(q && q.timer);
  setMotionKeep(null);
  motionU.mvM.value.fill(0);
  motionU.mvC.value.fill(0);
  motionAttributes(null);
  setMotionDefine(false);
  motion.cache.clear();
  for (let c of chunks) c.mvwAttr = null;
  $("#motion").hidden = true;
  $("#bar").hidden = false;
  $("#tools").hidden = false;
  setHighlight(null);
  for (let st of structures) st.hidden = s.hid.has(st);
  undoStack.length = 0;
  undoStack.push(...s.nc);
  setFadeOthers(s.fade);
  layers.forEach((r, j) => r.on !== s.lay[j] && setLayer(r, s.lay[j]).catch(() => {}));
  markAllChunksDirty();
  updateHiddenChip();
  setViewOffset(-1);
  camGo(s.t, s.p);
  if (q && quizState.total) toast(`Score : ${quizState.score} sur ${quizState.total}`, 4e3);
}
// Loads the layers of a movement (skeleton, muscles; the nervous layer for the eyeball), switches the others off, builds it.
async function motionSelect(id, opts = {}) {
  let mv = motion.defs.find((m) => m.id === id);
  if (!mv || !motion.on) return;
  motion.mv = mv;
  motion.ready = false;
  motion.playing = false;
  motion.card = null;
  for (let c of $("#mvList").querySelectorAll(".chip")) c.setAttribute("aria-pressed", c.dataset.id === id);
  motionMenu(false);
  let need = new Set(["skeletal", "muscular"]);
  for (let s of motionBones(mv)) need.add(layers[s.sys].key);
  let pending = layers.filter((r) => need.has(r.key) && r.state !== "on");
  if (pending.length) toast(`Chargement : ${pending.map((r) => r.fr).join(", ")}…`, 6e4);
  try {
    await Promise.all(layers.map((r) => setLayer(r, need.has(r.key))));
  } catch {
    toast("");
    return;
  }
  toast("");
  if (!motion.on || motion.mv !== mv) return;
  // The skinning of a chain takes a second or more on a phone, once per movement.
  if (mv.segments && !motion.cache.has(mv.id + ":" + chunks.length)) toast("Préparation du mouvement…", 6e4);
  await new Promise((r) => setTimeout(r, 30));
  // Left, or another movement picked, during the wait: nothing of this one may stay in the shaders.
  if (!motion.on || motion.mv !== mv) return toast("");
  let b;
  try {
    b = motionBuild(mv);
  } catch (e) {
    console.error("Mouvement", e);
    toast("Ce mouvement n'a pas pu être préparé.");
    return;
  }
  toast("");
  motion.b = b;
  setMotionKeep(b.keep);
  setHighlight(null);
  motionAttributes(b);
  markAllChunksDirty();
  updateHiddenChip();
  motion.ready = true;
  if (!opts.keepCamera) motionFrame();
  if (motion.quiz) return;
  motionPanel();
  motionSeek(0);
  motion.playing = !opts.paused && !camRM.matches; // the device asks for fewer animations: the student starts it
  motionPlayIcon();
}
function motionTint(m, a, color) {
  let c = new Color(color || MV_COLORS[m.role]),
    u = motionU.mvC.value;
  u.set([c.r, c.g, c.b, a], m.slot * 4);
}
// Applies the timeline position t (0..1): rotation, lengths, colours, panel.
function motionSeek(t) {
  let b = motion.b;
  if (!b || !motion.ready) return;
  motion.t = Math.min(1, Math.max(0, t));
  let deg = motionAngle(b.mv, motion.t);
  let eps = 0.01,
    dA = motionAngle(b.mv, Math.min(1, motion.t + eps)),
    dB = motionAngle(b.mv, Math.max(0, motion.t - eps)),
    span = Math.min(1, motion.t + eps) - Math.max(0, motion.t - eps),
    [F, FA, FB] = [deg, dA, dB].map((a, j) => motionPose(b, a, b.F[j]));
  motionU.mvM.value.set(F);
  for (let m of b.muscles) {
    let L = motionLength(m, F),
      sh = 1 - L / m.L0,
      rate = (motionLength(m, FA) - motionLength(m, FB)) / m.L0 / span;
    m.now = sh;
    m.state = Math.abs(rate) < 0.02 ? "maintient" : rate < 0 ? "se raccourcit" : "s'allonge";
    if (!motion.quiz) motionTint(m, 0.3 + 0.6 * Math.min(1, Math.max(0, sh) / m.peak));
  }
  if (!motion.quiz) motionPanelUpdate(deg);
  requestRender();
}
// Called by the render loop: advances the timeline while playing.
function motionTick(now) {
  if (!motion.playing || !motion.ready) {
    motion.last = 0;
    return;
  }
  let dt = motion.last ? Math.min(100, now - motion.last) : 0;
  motion.last = now;
  let t = motion.t + dt / MV_DURATION;
  motionSeek(t >= 1 ? 0 : t);
}
function motionPlayIcon() {
  let b = $("#mvPlay");
  if (!b) return;
  b.querySelector("use").setAttribute("href", motion.playing ? "#i-pause" : "#i-play");
  b.setAttribute("aria-label", motion.playing ? "Pause" : "Lecture");
  b.title = b.getAttribute("aria-label");
}
// Tap on the 3D view in the mode.
function motionTap(st) {
  if (!motion.ready) return;
  if (motion.quiz) return modes.motionQuizTap(st);
  if (st && layers[st.sys].key === "muscular") motionCard(st);
  else if (motion.card) $("#mvMain .mvcard .btn")?.click();
}

// What the lower layers call here (see modes in coeur/modes.js).
registerMode({ motionIntersect, motionTap, motionTick });

export { MV_COLORS, MV_ROLES, enterMotion, leaveMotion, motionFrame, motionPlayIcon, motionSeek, motionSelect, motionTint };
