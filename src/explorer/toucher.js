import { yn as FrontSide, uo as Raycaster, pt as Vector2, C as Vector3 } from "../../vendor/three.bundle.js";
import { camera, canvas, controls, renderer } from "../coeur/scene.js";
import { THIN_LAYERS, dissecting, examState, layers, names, pointersDown, setPointersDown, toast } from "../coeur/etat.js";
import { cases, cut, exploded, masteryKeep, modes, motion, quizState, registerMode, topo } from "../coeur/modes.js";
import { FX } from "../rendu/reglages.js";
import { isGhosted, isPickable } from "../coeur/visibilite.js";
import { p2Thru } from "../geometrie/fascias.js";
import { deselect, hideStructures, selectStructure } from "./selection.js";
import { closeOverlays } from "./couches.js";

// ---- Picking: zoom focus, raycast, tap on the 3D view.
var raycaster = new Raycaster(),
  pointerNdc = new Vector2(),
  zfT = 0;
function zFocus(x, y, f) {
  let n = performance.now(),
    o = f || n - zfT > 350;
  if (((zfT = n), !o)) return;
  let ms = [];
  for (let a of layers)
    if (a.on && a.state === "on" && a.group.visible)
      for (let c of a.meshes) {
        if (isPickable(c.userData.st) && !isGhosted(c.userData.st)) ms.push(c);
      }
  if (!ms.length) return;
  camera.updateMatrixWorld();
  let r = canvas.getBoundingClientRect();
  pointerNdc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(pointerNdc, camera);
  let point = FX.pince ? focusPoint(ms) : firstHit(ms)?.point;
  if (!point) return;
  let w = camera.getWorldDirection(new Vector3()),
    d = point.clone().sub(camera.position).dot(w);
  if (d > controls.minDistance * 1.5) controls.target.copy(camera.position).addScaledVector(w, d);
}
// The first point of the meshes along the ray of raycaster, on the kept side of the clipping planes.
function firstHit(meshes) {
  let cp = renderer.clippingPlanes;
  raycaster.firstHitOnly = !cp.length;
  let h = raycaster.intersectObjects(meshes, false).find((q) => cp.every((p) => p.distanceToPoint(q.point) >= 0));
  raycaster.firstHitOnly = false;
  return h;
}
// ---- Zoom focus without trees (FX.pince). firstHit builds the raycast tree of every mesh whose box the ray enters that has none yet: half a
// second of frozen page under the second finger of a pinch, just after layers were opened. Here the meshes are taken in the order the ray
// enters their box and the search stops at the first box that begins behind the nearest hit; without a tree, their triangles are tested one by
// one (a few structures, not the whole body). The same point as firstHit, and no tree is made.
function focusPoint(meshes) {
  let ray = raycaster.ray,
    cp = renderer.clippingPlanes,
    p = new Vector3(),
    list = [];
  for (let m of meshes) {
    let box = m.geometry.boundingBox;
    if (box.containsPoint(ray.origin)) list.push([0, m]);
    else if (ray.intersectBox(box, p)) list.push([ray.origin.distanceTo(p), m]);
  }
  list.sort((a, b) => a[0] - b[0]);
  let { x: ox, y: oy, z: oz } = ray.origin,
    { x: dx, y: dy, z: dz } = ray.direction,
    best = Infinity;
  for (let [near, m] of list) {
    if (near >= best) break;
    let g = m.geometry;
    if (g.boundsTree) {
      let h = firstHit([m]);
      if (h && h.distance < best) best = h.distance;
      continue;
    }
    // Möller–Trumbore.
    let v = g.attributes.position.array,
      I = g.index.array,
      one = m.material.side === FrontSide;
    for (let k = 0; k < I.length; k += 3) {
      let a = I[k] * 3,
        b = I[k + 1] * 3,
        c = I[k + 2] * 3,
        ux = v[b] - v[a],
        uy = v[b + 1] - v[a + 1],
        uz = v[b + 2] - v[a + 2],
        wx = v[c] - v[a],
        wy = v[c + 1] - v[a + 1],
        wz = v[c + 2] - v[a + 2],
        px = dy * wz - dz * wy,
        py = dz * wx - dx * wz,
        pz = dx * wy - dy * wx,
        det = ux * px + uy * py + uz * pz;
      if (one ? det <= 0 : det === 0) continue;
      let sx = ox - v[a],
        sy = oy - v[a + 1],
        sz = oz - v[a + 2],
        s = (sx * px + sy * py + sz * pz) / det;
      if (s < 0 || s > 1) continue;
      let qx = sy * uz - sz * uy,
        qy = sz * ux - sx * uz,
        qz = sx * uy - sy * ux,
        t = (dx * qx + dy * qy + dz * qz) / det;
      if (t < 0 || s + t > 1) continue;
      let far = (wx * qx + wy * qy + wz * qz) / det;
      if (far < 0 || far >= best) continue;
      if (cp.length) {
        ray.at(far, p);
        if (!cp.every((plane) => plane.distanceToPoint(p) >= 0)) continue;
      }
      best = far;
    }
  }
  return best < Infinity ? ray.at(best, p) : null;
}
var zPtr = new Map();
canvas.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "mouse" && (zPtr.set(e.pointerId, [e.clientX, e.clientY]), zPtr.size === 2)) {
    let [a, b] = [...zPtr.values()],
      x = (a[0] + b[0]) / 2, // the fingers as they were put down
      y = (a[1] + b[1]) / 2;
    // With FX.pince, after the frame that follows, not under the finger.
    if (FX.pince) requestAnimationFrame(() => setTimeout(() => zFocus(x, y, true)));
    else zFocus(x, y, true);
  }
});
canvas.addEventListener("pointermove", (e) => {
  if (zPtr.has(e.pointerId)) zPtr.set(e.pointerId, [e.clientX, e.clientY]);
});
for (let k of ["pointerup", "pointercancel"]) canvas.addEventListener(k, (e) => zPtr.delete(e.pointerId));
function raycastAt(i, t, e) {
  let n = canvas.getBoundingClientRect();
  pointerNdc.set(((i - n.left) / n.width) * 2 - 1, -((t - n.top) / n.height) * 2 + 1);
  raycaster.setFromCamera(pointerNdc, camera);
  let s = motion.on ? modes.motionIntersect(e) : raycaster.intersectObjects(e, false);
  if (cut) s = s.filter((q) => renderer.clippingPlanes[0].distanceToPoint(q.point) >= 0);
  return s.length
    ? s.find((r) => !isGhosted(r.object.userData.st) && !p2Thru(r.object.userData.st)) ||
        s.find((r) => !isGhosted(r.object.userData.st)) ||
        s[0]
    : null;
}
var xm = (i) => THIN_LAYERS.has(layers[i.object.userData.st.sys].key);
function pickStructure(i, t, e) {
  let c = cut && modes.cutPick(i, t);
  if (c) return ((pickStructure.hit = c.p), (pickStructure.nrm = null), c.st);
  let n = [];
  for (let a of layers)
    if (!(!a.on || a.state !== "on"))
      for (let c of a.meshes) {
        if (isPickable(c.userData.st)) n.push(c);
      }
  let s = raycastAt(i, t, n);
  if (s && xm(s)) return ((pickStructure.hit = s.point.clone()), (pickStructure.nrm = umN(s)), s.object.userData.st);
  let r = null;
  (e ? [9, 18] : [5, 10]).forEach((a, c) => {
    for (let l = 0; l < 8; l++) {
      let u = (l / 8) * Math.PI * 2 + c * 0.39,
        h = raycastAt(i + Math.cos(u) * a, t + Math.sin(u) * a, n);
      if (!h) continue;
      let f = xm(h);
      if (s && (!f || h.distance > s.distance + 0.004)) continue;
      let d = (f ? 0 : 10) + c;
      if (!r || d < r.score)
        r = {
          score: d,
          h,
        };
    }
  });
  let o = r ? r.h : s;
  pickStructure.hit = o ? o.point.clone() : null;
  pickStructure.nrm = o ? umN(o) : null;
  return o ? o.object.userData.st : null;
}
// normale monde de la face touchée (test de face des reliefs)
var umN = (h) => (h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : null);
function qThru(x, y) {
  if (quizState.lock || !quizState.cur) return null;
  let n = canvas.getBoundingClientRect();
  pointerNdc.set(((x - n.left) / n.width) * 2 - 1, -((y - n.top) / n.height) * 2 + 1);
  raycaster.setFromCamera(pointerNdc, camera);
  let h = raycaster.intersectObjects(
    quizState.cur.flatMap((s) => s.meshes),
    false,
  )[0];
  return h ? h.object.userData.st : null;
}
var tapStart = null;
// A finger whose end was never announced (page left during a gesture) must not count for ever: it would hold the still image and undo the taps.
document.addEventListener("visibilitychange", () => (setPointersDown(0)));
canvas.addEventListener("pointerdown", (i) => {
  if (i.isPrimary && i.pointerType === "touch") setPointersDown(0); // the first finger of a gesture
  setPointersDown(pointersDown + 1);
  tapStart =
    pointersDown === 1
      ? {
          x: i.clientX,
          y: i.clientY,
          t: performance.now(),
        }
      : null;
  closeOverlays();
});
var onTapEnd = (i) => {
  if (((setPointersDown(Math.max(0, pointersDown - 1))), !tapStart || i.type !== "pointerup")) {
    tapStart = null;
    return;
  }
  let t = Math.hypot(i.clientX - tapStart.x, i.clientY - tapStart.y),
    e = performance.now() - tapStart.t < 500;
  if (((tapStart = null), t > 6 || !e || examState.on)) return;
  if (exploded) {
    toast("Remettez « Écarter » à 0 pour sélectionner.", 2500);
    return;
  }
  let n = pickStructure(i.clientX, i.clientY, i.pointerType !== "mouse");
  if (motion.on) {
    modes.motionTap(n);
    return;
  }
  if (masteryKeep) {
    modes.masteryTap(n);
    return;
  }
  if (cases.on) {
    modes.caseTap(n, i);
    return;
  }
  if (topo.saved) {
    topo.module.touched(n && names[n.n][0]);
    return;
  }
  if (quizState.on) {
    if (quizState.mode === "find") modes.answerFind(qThru(i.clientX, i.clientY) || n);
    return;
  }
  if (dissecting) {
    if (n) hideStructures([n]);
    return;
  }
  if (n)
    selectStructure(n, {
      focus: true,
      hit: pickStructure.hit,
      tch: i.pointerType !== "mouse",
    });
  else deselect();
};
canvas.addEventListener("pointerup", onTapEnd);
canvas.addEventListener("pointercancel", onTapEnd);

// What the lower layers call here (see modes in coeur/modes.js).
registerMode({ zFocus });

export { focusPoint, pickStructure, pointerNdc, raycastAt, raycaster };
