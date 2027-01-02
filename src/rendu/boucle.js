import { $, chunks, chunksDirty, examState, markedLandmark, pointersDown } from "../coeur/etat.js";
import { modes, motion } from "../coeur/modes.js";
import {
  camera,
  cameraTween,
  canvas,
  controls,
  isTouch,
  landmarkMarker,
  needsRender,
  one,
  setCameraTween,
  setNeedsRender,
  setResolutionScale,
  viewOffset,
} from "../coeur/scene.js";
import { Eo, Ji, Zh, flightHold, glide, setEo, setWzP, setZh, updateViewOffset, wzP, wzX, wzY } from "./camera.js";
import { FX } from "./reglages.js";
import { aoDraw, mot, setMot } from "./image.js";
import { coupeStart } from "./image-fixe.js";
import { RSL, cmP, noAo, rsEnd, rsF, rsPin, rsScene, rsStep, rsl, setNoAo } from "./resolution.js";
import { fingerLeads, fingerShows, fingerTime, fingerUp, fingers, glideStep, setFingerLag, setFingerTime } from "./doigts.js";
import { farCopy, farPin, farViews, updateChunks } from "./vue-loin.js";

// ---- Render loop (frame): camera tween, controls, chunk index updates, landmark marker and exam pins, then aoDraw.
var rfT = 0,
  rfDrawn = false, // the frame before was drawn
  moveT = -1e9; // FX.net: last frame in which the view moved
// FX.net: is this frame one in motion? Known before it is drawn, so the first one of a gesture has the triangles of the far view already.
// The view moves, or a finger is down, or it moved less than half a second ago (the still image is on its way), or frames follow each other.
// Has the camera left the place of the last image? OrbitControls works its place out again at each frame: in some views the last digit
// (1e-17 m) never settles, and an exact comparison would take a still view for one that moves, for ever.
function viewMoved() {
  let a = cmP.elements;
  return camera.matrixWorld.elements.some((x, k) => Math.abs(x - a[k]) > 1e-9);
}
function frameMoves(i) {
  if (cameraTween || wzP || glide || (motion.on && motion.playing) || viewMoved()) moveT = i;
  return moveT === i || fingers.size > 0 || (mot && i - moveT < 500) || Eo > 2;
}
function frame(i) {
  let rfD = i - rfT,
    follows = rfDrawn && rfD < 1000;
  rfT = i;
  rfDrawn = false;
  let net = FX.net && isTouch && one;
  if (motion.on) modes.motionTick(i);
  if ((requestAnimationFrame(frame), cameraTween)) {
    if (cameraTween.t0 == null) cameraTween.t0 = i;
    else if (FX.vol && isTouch && cameraTween.t0 > 0) flightHold(cameraTween, rfD);
    let s = Math.min(1, (i - cameraTween.t0) / cameraTween.dur),
      r = s < 0.5 ? 4 * s * s * s : 1 - Math.pow(-2 * s + 2, 3) / 2;
    controls.target.lerpVectors(cameraTween.fromT, cameraTween.toT, r);
    camera.position.lerpVectors(cameraTween.fromP, cameraTween.toP, r);
    if (s === 1) {
      setCameraTween(null);
      controls.enabled = true;
    }
    setNeedsRender(true);
  }
  if (wzP) {
    let d = Math.abs(wzP) < 1 ? wzP : wzP * (1 - Math.pow(0.8, Math.min(rfD, 50) / 16.7));
    setWzP(wzP - (d));
    controls._handleMouseWheel({
      clientX: wzX,
      clientY: wzY,
      deltaY: d,
    });
    setNeedsRender(true);
  }
  let led = fingerLeads(); // before the glide ends
  if (fingerTime) {
    setFingerLag(Math.min(20, Math.max(0, i - fingerTime)));
    setFingerTime(0);
  }
  if (glide) glideStep(i);
  if (
    ((controls.dampingFactor = led ? 1 : 1 - Math.pow(0.88, Math.min(rfD, 50) / 16.7)),
    pointersDown || rsEnd(),
    controls.update() && (setNeedsRender(true)),
    led && fingerShows() && (setNeedsRender(true)),
    chunksDirty && (updateChunks(), (setNeedsRender(true))),
    !needsRender)
  ) {
    if (net && (fingers.size || i - fingerUp < 250)) return; // the finger may move again, or come back
    if ((mot || noAo || (farPin === null && chunks.some((c) => c.far))) && i - Zh > (!one ? 1200 : isTouch ? 500 : 220)) {
      if (!one) setResolutionScale(1);
      setNoAo(false);
      setMot(false);
      farViews(false);
      setEo(0);
      // The end of a movement, under the threshold of OrbitControls, was not drawn: without this the next frame would be taken for one in motion.
      if (net) camera.updateMatrixWorld(), cmP.copy(camera.matrixWorld);
      if (coupeStart()) return; // the still image, in slices
      setNeedsRender(true);
    }
    return;
  }
  setNeedsRender(false);
  rfDrawn = true;
  let t = i - Zh,
    learn = FX.appr && isTouch && one && rsPin === null;
  setZh(i);
  if (learn) rsScene(), setResolutionScale(RSL[rsl]);
  if (t < 120 || follows) {
    setEo(Eo + 1);
    if (follows || !isTouch || !(FX.colle || learn)) rsStep(rfD); // a finger that moves slowly leaves refreshes without a frame: rfD is then not the time of one
    if (one || Eo > 2) {
      setResolutionScale(RSL[rsl]);
      setNoAo(!one && rsl > 0);
      if (!net) farViews(isTouch);
    }
  } else {
    setEo(0);
    if (!learn) rsF.length = 0;
  }
  let e = camera.position.distanceTo(controls.target);
  camera.near = Math.max(0.001, e * 0.01);
  camera.far = e + 12;
  if (viewOffset < 0) updateViewOffset();
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  setMot(net ? frameMoves(i) : one && (Eo > 2 || viewMoved()));
  if (net) farViews(mot);
  cmP.copy(camera.matrixWorld);
  markerPlace();
  labelsPlace();
  for (let c of chunks) if (c.far) farCopy(c, c.far);
  aoDraw();
}
// The ball of the marked landmark, part of the scene, then the labels over the image (landmark, exam pins), where the camera is now.
function markerPlace() {
  if (!markedLandmark) return;
  landmarkMarker.position.fromArray(markedLandmark.p);
  landmarkMarker.scale.setScalar(camera.position.distanceTo(landmarkMarker.position) * 0.008);
  landmarkMarker.updateMatrixWorld();
}
function labelsPlace() {
  let n = $("#mark"),
    cw = canvas.clientWidth,
    ch = canvas.clientHeight;
  if (markedLandmark) {
    Ji.copy(landmarkMarker.position).project(camera);
    n.hidden = Ji.z > 1;
    let x = ((Ji.x + 1) / 2) * cw,
      left = x + 10 + n.offsetWidth > cw - (cw < 900 ? 84 : 8); // it would go under the toolbar: on the other side of the point
    n.style.transform = `translate3d(${x.toFixed(1)}px,${(((1 - Ji.y) / 2) * ch).toFixed(1)}px,0) translate(${left ? "calc(-100% - 10px)" : "10px"},-50%)`;
  }
  for (let s of examState.pins) {
    Ji.copy(s.p).project(camera);
    s.el.hidden = Ji.z > 1;
    s.el.style.transform = `translate3d(${(((Ji.x + 1) / 2) * cw).toFixed(1)}px,${(((1 - Ji.y) / 2) * ch).toFixed(1)}px,0) translate(-50%,-100%)`;
  }
}

export { frame, labelsPlace, markerPlace };
