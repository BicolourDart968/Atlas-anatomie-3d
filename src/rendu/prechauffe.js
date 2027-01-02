import {
  Xt as BufferAttribute,
  De as BufferGeometry,
  Ve as DoubleSide,
  yn as FrontSide,
  xn as Group,
  ge as Mesh,
  Ca as Scene,
  mi as WebGLRenderTarget,
} from "../../vendor/three.bundle.js";
import { camera, one, renderer, requestRender, scene } from "../coeur/scene.js";
import { aoInit, aoS, setAoS } from "./image.js";
import { highlightMaterial, materials } from "./materiaux.js";

// ---- Shaders compiled ahead. The first frame that uses a shader waits for its compilation (0.2 to 0.9 s of frozen page). shaderWarm asks
// for the programs before they are needed, while a file downloads, and resolves once the driver has them. A program belongs to a material
// and to the state it is drawn in: define of the motion mode, number of clipping planes (three.js keeps it from the last render, hence
// the empty one; it recompiles the shadow passes too), side, target. That state is set, the programs asked for on a mesh of one triangle, and everything is put back; the
// material keeps both programs.
var warmScene = new Scene(),
  warmMeshes = new Group(),
  warmTarget = new WebGLRenderTarget(1, 1),
  warmDone = new Map(),
  warmGeo = null;
function shaderWarm(key, list, { motion = false, planes = [] } = {}) {
  if (warmDone.has(key)) return warmDone.get(key);
  if (!aoS) setAoS(aoInit());
  if (!warmGeo) {
    warmGeo = new BufferGeometry();
    warmGeo.setAttribute("place", new BufferAttribute(new Uint16Array(12), 4));
    warmGeo.setAttribute("vx", new BufferAttribute(new Uint32Array(9), 3));
    warmGeo.setAttribute("mvw", new BufferAttribute(new Uint8Array(12), 4, true));
  }
  let old = new Set(renderer.info.programs),
    clip = renderer.clippingPlanes,
    clear = renderer.autoClear,
    target = renderer.getRenderTarget(),
    mats = [...list, ...(one ? [] : [aoS.dm]), ...(planes.length ? [aoS.mA, aoS.mC] : [])].map((m) => [m, m.defines, m.side]);
  try {
    renderer.clippingPlanes = planes;
    renderer.autoClear = false;
    renderer.setRenderTarget(warmTarget);
    renderer.render(warmScene, camera);
    for (let [m] of mats) {
      if (motion) m.defines = { ...(m.defines || {}), MOTION: "" };
      if (m === materials.bone || m === materials.muscle) m.side = planes.length ? DoubleSide : FrontSide;
      m.needsUpdate = true;
      renderer.setRenderTarget(m === aoS.dm ? aoS.R : m === aoS.mA ? aoS.A : one && m !== aoS.mC ? aoS.M : null);
      warmMeshes.clear();
      warmMeshes.add(new Mesh(warmGeo, m));
      renderer.compile(warmMeshes, camera, m === aoS.mA || m === aoS.mC ? warmScene : scene); // the shadow passes are drawn without lights
    }
  } catch (e) {
    console.error("Shaders", e);
  }
  for (let [m, d, s] of mats) {
    m.defines = d;
    m.side = s;
    m.needsUpdate = true;
  }
  warmMeshes.clear();
  renderer.clippingPlanes = clip;
  renderer.autoClear = clear;
  renderer.setRenderTarget(target);
  requestRender();
  let left = renderer.info.programs.filter((p) => !old.has(p)),
    end = performance.now() + 5000,
    done = new Promise((ok) => {
      let look = () => ((left = left.filter((p) => !p.isReady())).length && performance.now() < end ? setTimeout(look, 20) : ok());
      look();
    });
  warmDone.set(key, done);
  return done;
}
var shaderWarmLayer = (key) => {
  let k = { skeletal: "bone", muscular: "muscle", fascia: "fascia" }[key] || "plain";
  return shaderWarm(k, k === "bone" ? [materials.bone, highlightMaterial] : [materials[k]]);
};

export { shaderWarm, shaderWarmLayer };
