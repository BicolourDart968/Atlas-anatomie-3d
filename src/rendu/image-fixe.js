import { Ve as DoubleSide } from "../../vendor/three.bundle.js";
import { FX } from "./reglages.js";
import { chunks, chunksDirty, pointersDown } from "../coeur/etat.js";
import { camera, cameraTween, isTouch, needsRender, one, renderer, scene, setNeedsRender } from "../coeur/scene.js";
import { setZh, wzP } from "./camera.js";
import { aoDraw, mot } from "./image.js";
import { cmP, noAo } from "./resolution.js";
import { labelsPlace, markerPlace } from "./boucle.js";
import { farPin, farViews } from "./vue-loin.js";

// ---- Still image in slices (FX.coupe, off by default; touch screens only). The still image (all the triangles, multisampled) is one long block for
// the graphics chip: a finger that comes back during it waits for its end. In slices, it is drawn over several frames into its own target
// (R), a slice being sent once the one before (at first: the movement) is finished; the canvas keeps the last image in motion until the whole is there. A finger
// down, or anything that asks for a new frame, drops it: at most one slice is in the way. Only the still image that follows a movement goes
// this way (frame asks for it); one asked for by a tap or a menu is drawn at once, so its answer does not come later.
// Same pixels as in one go: three.js makes and sorts its list as usual, and a slice keeps the next stretch of it (a run of objects, the
// first and last cut between two triangles unless transparent, which may be drawn twice). The target is resolved with the last one only
// (samples 0 meanwhile: three.js then leaves the samples where they are), and the camera is held where the first slice found it.
// FX.pret is true when the image on screen is the final one (for captures: page.waitForFunction(() => atlas.fx.pret)), whatever FX.coupe.
// FX.still() draws the still image in one go and gives its time in ms; FX.coupeT is the last build: {total, drops, slices: [[triangles, ms of page,
// ms until the chip is done], ..., [0, ...] (resolve, shadows, canvas)]}, to within 4 ms, the grain of the timers.
// A build always ends: complete, dropped, or replaced by the whole image (coupeWhole, then coupeT.whole) past COUPE_LIMIT. An error turns FX.coupe off.
var COUPE_MS = 10, // aim for a slice
  COUPE_BACK = 250, // ms without a finger before it starts again
  COUPE_LIMIT = 2000, // ms for a build, then the image is drawn whole
  COUPE_HELD = 5000, // the same under a finger that does not move
  COUPE_MOST = 8, // slices at most: each one costs a load and a store of the target on a phone
  coupeRate = 40000, // triangles per ms, learnt from the slices
  coupeJob = null,
  coupeDrops = 0;
FX.coupe = false;
FX.coupeT = null;
// Milliseconds from t0 until the graphics chip has done all that was asked so far; a chip that has not answered after a second is not waited for.
function chipDone(t0) {
  let gl = renderer.getContext(),
    sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0),
    asked = performance.now();
  gl.flush();
  return new Promise((ok) => {
    let look = () => {
      if (performance.now() - asked < 1000 && !gl.isContextLost() && gl.getSyncParameter(sync, gl.SYNC_STATUS) === gl.UNSIGNALED) return setTimeout(look, 1);
      gl.deleteSync(sync);
      ok(performance.now() - t0);
    };
    look();
  });
}
function coupeStart() {
  // With that extension three.js lets the chip resolve the samples at each slice: the edges would differ.
  if (!FX.coupe || !one || !isTouch || FX.mot != null || renderer.extensions.has("WEBGL_multisampled_render_to_texture")) return false;
  let job = (coupeJob = { slices: [] });
  coupeRun(job).catch((e) => {
    console.warn("Image fixe par tranches", e);
    FX.coupe = false;
    coupeJob = null;
    setNeedsRender(true);
  });
  return true;
}
// A build that does not end: the ordinary still image takes its place.
function coupeWhole(job) {
  camera.updateMatrixWorld();
  cmP.copy(camera.matrixWorld);
  markerPlace();
  labelsPlace();
  aoDraw();
  setZh(performance.now());
  FX.coupeT = { whole: true, drops: ++coupeDrops, slices: job.slices };
}
async function coupeRun(job) {
  await chipDone(0); // what is left of the movement: the first slice would wait behind it, and a finger behind both
  for (;;) {
    await new Promise(requestAnimationFrame);
    if (job !== coupeJob) return void coupeDrops++;
    if (needsRender || chunksDirty || cameraTween || wzP || !FX.coupe || FX.mot != null) {
      coupeJob = null;
      coupeDrops++;
      setNeedsRender(true);
      return;
    }
    if (renderer.getContext().isContextLost()) {
      coupeJob = null; // the whole image is drawn when it is given back (webglcontextrestored)
      coupeDrops++;
      return;
    }
    let now = performance.now();
    if (!pointersDown && job.slices.length && now - job.t0 > COUPE_LIMIT) return coupeWhole(job);
    if (pointersDown) {
      job.down ??= now;
      if (now - job.down > COUPE_HELD) return coupeWhole(job);
      if (job.slices.length) coupeDrops++;
      job.slices = []; // from the start, once the finger is up
      job.held = now;
      continue;
    }
    job.down = null;
    if (now - job.held < COUPE_BACK) continue; // it may come back
    let t0 = performance.now(),
      { end, count } = coupeSlice(job),
      page = performance.now() - t0,
      slices = job.slices;
    setZh(t0);
    if (end) {
      coupeJob = null;
      cmP.copy(camera.matrixWorld);
    }
    let ms = await chipDone(t0);
    slices.push([count, page, ms]);
    if (count > 1e5 && ms < 1000) coupeRate += (count / Math.max(1, ms) - coupeRate) / 2;
    if (end) {
      FX.coupeT = { total: performance.now() - job.t0, drops: coupeDrops, slices };
      return;
    }
  }
}
function coupeSlice(job) {
  let first = !job.slices.length;
  if (first) Object.assign(job, { t0: performance.now(), at: 0, from: 0, length: 1, p: camera.position.clone(), q: camera.quaternion.clone() });
  let end = job.at >= job.length,
    count = 0,
    list = renderer.renderLists.get(scene, 0),
    sort = list.sort,
    clear = renderer.autoClear,
    p = camera.position.clone(),
    q = camera.quaternion.clone();
  list.sort = (a, b) => {
    sort(a, b);
    let { opaque, transparent } = list,
      solid = opaque.length,
      items = [...opaque, ...transparent],
      size = ({ geometry: g }) => Math.max(0, Math.min((g.index || Object.values(g.attributes)[0]).count - g.drawRange.start, g.drawRange.count)),
      // drawn twice, both sides one after the other
      times = ({ material: m }) => (m.transparent && m.side === DoubleSide && !m.forceSinglePass ? 2 : 1);
    if (first) job.all = items.reduce((n, x) => n + (size(x) * times(x)) / 3, 0);
    job.length = items.length;
    opaque.length = transparent.length = 0;
    let most = end ? 0 : Math.max(COUPE_MS * coupeRate, job.all / COUPE_MOST);
    while (count < most && job.at < items.length) {
      let x = items[job.at],
        left = size(x) - job.from,
        n = 3 * Math.ceil(most - count);
      if (job.at >= solid || x.group || left - n < 6e4) n = left;
      if (n < left || job.from) x.group = { start: x.geometry.drawRange.start + job.from, count: n, materialIndex: 0 };
      (job.at < solid ? opaque : transparent).push(x);
      count += (n * times(x)) / 3;
      if (n < left) job.from += n;
      else {
        job.at++;
        job.from = 0;
      }
    }
  };
  camera.position.copy(job.p);
  camera.quaternion.copy(job.q);
  camera.updateMatrixWorld();
  if (first) markerPlace();
  if (end) labelsPlace();
  try {
    aoDraw((D) => {
      let samples = D.samples;
      if (!end) D.samples = 0;
      renderer.autoClear = first;
      try {
        renderer.render(scene, camera);
      } finally {
        renderer.autoClear = clear;
        D.samples = samples;
      }
      return end;
    });
  } finally {
    list.sort = sort;
    camera.position.copy(p);
    camera.quaternion.copy(q);
  }
  return { end, count };
}
Object.defineProperty(FX, "pret", {
  get: () => !(needsRender || chunksDirty || cameraTween || wzP || coupeJob || renderer.getContext().isContextLost()) && (FX.mot != null || !(mot || noAo || (farPin === null && chunks.some((c) => c.far)))),
});
FX.still = async () => {
  await chipDone(0);
  let t0 = performance.now(),
    m = FX.mot;
  farViews(false);
  FX.mot = false;
  aoDraw();
  FX.mot = m;
  return chipDone(t0);
};

// What other files change here (an import is read-only).
function setCoupeJob(v) {
  return (coupeJob = v);
}

export { coupeJob, coupeStart, setCoupeJob };
