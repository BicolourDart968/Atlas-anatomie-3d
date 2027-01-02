// ---- Motion mode, taken out of app.js: the movements played on the model, their segments and the quiz on them. app.js and this file import
// each other, and this one is evaluated first: nothing here reads a name of app.js before a function is called.
import { Vt as Box3, Xt as BufferAttribute, Mt as Color, ys as MathUtils, yt as Matrix4, C as Vector3 } from "./vendor/three.bundle.js";
import {
  $,
  aoS,
  atlasIndex,
  camGo,
  camRM,
  camera,
  cameraTween,
  chunks,
  closeOverlays,
  controls,
  createEl,
  deselect,
  displayName,
  examState,
  fAt,
  facts,
  fadeOthers,
  flyTo,
  glowSync,
  groupMembers,
  highlightMaterial,
  landmarks,
  layers,
  leaveBrain,
  markAllChunksDirty,
  materials,
  names,
  pointersDown,
  quitQuiz,
  quizState,
  raycaster,
  requestRender,
  setDissecting,
  setFadeOthers,
  setHighlight,
  setLayer,
  setViewOffset,
  shaderWarm,
  showFiche,
  shuffle,
  structById,
  structureLabel,
  structures,
  studyAnswer,
  toast,
  undoStack,
  unionBoxes,
  updateHiddenChip,
} from "./app.js";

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
  MV_ROLES = { moteur: "Moteurs principaux", synergiste: "Synergistes", antagoniste: "Antagonistes" },
  MV_SLOTS = 24,
  MV_FRAMES = 48,
  MV_DURATION = 4500,
  motionU = { mvM: { value: new Float32Array(MV_FRAMES * 12) }, mvC: { value: new Float32Array(MV_SLOTS * 4) } },
  motion = { on: false, ready: false, playing: false, t: 0, mv: null, defs: null, saved: null, quiz: null, card: null, cache: new Map(), speed: 1 },
  motionKeep = null,
  motionZero = null,
  motionData = null;
// Adds the MOTION code to a material's shaders (once, at creation); it stays inert until the define is set.
function addMotionShader(m) {
  let prev = m.onBeforeCompile;
  m.onBeforeCompile = (t, r) => {
    if (prev) prev.call(m, t, r);
    t.uniforms.mvM = motionU.mvM;
    t.uniforms.mvC = motionU.mvC;
    t.vertexShader = t.vertexShader
      .replace(
        "#include <common>",
        `#include <common>\n#ifdef MOTION\nattribute vec4 mvw;\nuniform vec4 mvM[${MV_FRAMES * 3}];\nvarying float vMvS;\n` +
          "vec3 mvT(vec4 p, float f) { int i = int(f * 255.0 + 0.5) * 3; return vec3(dot(mvM[i], p), dot(mvM[i + 1], p), dot(mvM[i + 2], p)); }\n" +
          "vec3 mvMix(vec4 p) { return mix(mvT(p, mvw.z), mvT(p, mvw.w), mvw.x); }\n#endif",
      )
      .replace(
        "#include <defaultnormal_vertex>",
        "#ifdef MOTION\nobjectNormal = mvMix(vec4(objectNormal, 0.0));\n#endif\n#include <defaultnormal_vertex>",
      )
      .replace(
        "#include <project_vertex>",
        "#ifdef MOTION\ntransformed = mvMix(vec4(transformed, 1.0));\nvMvS = mvw.y;\n#endif\n#include <project_vertex>",
      );
    t.fragmentShader = t.fragmentShader
      .replace("#include <common>", `#include <common>\n#ifdef MOTION\nuniform vec4 mvC[${MV_SLOTS}];\nvarying float vMvS;\n#endif`)
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>\n#ifdef MOTION\n{ int k = int(vMvS * 255.0 + 0.5); if (k > 0 && k < ${MV_SLOTS}) diffuseColor.rgb = mix(diffuseColor.rgb, mvC[k].rgb, mvC[k].a); }\n#endif`,
      );
  };
}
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
var mvV = new Vector3(),
  mvW = new Vector3();
function motionLoad() {
  if (!motionData)
    motionData = fetch("data/mouvements.json")
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error("HTTP " + r.status))))
      .catch((e) => {
        motionData = null;
        throw e;
      });
  return motionData;
}
// Axis {o, d} of a joint: two landmarks (left side) or points [x, y, z], shifted by decalage, or a centre and a direction.
// A landmark by its English name, on the left side when it has two.
var motionLandmark = (en) => landmarks.find((l) => names[l.n][0] === en && l.p[0] > 0) || landmarks.find((l) => names[l.n][0] === en);
function motionAxis(a) {
  if (a.centre) return { o: new Vector3().fromArray(a.centre), d: new Vector3().fromArray(a.direction).normalize() };
  let end = (v) => (Array.isArray(v) ? { p: v } : motionLandmark(v)),
    p = end(a.de),
    q = end(a.a);
  if (!p || !q) throw new Error("repère introuvable : " + (p ? a.a : a.de));
  let o = new Vector3().fromArray(p.p).add(new Vector3().fromArray(q.p)).multiplyScalar(0.5);
  if (a.decalage) o.add(new Vector3().fromArray(a.decalage));
  return { o, d: new Vector3().fromArray(q.p).sub(new Vector3().fromArray(p.p)).normalize() };
}
function motionMatrix(ax, deg, m = new Matrix4()) {
  let r = new Matrix4().makeRotationAxis(ax.d, MathUtils.degToRad(deg));
  return m
    .makeTranslation(ax.o.x, ax.o.y, ax.o.z)
    .multiply(r)
    .multiply(new Matrix4().makeTranslation(-ax.o.x, -ax.o.y, -ax.o.z));
}
// Nearest structure among the candidates (box distance first, then every other vertex of the closer ones).
function nearestStructure(p, cands) {
  let best = Infinity,
    bs = null;
  for (let [st, bd] of cands.map((s) => [s, s.box.distanceToPoint(p)]).sort((a, b) => a[1] - b[1])) {
    if (bd >= best) break;
    let P = st.chunk.pos;
    for (let v = st.v0; v < st.v1; v += 2) {
      let dx = P[v * 3] - p.x,
        dy = P[v * 3 + 1] - p.y,
        dz = P[v * 3 + 2] - p.z,
        d = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (d < best) {
        best = d;
        bs = st;
      }
    }
  }
  return bs;
}
// The two ends of a muscle: attach.json where known, else the extreme vertices of the mesh (farthest from the known end, or the
// farthest pair found from the centroid).
// Origin and insertion from attach.json; a missing one is the mesh's extreme vertex along u (proximal → distal direction of the
// moving segment), or, without u, the vertex farthest from the other end.
// mouvements.json "terminaisons" / "origines" override an end attach.json lacks or misplaces for the movement: a landmark name or a
// point [x, y, z], snapped to the nearest vertex of the bones given (landmarks are label positions, off the bone), or {os, vers}: that
// bone's extreme vertex along vers.
function motionEnd(v, bones) {
  let
    best = (list, score) => {
      let b = -Infinity,
        out = null;
      for (let s of list) {
        let P = s.chunk.pos;
        for (let k = s.v0; k < s.v1; k++) {
          let d = score(mvV.set(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]));
          if (d > b) {
            b = d;
            out = mvV.clone();
          }
        }
      }
      return out;
    };
  if (!v) return null;
  if (!Array.isArray(v) && typeof v === "object") {
    let s = structById.get(v.os),
      dir = new Vector3().fromArray(v.vers);
    return s ? best([s], (p) => p.dot(dir)) : null;
  }
  let lm = Array.isArray(v) ? { p: v } : motionLandmark(v);
  if (!lm) return null;
  let p = new Vector3().fromArray(lm.p);
  return best(bones, (q) => -q.distanceToSquared(p));
}
function muscleEnds(st, u, ins, org) {
  let a = fAt[st.id] || [],
    o = org || (a[0] != null ? new Vector3(a[0], a[1], a[2]) : null),
    i = ins || (a[4] != null ? new Vector3(a[4], a[5], a[6]) : null);
  if (o && i) return [o, i];
  let P = st.chunk.pos,
    best = (score) => {
      let b = -Infinity,
        bv = st.v0;
      for (let v = st.v0; v < st.v1; v++) {
        let d = score(mvV.set(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]));
        if (d > b) {
          b = d;
          bv = v;
        }
      }
      return new Vector3(P[bv * 3], P[bv * 3 + 1], P[bv * 3 + 2]);
    },
    far = (from) => best((p) => p.distanceToSquared(from));
  if (u) return [o || best((p) => -p.dot(u)), i || best((p) => p.dot(u))];
  if (o || i) return o ? [o, far(o)] : [far(i), i];
  let e1 = far(st.box.getCenter(new Vector3()));
  return [far(e1), e1];
}
// Everything a movement needs, computed once per movement while its layers stay loaded: shown structures, weights, listed muscles.
// A chain takes a second or more on a phone: motionMake is a generator that stops every few thousand vertices, so that the movement on
// screen goes on meanwhile. It first yields the place of the movement ({ mv, ax, radius }, enough for the camera), then its progress, 0 to 1.
// Between two steps other code runs: nothing of it may stay in the shared vectors (mvV, mvW, mvM).
var motionKey = (mv) => mv.id + ":" + chunks.length;
// Works on a movement for about ms, returns it when it is done. One movement at a time is in the making: asking for the one prepared
// in advance goes on with it.
function motionWork(mv, ms) {
  let key = motionKey(mv),
    b = motion.cache.get(key),
    job = motion.job;
  if (b) {
    motion.cache.delete(key); // last used, last to leave
    motion.cache.set(key, b);
    return b;
  }
  if (job?.key !== key) {
    job = motion.job = { key, steps: motionMake(mv), part: 0 };
    job.place = job.steps.next().value;
  }
  for (let t = performance.now(); ; ) {
    let { done, value } = job.steps.next();
    if (done) {
      motion.job = null;
      motion.cache.set(key, value);
      if (motion.cache.size > 6) motion.cache.delete(motion.cache.keys().next().value); // 2 to 4 MB each: only the last ones are kept
      return value;
    }
    if (value) job.part = value;
    if (performance.now() - t > ms) return null;
  }
}
// Lets the page draw and answer, then goes on at once (a timer would wait 4 ms more each time).
var motionGap = new MessageChannel(),
  motionPause = () =>
    new Promise((r) => {
      motionGap.port1.addEventListener("message", () => r(), { once: true });
      motionGap.port2.postMessage(0);
    });
motionGap.port1.start();
// The movement before (-1) or after (1) the current one, in the order of the list.
var motionNext = (way) => motion.order[(motion.order.indexOf(motion.mv) + way + motion.order.length) % motion.order.length];
// The next movement of the list, prepared while nothing else is asked of the phone: « Suivant » then answers at once.
function motionAhead() {
  clearTimeout(motion.ahead);
  if (!motion.on || motion.quiz) return;
  let b = motion.b,
    mv = motionNext(1),
    step = () => {
      if (!motion.on || motion.quiz || motion.b !== b || motion.mv !== b.mv) return;
      if (cameraTween || pointersDown) return void (motion.ahead = setTimeout(step, 300));
      try {
        if (!motionWork(mv, 3)) motion.ahead = setTimeout(step, 30);
      } catch {
        motion.job = null; // said when it is chosen
      }
    };
  if (motionBones(mv).every((s) => layers[s.sys].state === "on")) motion.ahead = setTimeout(step, 1200);
}
function* motionMake(mv) {
  let segs = motionSegments(mv),
    ax = segs[1].ax,
    distal = new Set(motionBones(mv).filter((s) => s.meshes.length)),
    keep = new Set(structures.filter((s) => layers[s.sys].key === "skeletal" && s.meshes.length)),
    // Frame: the joint and every place the distal bones sweep through.
    r = 0.05;
  for (let s of distal) for (let c of [s.box.min, s.box.max]) r = Math.max(r, c.distanceTo(ax.o));
  let radius = mv.cadre || Math.min(r, 0.9);
  yield { mv, ax, radius };
  for (let s of distal) keep.add(s);
  for (let gn of mv.region) {
    let g = atlasIndex.groups.findIndex((x) => names[x[0]][0] === gn);
    if (g < 0) continue;
    for (let s of groupMembers(g))
      if (
        (s.side !== 2 || mv.bilateral) &&
        s.meshes.length &&
        /^(muscular|nervous)$/.test(layers[s.sys].key) &&
        (layers[s.sys].key === "muscular" || distal.has(s))
      )
        keep.add(s);
  }
  // u: from the joint toward the distal bones, across the axis (null when they sit on the axis, as the eyeball does).
  let u = unionBoxes([...distal]).getCenter(new Vector3()).sub(ax.o);
  u.addScaledVector(ax.d, -u.dot(ax.d));
  u = u.length() > 0.02 ? u.normalize() : null;
  let cands = [...keep].filter((s) => layers[s.sys].key === "skeletal" || distal.has(s)),
    isDistal = (p) => distal.has(nearestStructure(p, cands)),
    proximalBones = cands.filter((s) => !distal.has(s)),
    roles = new Map();
  for (let r of ["moteur", "synergiste", "antagoniste"])
    for (let id of mv[r + "s"]) {
      let s = structById.get(id);
      // Always shown, even outside the region (a whole group: the platysma would hide the neck and its movers).
      if (s && s.meshes.length && !roles.has(s)) keep.add(s), roles.set(s, r);
    }
  let sec = mv.secondaire,
    secSet = new Set(sec ? [...sec.os, ...sec.muscles].map((id) => structById.get(id)).filter(Boolean) : []),
    skin = mv.segments && (yield* motionSkin(segs, cands, keep, mv.fixes, mv.tendus)),
    weights = new Map(),
    count = 0,
    muscles = [],
    slots = new Map();
  for (let st of keep) {
    yield count / (keep.size + 12 * roles.size); // the path of a muscle takes as long as a dozen bones
    count += roles.has(st) ? 13 : 1;
    let arr = weights.get(st.chunk);
    if (!arr) weights.set(st.chunk, (arr = new Uint8Array((st.chunk.pos.length / 3) * 4)));
    // One slot per muscle and role: the left and right muscles of a bilateral movement share theirs.
    let role = roles.get(st),
      sk = st.n + role,
      k = 0,
      w = () => 0;
    if (role && !slots.has(sk) && slots.size < MV_SLOTS - 1) slots.set(sk, slots.size + 1);
    if (role) k = slots.get(sk) || 0;
    if (skin) {
      yield* skin(st, arr);
      yield;
      if (role && layers[st.sys].key === "muscular") {
        let far = [],
          path = yield* motionPath(st, yield* motionEnds(mv, st, cands, skin.trees, far), arr);
        if (mv.droits && mv.droits.includes(st.id)) path = [path[0], path[path.length - 1]];
        // An end given as a point is on a bone: when the mesh stops short of it, the path goes on to it.
        far.forEach((p, j) => {
          if (p.distanceTo(path[j ? path.length - 1 : 0].p) < 0.005) return;
          let i = segs.findIndex((s) => s && s.bones.has(nearestStructure(p, cands))),
            q = { p, a: 0, b: i < 0 ? 0 : segs[i].first + segs[i].steps - 1, w: 1 };
          j ? path.push(q) : path.unshift(q);
        });
        muscles.push({ st, role, slot: k, path });
      }
    } else if (distal.has(st)) w = () => 1;
    else if (layers[st.sys].key === "muscular") {
      let ins = motionEnd(mv.terminaisons && mv.terminaisons[st.id], [...distal]),
        org = motionEnd(mv.origines && mv.origines[st.id], proximalBones),
        [e1, e2] = muscleEnds(st, u, ins, org),
        d1 = isDistal(e1),
        d2 = !!ins || isDistal(e2);
      if (d1 && d2) w = () => 1;
      else if (d1 !== d2) {
        // Crossing: A proximal end, B distal end; the blend is centred where the axis passes the segment, 3 cm wide each side.
        let A = d1 ? e2 : e1,
          B = d1 ? e1 : e2,
          AB = B.clone().sub(A),
          L2 = AB.lengthSq(),
          mid = A.clone().add(B).multiplyScalar(0.5),
          J = ax.o.clone().addScaledVector(ax.d, mid.clone().sub(ax.o).dot(ax.d)),
          sJ = Math.min(0.95, Math.max(0.05, J.sub(A).dot(AB) / L2)),
          h = Math.min(0.3, Math.max(0.05, 0.03 / Math.sqrt(L2))),
          P = st.chunk.pos;
        w = (v) => {
          let s = ((P[v * 3] - A.x) * AB.x + (P[v * 3 + 1] - A.y) * AB.y + (P[v * 3 + 2] - A.z) * AB.z) / L2,
            x = Math.min(1, Math.max(0, (s - sJ + h) / (2 * h)));
          return x * x * (3 - 2 * x);
        };
      }
      if (role) {
        let end = (p, d) => ({ p, a: 0, b: secSet.has(st) ? 2 : 1, w: d ? 1 : 0 });
        muscles.push({ st, role, slot: k, path: [end(e1, d1), end(e2, d2)] });
      }
    }
    for (let v = st.v0; v < st.v1; v++) {
      arr[v * 4 + 1] = k;
      if (skin) continue;
      arr[v * 4] = Math.round(w(v) * 255);
      arr[v * 4 + 3] = secSet.has(st) ? 2 : 1;
    }
  }
  let b = { mv, ax, segs, keep, weights, muscles, radius, moves: new Set(), F: [0, 0, 0].map(() => new Float32Array(MV_FRAMES * 12)) };
  for (let m of b.muscles) m.curve = [];
  // The pieces of the body that something moves: the others can be left out when they are out of sight.
  for (let [c, w] of weights) {
    yield;
    for (let v = 0; v < w.length; v += 4)
      if (w[v + 2] || (w[v] && w[v + 3])) {
        b.moves.add(c);
        break;
      }
  }
  for (let j = 0; j <= 48; j++) {
    yield;
    let F = motionPose(b, motionAngle(mv, j / 48), b.F[0]);
    for (let m of b.muscles) m.curve.push(motionLength(m, F));
  }
  for (let m of b.muscles) {
    m.L0 = m.curve[0];
    let s = m.curve.map((L) => 1 - L / m.L0);
    m.peak = Math.max(0.02, ...s.map(Math.abs));
  }
  return b;
}
var mvM = new Matrix4();
// Length of a muscle in a pose: the sum of the pieces of its path (one straight line when only its two ends are known).
function motionLength(m, F) {
  let L = 0;
  m.path.forEach((q, i) => {
    motionAt(F, q.p, q.a, q.b, q.w, mvV);
    if (i) L += mvV.distanceTo(mvW);
    mvW.copy(mvV);
  });
  return L;
}
// Angle along the timeline: from -> to over the first phase, held over the second, back over the last (smoothstep easing).
function motionAngle(mv, t) {
  let [a0, a1] = mv.amplitude,
    p1 = mv.phases[0][1],
    p2 = p1 + (mv.phases[1] ? mv.phases[1][1] : 0),
    e = t < p1 ? t / p1 : t <= p2 ? 1 : p2 < 1 ? (1 - t) / (1 - p2) : 1;
  e = Math.min(1, Math.max(0, e));
  return a0 + (a1 - a0) * e * e * (3 - 2 * e);
}
function motionAttributes(b) {
  let n = Math.max(0, ...chunks.map((c) => c.pos.length / 3));
  if (!motionZero || motionZero.count < n) motionZero = new BufferAttribute(new Uint8Array(n * 4), 4, true);
  for (let c of chunks) {
    let w = b && b.weights.get(c),
      a = motionZero;
    if (w) {
      if (!c.mvwAttr) c.mvwAttr = new BufferAttribute(new Uint8Array(w.length), 4, true);
      c.mvwAttr.array.set(w);
      c.mvwAttr.needsUpdate = true;
      a = c.mvwAttr;
    }
    if (b) c.geo.setAttribute("mvw", a);
    else c.geo.deleteAttribute("mvw");
    c.mesh.frustumCulled = !b || !b.moves.has(c);
  }
  glowSync();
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
function motionFrame(b = motion.b) {
  if (!b) return;
  let d = b.ax.d.clone(),
    dir = Math.abs(d.y) > 0.7 ? new Vector3(0, 0.15, 1) : d.multiplyScalar(d.x < 0 ? -1 : 1).add(new Vector3(0, 0.15, 0.45));
  if (b.mv.vue) dir.fromArray(b.mv.vue);
  flyTo(b.ax.o.clone(), b.radius * 1.15, dir.normalize());
}
async function enterMotion(opts = {}) {
  if (motion.on || examState.on) return;
  leaveBrain();
  if (quizState.on) quitQuiz();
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
  $("#mvNote").hidden = true;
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
  if (opts.quiz) motionQuizStart();
  else if (!motion.mv) await motionSelect(opts.id || motion.defs[0].id);
}
function leaveMotion() {
  if (!motion.on) return;
  let q = motion.quiz,
    s = motion.saved;
  Object.assign(motion, { on: false, ready: false, playing: false, quiz: null, card: null, b: null, mv: null });
  clearTimeout(q && q.timer);
  motionKeep = null;
  motionU.mvM.value.fill(0);
  motionU.mvC.value.fill(0);
  motionAttributes(null);
  setMotionDefine(false);
  motion.cache.clear();
  motion.job = null;
  clearTimeout(motion.ahead);
  $("#mvMain").classList.remove("wait");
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
  motion.card = null;
  clearTimeout(motion.ahead);
  // The movement on screen goes on until the new one is ready, except in the quiz, whose next question it is not.
  if (motion.quiz) motion.playing = false;
  let main = $("#mvMain"),
    stop = () => (main.classList.remove("wait"), toast(""));
  main.classList.add("wait");
  if (!motion.quiz) motionTitle(mv);
  motionZone(mv.zone);
  motionMenu(false);
  let need = new Set(["skeletal", "muscular"]);
  for (let s of motionBones(mv)) need.add(layers[s.sys].key);
  let pending = layers.filter((r) => need.has(r.key) && r.state !== "on");
  if (pending.length) toast(`Chargement : ${pending.map((r) => r.fr).join(", ")}…`, 6e4);
  try {
    await Promise.all(layers.map((r) => setLayer(r, need.has(r.key))));
  } catch {
    if (motion.mv === mv) stop();
    return;
  }
  // Left, or another movement picked, during a wait: nothing of this one may stay in the shaders.
  if (!motion.on || motion.mv !== mv) return;
  toast("");
  let b,
    bar = $("#mvWait");
  try {
    for (let t0 = performance.now(), flown = false; !(b = motionWork(mv, 8)); ) {
      // The camera leaves at once.
      if (!flown && !opts.keepCamera) motionFrame(motion.job.place);
      flown = opts.keepCamera = true;
      if (performance.now() - t0 > 150) bar.style.transform = `scaleX(${motion.job.part})`;
      await motionPause();
      if (!motion.on || motion.mv !== mv) return;
    }
  } catch (e) {
    console.error("Mouvement", e);
    motion.job = null;
    stop();
    toast("Ce mouvement n'a pas pu être préparé.");
    if (motion.b) motionTitle((motion.mv = motion.b.mv));
    return;
  } finally {
    bar.style.transform = "";
  }
  stop();
  motion.b = b;
  motionKeep = b.keep;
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
  motionAhead();
}
function motionTitle(mv) {
  $("#mvTitle").textContent = mv.fr;
  $("#mvZone").textContent = mv.zone;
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
  let t = motion.t + (dt * motion.speed) / MV_DURATION;
  motionSeek(t >= 1 ? 0 : t);
}
function motionPlayIcon() {
  let b = $("#mvPlay");
  if (!b) return;
  b.querySelector("use").setAttribute("href", motion.playing ? "#i-pause" : "#i-play");
  b.setAttribute("aria-label", motion.playing ? "Pause" : "Lecture");
  b.title = b.getAttribute("aria-label");
}
// Panel of the current movement: timeline with phases, angle, and the listed muscles under their role. Each has a gauge, drawn from the middle
// (its length at the start of the movement): to the left it gets shorter, to the right longer, on one scale for all of them.
function motionPanel() {
  let b = motion.b,
    mv = b.mv,
    main = $("#mvMain");
  main.textContent = "";
  for (let k of ["#mvPick", "#mvPrev", "#mvNext"]) $(k).disabled = false;
  motionTitle(mv);
  $("#mvNote").hidden = false;
  $("#mvNote p").textContent = mv.segments
    ? "Barre et pourcentage : longueur du muscle comparée au début du mouvement (vers la gauche, −, plus court ; vers la droite, +, plus long). Angles et longueurs calculés sur un modèle simplifié (axes fixes, longueur suivie le long du muscle)."
    : "Barre et pourcentage : longueur du muscle comparée au début du mouvement (vers la gauche, −, plus court ; vers la droite, +, plus long). Angles et longueurs calculés sur un modèle simplifié (axe fixe, muscle en ligne droite de l'origine à la terminaison).";
  let tl = createEl("div", "mvtl"),
    play = createEl("button", "iconb");
  play.id = "mvPlay";
  play.innerHTML = '<svg class="ic"><use href="#i-pause"/></svg>';
  play.onclick = () => {
    motion.playing = !motion.playing;
    if (motion.playing && motion.t >= 1) motionSeek(0);
    motionPlayIcon();
    requestRender();
  };
  let track = createEl("div", "mvtrack"),
    seek = createEl("input");
  seek.type = "range";
  seek.min = 0;
  seek.max = 1000;
  seek.id = "mvSeek";
  seek.setAttribute("aria-label", "Position dans le mouvement");
  seek.oninput = () => {
    motion.playing = false;
    motionPlayIcon();
    motionSeek(seek.value / 1000);
  };
  let ph = createEl("div", "mvphases");
  for (let [n, f] of mv.phases) {
    let s = createEl("span", "", n);
    s.style.flex = f;
    ph.append(s);
  }
  track.append(seek, ph);
  let ang = createEl("b", "mvangle"),
    slow = createEl("button", "chip", "Ralenti");
  ang.id = "mvAngle";
  slow.setAttribute("aria-pressed", motion.speed < 1);
  slow.onclick = () => {
    motion.speed = motion.speed < 1 ? 1 : 0.4;
    slow.setAttribute("aria-pressed", motion.speed < 1);
  };
  tl.append(play, track, ang, slow);
  main.append(tl);
  let rows = createEl("div", "mvrows");
  if (!b.muscles.length) rows.append(createEl("p", "hint", "Aucun muscle de ce mouvement n'est chargé."));
  // One row for the left and right muscles of a bilateral movement when both have the same role (or when the other one is in "aussi":
  // left out on one side to uncover a deep muscle).
  let other = (st) => st.id.replace(/[lr]$/, (e) => (e === "l" ? "r" : "l")),
    twin = (m, x) => x.st.n === m.st.n && x.role === m.role;
  b.rows = b.muscles.filter((m, i) => b.muscles.findIndex((x) => twin(m, x)) === i);
  // Prime movers first: on a phone only six rows show without scrolling.
  let rank = (m) => Object.keys(MV_ROLES).indexOf(m.role),
    role = "";
  b.rows.sort((x, y) => rank(x) - rank(y));
  b.scale = Math.max(...b.rows.map((m) => m.peak));
  for (let m of b.rows) {
    if (m.role !== role) {
      role = m.role;
      let h = createEl("h4", "mvrole", MV_ROLES[role]);
      h.style.setProperty("--c", MV_COLORS[role]);
      rows.append(h);
    }
    let r = createEl("button", "mvrow"),
      pair = b.muscles.filter((x) => twin(m, x)).length > 1 || (mv.bilateral && m.role !== "antagoniste" && mv.aussi?.includes(other(m.st))),
      nm = createEl("span", "mvname", mv.bilateral && !pair ? structureLabel(m.st) : displayName(m.st.n)),
      gauge = createEl("span", "mvgauge");
    if (pair) nm.append(createEl("small", "", "des deux côtés"));
    r.style.setProperty("--c", MV_COLORS[m.role]);
    m.elState = createEl("small", "mvstate");
    m.elPct = createEl("span", "mvpct");
    m.elBar = gauge.appendChild(createEl("i"));
    gauge.setAttribute("aria-hidden", "true");
    r.append(nm, gauge, m.elPct, m.elState);
    r.onclick = () => motionCard(m.st);
    rows.append(r);
  }
  main.append(rows);
  setViewOffset(-1);
}
function motionPanelUpdate(deg) {
  let b = motion.b,
    a = $("#mvAngle"),
    seek = $("#mvSeek");
  if (!a || motion.card) return;
  for (let m of b.rows) m.elBar.style.transform = `scaleX(${(-m.now / b.scale).toFixed(3)})`;
  if (document.activeElement !== seek) seek.value = Math.round(motion.t * 1000);
  // The figures change ten times a second while it plays: faster, they cannot be read, and each one costs a layout.
  let now = performance.now();
  if (motion.playing && now - (b.told || 0) < 100) return;
  b.told = now;
  a.textContent = `${Math.round(deg)}${b.mv.unite || "\xB0"}`;
  a.title = `${b.mv.articulation} : ${a.textContent}`;
  for (let m of b.rows) {
    let p = Math.round(m.now * 100);
    if (m.elState.textContent !== m.state) m.elState.textContent = m.state;
    m.elPct.textContent = `${p > 0 ? "−" : p < 0 ? "+" : ""}${Math.abs(p)} %`;
  }
}
// The movements a muscle takes part in, by role.
// "aussi": muscles that also do the movement but are not coloured in it (hidden, or the model gives them no shortening).
function motionRolesOf(st) {
  let out = [];
  for (let mv of motion.defs || []) {
    for (let r of ["moteur", "synergiste", "antagoniste"]) if (mv[r + "s"].includes(st.id)) out.push([mv, r]);
    if (mv.aussi?.includes(st.id)) out.push([mv, "aussi"]);
  }
  return out;
}
// Card of a touched muscle: what movements it does (moteur / aide), its fiche; « Retour » goes back to the movement.
function motionCard(st) {
  motion.card = st;
  setHighlight(st);
  let main = $("#mvMain"),
    en = names[st.n][0];
  main.textContent = "";
  let h = createEl("div", "mvcard");
  h.append(createEl("h3", "", structureLabel(st)));
  let roles = motionRolesOf(st).filter(([, r]) => r !== "antagoniste");
  h.append(createEl("h4", "", "Mouvements qu'il fait"));
  if (!roles.length) h.append(createEl("p", "hint", "Aucun des mouvements de cette liste."));
  else {
    let l = createEl("div", "links");
    for (let [mv, r] of roles) {
      let c = createEl("button", "link", `${mv.fr} \xB7 ${r === "moteur" ? "moteur" : "aide"}`);
      c.onclick = () => motionSelect(mv.id);
      l.append(c);
    }
    h.append(l);
  }
  let f = facts.muscles[en] || facts.muscles[en.replace(/^\((.*)\)$/, "$1")],
    box = createEl("div", "fiche"),
    factsTitle = createEl("h4");
  factsTitle.hidden = true;
  h.append(box, factsTitle);
  showFiche(box, [layers[st.sys]], en, "h4", f && factsTitle);
  if (f) {
    let dl = createEl("dl");
    for (let [k, lab] of [
      ["o", "Origine"],
      ["i", "Terminaison"],
      ["a", "Action"],
      ["n", "Innervation"],
    ])
      if (f[k]) dl.append(createEl("dt", "", lab), createEl("dd", "", [].concat(f[k]).join(" ; ")));
    h.append(dl);
  }
  let back = createEl("button", "btn", "Retour au mouvement");
  back.onclick = () => {
    motion.card = null;
    setHighlight(null);
    motionPanel();
    motionSeek(motion.t);
    motionPlayIcon();
  };
  h.append(back);
  main.append(h);
  setViewOffset(-1);
  requestRender();
}
// Menu of the movements: the title of the panel unfolds it, in place of the panel. The regions of the body (data.zones, in their order), then
// the movements of the one chosen. The arrows beside the title go through the same list.
function motionMenuBuild(zones) {
  let bar = createEl("div", "mvzones");
  motion.order = zones.flatMap((z) => motion.defs.filter((d) => d.zone === z));
  for (let z of zones) {
    if (!motion.defs.some((d) => d.zone === z)) continue;
    let c = createEl("button", "chip", z);
    c.onclick = () => motionZone(z);
    bar.append(c);
  }
  $("#mvList").replaceChildren(bar, createEl("div", "mvitems"));
  $("#mvPick").onclick = () => motionMenu($("#mvList").hidden);
  $("#mvPrev").onclick = () => motionSelect(motionNext(-1).id);
  $("#mvNext").onclick = () => motionSelect(motionNext(1).id);
}
function motionZone(z) {
  let [bar, items] = $("#mvList").children;
  for (let c of bar.children) c.setAttribute("aria-pressed", c.textContent === z);
  items.replaceChildren(
    ...motion.order
      .filter((d) => d.zone === z)
      .map((mv) => {
        let c = createEl("button", "mvitem", mv.fr);
        c.setAttribute("aria-pressed", mv === motion.mv);
        c.onclick = () => motionSelect(mv.id);
        return c;
      }),
  );
}
function motionMenu(open) {
  let list = $("#mvList");
  list.hidden = !open;
  $("#mvPick").setAttribute("aria-expanded", open);
  if (open) motionZone(motion.mv.zone);
  setViewOffset(-1);
}
// Tap on the 3D view in the mode.
function motionTap(st) {
  if (!motion.ready || motion.b.mv !== motion.mv) return;
  if (motion.quiz) return motionQuizTap(st);
  if (st && layers[st.sys].key === "muscular") motionCard(st);
  else if (motion.card) $("#mvMain .mvcard .btn")?.click();
}

// ---- Motion segments: movements of mouvements.json with "segments", where several pieces turn, each about its own axis and hung on
// another (parent; by default the one before, 0 = the part that stays). Uses: a finger (three phalanges), the spine (each vertebra
// takes a share, facteur), pronation (torsion: the twist is spread along the forearm), the scapula under the humerus, the mandible
// (glisse: a slide in metres at full amplitude; debut: the angle at which a piece starts). A segment without bones only carries the
// next one: two rotations at one joint, as the humerus that turns outwards while it rises.
// A joint is cut into steps of at most 30 degrees, each a frame of mvM, so that a vertex halfway follows the arc instead of the chord
// (no candy-wrapper twist, no tendon cutting the corner). The weights come from the distance to the bones of each segment (inverse
// cube: a higher power tears the muscles that hang far between two bones, a lower one lets a finger drag its neighbours): flesh on a
// bone follows it, flesh between two bones is shared, and two muscles side by side move alike, which keeps them from tearing or
// crossing. A vertex is a position along the chain (0 = fixed, then each frame in turn), blended between the two frames around it.
var MV_STEP = 30,
  // Within about this distance the bones lead; beyond it, in a twist, flesh follows the height along the axis.
  MV_TWIST_REACH = 0.006,
  // In a chain, moving bones with less than this share of the weight do not move the flesh at all (nor do still bones hold it back): the
  // place along the chain multiplies small shares, and a folding finger drew spikes out of the sheath of the next one.
  MV_EDGE = 0.15;
// Structures named by a list of "os": ids, a list of data.listes, or a bone group (without the right side unless bilateral).
function motionBones(mv, os) {
  let all = os || (mv.segments ? mv.segments.flatMap((s) => s.os) : mv.os);
  return all.flatMap((id) => {
    let s = structById.get(id);
    if (s) return [s];
    if (motion.lists && motion.lists[id]) return motionBones(mv, motion.lists[id]).filter((x) => x.side !== 2 || mv.bilateral);
    let g = atlasIndex.groups.findIndex((x) => names[x[0]][0] === id);
    return g < 0 ? [] : groupMembers(g).filter((x) => layers[x.sys].key === "skeletal" && (x.side !== 2 || mv.bilateral));
  });
}
// [null, {bones, ax, k, start, glide, twist, parent, steps, first}…]: first = its first frame. The plain format (os, axe, and a
// secondaire such as the patella) gives one or two segments of one step, both hung on the fixed part.
function motionSegments(mv) {
  let top = Math.max(...mv.amplitude.map(Math.abs)),
    sec = mv.secondaire,
    defs = mv.segments || [{ os: mv.os, axe: mv.axe }],
    segs = [null];
  defs.forEach((d, i) => {
    segs.push({
      bones: new Set(motionBones(mv, d.os).filter((s) => s.meshes.length)),
      ax: motionAxis(d.axe),
      k: d.facteur ?? 1,
      start: d.debut || 0,
      glide: d.glisse && new Vector3().fromArray(d.glisse),
      ends: d.axe.de && [d.axe.de, d.axe.a].map((p) => new Vector3().fromArray(Array.isArray(p) ? p : motionLandmark(p).p)),
      twist: d.torsion,
      flesh: d.chair,
      direct: d.direct,
      parent: d.parent ?? i,
      top,
      M: new Matrix4(),
    });
  });
  if (sec) {
    let { o, d } = segs[1].ax,
      bones = new Set(motionBones(mv, sec.os));
    bones.forEach((s) => segs[1].bones.delete(s));
    segs.push({ ...segs[1], bones, ax: { o: o.clone().add(new Vector3().fromArray(sec.decalage || [0, 0, 0])), d }, k: sec.facteur, M: new Matrix4() });
  }
  for (let step = MV_STEP, n = 1e9; n > MV_FRAMES; step *= 1.2) {
    n = 1;
    for (let s of segs.slice(1)) {
      s.first = n;
      s.steps = mv.segments ? Math.max(1, Math.ceil((Math.abs(s.k) * (top - s.start)) / step)) : 1;
      n += s.steps;
    }
  }
  return segs;
}
// Frames of the movement at an angle, 3 rows of 4 each, into F.
function motionPose(b, deg, F) {
  F.fill(0);
  F[0] = F[5] = F[10] = 1;
  for (let s of b.segs) {
    if (!s) continue;
    let x = Math.max(0, Math.abs(deg) - s.start);
    for (let n = 1; n <= s.steps; n++) {
      motionMatrix(s.ax, (Math.sign(deg) * s.k * x * n) / s.steps, mvM);
      let e = mvM.elements;
      if (s.glide) s.glide.toArray().forEach((g, j) => (e[12 + j] += (g * x * n) / s.steps / (s.top - s.start)));
      if (s.parent) mvM.premultiply(b.segs[s.parent].M);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) F[(s.first + n - 1) * 12 + r * 4 + c] = e[c * 4 + r];
    }
    s.M.copy(mvM);
  }
  return F;
}
// Point p blended between frames i and j of F (what the vertex shader does).
function motionAt(F, p, i, j, w, out) {
  let { x, y, z } = p,
    q = (r) => {
      let a = i * 12 + r * 4,
        c = j * 12 + r * 4;
      return (1 - w) * (F[a] * x + F[a + 1] * y + F[a + 2] * z + F[a + 3]) + w * (F[c] * x + F[c + 1] * y + F[c + 2] * z + F[c + 3]);
    };
  return out.set(q(0), q(1), q(2));
}
// The frame of a structure that moves as one piece, -1 when it bends.
function motionRigid(st, A) {
  if (!A) return 0;
  let at = (v) => (A[v * 4] === 0 ? A[v * 4 + 2] : A[v * 4] === 255 ? A[v * 4 + 3] : -1),
    f = at(st.v0);
  for (let v = st.v0 + 1; f >= 0 && v < st.v1; v++) if (at(v) !== f) f = -1;
  return f;
}
// Nearest-vertex search in the bones of a list (kd-tree over a copy of their vertices, median splits in place). Returns the squared
// distance to (x, y, z), or max when nothing is nearer. One vertex is kept per cell of 2 mm.
function boneTree(list) {
  for (let make = boneTreeMake(list); ; ) {
    let { done, value } = make.next();
    if (done) return value;
  }
}
function* boneTreeMake(list) {
  let P = new Float32Array(list.reduce((n, s) => n + s.v1 - s.v0, 0) * 3),
    box = unionBoxes(list),
    cell = 0.002,
    seen = new Set(),
    o = 0,
    swap = (i, j) => {
      for (let k = 0; k < 3; k++) [P[i * 3 + k], P[j * 3 + k]] = [P[j * 3 + k], P[i * 3 + k]];
    },
    // Puts the median of a range at its middle, the smaller ones before it.
    halve = (l, r, a, m) => {
      for (let lo = l, hi = r - 1; lo < hi; ) {
        let p = P[((lo + hi) >> 1) * 3 + a],
          i = lo,
          j = hi;
        while (i <= j) {
          while (P[i * 3 + a] < p) i++;
          while (P[j * 3 + a] > p) j--;
          if (i <= j) swap(i++, j--);
        }
        if (m <= j) hi = j;
        else if (m >= i) lo = i;
        else break;
      }
    },
    split = function* (l, r, a) {
      for (let todo = [[l, r, a]], n = 0; todo.length; ) {
        [l, r, a] = todo.pop();
        if (r - l < 8) continue;
        let m = (l + r) >> 1;
        halve(l, r, a, m);
        todo.push([l, m, (a + 1) % 3], [m + 1, r, (a + 1) % 3]);
        n += r - l;
        if (n > 8000) {
          n = 0;
          yield;
        }
      }
    },
    q = [0, 0, 0],
    best = 0,
    test = (k) => {
      let d = (P[k * 3] - q[0]) ** 2 + (P[k * 3 + 1] - q[1]) ** 2 + (P[k * 3 + 2] - q[2]) ** 2;
      if (d < best) best = d;
    },
    find = (l, r, a) => {
      if (r - l < 8) {
        for (let k = l; k < r; k++) test(k);
        return;
      }
      let m = (l + r) >> 1,
        d = q[a] - P[m * 3 + a],
        c = (a + 1) % 3;
      test(m);
      if (d < 0) find(l, m, c);
      else find(m + 1, r, c);
      if (d * d < best) d < 0 ? find(m + 1, r, c) : find(l, m, c);
    };
  for (let s of list) {
    yield;
    for (let v = s.v0 * 3, A = s.chunk.pos; v < s.v1 * 3; v += 3) {
      let k = (Math.floor((A[v] + 2) / cell) * 8192 + Math.floor((A[v + 1] + 2) / cell)) * 8192 + Math.floor((A[v + 2] + 2) / cell);
      if (seen.has(k)) continue;
      seen.add(k);
      for (let j = 0; j < 3; j++) P[o++] = A[v + j];
    }
  }
  yield* split(0, o / 3, 0);
  return (x, y, z, max) => {
    q[0] = x;
    q[1] = y;
    q[2] = z;
    best = max;
    if (box.distanceToPoint(mvV.set(x, y, z)) ** 2 < max) find(0, o / 3, 0);
    return best;
  };
}
// Structures named by ids, lists or groups: the flesh that rides one segment (chair) or stays with the body (fixes).
var motionNamed = (list = []) =>
  list.flatMap((id) => {
    if (structById.get(id)) return [structById.get(id)];
    if (motion.lists && motion.lists[id]) return motionNamed(motion.lists[id]);
    return groupMembers(atlasIndex.groups.findIndex((g) => names[g[0]][0] === id)) || [];
  });
// Returns (structure, array) => writes weight and frames of its vertices into the array of its chunk.
// Distances alone mislead where a moving bone glides over still ones, as the scapula over the ribs. chair and fixes settle the muscles
// that belong to one side. direct, on a segment, adds a chain that skips its parents, for the flesh nearer to the still bones than to
// those parents: through the frame of the clavicle, turned about the sternum, the flesh behind the ribs swung 5 cm aside.
// tendus: muscles that touch only their two ends (sternocleidomastoid): each point goes from the body to the last segment by its place
// between the ends, not by the vertebrae it passes. The half turn between C1 and C2 folded it in two.
function* motionSkin(segs, bones, keep, still, taut = []) {
  let moving = segs.slice(1),
    box = unionBoxes(moving.flatMap((s) => [...s.bones])).expandByScalar(0.1),
    bends = (s) => layers[s.sys].key === "muscular" && s.box.intersectsBox(box),
    // The still bones all along the muscles that bend, not only near the joint: without its humerus, brachioradialis followed a finger.
    near = unionBoxes([...keep].filter(bends)).expandByScalar(0.03),
    owner = new Map();
  moving.forEach((s, i) => s.bones.forEach((b) => owner.set(b, i + 1)));
  let rides = new Map([...owner, ...motionNamed(still).map((s) => [s, 0]), ...moving.flatMap((s, i) => motionNamed(s.flesh).map((x) => [x, i + 1]))]);
  let trees = [];
  for (let list of [bones.filter((s) => !owner.has(s) && s.box.intersectsBox(near)), ...moving.map((s) => [...s.bones])]) trees.push(yield* boneTreeMake(list));
  let // One chain per last segment: the frames from the fixed part to it, and the place of each segment in them.
    chains = moving
      .map((s, i) => i + 1)
      .filter((i) => !moving.some((s) => s.parent === i))
      .flatMap((i) => {
        // The segments from the body to i; from the direct one on, with those before it in skip.
        let up = [];
        for (let j = i; j; j = segs[j].parent) up.unshift(j);
        let line = (cut) => {
          let ids = up.slice(cut),
            frames = [0],
            place = new Map();
          for (let j of ids) {
            for (let n = cut && j === ids[0] ? segs[j].steps - 1 : 0; n < segs[j].steps; n++) frames.push(segs[j].first + n);
            place.set(j, frames.length - 1);
          }
          return { ids, frames, place, skip: up.slice(0, cut) };
        };
        let cut = up.findIndex((j) => segs[j].direct);
        return cut > 0 ? [line(0), line(cut)] : [line(0)];
      }),
    D = new Float64Array(segs.length),
    W = new Float64Array(segs.length),
    p = new Vector3(),
    q = new Vector3(),
    dir = new Vector3(),
    last = 0,
    min = 1e9,
    pos = 0,
    chain = chains[0],
    // Place of a point along the chain: sets pos and chain.
    field = (x, y, z) => {
      // The nearest bone of the point before bounds the search: it is at most one step further.
      min = (Math.sqrt(min) + q.set(x, y, z).distanceTo(p) + 1e-5) ** 2;
      p.copy(q);
      min = trees[last](x, y, z, min);
      D.fill(Infinity);
      D[last] = min;
      // Beyond 6 times the nearest distance a segment weighs less than 1/200: the search stops there.
      for (let i = 0; i < trees.length; i++)
        if (i !== last) {
          let d = trees[i](x, y, z, min * 36);
          if (d < min * 36) D[i] = d;
          if (d < min) [min, last] = [d, i];
        }
      for (let i = 0; i < D.length; i++) W[i] = 1 / (D[i] + 1e-6) ** 1.5;
      if (chains.length > 1) {
        let most = -1;
        for (let k of chains) {
          let s = k.ids.reduce((a, j) => a + W[j], 0),
            w = k.skip.reduce((a, j) => a + W[j], 0);
          // The chain that skips segments wins over the full one where they weigh less than what is at both its ends.
          if (k.skip.length) s = w < Math.min(s, W[0]) ? (s + w) * 1.0001 : -1;
          if (s > most) [most, chain] = [s, k];
        }
      }
      let sum = 0,
        fixed = W[0],
        edge = chain.ids.length > 1 ? MV_EDGE : 0;
      pos = 0;
      for (let j of chain.ids) {
        let { twist, ends, steps } = segs[j];
        if (twist) {
          // t: height along the axis. Each bone leads near its own joint only: the ulna at the elbow, the radius at the wrist.
          dir.copy(ends[1]).sub(ends[0]);
          let t = Math.min(1, Math.max(0, q.sub(ends[0]).dot(dir) / dir.lengthSq())),
            a = 1 / MV_TWIST_REACH ** 3;
          sum += a;
          pos += a * (chain.place.get(j) - steps * (1 - t));
          fixed *= 1 - t;
          W[j] *= t;
          edge = 0;
        }
        sum += W[j];
        pos += W[j] * chain.place.get(j);
      }
      // Mean place among the moving bones, times their share against the still ones.
      let share = sum / (sum + fixed);
      pos = sum && (pos / sum) * Math.min(1, Math.max(0, (share - edge) / (1 - 2 * edge)));
    },
    // Dense meshes read the field on a grid instead (its nodes computed once, linear in between), a tenth of the smallest segment wide.
    cell = Math.min(0.008, Math.max(0.0025, Math.min(...moving.filter((s) => s.bones.size).map((s) => unionBoxes([...s.bones]).getSize(q).length())) / 10)),
    nodes = new Map(),
    key = (i, j, k) => (i * 8192 + j) * 8192 + k,
    onGrid = (x, y, z) => {
      let g = [x, y, z].map((a) => (a + 2) / cell),
        [i, j, k] = g.map(Math.floor),
        [a, b, c] = [g[0] - i, g[1] - j, g[2] - k],
        sum = 0,
        same = null;
      for (let h = 0; h < 8; h++) {
        let [u, v, w] = [h & 1, (h >> 1) & 1, h >> 2],
          id = key(i + u, j + v, k + w),
          n = nodes.get(id);
        if (!n) {
          field((i + u) * cell - 2, (j + v) * cell - 2, (k + w) * cell - 2);
          nodes.set(id, (n = [pos, chain]));
        }
        same ||= n[1];
        // Between two chains (two fingers) there is nothing to interpolate.
        if (n[1] !== same) return field(x, y, z);
        sum += n[0] * (u ? a : 1 - a) * (v ? b : 1 - b) * (w ? c : 1 - c);
      }
      pos = sum;
      chain = same;
    };
  let skin = function* (st, arr) {
    let P = st.chunk.pos,
      own = rides.get(st);
    if (taut.includes(st.id) && fAt[st.id]) {
      let a = new Vector3().fromArray(fAt[st.id], 0),
        d = new Vector3().fromArray(fAt[st.id], 4).sub(a),
        end = segs[segs.length - 1];
      for (let v = st.v0; v < st.v1; v++) {
        let w = MathUtils.smoothstep(q.fromArray(P, v * 3).sub(a).dot(d) / d.lengthSq(), 0.05, 0.95);
        arr.set([Math.round(w * 255), 0, 0, end.first + end.steps - 1], v * 4);
      }
      return;
    }
    if (own != null || !bends(st)) {
      let f = own ? segs[own].first + segs[own].steps - 1 : 0;
      for (let v = st.v0; v < st.v1; v++) arr.set([own ? 255 : 0, 0, 0, f], v * 4);
      return;
    }
    let used = new Set();
    for (let v = st.v0 * 3; v < st.v1 * 3; v += 3) used.add(key(...[0, 1, 2].map((j) => Math.floor((P[v + j] + 2) / cell))));
    let place = st.v1 - st.v0 > 4 * used.size ? onGrid : field;
    for (let v = st.v0; v < st.v1; v++) {
      if (!(v & 15)) yield;
      place(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]);
      let i = Math.min(chain.frames.length - 2, Math.floor(pos));
      arr[v * 4] = Math.round((pos - i) * 255);
      arr[v * 4 + 2] = chain.frames[i];
      arr[v * 4 + 3] = chain.frames[i + 1];
    }
  };
  skin.trees = trees;
  return skin;
}
// Where a muscle meets the bones: its vertex nearest to them. Of several trees, the first that it touches (4 mm), else the nearest.
function* motionTouch(st, trees) {
  let P = st.chunk.pos,
    best = 1e9,
    out = null;
  for (let near of trees) {
    for (let v = st.v0; v < st.v1; v++) {
      if (!(v & 255)) yield;
      let d = near(P[v * 3], P[v * 3 + 1], P[v * 3 + 2], best);
      if (d < best) {
        best = d;
        out = new Vector3().fromArray(P, v * 3);
      }
    }
    if (best < 16e-6) break;
  }
  return out;
}
// Origin and insertion of a muscle in a movement with segments: the movement's own (those given as a point go into far as well), else
// attach.json, else where it meets the last moving bone and its vertex farthest from there.
function* motionEnds(mv, st, bones, trees, far) {
  let out = [];
  for (let [j, f] of ["origines", "terminaisons"].entries()) {
    let e = mv[f] && mv[f][st.id],
      a = (fAt[st.id] || []).slice(j * 4, j * 4 + 3);
    if (e && e.os && !e.vers) out.push(yield* motionTouch(st, [boneTree([structById.get(e.os)])]));
    else if (e) out.push((far[j] = motionEnd(e, bones)));
    else out.push(a[0] != null ? new Vector3().fromArray(a) : null);
  }
  let [org, ins] = out;
  ins ||= yield* motionTouch(st, trees.slice(1).reverse());
  yield;
  return [org || muscleEnds(st, null, ins)[0], ins];
}
// Path of a muscle from its origin to its insertion, along its surface (shortest way over the mesh edges, a point kept every 6 mm or
// more): it bends with the tendon at each joint, so an extensor over the back of a joint lengthens, which a straight line would not
// show. Points {p, a, b, w} with their skinning. If the mesh is in several pieces, the way jumps between them.
function* motionPath(st, [from, to], arr) {
  let P = st.chunk.pos,
    ix = st.chunk.all,
    n = st.v1 - st.v0,
    at = (v) => new Vector3().fromArray(P, (v + st.v0) * 3),
    nearest = (p) => {
      let b = 1e9,
        out = 0;
      for (let v = 0; v < n; v++) {
        let d = p.distanceToSquared(mvV.fromArray(P, (v + st.v0) * 3));
        if (d < b) [b, out] = [d, v];
      }
      return out;
    },
    cells = new Map(),
    adj = Array.from({ length: n }, () => []),
    link = (a, b) => a !== b && (adj[a].push(b), adj[b].push(a)),
    cell = (v, h, f) => {
      let at = (j) => Math.floor((P[(v + st.v0) * 3 + j] + 1.5) * 1e3 + (h & (1 << j) ? 0.5 : -0.5) * f);
      return (at(0) * 32768 + at(1)) * 32768 + at(2);
    };
  for (let i = st.i0; i < st.i1; i++) {
    if (!(i & 2047)) yield;
    link(ix[i] - st.v0, ix[(i - st.i0) % 3 === 2 ? i - 2 : i + 1] - st.v0);
  }
  yield;
  // Seams, and the 0.4 mm step between flesh and tendon: vertices within half a millimetre are joined (cells of 1 mm).
  for (let v = 0; v < n; v++) {
    if (!(v & 1023)) yield;
    let c = cell(v, 0, 0);
    if (!cells.has(c)) cells.set(c, v);
  }
  for (let v = 0; v < n; v++) {
    if (!(v & 1023)) yield;
    for (let h = 0; h < 8; h++) link(v, cells.get(cell(v, h, 1)) ?? v);
  }
  yield;
  let s = nearest(from),
    e = nearest(to),
    dist = new Float64Array(n).fill(Infinity),
    prev = new Int32Array(n).fill(-1),
    // Buckets of 0.25 mm stand for the priority queue.
    todo = [[s]];
  dist[s] = 0;
  for (let k = 0; k < todo.length; k++) {
    if (!(k & 15)) yield;
    for (let u of todo[k] || []) {
      if (Math.floor(dist[u] * 4000) !== k) continue;
      for (let v of adj[u]) {
        let d = dist[u] + Math.hypot(P[(u + st.v0) * 3] - P[(v + st.v0) * 3], P[(u + st.v0) * 3 + 1] - P[(v + st.v0) * 3 + 1], P[(u + st.v0) * 3 + 2] - P[(v + st.v0) * 3 + 2]);
        if (d >= dist[v]) continue;
        dist[v] = d;
        prev[v] = u;
        (todo[Math.floor(d * 4000)] ||= []).push(v);
      }
    }
  }
  let line = [];
  if (dist[e] < Infinity) for (let v = e; v >= 0; v = prev[v]) line.unshift(v);
  else line = [s, e];
  let gap = Math.max(0.006, dist[e] < Infinity ? dist[e] / 40 : 0),
    out = [];
  line.forEach((v, i) => {
    if (i && i < line.length - 1 && dist[v] - dist[out[out.length - 1]] < gap) return;
    out.push(v);
  });
  return out.map((v) => ({ p: at(v), a: arr[(v + st.v0) * 4 + 2], b: arr[(v + st.v0) * 4 + 3], w: arr[(v + st.v0) * 4] / 255 }));
}

// ---- Quiz Mouvements (« Test me »): two kinds of question, alternated. « Touchez tous les muscles qui font ce mouvement »: the
// movement plays without colours, each prime mover touched turns its colour (0 sur N trouvés), a synergist is a bonus, anything else
// an error; 3 errors or « Montrer » show the answer. « Quel mouvement fait ce muscle ? »: a prime mover is lit, 4 movements to pick
// from. Score in quizState (score, total), toasted when the mode is left.
function motionQuizStart() {
  $("#mvNote").hidden = true;
  motion.quiz = { n: 0 };
  Object.assign(quizState, { mode: "mouvements", score: 0, total: 0 });
  motionQuizNext();
}
async function motionQuizNext() {
  let q = motion.quiz;
  if (!q || !motion.on) return;
  clearTimeout(q.timer);
  q.n++;
  q.kind = q.n % 2 ? "find" : "which";
  // Locked while the next movement loads: the previous question is still on screen.
  q.lock = true;
  q.errors = 0;
  q.found = new Set();
  q.bonus = new Set();
  let defs = motion.defs.filter((d) => d.moteurs.length);
  let mv = (q.mv = defs[Math.floor(Math.random() * defs.length)]);
  $("#mvTitle").textContent = "Quiz \xB7 Mouvements";
  $("#mvZone").textContent = "";
  motionU.mvC.value.fill(0);
  await motionSelect(q.mv.id, { paused: true });
  // « Suivante » pressed again meanwhile: the later call asks the question.
  if (motion.quiz !== q || q.mv !== mv || motion.b?.mv !== mv) return;
  let b = motion.b,
    movers = b.muscles.filter((m, i, all) => m.role === "moteur" && all.findIndex((x) => x.slot === m.slot) === i);
  if (!movers.length) return motionQuizNext();
  q.movers = movers;
  q.lock = false;
  if (q.kind === "find") {
    motion.playing = true;
    motionSeek(0);
  } else {
    q.target = movers[Math.floor(Math.random() * movers.length)];
    motionSeek(0);
    motionTint(q.target, 0.85, "#ffffff");
    setHighlight(q.target.st);
  }
  motionQuizPanel();
}
function motionQuizPanel() {
  let q = motion.quiz,
    main = $("#mvMain");
  main.textContent = "";
  // The list of movements would give the answer away.
  for (let k of ["#mvPick", "#mvPrev", "#mvNext"]) $(k).disabled = true;
  let top = createEl("div", "mvqtop");
  top.append(
    createEl("span", "", q.kind === "find" ? "Touchez les muscles" : "Quel mouvement ?"),
    createEl("b", "", `${quizState.score} / ${quizState.total}`),
  );
  main.append(top);
  if (q.kind === "find") {
    let p = createEl("p", "mvprompt", `Touchez tous les muscles qui font : ${q.mv.fr.toLowerCase()}`);
    q.elCount = createEl("small", "");
    p.append(q.elCount);
    main.append(p);
    let btns = createEl("div", "mvqbtns"),
      show = createEl("button", "btn", "Montrer"),
      next = createEl("button", "btn", "Suivante");
    show.onclick = () => motionQuizReveal();
    next.onclick = () => {
      if (!q.lock) quizState.total++;
      motionQuizNext();
    };
    btns.append(show, next);
    main.append(btns);
    motionQuizCount();
  } else {
    main.append(createEl("p", "mvprompt", `Quel mouvement fait ce muscle : ${q.mv.bilateral ? structureLabel(q.target.st) : displayName(q.target.st.n)} ?`));
    let others = motion.defs.filter((d) => d !== q.mv && !d.discute?.includes(q.target.st.id) && !motionRolesOf(q.target.st).some(([m]) => m === d));
    // Two wrong answers from the same region of the body: the eye against the hip would be no question at all.
    let near = shuffle(others.filter((d) => d.zone === q.mv.zone)).slice(0, 2);
    let opts = shuffle([q.mv, ...new Set([...near, ...shuffle(others)])].slice(0, 4)),
      box = createEl("div", "mvchoices");
    for (let d of opts) {
      let c = createEl("button", "btn", d.fr);
      c.onclick = () => {
        if (q.lock) return;
        q.lock = true;
        quizState.total++;
        let ok = d === q.mv;
        if (ok) quizState.score++;
        studyAnswer("myo", ok);
        c.classList.add(ok ? "ok" : "bad");
        [...box.children].find((x) => x.textContent === q.mv.fr).classList.add("ok");
        top.lastChild.textContent = `${quizState.score} / ${quizState.total}`;
        motion.playing = true;
        q.timer = setTimeout(motionQuizNext, ok ? 2200 : 3800);
      };
      box.append(c);
    }
    main.append(box);
  }
  setViewOffset(-1);
}
function motionQuizCount() {
  let q = motion.quiz;
  q.elCount.textContent = `${q.found.size} sur ${q.movers.length} trouvé${q.movers.length > 1 ? "s" : ""}${q.bonus.size ? ` \xB7 bonus : ${q.bonus.size} synergiste${q.bonus.size > 1 ? "s" : ""}` : ""}${q.errors ? ` \xB7 ${q.errors} erreur${q.errors > 1 ? "s" : ""}` : ""}`;
}
function motionQuizReveal() {
  let q = motion.quiz;
  if (q.lock) return;
  q.lock = true;
  quizState.total++;
  studyAnswer("myo", false);
  for (let m of motion.b.muscles) if (m.role !== "antagoniste") motionTint(m, 0.8);
  // The answer stays lit until « Suivante ».
  toast("Réponse : " + q.movers.map((m) => displayName(m.st.n)).join(", "), 6e3);
  requestRender();
}
function motionQuizTap(st) {
  let q = motion.quiz;
  if (q.lock || q.kind !== "find" || !st) return;
  let m = motion.b.muscles.find((x) => x.st === st);
  if (m && m.role === "moteur") {
    // The left and right muscles of a pair count as one.
    m = q.movers.find((x) => x.slot === m.slot) || m;
    if (q.found.has(m)) return;
    q.found.add(m);
    motionTint(m, 0.85);
    toast(displayName(st.n), 1200);
    if (q.found.size === q.movers.length) {
      q.lock = true;
      quizState.total++;
      if (!q.errors) quizState.score++;
      studyAnswer("myo", !q.errors);
      toast(q.errors ? "Tous trouvés." : "Tous trouvés, sans erreur.", 1500);
      q.timer = setTimeout(motionQuizNext, 1600);
    }
  } else if (m && m.role === "synergiste") {
    q.bonus.add(m.slot);
    motionTint(m, 0.85);
    toast(`Bonus : ${displayName(st.n)} aide ce mouvement (synergiste).`, 1800);
  } else if (q.mv.aussi?.includes(st.id)) {
    toast(`${displayName(st.n)} y participe aussi, mais n'est pas compté ici.`, 2500);
  } else if (q.mv.discute?.includes(st.id)) {
    toast(`${displayName(st.n)} : rôle faible ou discuté, il n'est pas compté ici.`, 2500);
  } else {
    q.errors++;
    toast(`Non, ceci est : ${structureLabel(st)}`);
    if (q.errors >= 3) motionQuizReveal();
  }
  motionQuizCount();
  requestRender();
}

export {
  MV_FRAMES,
  addMotionShader,
  enterMotion,
  leaveMotion,
  motion,
  motionAt,
  motionFrame,
  motionIntersect,
  motionKeep,
  motionPlayIcon,
  motionPose,
  motionSeek,
  motionSelect,
  motionTap,
  motionTick,
};
