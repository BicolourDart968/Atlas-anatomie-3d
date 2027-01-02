import { camera, canvas, controls } from "../coeur/scene.js";
import { glide, setGlide } from "./camera.js";
import { FX } from "./reglages.js";
import { cmP } from "./resolution.js";

// ---- Fingers. OrbitControls damps every movement: under a finger the body trails about 55 ms behind, at any frame rate. With FX.colle a
// touch is applied whole (damping factor 1), rotation, pan and pinch alike, and what goes on after the release is made here: the glide
// starts at the speed of the last 60 ms of the finger and dies away with the time constant FX.elan. Taps do not glide, nor does a finger that
// stopped before it left. The mouse, the wheel and the keyboard keep the damping of OrbitControls.
// Two fingers never leave together: the glide starts with the first one, and for TAIL ms the other one no longer turns the body.
var fingers = new Map(), // touch pointers down: id -> [x, y]
  fingerUp = -1e9, // when the last one left
  fingerTime = 0, // of the last movement
  fingerLag = 0, // age of that movement in the frame that showed it
  fingerPath = [], // last movements: [time, x, y, ln of the spread], x and y in the middle of two fingers
  fingerFrom = null, // where a lone finger landed
  tail = 0; // when the first of two fingers left, while the other one is ignored
var TAIL = 120;
function fingerMark(t) {
  let [a, b] = fingers.values();
  if (!a || fingers.size > 2) return void (fingerPath = []);
  fingerPath.push(b ? [t, (a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.log(Math.max(1, Math.hypot(a[0] - b[0], a[1] - b[1])))] : [t, a[0], a[1], 0]);
  if (fingerPath.length > 40) fingerPath.shift();
}
function glideFrom(now, pan) {
  let n = fingerPath.length,
    b = fingerPath[n - 1];
  if (n < 2) return null;
  // The oldest place of the last 60 ms; the one before the last if the frames are longer than that.
  let a = fingerPath[Math.min(n - 2, fingerPath.findIndex((s) => b[0] - s[0] <= 60))],
    d = b[0] - a[0],
    // Stopped for 60 ms before it left: no speed. Up to 80 where the screen reports the finger only every 30 ms: that is not yet a stop.
    held = Math.min(45, Math.max(25, 1.5 * (b[0] - fingerPath[n - 2][0]))),
    k = Math.min(1, (held + 35 - (now - b[0])) / 35) / d;
  if (d < 4 || k <= 0) return null;
  return { t: b[0] + fingerLag, pan, x: (b[1] - a[1]) * k, y: (b[2] - a[2]) * k, z: (b[3] - a[3]) * k, cx: b[1], cy: b[2] };
}
function glideStep(now) {
  let g = glide,
    d = Math.min(50, Math.max(0, now - g.t)),
    left = Math.exp(-d / FX.elan),
    a = FX.elan * (1 - left),
    turn = (2 * Math.PI) / canvas.clientHeight;
  if (g.pan) {
    controls._dollyOut(Math.exp(g.z * a * controls.zoomSpeed));
    controls._updateZoomParameters(g.cx, g.cy);
    controls._pan(g.x * a, g.y * a);
  } else {
    controls._rotateLeft(turn * g.x * a);
    controls._rotateUp(turn * g.y * a);
  }
  g.t = Math.max(now, g.t);
  g.x *= left;
  g.y *= left;
  g.z *= left;
  // Over when it no longer shows: as rsEnd for a rotation, a tenth of a pixel per frame for a pan.
  let v = Math.hypot(g.x, g.y) * 16.7;
  if (g.pan ? v < 0.1 && Math.abs(g.z) * 16.7 < 2e-4 : v * turn < 1.5e-4) setGlide(null);
}
// Is the finger, or its glide, what moves the camera?
var fingerLeads = () => FX.colle && (fingers.size > 0 || !!glide);
// OrbitControls announces no movement under 1 mm, that is 27 pixels when the camera is 4 cm away.
function fingerShows() {
  let m = cmP.elements,
    p = camera.position;
  return Math.hypot(p.x - m[12], p.y - m[13], p.z - m[14]) > 2e-4 * p.distanceTo(controls.target);
}
// On capture: before the handlers of OrbitControls, which apply a movement at once.
canvas.addEventListener(
  "pointerdown",
  (e) => {
    setGlide(null);
    tail = 0;
    if (e.pointerType !== "touch") return;
    if (e.isPrimary) fingers.clear(); // the first finger of a gesture: one whose end was never announced is gone
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    fingerPath = [];
    fingerFrom = fingers.size === 1 ? [e.clientX, e.clientY] : null;
    fingerMark(e.timeStamp);
    if (!FX.colle) return;
    // The finger catches the body: what was left of a damped movement would now be applied at once.
    controls._sphericalDelta.set(0, 0, 0);
    controls._panOffset.set(0, 0, 0);
    controls.dampingFactor = 1;
  },
  true,
);
canvas.addEventListener(
  "pointermove",
  (e) => {
    if (!fingers.has(e.pointerId)) return;
    fingers.set(e.pointerId, [e.clientX, e.clientY]);
    fingerTime = e.timeStamp;
    if (tail && e.timeStamp - tail < TAIL) controls.state = -1;
    else {
      if (tail) {
        // It stayed: it turns the body from here.
        tail = 0;
        setGlide(null);
        controls._onTouchStart(e);
      }
      fingerMark(e.timeStamp);
    }
  },
  true,
);
for (let k of ["pointerup", "pointercancel"])
  canvas.addEventListener(
    k,
    (e) => {
      if (!fingers.has(e.pointerId)) return;
      let pan = fingers.size === 2,
        tap = fingerFrom && Math.hypot(e.clientX - fingerFrom[0], e.clientY - fingerFrom[1]) <= 6;
      if (FX.colle && controls.enabled && !tail && !tap && fingers.size < 3 && k === "pointerup") {
        setGlide(glideFrom(e.timeStamp, pan));
        if (pan) tail = e.timeStamp;
      }
      fingers.delete(e.pointerId);
      fingerPath = [];
      if (!fingers.size) tail = 0;
      fingerUp = performance.now();
    },
    true,
  );
document.addEventListener("visibilitychange", () => fingers.clear()); // or a lost finger would hold the still image back

// What other files change here (an import is read-only).
function setFingerLag(v) {
  return (fingerLag = v);
}
function setFingerTime(v) {
  return (fingerTime = v);
}

export { fingerLeads, fingerShows, fingerTime, fingerUp, fingers, glideStep, setFingerLag, setFingerTime };
