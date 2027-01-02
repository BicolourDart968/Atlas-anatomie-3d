// ---- Motion mode, the computing: axis of a joint, ends of the muscles, their length along the movement, vertex attributes.
import { Xt as BufferAttribute, ys as MathUtils, yt as Matrix4, C as Vector3 } from "../../vendor/three.bundle.js";
import { atlasIndex, chunks, landmarks, layers, names, structById, structures } from "../coeur/etat.js";
import { motion } from "../coeur/modes.js";
import { unionBoxes } from "../rendu/camera.js";
import { glowSync } from "../rendu/surbrillance.js";
import { fAt } from "../geometrie/corrections.js";
import { groupMembers } from "../explorer/groupes.js";
import { MV_FRAMES, MV_SLOTS } from "../rendu/deformations.js";
import { motionAt, motionBones, motionEnds, motionPath, motionPose, motionSegments, motionSkin } from "./mouvement-segments.js";

var motionZero = null,
  motionData = null;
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
function motionBuild(mv) {
  let key = mv.id + ":" + chunks.length;
  if (motion.cache.has(key)) return motion.cache.get(key);
  let segs = motionSegments(mv),
    ax = segs[1].ax,
    distal = new Set(motionBones(mv).filter((s) => s.meshes.length)),
    keep = new Set(structures.filter((s) => layers[s.sys].key === "skeletal" && s.meshes.length));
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
    skin = mv.segments && motionSkin(segs, cands, keep, mv.fixes, mv.tendus),
    weights = new Map(),
    muscles = [],
    slots = new Map();
  for (let st of keep) {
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
      skin(st, arr);
      if (role && layers[st.sys].key === "muscular") {
        let far = [],
          path = motionPath(st, motionEnds(mv, st, cands, skin.trees, far), arr);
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
  // Frame: the joint and every place the distal bones sweep through.
  let r = 0.05;
  for (let s of distal) for (let c of [s.box.min, s.box.max]) r = Math.max(r, c.distanceTo(ax.o));
  let b = { mv, ax, segs, keep, weights, muscles, radius: mv.cadre || Math.min(r, 0.9), F: [0, 0, 0].map(() => new Float32Array(MV_FRAMES * 12)) };
  for (let m of b.muscles) m.curve = [];
  for (let j = 0; j <= 48; j++) {
    let F = motionPose(b, motionAngle(mv, j / 48), b.F[0]);
    for (let m of b.muscles) m.curve.push(motionLength(m, F));
  }
  for (let m of b.muscles) {
    m.L0 = m.curve[0];
    let s = m.curve.map((L) => 1 - L / m.L0);
    m.peak = Math.max(0.02, ...s.map(Math.abs));
  }
  motion.cache.set(key, b);
  if (motion.cache.size > 4) motion.cache.delete(motion.cache.keys().next().value); // 2 to 4 MB each: only the last ones are kept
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
    c.mesh.frustumCulled = !b;
  }
  glowSync();
}

export {
  motionAngle,
  motionAttributes,
  motionAxis,
  motionBuild,
  motionEnd,
  motionLandmark,
  motionLength,
  motionLoad,
  motionMatrix,
  muscleEnds,
  mvM,
  mvV,
  mvW,
};
