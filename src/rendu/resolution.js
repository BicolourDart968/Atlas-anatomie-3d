import { yt as Matrix4 } from "../../vendor/three.bundle.js";
import { camera, controls, isLite, isTouch, one } from "../coeur/scene.js";
import { layers, p1Busy, p1Q } from "../coeur/etat.js";
import { Eo } from "./camera.js";
import { FX } from "./reglages.js";
import { fadeActive } from "../coeur/visibilite.js";

// ---- Adaptive resolution. A device that cannot hold the frame rate during a gesture draws fewer pixels (rsc: the motion target
// shrinks, or the canvas on touch devices); still frames are always at full resolution. In small steps (RSL), and only on evidence:
// - frames are judged in windows of 30 in a row within one gesture, or of one second if that is sooner (at least 8), by their mean interval
//   without the longest tenth, so a hitch of a few frames (a decode, a garbage collection) does nothing; nothing is counted while a layer
//   loads or is being corrected. Frames follow each other when the one before was drawn too, however long it took: a phone at 8 images
//   per second is the one that needs this most;
// - a step down when the mean is over 18.5 ms (one image in five late on a 60 Hz screen), two at once over 45 ms. If that step does not shorten the frames by 4 %, it is
//   taken back and none is tried for the next 40 slow windows (rsX): the device is bound by the triangle count, not by the pixels
//   (or the browser caps the frame rate), and would lose sharpness for nothing;
// - a step up after rsW windows under 17.5 ms, twice as many each time, so the level cannot flicker.
// It used to wait for 23.5 ms: a phone stayed at 41 to 49 images per second, sharp, when the eye follows a turning body better at 60 than it sees
// a softer picture. The steps are larger than they were, so that each one is seen in the frames, and a touch screen starts on the second.
// With ?deux-passes the first step down is not the resolution but the depth pass of the shadows (noAo): it draws the whole geometry a second
// time. A phone slowed by the triangles gains nothing from fewer pixels, and rsStep gave up there with both passes still drawn.
// In Détaillée a touch screen starts sharp and never goes under 85 %: who chose it wants the detail while the body turns too.
var RSL = !one ? [1, 1, 0.85, 0.75, 0.65] : isTouch && !isLite ? [1, 0.85] : [1, 0.85, 0.72, 0.6],
  RS0 = one && isTouch && isLite ? 1 : 0,
  noAo = false,
  rsl = RS0,
  rsF = [],
  rsP = 0,
  rsG = 0,
  rsW = 4,
  rsX = 0,
  rsD = 1,
  rsPin = null,
  cmP = new Matrix4();
// With FX.appr the windows go on from one gesture to the next (without the first two frames of each), for a swipe is over before 30 frames.
// They then mix gestures, so each scene has its own: layers shown, transparent ones, Estomper, near or far. A scene seen for the first time starts from the
// level in force, and one seen before gets back its level and its verdicts (rsX, rsW); a trial that the change interrupts is taken back.
// Kept in memory only: a level learned on a hot phone must not last until the next day.
var rsSeen = new Map(),
  rsKey = null,
  rsFar = false;
function rsScene() {
  rsFar = camera.position.distanceTo(controls.target) > (rsFar ? 1.2 : 1.4);
  let k = +rsFar * 2 + +fadeActive();
  for (let x of layers) k = k * 3 + (x.on && x.state === "on" ? (x.xray ? 2 : 1) : 0);
  if (k === rsKey) return;
  if (rsP) rsl -= rsD;
  if (rsKey !== null) rsSeen.set(rsKey, [rsl, rsF, rsG, rsW, rsX]);
  rsKey = k;
  rsP = 0;
  [rsl, rsF, rsG, rsW, rsX] = rsSeen.get(k) || [rsl, [], 0, 4, 0];
}
function rsStep(d) {
  if (rsPin !== null || Eo < (FX.appr && isTouch && one ? 3 : 5) || p1Busy || p1Q.length || layers.some((x) => x.state === "loading")) return;
  rsF.push(Math.min(d, 200));
  if (rsF.length < 30 && (rsF.length < 8 || rsF.reduce((x, y) => x + y) < 1000)) return;
  let n = Math.floor(rsF.length * 0.9),
    m =
      rsF
        .sort((x, y) => x - y)
        .slice(0, n)
        .reduce((x, y) => x + y) / n;
  rsF = [];
  if (rsP) {
    if (m > rsP * 0.96) {
      rsl -= rsD;
      rsX = 40;
    }
    rsP = 0;
  } else if (m > 18.5) {
    rsG = 0;
    if (rsX) rsX--;
    else if (rsl < RSL.length - 1) {
      rsP = m;
      rsD = Math.min(m > 45 ? 2 : 1, RSL.length - 1 - rsl);
      rsl += rsD;
    }
  } else if (m < 17.5 && rsl > 0 && ++rsG >= rsW) {
    rsl--;
    rsG = 0;
    rsW *= 2;
  }
}
// The inertia of a gesture drifts on for over a second at less than a pixel per frame. With no pointer down, it is cut once it falls
// under a third of a pixel per frame (1.5e-4 rad), so that the still frame comes when the image looks still, not a second later.
function rsEnd() {
  let s = controls._sphericalDelta,
    p = controls._panOffset,
    k = controls.dampingFactor;
  if ((Math.abs(s.theta) + Math.abs(s.phi)) * k < 1.5e-4) s.set(0, 0, 0);
  if (p.length() * k < 1.5e-4 * camera.position.distanceTo(controls.target)) p.set(0, 0, 0);
}

// What other files change here (an import is read-only).
function setRsPin(v) {
  return (rsPin = v);
}
function setRsl(v) {
  return (rsl = v);
}
function setRsF(v) {
  return (rsF = v);
}
function setRsP(v) {
  return (rsP = v);
}
function setRsG(v) {
  return (rsG = v);
}
function setRsX(v) {
  return (rsX = v);
}
function setRsW(v) {
  return (rsW = v);
}
function setRsKey(v) {
  return (rsKey = v);
}
function setNoAo(v) {
  return (noAo = v);
}

export {
  RS0,
  RSL,
  cmP,
  noAo,
  rsEnd,
  rsF,
  rsPin,
  rsScene,
  rsSeen,
  rsStep,
  rsl,
  setNoAo,
  setRsF,
  setRsG,
  setRsKey,
  setRsP,
  setRsPin,
  setRsW,
  setRsX,
  setRsl,
};
