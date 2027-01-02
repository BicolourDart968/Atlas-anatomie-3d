import {
  fr as DirectionalLight,
  Ve as DoubleSide,
  Va as HemisphereLight,
  ge as Mesh,
  wn as MeshBasicMaterial,
  _i as MeshStandardMaterial,
  Mg as NeutralToneMapping,
  ja as OrbitControls,
  Ne as PerspectiveCamera,
  Ca as Scene,
  Oa as SphereGeometry,
  Ra as WebGLRenderer,
} from "../../vendor/three.bundle.js";
import { $ } from "./etat.js";

// ---- Quality (Fluide = lite/, Détaillée = models/), renderer, scene, camera, lights and orbit controls.
// index.html chooses the quality, before anything loads: it already asks for the skeleton of that quality.
var quality = window.atlasQuality,
  isLite = quality === "fluide",
  gS = /^(skeletal|muscular|cardiovascular|nervous|joints|visceral)/,
  canvas = $("#view"),
  renderer,
  isTouch = matchMedia("(pointer: coarse)").matches,
  msaa = isTouch || (!isLite && Math.min(window.devicePixelRatio || 1, 2) < 1.5),
  one = !(isTouch && /[?&]deux-passes(&|$)/.test(location.search)); // see Frame pipeline
try {
  renderer = new WebGLRenderer({
    canvas: canvas,
    antialias: msaa && !one,
    depth: !one,
    alpha: true,
    powerPreference: "high-performance",
  });
} catch (i) {
  let t = $("#fatal");
  throw (
    (t.hidden = false),
    (t.textContent =
      "Ce navigateur n'arrive pas \xE0 d\xE9marrer WebGL, la vue 3D ne peut pas s'afficher. Essayez avec un autre navigateur ou activez l'acc\xE9l\xE9ration mat\xE9rielle."),
    i
  );
}
var Lo = Math.min(window.devicePixelRatio || 1, isLite && !isTouch ? 1.5 : 2),
  rsc = 1;
renderer.setPixelRatio(Lo);
function setResolutionScale(i) {
  if (i !== rsc) {
    rsc = i;
    if (!one) renderer.setPixelRatio(Math.max(0.6, Lo * i));
  }
}
renderer.setClearColor(0, 0);
renderer.toneMapping = NeutralToneMapping;
var scene = new Scene();
scene.matrixWorldAutoUpdate = false;
var camera = new PerspectiveCamera(40, 1, 0.01, 30);
scene.add(camera);
scene.add(new HemisphereLight(16775410, 4871528, 1.05));
var wm = new DirectionalLight(16777215, 2.4);
wm.position.set(0.4, 0.6, 1);
camera.add(wm, wm.target);
var rim = new DirectionalLight(14214399, 2);
rim.position.set(-0.5, 0.6, -1);
camera.add(rim, rim.target);
var controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.12;
controls.zoomSpeed = 1.5;
controls.zoomToCursor = true;
controls.minDistance = 0.02;
controls.maxDistance = 8;
var xrayMaterial = new MeshStandardMaterial({
    color: 10334920,
    transparent: true,
    opacity: 0.07,
    depthWrite: false,
    side: DoubleSide,
    roughness: 1,
  }),
  // Brain mode: the structures around the selected one keep their colour, to be told apart.
  nearMaterial = new MeshStandardMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.2,
    depthWrite: false,
    roughness: 1,
  }),
  landmarkMarker = new Mesh(
    new SphereGeometry(1, 16, 12),
    new MeshBasicMaterial({
      color: 14964526,
      depthTest: false,
      transparent: true,
    }),
  );
landmarkMarker.renderOrder = 10;
landmarkMarker.visible = false;
scene.add(landmarkMarker);
var needsRender = true,
  cameraTween = null,
  requestRender = () => {
    needsRender = true;
  };
controls.addEventListener("change", requestRender);
function onResize() {
  let i = canvas.clientWidth,
    t = canvas.clientHeight;
  if (!(!i || !t)) {
    renderer.setSize(i, t, false);
    camera.aspect = i / t;
    viewOffset = -1;
    camera.updateProjectionMatrix();
    requestRender();
  }
}
new ResizeObserver(onResize).observe(canvas);
{
  let o = new ResizeObserver(() => {
    viewOffset = -1;
    requestRender();
  });
  for (let k of ["#sheet", "#quiz", "#exam", "#motion"]) o.observe($(k));
}
var viewOffset = -1;

// What other files change here (an import is read-only).
function setNeedsRender(v) {
  return (needsRender = v);
}
function setCameraTween(v) {
  return (cameraTween = v);
}
function setViewOffset(v) {
  return (viewOffset = v);
}

export {
  Lo,
  camera,
  cameraTween,
  canvas,
  controls,
  gS,
  isLite,
  isTouch,
  landmarkMarker,
  msaa,
  nearMaterial,
  needsRender,
  onResize,
  one,
  quality,
  renderer,
  requestRender,
  rsc,
  scene,
  setCameraTween,
  setNeedsRender,
  setResolutionScale,
  setViewOffset,
  viewOffset,
  xrayMaterial,
};
