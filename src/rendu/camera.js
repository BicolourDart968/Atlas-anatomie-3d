import { Vt as Box3, ys as MathUtils, Se as Sphere, C as Vector3 } from "../../vendor/three.bundle.js";
import {
  camera,
  cameraTween,
  canvas,
  controls,
  requestRender,
  setCameraTween,
  setNeedsRender,
  setViewOffset,
  viewOffset,
} from "../coeur/scene.js";
import { $, toast } from "../coeur/etat.js";
import { brainSaved, modes } from "../coeur/modes.js";

// ---- Camera framing and animation (flyTo, frameStructures, frameWholeBody) and the view offset under the bottom panels.
function fitDistance(i) {
  let t = MathUtils.degToRad(camera.fov) / 2,
    e = Math.atan(Math.tan(t) * camera.aspect);
  return i / Math.sin(Math.min(t, e));
}
// Animation de caméra : durée 900-1300 ms selon la distance (250 ms si mouvement réduit), ease-in-out cubique, temps réel (rAF).
// Les contrôles sont suspendus et leurs deltas internes remis à zéro pour qu'ils ne luttent pas contre le mouvement.
var camRM = matchMedia("(prefers-reduced-motion: reduce)");
function camGo(toT, toP, imm) {
  let d = Math.max(toT.distanceTo(controls.target), toP.distanceTo(camera.position));
  controls._sphericalDelta.set(0, 0, 0);
  controls._panOffset.set(0, 0, 0);
  controls._scale = 1;
  controls._performCursorZoom = false;
  wzP = 0;
  glide = null;
  controls.enabled = false;
  setNeedsRender(true);
  setCameraTween({
    t0: imm ? -1e9 : null,
    dur: camRM.matches ? 250 : 900 + 400 * Math.min(1, d / 2),
    fromT: controls.target.clone(),
    toT,
    fromP: camera.position.clone(),
    toP,
  });
}
// The first frame of a flight is the slowest (sheet filled, highlight sent to the graphics chip): by the clock on the wall the second one
// was up to a third of the way. The clock is held back by what a frame takes over the pace of the last three; while that is not known,
// over 33 ms. A phone that is slow all along still flies in the time set.
function flightHold(w, d) {
  let g = (w.gaps ??= []),
    most = g.length < 3 ? 33 : Math.max(33, 1.5 * Math.min(...g));
  w.t0 += Math.max(0, d - most);
  g.push(d);
  if (g.length > 3) g.shift();
}
function camStop() {
  if (cameraTween) {
    setCameraTween(null);
    controls.enabled = true;
    requestRender();
  }
}
function flyTo(i, t, e, hit) {
  let n = e || camera.position.clone().sub(controls.target).normalize(),
    c = hit || i,
    s = Math.max(fitDistance(t) * 1.15, hit ? 0.04 : 0.05);
  if (hit) s = Math.min(s, Math.max(camera.position.distanceTo(hit), 0.04));
  s = Math.min(s, 4);
  camGo(c.clone(), c.clone().add(n.multiplyScalar(s)));
}
function frameWholeBody(i) {
  let t = Math.tan(MathUtils.degToRad(camera.fov) / 2),
    e = Math.max(1.08 / t, 0.56 / (t * camera.aspect)),
    n = new Vector3(0, 0.9, 0);
  camGo(n, new Vector3(0, 0.9, e), i);
}
var SIDE_PANEL = matchMedia("(max-width: 899px) and (max-height: 480px) and (orientation: landscape)"); // phone on its side, as in index.html
function updateViewOffset() {
  let i = canvas.clientWidth,
    t = canvas.clientHeight,
    e = 0,
    x = 0; // wide screen, brain mode: the model moves out from under the sheet
  if (i < 900) {
    let n = [$("#exam"), $("#motion"), $("#quiz"), $("#mastery"), $("#sheet")].find((x) => !x.hidden);
    if (n && SIDE_PANEL.matches && !n.classList.contains("mini")) x = Math.round(n.offsetWidth / 2);
    else if (n) e = Math.round(n.offsetHeight / 2);
  } else if (brainSaved && !$("#sheet").hidden) x = Math.round($("#sheet").offsetWidth / 2);
  if (e + x * 1e4 !== viewOffset) {
    setViewOffset(e + x * 1e4);
    if (e || x) camera.setViewOffset(i, t, x, e, i, t);
    else camera.clearViewOffset();
  }
}
function unionBoxes(i) {
  let t = new Box3();
  for (let e of i) {
    if (e.box) t.union(e.box);
  }
  return t;
}
// i: one structure or a list of them.
function frameStructures(i, t = 1.4, hit) {
  let e = unionBoxes(Array.isArray(i) ? i : [i]);
  if (e.isEmpty()) return;
  let n = e.getBoundingSphere(new Sphere());
  flyTo(n.center, Math.max(n.radius, brainSaved?.female ? 0.035 : 0.01) * t, null, hit); // wider in the female pelvis: its vessels would hide an ovary
}

// ---- Navigation: wheel zoom toward the pointer, keyboard.
var Ji = new Vector3(),
  Zh = 0,
  Eo = 0;
var wzP = 0,
  wzX = 0,
  wzY = 0;
canvas.addEventListener("pointerdown", camStop, true);
canvas.addEventListener(
  "wheel",
  (e) => {
    camStop();
    e.preventDefault();
    e.stopImmediatePropagation();
    modes.zFocus(e.clientX, e.clientY);
    wzP += e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 10 : 1);
    wzX = e.clientX;
    wzY = e.clientY;
    setNeedsRender(true);
  },
  {
    passive: false,
    capture: true,
  },
);
addEventListener("keydown", (e) => {
  if (/^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.altKey || e.ctrlKey || e.metaKey) return;
  let c = e.code,
    a = {
      ArrowLeft: 1,
      ArrowRight: 1,
      ArrowUp: 1,
      ArrowDown: 1,
    }[c];
  if (a) {
    for (let k = 0; k < 6; k++)
      controls._handleKeyDown({
        code: c,
        shiftKey: !e.shiftKey,
        ctrlKey: false,
        metaKey: false,
        preventDefault() {},
      });
    e.preventDefault();
    setNeedsRender(true);
  } else if (e.key === "+" || e.key === "=" || e.key === "-" || e.key === "_") {
    wzP += e.key === "-" || e.key === "_" ? 150 : -150;
    let r = canvas.getBoundingClientRect();
    wzX = r.left + r.width / 2;
    wzY = r.top + r.height / 2;
    modes.zFocus(wzX, wzY);
    setNeedsRender(true);
  } else if (c === "KeyR" || c === "Home") $("#tReset").click();
});
try {
  if (matchMedia("(pointer:fine)").matches && !localStorage.atlasHint2)
    setTimeout(() => {
      toast("Glissez pour tourner, molette pour zoomer, clic pour identifier.", 6000);
      localStorage.atlasHint2 = 1;
    }, 5000);
} catch {}
var glide = null; // {t, pan, x, y, z: speeds per ms, cx, cy: centre of the zoom}

// What other files change here (an import is read-only).
function setZh(v) {
  return (Zh = v);
}
function setGlide(v) {
  return (glide = v);
}
function setWzP(v) {
  return (wzP = v);
}
function setEo(v) {
  return (Eo = v);
}

export {
  Eo,
  Ji,
  Zh,
  camGo,
  camRM,
  fitDistance,
  flightHold,
  flyTo,
  frameStructures,
  frameWholeBody,
  glide,
  setEo,
  setGlide,
  setWzP,
  setZh,
  unionBoxes,
  updateViewOffset,
  wzP,
  wzX,
  wzY,
};
