import {
  $n as ShaderMaterial,
  Aa as PlaneGeometry,
  C as Vector3,
  Ca as Scene,
  De as BufferGeometry,
  Dt as Matrix3,
  Ee as Plane,
  Fa as MeshPhongMaterial,
  He as Texture,
  Mg as NeutralToneMapping,
  Mt as Color,
  Ne as PerspectiveCamera,
  Oa as SphereGeometry,
  Qa as GLTFLoader,
  Ra as WebGLRenderer,
  Se as Sphere,
  Va as HemisphereLight,
  Ve as DoubleSide,
  Vt as Box3,
  Xt as BufferAttribute,
  _i as MeshStandardMaterial,
  cm as computeBoundsTree,
  ec as DRACOLoader,
  fr as DirectionalLight,
  ge as Mesh,
  hS as acceleratedRaycast,
  ja as OrbitControls,
  mi as WebGLRenderTarget,
  pt as Vector2,
  uo as Raycaster,
  ur as OrthographicCamera,
  vn as MeshPhysicalMaterial,
  wa as DepthTexture,
  wn as MeshBasicMaterial,
  xn as Group,
  yn as FrontSide,
  ys as MathUtils,
  yt as Matrix4,
} from "./vendor/three.bundle.js";
import * as leitner from "./leitner.js";
import * as suivi from "./suivi.js";
import { grader } from "./reponses.js";
import * as moteur from "./moteur.js";
import { FAR_CELL, FAR_THIN, PLACE, assemble, jobs, p1Fix, p2Fix, p2Gen, p3Gen, packVertices, readModel, readPatches, renormal } from "./calculs.js";
import * as ouvriers from "./ouvriers.js";

// ---- Shared helpers and global state: structures, layers, names, selection, undo stack (undoStack), exam state.
var $ = (i) => document.querySelector(i),
  createEl = (i, t, e) => {
    let n = document.createElement(i);
    if (t) n.className = t;
    if (e != null) n.textContent = e;
    return n;
  },
  // Accents off, lower case, and the ligatures œ æ spelled out: « œil » finds « Oeil ».
  fold = (i) => i.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae"),
  shuffle = (i) => {
    for (let t = i.length - 1; t > 0; t--) {
      let e = Math.floor(Math.random() * (t + 1));
      [i[t], i[e]] = [i[e], i[t]];
    }
    return i;
  },
  SIDE_NAMES = ["", "gauche", "droite"],
  LAYER_COLORS = {
    skeletal: "#e9dfc7",
    joints: "#9fc5d6",
    insertions: "#d98b5f",
    muscular: "#c0443a",
    fascia: "#e2d6c6",
    arteries: "#d9413d",
    veins: "#3f6fd8",
    heart: "#a8323a",
    lymphoid: "#7fbf7a",
    nervous: "#e6c84f",
    visceral: "#b98ad0",
    female: "#d98aa0",
    regions: "#7f8c99",
    reference: "#5fa8d3",
  },
  FICHE_LABELS = {
    o: "Origine",
    i: "Terminaison",
    a: "Action",
    n: "Innervation",
    nerves: "Nerfs",
    arteries: "Art\xE8res",
    roots: "Racines",
    from: "Provient de",
    course: "Trajet",
    sensory: "Sensitif",
    motor: "Moteur",
    clinical: "Clinique",
    branches: "Branches",
    supplies: "Territoire",
    type: "Type",
    articulates: "S'articule avec",
    features: "Particularit\xE9s",
    muscles: "Muscles",
    drains: "Draine",
    to: "Se jette dans",
    into: "Se jette dans",
    tributaries: "Affluents",
    attach: "Attaches",
    layers: "Feuillets",
    compartments: "Loges",
    perforations: "Perforations",
    continuity: "Continuité",
    contents: "Contenu",
  },
  atlasIndex,
  facts,
  names,
  structures = [],
  layers = [],
  landmarks = [],
  searchEntries = [],
  structById = new Map(),
  structsByEnglishName = new Map(),
  landmarksByStruct = new Map(),
  selected = null,
  fadeOthers = false,
  dissecting = false,
  markedLandmark = null,
  undoStack = [],
  examState = {
    time: 0, // when the exam was handed in: names its mark in the log
    on: false,
    done: false,
    show: new Set(),
    pins: [],
    cur: 0,
    title: "",
  },
  THIN_LAYERS = new Set(["arteries", "veins", "nervous", "lymphoid"]);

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
  needsRender = true;
  cameraTween = {
    t0: imm ? -1e9 : null,
    dur: camRM.matches ? 250 : 900 + 400 * Math.min(1, d / 2),
    fromT: controls.target.clone(),
    toT,
    fromP: camera.position.clone(),
    toP,
  };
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
    cameraTween = null;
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
var viewOffset = -1;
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
  examState.area = null;
  if (e + x * 1e4 !== viewOffset) {
    viewOffset = e + x * 1e4;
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
    zFocus(e.clientX, e.clientY);
    wzP += e.deltaY * (e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1) * (e.ctrlKey ? 10 : 1);
    wzX = e.clientX;
    wzY = e.clientY;
    needsRender = true;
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
    needsRender = true;
  } else if (e.key === "+" || e.key === "=" || e.key === "-" || e.key === "_") {
    wzP += e.key === "-" || e.key === "_" ? 150 : -150;
    let r = canvas.getBoundingClientRect();
    wzX = r.left + r.width / 2;
    wzY = r.top + r.height / 2;
    zFocus(wzX, wzY);
    needsRender = true;
  } else if (c === "KeyR" || c === "Home") $("#tReset").click();
});
try {
  if (matchMedia("(pointer:fine)").matches && !localStorage.atlasHint2)
    setTimeout(() => {
      toast("Glissez pour tourner, molette pour zoomer, clic pour identifier.", 6000);
      localStorage.atlasHint2 = 1;
    }, 5000);
} catch {}
// ---- Contact shadows (screen-space ambient occlusion). Two neighbouring muscles are lit alike up to their common edge, so the relief
// reads flat; the grooves between structures and the hollows of a surface are darkened. Computed from the depth of what is drawn, not
// baked on the meshes: hiding a muscle (dissection) must not leave the one under it in the dark.
// 1. Depth of the opaque structures (ghosted layers, the fascia veil and the marker do not write depth).
// 2. Occlusion per pixel at half resolution: 14 samples on a spiral disc of world radius 1.4 cm (wider from far away, so the whole body
//    keeps its volume), each occluding by how far it rises above the tangent plane, fading to nothing at the radius. Normals from depth
//    differences. From near, the disc is held at a tenth of the image: the shadow must then fade at the edge of that disc (R), not at
//    1.4 cm. Otherwise far samples keep their full weight, and dark grainy veils with a hard edge surround whatever stands in front.
// 3. The image is multiplied by the occlusion, blurred 4 x 4 (the size of the sample rotation pattern) between pixels of like depth.
//    Shadows are warm, not grey. The canvas alpha is kept.
// In motion: 8 samples, and 4 filtered reads for the blur, placed so that they weigh the same 4 x 4.
// ---- Frame pipeline. Measured on an integrated GPU with the detailed models (3 to 4 million triangles, several per pixel): a pass
// over the geometry costs about 10 ms whatever its resolution or shader, 4x multisampling 8 ms more (mostly its resolve), and reading
// the depth of a multisampled target back (a blit) as much as a pass. Drawing depth, then the multisampled scene, left no time: the
// app used to drop to 60 % resolution without shadows as soon as the camera moved. The scene now goes (one) to an
// offscreen target, flagged isXRRenderTarget so that three.js tone-maps and encodes it exactly as on screen, and one full-screen quad
// copies it to the canvas times the occlusion (the canvas needs neither antialiasing nor depth). Two targets:
// - R, a still frame: multisampled as the canvas was, its depth resolved for step 2. Slow, and the same image as before.
// - M, a frame in motion (mot: the camera moved, or frames follow each other): no multisampling, so its depth texture is the one
//   the scene was drawn with and the geometry is drawn once. Full resolution, shadows on; edges are smoothed in the quad (FXAA).
//   The adaptive resolution (rsc, see Pm) shrinks this target only, the quad upscales.
// Touch devices had kept the older way until it was measured on a phone (Mali-G68, bones and muscles, the whole body turning: 41 images
// per second at 85 % resolution without shadows, against 46 at full resolution with them). ?deux-passes in the URL brings it back on a
// touch screen, to compare on another phone: depth in a pass of its own at half resolution (R), the scene straight to the antialiased
// canvas, the quad blended over it, and the shadows dropped in motion, before any resolution, if the phone cannot follow (noAo, see RSL).
// For the bench: FX.draw() draws one frame, FX.mot forces the motion (true) or still (false) variant, FX.aa = false leaves the
// motion frame unsmoothed, FX.st is [adaptive resolution level (index in RSL), last frame drawn as motion, shadows dropped, scale], FX.pin
// holds that level (a number), or gives it back to the adaptive resolution, from the start (null).
var FX = {
    ao: true,
    // The finest scale of the muscle fibres in a frame in motion. Without it the muscles are smoother while they turn, and a close-up turns
    // faster on a phone: a touch screen goes without in Fluide (Maxime's choice). In Détaillée the body must look the same turning as at rest
    // (his choice too). A still frame always has it.
    fine: !isTouch || !isLite,
    lisse: false, // touch: the edges of a frame in motion are multisampled, as in a still frame, instead of smoothed by the quad (FXAA)
    wet: true,
    fas: true,
    aa: true,
    colle: true, // touch: the body follows the finger without damping, and glides on at the speed of the finger (see Fingers)
    elan: 90, // colle: how long the glide lasts, in ms (at a given speed it goes elan times that speed; the damping of the mouse is worth 131)
    net: true, // touch: every image of a movement is a light one, from the first, none is a still image under a finger, and one still image ends it
    vol: true, // touch: the clock of a camera flight waits for a late frame, so that the view does not jump (see flightHold)
    appr: true, // touch: the adaptive resolution learns across short gestures and keeps what it learned for each scene (see rsScene)
    // In motion, no back faces of vessels, nerves, viscera and ligaments (see Back faces).
    envers: isTouch,
    // In motion, cheaper reads of the muscle fibres (fibRead).
    lect: isTouch && isLite,
    // In motion, the transparent veils (fascias, faded layers) in one pass instead of two (see Veils).
    voile: isTouch,
    // In motion, bones, muscles and vessels are coloured in half precision (see Half precision).
    demi: isTouch,
    // A pinch does not wait for raycast trees: the zoom focus tests the triangles itself, after the next frame (see "Zoom focus without trees").
    pince: isTouch,
    // The structures hidden behind others are left out of the whole body too, not only from near (see visibles.js).
    vusLoin: isTouch && !isLite,
    // Opening and hiding send less at once: fibre textures one by one (fibDraw), the copies for farMake in pieces and never under a finger,
    // and a hidden structure only re-sends the triangle list from where it changes (showView).
    etale: isTouch,
  },
  FXU = {
    l: {
      value: 0,
    },
    w: {
      value: 1,
    },
    b: {
      value: 1,
    },
    // 1 while the frame is one in motion: the shaders leave out what does not show then; 2 when the fine fibres go too (FX.fine).
    m: {
      value: 0,
    },
  },
  aoS = null,
  mot = false;
// Passe de profondeur du chemin tactile : écrit alpha .99 sur les os pour que l'AO d'écran y reste léger (comme BONE_MASK).
function boneDepth() {
  let m = new ShaderMaterial({
    clipping: true,
    side: DoubleSide,
    uniforms: {
      bm: {
        value: 1,
      },
    },
    vertexShader:
      "#include <common>\n#include <clipping_planes_pars_vertex>\nvoid main(){\n#include <begin_vertex>\n#include <project_vertex>\n#include <clipping_planes_vertex>\n}",
    fragmentShader:
      "#include <clipping_planes_pars_fragment>\nuniform float bm;void main(){\n#include <clipping_planes_fragment>\ngl_FragColor=vec4(0.,0.,0.,bm);}",
  });
  m.onBeforeRender = (r, s, c, g, o) => {
    let b = o.material === materials.bone ? 0.99 : 1;
    if (b !== m.uniforms.bm.value) {
      m.uniforms.bm.value = b;
      m.uniformsNeedUpdate = true;
    }
  };
  addMotionShader(m);
  withPlace(m);
  return m;
}
function aoInit() {
  let T = (s) =>
      Object.assign(
        new WebGLRenderTarget(1, 1, {
          depthTexture: new DepthTexture(1, 1),
          samples: s,
          internalFormat: "RGBA8",
          colorSpace: renderer.outputColorSpace,
        }),
        {
          isXRRenderTarget: true,
        },
      ),
    R = one
      ? T(msaa ? 4 : 0)
      : new WebGLRenderTarget(1, 1, {
          depthTexture: new DepthTexture(1, 1),
        }),
    M = one ? T(0) : null,
    A = new WebGLRenderTarget(1, 1, {
      depthBuffer: false,
    }),
    vs = "varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}",
    mk = (fs, u, x) =>
      new ShaderMaterial(
        Object.assign(
          {
            vertexShader: vs,
            fragmentShader: fs,
            uniforms: u,
            depthTest: false,
            depthWrite: false,
            toneMapped: false,
          },
          x,
        ),
      ),
    // Depth is read a quarter of a pixel off centre: when the depth texture is twice the size of this pass, the centre falls on the corner of four texels.
    mA = mk(
      `uniform sampler2D tD;uniform mat4 pI;uniform vec2 px;uniform float rad,prj,asp,mo;varying vec2 vUv;
vec3 P3(vec2 u){vec4 p=pI*vec4(u*2.-1.,textureLod(tD,u+px*.25,0.).x*2.-1.,1.);return p.xyz/p.w;}
void main(){
if(textureLod(tD,vUv+px*.25,0.).x>=1.){gl_FragColor=vec4(1.);return;}
vec3 P=P3(vUv),r=P3(vUv+vec2(px.x,0.))-P,l=P-P3(vUv-vec2(px.x,0.)),u=P3(vUv+vec2(0.,px.y))-P,d=P-P3(vUv-vec2(0.,px.y));
vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(d.z)?u:d));
float rs=min(rad*prj/-P.z,.1),R=rs*-P.z/prj,n=fract((mod(gl_FragCoord.x,4.)*5.+mod(gl_FragCoord.y,4.)*7.)/16.),o=0.;
int nS=mo>.5?8:14;float nF=float(nS);for(int i=0;i<nS;i++){float f=(float(i)+.5)/nF,a=6.2831853*n+float(i)*2.3999632;vec3 v=P3(vUv+vec2(cos(a)/asp,sin(a))*sqrt(f)*rs)-P;float l2=dot(v,v);
o+=max(0.,dot(N,v)*inversesqrt(l2+1e-9)-.12)*max(0.,1.-l2/(R*R));}
gl_FragColor=vec4(vec3(1.-clamp(o/nF*5.,0.,1.)*smoothstep(1.,3.,rs/px.y)),1.);}`,
      {
        mo: FXU.m,
        tD: {
          value: null,
        },
        pI: {
          value: new Matrix4(),
        },
        px: {
          value: new Vector2(),
        },
        rad: {
          value: 0.014,
        },
        prj: {
          value: 1,
        },
        asp: {
          value: 1,
        },
      },
    ),
    // In motion (mo), four reads each between four texels of the occlusion, instead of sixteen. They must fall right on the corners of those texels
    // (c0): only then is it the plain mean of 4 x 4, which wipes out the rotation pattern of the samples. Off the corners a fine grid was left, that
    // crawled over the pale tendons as soon as the body turned. The depth is read a quarter of a texel aside, off the corner.
    bl =
      "float s=0.,w=0.;int n=mo>.5?2:4;vec2 c0=mo>.5?floor(vUv/px+.5)*px:vUv,dq=mo>.5?px*.25:vec2(0.);for(int j=0;j<n;j++)for(int i=0;i<n;i++){vec2 u=c0+(mo>.5?vec2(float(i),float(j))*2.-1.:vec2(float(i),float(j))-1.5)*px;float k=max(.02,1.-abs((1.-textureLod(tD,u+dq,0.).x)/d0-1.)*25.);s+=textureLod(tA,u,0.).x*k;w+=k;}vec3 o=mix(vec3(.30,.17,.16),vec3(1.),s/w);",
    // FXAA 3.11 (T. Lottes), quality variant with a short search, on the encoded colour (cp: its texel). The sub-pixel term is kept low:
    // it is the one that softens texture detail, and the fibres must stay as sharp in motion as at rest.
    fx = `float lm(vec2 u){return dot(textureLod(tC,u,0.).rgb,vec3(.299,.587,.114));}
vec4 fxaa(){vec4 c=textureLod(tC,vUv,0.);
float m=dot(c.rgb,vec3(.299,.587,.114)),n=lm(vUv+vec2(0.,cp.y)),s=lm(vUv-vec2(0.,cp.y)),e=lm(vUv+vec2(cp.x,0.)),w=lm(vUv-vec2(cp.x,0.));
float hi=max(m,max(max(n,s),max(e,w))),rg=hi-min(m,min(min(n,s),min(e,w)));
if(rg<max(.04,hi*.15))return c;
float ne=lm(vUv+cp),nw=lm(vUv+vec2(-cp.x,cp.y)),se=lm(vUv+vec2(cp.x,-cp.y)),sw=lm(vUv-cp);
bool hz=abs(nw+sw-2.*w)+abs(n+s-2.*m)*2.+abs(ne+se-2.*e)>=abs(nw+ne-2.*n)+abs(w+e-2.*m)*2.+abs(sw+se-2.*s);
float l1=hz?s:w,l2=hz?n:e,g=.25*max(abs(l1-m),abs(l2-m)),st=hz?cp.y:cp.x,la;
if(abs(l1-m)>=abs(l2-m)){st=-st;la=.5*(l1+m);}else la=.5*(l2+m);
vec2 uv=vUv+(hz?vec2(0.,st*.5):vec2(st*.5,0.)),o=hz?vec2(cp.x,0.):vec2(0.,cp.y),a=uv-o,b=uv+o;
float ea=lm(a)-la,eb=lm(b)-la;bool da=abs(ea)>=g,db=abs(eb)>=g;
for(int i=0;i<5;i++){if(da&&db)break;float q=i<2?1.5:i<4?2.:4.;
if(!da){a-=o*q;ea=lm(a)-la;da=abs(ea)>=g;}
if(!db){b+=o*q;eb=lm(b)-la;db=abs(eb)>=g;}}
float d1=hz?vUv.x-a.x:vUv.y-a.y,d2=hz?b.x-vUv.x:b.y-vUv.y,f=((d1<d2?ea:eb)<0.)!=(m<la)?.5-min(d1,d2)/(d1+d2):0.;
float sp=smoothstep(0.,1.,clamp(abs((2.*(n+s+e+w)+ne+nw+se+sw)/12.-m)/rg,0.,1.));f=max(f,sp*sp*.35);
return textureLod(tC,vUv+(hz?vec2(0.,f*st):vec2(f*st,0.)),0.);}`,
    mC = mk(
      "uniform sampler2D tA,tD,tC;uniform vec2 px,cp;uniform float on,aa,mo;varying vec2 vUv;" +
        (one
          ? fx +
            "void main(){float d0=1.-textureLod(tD,vUv,0.).x;vec4 c=aa>.5?fxaa():textureLod(tC,vUv,0.);if(on<.5||d0<=0.){gl_FragColor=c;return;}" +
            bl +
            "float bm=step(.95,c.a)*step(c.a,.995);gl_FragColor=vec4(c.rgb*mix(o,vec3(1.),bm*.65),max(c.a,bm));}"
          : "void main(){float d0=1.-textureLod(tD,vUv,0.).x;if(d0<=0.)discard;" +
            bl +
            "float a=textureLod(tC,vUv,0.).a,bm=step(.95,a)*step(a,.995);gl_FragColor=vec4(mix(o,vec3(1.),bm*.65),1.);}"),
      {
        mo: FXU.m,
        tA: {
          value: A.texture,
        },
        tD: {
          value: null,
        },
        tC: {
          value: null,
        },
        px: {
          value: new Vector2(),
        },
        cp: {
          value: new Vector2(),
        },
        on: {
          value: 1,
        },
        aa: {
          value: 0,
        },
      },
      one
        ? {}
        : {
            blending: 5,
            blendSrc: 200,
            blendDst: 202,
            blendSrcAlpha: 200,
            blendDstAlpha: 201,
          },
    ),
    q = new Mesh(new PlaneGeometry(2, 2), mA);
  q.frustumCulled = false;
  return {
    R,
    M,
    A,
    mA,
    mC,
    q,
    cam: new OrthographicCamera(-1, 1, 1, -1, 0, 1),
    dm: boneDepth(),
    sz: new Vector2(),
  };
}
// The fibre textures are read with the anisotropy of the graphics chip (16 on most: up to 16 reads in one on a surface seen at an angle), but
// with 2 in a frame in motion: the fibres soften a little on the edge of the muscles. It is a setting of the texture, not a shader.
var fibAni = 0; // the setting in force, 0 until the textures are sent
function fibSharp(still) {
  let x = renderer.extensions.get("EXT_texture_filter_anisotropic"),
    most = renderer.capabilities.getMaxAnisotropy(),
    n = still ? most : Math.min(2, most);
  if (!x || n === fibAni) return;
  let gl = renderer.getContext(),
    sent = Object.values(fT).map((t) => t.image && renderer.properties.get(t).__webglTexture);
  if (!sent.every(Boolean)) return;
  for (let t of sent) {
    renderer.state.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameterf(gl.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, n);
  }
  fibAni = n;
}
// part: draws the scene in place of three.js, for a slice of the still image (see FX.coupe); false when more slices are to come.
function aoDraw(part) {
  if (!part) coupeJob = null;
  FXU.w.value = +FX.wet;
  FXU.b.value = +FX.fas;
  let ao = FX.ao && !noAo;
  if (!one && !ao) {
    renderer.render(scene, camera);
    return;
  }
  if (!aoS) aoS = aoInit();
  let { R, M, A, mA, mC, q, cam, dm, sz } = aoS,
    mo = one && (FX.mot == null ? mot : FX.mot),
    D = mo ? M : R,
    k = mo ? rsc : 1,
    lisse = mo && msaa && FX.lisse;
  if (mo && D.samples !== (lisse ? 4 : 0)) {
    D.samples = lisse ? 4 : 0;
    D.dispose();
  }
  FXU.m.value = mo ? (FX.fine ? 1 : 2) : 0;
  if (vus) vus.frame(mo);
  fibSharp(!mo);
  FXU.l.value = mo && FX.lect ? 0.5 : 0;
  if (mo) {
    motionSides(true);
    if (entre && entre.draw(k, ao, !motion.on)) return void motionSides(false); // see Images in between
  }
  renderer.getDrawingBufferSize(sz);
  let dw = Math.max(1, one ? Math.round(sz.x * k) : sz.x >> 1),
    dh = Math.max(1, one ? Math.round(sz.y * k) : sz.y >> 1),
    w = one ? Math.max(1, dw >> 1) : dw,
    h = one ? Math.max(1, dh >> 1) : dh,
    u = mA.uniforms,
    v = mC.uniforms;
  if (D.width !== dw || D.height !== dh) D.setSize(dw, dh);
  if (A.width !== w || A.height !== h) A.setSize(w, h);
  renderer.setRenderTarget(D);
  if (part) {
    if (!part(D)) return;
  } else if (one) {
    renderer.render(scene, camera);
    if (mo) motionSides(false);
  } else {
    let hid = [];
    for (let c of chunks) {
      if (c.mesh.visible && c.mesh.material.transparent) {
        c.mesh.visible = false;
        hid.push(c.mesh);
      }
    }
    if (landmarkMarker.visible) {
      landmarkMarker.visible = false;
      hid.push(landmarkMarker);
    }
    scene.overrideMaterial = dm;
    renderer.clear();
    renderer.render(scene, camera);
    scene.overrideMaterial = null;
    for (let m of hid) m.visible = true;
  }
  if (ao) {
    u.tD.value = D.depthTexture;
    u.pI.value.copy(camera.projectionMatrixInverse);
    u.px.value.set(1 / w, 1 / h);
    u.asp.value = w / h;
    u.prj.value = camera.projectionMatrix.elements[5] * 0.5;
    u.rad.value = 0.014 * Math.min(3, Math.max(1, camera.position.distanceTo(controls.target) / 0.5));
    q.material = mA;
    renderer.setRenderTarget(A);
    renderer.render(q, cam);
  }
  renderer.setRenderTarget(null);
  v.tD.value = D.depthTexture;
  v.tC.value = D.texture;
  v.px.value.set(1 / w, 1 / h);
  v.cp.value.set(1 / dw, 1 / dh);
  v.on.value = +ao;
  v.aa.value = +(mo && msaa && FX.aa && !lisse);
  q.material = mC;
  if (one) renderer.render(q, cam);
  else {
    renderer.render(scene, camera);
    let ac = renderer.autoClear;
    renderer.autoClear = false;
    renderer.render(q, cam);
    renderer.autoClear = ac;
  }
}
FX.draw = () => {
  if (coupeJob) needsRender = true; // it drops the still image being built
  aoDraw();
};
// ---- Back faces and Veils: what a frame in motion leaves out. motionSides(true) before the scene is drawn, motionSides(false) after it: a
// still frame, a tap or a compilation never sees these settings. Not with a clipping plane (the inside shows), nor in the motion mode and the
// exploded view (shaders of their own).
// Back faces (FX.envers): bones and muscles never draw theirs, the plain material does, for the sheets and the open vessels, half of its
// triangles for nothing. In motion they go, except those of the structures of data/envers.json (outils/envers.mjs), which would show a hole:
// in a chunk that has both kinds, the runs of triangles of one kind are the groups of the geometry, and material.onBeforeRender sets the side
// of each. A group is one more draw for the processor, so a run without back faces shorter than RUN_LEAST triangles keeps them, with its
// neighbours; the far view has its sheets first (farMake), two runs at most. three.js reads the side at every draw; without needsUpdate the
// program stays the same one. Not on highlightMaterial, which the taps use.
// Veils (FX.voile): three.js draws a transparent double-sided mesh twice, back faces then front faces, and looks for its program again
// each time. Once is enough on a picture that moves; that program is asked for as soon as a veil shows, and waited for (veilWarm).
var RUN_LEAST = 8000,
  openSheets = null, // ids, once read
  openSheet = (s) => +!!openSheets?.has(s.id),
  backFront = new Set(), // meshes drawn without back faces, during a frame in motion
  backMixed = [], // among them, those with groups
  veilReady = new Set(),
  sheetsRead =
    one &&
    isTouch &&
    new Promise((go) => addEventListener("load", () => setTimeout(go, 1500)))
      .then(() => fetch("data/envers.json"))
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .then(async (ids) => void (openSheets = new Set(ids.concat((await femaleFile)?.ouvertes || []))))
      .catch((e) => console.warn("Faces arrière", e)); // everything keeps its back faces
// The runs of a view of a chunk: groups (materialIndex 1: with back faces), or a boolean if it is all of one kind (true: no back faces).
function backRuns(c) {
  let w = c.views[c.far];
  if (w.runs !== undefined && w.runSig === w.sig && w.runIndex === w.index) return w.runs;
  let groups = [],
    at = 0,
    add = (list, start, count, materialIndex) => {
      let last = list[list.length - 1];
      if (last && last.materialIndex === materialIndex && last.start + last.count === start) last.count += count;
      else list.push({ start, count, materialIndex });
      return list;
    };
  for (let s of c.far ? c.farOrder : c.structs) {
    let [a, b] = c.far ? w.ranges.get(s) : [s.i0, s.i1];
    if (w.index !== w.attr) {
      if (!isShown(s)) continue;
      b = at + b - a;
      a = at;
    } else if (a > at) add(groups, at, a - at, 1); // triangles that no structure claims any more (p3Join): drawn, as in a still frame
    at = Math.max(at, b);
    if (b > a) add(groups, a, b - a, openSheet(s));
  }
  if (w.index === w.attr && w.all.length > at) add(groups, at, w.all.length - at, 1);
  if (groups.length > 2) {
    let kept = [];
    for (let g of groups) add(kept, g.start, g.count, g.count < RUN_LEAST * 3 ? 1 : g.materialIndex);
    groups = kept;
  }
  w.runSig = w.sig;
  w.runIndex = w.index;
  return (w.runs = groups.length > 1 ? groups : !groups[0]?.materialIndex);
}
function motionSides(on) {
  let plain = materials.plain;
  if (!on) {
    for (let m of backMixed) {
      m.material = plain;
      m.geometry.groups = [];
    }
    backMixed.length = 0;
    backFront.clear();
    plain.side = DoubleSide;
    for (let [m, usual] of halfDrawn) m.material = usual;
    halfDrawn.clear();
    if (halves) halves.plain.side = DoubleSide;
    for (let m of [materials.fascia, xrayMaterial]) {
      if (m.forceSinglePass) m.userData.once = m.version;
      m.forceSinglePass = false;
    }
    return;
  }
  if (renderer.clippingPlanes.length || motion.on || exploded) return;
  if (FX.envers && openSheets)
    for (let c of chunks) {
      if (c.empty || !c.mesh.visible || c.mesh.material !== plain) continue;
      let runs = backRuns(c);
      if (!runs) continue;
      backFront.add(c.mesh);
      if (runs === true) continue;
      c.mesh.geometry.groups = runs;
      c.mesh.material = [plain, plain];
      backMixed.push(c.mesh);
    }
  if (FX.voile)
    for (let m of [materials.fascia, xrayMaterial]) {
      if (!veilReady.has(m)) continue;
      m.forceSinglePass = true;
      if (m.version !== m.userData.once) m.needsUpdate = true; // drawn in two passes since: back to the program of both sides
    }
  if (FX.demi && halves)
    for (let c of chunks) {
      if (c.empty || !c.mesh.visible) continue;
      let usual = c.mesh.material,
        list = Array.isArray(usual),
        kind = halfKind(list ? usual[0] : usual);
      if (!kind || !halfReady.has(kind)) continue;
      c.mesh.material = list ? [halves[kind], halves[kind]] : halves[kind];
      halfDrawn.set(c.mesh, list ? plain : usual);
    }
}
// ---- Half precision (FX.demi): on the graphics chip of a phone, numbers of 16 bits are worked out twice as fast as those of 32, and the
// colour of the muscles is most of a frame. In motion, the opaque chunks are drawn with twins of their materials (halves), the same shaders
// with mediump by default; what needs more (positions, texture coordinates and their derivatives, the noise of the bones) says highp in the
// shader itself, which changes nothing for the still image. On a Mali-G68: 49 to 27 ms per image, bones and muscles; colours within 1/255.
// A computer ignores mediump: any change of these shaders has to be looked at on a phone.
// EPSILON: three.js divides 0.5 by it on the edge of a muscle, more than 16 bits can hold, and the pixel came out black.
var halves = null,
  halfReady = new Set(), // kinds whose program is there
  halfAsked = new Set(),
  halfDrawn = new Map(), // mesh: its usual material, during a frame in motion
  halfKind = (m) => (m === materials.muscle ? "muscle" : m === materials.bone ? "bone" : m === materials.plain ? "plain" : null);
function withHalf(m) {
  let prev = m.onBeforeCompile,
    key = m.customProgramCacheKey() + " half";
  m.onBeforeCompile = (t, r) => {
    prev.call(m, t, r);
    t.fragmentShader =
      "precision mediump float;\nprecision mediump sampler2D;\n" +
      t.fragmentShader
        .replace("varying vec3 vViewPosition;", "varying highp vec3 vViewPosition;")
        .replace("#include <common>", "#include <common>\n#undef EPSILON\n#define EPSILON 1e-4\n");
  };
  m.customProgramCacheKey = () => key;
}
function halfWarm() {
  if (!one || !isTouch || !FX.demi) return;
  for (let kind of ["bone", "muscle", "plain"]) {
    if (halfAsked.has(kind) || !chunks.some((c) => c.mesh.visible && c.mesh.material === materials[kind])) continue;
    halfAsked.add(kind);
    let random = Math.random; // see farGeometry
    Math.random = () => 0;
    try {
      if (!halves) {
        halves = chunkMaterials();
        for (let m of Object.values(halves)) {
          withPlace(m);
          withHalf(m);
        }
        halves.bone.side = halves.muscle.side = FrontSide; // as updateChunks sets the usual ones without a clipping plane
      }
      shaderWarm("half " + kind, [halves[kind]]).then(() => {
        halfReady.add(kind);
        requestRender();
      });
    } finally {
      Math.random = random;
    }
  }
}
function veilWarm() {
  if (!one || !isTouch) return;
  for (let m of [materials.fascia, xrayMaterial]) {
    if (m.userData.asked || !chunks.some((c) => c.mesh.visible && c.mesh.material === m)) continue;
    m.userData.asked = true;
    m.forceSinglePass = true;
    let random = Math.random; // see farGeometry
    Math.random = () => 0;
    try {
      shaderWarm("veil " + m.type, [m]).then(() => veilReady.add(m));
    } finally {
      Math.random = random;
      m.forceSinglePass = false;
    }
  }
}
// ---- Images in between (FX.entre, off by default; touch screens): during a movement the geometry is drawn over several frames, and each one shows
// the last whole image seen from where the camera is now. The whole of it is in entre.js, loaded when it is turned on: true, slices as
// needed; 2, 3 or 4, that many; false. FX.entreS: {n: slices in force, pictures: geometry images, shown: frames that show one, usual: frames drawn as without it}.
var entre = null,
  entreOn = false;
Object.defineProperty(FX, "entre", {
  get: () => entreOn,
  set: async (on) => {
    entreOn = on;
    if (on && one && isTouch && !entre) {
      let { create } = await import("./entre.js").catch(() => ({}));
      if (!create) return void console.warn("entre.js n'a pas pu être lu");
      if (!aoS) aoS = aoInit();
      if (entreOn && !entre)
        entre = create({ renderer, scene, camera, controls, chunks, live: landmarkMarker, passes: () => aoS, usual: aoShade, key: () => [explodeU.xpK.value, FXU.w.value, FXU.b.value, FXU.m.value, +FX.ao], again: requestRender, heavy: (m) => m === materials.muscle, posed: () => vus?.posed() });
    }
    if (entre && !entreOn) {
      entre.dispose();
      entre = null;
    }
    entre?.set(+entreOn);
  },
});
Object.defineProperty(FX, "entreS", { get: () => entre?.state });
// The passes that follow the scene in aoDraw, for a target D in motion: its shadows, then its colour times them, smoothed, into the target to.
function aoShade(D, to, ao) {
  let { A, mA, mC, q, cam } = aoS,
    w = Math.max(1, D.width >> 1),
    h = Math.max(1, D.height >> 1),
    u = mA.uniforms,
    v = mC.uniforms;
  if (A.width !== w || A.height !== h) A.setSize(w, h);
  if (ao) {
    u.tD.value = D.depthTexture;
    u.pI.value.copy(camera.projectionMatrixInverse);
    u.px.value.set(1 / w, 1 / h);
    u.asp.value = w / h;
    u.prj.value = camera.projectionMatrix.elements[5] * 0.5;
    u.rad.value = 0.014 * Math.min(3, Math.max(1, camera.position.distanceTo(controls.target) / 0.5));
    q.material = mA;
    renderer.setRenderTarget(A);
    renderer.render(q, cam);
  }
  v.tD.value = D.depthTexture;
  v.tC.value = D.texture;
  v.px.value.set(1 / w, 1 / h);
  v.cp.value.set(1 / D.width, 1 / D.height);
  v.on.value = +ao;
  v.aa.value = +(msaa && FX.aa);
  q.material = mC;
  renderer.setRenderTarget(to);
  renderer.render(q, cam);
}
Object.defineProperty(FX, "st", {
  get: () => [rsl, mot, noAo, rsc],
});
Object.defineProperty(FX, "pin", {
  get: () => rsPin,
  set: (l) => {
    rsPin = l;
    rsl = l ?? RS0;
    if (one && l !== null) setResolutionScale(RSL[l]); // at once: FX.draw() does not go through frame
    rsF = [];
    rsP = rsG = rsX = 0;
    rsW = 4;
    rsSeen.clear();
    rsKey = null;
  },
});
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
  if (!aoS) aoS = aoInit();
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
    needsRender = true;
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
  Zh = performance.now();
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
      needsRender = true;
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
    Zh = t0;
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
  tail = 0, // when the first of two fingers left, while the other one is ignored
  glide = null, // {t, pan, x, y, z: speeds per ms, cx, cy: centre of the zoom}
  TAIL = 120;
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
  if (g.pan ? v < 0.1 && Math.abs(g.z) * 16.7 < 2e-4 : v * turn < 1.5e-4) glide = null;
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
    glide = null;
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
        glide = null;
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
        glide = glideFrom(e.timeStamp, pan);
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
  if (motion.on) motionTick(i);
  if ((requestAnimationFrame(frame), cameraTween)) {
    if (cameraTween.t0 == null) cameraTween.t0 = i;
    else if (FX.vol && isTouch && cameraTween.t0 > 0) flightHold(cameraTween, rfD);
    let s = Math.min(1, (i - cameraTween.t0) / cameraTween.dur),
      r = s < 0.5 ? 4 * s * s * s : 1 - Math.pow(-2 * s + 2, 3) / 2;
    controls.target.lerpVectors(cameraTween.fromT, cameraTween.toT, r);
    camera.position.lerpVectors(cameraTween.fromP, cameraTween.toP, r);
    if (s === 1) {
      cameraTween = null;
      controls.enabled = true;
    }
    needsRender = true;
  }
  if (wzP) {
    let d = Math.abs(wzP) < 1 ? wzP : wzP * (1 - Math.pow(0.8, Math.min(rfD, 50) / 16.7));
    wzP -= d;
    controls._handleMouseWheel({
      clientX: wzX,
      clientY: wzY,
      deltaY: d,
    });
    needsRender = true;
  }
  let led = fingerLeads(); // before the glide ends
  if (fingerTime) {
    fingerLag = Math.min(20, Math.max(0, i - fingerTime));
    fingerTime = 0;
  }
  if (glide) glideStep(i);
  if (
    ((controls.dampingFactor = led ? 1 : 1 - Math.pow(0.88, Math.min(rfD, 50) / 16.7)),
    pointersDown || rsEnd(),
    controls.update() && (needsRender = true),
    led && fingerShows() && (needsRender = true),
    chunksDirty && (updateChunks(), (needsRender = true)),
    !needsRender)
  ) {
    if (net && (fingers.size || i - fingerUp < 250)) return; // the finger may move again, or come back
    if ((mot || noAo || (farPin === null && chunks.some((c) => c.far))) && i - Zh > (!one ? 1200 : isTouch ? 500 : 220)) {
      if (!one) setResolutionScale(1);
      noAo = false;
      mot = false;
      farViews(false);
      Eo = 0;
      // The end of a movement, under the threshold of OrbitControls, was not drawn: without this the next frame would be taken for one in motion.
      if (net) camera.updateMatrixWorld(), cmP.copy(camera.matrixWorld);
      if (coupeStart()) return; // the still image, in slices
      needsRender = true;
    }
    return;
  }
  needsRender = false;
  rfDrawn = true;
  let t = i - Zh,
    learn = FX.appr && isTouch && one && rsPin === null;
  Zh = i;
  if (learn) rsScene(), setResolutionScale(RSL[rsl]);
  if (t < 120 || follows) {
    Eo++;
    if (follows || !isTouch || !(FX.colle || learn)) rsStep(rfD); // a finger that moves slowly leaves refreshes without a frame: rfD is then not the time of one
    if (one || Eo > 2) {
      setResolutionScale(RSL[rsl]);
      noAo = !one && rsl > 0;
      if (!net) farViews(isTouch);
    }
  } else {
    Eo = 0;
    if (!learn) rsF.length = 0;
  }
  let e = camera.position.distanceTo(controls.target);
  camera.near = Math.max(0.001, e * 0.01);
  camera.far = e + 12;
  if (viewOffset < 0) updateViewOffset();
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  mot = net ? frameMoves(i) : one && (Eo > 2 || viewMoved());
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
  if (examState.pins.length) pinsPlace(cw, ch);
}

// ---- Loaders and materials: glTF/Draco, the muscle fibre shader (withFibreShader), plain, bone, highlight and x-ray materials.
var dracoLoader = new DRACOLoader().setDecoderPath("draco/");
dracoLoader.setDecoderConfig({
  type: "js",
});
ouvriers.warm();
dracoLoader.setWorkerLimit(Math.min(4, Math.max(2, (navigator.hardwareConcurrency || 2) >> 1))); // each takes tens of MB
var gltfLoader = new GLTFLoader().setDRACOLoader(dracoLoader),
  displayName = (i) => names[i][1] || names[i][0],
  structureLabel = (i) => displayName(i.n) + (i.side ? ` (${SIDE_NAMES[i.side]})` : ""),
  chunks = [],
  chunksDirty = false,
  fT = fibTex(),
  fG = (h) => {
    let c = new Color(h);
    return `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
  },
  withFibreShader = (i) => (
    (i.onBeforeCompile = (t) => {
      t.vertexShader = t.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec4 vFib;
varying float vApW;
varying vec3 vObj;`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
int fibW = int(vx.x) >> 28;
vFib = fibW < 0 ? vec4(1.0, 8.0 * unpackSnorm2x16(vx.z), 0.0) * (place.w / 131070.0) : vec4(float(int(vx.z << 16) >> 16) / 4096.0 + place.w / 268435456.0, 0.5 * unpackSnorm2x16(vx.z).y, 0.0, 0.0);
vFib.w = float(fibW) * 0.2; vApW = vxBytes(vx.y).w; vObj = transformed;`,
        );
      t.uniforms.mAlb = {
        value: fT.a,
      };
      t.uniforms.mNor = {
        value: fT.n,
      };
      t.uniforms.tAlb = {
        value: fT.ta,
      };
      t.uniforms.tNor = {
        value: fT.tn,
      };
      t.uniforms.fxW = FXU.w;
      t.uniforms.fxB = FXU.b;
      t.uniforms.fxM = FXU.m;
      t.uniforms.fxL = FXU.l;
      t.uniforms.mAlbM = t.uniforms.mAlb;
      t.uniforms.mNorM = t.uniforms.mNor;
      t.uniforms.fNorM = { value: fT.f };
      t.uniforms.fNor = {
        value: fT.f,
      };
      t.fragmentShader = t.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
uniform sampler2D mAlb, mNor, tAlb, tNor, fNor;
uniform float fxW, fxB, fxM, fxL;
uniform mediump sampler2D mAlbM, mNorM, fNorM; // the same, for the reads in motion (fxL)
float gCr;
// Wet flesh, per light (direction L, colour C): small glints on the crests of the bundles (cr), on the shaded normal N, so they break
// into streaks along the fibres. A broad sheen on the smooth normal of the mesh made the muscle a plastic shell.
vec3 fibWet(vec3 L, vec3 C, vec3 V, vec3 N, float cr) {
  float nh = clamp(dot(N, normalize(L + V)), 0.0, 1.0) * step(0.0, dot(N, L));
  return C * (pow(nh, 70.0) * 0.2 * cr * fxW);
}
varying highp vec4 vFib; // highp: see Half precision
varying float vApW;
varying highp vec3 vObj;
// Procedural fibre textures (canvas, built once; see fibTex): muscle 1024 px (about 340 fibres across 16 cm), tendon 512 px.
// Palette (linear): flesh base, silky pink-silver glaze of the myotendinous zone.
const vec3 FL_B = ${fG("#b4483f")}, GLZ_A = ${fG("#d9b4ad")}, GLZ_B = ${fG("#e3cbc4")};
// Tangent frame from screen derivatives (as three.js does without tangents), applied to a tangent-space normal m.
vec3 fibPert(vec3 N, highp vec3 q0, highp vec3 q1, highp vec2 uv, vec3 m) {
  highp vec2 s0 = dFdx(uv), s1 = dFdy(uv);
  highp vec3 q1p = cross(q1, N), q0p = cross(N, q0);
  highp vec3 T = q1p * s0.x + q0p * s1.x, B = q1p * s0.y + q0p * s1.y;
  highp float d = max(dot(T, T), dot(B, B)), sc = d == 0.0 ? 0.0 : inversesqrt(d);
  return normalize(mat3(T * sc, B * sc, N) * m);
}
// The five reads of one plane, with the derivatives of uv: fine normal (mn) and colour (ma), the same 4x coarser (mc, mb), fascicles (fa).
// far: the fine scale is left out.
// fxL (FX.lect), in motion: the mip level is worked out once, and read with textureLod in samplers of medium precision, both cheaper than
// textureGrad with its anisotropic filter on the graphics chip of a phone. The level is between the one of an isotropic filter (fxL = 1, too soft on
// a muscle seen at an angle) and that of the anisotropic one (0.25, grainy with a single read). The filter between two levels stays: without it a line
// would slide over the large muscles. The still image keeps its own reads.
void fibRead(highp vec2 uv, highp vec2 dx, highp vec2 dy, vec2 shift, vec2 S, bool far, out vec4 mn, out vec4 mc, out vec3 ma, out vec3 mb, out vec4 fa) {
  if (fxL > 0.0) {
    highp float gx = dot(dx, dx), gy = dot(dy, dy), lod = 10.0 + 0.5 * log2(max(max(gx, gy) * fxL, min(gx, gy)) + 1e-12);
    mc = textureLod(mNorM, uv * 0.25 + shift, lod - 2.0);
    mb = textureLod(mAlbM, uv * 0.25 + shift, lod - 2.0).rgb;
    fa = textureLod(fNorM, uv * S, lod - 1.0 + log2(S.x));
    mn = vec4(0.5, 0.5, 0.5, 1.0);
    ma = mb;
    if (!far) {
      mn = textureLod(mNorM, uv, lod);
      ma = textureLod(mAlbM, uv, lod).rgb;
    }
    return;
  }
  mc = textureGrad(mNor, uv * 0.25 + shift, dx * 0.25, dy * 0.25);
  mb = textureGrad(mAlb, uv * 0.25 + shift, dx * 0.25, dy * 0.25).rgb;
  fa = textureGrad(fNor, uv * S, dx * S, dy * S);
  mn = vec4(0.5, 0.5, 0.5, 1.0);
  ma = mb;
  if (!far) {
    mn = textureGrad(mNor, uv, dx, dy);
    ma = textureGrad(mAlb, uv, dx, dy).rgb;
  }
}
vec3 fibTs(vec2 xy, float k) { vec2 v = xy * 2.0 - 1.0; v *= k; return vec3(v, sqrt(max(0.0, 1.0 - dot(v, v)))); }`,
        )
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
  float fibM = clamp(abs(vFib.w) * 5.0, 0.0, 1.0);
  // Texture coordinates aligned with the fibres, no distortion on curved surfaces. u = across the fibres, v = along them (the textures
  // are all longitudinal filaments). Sheets: u is the width in the sheet plane. Round muscles (w < 0): the two across-fibre axes
  // (fq.x, fq.y) are the two planes of a biplanar projection, blended by the angle around the axis (the normal of a round section is
  // radial), so there is no seam and no stretching. The fan convergence is already in these coordinates (moteur.fibreSlices).
  bool fibR = vFib.w < 0.0;
  highp vec2 fq = fibR ? vFib.x * normalize(vFib.yz + 1e-9) : vFib.yz;
  highp float fqL = max(length(fq), 1e-6);
  float fwA = fibR ? pow(abs(fq.y) / fqL, 4.0) : 1.0, fwB = fibR ? pow(abs(fq.x) / fqL, 4.0) : 0.0;
  fwB = fwB / (fwA + fwB + 1e-6);
  // In motion the two planes are blended over a narrow band only: elsewhere one of them is enough (5 reads instead of 10).
  if (fxM > 0.5) fwB = smoothstep(0.35, 0.65, fwB);
  highp float fal = fibR ? dot(vObj, vec3(0.3, 0.9, 0.3)) : vFib.x;
  highp vec2 uvA = vec2(fq.x, fal) / 0.16, uvB = vec2(fq.y, fal) / 0.16 + vec2(0.37, 0.61);
  // 18 texture reads in all, and on a close-up they are most of the frame. Those whose weight is exactly zero are skipped: the second
  // plane on a sheet (fwB = 0), the junction noise away from the junction, the tendon textures on flesh; 5 are left on most pixels and
  // the image is the same. Inside a branch the mip level must come from derivatives taken outside it (textureGrad).
  highp vec2 dxA = dFdx(uvA), dyA = dFdy(uvA), dxB = dFdx(uvB), dyB = dFdy(uvB);
  // Flesh: fine scale (about 19 fibres/cm) plus the same texture 4x coarser, which carries the fibres at normal viewing distance.
  vec4 mnA, mcA, faA, mnB, mcB, faB;
  vec3 maA, mbA, maB, mbB;
  // Fascicles (fNor: 8 cm across, 16 cm along). Gluteus maximus and deltoid (|w| = 0.4) have the coarsest bundles of the body: 8 mm.
  vec2 fasS = vec2(abs(vFib.w) > 0.3 ? 1.1 : 2.0, 1.0);
  // In motion, no fine scale once a pixel covers more than 1.1 mm (7 texels): its mip level is nearly flat. None at all with FX.fine off.
  bool fibFar = fxM > 1.5 || (fxM > 0.5 && max(dot(dxA, dxA), dot(dyA, dyA)) > 4.9e-5);
  if (fxM < 0.5) {
    mnA = texture2D(mNor, uvA); mcA = texture2D(mNor, uvA * 0.25 + vec2(0.19, 0.43));
    maA = texture2D(mAlb, uvA).rgb; mbA = texture2D(mAlb, uvA * 0.25 + vec2(0.19, 0.43)).rgb;
    faA = texture2D(fNor, uvA * fasS);
  } else if (fwB < 1.0) fibRead(uvA, dxA, dyA, vec2(0.19, 0.43), fasS, fibFar, mnA, mcA, maA, mbA, faA);
  if (fibR && (fxM < 0.5 || fwB > 0.0)) fibRead(uvB, dxB, dyB, vec2(0.71, 0.13), fasS, fibFar, mnB, mcB, maB, mbB, faB);
  else { mnB = mnA; mcB = mcA; maB = maA; mbB = mbA; faB = faA; }
  if (fxM > 0.5 && fwB >= 1.0) { mnA = mnB; mcA = mcB; maA = maB; mbA = mbB; faA = faB; }
  vec3 texM = mix(mix(maA, maB, fwB), mix(mbA, mbB, fwB), 0.45);
  float fibHt = mix(mix(mnA.b, mnB.b, fwB), mix(mcA.b, mcB.b, fwB), 0.35);
  float fasH = mix(faA.b, faB.b, fwB), fasT = mix(faA.g, faB.g, fwB);
  // Myotendinous junction, same for every tendon and aponeurosis. vApW is a per-vertex weight (0 flesh .. 1 tendon): the muscle side
  // rises toward the tendon, the tendon side falls toward the muscle, both Laplacian-smoothed (applyTendonWeights, p1Apo), so the
  // two meet at the same value. A wide ramp, broken only by the fine fibre height (+-0.06, no low or mid frequency). Over 0.10..0.65 the
  // flesh turns into a translucent pink-silver glaze that still shows the red fibres; then 0.65..1 the ivory tendon.
  float baseT = smoothstep(0.34, 0.92, vApW);
  // Fibres do not all end at the same height: each bundle shifts the junction along its own length (two noises across the fibres,
  // constant along them, bundles of about 5 and 1 mm), most in the middle of the ramp. The flesh then runs into the tendon in long
  // fingers that follow the fibres, not along the line of the mesh.
  float stK = 0.52;
  if (baseT > 0.0 && baseT < 1.0) {
    stK = textureGrad(mNor, vec2(uvA.x * 0.07, 0.37), vec2(dxA.x * 0.07, 0.0), vec2(dyA.x * 0.07, 0.0)).b * 0.6 + textureGrad(mNor, vec2(uvA.x * 0.31, 0.71), vec2(dxA.x * 0.31, 0.0), vec2(dyA.x * 0.31, 0.0)).b * 0.4;
    if (fibR) stK = mix(stK, textureGrad(mNor, vec2(uvB.x * 0.07, 0.37), vec2(dxB.x * 0.07, 0.0), vec2(dyB.x * 0.07, 0.0)).b * 0.6 + textureGrad(mNor, vec2(uvB.x * 0.31, 0.71), vec2(dxB.x * 0.31, 0.0), vec2(dyB.x * 0.31, 0.0)).b * 0.4, fwB);
  }
  float mT = clamp(baseT + (fibHt - 0.5) * 0.12 + (stK - 0.52) * 3.6 * baseT * (1.0 - baseT), 0.0, 1.0);
  float aponMask = smoothstep(0.65, 1.0, mT);
  // Fibrous tissue: finer weave (2x).
  vec4 tnA = vec4(0.0), tnB = tnA;
  vec3 texT = vec3(0.0);
  if (aponMask > 0.0) {
    tnA = textureGrad(tNor, uvA * 2.0, dxA * 2.0, dyA * 2.0); texT = textureGrad(tAlb, uvA * 2.0, dxA * 2.0, dyA * 2.0).rgb; tnB = tnA;
    if (fibR) { tnB = textureGrad(tNor, uvB * 2.0, dxB * 2.0, dyB * 2.0); texT = mix(texT, textureGrad(tAlb, uvB * 2.0, dxB * 2.0, dyB * 2.0).rgb, fwB); }
  }
  float tenHt = mix(tnA.b, tnB.b, fwB);
  vec3 cF = diffuseColor.rgb;
  vec3 cM = texM * (cF / FL_B);
  float fibLm = clamp(dot(texM, vec3(0.2126, 0.7152, 0.0722)) / dot(FL_B, vec3(0.2126, 0.7152, 0.0722)), 0.6, 1.4);
  cM = mix(cM, mix(GLZ_A, GLZ_B, fibHt) * (0.8 + 0.2 * fibLm), 0.82 * smoothstep(0.10, 0.65, mT));
  // Each bundle has its own tone; the grooves between bundles are deep red (the light does not reach the bottom), not black. None on
  // the glaze and the tendon.
  float fasM = fxB * (1.0 - smoothstep(0.3, 0.7, mT));
  gCr = smoothstep(0.55, 0.95, fasH) * fasM;
  cM *= mix(vec3(1.0), (0.84 + 0.3 * fasT) * mix(vec3(0.5, 0.26, 0.22), vec3(1.0), smoothstep(0.0, 0.55, fasH)), fasM);
  diffuseColor.rgb = mix(cF, mix(cM, texT, aponMask), fibM);`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          `#include <roughnessmap_fragment>
  roughnessFactor = mix(roughnessFactor, mix(mix(0.74, 0.56, fibHt), mix(0.68, 0.55, tenHt), aponMask), fibM);`,
        )
        .replace(
          "#include <specularmap_fragment>",
          `#include <specularmap_fragment>
  specularStrength = mix(specularStrength, mix(0.45 + 0.4 * fibHt, 0.45, aponMask), fibM);`,
        )
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
  highp vec3 fdx = dFdx(-vViewPosition), fdy = dFdy(-vViewPosition);
  // No relief on grazing faces (muscle edges, silhouettes). Modest normal scale, 0.45 on flesh and 0.4 on tendon.
  float fbf = smoothstep(0.12, 0.45, abs(dot(normal, normalize(vViewPosition)))) * fibM;
  vec2 xyA = mix(mix(mnA.xy, mcA.xy, 0.35), tnA.xy, aponMask), xyB = mix(mix(mnB.xy, mcB.xy, 0.35), tnB.xy, aponMask);
  float fns = mix(0.45, 0.4, aponMask) * fbf;
  // The rounded bundles tilt the normal across the fibres: this is what the lights catch.
  float fasK = 0.9 * fbf * fasM;
  normal = normalize(mix(fibPert(normal, fdx, fdy, uvA, fibTs(xyA, fns) + vec3((faA.r * 2.0 - 1.0) * fasK, 0.0, 0.0)), fibPert(normal, fdx, fdy, uvB, fibTs(xyB, fns) + vec3((faB.r * 2.0 - 1.0) * fasK, 0.0, 0.0)), fwB));
  float fndv = abs(dot(normal, normalize(vViewPosition)));
  diffuseColor.rgb *= mix(vec3(0.74, 0.5, 0.45), vec3(1.0), mix(1.0, smoothstep(0.0, 0.5, fndv), fibM * (1.0 - 0.5 * aponMask)));`,
        )
        .replace(
          "#include <opaque_fragment>",
          `  // Pseudo-SSS: the shadow side of flesh keeps a deep red instead of going grey, with a warmer band at the terminator (wrap lighting).
  float sssA = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722)) + 1e-4;
  float sssL = dot(reflectedLight.directDiffuse, vec3(0.2126, 0.7152, 0.0722)) / sssA;
  float sssB = smoothstep(0.02, 0.14, sssL) * (1.0 - smoothstep(0.14, 0.45, sssL));
  outgoingLight += diffuseColor.rgb * vec3(0.55, 0.07, 0.04) * (0.4 * sssB + 0.12 * (1.0 - smoothstep(0.0, 0.2, sssL))) * fibM * (1.0 - 0.5 * aponMask);
  #if NUM_DIR_LIGHTS > 0
  {
    vec3 wV = normalize(vViewPosition), wS = fibWet(directionalLights[0].direction, directionalLights[0].color, wV, normal, gCr);
    #if NUM_DIR_LIGHTS > 1
    wS += fibWet(directionalLights[1].direction, directionalLights[1].color, wV, normal, gCr);
    #endif
    outgoingLight += wS * fibM * (1.0 - 0.6 * aponMask);
  }
  #endif
#include <opaque_fragment>`,
        );
    }),
    (i.customProgramCacheKey = () => "fib9"),
    i
  ),
  jh = (i) =>
    isLite
      ? new MeshPhongMaterial({
          vertexColors: true,
          side: DoubleSide,
          shininess: i.shine,
          specular: i.spec,
        })
      : new MeshStandardMaterial({
          vertexColors: true,
          side: DoubleSide,
          roughness: i.rough,
          metalness: 0,
        }),
  GZ = (i) => (
    (i.onBeforeCompile = (t) => {
      t.vertexShader = t.vertexShader
        .replace("#include <common>", "#include <common>\nvarying float vGloss;")
        .replace("#include <fog_vertex>", "#include <fog_vertex>\nvGloss = float(vx.y >> 24) / 127.0;");
      // vGloss: 1 for vessels, 2 for nerves. A tighter, brighter light, and edges that let some light through instead of going dark; the light is
      // tighter and brighter still on nerves, whose sheath is moist.
      t.fragmentShader = t.fragmentShader
        .replace("#include <common>", "#include <common>\nvarying float vGloss;\n#define GLOSS min(vGloss, 1.0)\n#define SHEEN clamp(vGloss - 1.0, 0.0, 1.0)")
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
  float facing = abs(dot(normal, normalize(vViewPosition)));
  diffuseColor.rgb *= mix(mix(0.6, 0.86, GLOSS), 1.0, smoothstep(0.0, 0.65, facing));`,
        )
        .replace("#include <roughnessmap_fragment>", "#include <roughnessmap_fragment>\n  roughnessFactor = mix(mix(roughnessFactor, 0.3, GLOSS), 0.27, SHEEN);")
        .replace("#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n  material.specularColor = mix(material.specularColor, vec3(0.16), SHEEN);")
        .replace(
          "#include <lights_phong_fragment>",
          `#include <lights_phong_fragment>
  material.specularShininess = mix(material.specularShininess, 70.0, GLOSS);
  material.specularColor = mix(mix(material.specularColor, vec3(0.16), GLOSS), vec3(0.34), SHEEN);`,
        );
    }),
    (i.customProgramCacheKey = () => "gz4"),
    // The side of each draw, see Back faces. Double if the program has to be made: it is made for both sides.
    (i.onBeforeRender = (r, s, c, g, o, group) => {
      i.side = backFront.has(o) && !(group && group.materialIndex) && r.properties.get(i).__version === i.version ? FrontSide : DoubleSide;
    }),
    i
  ),
  // The three materials of the opaque chunks; made a second time for the frames in motion (see Half precision).
  chunkMaterials = () => ({
    plain: GZ(
      jh({
        shine: 28,
        spec: 1842204,
        rough: 0.55,
      }),
    ),
    bone: boneMat(),
    muscle: Object.assign(
      withFibreShader(
        jh({
          shine: 55,
          spec: 3815994,
          rough: 0.4,
        }),
      ),
      {
        polygonOffset: true,
        polygonOffsetFactor: 1,
        polygonOffsetUnits: 1,
      },
    ),
  }),
  materials = chunkMaterials(),
  highlightMaterial = jh({
    shine: 40,
    spec: 3355443,
    rough: 0.45,
  });
highlightMaterial.color.setRGB(1, 0.86, 0.66);
highlightMaterial.emissive = new Color(14964526);
highlightMaterial.emissiveIntensity = 0.5;
highlightMaterial.polygonOffset = true;
highlightMaterial.polygonOffsetFactor = -1;
highlightMaterial.polygonOffsetUnits = -1;
// Shaders that the motion mode turns (inert until #define MOTION, see "Motion mode").
for (let m of [materials.bone, materials.muscle, materials.plain, highlightMaterial]) addMotionShader(m);
// ...and that the exploded view pushes apart (inert until #define EXPLODE, see "Exploded view").
for (let m of [materials.bone, materials.muscle, materials.plain, highlightMaterial]) addExplodeShader(m);
// ...and all read the compact vertices.
for (let m of [materials.bone, materials.muscle, materials.plain, highlightMaterial, xrayMaterial, nearMaterial]) withPlace(m);

// ---- Compact vertices in the shaders: a chunk gives the card place and vx (packVertices in calculs.js) and no attribute position, normal nor
// color. Every material that draws a chunk goes through withPlace, last; the vertices are in metres from begin_vertex on.
function withPlace(m) {
  let prev = m.onBeforeCompile,
    key = m.customProgramCacheKey() + " place",
    vec = (v) => `vec3(${v.map((x) => x.toPrecision(9)).join(", ")})`;
  m.onBeforeCompile = (t, r) => {
    if (prev) prev.call(m, t, r);
    t.vertexShader = t.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
attribute vec4 place;
attribute uvec4 vx;
vec4 vxBytes(uint v) { return vec4(uvec4(v, v >> 8, v >> 16, v >> 24) & 255u) / 255.0; }
vec4 vxSigned(uint v) { return vec4(ivec4(uvec4(v << 24, v << 16, v << 8, v)) >> 24) / 127.0; }
vec3 vxNormal() {
  vec2 e = vec2(ivec2(int(vx.x) << 18, int(vx.x) << 4) >> 18) / 8191.0;
  vec3 n = vec3(e, 1.0 - abs(e.x) - abs(e.y));
  float t = max(-n.z, 0.0);
  return normalize(vec3(n.x + (n.x < 0.0 ? t : -t), n.y + (n.y < 0.0 ? t : -t), n.z));
}`,
      )
      .replace("#include <beginnormal_vertex>", "vec3 objectNormal = vxNormal();")
      .replace("#include <begin_vertex>", `vec3 transformed = place.xyz * ${vec(PLACE.size.map((x) => x / 65535))} + ${vec(PLACE.min)};`)
      .replace("#include <color_vertex>", "#ifdef USE_COLOR\nvColor = vxBytes(vx.y).rgb;\n#endif");
  };
  m.customProgramCacheKey = () => key;
}

// ---- Visibility and chunks: what is drawn (isShown, isGhosted, isPickable), index rebuild per chunk, highlight, body zones.
// Veils (st.veil, atlasIndex.snc.veils: dura and arachnoid of the head, cisterns) would hide all they wrap: drawn only while selected, alone
// or with their group, never asked in a quiz.
var highlightGroup = new Group();
scene.add(highlightGroup);
var isShown = (i) =>
    examState.on ? examState.show.has(i) : !i.hidden && (!i.veil || isSelectedPart(i)) && (!brainKeep || brainKeep.has(i)) && (!motionKeep || motionKeep.has(i)) && (!masteryKeep || masteryKeep.has(i)) && (!caseKeep || caseKeep.has(i)),
  // The selection is one structure (selected) or one group (selectedGroup, see "Groups"); fading keeps it and its layers.
  isSelectedPart = (i) => i === selected || (!!selectedGroup && selectedGroup.members.has(i)),
  isSelectedLayer = (k) => (selected ? selected.sys === k : !!selectedGroup && selectedGroup.sys.has(k)),
  fadeActive = () => !examState.on && fadeOthers && (!!selected || !!selectedGroup),
  isGhosted = (i) => !examState.on && !isSelectedPart(i) && (fadeActive() || layers[i.sys].xray),
  isPickable = (i) => isShown(i) && !(fadeActive() && !brainKeep && !isSelectedPart(i) && !isSelectedLayer(i.sys) && i.sys !== 0);
function markChunkDirty(i) {
  if (i.chunk) {
    i.chunk.dirty = true;
    chunksDirty = true;
    requestRender();
  }
}
function markAllChunksDirty() {
  for (let i of chunks) i.dirty = true;
  chunksDirty = true;
  requestRender();
}
var veilsShown = () => (selected ? [selected] : selectedGroup ? [...selectedGroup.members] : []).filter((s) => s.veil);
// group: a selectedGroup to highlight instead of a structure (its shown members); without it a group selection ends.
function setHighlight(i, group = null) {
  let veils = veilsShown();
  selected = i;
  selectedGroup = group;
  for (let s of new Set([...veils, ...veilsShown()])) markChunkDirty(s);
  highlightGroup.clear();
  if (i && i.meshes.length) highlightGroup.add(glowOf(i));
  if (group) for (let s of group.members) if (s.meshes.length && isShown(s)) highlightGroup.add(glowOf(s));
  glowSync();
  chunksDirty = true;
  requestRender();
}
// A structure highlighted: meshes[0] is for the rays only (Float32 places); its twin, made at the first highlight, draws the same triangles with
// the vertices of the chunk. glowSync gives the twins shown the attributes the chunk has now (movement, exploded view).
function glowOf(st) {
  let m = st.meshes[0];
  if (!m.glow) {
    let g = new BufferGeometry();
    g.setIndex(m.geometry.index);
    g.boundingSphere = m.geometry.boundingSphere;
    m.glow = new Mesh(g, highlightMaterial);
    m.glow.matrixAutoUpdate = false;
    m.glow.renderOrder = 2;
    m.glow.raycast = () => {};
    m.glow.userData.chunk = st.chunk; // the one of its index: a structure joined to another mesh leaves for a new chunk
  }
  return m.glow;
}
function glowSync() {
  for (let m of highlightGroup.children) {
    let c = m.userData.chunk;
    m.geometry.attributes = { ...c.geo.attributes };
    m.frustumCulled = c.mesh.frustumCulled;
  }
}
function rebuildChunkIndex(i) {
  let t = 0,
    e = 0;
  for (let s of i.structs) {
    if (isShown(s)) t += s.i1 - s.i0;
    else e += s.i + 1;
  }
  if (e === i.sig || ((i.sig = e), (i.empty = t === 0), i.empty)) return;
  showView(i);
}
// ---- Far view. Seen whole on a phone, the body has several triangles per pixel: they cost most of the frame and are not seen. While the
// view moves, a chunk far enough is drawn with the triangles of farIndex (calculs.js, a sixth to a half of them), the still image with all.
// A chunk has two views: 0 all its triangles, 1 those from afar. Each keeps the triangles of its shown structures: all (attr), or a
// selection (draw), made when it is first drawn after a change (sig).
// The view from afar has a geometry of its own (geo), with a copy of its few vertices alone (verts: their numbers in the chunk), made again
// when the attribute it comes from changes (farCopy): corrections, tendons, exploded view, movements. Its triangles are asked of a worker once the layers shown
// are loaded (farMake), and only where they serve: on a touch screen.
// Far enough: a cube of farIndex is under FAR_PIXELS pixels (of the screen, not of the page) at the centre of the chunk. FX.far, for the bench: true, false, or null (by itself).
// In Détaillée the cubes are of 2 mm and serve from where they are under 4 pixels (0.9 m on a phone, the body well over the screen): those of 6 mm left
// dents in the sheets of the abdomen and moved the edges of the tendons, and all of it jumped back into place when the body stopped. From 2.5 pixels only (1.4 m), the
// body filling the screen was the slowest view: all triangles, 41 ms per image on a Mali-G68 against 25. 1 mm for the bones and muscles of the head: 2 mm
// opened the seam between the two halves of the lips.
// In Détaillée the bones, joints and muscles have a third view, FAR_AGAIN times coarser (3 mm), by the same rule: from 1.4 m on, the whole body. On a
// Mali-G68, 27 to 22 ms per image. c.far: 0 all the triangles, 1 or 2 the view in force (c.views).
var FAR_AGAIN = 1.5,
  FAR_PIXELS = isLite ? 5 : 4,
  FAR_FINE = 0.002,
  FAR_FACE = 0.001,
  FAR_JOBS = 4,
  farPin = null,
  chunkView = (geo, all, verts) => {
    let attr = new BufferAttribute(all, 1);
    return { geo, all, verts, attr, draw: null, drawAttr: null, sig: 0, index: attr, count: 1 / 0 };
  },
  farSize = (c) => (isLite ? FAR_THIN[layers[c.sys].key] || FAR_CELL : /^(skeletal|muscular|joints)$/.test(layers[c.sys].key) && c.geo.boundingSphere?.center.y > 1.42 ? FAR_FACE : FAR_FINE),
  farAsked = [],
  farBusy = false;
// A geometry draws its identifier with Math.random, at a moment that depends on the workers: smoke.mjs, which replays Math.random from a seed,
// would no longer get the same quiz questions. This identifier is not used.
function farGeometry() {
  let random = Math.random;
  Math.random = () => 0;
  try {
    return new BufferGeometry();
  } finally {
    Math.random = random;
  }
}
async function farMake() {
  if (farBusy || (!isTouch && farPin === null)) return;
  farBusy = true;
  await Promise.race([sheetsRead, new Promise((r) => setTimeout(r, 5000))]); // a network that hangs must not cost the far views
  let running = new Set();
  while (farAsked.length || running.size) {
    if (!farAsked.length) {
      await Promise.race(running); // a second view that comes asks for the third
      continue;
    }
    // Not while a layer is awaited: its files come first, and the copies cost the page a few milliseconds.
    // FX.etale: nor under a finger.
    while (layers.some((l) => l.on && l.state === "loading") || (FX.etale && pointersDown)) await new Promise((r) => setTimeout(r, 50));
    // A few at a time: each one carries a copy of its chunk, and all of them together would take as much memory as the layers.
    while (running.size >= FAR_JOBS) await Promise.race(running);
    let c = farAsked.shift(),
      level = c.views[1] ? 2 : 1,
      structs = c.structs.slice().sort((a, b) => openSheet(b) - openSheet(a)), // two draws at most, see Back faces
      msg = { ranges: structs.map((s) => [s.v0, s.v1, s.i0, s.i1]), size: farSize(c) * (level > 1 ? FAR_AGAIN : 1), least: FAR_THIN[layers[c.sys].key] ? 0.0015 : 0.001 };
    // Up to 15 MB to copy for a chunk of the head: one array per task with FX.etale.
    for (let [k, a] of [["pos", c.pos], ["vx", c.vx], ["index", c.all]]) {
      msg[k] = a.slice();
      if (FX.etale) await yieldMain();
    }
    let job = ouvriers
      .run("far", msg, { rank: () => 1, transfer: [msg.pos.buffer, msg.vx.buffer, msg.index.buffer] })
      .then(({ out }) => {
        c.farOrder = structs;
        let view = chunkView(farGeometry(), out.index, out.verts);
        view.ranges = new Map(structs.map((s, k) => [s, out.ranges[k]]));
        view.sig = -2; // to be made
        c.views[level] = view;
        farCopy(c, level);
        if (level > 1) return;
        if (vus) vus.feed();
        if (!isLite && !FAR_THIN[layers[c.sys].key]) farAsked.push(c); // its third view, after the second of all the others
      })
      .catch((e) => console.warn("Vue de loin", e)) // the chunk keeps all its triangles
      .then(() => running.delete(job));
    running.add(job);
    await yieldMain();
  }
  farBusy = false;
}
// The graphics chip has the copy: the page does not keep its own.
function farSent() {
  this.array = null;
}
// A graphics context lost (a phone does it to a page in the background) and given back: three.js sends every attribute again, but these have
// nothing left to send. They are copied again, all of them (frame), and the setting of the fibre textures too.
canvas.addEventListener("webglcontextrestored", () => {
  for (let c of chunks) for (let w of c.views.slice(1)) if (w) for (let a of Object.values(w.geo.attributes)) a.from = null;
  fibAni = 0;
  coupeJob = null; // its first slices are lost
  requestRender(); // nothing else asks for an image
});
// Not given back within a few seconds while the page is in view: say so, and offer to reload where the student was.
var viewLost = 0;
function viewLostCheck() {
  if (!viewLost) return;
  if (document.hidden) return void (viewLost = setTimeout(viewLostCheck, 2000));
  atlasFatal(
    "L'affichage 3D s'est arrêté. Rechargez pour le retrouver, avec les mêmes couches et la même vue.",
    () => {
      if (!examState.on) resumeKeep();
      location.reload();
    },
    true,
  );
}
canvas.addEventListener("webglcontextlost", () => {
  clearTimeout(viewLost);
  viewLost = setTimeout(viewLostCheck, 4000);
});
canvas.addEventListener("webglcontextrestored", () => {
  clearTimeout(viewLost);
  viewLost = 0;
  $("#fatal").hidden = true;
});
function farCopy(c, level) {
  let { geo, verts } = c.views[level],
    from = c.geo.attributes,
    n = verts.length;
  geo.boundingSphere = c.geo.boundingSphere;
  for (let k in geo.attributes) if (!from[k]) geo.deleteAttribute(k);
  for (let k in from) {
    let a = from[k],
      b = geo.attributes[k],
      size = a.itemSize;
    if (b && b.from === a && b.fromVersion === a.version) continue;
    let array = new a.array.constructor(n * size);
    for (let i = 0, o = 0; i < n; i++) for (let j = 0, v = verts[i] * size; j < size; j++) array[o++] = a.array[v++];
    if (!b || b.itemSize !== size || b.kind !== array.constructor || b.normalized !== a.normalized) {
      geo.setAttribute(k, (b = new BufferAttribute(array, size, a.normalized)));
      b.kind = array.constructor;
      b.onUpload(farSent);
    } else b.array = array;
    b.from = a;
    b.fromVersion = a.version;
    b.needsUpdate = true;
  }
}
function showView(c) {
  let w = c.views[c.far];
  if (w.sig !== c.sig) {
    w.sig = c.sig;
    w.index = w.attr;
    w.count = 1 / 0;
    if (!c.structs.every(isShown)) {
      if (!w.draw) {
        w.draw = new w.all.constructor(w.all.length);
        w.drawAttr = new BufferAttribute(w.draw, 1);
      }
      let n = 0,
        from = -1; // the first element of draw that changes: what comes before is on the card already
      for (let s of c.far ? c.farOrder : c.structs) {
        if (!isShown(s)) continue;
        let part = c.far ? w.all.subarray(...w.ranges.get(s)) : w.all.subarray(s.i0, s.i1);
        for (let k = 0; from < 0 && k < part.length; k++) if (w.draw[n + k] !== part[k]) from = n + k;
        if (from >= 0) w.draw.set(part, n);
        n += part.length;
      }
      // FX.etale: only the changed end of the list is sent (all of it the first time, and after a lost context).
      if (!FX.etale) w.drawAttr.clearUpdateRanges();
      else if (from >= 0) w.drawAttr.addUpdateRange(from, n - from);
      if (from >= 0 || !FX.etale) w.drawAttr.needsUpdate = true;
      w.index = w.drawAttr;
      w.count = n;
    }
  }
  w.geo.setIndex(w.index);
  w.geo.setDrawRange(0, w.count);
  c.mesh.geometry = w.geo;
}
Object.defineProperty(FX, "far", {
  get: () => farPin,
  set: (v) => {
    farPin = v;
    farMake();
    farViews(false);
    requestRender();
  },
});
function farViews(moving) {
  let reach = (canvas.clientHeight * Lo) / (2 * Math.tan(MathUtils.degToRad(camera.fov) / 2) * FAR_PIXELS);
  for (let c of chunks) {
    let b = c.geo.boundingSphere,
      away = camera.position.distanceTo(b.center) / (reach * farSize(c)),
      far = !c.views[1] || !(farPin ?? (moving && away > 1)) ? 0 : c.views[2] && away > FAR_AGAIN ? 2 : 1;
    if (far === c.far) continue;
    c.far = far;
    if (!c.empty) showView(c);
  }
}
function updateChunks() {
  chunksDirty = false;
  if (vus) vus.renew();
  let i = fadeActive(),
    s = renderer.clippingPlanes.length ? DoubleSide : FrontSide;
  for (let m of [materials.bone, materials.muscle]) {
    if (m.side !== s) {
      m.side = s;
      m.needsUpdate = true;
    }
  }
  for (let t of chunks) {
    if (t.dirty) {
      rebuildChunkIndex(t);
      t.dirty = false;
    }
    let e = !examState.on && (i || layers[t.sys].xray);
    t.mesh.visible = !t.empty && (t.open || layers[t.sys].state !== "loading") && !(i && !brainKeep && !isSelectedLayer(t.sys) && t.sys !== 0);
    t.mesh.material = e ? (i && brainKeep ? nearMaterial : xrayMaterial) : masteryKeep ? masteryMat() : t.mat;
    t.mesh.renderOrder = e ? 1 : t.mat.p2ro || 0;
  }
  veilWarm();
  halfWarm();
  if (cut) cutDraw();
}
// ---- Only what can be seen (visibles.js). atlas.fx.vus = true: in motion, from near, on a touch screen, the structures hidden behind others are not
// drawn (on in Détaillée; off in Fluide, and then the file is not even read). atlas.fx.vusEtat: ms of the worker for a view, ms until its answer, frames limited
// and whole, triangles of the last frame and what they would have been.
var vus = null,
  vusOn = false;
Object.defineProperty(FX, "vus", {
  get: () => vusOn,
  set: (v) => {
    vusOn = !!v && isTouch && one;
    if (vusOn && !vus)
      Promise.all([import("./visibles.js"), moteur.start()])
        .then(([{ visibles }, module]) => {
          vus ||= visibles({
            module,
            chunks,
            camera,
            target: controls.target,
            renderer,
            shown: isShown,
            kept: isSelectedPart,
            thin: (c) => THIN_LAYERS.has(layers[c.sys].key),
            afar: () => FX.vusLoin,
            busy: () => layers.some((l) => l.state === "loading"),
            idle: () => motion.on || examState.on || explodeU.xpK.value > 0 || renderer.clippingPlanes.length > 0,
          });
          vus.on = vusOn;
        })
        .catch((e) => console.warn("Structures visibles", e)); // everything is drawn
    if (vus) vus.on = vusOn;
    requestRender();
  },
});
Object.defineProperty(FX, "vusEtat", { get: () => vus && { ...vus.state } });
if (!isLite && isTouch && one) addEventListener("load", () => setTimeout(() => (FX.vus = true), 1500)); // after the first image
function bodyZone(i) {
  return i.y > 1.42
    ? 0
    : Math.abs(i.x) > 0.165 && i.y > 0.62 && i.y < 1.45
      ? i.x > 0
        ? 1
        : 2
      : i.y < 0.86
        ? i.x > 0
          ? 3
          : 4
        : i.y > 1.12
          ? 5
          : 6;
}
var wS = new Color("#b4483f"),
  RS = new Color("#e3ddd4"),
  dm = new Map(),
  FBR = /^(Linea alba|.*(tendon|aponeuros|retinaculum|iliotibial|thoracolumbar|inguinal ligament|transverse metac|transverse metat))/i,
  FBX = /sheath|bursa|groove|synovial/i,
  FIV = {
    r: Math.round(RS.r * 255),
    g: Math.round(RS.g * 255),
    b: Math.round(RS.b * 255),
    amp: 0.2,
    fb: 1,
  };
// ---- Matériau des os. Ivoire chaud non uniforme, grain fin et pores, petit brillant (vernis faible), lu par sommet dans
// l'attribut bo (outils/reliefs/cuire.py) : x = creux (occlusion et teinte plus jaune), y = rugosité des insertions, z = cartilage.
// Le grain est un bruit 3D sur la position monde (pas d'UV), effacé quand un pixel couvre plus d'un millimètre et demi.
// Une lumière rasante propre aux os (venue d'en haut à gauche de la vue) fait lire les reliefs ; les muscles n'en reçoivent pas.
// À la souris, l'image passe par une cible hors écran : les os y marquent leur alpha (0,99) et l'ombre de contact (aoDraw) n'y
// garde qu'un tiers de sa force, car elle tache de brun les petits reliefs ; l'occlusion des os vient alors de l'attribut bo.
// Les deux sont rangés dans les sommets compacts (packVertices) : décodés dans BONE_V.
// Os longs : ba (boneAxis) porte l'axe et la part de diaphyse. Le grain s'y étire en stries le long du corps de l'os ; les
// extrémités, spongieuses, sont plus poreuses et plus jaunes. La lumière est plafonnée à un ton d'ivoire : pas d'arête brûlée en blanc.
var BONE_V = [
    "#include <common>",
    `#include <common>
varying vec3 vBo;
varying vec4 vBa;
varying vec3 vWp;`,
    "#include <begin_vertex>",
    `#include <begin_vertex>
uint bow = uint(place.w);
vBo = vec3(float(bow & 255u) / 255.0, float(bow >> 8) / 255.0, vxBytes(vx.y).w); vBa = vxSigned(vx.z); vWp = transformed;`,
  ],
  BONE_F = `varying vec3 vBo;
varying vec4 vBa;
varying highp vec3 vWp;
highp float bHash(highp vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
highp vec4 bNoise(highp vec3 x){highp vec3 i=floor(x),f=fract(x),u=f*f*(3.-2.*f),du=6.*f*(1.-f);
  highp float a=bHash(i),b=bHash(i+vec3(1,0,0)),c=bHash(i+vec3(0,1,0)),d=bHash(i+vec3(1,1,0)),e=bHash(i+vec3(0,0,1)),f1=bHash(i+vec3(1,0,1)),g=bHash(i+vec3(0,1,1)),h=bHash(i+vec3(1,1,1));
  highp float k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+g,k6=a-b-e+f1,k7=-a+b+c-d+e-f1-g+h;
  return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,
    du*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}`,
  BONE_N = `
  float bCav=vBo.x*.8,bRug=vBo.y,bCart=vBo.z;
  float bFade=(1.-bCart)*(1.-smoothstep(5e-4,1.5e-3,length(fwidth(vWp))));
  highp vec3 bD=vBa.xyz,bQ=vWp-bD*dot(vWp,bD)*.88;
  float bLong=dot(bD,bD),bSh=vBa.w*bLong,bEp=bLong-bSh;
  // From afar bFade is zero: the fine grain and the pores have no weight, and are not computed.
  vec4 bG=vec4(0.);
  if(bFade>0.){
    bG=bNoise(bQ*650.);
    #ifndef BONE_LITE
    bG+=.5*bNoise(bQ*1700.+7.);
    #endif
  }
  vec4 bM=bNoise(vWp*48.+3.);
  vec3 bGr=(bG.yzw-bD*dot(bG.yzw,bD)*.88)*(mix(.05,.24,bRug)+.06*bSh)*bFade+bM.yzw*.06*(1.-bCart);
  vec3 bGv=(viewMatrix*vec4(bGr,0.)).xyz;
  normal=normalize(normal-(bGv-dot(bGv,normal)*normal));
  float bL=bNoise(vWp*13.).x*.6+bM.x*.4;
  vec3 bTint=mix(vec3(1.),vec3(.95,.87,.72),smoothstep(.4,.8,bL)*.7)*(1.+.05*(bL-.5));
  bTint*=mix(vec3(1.),vec3(.95,.9,.8),.6*bEp)*(1.-.07*bSh*bFade*smoothstep(.6,1.2,bG.x));
  bTint=mix(bTint,bTint*vec3(.9,.82,.66),bCav*.7);
  float bPo=0.;
  highp vec3 bPc=vWp*700.,bPi=floor(bPc);
  if(bFade>0.&&bHash(bPi+11.)>=.975-.05*bEp){
    vec3 bPj=vec3(bHash(bPi+3.),bHash(bPi+5.),bHash(bPi+9.))-.5;
    float bPr=.08+.14*bHash(bPi+13.);
    bPo=smoothstep(bPr,bPr*.4,length(fract(bPc)-.5-bPj*.5))*bFade;
  }
  bTint*=1.-.3*bPo;
  diffuseColor.rgb=mix(mix(diffuseColor.rgb,vec3(.7,.77,.79),.55)*(1.-.2*bCav),diffuseColor.rgb*bTint,1.-bCart);
  #ifdef STANDARD
  roughnessFactor=clamp(roughnessFactor+.12*bRug-.12*bCart+.08*bPo,.05,1.);
  #endif
  diffuseColor.rgb*=mix(.6,1.,smoothstep(0.,.65,abs(dot(normal,normalize(vViewPosition)))));`,
  BONE_AO = `
  { float bAo=1.-.5*bCav; reflectedLight.indirectDiffuse*=bAo; reflectedLight.indirectSpecular*=bAo; reflectedLight.directDiffuse*=1.-.12*bCav; }`,
  BONE_RAKE = `
  { vec3 bLd=normalize(vec3(-.55,.75,.35)); outgoingLight+=diffuseColor.rgb*max(dot(normal,bLd),0.)*.32*(1.-.5*bCav);
    vec3 bB=max(diffuseColor.rgb,vec3(.02)),bX=outgoingLight/bB;
    outgoingLight=mix(outgoingLight,bB*(min(bX,1.)+.3*(1.-exp(-max(bX-1.,0.)/.3))),1.-.5*bCart); }
#include <opaque_fragment>
  #ifdef BONE_MASK
  gl_FragColor.a=.99;
  #endif`;
function boneMat() {
  let m = isLite
    ? new MeshPhongMaterial({
        vertexColors: true,
        side: DoubleSide,
        shininess: 30,
        specular: 2500640,
      })
    : new MeshPhysicalMaterial({
        vertexColors: true,
        side: DoubleSide,
        roughness: 0.5,
        metalness: 0,
        clearcoat: 0.12,
        clearcoatRoughness: 0.4,
      });
  m.onBeforeCompile = (t) => {
    if (isLite) t.fragmentShader = "#define BONE_LITE\n" + t.fragmentShader;
    if (one) t.fragmentShader = "#define BONE_MASK\n" + t.fragmentShader;
    t.vertexShader = t.vertexShader.replace(BONE_V[0], BONE_V[1]).replace(BONE_V[2], BONE_V[3]);
    t.fragmentShader = t.fragmentShader
      .replace("#include <common>", "#include <common>\n" + BONE_F)
      .replace("#include <normal_fragment_maps>", "#include <normal_fragment_maps>" + BONE_N)
      .replace("#include <clearcoat_normal_fragment_begin>", "#include <clearcoat_normal_fragment_begin>\n  clearcoatNormal=normal;")
      .replace("#include <aomap_fragment>", "#include <aomap_fragment>" + BONE_AO)
      .replace("#include <opaque_fragment>", BONE_RAKE);
  };
  m.customProgramCacheKey = () => "bone5";
  return m;
}
function CS(i, t) {
  let e = dm.get(i);
  if (!e) {
    let n = i.color.clone(),
      s = 0,
      fb = 0;
    if (t) {
      if (/tendon/i.test(i.name)) {
        n.copy(RS);
        s = 0.2;
        fb = 1;
      } else if (!/ligament|bursa|cartilage|capsule/i.test(i.name)) {
        n.copy(wS).multiplyScalar(0.94 + ([...i.name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 13) / 100);
        s = 0.2;
      }
    }
    e = {
      r: Math.round(n.r * 255),
      g: Math.round(n.g * 255),
      b: Math.round(n.b * 255),
      amp: s,
      fb,
    };
    dm.set(i, e);
  }
  return e;
}

// ---- Attachment surfaces, which guide the muscle fibres (PS in calculs.js).
// Attachment surfaces of a muscle (data/attach.json: centre and radius of its origin and insertion; which is which is not reliable there,
// only the places are). Its own (o, e), then for a head or part those of the whole muscle (po, pe: the heads of pectoralis major share
// one insertion). A side missing on the left is mirrored from the right.
var fAt = {};
function fibAt(id) {
  let m = id.match(/^(.*)\.([lr])$/),
    r = {};
  if (!m) return r;
  let par = m[1].match(/(?:head|part|belly) of (.+?)\)?$/),
    get = (nm, pre) => {
      for (let [sd, sg] of [
        [m[2], 1],
        [m[2] === "l" ? "r" : "l", -1],
      ]) {
        let v = fAt[nm + "." + sd];
        if (v)
          for (let [k, j] of [
            ["o", 0],
            ["e", 4],
          ]) {
            if (!(r[pre + k] || v[j] == null))
              r[pre + k] = {
                p: [v[j] * sg, v[j + 1], v[j + 2]],
                r: v[j + 3],
              };
          }
      }
    };
  get(m[1], "");
  if (par) get(par[1][0].toUpperCase() + par[1].slice(1), "p");
  return r;
}
// ---- Phase 1 anatomical fixes: the fixes themselves are in calculs.js (p1Fix, p3Gen); here, their data, their order and their results.
// Add the mesh g {pos, idx} to a loaded structure (or put it in place of its own mesh if g.rep): the structure is rebuilt in a chunk of its own (its vertices + g) and leaves the
// shared chunk's draw list; the fixes already applied keep their marks (they follow the new chunk).
function p3Join(st, g) {
  let c = st.chunk,
    n = g.rep ? 0 : st.v1 - st.v0,
    ni = g.rep ? 0 : st.i1 - st.i0,
    pos = new Float32Array(n * 3 + g.pos.length),
    idx = new Uint32Array(ni + g.idx.length),
    sy = layers[st.sys];
  pos.set(c.pos.subarray(st.v0 * 3, st.v0 * 3 + n * 3));
  pos.set(g.pos, n * 3);
  for (let t = 0; t < ni; t++) idx[t] = c.all[st.i0 + t] - st.v0;
  for (let t = 0; t < g.idx.length; t++) idx[ni + t] = g.idx[t] + n;
  let G = new BufferGeometry();
  G.setAttribute("position", new BufferAttribute(pos, 3));
  G.setIndex(new BufferAttribute(idx, 1));
  G.computeVertexNormals();
  G.computeBoundingBox();
  let me = new Mesh(G, {
    color: new Color().setRGB(...tintOf(st).map((x) => x / 255)),
    name: "p3",
  });
  me.updateMatrixWorld();
  c.structs.splice(c.structs.indexOf(st), 1);
  // Its old triangles stay in the shared index: flattened, or a chunk drawn whole (showView) would show the old course beside the new one, and
  // no click would answer on it.
  for (let w of c.views) {
    if (!w) continue;
    let [a, b] = w === c.views[0] ? [st.i0, st.i1] : w.ranges.get(st) || [0, 0];
    w.all.fill(w.all[a], a, b);
    w.attr.needsUpdate = true;
  }
  if (c.farOrder) c.farOrder = c.farOrder.filter((s) => s !== st);
  c.sig = -1;
  c.dirty = true;
  sy.meshes.splice(sy.meshes.indexOf(st.meshes[0]), 1);
  st.box = G.boundingBox.clone();
  buildChunk([
    {
      st,
      parts: [me],
    },
  ]);
  for (let k in st) {
    if (/^p[12]c/.test(k) && st[k] === c) st[k] = st.chunk;
  }
  if (selected === st) setHighlight(st);
  chunksDirty = true;
}
// 4. Courses rebuilt from the relations of the course (dissection file, checked against the synthesis): outils/rapports-liste.js
// states each relation (between which muscles, under which retinaculum, along which artery), outils/rapports.js measures it on the
// geometry, outils/trajets.js moves the centre line of each nerve and vessel until the relations hold and writes data/trajets.json:
// per structure, nodes of its centre line and their displacement, flat [x,y,z,dx,dy,dz,...] in tenths of a millimetre, left side
// (x mirrored on the right). Each vertex takes the displacement of its two nearest nodes (inverse square distance). Applied once the
// fixes above are done for the structure, since the nodes were measured on their result. ?brut in the URL loads without it.
// data/hors-os.json (outils/hors-os.py), same format, comes second: its nodes are measured on the result of the first. It takes nerves and
// vessels out of the bones and puts the cut ends of the nerves back on their trunk. ?avant-os in the URL loads without it.
// data/nerfs.json (outils/nerfs), same format, comes last: the nerves follow the strict rules of outils/nerfs/regles, measured on the result
// of the first two; its keys end in .l or .r, one per side, because the body is not symmetrical. ?avant-nerfs in the URL loads without it.
// data/vaisseaux-<quality>.json (outils/vaisseaux) does the same for arteries and veins, last: one displacement per vertex (Int16 x 3, 1/50 mm,
// base64), in the order of the model, since their tubes are made anew. ?avant-vaisseaux in the URL loads without it.
// data/muscles.json (outils/muscles) moves the muscles, by a smooth field over their surface: { id: { h, n } }, see muscleMove in calculs.js; a
// key with no side holds for both. The fixes of the nerves and vessels were set on the muscles as they were: they go on reading them so
// (st.still), whatever comes first; only the fascias read the moved ones. ?avant-muscles in the URL loads without it.
// data/tubes.json (outils/tubes) is the very last: the peripheral nerves made anew, as smooth tubes along the courses above, joined to each
// other: { id: [tube, ...] }, a tube being flat [x,y,z,radius,...] in millimetres. ?avant-tubes in the URL loads without it.
var P4 = null,
  P5 = {},
  P6 = {},
  P7 = {},
  P8 = {},
  P9 = {},
  buildTubes;
// One structure at once, for outils/trajets.js.
function p4Move(st, N, sg) {
  moteur.followNodes(st.chunk.pos, st.v0, st.v1, N, sg);
  p1Done(st);
}
function p4All() {
  // Always in this order, whatever the layer that came first: phase 1, these courses, then the fascias, which lean on both.
  if (!P4 || p1Busy || p1Q.length || layers.some((s) => s.state === "loading")) return;
  let batch = [],
    size = 0,
    flush = () => {
      let L = batch;
      batch = [];
      size = 0;
      if (!L.length) return;
      fixAdd({
        writes: L.map((x) => x.st),
        make: () => ({
          kind: "follow",
          msg: { list: L.map(({ st, moves, sg, add }) => ({ pos: st.chunk.pos.slice(st.v0 * 3, st.v1 * 3), moves, sg, add })) },
        }),
        done: (out) => L.forEach(({ st }, k) => (st.chunk.pos.set(out[k], st.v0 * 3), vesselLight(st), p1Done(st))),
      });
    };
  for (let sd of ["l", "r"])
    for (let id of new Set([P4, P5, P6, P7].flatMap(Object.keys).map((k) => k.replace(/\.[lr]$/, "")))) {
      let st = structById.get(id + "." + sd) || structById.get(id);
      if (!st || !st.chunk || layers[st.sys].ready || st.p4 === st.chunk) continue;
      if (p1Fix.some((F, fi) => (F.ids || [F.id]).includes(id) && st["p1c" + fi] !== st.chunk) || p3Gen.some((G) => G.id === id && !st.p3))
        continue;
      let sg = st.id.endsWith(".r") || (st.id === id && structById.has(id + ".l")) ? -1 : 1; // some right copies have no suffix
      batch.push({ st, moves: [P4, P5, P6].map((P) => P[id + "." + sd] || P[id]).filter(Boolean), sg, add: P7[st.id] });
      if ((size += st.v1 - st.v0) > 20000) flush();
      st.p4 = st.chunk;
    }
  flush();
  p8All();
  if (!p1Q.length)
    for (let sd of ["l", "r"]) {
      let S = (k) => structById.get(k + "." + sd) || structById.get(k);
      applyPhase2FasciaFixes(sd, S, (k) => p1Part(S(k)));
    }
  if (!p1Q.length) tubesAll();
  fixStart();
}
// The nerves of data/tubes.json take the place of their mesh.
function tubesAll() {
  for (let id in P9) {
    let st = structById.get(id);
    if (!st || !st.chunk || st.tube || layers[st.sys].ready) continue;
    st.tube = true;
    let formes = P9[id].map((t) =>
        t.axe
          ? // A flat nerve: the radius r becomes half-width r * k and half-thickness r / k, the width lying along w, curved by creux.
            {
              fuseau: Array.from({ length: t.axe.length / 4 }, (_, i) => {
                let [x, y, z, r] = t.axe.slice(i * 4, i * 4 + 4),
                  [k, ...w] = t.plat.slice(i * 4, i * 4 + 4);
                return [x, y, z, r * k, r / k, ...w, t.creux?.[i] || 0];
              }),
              rond: 1,
            }
          : { tube: Array.from({ length: t.length / 4 }, (_, k) => t.slice(k * 4, k * 4 + 4)), rond: 1 },
      ),
      { pos, idx } = buildTubes({ formes }, 0, isLite);
    p3Join(st, { pos, idx, rep: 1 });
    st.p4 = st.chunk;
    p1Log.push({ id, tubes: formes.length });
  }
}
// The muscles of data/muscles.json, a few at a time.
function p8All() {
  let list = [];
  for (let sd of ["l", "r"])
    for (let id of new Set(Object.keys(P8).map((k) => k.replace(/\.[lr]$/, "")))) {
      let st = structById.get(id + "." + sd) || structById.get(id),
        field = P8[id + "." + sd] || P8[id];
      if (!st || !st.chunk || !field || layers[st.sys].ready || st.p8 === st.chunk) continue;
      st.p8 = st.chunk;
      st.still = null;
      list.push({ st, field, sg: st.id.endsWith(".r") || (st.id === id && structById.has(id + ".l")) ? -1 : 1 });
    }
  for (let i = 0; i < list.length; i += 8) {
    let L = list.slice(i, i + 8);
    fixAdd({
      writes: L.map((x) => x.st),
      make: () => ({ kind: "muscles", msg: { list: L.map(({ st, field, sg }) => ({ ...partCopy(st), field, sg })) } }),
      done: (out) =>
        L.forEach(({ st }, k) => {
          st.still = partCopy(st);
          st.chunk.pos.set(out[k], st.v0 * 3);
          p1Done(st);
        }),
    });
  }
}
// Read only when a layer has to be corrected here.
var coursesP;
function coursesLoad() {
  if (/[?&]brut(&|$)/.test(location.search)) P4 = {};
  if (P4) return;
  let sans = (w) => new RegExp("[?&]avant-(" + w + ")(&|$)").test(location.search);
  return (coursesP ||= Promise.all(
    [
      "trajets",
      ...(sans("os") ? [] : ["hors-os"]),
      ...(sans("os|nerfs") ? [] : ["nerfs"]),
      ...(sans("os|vaisseaux") ? [] : ["vaisseaux-" + (isLite ? "fluide" : "detaille")]),
      ...(sans("os|muscles") ? [] : ["muscles"]),
      ...(sans("os|nerfs|tubes") ? [] : ["tubes"]),
    ].map((f) => fetch("data/" + f + ".json").then((r) => (r.ok ? r.json().then((j) => [f.replace(/-(fluide|detaille)$/, ""), j]) : Promise.reject(new Error(f + " " + r.status))))),
  )
    .then(async (L) => {
      buildTubes = (await import("./ajouts.js")).buildMesh;
      let J = Object.fromEntries(L),
        nodes = (j = {}) => {
          for (let k in j) j[k] = Float32Array.from(j[k], (v) => v / 1e4);
          return j;
        };
      P5 = nodes(J["hors-os"]);
      P6 = nodes(J.nerfs);
      P7 = J.vaisseaux || {};
      for (let k in P7) P7[k] = new Int16Array(Uint8Array.from(atob(P7[k]), (c) => c.charCodeAt(0)).buffer);
      P8 = J.muscles || {};
      for (let k in P8) P8[k] = { h: P8[k].h / 1e3, n: Float32Array.from(P8[k].n, (v, i) => v / [1e4, 100, 1e5][Math.floor((i % 9) / 3)]) };
      P9 = J.tubes || {};
      P4 = nodes(J.trajets);
    })
    .catch((e) => {
      // Without them the nerves would stay out of place with no sign of it: the layer fails, and asks again at the next tap.
      coursesP = null;
      throw e;
    }));
}
// 2. Abdominal wall: aponeurotic weight 0..1 per vertex (the muscle shader sharpens it with the fibre noise into pearly ivory), fleshy parts left as they are. Landmarks from the real geometry: the
// linea semilunaris is the lateral border of rectus abdominis (per height), the anterior superior iliac spine is the bony landmark.
// Transversus and internal oblique turn aponeurotic at the linea semilunaris. External oblique: its fleshy fibres end on a line from the
// top of the linea semilunaris (9th costal cartilage) to the ASIS, and none run in front of / below the ASIS (inguinal ligament,
// aponeurosis of the groin). Front wall only (in front of rectus' back face less 3 cm): the posterior aponeurosis of transversus is left.
var P1_APO = ["External abdominal oblique muscle", "Internal abdominal oblique muscle", "Transversus abdominis muscle"];
function p1Apo(T, ra, asis, eo, apw) {
  let P = ra.pos,
    b = new Map();
  for (let i = ra.v0; i < ra.v1; i++) {
    let k = Math.round(P[i * 3 + 1] * 100),
      m = b.get(k);
    if (!m) b.set(k, (m = [0, 1 / 0]));
    m[0] = Math.max(m[0], Math.abs(P[i * 3]));
    m[1] = Math.min(m[1], P[i * 3 + 2]);
  }
  let ks = [...b.keys()].sort((x, y) => x - y),
    at = (y) => {
      let k = Math.min(ks[ks.length - 1], Math.max(ks[0], y * 100)),
        i = Math.floor(k),
        f = k - i,
        u = b.get(i) || b.get(i + 1) || b.get(i - 1),
        v = b.get(i + 1) || u;
      return u ? [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f] : [0, -1 / 0];
    },
    yt = ks[ks.length - 1] / 100,
    xt = at(yt)[0],
    ax = Math.abs(asis[0]),
    ss = (a, c, x) => {
      let t = Math.min(1, Math.max(0, (x - a) / (c - a)));
      return t * t * (3 - 2 * t);
    };
  for (let i = T.v0; i < T.v1; i++) {
    let x = Math.abs(T.pos[i * 3]),
      y = T.pos[i * 3 + 1],
      z = T.pos[i * 3 + 2],
      [xs, zb] = at(y),
      a;
    if (eo) {
      let xj = xt + (ax - xt) * Math.min(1, Math.max(0, (yt - y) / (yt - asis[1])));
      a = Math.max(1 - ss(xj - 0.018, xj + 0.022, x), ss(asis[1] + 0.01, asis[1] - 0.005, y) * ss(asis[2] - 0.03, asis[2] - 0.012, z));
    } else a = 1 - ss(xs - 0.018, xs + 0.022, x);
    a *= ss(zb - 0.035, zb - 0.025, z);
    if (a > apw[i]) apw[i] = a;
  }
}
// Phase 1 pass, run each time a file is decoded (DS): a fix is queued once its targets and all its refs are loaded, in whichever quality
// (models/ or lite/) they came from, and again if they are reloaded (new chunk). Moves are made on the merged world-space positions; a
// group is copied into one array, moved, and copied back. The queue runs one fix per idle callback, so loading never freezes for the
// whole set, and drops the shared ray structures when it is done.
function p1Part(st) {
  let c = st && st.chunk;
  return (
    c && {
      pos: c.pos,
      idx: c.all,
      v0: st.v0,
      v1: st.v1,
      i0: st.i0,
      i1: st.i1,
    }
  );
}
// A vessel moved in the page gets the normals of its new shape (renormal, calculs.js; assemble does it for data/calculs).
var isVessel = (st) => /^(arteries|veins)$/.test(layers[st.sys].key);
function vesselLight(st) {
  let c = st.chunk;
  if (!isVessel(st) || !c.full) return;
  renormal(c.pos, c.full.normal, c.all, st.v0, st.v1, st.i0, st.i1);
  chunkWrite(c, st.v0, st.v1, { normal: c.full.normal });
}
function p1Done(st) {
  let c = st.chunk,
    m = st.meshes[0],
    P = c.pos,
    v = new Vector3();
  st.box.makeEmpty();
  for (let i = st.v0; i < st.v1; i++) st.box.expandByPoint(v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]));
  st.box.getBoundingSphere(m.geometry.boundingSphere); // the same one as its highlight
  chunkWrite(c, st.v0, st.v1, { pos: P });
  c.geo.boundingBox.union(st.box);
  c.geo.boundingSphere = c.geo.boundingBox.getBoundingSphere(new Sphere());
  m.geometry.boundsTree = null;
  st.rev++;
}
// A structure as the jobs of calculs.js read it: to move (partCopy), or only to lean on (partShared: sent once to each worker as long as it
// does not move, st.rev).
var partCopy = (st) => ({ pos: st.chunk.pos.slice(st.v0 * 3, st.v1 * 3), idx: st.chunk.all.slice(st.i0, st.i1), base: st.v0 }),
  partKey = (st) => st.id + "#" + st.rev,
  partShared = (st) => ({ key: partKey(st), kind: "part", data: () => partCopy(st) });
// refs of a job: name -> structure, or both sides for a name ending in *. still: the muscles as they were before data/muscles.json.
function partRefs(names, S, still) {
  let refs = {},
    shared = [],
    use = (st) => {
      if (still && st.still) return (shared.push({ key: st.id + "#still", kind: "part", data: () => st.still }), st.id + "#still");
      return (shared.push(partShared(st)), partKey(st));
    };
  for (let k of names) {
    let L = k.endsWith("*") ? ["l", "r"].map((s) => structById.get(k.slice(0, -1) + "." + s)) : S(k);
    if (Array.isArray(L)) refs[k] = L.filter((st) => st && st.chunk).map(use);
    else if (L && L.chunk) refs[k] = use(L);
  }
  return { refs, shared };
}
// Fix n of a list (1: p1Fix, 2: p2Fix) on its loaded targets.
function fixRun(list, n, S, valid) {
  let F = (list === 1 ? p1Fix : p2Fix)[n],
    ids = F.ids || [F.id],
    names = [...F.refs, ...(F.anchors || [])],
    Ts;
  fixAdd({
    reads: names.flatMap((k) => (k.endsWith("*") ? ["l", "r"].map((s) => structById.get(k.slice(0, -1) + "." + s)) : S(k))),
    writes: ids.map(S),
    make() {
      if (!valid()) return null;
      let on = ids.filter((k) => S(k) && S(k).chunk),
        R = partRefs(F.refs, S, list === 1),
        A = partRefs(F.anchors || [], S, list === 1);
      Ts = on.map(S);
      return {
        kind: "fix",
        msg: { list, n, ids: on, targets: Ts.map(partCopy), refs: R.refs, anchors: A.refs },
        shared: [...R.shared, ...A.shared],
      };
    },
    done({ res, pos, cut }) {
      Ts.forEach((st, k) => {
        st.chunk.pos.set(pos[k], st.v0 * 3);
        p1Done(st);
      });
      if (cut) p2Open(Ts[0], cut);
      return { id: Ts.map((st) => st.id).join(" + "), ...res };
    },
  });
}

// ---- Queue of the fixes. Each runs in a worker, on copies of what it reads; two run at the same time unless one writes what the other
// reads or writes, in which case they keep their order: the result is that of the queue run one by one.
// A fix: reads, writes (structures), make() -> job of calculs.js { kind, msg, shared } or null, done(result) -> line of the log.
function fixAdd(F) {
  p1Q.push({ reads: [], ...F, reads: (F.reads || []).filter(Boolean), writes: F.writes.filter(Boolean), on: false });
}
function fixStart() {
  if (!p1Q.length || p1Busy) return;
  p1Busy = true;
  fixPump();
}
var fixWait = 0;
function fixPump() {
  if (!p1Q.length) {
    // One frame at the end: each one sends whole chunks to the graphics card again.
    requestRender();
    p1Busy = false;
    bvWarm();
    ouvriers.forget();
    return p4All();
  }
  // Nor while a round of tendon weights is to come: it reads the muscles as they are before the fixes.
  if (twAgain || layers.some((s) => s.state === "loading")) {
    fixWait ||= setTimeout(() => ((fixWait = 0), fixPump()), 60);
    return;
  }
  let R = new Set(),
    W = new Set();
  for (let F of p1Q.slice()) {
    if (!F.on && !F.writes.some((s) => R.has(s) || W.has(s)) && !F.reads.some((s) => W.has(s))) fixLaunch(F);
    F.reads.forEach((s) => R.add(s));
    F.writes.forEach((s) => W.add(s));
  }
}
async function fixLaunch(F) {
  F.on = true;
  try {
    let J = F.make();
    if (J) {
      let at = F.writes.map((s) => s.chunk),
        { out, ms } = await ouvriers.run(J.kind, J.msg, { shared: J.shared, rank: () => 2 });
      if (F.writes.every((s, k) => s.chunk === at[k])) {
        let line = F.done(out);
        if (line) p1Log.push({ ...line, ms: Math.round(ms) });
      }
    }
  } catch (e) {
    console.error("Phase 1", e);
  }
  await null; // a fix with nothing to do ends after the loop that launched it
  p1Q.splice(p1Q.indexOf(F), 1);
  fixPump();
}
// The muscles are loaded (hidden) with the nerves and vessels, so their corrected courses do not depend on the layers shown.
var p1Log = [],
  p1Q = [],
  p1Busy = false;
function loadFixMuscles() {
  if (layers.some((s) => /^(nervous|arteries|veins)$/.test(s.key) && s.state !== "off" && !s.ready)) {
    let m = layers.find((s) => s.key === "muscular");
    if (m && m.state === "off" && !m.promise && !m.failed) loadLayer(m).catch(() => {});
  }
}
// Run when a layer is complete, not file by file, and the queue waits for the layers on their way: a fix that uses what is loaded of its
// group or anchors gave another result when a file came late.
function applyPhase1AnatomicalFixes() {
  loadFixMuscles();
  for (let sd of ["l", "r"]) {
    let S = (k) => structById.get(k + "." + sd) || structById.get(k),
      P = (k) => p1Part(S(k));
    p1Fix.forEach((F, fi) => {
      let ids = F.ids || [F.id],
        sts = ids.map(S).filter(Boolean),
        key = "p1c" + fi;
      if (!sts.length || sts.some((s) => !s.chunk || layers[s.sys].ready) || sts.every((s) => s[key] === s.chunk) || F.refs.some((k) => !P(k))) return;
      sts.forEach((s) => (s[key] = s.chunk));
      fixRun(1, fi, S, () => sts.every((s) => s[key] === s.chunk));
    });
    p3Gen.forEach((G, n) => {
      let st = S(G.id);
      if (!st || !st.chunk || layers[st.sys].ready || st.p3 || G.refs.some((k) => !P(k))) return;
      st.p3 = 1;
      fixAdd({
        reads: G.refs.map(S),
        writes: [st],
        make() {
          let { refs, shared } = partRefs(G.refs, S, true);
          return { kind: "generate", msg: { list: 3, n, target: partCopy(st), refs }, shared };
        },
        done(g) {
          if (g) p3Join(st, g);
          return { id: st.id, gen: g ? g.idx.length / 3 : 0 };
        },
      });
    });
    let ra = S("Rectus abdominis muscle"),
      hip = landmarks.find((l) => names[l.n][0] === "Anterior superior iliac spine" && l.p[0] > 0 === (sd === "l"));
    if (!ra || !ra.chunk || !hip) continue;
    for (let id of P1_APO) {
      let st = S(id);
      if (!st || !st.chunk || layers[st.sys].ready || st.p1a === st.chunk) continue;
      // Written in the weights that come before any tendon (see tendonRounds), then in those shown.
      let A = st.chunk.full.apw,
        base = (st.chunk.apwBase ||= A.slice()),
        fb = st.chunk.fb;
      p1Apo(p1Part(st), p1Part(ra), hip.p, id === P1_APO[0], base);
      let w = base.slice(st.v0, st.v1);
      moteur.smoothWeights(w, st.v0, st.chunk.all, st.i0, st.i1, 10);
      base.set(w, st.v0);
      for (let k = st.v0; k < st.v1; k++) if (!fb || !fb[k]) A[k] = Math.max(A[k], base[k]);
      chunkWrite(st.chunk, st.v0, st.v1, { apw: A });
      st.p1a = st.chunk;
      p1Log.push({
        id: st.id,
        apo: 1,
      });
    }
  }
  if (p1Q.length) fixStart();
  else p4All();
}
// ---- Phase 2: fascias. Translucent connective-tissue veil, opacity slider and clicks that go through it, recalage of the fascia sheets
// against the real muscle surfaces (same ray structures and queue as phase 1), and the fascias the course needs that the model lacks.
// Fascia meshes are open sheets: against them the rays give crossing depths (p1Ray open = 2), not inside intervals.
// Veil material: ivory-champagne, 35 % by default; a light Fresnel term makes it fainter facing the camera and more opaque and pearly at
// grazing angles, so folds and septa stay readable. Drawn after the opaque layers, pulled forward against z-fighting on the muscles.
function createFasciaMaterial() {
  let m = jh({
    shine: 60,
    spec: 3355443,
    rough: 0.5,
  });
  m.vertexColors = false;
  m.color.set(14866118);
  Object.assign(m, {
    transparent: true,
    opacity: 0.35,
    depthWrite: false,
    side: DoubleSide,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
    p2ro: 3,
  });
  m.onBeforeCompile = (s) => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <opaque_fragment>",
      `#include <opaque_fragment>
  float p2f = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
  p2f *= p2f;
  gl_FragColor.rgb = mix(gl_FragColor.rgb, vec3(1.0, 0.97, 0.92), 0.3 * p2f);
  gl_FragColor.a = min(1.0, gl_FragColor.a * mix(0.75, 1.35, p2f));`,
    );
  };
  m.customProgramCacheKey = () => "p2f2";
  return m;
}
if (typeof jh < "u") addExplodeShader((materials.fascia = createFasciaMaterial()));
if (materials.fascia) withPlace(materials.fascia);
// Opacity slider in the Fascias layer row (5 to 100 %). Below 75 % a click goes through the fascias to what lies behind; a fascia is still
// picked when nothing else is under the cursor, with Alt + click, from 75 % up, or from search.
var p2Alt = false;
function p2Slider(row) {
  let r = createEl("input", "op");
  Object.assign(r, {
    type: "range",
    min: 5,
    max: 100,
    value: 35,
    title: "Opacit\xE9 des fascias",
  });
  r.setAttribute("aria-label", "Opacit\xE9 des fascias");
  r.oninput = () => {
    materials.fascia.opacity = r.value / 100;
    requestRender();
  };
  row.append(r);
}
var p2Thru = (st) => layers[st.sys].key === "fascia" && materials.fascia.opacity < 0.75 && !p2Alt;
if (typeof canvas < "u")
  canvas.addEventListener(
    "pointerdown",
    (e) => {
      p2Alt = e.altKey;
    },
    true,
  );
// Phase 2 pass, per side, from the phase-1 pass once the fascia layer is loaded. The muscles and veins they lean on are loaded with it
// (hidden), so the corrections and the generated fascias appear even if those layers stay off. Fixes and generators share the phase-1
// queue and ray cache. A generated fascia is merged like a loaded one (IS): selection, highlight, hiding and search work the same.
function applyPhase2FasciaFixes(sd, S, P) {
  let fa = layers.find((s) => s.key === "fascia");
  if (!fa || fa.state !== "on" || layers.every((l) => l.ready || !READY.test(l.key))) return;
  for (let k of fa.ready ? [] : ["muscular", "veins"]) {
    let s = layers.find((x) => x.key === k);
    if (s && s.state === "off" && !s.promise && !s.failed) loadLayer(s).catch(() => {});
  }
  let P2 = (k) => (k.endsWith("*") ? ["l", "r"].map((s) => p1Part(structById.get(k.slice(0, -1) + "." + s))).filter(Boolean) : P(k)),
    miss = (k) => {
      let v = P2(k);
      return !v || (Array.isArray(v) && v.length < 2);
    };
  p2Fix.forEach((F, fi) => {
    let st = S(F.id),
      key = "p2c" + fi;
    // The tubes of data/vaisseaux-*.json are already at their final place, fascias included.
    if (!st || !st.chunk || P7[st.id] || layers[st.sys].ready || st[key] === st.chunk || F.refs.some(miss)) return;
    st[key] = st.chunk;
    fixRun(2, fi, S, () => st[key] === st.chunk);
  });
  if (!fa.ready) buildProceduralFascias(sd, S, P);
}
// Open triangles (offsets in the structure's own index) of a loaded structure: made degenerate, so they draw and pick nothing.
function p2Open(st, cut) {
  let c = st.chunk,
    I = c.all;
  for (let t of cut) I[st.i0 + t + 1] = I[st.i0 + t + 2] = I[st.i0 + t];
  c.views[0].attr.needsUpdate = true;
  c.sig = -1;
  c.dirty = true;
  st.meshes[0].geometry.index.needsUpdate = true;
  p1Done(st);
}
function fasciaBuild(st, m) {
  let g = new BufferGeometry();
  g.setAttribute("position", new BufferAttribute(m.pos, 3));
  g.setIndex(new BufferAttribute(m.idx, 1));
  g.computeVertexNormals();
  g.computeBoundingBox();
  let me = new Mesh(g, { color: new Color(14866118), name: "p2" });
  me.updateMatrixWorld();
  st.box = g.boundingBox.clone();
  buildChunk([{ st, parts: [me] }]);
  chunksDirty = true;
}
function buildProceduralFascias(sd, S, P) {
  for (let [n, G] of p2Gen.entries()) {
    let st = S(G.id);
    if (!st || st.chunk || st.p2g || G.refs.some((k) => !P(k))) continue;
    st.p2g = 1;
    let names = [...G.refs, ...(G.opt || [])];
    fixAdd({
      reads: names.map(S),
      writes: [st, ...(G.cuts ? [S(G.cuts)] : [])],
      make() {
        let { refs, shared } = partRefs(names, S);
        return { kind: "generate", msg: { list: 2, n, refs }, shared };
      },
      done(m) {
        if (!m) return { id: st.id, gen: 0 };
        if (m.cut) p2Open(S("Fascia lata"), m.cut);
        fasciaBuild(st, m);
        return { id: st.id, gen: m.idx.length / 3 };
      },
    });
  }
}

// ---- Fibre textures and tendon weights (apw attribute).
// Fibre textures of the muscles: drawn once by the "fibres" job of calculs.js, in a worker, once the skeleton is on screen or as soon as the
// muscles are asked for (fibDraw). On the page they froze a phone for half a second. fibTex gives them empty at first.
function fibTex() {
  let tx = (srgb) => {
    let t = new Texture();
    t.wrapS = t.wrapT = 1e3;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    if (srgb) t.colorSpace = "srgb";
    return t;
  };
  return { a: tx(true), n: tx(), ta: tx(true), tn: tx(), f: tx() };
}
var fibP; // no initial value: a var is only set when its line is reached, and main() may come first
function fibDraw() {
  return (fibP ||= ouvriers
    .run("fibres", null, { rank: () => 2 })
    .then((r) => r.out)
    .catch(async () => {
      // No canvas in the workers of this browser: drawn here, in slices.
      let work = jobs.fibres(),
        t = performance.now();
      for (;;) {
        let step = work.next();
        if (step.done) return step.value;
        if (performance.now() - t > SLICE) {
          await yieldMain();
          t = performance.now();
        }
      }
    })
    .then(async (out) => {
      for (let k of Object.keys(out)) {
        let n = Math.sqrt(out[k].length / 4);
        fT[k].image = new ImageData(out[k], n, n);
        fT[k].needsUpdate = true;
        // FX.etale: sent one by one, not all five in the first frame that shows the muscles.
        if (!FX.etale) continue;
        renderer.initTexture(fT[k]);
        await new Promise((r) => setTimeout(r, 32));
      }
      requestRender();
    })
    .catch((e) => {
      fibP = null;
      console.error("Fibres", e);
    }));
}
// Tendon weights (vApW in the shader). A tendon is a set of vertices flagged fibrous (c.fb: whole tendon meshes, or the tendon parts of a
// muscle mesh), and its meeting with the flesh is a triangle-sized jagged intersection. Both sides get a weight that meets in the middle:
// a flesh vertex within 14 mm of a tendon vertex rises to 0.7 at contact, a tendon vertex falls to 0.68 at contact with flesh (1 away from
// it). The weights are then Laplacian-smoothed over the triangle graph (4 passes), so even the coarse lite/ meshes never jump from 0 to 1
// on one triangle; the shader turns the weight into the glaze and the ivory. Runs per decoded file, over every muscular chunk loaded so far
// (a muscle and its tendon are often in different files), one structure per idle callback.
// ponytail: nearest tendon vertex, not nearest surface point; on coarse lite tendons the contact distance is off by a vertex spacing.
var twC = [], // chunks with fibrous vertices, by number
  twV = 0, // goes up when new tendons come: every weight is then made again
  twRound = 0,
  twBusy = false,
  twAgain = false,
  twFailed = false;
function applyTendonWeights() {
  if (twBusy) return void (twAgain = true);
  twBusy = true;
  tendonRounds()
    .then(() => (twFailed = false))
    .catch((e) => {
      // A worker lost on the way takes its part of the round with it: once more.
      if (twFailed) console.error("Tendon weights", e);
      else twAgain = true;
      twFailed = !twFailed;
    })
    .finally(() => {
      twBusy = false;
      requestRender();
      if (twAgain) applyTendonWeights();
    });
  twAgain = false;
}
async function tendonRounds() {
  let cs = chunks.filter((c) => c.fb),
    known = twV,
    q = [];
  for (let c of cs) {
    if (twC.includes(c)) continue;
    twC.push(c);
    c.twD = new Float32Array(c.fb.length).fill(1);
    c.apwBase ||= c.full.apw.slice();
    if (c.fb.includes(1)) twV++;
  }
  // New tendons: every distance is found again, since the flesh may have a nearer tendon than the one it told before.
  if (twV !== known) for (let c of twC) c.twD.fill(1);
  for (let c of cs) for (let st of c.structs) if (st.twC !== c || st.twV !== twV) q.push({ st, c });
  if (!q.length) return;
  let v = twV,
    n = 0,
    i = 0;
  for (let c of twC) for (let f of c.fb) n += f;
  let P = new Float32Array(n * 3),
    C = new Int32Array(n),
    V = new Int32Array(n),
    D = new Float32Array(n);
  twC.forEach((c, k) => {
    for (let v = 0; v < c.fb.length; v++) {
      if (!c.fb[v]) continue;
      for (let j = 0; j < 3; j++) P[i * 3 + j] = c.pos[v * 3 + j];
      C[i] = k;
      V[i] = v;
      D[i++] = c.twD[v];
    }
  });
  // Two rounds over the structures. First the flesh: each vertex finds its nearest tendon vertex and tells it how near the flesh is. Then,
  // once every tendon knows that distance whatever the order of the structures (the least of what each worker found), the tendon side, the
  // smoothing and the writing. After the smoothing the flesh keeps at least, and the tendon at most, its distance ramp: the two sides meet on
  // the contact even when the tendon is a structure of its own, which no smoothing can join to the muscle. Next to the tendon of another
  // structure the flesh keeps three quarters of the ramp only: a belly lying under a tendon that is not its own (vastus lateralis under the
  // iliotibial tract) must not turn white along it.
  let shared = [{ key: "grid" + ++twRound, kind: "grid", data: () => ({ P, C, V, D }) }],
    rank = () => 3;
  q.sort((a, b) => b.st.v1 - b.st.v0 - (a.st.v1 - a.st.v0));
  // Everything is copied now, before the first wait: the fixes move the same structures meanwhile.
  await Promise.all(
    q.map(async (x, id) => {
      let { st, c } = x,
        pos = c.pos.slice(st.v0 * 3, st.v1 * 3),
        fb = c.fb.slice(st.v0, st.v1);
      x.normal = c.full.normal.slice(st.v0 * 3, st.v1 * 3);
      x.index = c.all.slice(st.i0, st.i1);
      x.on = (await ouvriers.run("flesh", { id, chunk: twC.indexOf(c), v0: st.v0, pos, fb }, { shared, rank, transfer: [pos.buffer, fb.buffer] })).worker;
    }),
  );
  for (let { out } of await Promise.all([...new Set(q.map((x) => x.on))].map((on) => ouvriers.run("distances", null, { on, rank }))))
    for (let k = 0; k < n; k++) if (out[k] < D[k]) D[k] = out[k];
  i = 0;
  for (let c of twC) for (let v = 0; v < c.fb.length; v++) if (c.fb[v]) c.twD[v] = D[i++];
  // Welded by position (a mesh with both flesh and tendon; key = the three coordinates in tenths of a millimetre), the 0.4 mm lift of the
  // fibrous vertices taken back first; 6 passes: the ramp spans two rings of triangles on each side.
  await Promise.all(
    q.map(async ({ st, c, on, normal, index }, id) => {
      let { apw } = c.full,
        dist = c.twD.subarray(st.v0, st.v1).filter((_, j) => c.fb[st.v0 + j]),
        msg = { id, dist, normal, index, v0: st.v0, apw: new Float32Array(st.v1 - st.v0) },
        { out } = await ouvriers.run("blend", msg, { on, rank, transfer: [msg.normal.buffer, msg.index.buffer, msg.apw.buffer] });
      if (st.chunk !== c) return;
      // On top of what was there before any tendon (the aponeuroses of p1Apo, which may have come while the worker was busy): the result does
      // not depend on the rounds already made.
      for (let j = 0, k = st.v0, A = apw; j < out.length; j++, k++) A[k] = c.fb[k] ? out[j] : Math.max(c.apwBase[k], out[j]);
      chunkWrite(c, st.v0, st.v1, { apw });
      st.twC = c;
      st.twV = v;
    }),
  );
}


// ---- Chunk building: one merged geometry per layer and body zone; a structure is a vertex range [v0, v1) and an index range [i0, i1).
// The arrays are filled by assemble (calculs.js): in a worker for the files of the models (ingestScene), here for the few structures made by
// the page (buildChunk). chunkSpec says what goes in, chunkFinish makes the drawable chunk of what comes out.
// The tree that makes a raycast quick is built at idle (bvWarm), or here when a ray enters the box of a structure that has none yet
// (acceleratedRaycast does it).
function pickRaycast(ray, hits) {
  if (ray.ray.intersectsBox(this.geometry.boundingBox)) acceleratedRaycast.call(this, ray, hits);
}
var bi = new Vector3(),
  pm = new Matrix3();
function buildChunk(i) {
  let step,
    job = assemble(chunkSpec(i));
  while (!(step = job.next()).done);
  chunkFinish(i, step.value);
  chunks.at(-1).open = true; // see layerReveal
}
// Values of an attribute as plain floats, whatever its storage.
var floats = (a) =>
  a.array instanceof Float32Array && !a.isInterleavedBufferAttribute
    ? a.array
    : Float32Array.from({ length: a.count * 3 }, (_, k) => a.getComponent((k / 3) | 0, k % 3));
// ---- Nerve colour and gloss. Every peripheral nerve, cranial nerves, roots and ganglia included, has the same yellow: the model gave them seven
// close ones, with no meaning. Arteries and veins are glossier than the rest of the plain material, and nerves glossier still: chunkFinish says so
// in the last byte of vx (glossOf), which that material leaves unused.
var NERVE_TINT = { r: 226, g: 150, b: 18, amp: 0, fb: 0 },
  nerveGroups = new Map();
function isNerve(st) {
  if (layers[st.sys].key !== "nervous" || st.grp < 0) return false;
  if (!nerveGroups.has(st.grp)) nerveGroups.set(st.grp, groupPath(st.grp).some((g) => names[atlasIndex.groups[g][0]][0] === "Peripheral nervous system"));
  return nerveGroups.get(st.grp);
}
var glossOf = (st) => (isNerve(st) ? 254 : /^(arteries|veins)$/.test(layers[st.sys].key) ? 127 : 0),
  isGlossy = (st) => glossOf(st) > 0;
function chunkSpec(i) {
  let t = layers[i[0].st.sys],
    muscle = t.key === "muscular" || i[0].st.id === "Linea alba",
    bone = t.key === "skeletal";
  return {
    muscle,
    bone,
    vessel: isVessel(i[0].st),
    keep: KEEP || (!t.ready && READY.test(t.key)),
    structs: i.map(({ st, parts }) => ({
      id: st.id,
      attach: muscle ? fibAt(st.id) : null,
      patch: patchOf(st, 7),
      parts: parts.map((T) => {
        let { position, normal, _relief: U } = T.packed ? {} : T.geometry.attributes,
          { r, g, b, amp, fb } = (isNerve(st) && NERVE_TINT) || (FBR.test(st.id) && !FBX.test(st.id) ? FIV : CS(T.material, muscle));
        return {
          ...(T.packed ? { packed: T.packed } : { position: floats(position), normal: floats(normal), index: T.geometry.index.array }),
          matrix: Float64Array.from(T.matrixWorld.elements),
          normalMatrix: Float64Array.from(pm.getNormalMatrix(T.matrixWorld).elements),
          flip: T.matrixWorld.determinant() < 0,
          color: { r, g, b, amp, fb },
          relief: bone && U ? { array: U.array, size: U.itemSize, unit: U.normalized ? { Uint8Array: 255, Uint16Array: 65535 }[U.array.constructor.name] : 1 } : null,
          cartilage: /cartilage/i.test(T.material.name) ? 255 : 0,
        };
      }),
    })),
  };
}
// What was computed for the vertices before they were packed (chunk.full: normal, color, fib, apw, bo, ba): thrown away, but for a layer still to be
// corrected here, or for the tools (?tableaux).
var KEEP = /[?&](calcul|tableaux)(=|&|$)/.test(location.search);
// New values of the vertices v0..v1 of a chunk, for the card (packVertices).
function chunkWrite(c, v0, v1, src, at) {
  packVertices(c, v0, v1, src, at);
  if (src.pos || src.fib || src.bo) c.geo.attributes.place.needsUpdate = true;
  if (Object.keys(src).some((k) => k !== "pos")) c.geo.attributes.vx.needsUpdate = true;
}
// Colour of a structure, three numbers out of 255.
function tintOf(st) {
  let { vx, place } = st.chunk,
    w = vx[(st.v0 * 4 * vx.length) / place.length + 1];
  return [w & 255, (w >> 8) & 255, (w >> 16) & 255];
}
function chunkFinish(i, { pos: r, place, vx, full, index: l, ranges, boxes }) {
  let t = layers[i[0].st.sys],
    ap = full && full.apw,
    f = new Box3();
  i.forEach(({ st: v }, k) => {
    [v.v0, v.v1, v.i0, v.i1] = ranges[k];
    v.rev = (v.rev || 0) + 1;
    let b = boxes[k];
    if (b) v.box = new Box3(new Vector3(b[0], b[1], b[2]), new Vector3(b[3], b[4], b[5]));
    f.union(v.box);
    let gloss = glossOf(v) << 24;
    if (gloss) for (let o = 2 * v.v0 + 1, end = 2 * v.v1; o < end; o += 2) vx[o] |= gloss;
  });
  let g = new BufferGeometry();
  g.setAttribute("place", new BufferAttribute(place, 4));
  g.setAttribute("vx", new BufferAttribute(vx, (vx.length * 4) / place.length));
  let view = chunkView(g, l);
  g.setIndex(view.attr);
  g.boundingBox = f;
  g.boundingSphere = f.getBoundingSphere(new Sphere());
  let m = t.key === "muscular" || i[0].st.id === "Linea alba" ? materials.muscle : t.key === "skeletal" ? materials.bone : t.key === "fascia" ? materials.fascia : materials.plain,
    p = new Mesh(g, m);
  p.matrixAutoUpdate = false;
  p.raycast = () => {};
  let y = {
    fb: ap && !t.ready && Uint8Array.from(ap),
    sys: t.i,
    structs: i.map((v) => v.st),
    all: l,
    views: [view, null],
    far: 0,
    geo: g,
    mesh: p,
    mat: m,
    pos: r,
    place,
    vx,
    full,
    dirty: true,
    empty: false,
    sig: 0,
  };
  let rays = new BufferAttribute(r, 3); // never given to the card
  for (let { st: v } of i) {
    let x = new BufferGeometry();
    x.setAttribute("position", rays);
    x.setIndex(new BufferAttribute(l.subarray(v.i0, v.i1), 1));
    x.boundingBox = v.box;
    x.boundingSphere = v.box.getBoundingSphere(new Sphere());
    let T = new Mesh(x, highlightMaterial);
    T.matrixAutoUpdate = false;
    T.raycast = pickRaycast;
    T.userData.st = v;
    v.chunk = y;
    v.meshes = [T];
    t.meshes.push(T);
  }
  t.group.add(p);
  chunks.push(y);
  farAsked.push(y);
  setTimeout(farMake);
  if (RECORD) for (let { st: v } of i) v.raw ||= { pos: r.slice(v.v0 * 3, v.v1 * 3), idx: l.slice(v.i0, v.i1).map((x) => x - v.v0), apw: ap && ap.slice(v.v0, v.v1) };
}
// The chunks of a file (lists of structures, as chunkSpec takes them) are put together in pieces of about PIECE vertices by all the workers:
// a phone has two quick cores and six slow ones, and a whole layer used to wait for its one big chunk, given to a slow core. The two sides
// of the body often share their meshes: they go in the same piece, which opens them once. Each structure is copied to its place in the
// arrays of its chunk when it comes, so the result does not depend on the order.
// order: a number per region, the lowest first. apart: the structures of the layers not shown (the veins, when the arteries open: they share
// files) wait until those shown are complete, which do not need them. Not for a layer that waits for all its files whatever they hold (one
// of them is not apart: a file of corrections is missing): each would wait for the other.
var PIECE = 10000;
async function chunksMake(lists, order, apart = false) {
  let pieces = [],
    open = new Map(), // the piece being filled, by kind of chunk
    twins = new Map(),
    failed = false,
    mesh = (x) => x.parts[0].packed || x.parts[0].geometry,
    items = lists.flatMap((list) => {
      let c = { list, n: 0, ni: 0, left: list.length, arrays: null, ranges: [], boxes: [] };
      return list.map((x, k) => {
        let it = { x, c, k, v0: c.n, i0: c.ni, n: 0, taken: false };
        for (let T of x.parts) {
          it.n += T.packed ? T.packed.n : T.geometry.attributes.position.count;
          c.ni += T.packed ? T.packed.ni : T.geometry.index.count;
        }
        c.n += it.n;
        if (!twins.has(mesh(x))) twins.set(mesh(x), []);
        twins.get(mesh(x)).push(it);
        return it;
      });
    });
  for (let it of items) {
    let { st } = it.x,
      kind = st.sys + (st.id === "Linea alba" ? "f" : "");
    for (let o of it.n > PIECE ? [it] : twins.get(mesh(it.x))) {
      if (o.taken || o.x.st.sys !== st.sys) continue;
      let p = open.get(kind);
      if (!p || p.n >= PIECE) {
        open.set(kind, (p = { list: [], n: 0, after: Math.min(0.9, order[it.c.list.zone] / 3) }));
        pieces.push(p);
      }
      o.taken = true;
      p.list.push(o);
      p.n += o.n;
    }
  }
  let uses = new Map(),
    buffers = (msg) =>
      new Set(msg.structs.flatMap((s) => s.parts.flatMap((p) => (p.packed ? [] : [p.position, p.normal, p.index, ...(p.relief ? [p.relief.array] : [])]))).map((a) => a.buffer));
  for (let p of pieces) {
    p.msg = chunkSpec(p.list.map((o) => o.x));
    p.list.forEach((o, k) => (p.msg.structs[k].at = o.v0));
    p.buffers = [...buffers(p.msg)];
    for (let b of p.buffers) uses.set(b, (uses.get(b) || 0) + 1);
  }
  await Promise.all(
    pieces.map(async ({ list, n, msg, buffers, after }) => {
      let layer = layers[list[0].x.st.sys];
      while (apart && !failed && !layer.on && layers.some((l) => l.on && l.state === "loading" && l.files.every((f) => listed.get(f) !== false)))
        await new Promise((r) => setTimeout(r, 30));
      if (failed) return;
      // The arrays of the decoder are given to the worker, not copied, unless two pieces share them. The heaviest structures go
      // first, then the regions by their distance to what the camera looks at.
      if (n > PIECE * 3) after = Math.min(after, 0);
      let { out } = await ouvriers.run("assemble", msg, { rank: () => (layer.on ? 0 : 1) + after, transfer: buffers.filter((b) => uses.get(b) === 1) });
      if (!failed) list.forEach((o, k) => chunkPlace(o, out, k));
    }),
  ).catch((e) => {
    // The chunks not finished are given up at once: another try makes them again, and must not find some of them coming late.
    failed = true;
    for (let c of new Set(items.map((it) => it.c))) if (c.left) zoneCount(c.list, -1);
    throw e;
  });
}
// Structure k of a piece goes to its chunk (o.c), which is finished with its last one.
function chunkPlace({ c, k: at, v0, i0 }, out, k) {
  let [a, b, d, e] = out.ranges[k],
    n = out.pos.length / 3,
    // The arrays of the piece: metres and compact vertices, then those of chunk.full where it is kept (keep in chunkSpec, the same for all the pieces).
    from = { pos: out.pos, place: out.place, vx: out.vx, ...out.full };
  c.arrays ||= Object.fromEntries(Object.entries(from).map(([x, A]) => [x, new A.constructor((c.n * A.length) / n)]));
  c.index ||= new Uint32Array(c.ni);
  for (let x in from) {
    let size = from[x].length / n;
    c.arrays[x].set(from[x].subarray(a * size, b * size), v0 * size);
  }
  c.index.set(out.index.subarray(d, e), i0);
  c.ranges[at] = [v0, v0 + b - a, i0, i0 + e - d];
  c.boxes[at] = out.boxes[k];
  if (--c.left) return;
  let { pos, place, vx, ...full } = c.arrays;
  chunkFinish(c.list, { pos, place, vx, full: out.full ? full : null, index: c.index, ranges: c.ranges, boxes: c.boxes });
  c.arrays = c.index = null;
  let made = chunks.at(-1);
  made.zone = c.list.zone;
  made.mesh.visible = false; // until updateChunks, asked for by layerReveal or by the end of the layer
  zoneCount(c.list, -1);
  layerReveal(layers[c.list[0].st.sys]);
}
// ---- A layer opened by a tap appears region by region (bodyZone), each when all its chunks are there, those near what the camera looks at
// first. Its state is still "loading": nothing can be picked or counted on before the end, as before. Only with the corrections already
// made (layer.ready), once its shaders and its textures are there (layer.look), and never for the modes, which choose what they show.
var ZONES = [[0, 1.6], [0.35, 1.05], [-0.35, 1.05], [0.12, 0.45], [-0.12, 0.45], [0, 1.27], [0, 0.98]], // about the middle of each
  zoneLeft = new Map(), // chunks still to come, by layer and region
  listed = new Map(), // files whose chunks are counted there; true: the layers of the file are complete each on its own (apart)
  zoneCount = (list, by) => {
    let { sys } = list[0].st;
    for (let k of [sys + ":" + list.zone, sys]) zoneLeft.set(k, (zoneLeft.get(k) || 0) + by);
  };
// Every chunk of the layer is there, whatever the other layers of its files still lack: loadLayer goes on (layer.whole).
function layerReveal(layer) {
  if (layer.whole && !zoneLeft.get(layer.i) && layer.files.every((f) => listed.get(f))) layer.whole();
  if (layer.state !== "loading" || !layer.on || !layer.gradual || !layer.look || examState.on) return;
  if ((READY.test(layer.key) && !layer.ready) || !layer.files.every((f) => listed.has(f))) return;
  for (let c of chunks)
    if (c.sys === layer.i && (!c.open || !layer.group.visible) && !zoneLeft.get(c.sys + ":" + c.zone)) {
      c.open = layer.group.visible = chunksDirty = true;
      requestRender();
    }
}
var LS = new Box3(),
  SLICE = 10,
  yieldMain = () => (window.scheduler && scheduler.yield ? scheduler.yield() : new Promise((r) => setTimeout(r)));
// A decoded file: its structures are grouped by zone of the body, and each group put together by a worker. Those loaded hidden, for the
// corrections, wait until no shown layer is loading.
// i: the structures of the file, [{ id, parts }] (sceneParts, packedParts).
async function ingestModel(i, file) {
  let shown = () => layers.some((l) => l.on && l.files.includes(file));
  while (!shown() && layers.some((l) => l.on && l.state === "loading")) await new Promise((r) => setTimeout(r, 30));
  let t = new Map();
  for (let { id, parts: s } of i) {
    let n = structById.get(id),
      place = atlasIndex.snc.replaced?.[id]; // [file, former file]: a mesh of the model that data/snc.json draws again
    if (!n || !s.length || n.chunk || (place && place[0] !== file)) continue; // chunk: made before a failure of the same file
    n.box = new Box3();
    for (let o of s) n.box.union(LS.copy(o.box).applyMatrix4(o.matrixWorld));
    let zone = bodyZone(n.box.getCenter(bi)),
      r = n.sys + ":" + zone + (n.id === "Linea alba" ? "f" : "");
    if (!t.has(r)) t.set(r, Object.assign([], { zone }));
    t.get(r).push({
      st: n,
      parts: s,
    });
  }
  let lists = [...t.values()],
    order = ZONES.map(([x, y]) => Math.hypot(x - controls.target.x, y - controls.target.y));
  lists.sort((a, b) => order[a.zone] - order[b.zone]);
  for (let L of lists) zoneCount(L, 1);
  let users = layers.filter((l) => l.files.includes(file));
  await Promise.all(users.map(readyLoad));
  let apart = !COMPUTE && users.every((l) => l.ready || !READY.test(l.key));
  listed.set(file, apart);
  users.forEach(layerReveal);
  try {
    await chunksMake(lists, order, apart);
  } catch (e) {
    listed.delete(file);
    throw e;
  }
  loadFixMuscles();
  chunksDirty = true;
  requestRender();
}
var bvI = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 400 }) : setTimeout(f, 40)),
  bvOn = false;
// Raycast trees of the layers shown, built at idle once nothing loads, moves or is being corrected (a correction drops the tree).
function bvWarm() {
  if (bvOn || RECORD) return; // building a tree sorts the triangles
  bvOn = true;
  bvI(bvRun);
}
function bvRun(d) {
  if (pointersDown || wzP || performance.now() - Zh < 500 || p1Busy || p1Q.length || twBusy || layers.some((s) => s.state === "loading"))
    return void setTimeout(() => bvI(bvRun), 200);
  let t = performance.now();
  for (let a of layers) {
    if (!a.on) continue;
    for (let m of a.meshes) {
      if (m.geometry.boundsTree) continue;
      if (d && !d.didTimeout ? d.timeRemaining() < 3 : performance.now() - t > 6) return void bvI(bvRun);
      computeBoundsTree.call(m.geometry);
    }
  }
  bvOn = false;
}

// ---- Corrections computed beforehand (data/calculs/<quality>/<layer>.bin, written by outils/precalcul.mjs): the places after the fixes and
// the courses, the tendon weights, the generated sheets. A layer that has its file (layer.ready: patches by structure number) needs none
// of the fixes below, nor the layers they read. Without it (missing file), or with ?calcul in the URL, everything is computed as before:
// this is how the tool makes the files (?calcul=releve keeps what each structure was before the fixes, in st.raw).
var READY = /^(muscular|nervous|arteries|veins|fascia|lymphoid)$/,
  COMPUTE = /[?&](calcul|brut|avant-os|avant-nerfs|avant-vaisseaux|avant-muscles|avant-tubes|ajouts)(=|&|$)/.test(location.search),
  RECORD = /[?&]calcul=releve(&|$)/.test(location.search),
  patchOf = (st, what) => {
    let p = layers[st.sys].ready && layers[st.sys].ready.get(st.i);
    return p && p.what & what ? p : null;
  };
function readyLoad(layer) {
  if (COMPUTE || !READY.test(layer.key)) return Promise.resolve();
  return (layer.readyP ||= fetch(`data/calculs/${isLite ? "fluide" : "detaille"}/${layer.key}.bin`)
    .then((r) => {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.arrayBuffer();
    })
    .then((b) => void (layer.ready = readPatches(b)))
    .catch((e) => console.warn("Corrections à calculer : " + layer.key, e)));
}
// The meshes given whole: sheets that no model has, and structures that a fix lengthens.
async function readyBuild(layer) {
  let t = performance.now();
  for (let [i, p] of layer.ready || []) {
    let st = structures[i];
    if (!(p.what & 8) || st.full) continue;
    if (performance.now() - t > SLICE) {
      await yieldMain();
      t = performance.now();
    }
    let m = { pos: new Float32Array(p.n * 3), idx: new Uint32Array(p.ni) },
      nor = new Int16Array(p.n * 3);
    moteur.applyPatch(p, m.idx, 0, m.pos, null, 0, nor);
    st.full = true;
    if (st.chunk) p3Join(st, { ...m, rep: 1 });
    else fasciaBuild(st, m);
    chunkWrite(st.chunk, 0, p.n, { normal: nor });
    if (st.chunk.full) st.chunk.full.normal.set(nor);
  }
}

// ---- Layer loading (loadModelFile, loadLayer, setLayer).
var Rc = {},
  // Moments of the start, up to the skeleton, read by outils/mesure-page.js.
  startMark = (name) => layers[0].state === "loading" && performance.mark("atlas " + name);
// ---- Model files, as the structures ingestModel takes: a part has material (name, color), box, matrixWorld, and geometry or packed.
// - packedParts: data/modeles, the light quality, still packed (the workers open it, see mesh in moteur.c). The same geometry as Draco gives, to
//   the bit, for a tenth of its time. ?draco in the URL reads the glTF files instead, to compare.
// - sceneParts: a glTF scene, for the detailed quality.
var PACKED = isLite && !/[?&]draco(&|$)/.test(location.search);
function packedParts(buffer) {
  let { materials, nodes, meshes } = readModel(buffer),
    M = materials.map(([name, r, g, b]) => ({ name, color: new Color().setRGB(r, g, b) })),
    boxes = new Map(meshes.flat().map((p) => [p, new Box3().setFromArray(p.box)]));
  return nodes.map(({ id, mesh, place: p }) => {
    let o = new Group();
    o.position.fromArray(p, 0);
    o.quaternion.fromArray(p, 3);
    o.scale.fromArray(p, 7);
    o.updateMatrixWorld(true);
    return { id, parts: meshes[mesh].map((x) => ({ material: M[x.material], box: boxes.get(x), matrixWorld: o.matrixWorld, packed: x.packed })) };
  });
}
function sceneParts(scene) {
  let list = [];
  scene.updateMatrixWorld(true);
  scene.traverse((e) => {
    if (!structById.has(e.userData && e.userData.zid)) return;
    let parts = (e.isMesh ? [e] : e.children.filter((o) => o.isMesh)).filter((o) => o.geometry.index && o.geometry.attributes.normal);
    for (let o of parts) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      o.box = o.geometry.boundingBox;
    }
    list.push({ id: e.userData.zid, parts });
  });
  return list;
}
// ---- Progress of the first file, the skeleton: on a slow network it takes seconds, with nothing else on the screen. onReceived is set by main
// for that file only; the others show their progress in the layers panel.
var onReceived = null;
async function receive(r, total, told) {
  if (!told || !r.body || !total) return r.arrayBuffer();
  let reader = r.body.getReader(),
    parts = [],
    n = 0;
  for (let c; !(c = await reader.read()).done; told(Math.min(1, n / total))) parts.push(c.value), (n += c.value.length);
  let all = new Uint8Array(n);
  n = 0;
  for (let p of parts) all.set(p, n), (n += p.length);
  return all.buffer;
}
function loadModelFile(i, t) {
  let told = onReceived;
  if (!Rc[i] && PACKED)
    Rc[i] = fetch("data/modeles/" + atlasIndex.files[i].replace(/^.*\//, "").replace(".glb", ".bin"))
      .then((r) => {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return receive(r, !r.headers.get("content-encoding") && +r.headers.get("content-length"), told);
      })
      .then((b) => {
        startMark("reçu");
        if (t) t({ loaded: b.byteLength });
        let list = packedParts(b);
        startMark("décodé");
        return ingestModel(list, i);
      })
      .then(() => startMark("assemblé"))
      .catch((e) => {
        throw (delete Rc[i], e);
      });
  if (!Rc[i]) {
    let e = isLite && gS.test(atlasIndex.files[i]) ? "lite/" : "models/";
    Rc[i] = fetch(e + atlasIndex.files[i].replace(".glb", ".json"))
      .then((n) => {
        if (!n.ok) throw new Error("HTTP " + n.status);
        // The size sent is that of the compressed file: the one received is known from the model's, written in base64.
        return told ? receive(n, (atlasIndex.systems[0].bytes[0] * 4) / 3, told).then((b) => JSON.parse(new TextDecoder().decode(b))) : n.json();
      })
      .then((n) => {
        startMark("reçu");
        let r;
        if (Uint8Array.fromBase64) r = Uint8Array.fromBase64(n.glb);
        else {
          let s = atob(n.glb);
          r = new Uint8Array(s.length);
          for (let o = 0; o < s.length; o++) r[o] = s.charCodeAt(o);
        }
        if (t)
          t({
            loaded: r.length,
          });
        return gltfLoader.parseAsync(r.buffer, "");
      })
      .then((n) => (startMark("décodé"), ingestModel(sceneParts(n.scene), i)))
      .then((n) => (startMark("assemblé"), n))
      .catch((n) => {
        throw (delete Rc[i], n);
      });
  }
  return Rc[i];
}
function loadLayer(i) {
  if (i.state === "on") return Promise.resolve();
  if (i.promise) return layerReveal(i), i.promise; // closed, then asked for again
  i.state = "loading";
  let t = i.bytes.reduce((s, r) => s + r, 0),
    e = i.files.map(() => 0),
    n = (s) => {
      i.bar.style.width = Math.min(100, s * 100) + "%";
    };
  n(0.03);
  i.promise = Promise.all([
    addedMake(i),
    Promise.all([shaderWarmLayer(i.key).then(() => startMark("shaders")), i.key === "muscular" && fibDraw()]).then(() => {
      i.look = true;
      layerReveal(i);
    }),
    readyLoad(i).then(() => (i.ready || !READY.test(i.key) ? null : coursesLoad())),
    Promise.race([
      new Promise((ok) => (i.whole = ok)),
      Promise.all(
        i.files.map((s, r) =>
          loadModelFile(s, (o) => {
            e[r] = o.loaded;
            n((e.reduce((a, c) => a + c, 0) / t) * 0.9);
          }),
        ),
      ),
    ]),
  ])
    .then(() => addedBuild(i))
    .then(() => readyBuild(i))
    .then(() => {
      i.state = "on";
      chunksDirty = true;
      for (let l of layers) l.failed = false; // the network is back
      // Once per layer, not per file: with only some of the tendons known, the weights (and their time) were for nothing. Asked for before
      // the fixes, which wait for the round to have read the muscles (fixPump).
      try {
        applyTendonWeights();
      } catch (e) {
        console.error("Tendon weights", e);
      }
      try {
        applyPhase1AnatomicalFixes();
      } catch (e) {
        console.error("Phase 1", e);
      }
      n(0);
      requestRender();
    })
    .catch((s) => {
      throw (
        (i.state = "off"),
        (i.promise = null),
        (i.on = false),
        (i.input.checked = false),
        (i.group.visible = false),
        n(0),
        (i.failed = true),
        p4All(), // the courses of the other layers were waiting for this one
        toast(`Le chargement de \xAB ${i.fr} \xBB a \xE9chou\xE9. V\xE9rifiez la connexion puis r\xE9essayez.`),
        s
      );
    });
  layerReveal(i); // its files may be there already
  return i.promise;
}
// gradual: asked for by a tap, the layer may appear region by region (layerReveal).
async function setLayer(i, t, gradual = false) {
  i.on = t;
  i.gradual = gradual;
  i.input.checked = t;
  if (t) await loadLayer(i);
  if (t) bvWarm();
  i.group.visible = i.on && !examState.on;
  if (!i.on && isSelectedLayer(i.i)) deselect();
  lobeSync();
  requestRender();
}

// ---- Added structures (data/ajouts.json, made by outils/ajouts.mjs): nerves, vessels, muscles, sheets that the models lack, described by
// a few points. addedMerge appends them to the index before the structures are created (existing indices do not move), so the layers, the
// search, the sheet, the groups and the quizzes take them as any other structure; their geometry (ajouts.js) is only made when their
// layer loads, merged by body zone like the models. Nothing is loaded when the file is missing or empty. They are placed against the
// final geometry (phase 1 fixes and data/trajets.json applied), so no fix moves them. ?ajouts=cou,tronc in the URL reads the sources
// outils/ajouts/cou.json and tronc.json instead of the assembled file, ?ajouts= reads none.
var added = null,
  addedFile = (() => {
    let q = new URLSearchParams(location.search).get("ajouts"),
      urls = q == null ? ["data/ajouts.json"] : q.split(",").flatMap((r) => (/^[\w-]+$/.test(r) ? `outils/ajouts/${r}.json` : []));
    return Promise.all(urls.map((u) => fetch(u).then((r) => (r.ok ? r.json() : null)))).catch((e) => (console.error("Ajouts", e), []));
  })();
// ---- The female pelvis: a layer of its own (key « female »), put at the end of the index, after everything else, so that no number moves. data/femme.json
// (names, groups, structures) is read at the start, for the search; the shapes only when the mode opens (section « Female pelvis »).
var femaleFile = fetch("data/femme.json")
    .then((r) => (r.ok ? r.json() : null))
    .catch(() => null),
  female = { names: Infinity, from: {} }; // names: index of its first name; from: {English name: where its shape comes from}
async function femaleMerge() {
  let f = await femaleFile;
  if (!f) return;
  let { names: N, groups: G, systems, structs, files } = atlasIndex,
    n = N.length,
    g = G.length,
    sys = systems.length;
  N.push(...f.names);
  G.push(...f.groups.map(([k, up]) => [k + n, up < 0 ? -1 : up + g]));
  structs.push(...f.structs.map(([id, k, side, grp]) => [id, k + n, side, sys, grp + g, files.length]));
  systems.push({ key: "female", fr: "Bassin féminin", desc: "femme", files: [files.length], bytes: [f.bytes], shared: false, n: f.structs.length });
  files.push("../data/bassin.glb");
  female = { names: n, from: f.sources };
}
async function addedMerge() {
  atlasIndex.snc.end = atlasIndex.structs.length; // the rebuilt CNS structures stop here
  let F = (await addedFile).filter(Boolean),
    file = { groupes: F.flatMap((f) => f.groupes || []), ajouts: F.flatMap((f) => f.ajouts) };
  if (!file.ajouts.length) return;
  try {
    let { mergeIndex, buildMesh } = await import("./ajouts.js");
    added = { buildMesh, list: mergeIndex(atlasIndex, file) };
    facts.rel.ajouts = {};
    for (let a of file.ajouts) if (a.fiche) facts.rel.ajouts[a.id] = a.fiche;
  } catch (e) {
    console.error("Ajouts", e);
  }
}
// Their meshes are made while the files of the layer are on their way and in the workers; the rest, which needs the colours of the other
// structures of the layer, comes last (addedBuild), in the workers too.
function addedMake(layer) {
  return (layer.addedP ||= (async () => {
    let list = [],
      t = performance.now();
    for (let st of added ? layer.structs : []) {
      let x = added.list.get(st.i);
      if (!x) continue;
      if (performance.now() - t > SLICE) {
        await yieldMain();
        t = performance.now();
      }
      try {
        list.push({ st, a: x.a, m: added.buildMesh(x.a, x.side, isLite) });
      } catch (e) {
        console.error("Ajout " + st.id, e);
      }
    }
    return list;
  })());
}
async function addedBuild(layer) {
  let zones = new Map(),
    list = (await addedMake(layer)).filter(({ st }) => !st.chunk);
  layer.addedP = null;
  for (let { st, a, m } of list) {
    let g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(m.pos, 3));
    g.setAttribute("normal", new BufferAttribute(m.nor, 3));
    g.setIndex(new BufferAttribute(m.idx, 1));
    g.computeBoundingBox();
    st.box = g.boundingBox;
    let zone = bodyZone(st.box.getCenter(new Vector3()));
    if (!zones.has(zone)) zones.set(zone, Object.assign([], { zone }));
    zones.get(zone).push({ st, parts: [new Mesh(g, { name: a.id, color: addedColor(a, layer) })] });
  }
  if (!list.length) return;
  for (let L of zones.values()) zoneCount(L, 1);
  await chunksMake([...zones.values()], ZONES.map(() => -1));
  // The fibres and tendons of an added muscle are known: they replace what the assembly guessed from the shape.
  for (let { st, m } of list) {
    if (st.chunk.mat !== materials.muscle) continue;
    let own = patchOf(st, 2) ? { fib: m.fib } : { fib: m.fib, apw: m.apw },
      { full } = st.chunk;
    chunkWrite(st.chunk, st.v0, st.v1, own, 0);
    if (full) for (let k of Object.keys(own)) full[k].set(own[k], st.v0 * (k === "fib" ? 4 : 1));
    if (RECORD) st.raw.apw = Float32Array.from(m.apw);
  }
  chunksDirty = true;
}
// Colour: a.couleur, else that of the structure a.comme, else of the nearest relative in the hierarchy (same layer).
function addedColor(a, layer) {
  if (a.couleur) return new Color(a.couleur);
  let path = (st) => (st.grp < 0 ? [] : groupPath(st.grp)),
    mine = path(structsByEnglishName.get(a.id)[0]),
    best = null,
    score = -1;
  for (let st of a.comme ? structsByEnglishName.get(a.comme) || [] : layer.structs) {
    if (!st.chunk || added.list.has(st.i)) continue;
    let p = path(st),
      k = 0;
    while (k < p.length && p[k] === mine[k]) k++;
    if (k > score) {
      score = k;
      best = st;
    }
  }
  if (!best) return new Color(LAYER_COLORS[layer.key]);
  return new Color().setRGB(...tintOf(best).map((x) => x / 255));
}

// ---- Hiding, undo and selection (hideStructures, showStructures, deselect, selectStructure).
var FADE_MARK = [];
function updateHiddenChip() {
  for (let k; !fadeOthers && (k = undoStack.indexOf(FADE_MARK)) >= 0;) undoStack.splice(k, 1);
  lobeSync();
  let i = structures.reduce((e, n) => e + (n.hidden && (!brainKeep || brainKeep.has(n)) ? 1 : 0), 0),
    t = $("#hiddenChip");
  t.hidden = !i || quizState.on;
  t.textContent = `Tout r\xE9afficher (${i})`;
  $("#tUndo").disabled = !undoStack.length;
  $("#aShowAround").hidden = !lastIsolation || !undoStack.includes(lastIsolation);
  $("#explode").hidden = t.hidden || examState.on || motion.on || !!cut;
  $("#cutBar").hidden = !cut || quizState.on;
  if (i !== explodeCount) {
    explodeCount = i;
    explodeSet(0);
  }
}
function hideStructures(i) {
  let t = i.filter((e) => !e.hidden && !e.veil);
  if (selected && selected.veil && i.includes(selected)) deselect(); // a veil closes with its sheet
  if (t.length) {
    for (let e of t) {
      e.hidden = true;
      markChunkDirty(e);
    }
    undoStack.push(t);
    if (selected && selected.hidden) deselect();
    if (selectedGroup) setHighlight(null, selectedGroup);
    updateHiddenChip();
    requestRender();
  }
  return t.length ? t : null;
}
function showStructures(i) {
  for (let t of i) {
    t.hidden = false;
    markChunkDirty(t);
  }
  if (selectedGroup) setHighlight(null, selectedGroup);
  updateHiddenChip();
  requestRender();
}
function showAllStructures() {
  showStructures(structures.filter((i) => i.hidden));
  undoStack.length = 0;
  updateHiddenChip();
}
function deselect() {
  placeUnfade();
  markedLandmark = null;
  landmarkMarker.visible = false;
  $("#mark").hidden = true;
  setHighlight(null);
  $("#sheet").hidden = true;
  requestRender();
}
async function selectStructure(i, t = {}) {
  if (isFemale(i)) {
    if (!brainSaved?.female && !(await toggleFemale())) return;
    studyAdd(i);
  } else if (brainKeep && !brainKeep.has(i) && !studyAdd(i)) leaveBrain();
  let e = layers[i.sys];
  if (!e.on || e.state !== "on") {
    toast(`Chargement : ${e.fr}\u2026`, 6e4);
    try {
      await setLayer(e, true, true);
    } catch {
      return; // loadLayer has said it, and its message must stay
    }
    toast("");
  }
  if (i.hidden) {
    i.hidden = false;
    updateHiddenChip();
  }
  markedLandmark = null;
  landmarkMarker.visible = false;
  $("#mark").hidden = true;
  setHighlight(i);
  markChunkDirty(i);
  fillSheet(i);
  if (i.sys === 0) rlfOs(i, t.hit, t.tch);
  if (t.focus) {
    if (t.hit) frameStructures(i, 1.1, t.hit);
    else frameStructures(i);
  }
}
// ---- Reliefs osseux (data/reliefs-geo.json, fait par outils/reliefs). Au clic sur un os, le relief le plus proche du point
// touché, à moins d'une demi-largeur de profil plus la tolérance (4 mm au doigt, 2 mm à la souris), s'affiche dans l'étiquette
// des repères ; une partie (fait_partie_de dans data/reliefs.json) s'ajoute au nom de son relief : « ligne âpre — lèvre médiale ».
// La fiche de l'os liste tous ses reliefs. Le côté droit est le miroir en x du côté gauche décrit dans le fichier.
// Un fichier par os (liste dans index.json). Un relief à "elements" (même relief sur plusieurs maillages) a une
// géométrie par élément ; un relief à "maillages" ne vaut que pour ceux-là ; un maillage décrit par deux os (vertèbre
// type et vertèbres thoraciques) reçoit les deux listes, et un os médian reçoit en miroir les reliefs d'un os pair.
var rlfP = null;
function rlfLoad() {
  let J = (u) =>
    fetch(u)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
  return (
    rlfP ||
    (rlfP = J("data/reliefs-geo/index.json")
      .then((ix) => Promise.all(((ix || {}).os || []).map((k) => J(`data/reliefs-geo/${k}.json`))))
      .then((L) => {
        if (L.includes(null)) rlfP = null;
        let m = new Map();
        for (let o of L) {
          if (!o) continue;
          for (let r of Object.values(o.reliefs)) {
            r.el = (r.elements || [r]).map((e) => ({
              ...e,
              forme: e.forme || r.forme,
              largeur: e.largeur ?? r.largeur,
            }));
            for (let e of r.el) {
              if (e.forme === "courbe") {
                e.ech = rlfCR(e.points);
                e.en = e.normales && rlfNL(e.points, e.normales);
              }
            }
          }
          for (let z of o.maillages) {
            let R = m.get(z) || {
                reliefs: {},
              },
              mx = !/\.[lr]$/.test(z) && /\.l$/.test(o.noeud);
            for (let [k, r] of Object.entries(o.reliefs)) {
              if (!(r.maillages || o.maillages_os || o.maillages).includes(z)) continue;
              R.reliefs[k] = r;
              if (mx || r.symetrique) {
                let el = r.el.map(rlfX);
                for (let e of el) {
                  if (e.ech) {
                    e.ech = rlfCR(e.points);
                    e.en = e.normales && rlfNL(e.points, e.normales);
                  }
                }
                R.reliefs[k + "~"] = {
                  ...r,
                  el,
                  parent: r.parent && r.parent + "~",
                };
              }
            }
            m.set(z, R);
          }
        }
        return m;
      }))
  );
}
// Miroir x d'une géométrie (côté droit d'un relief d'os pair posé sur un os médian, ou d'un relief "symetrique").
var rlfX = (e) => ({
  ...e,
  points: e.points && e.points.map((p) => [-p[0], p[1], p[2]]),
  spheres: e.spheres && e.spheres.map((s) => [-s[0], s[1], s[2], s[3]]),
  normales: e.normales && e.normales.map((p) => [-p[0], p[1], p[2]]),
});
// normales des points de courbe, échantillonnées comme rlfCR (interpolation linéaire)
function rlfNL(p, q) {
  let o = [];
  if (p.length < 2) return q.flat();
  for (let i = 0; i < p.length - 1; i++) {
    let b = p[i],
      c = p[i + 1],
      n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]) / 0.001));
    for (let j = 0; j < n; j++) {
      let t = j / n;
      for (let k = 0; k < 3; k++) o.push(q[i][k] * (1 - t) + q[i + 1][k] * t);
    }
  }
  o.push(...q[q.length - 1]);
  return o;
}
// Catmull-Rom uniforme, extrémités prolongées en miroir, un échantillon par millimètre (même courbe que geo.catmull_rom).
function rlfCR(p) {
  let o = [];
  if (p.length < 2) return p.flat();
  for (let i = 0; i < p.length - 1; i++) {
    let b = p[i],
      c = p[i + 1],
      a = i ? p[i - 1] : b.map((v, k) => 2 * v - c[k]),
      d = i < p.length - 2 ? p[i + 2] : c.map((v, k) => 2 * v - b[k]),
      n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]) / 0.001));
    for (let j = 0; j < n; j++) {
      let t = j / n,
        t2 = t * t,
        t3 = t2 * t;
      for (let k = 0; k < 3; k++)
        o.push(
          0.5 * (2 * b[k] + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t3),
        );
    }
  }
  o.push(...p[p.length - 1]);
  return o;
}
function rlfScore(r, p, tol, nf) {
  return Math.min(...r.el.map((e) => rlfS1(e, p, tol, nf)));
}
// nf : normale de la face touchée ; un point de relief dont la surface regarde à l'opposé (autre face d'une lame mince) ne compte pas
var rlfDos = (nf, v, j) => nf && v && nf.x * v[j] + nf.y * v[j + 1] + nf.z * v[j + 2] < -0.3;
function rlfS1(r, p, tol, nf) {
  if (r.ech) {
    let d = 1 / 0,
      e = r.ech;
    for (let j = 0; j < e.length; j += 3) {
      if (rlfDos(nf, r.en, j)) continue;
      let x = e[j] - p.x,
        y = e[j + 1] - p.y,
        z = e[j + 2] - p.z;
      d = Math.min(d, x * x + y * y + z * z);
    }
    return Math.sqrt(d) / (r.largeur / 2 + tol);
  }
  let s = 1 / 0;
  for (let [i, q] of r.spheres.entries()) {
    if (!rlfDos(nf, r.normales && r.normales[i], 0)) s = Math.min(s, Math.hypot(q[0] - p.x, q[1] - p.y, q[2] - p.z) / (q[3] + tol));
  }
  return s;
}
function rlfPick(o, p, tol, nf) {
  let top = (k) => {
      let vu = new Set([k]);
      for (let q; (q = o.reliefs[k].parent) && o.reliefs[q] && !vu.has(q);) vu.add((k = q));
      return k;
    },
    G = new Map(),
    best = null,
    sub = null;
  for (let [k, r] of Object.entries(o.reliefs)) {
    let t = top(k);
    if (!G.has(t)) G.set(t, []);
    G.get(t).push([k, r]);
  }
  for (let [t, L] of G) {
    let s = 1 / 0;
    for (let [k, r] of L) s = Math.min(s, rlfScore(r, p, k === t ? tol : tol / 2, nf));
    if (s <= 1 && (!best || s < best.s))
      best = {
        t,
        L,
        s,
      };
  }
  if (!best) return null;
  for (let [k, r] of best.L) {
    if (k === best.t) continue;
    let s = rlfScore(r, p, tol / 2, nf);
    if (s <= 1 && (!sub || s < sub.s))
      sub = {
        r,
        s,
      };
  }
  let n = o.reliefs[best.t].nom;
  return sub ? n + " — " + sub.r.nom : n;
}
// Point de vol du bouton de fiche : parmi tous les reliefs de ce nom (copie miroir « ~ » comprise), leurs
// éléments (vertèbres, côtes…) et leurs sphères, le point sur le maillage sélectionné, ou au plus près (distance
// à un échantillon de ses sommets, repère monde). Courbe : le point au 1/6 s'il est aussi sur l'os, sinon son
// point le plus proche. À une articulation (base d'une phalange contre la trochlée de la précédente), parmi les
// points à 3 mm près, le premier qui est plus près de cet os que des autres os portant ce relief. Renvoie le
// point (monde), ramené sur la surface de l'os (une sphère posée au milieu d'une tête ou d'un trou n'y est pas), la
// normale de l'os à cet endroit et le relief.
// Échantillon (~1500) des sommets d'une structure, repère monde, et distance d'un point à cet échantillon.
function rlfE(s) {
  let m = s.meshes[0],
    P = m.geometry.attributes.position,
    I = m.geometry.index.array,
    V = [],
    v = new Vector3(),
    k = Math.max(1, Math.floor(I.length / 1500));
  m.updateMatrixWorld();
  for (let i = 0; i < I.length; i += k) V.push(v.fromBufferAttribute(P, I[i]).applyMatrix4(m.matrixWorld).toArray());
  return V;
}
function rlfD(p, V) {
  let d = 1 / 0;
  for (let q of V) d = Math.min(d, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2);
  return Math.sqrt(d);
}
// Un relief de ce nom a-t-il un point (échantillon de courbe, ou sphère moins son rayon) à moins de 8 mm de l'os ?
// Sans aucun point, on le garde. Boîte de l'échantillon élargie de 8 mm en préfiltre.
function rlfLa(o, nom, V, sx) {
  let lo = [0, 1, 2].map((i) => Math.min(...V.map((q) => q[i])) - 0.008),
    hi = [0, 1, 2].map((i) => Math.max(...V.map((q) => q[i])) + 0.008),
    n = 0,
    ok = (p, r) => {
      n++;
      p = [p[0] * sx, p[1], p[2]];
      return p.every((x, i) => x >= lo[i] - r && x <= hi[i] + r) && rlfD(p, V) - r < 0.008;
    };
  for (let r of Object.values(o.reliefs)) {
    if (r.nom !== nom) continue;
    for (let e of r.el) {
      if (e.ech) {
        for (let j = 0; j < e.ech.length; j += 3) if (ok(e.ech.slice(j, j + 3), 0)) return true;
      } else for (let q of e.spheres || []) if (ok(q, q[3] || 0)) return true;
    }
  }
  return !n;
}
function rlfVol(o, nom, st, sx, mp) {
  let E = rlfE,
    D = rlfD,
    V = E(st),
    W = (p) => [p[0] * sx, p[1], p[2]],
    K = [],
    set = (c) => {
      let g = st.meshes[0].geometry;
      if (!g.boundsTree) computeBoundsTree.call(g);
      if (c) c.p = g.boundsTree.closestPointToPoint(new Vector3().fromArray(c.p)).point.toArray();
      return c;
    };
  for (let r of Object.values(o.reliefs)) {
    if (r.nom !== nom) continue;
    for (let e of r.el) {
      if (e.ech) {
        let n = e.ech.length / 3,
          s = Math.max(1, Math.floor(n / 24)),
          L = [];
        for (let j = 0; j < n; j += s) L.push(W(e.ech.slice(j * 3, j * 3 + 3)));
        let k = Math.floor(n / 6),
          f = W(e.ech.slice(k * 3, k * 3 + 3)),
          ds = L.map((p) => D(p, V)),
          i = ds.indexOf(Math.min(...ds)),
          d6 = D(f, V);
        K.push(
          d6 <= ds[i] + 0.002
            ? {
                d: d6,
                p: f,
                n: e.en && W(e.en.slice(k * 3, k * 3 + 3)),
                r,
              }
            : {
                d: ds[i],
                p: L[i],
                n: e.en && W(e.en.slice(i * s * 3, i * s * 3 + 3)),
                r,
              },
        );
      } else
        {
          // The spheres of a process go from its root to its tip: the middle one of those on this bone.
          let ds = e.spheres.map((q) => D(W(q), V)),
            d = Math.min(...ds),
            on = [...ds.keys()].filter((i) => ds[i] <= d + 0.006),
            i = on[on.length >> 1];
          K.push({
            d,
            p: W(e.spheres[i]),
            n: e.normales && W(e.normales[i]),
            r,
          });
        }
    }
  }
  K.sort((a, b) => a.d - b.d);
  let A = K.filter((c) => c.d <= K[0].d + 0.003);
  if (A.length > 1) {
    let O = structures
      .filter((s) => s !== st && s.meshes.length && mp.get(s.id) && Object.values(mp.get(s.id).reliefs).some((r) => r.nom === nom))
      .map(E);
    return set(A.find((c) => O.every((V) => c.d <= D(c.p, V))) || K[0]);
  }
  return set(K[0]);
}
var rlfCap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// n : normale de l'os au point ; un relief caché fait tourner la vue vers elle.
function rlfShow(nom, p, go, n) {
  markedLandmark = {
    p,
  };
  landmarkMarker.visible = true;
  $("#mark").textContent = rlfCap(nom);
  $("#mark").hidden = false;
  if (go) {
    let at = new Vector3().fromArray(p),
      { dir, clear } = rlfView(at, n);
    flyTo(at, 0.05, dir);
    // The dot is drawn over what hides it: say so.
    if (!clear) toast("Caché derrière d'autres structures : touchez « Isoler » pour le voir.", 5000);
  }
  requestRender();
}
// From where to look at a point: as now if nothing hides it, else turned towards the side the bone faces there (n), halfway or fully.
function rlfView(at, n) {
  let now = camera.position.clone().sub(controls.target).normalize(),
    far = fitDistance(0.05) * 1.15,
    tries = [now],
    ms = [];
  if (n) {
    let d = new Vector3().fromArray(n).normalize();
    // Never straight from above or below, where the view has no upright.
    if (Math.hypot(d.x, d.z) < 0.4) d.add(new Vector3(now.x, 0, now.z || 0.01).normalize().multiplyScalar(0.5)).normalize();
    let half = d.clone().add(now);
    if (half.length() > 0.2) tries.push(half.normalize());
    tries.push(d);
  }
  for (let l of layers)
    if (l.on && l.state === "on") for (let m of l.meshes) if (isPickable(m.userData.st) && !isGhosted(m.userData.st)) ms.push(m);
  for (let dir of tries) {
    // focusPoint, not firstHit: no raycast tree is built for the meshes the ray enters.
    let eye = at.clone().addScaledVector(dir, far);
    raycaster.set(eye, dir.clone().negate());
    let h = focusPoint(ms);
    if (!h || h.distanceTo(eye) > far - 0.004) return { dir, clear: true };
  }
  return { dir: tries.at(-1), clear: false };
}
async function rlfOs(st, hit, tch) {
  let [m, { relief: same }] = await Promise.all([rlfLoad(), landmarkLoad()]),
    o = m.get(st.id);
  if (!o || selected !== st) return;
  let sx = /\.r$/.test(st.id) ? -1 : 1;
  if (hit) {
    let nf = pickStructure.nrm,
      n = rlfPick(
        o,
        {
          x: hit.x * sx,
          y: hit.y,
          z: hit.z,
        },
        tch ? 0.004 : 0.002,
        nf && {
          x: nf.x * sx,
          y: nf.y,
          z: nf.z,
        },
      );
    if (n) rlfShow(n, hit.toArray(), false);
  }
  let V = rlfE(st),
    L = [...new Map(Object.values(o.reliefs).map((r) => [r.nom, r])).values()].filter((r) => rlfLa(o, r.nom, V, sx));
  $("#sheetBody").append(createEl("h3", "", `Reliefs (${L.length})`));
  let d = createEl("div", "links"),
    lms = landmarksByStruct.get(st.i) || [];
  for (let r of L) {
    let b = createEl("button", "link", rlfCap(r.nom)),
      // The landmark that is this relief, for its fiche: the one of the same name first.
      all = lms.filter((l) => same[names[l.n][0]] === r.nom),
      lm = all.find((l) => names[l.n].some((x) => x && fold(x) === fold(r.nom))) || all[0];
    b.onclick = () => {
      let p = r.parent && o.reliefs[r.parent],
        label = p ? p.nom + " — " + r.nom : r.nom;
      if (lm) return void showLandmark(lm, label);
      $("#sheetBody .lmcard")?.remove();
      landmarkShown = null;
      let f = rlfVol(o, r.nom, st, sx, m);
      rlfShow(label, f.p, true, f.n);
    };
    d.append(b);
  }
  $("#sheetBody").append(d);
}

// ---- Structure sheet (fillSheet): layer chip, breadcrumbs, fiche from facts.json, landmarks, description.
// ---- Landmarks. Their positions in data/index.json are those of the labels of the source drawings, up to 7 cm off the bone.
// data/reperes.json (checked by outils/reperes.mjs) says where a landmark can be shown: « relief », the relief of data/reliefs-geo that is
// the same thing, or « point », its own position when it is on the structure. Any other shows the whole structure without a point, and
// says so. The fiche of a landmark goes on top of the sheet of its structure.
var landmarkData = null,
  landmarkShown = null;
function landmarkLoad() {
  return (landmarkData ||= fetch("data/reperes.json")
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .catch(() => ((landmarkData = null), { relief: {}, point: [] })));
}
// Where to show a landmark: {p, n}, or null when the place is not known.
async function landmarkPlace(lm) {
  let { relief, point } = await landmarkLoad(),
    en = names[lm.n][0],
    st = structures[lm.t];
  if (point.includes(en)) return { p: lm.p };
  if (!relief[en]) return null;
  let m = await rlfLoad(),
    o = m.get(st.id);
  return (o && rlfVol(o, relief[en], st, st.side === 2 ? -1 : 1, m)) || null;
}
// label: the name of the relief, when it was opened from the list of reliefs.
async function showLandmark(lm, label = displayName(lm.n)) {
  let st = structures[lm.t],
    note = landmarkCard(lm, label);
  landmarkShown = lm;
  markedLandmark = null;
  landmarkMarker.visible = false;
  $("#mark").hidden = true;
  requestRender();
  let f = await landmarkPlace(lm);
  if (selected !== st || landmarkShown !== lm) return;
  if (f) return rlfShow(label, f.p, true, f.n);
  note.hidden = false;
  toast(`${rlfCap(label)} : emplacement exact non indiqué.`, 4000);
  frameStructures(st);
}
// Name, note and fiche of the landmark; returns the note, shown only when there is no point.
function landmarkCard(lm, label) {
  let st = structures[lm.t],
    layer = layers[st.sys],
    card = createEl("div", "lmcard"),
    note = createEl("p", "", `Emplacement exact non indiqué dans l'atlas. Structure montrée en entier : ${structureLabel(st)}.`),
    fiche = createEl("div", "fiche"),
    la = names[lm.n][2];
  $("#sheetBody .lmcard")?.remove();
  note.hidden = true;
  card.append(createEl("h4", "", rlfCap(label)));
  if (la) card.append(createEl("p", "la", la));
  card.append(note, fiche);
  $("#sheetBody").prepend(card);
  $("#sheet").scrollTop = 0;
  showFiche(fiche, [layer], names[lm.n][0], "h3");
  return note;
}
function structureLink(i, t) {
  let e = structsByEnglishName.get(i);
  if (!e) return createEl("span", "link", FICHE_LINKS_FR[i] || i);
  let n = e.find((r) => r.side === t) || e[0],
    s = createEl("button", "link", displayName(n.n));
  s.onclick = () =>
    selectStructure(n, {
      focus: true,
    });
  return s;
}
function fillFicheList(i, t, e) {
  for (let [n, s] of Object.entries(t)) {
    if (s == null || s === "" || (Array.isArray(s) && !s.length)) continue;
    i.append(createEl("dt", "", FICHE_LABELS[n] || n));
    let r = createEl("dd");
    if (Array.isArray(s)) {
      if (
        s.every((a) => typeof a == "string" && structsByEnglishName.has(a)) ||
        n === "nerves" ||
        n === "arteries" ||
        n === "branches" ||
        n === "articulates"
      ) {
        r.className = "links";
        for (let a of s) r.append(structureLink(String(a), e));
      } else r.textContent = s.join(" ; ");
    } else r.textContent = String(s);
    i.append(r);
  }
}
var descCache = {};
function loadDescriptions(i) {
  if (i === "femme") return Promise.resolve({}); // the female pelvis has sheets only, no Wikipedia text
  if (!descCache[i])
    descCache[i] = fetch(`data/desc/${i}.json`)
      .then((t) => (t.ok ? t.json() : Promise.reject(t.status)))
      .catch(() => (delete descCache[i], {})); // asked again at the next sheet
  return descCache[i];
}
function fillSheet(i) {
  requestRender();
  let [t, e, n] = names[i.n],
    s = layers[i.sys];
  $("#sheet").hidden = false;
  $("#sheet").scrollTop = $("#sheetBody").scrollTop = 0;
  $("#sName").textContent = structureLabel(i);
  let r = $("#sSub");
  r.textContent = "";
  if (n) r.append(createEl("i", "", n), " \xB7 ");
  r.append(e ? t : "Nom fran\xE7ais indisponible");
  sheetActions(false);
  $("#aOther").hidden = !i.side;
  let o = $("#sheetBody");
  o.textContent = "";
  let a = createEl("span", "chip"),
    c = createEl("span", "dot");
  c.style.setProperty("--c", LAYER_COLORS[s.key]);
  a.append(c, s.fr);
  o.append(a);
  if (i.grp >= 0) o.append(groupCrumbs(groupPath(i.grp)));
  neuroSheet(o, i);
  femaleSheet(o, i);
  let u = [];
  if (facts.muscles[t]) u.push(facts.muscles[t]);
  for (let d of Object.keys(facts.rel)) {
    if (facts.rel[d][t]) u.push(facts.rel[d][t]);
  }
  let box = createEl("div", "fiche"),
    factsTitle = u.length ? createEl("h3", "", "Fiche") : null;
  o.append(box);
  showFiche(box, [s], t, "h3", factsTitle);
  if (u.length) {
    let d = createEl("dl");
    for (let g of u) fillFicheList(d, g, i.side);
    o.append(factsTitle, d);
  }
  let h = landmarksByStruct.get(i.i);
  if (h) {
    o.append(createEl("h3", "", `Rep\xE8res (${h.length})`));
    let d = createEl("div", "links");
    for (let g of h) {
      let _ = createEl("button", "link", displayName(g.n));
      _.onclick = () => showLandmark(g);
      d.append(_);
    }
    o.append(d);
  }
  let f = createEl("div");
  o.append(f);
  loadDescriptions(s.desc || s.key).then((d) => {
    if (selected !== i) return;
    let g = d[t];
    if (!g) return;
    appendDescription(f, g);
  });
}

// Description text of data/desc (Wikipédia), folded: title line dropped, == headings == as h4.
function appendDescription(f, g) {
  let box = createEl("details", "wiki"),
    text = createEl("div");
  text.lang = "en";
  box.append(createEl("summary", "", "Texte Wikipédia (en anglais)"), text);
  f.append(box);
  let _ = g
    .split(
      `
`,
    )
    .map((m) => m.trim())
    .filter(Boolean);
  if (_[0] && _[0] === _[0].toUpperCase()) _.shift();
  for (let m of _) {
    let p = m.match(/^=+\s*(.+?)\s*=+$/);
    text.append(p ? createEl("h4", "", p[1]) : createEl("p", "", m));
  }
}

// ---- Fiches en français (data/fiches/<desc>.json, assembled by outils/fiches.mjs): {English name: {s, r, f, v, c}}. Loaded only
// when a sheet or a muscle card opens; a missing file or name leaves the panel as it was.
const FICHE_FR_FIELDS = [
  ["s", "Situation"],
  ["r", "Rapports"],
  ["f", "Fonction"],
  ["v", "Vascularisation et innervation"],
  ["c", "En clinique"],
];
// Nerves and arteries listed in facts.json that the atlas has no structure for.
const FICHE_LINKS_FR = {
  "Ansa cervicalis": "Anse cervicale",
  "Anterior interosseous artery": "Artère interosseuse antérieure",
  "Anterior rami of spinal nerves": "Rameaux antérieurs des nerfs spinaux",
  "Inferior gluteal nerve": "Nerf glutéal inférieur",
  "Inferior rectal artery": "Artère rectale inférieure",
  "Lingual artery": "Artère linguale",
  "Nerve to levator ani": "Nerf du muscle élévateur de l'anus",
  "Nerve to obturator internus": "Nerf du muscle obturateur interne",
  "Phrenic nerve": "Nerf phrénique",
  "Posterior auricular artery": "Artère auriculaire postérieure",
  "Posterior rami of spinal nerves": "Rameaux postérieurs des nerfs spinaux",
  "Radial recurrent artery": "Artère récurrente radiale",
  "Subcostal nerve": "Nerf subcostal",
  "Suboccipital nerve": "Nerf sous-occipital",
  "Superior laryngeal artery": "Artère laryngée supérieure",
  "Superior thyroid artery": "Artère thyroïdienne supérieure",
  "Sural arteries": "Artères surales",
};
var ficheFrCache = {};
function loadFiches(d) {
  if (!ficheFrCache[d])
    ficheFrCache[d] = fetch(`data/fiches/${d}.json`)
      .then((t) => (t.ok ? t.json() : Promise.reject(t.status)))
      .catch(() => (delete ficheFrCache[d], {}));
  return ficheFrCache[d];
}
// Fills box with the fiche of an English name, from the first desc file of the layers that has it. factsTitle, the heading of the
// facts.json table that follows, then changes so that only one block is called « Fiche ».
function showFiche(box, lays, en, heading, factsTitle) {
  Promise.all(lays.map((l) => loadFiches(l.desc || l.key))).then((all) => {
    let f = all.map((x) => x[en] || x[en.replace(/^\((.*)\)$/, "$1")]).find(Boolean);
    if (!f) return;
    box.append(createEl(heading, "", "Fiche"));
    for (let [k, label] of FICHE_FR_FIELDS) if (f[k]) box.append(createEl("h5", "", label), createEl("p", "", f[k]));
    box.append(createEl("p", "en", lays.some((l) => l.key === "female") ? "Fiche rédigée par IA, à vérifier dans un ouvrage d'anatomie en cas de doute." : "Fiche rédigée par IA d'après Wikipédia (CC BY-SA) et le cours, à vérifier en cas de doute."));
    if (factsTitle) {
      factsTitle.textContent = "En résumé";
      factsTitle.hidden = false;
    }
  });
}

// ---- Groups of the hierarchy (atlasIndex.groups) as one selection. A group stands for every structure below it, in every layer but
// the region and reference outlines. Selecting one loads the layers it needs (as selectStructure does), highlights its shown
// structures (setHighlight with a group), frames them and opens a group sheet: names, path (clickable, like the breadcrumbs of a
// structure sheet), description, count and the list of its structures, each opening its own sheet. The sheet's buttons isolate the
// group (through hideStructures, so Annuler works), fade the rest (fadeOthers, through isSelectedPart), frame it, and « Réafficher »
// brings back what the last isolation hid (lastIsolation, one batch of undoStack; also after isolating a structure). A group with no
// structure is never offered.
var groupMembersCache = null,
  selectedGroup = null,
  lastIsolation = null;
function groupMembers(g) {
  if (!groupMembersCache) {
    let G = atlasIndex.groups;
    groupMembersCache = G.map(() => []);
    for (let st of structures) {
      if (/^(regions|reference)$/.test(layers[st.sys].key)) continue;
      for (let k = st.grp; k >= 0; k = G[k][1]) groupMembersCache[k].push(st);
    }
  }
  return groupMembersCache[g];
}
// Group indices from the root down to g.
function groupPath(g) {
  let path = [];
  for (let k = g; k >= 0; k = atlasIndex.groups[k][1]) path.unshift(k);
  return path;
}
// Breadcrumbs: the closest five levels, each a button that selects its group.
function groupCrumbs(path) {
  let p = createEl("p", "crumbs");
  path.slice(-5).forEach((k, j) => {
    if (j) p.append(" \u203A ");
    let b = createEl("button", "", displayName(atlasIndex.groups[k][0]));
    b.title = "Sélectionner tout le groupe";
    b.onclick = () => selectGroup(k, { focus: true });
    p.append(b);
  });
  return p;
}
async function selectGroup(g, opts = {}) {
  let members = groupMembers(g);
  if (!members.length) return;
  await openTogether(members, { g });
  fillGroupSheet(g);
  if (opts.focus) frameGroup(members);
}
// Several structures chosen together: their layers opened, all of them lit. what goes into selectedGroup.
async function openTogether(members, what) {
  if (members.every(isFemale)) {
    if (!brainSaved?.female && !(await toggleFemale())) return;
    members.forEach(studyAdd);
  } else if (brainKeep && !members.every((s) => brainKeep.has(s) || studyAdd(s))) leaveBrain();
  let sys = new Set(members.map((s) => s.sys)),
    need = [...sys].map((k) => layers[k]).filter((l) => !l.on || l.state !== "on");
  if (need.length) {
    toast(`Chargement : ${need.map((l) => l.fr).join(", ")}\u2026`, 6e4);
    try {
      await Promise.all(need.map((l) => setLayer(l, true)));
    } catch {
      return; // loadLayer has said it, and its message must stay
    }
    toast("");
  }
  markedLandmark = null;
  landmarkMarker.visible = false;
  $("#mark").hidden = true;
  setHighlight(null, { ...what, members: new Set(members), sys });
}
// ---- Places of data/recherche.json (carpal tunnel, arteries of the leg…): a text and the structures found there, on the left side. What is
// not of the place is faded, else it would hide it; placeFaded: until the sheet is closed or something else is searched.
var placeFaded = false;
function placeUnfade() {
  if (!placeFaded) return;
  placeFaded = false;
  if (!fadeOthers) return;
  fadeOthers = false;
  $("#aFade").setAttribute("aria-pressed", false);
  markAllChunksDirty();
  updateHiddenChip();
}
async function selectPlace(p) {
  await openTogether(p.sts, { g: null, place: p });
  toast("");
  placeFaded ||= !fadeOthers;
  fadeOthers = true;
  markAllChunksDirty();
  requestRender();
  $("#sheet").hidden = false;
  $("#sName").textContent = p.fr;
  $("#sSub").textContent = "";
  sheetActions(true);
  let o = $("#sheetBody");
  o.textContent = "";
  o.append(createEl("span", "chip", "R\xE9gion"));
  if (p.note) o.append(createEl("p", "", p.note));
  o.append(createEl("h3", "", `${p.note ? "Structures \xE0 voir" : "Structures principales"} (${p.sts.length})`));
  memberList(o, p.sts);
  placeFrame(p);
}
function placeFrame(p) {
  let all = unionBoxes(p.sts),
    box = p.frame && unionBoxes(p.frame);
  // A region: what its structures take up inside its box (the vessels go on beyond).
  if (p.box) box = new Box3(new Vector3(p.box[0], p.box[2], p.box[4]), new Vector3(p.box[1], p.box[3], p.box[5])).intersect(all);
  if (box.isEmpty()) box = all;
  let ball = box.getBoundingSphere(new Sphere());
  if (!p.relief) return flyTo(ball.center, Math.max(ball.radius, 0.03) * 1.2, new Vector3().fromArray(p.vue).normalize());
  // A hole of a bone: the point of its relief.
  let st = p.frame[0],
    now = selectedGroup;
  rlfLoad().then((m) => {
    let o = m.get(st.id),
      f = o && rlfVol(o, p.relief[1], st, st.side === 2 ? -1 : 1, m);
    if (selectedGroup !== now) return;
    if (f) rlfShow(p.fr, f.p, true, f.n);
    else frameStructures(st);
  });
}
// The structures of these English names, left side or median, without the muscle attachments; a muscle modelled by its heads gives them.
function namedStructures(list) {
  let out = [];
  for (let en of list) {
    let some = structures.filter((s) => s.side !== 2 && names[s.n][0] === en && layers[s.sys].key !== "insertions");
    if (!some.length) {
      let g = atlasIndex.groups.findIndex(([n]) => names[n][0] === en);
      if (g >= 0) some = groupMembers(g).filter((s) => s.side !== 2 && layers[s.sys].key !== "insertions");
    }
    if (!some.length) {
      let end = " of " + en.toLowerCase().replace(/ muscle$/, "");
      some = structures.filter((s) => {
        let n = names[s.n][0].toLowerCase().replace(/ muscle$/, "");
        return s.side !== 2 && layers[s.sys].key === "muscular" && n.endsWith(end) && /^(.* )?(head|part) of /.test(n);
      });
    }
    out.push(...some);
  }
  return [...new Set(out)];
}
// Seen from the side, a left+right group spans the whole chest: frame only the side facing the camera.
function frameGroup(members) {
  let d = camera.position.clone().sub(controls.target),
    near = d.x > 0 ? 1 : 2,
    one = members.filter((s) => s.side !== 3 - near);
  frameStructures(Math.abs(d.x) > Math.abs(d.z) && one.length ? one : members);
}
// The sheet's buttons for a structure or a group: no Masquer nor Autre côté for a group, Centrer becomes Cadrer.
function sheetActions(group) {
  $("#actions").hidden = false;
  $("#aHide").hidden = group;
  if (group) $("#aOther").hidden = true;
  $("#aIsolate").title = group ? "Masquer tout ce qui n'est pas dans le groupe" : "Masquer tout le reste";
  $("#aFocus").querySelector("span").textContent = group ? "Cadrer" : "Centrer";
  $("#aFocus").title = group ? "Cadrer le groupe" : "Centrer la vue sur cette structure";
  $("#aFade").setAttribute("aria-pressed", fadeOthers);
  updateHiddenChip();
}
function fillGroupSheet(g) {
  requestRender();
  let [en, fr, la] = names[atlasIndex.groups[g][0]],
    members = groupMembers(g);
  $("#sheet").hidden = false;
  $("#sheet").scrollTop = $("#sheetBody").scrollTop = 0;
  $("#sName").textContent = fr || en;
  let sub = $("#sSub");
  sub.textContent = "";
  if (la) sub.append(createEl("i", "", la), " \xB7 ");
  sub.append(fr ? en : "Nom fran\xE7ais indisponible");
  sheetActions(true);
  let o = $("#sheetBody");
  o.textContent = "";
  o.append(createEl("span", "chip", "Groupe"));
  let path = groupPath(g);
  if (path.length > 1) o.append(groupCrumbs(path.slice(0, -1)));
  let lays = [...new Set(members.map((s) => layers[s.sys]))];
  o.append(createEl("p", "gcount", `${members.length} structure${members.length > 1 ? "s" : ""} \xB7 ${lays.map((l) => l.fr).join(", ")}`));
  let box = createEl("div", "fiche"),
    desc = createEl("div");
  o.append(box, desc);
  showFiche(box, lays, en, "h3");
  Promise.all(lays.map((l) => loadDescriptions(l.desc || l.key))).then((all) => {
    let d = all.map((x) => x[en]).find(Boolean);
    if (d && selectedGroup && selectedGroup.g === g) appendDescription(desc, d);
  });
  o.append(createEl("h3", "", `Structures incluses (${members.length})`));
  memberList(o, members);
}
function memberList(o, members) {
  let list = createEl("div", "glist"),
    rows = members
      .map((st) => {
        let b = createEl("button", "gitem", structureLabel(st));
        b.append(createEl("small", "", layers[st.sys].fr));
        b.dataset.k = fold(structureLabel(st) + " " + names[st.n].join(" "));
        b.onclick = () => selectStructure(st, { focus: true });
        return b;
      })
      .sort((a, b) => a.textContent.localeCompare(b.textContent, "fr"));
  if (rows.length > 12) {
    let q = createEl("input", "gfilter");
    q.type = "search";
    q.placeholder = "Filtrer la liste\u2026";
    q.setAttribute("aria-label", "Filtrer les structures du groupe");
    q.oninput = () => {
      let w = fold(q.value.trim()).split(/\s+/).filter(Boolean);
      for (let b of rows) b.hidden = !w.every((x) => b.dataset.k.includes(x));
    };
    o.append(q);
  }
  list.append(...rows);
  o.append(list);
}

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
  let s = motion.on ? motionIntersect(e) : raycaster.intersectObjects(e, false);
  if (cut) s = s.filter((q) => renderer.clippingPlanes[0].distanceToPoint(q.point) >= 0);
  return s.length
    ? s.find((r) => !isGhosted(r.object.userData.st) && !p2Thru(r.object.userData.st)) ||
        s.find((r) => !isGhosted(r.object.userData.st)) ||
        s[0]
    : null;
}
var xm = (i) => THIN_LAYERS.has(layers[i.object.userData.st.sys].key);
function pickStructure(i, t, e) {
  let c = cut && cutPick(i, t);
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
var tapStart = null,
  pointersDown = 0;
// A finger whose end was never announced (page left during a gesture) must not count for ever: it would hold the still image and undo the taps.
document.addEventListener("visibilitychange", () => (pointersDown = 0));
canvas.addEventListener("pointerdown", (i) => {
  if (i.isPrimary && i.pointerType === "touch") pointersDown = 0; // the first finger of a gesture
  pointersDown++;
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
  if (((pointersDown = Math.max(0, pointersDown - 1)), !tapStart || i.type !== "pointerup")) {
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
    motionTap(n);
    return;
  }
  if (masteryKeep) {
    masteryTap(n);
    return;
  }
  if (cases.on) {
    caseTap(n, i);
    return;
  }
  if (topo.saved) {
    topo.module.touched(n && names[n.n][0]);
    return;
  }
  if (quizState.on) {
    if (quizState.mode === "find") answerFind(qThru(i.clientX, i.clientY) || n);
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

// ---- Toast, overlays and the layer list.
var ym;
function toast(i, t = 2600) {
  let e = $("#toast");
  clearTimeout(ym);
  e.hidden = !i;
  e.textContent = i;
  if (i)
    ym = setTimeout(() => {
      e.hidden = true;
    }, t);
}
function closeOverlays(i) {
  for (let [t, e] of [
    ["#layers", "#btnLayers"],
    ["#quizMenu", "#btnQuiz"],
    ["#results", null],
  ]) {
    if (t !== i) {
      $(t).hidden = true;
      if (e) $(e).setAttribute("aria-expanded", "false");
    }
  }
}
function toggleOverlay(i, t) {
  let e = $(i).hidden;
  closeOverlays();
  $(i).hidden = !e;
  $(t).setAttribute("aria-expanded", e);
}
// Names short enough for a tile; the full name, the count and the size are in its title.
const LAYER_SHORT = {
  joints: "Articulations",
  insertions: "Insertions",
  fascia: "Fascias",
  lymphoid: "Lymphatique",
  nervous: "Nerfs et cerveau",
  regions: "Régions",
  reference: "Plans et axes",
};
// ---- Change of quality: the page is loaded again, and what was open comes back (layers, transparency, hidden structures, camera).
// Kept in this tab only, read once: a page that is reopened, or that a phone has stopped, starts from the skeleton as usual.
const RESUME_KEY = "atlas-reprise";
function resumeKeep() {
  studyEnter(); // a mode gives back the layers and the view it had borrowed
  let keys = (f) => layers.filter(f).map((l) => l.key);
  try {
    sessionStorage.setItem(
      RESUME_KEY,
      JSON.stringify({
        on: keys((l) => l.on),
        xray: keys((l) => l.xray),
        fascia: $("#layerList .op")?.value,
        hidden: structures.filter((s) => s.hidden).map((s) => s.id),
        target: (cameraTween ? cameraTween.toT : controls.target).toArray(),
        eye: (cameraTween ? cameraTween.toP : camera.position).toArray(),
      }),
    );
  } catch {}
}
function resumeRead() {
  try {
    let r = JSON.parse(sessionStorage.getItem(RESUME_KEY));
    sessionStorage.removeItem(RESUME_KEY);
    return r;
  } catch {
    return null;
  }
}
// Before the skeleton: what the first image must already show.
function resumeView(r) {
  for (let id of r.hidden) if (structById.has(id)) structById.get(id).hidden = true;
  for (let l of layers) if (r.xray.includes(l.key)) l.input.parentNode.querySelector(".xr").click();
  let op = $("#layerList .op");
  if (op && r.fascia) {
    op.value = r.fascia;
    op.oninput();
  }
  camGo(new Vector3().fromArray(r.target), new Vector3().fromArray(r.eye), true);
}
// After it: the other layers, together, as if they had been tapped.
async function resumeLayers(r) {
  updateHiddenChip();
  let more = layers.filter((l) => l !== layers[0] && r.on.includes(l.key));
  if (more.length) toast("Chargement de vos couches\u2026", 6e4);
  let done = await Promise.allSettled(more.map((l) => setLayer(l, true, true)));
  if (!r.on.includes(layers[0].key)) setLayer(layers[0], false);
  toast(done.some((d) => d.status === "rejected") ? "Une couche n'a pas pu \xEAtre recharg\xE9e. Touchez-la pour r\xE9essayer." : "", 4e3);
}

function buildLayerList() {
  let i = $("#layerList");
  for (let t of layers) {
    let e = createEl("div", "layer"),
      n = createEl("span", "dot");
    e.style.setProperty("--c", LAYER_COLORS[t.key]);
    let s = createEl("label", "lname", LAYER_SHORT[t.key] || t.fr),
      r = (t.bytes.reduce((c, l) => c + l, 0) / 1e6).toFixed(1).replace(".", ",");
    let o = createEl("button", "xr");
    o.innerHTML = '<svg class="ic"><use href="#i-fade"/></svg>';
    o.title = "Rendre transparent";
    o.setAttribute("aria-label", `${t.fr} : rendre transparent`);
    o.setAttribute("aria-pressed", "false");
    o.onclick = () => {
      t.xray = !t.xray;
      o.setAttribute("aria-pressed", t.xray);
      markAllChunksDirty();
    };
    let a = createEl("input");
    a.type = "checkbox";
    a.id = "layer-" + t.key;
    a.title = `${t.fr} \xB7 ${t.n} structures \xB7 ${r} Mo${t.shared ? " partag\xE9s entre art\xE8res, veines et c\u0153ur" : ""}`;
    s.htmlFor = a.id;
    a.onchange = () => {
      let v = a.checked;
      if (v) leaveBrain();
      setLayer(t, v, true).catch(() => {});
    };
    t.input = a;
    t.bar = createEl("span", "bar");
    e.append(n, s, o, a, t.bar);
    if (t.key === "fascia") p2Slider(e);
    if (t.key !== "female") i.append(e); // opened by its mode only
  }
}

// ---- Search (renderSearch).
var searchSystem = -1;
// Last results opened, on this device: "kind|English name" (indices move from one version of the data to the next).
const RECENT_KEY = "atlas-recherches",
  recentId = (a) => (a.place ? "p|" + a.place.fr : recentName(a)),
  recentName = (a) => (a.g != null ? "g" : a.lm ? "l" : layers[a.sys].key) + "|" + names[a.n][0];
function recentList() {
  try {
    let r = JSON.parse(localStorage.getItem(RECENT_KEY));
    return Array.isArray(r) ? r : [];
  } catch {
    return [];
  }
}
function recentAdd(a) {
  let id = recentId(a);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...recentList().filter((x) => x !== id)].slice(0, 5)));
  } catch {}
}
// What finds the results (recherche.js) and its words (data/recherche.json), read when the search field is first used.
var searchFind = null,
  searchAsked = null;
function searchLoad() {
  let words = () => fetch("data/recherche.json").then((r) => (r.ok ? r.json() : Promise.reject()));
  return (searchAsked ||= Promise.all([import("./recherche.js"), words()])
    .then(([{ searchTool, regionPlaces }, data]) => {
      let places = data.lieux.map((l) => {
        let frame = namedStructures(l.relief ? [l.relief[0]] : l.cadre || []);
        return { ...l, frame, sts: [...new Set([...namedStructures(l.n), ...frame])] };
      });
      if (course) places.push(...regionPlaces(data, course.exam, namedStructures, (s) => layers[s.sys].key));
      for (let place of places) {
        let { fr, sts } = place;
        searchEntries.push({ place, sts, count: sts.length, sysSet: new Set(sts.map((s) => s.sys)), f: fold(fr), k: fold(fr) });
      }
      searchFind = searchTool(
        searchEntries.map((a) => {
          let p = a.place,
            kind = p ? "place" : a.g != null ? "group" : a.lm ? "landmark" : layers[a.sys].key === "insertions" ? "insertion" : "part";
          // « Canal ulnaire (loge de Guyon) » answers to both its names.
          let all = p ? [p.fr, ...p.fr.split(/ \(|\)/), ...(p.aussi || [])] : names[a.n];
          return { a, kind, names: all, fr: p ? p.fr : displayName(a.n), more: a.pk, count: a.count };
        }),
        data,
      );
    })
    .catch(() => {
      searchAsked = null;
    }));
}
// One result: a place, a group, a landmark or a structure.
function searchRow(a) {
  let [c, l, u] = a.place ? ["", a.place.fr, a.place.note ? "" : "structures principales"] : names[a.n],
    h = createEl("button", "res"),
    f = createEl("span", "", l || c),
    grp = a.g != null,
    kind = a.place
      ? "r\xE9gion"
      : grp
        ? `groupe \xB7 ${a.count} structure${a.count > 1 ? "s" : ""}`
        : (a.lm ? "rep\xE8re \xB7 " : "") + layers[a.sys].fr;
  f.append(createEl("small", "", u || (l ? c : "")));
  h.append(f, createEl("span", "tag", kind));
  h.onclick = async () => {
    recentAdd(a);
    closeOverlays();
    placeUnfade();
    searchSystem = -1;
    $("#q").blur();
    $("#q").value = "";
    if (a.place) selectPlace(a.place);
    else if (grp) selectGroup(a.g, { focus: true });
    else if (a.lm) {
      await selectStructure(structures[a.lm.t]);
      showLandmark(a.lm);
    } else await selectStructure(a.sts[0], { focus: true });
  };
  return h;
}
function renderSearch() {
  let i = $("#results"),
    t = fold($("#q").value.trim());
  i.textContent = "";
  let e = createEl("div");
  e.id = "sysFilter";
  let n = (a, c, l) => {
    let u = createEl("button", "chip");
    if (l) {
      let h = createEl("span", "dot");
      h.style.setProperty("--c", l);
      u.append(h);
    }
    u.append(a);
    u.setAttribute("aria-pressed", searchSystem === c);
    u.onclick = () => {
      searchSystem = c;
      renderSearch();
    };
    e.append(u);
  };
  let start = !t && searchSystem < 0;
  if (!start) n("Tout", -1);
  for (let a of layers) n(a.fr, a.i, LAYER_COLORS[a.key]);
  // Nothing typed yet: what was opened last, then the systems to browse.
  e.classList.toggle("browse", start);
  if (start) {
    let ids = recentList(),
      last = ids.length ? ids.map((id) => searchEntries.find((a) => recentId(a) === id)).filter(Boolean) : [];
    if (last.length) i.append(createEl("h3", "", "R\xE9cents"), ...last.map(searchRow));
    i.append(createEl("h3", "", "Parcourir par syst\xE8me"), e);
    return;
  }
  i.append(e);
  let inSystem = (a) => searchSystem < 0 || (a.sysSet ? a.sysSet.has(searchSystem) : a.sys === searchSystem),
    // Without recherche.js (first letters typed, or no network): the names that contain every word.
    res = t && searchFind ? searchFind($("#q").value) : null,
    words = t.split(/\s+/).filter(Boolean),
    first = (a) => (names[a.n] || []).some((x) => x && fold(x).startsWith(t)), // then the names that begin with the text come first
    plainFind = () => {
      let all = searchEntries.filter((a) => (t || (a.g == null && !a.place)) && words.every((w) => a.k.includes(w)));
      return t ? [...all.filter(first), ...all.filter((a) => !first(a))] : all;
    },
    found = (res ? res.found.map((x) => x.a) : plainFind()).filter(inSystem);
  if (res?.note) i.append(createEl("p", "hint", res.note));
  if (res?.instead) i.append(createEl("p", "hint", `R\xE9sultats pour \xAB\xA0${res.instead}\xA0\xBB :`));
  // The muscle attachments repeat the names of the muscles: folded under them.
  let attached = (a) => a.sts && !a.place && layers[a.sys].key === "insertions",
    under = t && searchSystem < 0 ? found.filter(attached) : [];
  if (under.length === found.length) under = [];
  let groups = 0,
    list = found.filter((a) => (!under.length || !attached(a)) && (!t || (a.g == null && !a.place) || ++groups <= 10)),
    o = t ? 80 : 1e3;
  if (!found.length && !res?.note) i.append(createEl("p", "hint", "Aucune structure ne correspond. Essayez le nom latin ou anglais."));
  i.append(...list.slice(0, o).map(searchRow));
  if (list.length > o) i.append(createEl("p", "hint", `${list.length - o} autres r\xE9sultats, pr\xE9cisez la recherche.`));
  if (under.length) {
    let d = createEl("details");
    d.append(createEl("summary", "", `Insertions musculaires (${under.length})`), ...under.slice(0, o).map(searchRow));
    i.append(d);
  }
}

// ---- Wiring of the buttons of index.html.
function wireUi() {
  $("#btnLayers").onclick = () => {
    toggleOverlay("#layers", "#btnLayers");
    // A layer is likely to be asked for next: the workers (stopped when they rest) and its shaders are made ready while the list is read.
    if (!$("#layers").hidden && layers[0]?.state === "on" && layers.some((l) => l.state === "off"))
      setTimeout(() => {
        ouvriers.warm(1 / 0);
        for (let k of ["muscular", "arteries"]) shaderWarmLayer(k);
      }, 100);
  };
  $("#btnQuiz").onclick = () => toggleOverlay("#quizMenu", "#btnQuiz");
  let i = $("#q"),
    t = () => {
      closeOverlays("#results");
      $("#results").hidden = false;
      renderSearch();
      if (!searchFind) searchLoad().then(() => searchFind && !$("#results").hidden && renderSearch());
    };
  i.addEventListener("focus", () => {
    // A system chosen in an earlier search must not filter this one unseen.
    if (!i.value) searchSystem = -1;
    t();
  });
  i.addEventListener("input", t);
  i.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeOverlays();
      i.blur();
    }
  });
  $("#tDissect").onclick = () => {
    dissecting = !dissecting;
    $("#tDissect").setAttribute("aria-pressed", dissecting);
    if (dissecting) {
      deselect();
      toast("Dissection : touchez une structure pour la retirer.");
    }
  };
  $("#tBrain").onclick = toggleBrain;
  $("#tFemale").onclick = toggleFemale;
  lobeMenuBuild();
  wireCut();
  $("#tUndo").onclick = () => {
    let e = undoStack.pop();
    if (e === FADE_MARK) {
      fadeOthers = false;
      $("#aFade").setAttribute("aria-pressed", false);
      markAllChunksDirty();
      updateHiddenChip();
    } else if (e) showStructures(e);
  };
  $("#tReset").onclick = () => (topo.saved ? topoFly(topo.cur) : motion.on ? motionFrame() : brainSaved ? frameBrain() : masteryKeep ? frameMastery() : cases.on ? caseFrame() : examState.on ? examState.frame() : frameWholeBody());
  $("#mMotion").onclick = () => (motion.on ? leaveMotion() : enterMotion());
  $("#mvQuit").onclick = leaveMotion;
  $("#hiddenChip").onclick = showAllStructures;
  $("#sClose").onclick = deselect;
  $("#sToggle").onclick = () => {
    let e = $("#sheet").classList.toggle("mini");
    requestRender();
    $("#sToggle").setAttribute("aria-expanded", !e);
    $("#sToggle").setAttribute("aria-label", e ? "D\xE9plier la fiche" : "R\xE9duire la fiche");
  };
  $("#aHide").onclick = () => selected && hideStructures([selected]);
  $("#explode input").oninput = (e) => explodeSet(e.target.value / 100);
  $("#aIsolate").onclick = () => {
    if (!selected && !selectedGroup) return;
    let keep = selected ? new Set([selected]) : selectedGroup.members;
    lastIsolation = hideStructures(structures.filter((n) => !keep.has(n) && n.meshes.length && layers[n.sys].on)) || lastIsolation;
    updateHiddenChip();
    frameStructures([...keep]);
  };
  // Out of the last isolation only: what it hid comes back, other hidden structures stay hidden.
  $("#aShowAround").onclick = () => {
    let k = undoStack.indexOf(lastIsolation);
    if (k < 0) return;
    undoStack.splice(k, 1);
    showStructures(lastIsolation.filter((s) => s.hidden));
    lastIsolation = null;
    updateHiddenChip();
  };
  $("#aFade").onclick = () => {
    placeFaded = false;
    fadeOthers = !fadeOthers;
    if (fadeOthers) undoStack.push(FADE_MARK);
    $("#aFade").setAttribute("aria-pressed", fadeOthers);
    markAllChunksDirty();
    updateHiddenChip();
  };
  $("#aFocus").onclick = () =>
    selected
      ? frameStructures(selected)
      : selectedGroup && (selectedGroup.place ? placeFrame(selectedGroup.place) : frameGroup([...selectedGroup.members]));
  $("#aOther").onclick = () => {
    if (!selected) return;
    let e = structures.find((n) => n.n === selected.n && n.sys === selected.sys && n.side && n.side !== selected.side);
    if (e)
      selectStructure(e, {
        focus: true,
      });
  };
  for (let e of document.querySelectorAll("#quality button")) {
    e.setAttribute("aria-pressed", e.dataset.q === quality);
    e.onclick = () => {
      if (e.dataset.q !== quality) {
        resumeKeep();
        try {
          localStorage.setItem("atlas-qualite", e.dataset.q);
        } catch {}
        history.replaceState(history.state, "", "#" + e.dataset.q); // no entry to come back to
        location.reload();
      }
    };
  }
  for (let e of document.querySelectorAll("#quizMenu .opt[data-mode]")) e.onclick = () => startQuizFromMenu(e.dataset.mode);
  clockButtons();
  $("#qReview").onclick = () => startReview();
  $("#coReview").onclick = () => startReview(subjectPart()?.set);
  $("#qCases").onclick = () => startCases(subject.now?.cas);
  $("#qQcm").onclick = startQcm;
  $("#qTopo").onclick = startTopo;
  $("#tpQuit").onclick = leaveTopo;
  $("#qMastery").onclick = progressFill;
  $("#maQuit").onclick = leaveMastery;
  $("#prExport").onclick = progressExport;
  $("#prImport").onclick = () => $("#prFile").click();
  $("#prFile").onchange = (e) => {
    let file = e.target.files[0];
    if (file) progressImport(file);
    // So that choosing the same file again is a change.
    e.target.value = "";
  };
  $("#prErase").onclick = progressErase;
  wireSubjects();
  $("#qQuit").onclick = quitQuiz;
  $("#qSkip").onclick = () => {
    if (!quizState.lock && !qcm.on) quizState.total++; // a QCM left out does not count
    nextQuestion();
  };
  $("#qReveal").onclick = () => {
    if (!quizState.lock) revealAnswer();
  };
}

// ---- Quiz: Localiser, Nommer (quizState).
var quizState = {
  on: false,
  mode: "",
  cur: null,
  score: 0,
  total: 0,
  tries: 0,
  lock: false,
  timer: 0,
  only: false,
  log: new Map(), // name index → right at the first try, for the report of the session
  told: null,
};
function quizCandidates() {
  let i = new Map();
  for (let t of layers)
    if (!(!t.on || t.state !== "on" || t.xray))
      for (let e of t.structs) {
        if (!(e.hidden || e.veil || !e.meshes.length || (brainKeep && !brainKeep.has(e)) || (quizState.th && !quizState.th.has(e.n)))) {
          if (!i.has(e.n)) i.set(e.n, []);
          i.get(e.n).push(e);
        }
      }
  return [...i.values()];
}
// study: on the structures of the theme shown in brain mode, which stays on.
// only: ask about the structures not known yet, as long as some are left.
function startQuiz(i, study, only = false) {
  leaveMotion();
  if (study) quizState.th = null;
  else leaveBrain();
  closeOverlays();
  if (quizCandidates().length < 4) {
    toast("Affichez au moins une couche pour lancer un quiz.");
    return;
  }
  deselect();
  dissecting = false;
  $("#tDissect").setAttribute("aria-pressed", "false");
  Object.assign(quizState, {
    on: true,
    mode: i,
    score: 0,
    total: 0,
    cur: null,
    only,
    log: new Map(),
  });
  $("#quiz").hidden = false;
  $("#tools").hidden = true;
  $("#bar").hidden = true;
  $("#quizMode").textContent = i === "find" ? "Localiser" : i === "fiche" ? "Fiches musculaires" : "Nommer";
  $("#qReveal").hidden = i !== "find";
  updateHiddenChip();
  nextQuestion();
}
function quitQuiz() {
  clearTimeout(quizState.timer);
  subject.last =
    review.on || (subject.now && subject.now !== SUBJECT_FREE && !studyTheme)
      ? { score: quizState.score, total: quizState.total, log: quizState.log, all: review.on && !review.scope }
      : null;
  quizState.log = new Map();
  quizState.on = false;
  fadeOthers = false;
  $("#quiz").hidden = true;
  $("#tools").hidden = false;
  $("#bar").hidden = false;
  setHighlight(null);
  markAllChunksDirty();
  updateHiddenChip();
  restoreQuizLayers();
  if (review.on) reviewEnd();
  if (cases.on) casesEnd();
  if (qcm.on) qcmEnd();
  if (studyTheme) studySheet(studyTheme);
  if (quizState.total) toast(`Score : ${quizState.score} sur ${quizState.total}`, 4e3);
}
function restoreQuizLayers() {
  let l = quizState.lay;
  quizState.lay = null;
  if (l) layers.forEach((r, j) => r.on !== l[j] && setLayer(r, l[j]).catch(() => {}));
}
// Of a list of questions, those about structures not known yet when the quiz is limited to them; all of them once there are none.
function quizLeft(list, nameOf) {
  let left = quizState.only ? list.filter((x) => leitner.levelOf(reviewCard(nameOf(x))) < 3) : list;
  return left.length ? left : list;
}
function nextQuestion() {
  if (review.on) return reviewNext();
  if (cases.on) return caseNext();
  if (qcm.on) return qcmNext();
  if ((clearTimeout(quizState.timer), quizState.mode === "fiche")) return nextFicheQuestion();
  let i = quizCandidates();
  if (i.length < 4) {
    quitQuiz();
    return;
  }
  let t,
    left = quizLeft(i, (u) => u[0].n);
  do t = left[Math.floor(Math.random() * left.length)];
  while (left.length > 1 && quizState.cur && t[0].n === quizState.cur[0].n);
  askQuestion(i, t);
}
// Shows a Localiser or Nommer question (quizState.mode) about t, an entry of the candidates i.
// Wrong answers of « Nommer »: the same kind of structure first (nerve for a nerve), from the chapter, then from the same place in the body.
var structCentre = (s) => (s.box || (s.box = unionBoxes([s]))).getCenter(new Vector3());
function nearFirst(s, list) {
  let c = structCentre(s),
    far = new Map(list.map((u) => [u, Math.round(Math.min(...u.map((x) => (x.meshes.length ? structCentre(x).distanceTo(c) : 9))) / 0.06)]));
  return list.sort((x, y) => far.get(x) - far.get(y));
}
function wrongNames(s, same, others) {
  let taken = new Set([displayName(s.n)]),
    out = [],
    add = (list) => {
      for (let u of list) {
        let name = displayName(u[0].n);
        if (out.length < 3 && !taken.has(name)) taken.add(name), out.push(u);
      }
    };
  add(same);
  if (out.length < 3)
    add(nearFirst(s, layers[s.sys].structs.filter((x) => x.meshes.length && !x.veil && !/bursa|sheath/i.test(x.id) && names[x.n][1]).map((x) => [x])));
  add(others);
  return out;
}
function askQuestion(i, t) {
  freshScreen();
  Object.assign(quizState, {
    cur: t,
    tries: 0,
    lock: false,
  });
  $("#quizScore").textContent = `${quizState.score} / ${quizState.total}`;
  let e = $("#quizPrompt"),
    n = $("#quizChoices");
  if (((n.textContent = ""), (e.textContent = ""), quizState.mode === "find")) {
    fadeOthers = false;
    setHighlight(null);
    markAllChunksDirty();
    e.append(
      "Touchez : " + displayName(t[0].n),
      createEl("small", "", layers[t[0].sys].fr + (names[t[0].n][2] ? " \xB7 " + names[t[0].n][2] : "")),
    );
    return;
  }
  $("#qSkip").hidden = false;
  let s = t[Math.floor(Math.random() * t.length)];
  fadeOthers = true;
  setHighlight(s);
  e.textContent = "Quelle est cette structure ?";
  let r = i.filter((u) => u[0].n !== s.n && u[0].sys === s.sys),
    o = r.filter((u) => u[0].grp === s.grp),
    a = shuffle(r.filter((u) => u[0].grp !== s.grp)),
    c = shuffle(i.filter((u) => u[0].n !== s.n && u[0].sys !== s.sys)),
    l = wrongNames(s, [...shuffle(o), ...nearFirst(s, a)], c);
  for (let u of shuffle([t, ...l])) {
    let h = createEl("button", "btn", displayName(u[0].n));
    h.onclick = () => answer(h, u === t);
    n.append(h);
  }
  // h: the button touched, null when the time is up.
  function answer(h, f) {
    if (quizState.lock) return;
    quizState.lock = true;
    quizState.total++;
    if (f) quizState.score++;
    reviewRecord(t[0].n, f);
    if (h) h.classList.add(f ? "ok" : "bad");
    if (!f) [...n.children].find((d) => d.textContent === displayName(t[0].n)).classList.add("ok");
    $("#quizScore").textContent = `${quizState.score} / ${quizState.total}`;
    quizState.timer = setTimeout(nextQuestion, f ? 900 : 6000);
    if (f) return;
    // Time to look at the structure and at its name; a button goes on sooner.
    let on = createEl("button", "btn primary", "Suivante");
    on.onclick = nextQuestion;
    $("#qSkip").hidden = true;
    n.append(on);
  }
  clockStart(() => {
    toast("Temps écoulé.", 1800);
    answer(null, false);
  });
  viewOffset = -1;
  updateViewOffset();
  frameStructures(s, 2.6);
}
function revealAnswer() {
  if (cases.on) return caseAnswer(null);
  if (qcm.on) return qcmCorrect();
  quizState.lock = true;
  quizState.total++;
  reviewRecord(quizState.cur[0].n, false);
  fadeOthers = true;
  setHighlight(quizState.cur[0]);
  frameStructures(quizState.cur[0], 2.6);
  $("#quizScore").textContent = `${quizState.score} / ${quizState.total}`;
  quizState.timer = setTimeout(nextQuestion, 2600);
}
function answerFind(i) {
  if (!(quizState.lock || !i)) {
    if (i.n === quizState.cur[0].n) {
      quizState.lock = true;
      quizState.total++;
      if (!quizState.tries) quizState.score++;
      reviewRecord(i.n, !quizState.tries);
      setHighlight(i);
      toast(quizState.tries ? "Trouv\xE9." : "Juste du premier coup.", 1200);
      $("#quizScore").textContent = `${quizState.score} / ${quizState.total}`;
      quizState.timer = setTimeout(nextQuestion, 1100);
      return;
    }
    quizState.tries++;
    reviewRecord(quizState.cur[0].n, false);
    toast(`Non, ceci est : ${structureLabel(i)}`);
    if (quizState.tries >= 3) revealAnswer();
  }
}

// ---- Double taps. The button of the next question lies where the last tap was: a second tap there, before the new screen can be read,
// would answer it or skip it. Each new question calls freshScreen; that second tap is dropped, a tap anywhere else counts.
var freshAt = -1e4,
  lastTap = null,
  freshScreen = () => (freshAt = performance.now());
document.addEventListener(
  "click",
  (e) => {
    if (!e.isTrusted || !e.detail) return; // keyboard, or a click made by the code
    let now = performance.now(),
      before = lastTap;
    lastTap = { x: e.clientX, y: e.clientY, t: now };
    if (!before || before.t > freshAt || now - before.t > 700 || Math.hypot(e.clientX - before.x, e.clientY - before.y) > 40) return;
    e.preventDefault();
    e.stopPropagation();
  },
  true,
);

// ---- Time limit of the Nommer questions, those of « À revoir » included (#qClock in the quiz menu, off by default, key atlas-chrono).
// The clock belongs to one question: it stops by itself once that question is answered, skipped or left. A step counts for 250 ms at most,
// so that a page put in the background, whose timers are slowed down, does not use up the time.
var CLOCK_KEY = "atlas-chrono",
  clock = { tick: 0 };
function clockSeconds() {
  try {
    return +localStorage.getItem(CLOCK_KEY) || 0;
  } catch {
    return clock.seconds || 0;
  }
}
function clockButtons() {
  for (let b of document.querySelectorAll("#qClock button")) {
    b.setAttribute("aria-pressed", +b.dataset.s === clockSeconds());
    b.onclick = () => {
      clock.seconds = +b.dataset.s;
      try {
        localStorage.setItem(CLOCK_KEY, b.dataset.s);
      } catch {}
      clockButtons();
    };
  }
}
function clockStop() {
  clearInterval(clock.tick);
  $("#quizClock").hidden = true;
}
function clockStart(over) {
  clockStop();
  let cur = quizState.cur,
    total = clockSeconds() * 1000;
  if (total) clockRun($("#quizClock"), total, 250, () => quizState.on && !quizState.lock && quizState.cur === cur, over);
}
// One clock at a time, on the given bar. max: the most a step can count for; alive: false stops it; show(left): called when it moves.
function clockRun(bar, total, max, alive, over, show) {
  clearInterval(clock.tick);
  let left = total,
    last = performance.now(),
    draw = () => {
      bar.firstChild.style.transform = `scaleX(${Math.max(0, left / total)})`;
      bar.classList.toggle("late", left <= total / 4);
      if (show) show(Math.max(0, left));
    };
  draw();
  bar.hidden = false;
  clock.tick = setInterval(() => {
    if (!alive()) {
      clearInterval(clock.tick);
      bar.hidden = true;
      return;
    }
    let now = performance.now();
    left -= Math.min(max, now - last);
    last = now;
    draw();
    if (left > 0) return;
    clearInterval(clock.tick);
    bar.hidden = true;
    over();
  }, 100);
}

// ---- Dissection exam: regions, pins, clipping planes, correction (examState).
var EXAM_VIEWS = {
    ant: {
      fr: "ant\xE9rieure",
      dir: [0, 0, -1],
    },
    post: {
      fr: "post\xE9rieure",
      dir: [0, 0, 1],
    },
    palm: {
      fr: "ant\xE9rieure (palmaire)",
      dir: [0, 0, -1],
    },
    dorsm: {
      fr: "post\xE9rieure (dorsale)",
      dir: [0, 0, 1],
    },
    dors: {
      fr: "dorsale",
      dir: [0, -0.85, -0.53],
    },
    plant: {
      fr: "plantaire",
      dir: [0, 0.94, 0.34],
    },
  },
  examRegions = [
    {
      g: "Membre sup\xE9rieur",
      id: "cou",
      fr: "Cou",
      box: [-0.1, 0.1, 1.4, 1.51, -0.11, 0.09],
      views: ["ant", "post"],
      deep: true,
    },
    {
      g: "Membre sup\xE9rieur",
      id: "thorax",
      fr: "Thorax",
      box: [-0.18, 0.18, 1.06, 1.42, -0.14, 0.15],
      views: ["ant", "post"],
    },
    {
      g: "Membre sup\xE9rieur",
      id: "axillaire",
      fr: "Fosse axillaire",
      box: [0.08, 0.22, 1.2, 1.41, -0.09, 0.08],
      views: ["ant", "post"],
      deep: true,
    },
    {
      g: "Membre sup\xE9rieur",
      id: "bras",
      fr: "Bras",
      box: [0.145, 0.28, 1.08, 1.43, -0.1, 0.07],
      views: ["ant", "post"],
    },
    {
      g: "Membre sup\xE9rieur",
      id: "avant-bras",
      fr: "Avant-bras",
      box: [0.17, 0.32, 0.85, 1.12, -0.09, 0.07],
      views: ["ant", "post"],
    },
    {
      g: "Membre sup\xE9rieur",
      id: "main",
      fr: "Main",
      box: [0.2, 0.35, 0.67, 0.87, -0.04, 0.14],
      views: ["palm", "dorsm"],
    },
    {
      g: "Membre inf\xE9rieur",
      id: "fesses",
      fr: "R\xE9gion glut\xE9ale (fesses)",
      box: [0, 0.2, 0.7, 0.99, -0.15, 0],
      views: ["post"],
      deep: true,
    },
    {
      g: "Membre inf\xE9rieur",
      id: "femoral",
      fr: "Triangle f\xE9moral",
      box: [0, 0.15, 0.68, 0.96, -0.02, 0.1],
      views: ["ant"],
    },
    {
      g: "Membre inf\xE9rieur",
      id: "cuisse",
      fr: "Cuisse",
      box: [0, 0.19, 0.42, 0.9, -0.12, 0.1],
      views: ["ant", "post"],
    },
    {
      g: "Membre inf\xE9rieur",
      id: "jambe",
      fr: "Jambe",
      box: [0.01, 0.16, 0.09, 0.45, -0.12, 0.05],
      views: ["ant", "post"],
    },
    {
      g: "Membre inf\xE9rieur",
      id: "pied",
      fr: "Pied",
      box: [0.02, 0.15, -0.01, 0.1, -0.11, 0.15],
      views: ["dors", "plant"],
    },
  ],
  EXAM_LAYERS = ["skeletal", "muscular", "arteries", "veins", "nervous"],
  WS =
    /bursa|sheath|retinacul|capsule|ligament|pudend|penis|clitor|anal\b|analis|scrot|labial|testic|ovari|perine|rectal|vesical|uterin|vagin|coccyg|sphincter|prostat|duct|risorius|masseter|labii|anguli oris|mentalis|buccinator|pterygoid|lingual|gloss|alveolar|iliocostalis|longissimus/i,
  XS = 10,
  Mm = new Raycaster();
function qS(i, t) {
  let e = i.chunk.pos,
    n = Math.max(1, Math.floor((i.v1 - i.v0) / t)),
    s = [];
  for (let r = i.v0; r < i.v1; r += n) s.push(new Vector3(e[r * 3], e[r * 3 + 1], e[r * 3 + 2]));
  return s;
}
function Sm(i, t, e, n, s) {
  let r = [];
  for (let c of t) {
    if (!e.has(c)) r.push(...c.meshes);
  }
  let o = n.clone().expandByScalar(-0.004),
    a = new Map();
  for (let c of i) {
    if (e.has(c)) continue;
    let l = qS(c, 60),
      u = l.filter((f) => o.containsPoint(f));
    if (u.length < 3 || u.length < l.length * 0.2) continue;
    let h = [];
    for (let f of u) {
      Mm.set(f.clone().addScaledVector(s, -1), s);
      let d = Mm.intersectObjects(r, false).find((g) => n.containsPoint(g.point));
      if (d && d.object.userData.st === c) h.push(d.point.clone());
    }
    if (h.length >= 3 && h.length >= u.length * 0.12)
      a.set(c, {
        vis: h,
        frac: h.length / u.length,
      });
  }
  return a;
}
// ---- Exam pins, as on the plates of an atlas: a small dot on the structure, a thin line across the picture, the number at its end, beside the
// body, where it hides nothing. A pin is {st, p (place on the structure), el (the number, a button), dot, ink, edge (svg)}. pinsPlace follows the
// camera; pinsSettle, once it is still, shares the numbers between the two sides and dims the pins whose place has gone behind something else:
// seen from there, their dot would point at the wrong structure.
var PIN_GAP = 32, // between two numbers of a side
  PIN_OUT = 84, // from the outermost dot to the numbers
  pinTimer = 0;
function pinsClear() {
  clearTimeout(pinTimer);
  examState.pins = [];
  examState.solid = examState.area = null;
  let lines = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  lines.setAttribute("aria-hidden", "true");
  $("#pins").replaceChildren(lines);
}
function pinAdd(pin, number, onclick) {
  let lines = $("#pins svg"),
    part = (tag, cls) => lines.appendChild(document.createElementNS("http://www.w3.org/2000/svg", tag)).setAttribute("class", cls) || lines.lastChild;
  Object.assign(pin, { edge: part("line", "edge"), ink: part("line", "ink"), dot: part("circle", "dot"), side: 0, away: false });
  pin.el = createEl("button", "pin", String(number));
  pin.el.setAttribute("aria-label", `\xC9pingle ${number}`);
  pin.el.onclick = onclick;
  $("#pins").append(pin.el);
  examState.pins.push(pin);
}
// The part of the view that no panel covers: left, right, bottom, and the top of each side (the toolbar is over one of them).
function pinArea(cw, ch) {
  let o = canvas.getBoundingClientRect(),
    panel = $("#exam").getBoundingClientRect(),
    bar = $("#toolbar").getBoundingClientRect(),
    beside = panel.left - o.left > cw * 0.4, // a panel on the right, else at the bottom
    over = (bar.left + bar.right) / 2 - o.left < cw / 2 ? -1 : 1,
    top = bar.bottom - o.top + 26;
  return { l: 22, r: (beside ? panel.left - o.left : cw) - 22, b: (beside ? ch : panel.top - o.top) - 22, t: { [-1]: over < 0 ? top : 22, 1: over > 0 ? top : 22 } };
}
function pinsPlace(cw, ch) {
  let A = (examState.area ||= pinArea(cw, ch)),
    shown = [];
  for (let s of examState.pins) {
    Ji.copy(s.p).project(camera);
    s.x = ((Ji.x + 1) / 2) * cw;
    s.y = ((1 - Ji.y) / 2) * ch;
    let out = Ji.z > 1 || s.x < 0 || s.x > cw || s.y < 0 || s.y > ch;
    s.el.hidden = out;
    for (let q of [s.edge, s.ink, s.dot]) q.style.display = out ? "none" : "";
    if (!out) shown.push(s);
  }
  if (shown.some((s) => !s.side)) pinsSides(shown);
  for (let side of [-1, 1]) {
    let list = shown.filter((s) => s.side === side).sort((a, b) => a.y - b.y),
      x = side < 0 ? Math.max(A.l, Math.min(...list.map((s) => s.x)) - PIN_OUT) : Math.min(A.r, Math.max(...list.map((s) => s.x)) + PIN_OUT),
      last = (list.length - 1) * PIN_GAP,
      // Each number at the height of its dot; those too close together are spread evenly above and below their mean height.
      packs = [];
    list.forEach((s, i) => {
      let pack = { at: s.y - i * PIN_GAP, n: 1 };
      for (let q; (q = packs[packs.length - 1]) && q.at > pack.at; packs.pop()) pack = { at: (q.at * q.n + pack.at * pack.n) / (q.n + pack.n), n: q.n + pack.n };
      packs.push(pack);
    });
    packs.flatMap((q) => Array(q.n).fill(q.at)).forEach((at, i) => (list[i].ly = Math.max(A.t[side], Math.min(A.b - last, at)) + i * PIN_GAP));
    // Two lines that cross exchange their numbers.
    for (let n = list.length, turn = 0; turn < n; turn++)
      for (let i = 1; i < n; i++) {
        let [a, b] = [list[i - 1], list[i]];
        // a is above at the edge: below the line of the other, at the nearer of the two dots, means that they cross.
        let near = Math.abs(a.x - x) < Math.abs(b.x - x),
          [q, w] = near ? [a, b] : [b, a],
          y = w.ly + ((w.y - w.ly) * (q.x - x)) / (w.x - x || 1);
        if (near ? q.y > y : q.y < y) {
          [a.ly, b.ly] = [b.ly, a.ly];
          [list[i - 1], list[i]] = [b, a];
        }
      }
    for (let s of list) {
      let f = (v) => v.toFixed(1);
      s.el.style.transform = `translate3d(${f(x)}px,${f(s.ly)}px,0) translate(-50%,-50%)`;
      for (let q of [s.edge, s.ink]) q.setAttribute("x1", f(x)), q.setAttribute("y1", f(s.ly)), q.setAttribute("x2", f(s.x)), q.setAttribute("y2", f(s.y));
      s.dot.setAttribute("cx", f(s.x));
      s.dot.setAttribute("cy", f(s.y));
    }
  }
  clearTimeout(pinTimer);
  pinTimer = setTimeout(pinsSettle, 200);
}
// The dots on the left have their number on the left; a pin alone has it where there is more room.
function pinsSides(list) {
  let A = examState.area;
  if (list.length === 1) list[0].side = list[0].x > (A.l + A.r) / 2 ? -1 : 1;
  else [...list].sort((a, b) => a.x - b.x).forEach((s, i) => (s.side = i < list.length / 2 ? -1 : 1));
}
function pinsSettle() {
  if (!examState.on || !examState.pins.length) return;
  if (cameraTween || pointersDown) return void (pinTimer = setTimeout(pinsSettle, 200));
  examState.solid ||= [...examState.show].flatMap((s) => s.meshes);
  let shown = examState.pins.filter((s) => !s.el.hidden),
    before = shown.map((s) => s.side).join();
  for (let s of shown) {
    let hit = pinRay(camera.position, s.p, examState.solid);
    s.away = !hit || hit.object.userData.st !== s.st;
    for (let q of [s.el, s.edge, s.ink, s.dot]) q.classList.toggle("away", s.away);
  }
  if (examState.area) pinsSides(shown);
  if (shown.map((s) => s.side).join() !== before) {
    pinsPlace(canvas.clientWidth, canvas.clientHeight);
    clearTimeout(pinTimer);
  }
}
// First thing met from a place toward a point, in what the clipping planes leave.
function pinRay(from, to, meshes) {
  Mm.set(from, to.clone().sub(from).normalize());
  return Mm.intersectObjects(meshes, false).find((h) => renderer.clippingPlanes.every((q) => q.distanceToPoint(h.point) >= 0) && !(h.distance > 1e3));
}
// Moves a point of a thin structure to the middle of its width as seen from `eye`, so that the dot is on the artery and not between it and the
// vein. Returns { p, room }: room, in metres, is how far around the dot there is nothing but the structure. keeps(point): inside the region.
var PIN_STEPS = [0.0004, 0.0008, 0.0013, 0.0019, 0.0026, 0.0035, 0.0046, 0.006];
function pinCentre(st, p, eye, solid, keeps = () => true) {
  let d = p.clone().sub(eye).normalize(),
    u = new Vector3(0, 1, 0).cross(d),
    near = new Box3(),
    ray = new Raycaster(eye, d).ray;
  if (u.lengthSq() < 1e-6) u.set(1, 0, 0);
  u.normalize();
  let v = d.clone().cross(u),
    // The bounds of a mesh are found once by three.js for its own rays.
    meshes = solid.filter((m) => {
      let s = m.userData.st;
      if (!s.box) s.box = unionBoxes([s]);
      return s === st || s.box.isEmpty() || ray.intersectsBox(near.copy(s.box).expandByScalar(0.02));
    }),
    on = (q) => {
      Mm.set(eye, q.clone().sub(eye).normalize());
      let h = Mm.intersectObjects(meshes, false).find((k) => keeps(k.point));
      return h && h.object.userData.st === st ? h.point : null;
    },
    at = on(p);
  if (!at) return { p, room: 0 };
  let room = 0;
  for (let turn = 0; turn < 3; turn++) {
    let best = null;
    for (let k = 0; k < 4; k++) {
      let a = (k / 4) * Math.PI,
        w = u.clone().multiplyScalar(Math.cos(a)).addScaledVector(v, Math.sin(a)),
        reach = (sign) => {
          let far = 0;
          for (let x of PIN_STEPS) {
            if (!on(at.clone().addScaledVector(w, sign * x))) break;
            far = x;
          }
          return far;
        },
        r = reach(1),
        l = reach(-1);
      if (!best || r + l < best.r + best.l) best = { w, r, l };
    }
    room = Math.min(best.r, best.l);
    let shift = (best.r - best.l) / 2,
      next = Math.abs(shift) > 2e-4 && on(at.clone().addScaledVector(best.w, shift));
    if (!next) break;
    at = next;
  }
  return { p: at.clone(), room };
}
// Written answers are corrected by reponses.js. Another structure close to this one that the same words would name as well makes an answer
// incomplete; place: the region of the exam, which an answer may add.
var ANSWER_KINDS = { skeletal: "os", muscular: "muscle", arteries: "artere", veins: "veine", nervous: "nerf" },
  ANSWER_ADVICE = {
    juste: "",
    faux: "",
    voisin: "Presque : ce n'est pas la bonne branche ou la bonne partie.",
    incomplet: "Incomplet : ce nom ne suffit pas à désigner cette structure.",
  },
  answers = null;
function answerGrade(text, st, list = names[st.n], place = "") {
  answers ||= grader(names.slice(0, female.names)); // the female pelvis is never asked in an exam
  let zone = st.box && st.box.clone().expandByScalar(0.05),
    near = new Map();
  return answers.grade(text, list, {
    kind: ANSWER_KINDS[layers[st.sys].key],
    own: [st.n],
    place,
    near: (n) => {
      if (!near.has(n))
        near.set(n, !zone || (structsByEnglishName.get(names[n][0]) || []).some((s) => s.box && (s.side === st.side || !s.side || !st.side) && zone.intersectsBox(s.box)));
      return near.get(n);
    },
  });
}
// A mode opened while an exam was loading: it stays, the exam does not start over it.
var otherMode = () => examState.on || motion.on || quizState.on || !!brainSaved || !!masteryKeep || !!topo.saved;
var examNames = (found) => new Set([...found.keys()].map((s) => s.n)).size;
async function startExam() {
  leaveMotion();
  let i = examRegions.find((p) => p.id === $("#exRegion").value),
    t = EXAM_VIEWS[$("#exView").value],
    e = $("#exPlan").value === "1";
  leaveBrain();
  closeOverlays();
  if (quizState.on) quitQuiz();
  deselect();
  let ask = ++quizAsk;
  toast("Pr\xE9paration de la r\xE9gion, chargement des muscles, vaisseaux et nerfs\u2026", 18e4);
  let ks = new Set(EXAM_LAYERS);
  if (i.ns)
    for (let q of structures) {
      if (i.ns.has(q.n) && /^(joints|lymphoid)$/.test(layers[q.sys].key)) ks.add(layers[q.sys].key);
    }
  let n = [...ks].map((p) => layers.find((y) => y.key === p));
  try {
    await Promise.all(n.map(loadLayer));
  } catch {
    return;
  }
  // The pins are set on the surface: wait for the anatomical fixes, which move nerves and vessels by up to 3 cm.
  while (p1Busy || p1Q.length || layers.some((l) => l.state === "loading")) await new Promise((p) => setTimeout(p, 50));
  if (ask !== quizAsk || otherMode()) return void toast("");
  studyEnter();
  await new Promise((p) => setTimeout(p, 40));
  // The exam has no navigation: the view takes its final size first, since the place of the camera, hence what is seen from it, depends on it.
  document.body.dataset.mode = "exam";
  onResize();
  scene.updateMatrixWorld(true);
  let s = i.box,
    r = new Box3(new Vector3(s[0], s[2], s[4]), new Vector3(s[1], s[3], s[5])),
    o = new Vector3().fromArray(t.dir).normalize(),
    a = new Set(),
    c = [];
  let inR = (y) => {
    let P = y.chunk.pos,
      k = 0,
      m = (y.v1 - y.v0) * 0.02;
    for (let v = y.v0; v < y.v1; v++) if (r.containsPoint(bi.set(P[v * 3], P[v * 3 + 1], P[v * 3 + 2])) && ++k >= m) return true;
    return false;
  };
  for (let p of n)
    for (let y of p.structs) {
      if (!y.meshes.length || (y.box || (y.box = unionBoxes([y])), !y.box.intersectsBox(r) || !inR(y))) continue;
      let v = names[y.n][0];
      if (!/bursa|sheath/i.test(v)) {
        a.add(y);
        if (i.ns ? i.ns.has(y.n) : p.key !== "skeletal" && !WS.test(v)) c.push(y);
      }
    }
  let l = Sm(c, a, new Set(), r, o),
    u = l,
    h = new Set();
  // Deep: the muscles in front are lifted, then those behind them, as long as that shows more of the structures to know.
  if (e)
    for (let pass = 0, off = h; pass < 4 && (!pass || examNames(u) < XS * 1.5); pass++) {
      off = new Set(off);
      let muscles = [...a].filter((y) => layers[y.sys].key === "muscular" && !off.has(y));
      for (let [p, y] of Sm(muscles, a, off, r, o)) if (y.frac >= 0.25) off.add(p);
      let next = Sm(c, a, off, r, o);
      if (!pass || examNames(next) > examNames(u)) [h, u] = [off, next];
    }
  let f = shuffle([...u.entries()]);
  if (e) f.sort((p, y) => l.has(p[0]) - l.has(y[0]));
  // The structures were looked for along parallel rays: from the place the camera takes, one in front may still hide the point. The pin
  // goes to the point nearest the middle of the structure that is seen from there, away from the other pins if one is.
  let ball = r.getBoundingSphere(new Sphere()),
    eye = ball.center.clone().addScaledVector(o, -Math.min(4, Math.max(0.05, fitDistance(ball.radius * 0.8) * 1.15))),
    solid = [...a].filter((y) => !h.has(y)).flatMap((y) => y.meshes),
    seen = (st, p) => {
      Mm.set(eye, p.clone().sub(eye).normalize());
      let hit = Mm.intersectObjects(solid, false).find((k) => r.containsPoint(k.point));
      return hit && hit.object.userData.st === st && hit.point.distanceTo(p) < 0.004;
    },
    apart = (p) => g.every((q) => p.clone().sub(q.p).projectOnPlane(o).length() > ball.radius * 0.07);
  let d = new Set(),
    g = [];
  for (let [p, y] of f) {
    if (d.has(p.n) || g.length >= XS) continue;
    let v = y.vis.reduce((T, w) => T.add(w), new Vector3()).divideScalar(y.vis.length),
      free = y.vis.sort((T, w) => T.distanceToSquared(v) - w.distanceToSquared(v)).filter((w) => seen(p, w)),
      lone = free.filter(apart),
      // Among the places nearest the middle, the one with the most room around it.
      x = (lone.length ? lone : free)
        .slice(0, 5)
        .map((w) => pinCentre(p, w, eye, solid, (k) => r.containsPoint(k)))
        .reduce((best, w) => (!best || w.room > best.room + 3e-4 ? w : best), null)?.p;
    if (!x) continue;
    d.add(p.n);
    g.push({
      st: p,
      p: x,
      ans: "",
      ok: null,
    });
  }
  if ((toast(""), g.length < 3)) {
    document.body.dataset.mode = "explore";
    toast("Trop peu de structures visibles dans cette r\xE9gion avec ces r\xE9glages. Essayez un autre plan.", 5e3);
    return;
  }
  shuffle(g);
  for (let p of h) a.delete(p);
  Object.assign(examState, {
    on: true,
    done: false,
    near: false,
    show: a,
    cur: 0,
    place: i.fr,
    title: `${i.fr} \xB7 vue ${t.fr} \xB7 plan ${e ? "profond" : "superficiel"}`,
  });
  fadeOthers = false;
  for (let p of layers) p.group.visible = n.includes(p);
  renderer.clippingPlanes = [
    new Plane(new Vector3(1, 0, 0), -s[0]),
    new Plane(new Vector3(-1, 0, 0), s[1]),
    new Plane(new Vector3(0, 1, 0), -s[2]),
    new Plane(new Vector3(0, -1, 0), s[3]),
    new Plane(new Vector3(0, 0, 1), -s[4]),
    new Plane(new Vector3(0, 0, -1), s[5]),
  ];
  markAllChunksDirty();
  pinsClear();
  g.forEach((p, y) => pinAdd(p, y + 1, () => (y === examState.cur && !examState.done ? pinNear() : showPin(y))));
  $("#bar").hidden = true;
  $("#tools").hidden = true;
  $("#hiddenChip").hidden = true;
  $("#exam").hidden = false;
  $("#examAsk").hidden = false;
  $("#examRes").hidden = true;
  $("#examTitle").textContent = examState.title;
  viewOffset = -1;
  updateViewOffset();
  let m = r.getBoundingSphere(new Sphere());
  if (i.ns && g.length < XS)
    toast(`${plural(g.length, "structure")} à nommer : ce sont les seules bien visibles dans ce plan, sur ${i.ns.size} au programme de la région.`, 5e3);
  examState.frame = () => (pinNear(false), flyTo(m.center, m.radius * 0.8, o.clone().negate()));
  examState.frame();
  showPin(0, true);
}
// « Voir de près »: the camera goes to the current pin, from where it is ; again, back to the region. on: undefined to change.
function pinNear(on) {
  let was = examState.near;
  examState.near = on ?? !was;
  $("#exNear").textContent = examState.near ? (examState.timed ? "Reculer" : "Voir la r\xE9gion") : "Voir de pr\xE8s";
  if (on === false) return;
  if (examState.near) flyTo(examState.pins[examState.cur] ? examState.pins[examState.cur].p : examState.pins[0].p, 0.035);
  else examState.frame();
}
// The current pin: its number, its line and its dot, drawn over the others.
function pinCurrent(e) {
  for (let s of examState.pins) for (let q of [s.el, s.edge, s.ink, s.dot]) q.classList.toggle("cur", s === e);
  e.edge.parentNode.append(e.edge, e.ink, e.dot);
}
function showPin(i, t) {
  examState.cur = (i + examState.pins.length) % examState.pins.length;
  let e = examState.pins[examState.cur];
  if ((pinCurrent(e), examState.done)) {
    setHighlight(e.st);
    for (let s of $("#examRes").querySelectorAll(".row")) s.classList.toggle("cur", +s.dataset.i === examState.cur);
    if (!t) flyTo(e.p, 0.09);
    return;
  }
  let n = examState.pins.filter((s) => s.ans.trim()).length;
  $("#examCount").textContent = `\xC9pingle ${examState.cur + 1} sur ${examState.pins.length} \xB7 ${n} r\xE9ponse${n > 1 ? "s" : ""}`;
  $("#exAns").value = e.ans;
  $("#exHint").hidden = !/^\(?(Branche|Rameau|Division)/.test(displayName(e.st.n));
  if (examState.near) pinNear(true);
  requestRender();
}
function updateExamScore() {
  let i = examState.pins.filter((t) => t.ok).length;
  $("#examCount").textContent = `Note : ${i} / ${examState.pins.length}`;
  if (examState.pins.some((t) => t.ans.trim())) studyExam("Entra\xEEnement", examState.title, i, examState.pins.length);
}
// The names of a corrected exam go to the spaced repetition and to the statistics; a correction changed by hand replaces the first one.
function examRecord(rows) {
  examState.cards = new Map();
  for (let [n, ok] of rows) {
    if (n !== null) {
      if (!examState.cards.has(n)) examState.cards.set(n, reviewCard(n));
      reviewProgress.set(names[n][0], leitner.answerCard(examState.cards.get(n), ok, reviewToday()));
    }
    studyAnswer("tp", ok);
  }
  reviewSave();
}
function examRevise(n, ok) {
  if (!examState.cards) return; // a blank exam is not recorded
  if (n !== null) {
    reviewProgress.set(names[n][0], leitner.answerCard(examState.cards.get(n), ok, reviewToday()));
    reviewSave();
  }
  studyAnswer("tp", ok ? 1 : -1, 0);
}
function finishExam() {
  examState.done = true;
  examState.time = Date.now();
  $("#exAns").blur();
  $("#examAsk").hidden = true;
  let i = $("#examRes");
  i.hidden = false;
  i.textContent = "";
  examState.pins.forEach((s, r) => {
    let grade = answerGrade(s.ans, s.st, undefined, examState.place);
    s.ok = grade === "juste";
    let [o, a, c] = names[s.st.n],
      l = createEl("div", "row");
    l.dataset.i = r;
    let u = createEl("span", "num", String(r + 1)),
      h = createEl("button", "what");
    h.append(
      createEl("b", "", a || o),
      createEl("small", "", [c, layers[s.st.sys].fr].filter(Boolean).join(" \xB7 ")),
      createEl("span", "yours", s.ans.trim() ? `Votre r\xE9ponse : ${s.ans.trim()}` : "Pas de r\xE9ponse"),
    );
    let advice = ANSWER_ADVICE[grade];
    if (advice) h.append(createEl("span", "yours", advice));
    h.onclick = () => showPin(r);
    let f = createEl("button", "verdict"),
      d = () => {
        l.classList.toggle("ok", s.ok);
        l.classList.toggle("bad", !s.ok);
        s.el.classList.toggle("ok", s.ok);
        s.el.classList.toggle("bad", !s.ok);
        f.textContent = s.ok ? "Juste" : "Faux";
        f.title = "Changer la correction";
      };
    f.onclick = () => {
      s.ok = !s.ok;
      examRevise(s.st.n, s.ok);
      d();
      updateExamScore();
    };
    d();
    l.append(u, h, f);
    i.append(l);
  });
  let t = createEl("div", "endBtns"),
    e = createEl("button", "btn", "Nouvel examen, m\xEAme r\xE9gion");
  e.onclick = () => {
    quitExam(true);
    startExam();
  };
  let n = createEl("button", "btn", "Quitter");
  n.onclick = () => quitExam();
  t.append(e, n);
  i.prepend(
    createEl(
      "p",
      "en",
      "La correction automatique tol\xE8re les fautes de frappe et les abr\xE9viations a., v., n. Touchez \xAB Juste \xBB ou \xAB Faux \xBB pour la rectifier, et une ligne pour voir la structure. Les noms manqu\xE9s reviendront dans \xAB \xC0 revoir aujourd'hui \xBB.",
    ),
  );
  i.append(t);
  i.scrollTop = 0;
  updateExamScore();
  if (examState.pins.some((s) => s.ans.trim())) examRecord(examState.pins.map((s) => [s.st.n, s.ok]));
  viewOffset = -1;
  showPin(0, true);
}
function quitExam(i) {
  if (examState.timed) timedClear();
  examState.on = false;
  examState.cards = null;
  pinsClear();
  renderer.clippingPlanes = [];
  $("#exam").hidden = true;
  $("#bar").hidden = false;
  $("#tools").hidden = false;
  for (let t of layers) t.group.visible = t.on && t.state === "on";
  setHighlight(null);
  markAllChunksDirty();
  updateHiddenChip();
  viewOffset = -1;
  if (!i) frameWholeBody();
}
function wireExamMenu() {
  let i = $("#exRegion"),
    t = {};
  for (let n of examRegions) {
    if (!t[n.g]) {
      t[n.g] = createEl("optgroup");
      t[n.g].label = n.g;
      i.append(t[n.g]);
    }
    let s = createEl("option", "", n.fr);
    s.value = n.id;
    t[n.g].append(s);
  }
  let e = () => {
    let n = examRegions.find((r) => r.id === i.value),
      s = $("#exView");
    s.textContent = "";
    for (let r of n.views) {
      let o = createEl("option", "", "Vue " + EXAM_VIEWS[r].fr);
      o.value = r;
      s.append(o);
    }
    $("#exPlan").value = n.deep ? "1" : "0";
  };
  i.onchange = e;
  i.value = "bras";
  e();
  $("#exStart").onclick = () => ($("#exMode [data-m='1']").getAttribute("aria-pressed") === "true" ? startTimed() : startExam());
  wireTimed();
  $("#exAns").addEventListener("input", (n) => {
    if (examState.timed) return void (examState.list[examState.cur].ans = n.target.value);
    examState.pins[examState.cur].ans = n.target.value;
    examState.pins[examState.cur].el.classList.toggle("filled", !!n.target.value.trim());
  });
  $("#exAns").addEventListener("keydown", (n) => {
    if (n.key !== "Enter") return;
    if (!examState.timed) return showPin(examState.cur + 1);
    n.preventDefault();
    $("#exAns2").focus();
  });
  $("#exNear").onclick = () => pinNear();
  $("#exPrev").onclick = () => showPin(examState.cur - 1);
  $("#exNext").onclick = () => (examState.timed ? stationNext() : showPin(examState.cur + 1));
  $("#exEnd").onclick = () => (examState.timed ? finishTimed() : finishExam());
  $("#exQuit").onclick = () => quitExam();
}

// ---- Timed dissection exam (data/stations.json, made by outils/stations.mjs ; the menu
// offers this exam only when the file is there). Ten
// stations, one at a time, two minutes each, no way back: name the pinned structure (0.5) and answer its question (0.5); two of them have
// no pin (dermatome, space, contents) and count 1 for the question alone. The name is corrected here, the question by the student,
// against the expected answer. examState.timed; examState.list: the stations; examState.pins: the pin of the current one.
var STATION = { count: 10, bare: 2, ms: 12e4, layers: ["skeletal", "joints", "muscular", "arteries", "veins", "nervous"] },
  stationBank = null,
  stationSeen = new Set(),
  stationMark = (n) => String(n).replace(".", ","),
  stationNames = (s) => (s.repere ? s.noms : [...names[s.st.n], ...(s.noms || [])]),
  stationGrade = (text, s) => answerGrade(text, s.st, stationNames(s)),
  stationTitle = (s) => (!s.st ? "Question sans \xE9pingle" : s.repere ? s.noms[0][0].toUpperCase() + s.noms[0].slice(1) : displayName(s.st.n));
function wireTimed() {
  let set = (timed) => {
    for (let b of document.querySelectorAll("#exMode button")) b.setAttribute("aria-pressed", (b.dataset.m === "1") === timed);
    for (let e of document.querySelectorAll("#quizMenu [data-pane='exam'] [data-ex]")) e.hidden = (e.dataset.ex === "1") !== timed;
  };
  for (let b of document.querySelectorAll("#exMode button")) b.onclick = () => set(b.dataset.m === "1");
  set(false);
  $("#exAns2").addEventListener("input", (e) => {
    if (examState.timed) examState.list[examState.cur].ans2 = e.target.value;
  });
}
// The draw favours what several groups were asked, then what has not come up since the page was opened. One question per structure.
function stationDraw(zone) {
  let pool = stationBank
      .filter((s) => !zone || s.z === zone)
      .map((s) => ({ s, k: Math.random() ** (1 / (s.g.length * (stationSeen.has(s) ? 0.05 : 1))) }))
      .sort((a, b) => b.k - a.k)
      .map((x) => x.s),
    used = new Set(),
    pinned = pool.filter((s) => s.s && !used.has(s.s) && used.add(s.s)).slice(0, STATION.count - STATION.bare),
    list = shuffle([...pinned, ...pool.filter((s) => !s.s).slice(0, STATION.bare)]);
  for (let s of list) stationSeen.add(s);
  return list;
}
async function startTimed() {
  let zone = $("#exZone").value,
    title = $("#exZone").selectedOptions[0].textContent;
  studyEnter();
  deselect();
  toast("Pr\xE9paration de l'examen, chargement des muscles, vaisseaux et nerfs\u2026", 18e4);
  let ask = quizAsk,
    n = STATION.layers.map((k) => layers.find((l) => l.key === k));
  try {
    let bank = stationBank || fetch("data/stations.json").then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
    await Promise.all(n.map(loadLayer));
    stationBank = await bank;
  } catch {
    toast("Les questions de l'examen n'ont pas pu \xEAtre charg\xE9es. V\xE9rifiez la connexion.", 5e3);
    return;
  }
  while (p1Busy || p1Q.length || layers.some((l) => l.state === "loading")) await new Promise((p) => setTimeout(p, 50));
  if (ask !== quizAsk || otherMode()) return void toast("");
  studyEnter();
  let byId = new Map(structures.map((s) => [s.id, s]));
  for (let s of stationBank) if (s.s) s.st = byId.get(s.s);
  stationBank = stationBank.filter((s) => !s.s || (s.st && s.st.meshes.length));
  Object.assign(examState, {
    on: true,
    done: false,
    timed: true,
    title,
    list: stationDraw(zone).map((s) => ({ ...s, ans: "", ans2: "", ok: null, pts: null })),
    pins: [],
    cur: 0,
    all: n.flatMap((l) => l.structs).filter((s) => s.meshes.length && !s.veil && !/bursa|sheath/i.test(names[s.n][0])),
    byId,
  });
  examState.show = new Set(examState.all);
  fadeOthers = false;
  for (let l of layers) l.group.visible = n.includes(l);
  markAllChunksDirty();
  for (let q of ["#bar", "#tools", "#hiddenChip", "#examRes", "#exPrev", "#exHint"]) $(q).hidden = true;
  for (let q of ["#exam", "#examAsk", "#exAns2", "#exQ"]) $(q).hidden = false;
  $("#examTitle").textContent = `Examen \xB7 ${title}`;
  viewOffset = -1;
  stationShow(0);
}
// The structures covering the pinned one are lifted, as at the dissection table; only what changes is redrawn.
function stationPlace(s) {
  let off = new Set((s.ote || []).map((id) => examState.byId.get(id)));
  for (let t of examState.all) {
    if (examState.show.has(t) !== off.has(t)) continue;
    if (off.has(t)) examState.show.delete(t);
    else examState.show.add(t);
    markChunkDirty(t);
  }
  pinsClear();
  examState.near = false;
  examState.frame = () => frameWholeBody();
  $("#exNear").hidden = !s.st;
  if (!s.st) return examState.frame();
  let p = new Vector3(...s.p),
    dir = new Vector3(...s.d),
    eye = p.clone().addScaledVector(dir.clone().normalize(), 0.35);
  // A landmark of a bone has one place; anything else is pinned in the middle of its width.
  if (!s.repere) p = pinCentre(s.st, p, eye, [...examState.show].flatMap((q) => q.meshes)).p;
  pinAdd({ st: s.st, p, ans: "" }, examState.cur + 1, () => examState.done || pinNear());
  pinCurrent(examState.pins[0]);
  updateViewOffset();
  examState.frame = () => (pinNear(false), flyTo(p, 0.11, dir.clone()));
  examState.frame();
}
function stationShow(i) {
  freshScreen();
  examState.cur = i;
  let s = examState.list[i],
    last = i === examState.list.length - 1;
  $("#exAns").hidden = !s.st;
  $("#exAns").value = $("#exAns2").value = "";
  $("#exQ").textContent = s.st ? s.q : `Sans \xE9pingle : ${s.q}`;
  $("#exNext").textContent = last ? "Terminer et corriger" : "Station suivante";
  $("#exEnd").hidden = true;
  viewOffset = -1;
  stationPlace(s);
  let shown = "";
  clockRun($("#examClock"), STATION.ms, Infinity, () => examState.timed && !examState.done && examState.cur === i, stationNext, (left) => {
    let t = Math.ceil(left / 1000),
      text = `Station ${i + 1} sur ${examState.list.length} \xB7 ${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
    if (text !== shown) $("#examCount").textContent = shown = text;
  });
}
function stationNext() {
  if (examState.cur + 1 < examState.list.length) stationShow(examState.cur + 1);
  else finishTimed();
}
function stationScore() {
  let sum = 0,
    due = 0;
  for (let s of examState.list) {
    sum += (s.ok ? 0.5 : 0) + (s.pts || 0);
    due += s.pts === null;
  }
  $("#examCount").textContent = `Note${due ? " provisoire" : ""} : ${stationMark(sum)} / ${examState.list.length}` + (due ? ` \xB7 ${due} \xE0 juger` : "");
  if (stationTried()) studyExam(due ? "Examen, pas entièrement jugé" : "Examen", examState.title, sum, examState.list.length);
}
// An exam left blank is not a mark.
function stationTried() {
  return examState.list.some((s) => s.ans.trim() || s.ans2.trim());
}
function finishTimed() {
  examState.done = true;
  examState.time = Date.now();
  clearInterval(clock.tick);
  $("#examClock").hidden = true;
  document.activeElement?.blur();
  $("#examAsk").hidden = true;
  let box = $("#examRes"),
    rows = [];
  box.hidden = false;
  box.textContent = "";
  box.append(createEl("p", "en", "Le nom est corrig\xE9 automatiquement : touchez \xAB Juste \xBB ou \xAB Faux \xBB pour le rectifier. Les noms manqu\xE9s reviendront dans \xAB \xC0 revoir aujourd'hui \xBB. Pour la question, comparez votre r\xE9ponse \xE0 celle attendue et donnez-vous les points."));
  examState.list.forEach((s, i) => {
    let row = createEl("div", "row station"),
      what = createEl("button", "what"),
      ask = createEl("div", "ask"),
      choice = createEl("div", "marks"),
      full = s.st ? 0.5 : 1;
    let grade = s.st ? stationGrade(s.ans, s) : "";
    s.ok = s.st ? grade === "juste" : null;
    if (!s.ans2.trim()) s.pts = 0;
    what.append(createEl("b", "", stationTitle(s)));
    if (s.st) what.append(createEl("span", "yours", s.ans.trim() ? `Votre r\xE9ponse : ${s.ans.trim()}` : "Pas de r\xE9ponse"));
    let advice = s.st && !s.repere ? ANSWER_ADVICE[grade] : "";
    if (advice) what.append(createEl("span", "yours", advice));
    what.onclick = () => stationSee(i);
    let mine = s.ans2.trim();
    ask.append(
      createEl("b", "", s.q),
      createEl("span", "yours", mine ? `Votre r\xE9ponse : ${mine}` : "Pas de r\xE9ponse"),
      createEl("span", "due", `Attendu : ${s.a}`),
    );
    let verdict = createEl("button", "verdict"),
      marks = (full === 1 ? [1, 0.5, 0] : [0.5, 0]).map((v) => {
        let b = createEl("button", "", stationMark(v));
        b.setAttribute("aria-label", `${stationMark(v)} point pour la question ${i + 1}`);
        b.onclick = () => ((s.pts = v), draw());
        choice.append(b);
        return [b, v];
      }),
      draw = () => {
        row.classList.toggle("ok", !!s.ok);
        verdict.textContent = s.ok ? "Juste" : "Faux";
        for (let [b, v] of marks) b.setAttribute("aria-pressed", s.pts === v);
        stationScore();
      };
    verdict.title = "Changer la correction";
    verdict.onclick = () => ((s.ok = !s.ok), examRevise(s.repere ? null : s.st.n, s.ok), draw());
    row.append(createEl("span", "num", String(i + 1)), what);
    if (s.st) row.append(verdict);
    else row.classList.add("bare");
    row.append(ask, choice);
    rows.push([row, draw]);
    box.append(row);
  });
  let btns = createEl("div", "endBtns"),
    again = createEl("button", "btn", "Nouvel examen"),
    quit = createEl("button", "btn", "Quitter");
  again.onclick = () => (quitExam(true), startTimed());
  quit.onclick = () => quitExam();
  btns.append(again, quit);
  box.append(btns);
  for (let [, draw] of rows) draw();
  let named = examState.list.filter((s) => s.st);
  if (stationTried()) examRecord(named.map((s) => [s.repere ? null : s.st.n, s.ok]));
  box.scrollTop = 0;
  viewOffset = -1;
  stationSee(examState.cur);
}
function stationSee(i) {
  examState.cur = i;
  let s = examState.list[i];
  $("#examRes")
    .querySelectorAll(".row")
    .forEach((r, k) => r.classList.toggle("cur", k === i));
  stationPlace(s);
  setHighlight(s.st || null);
}
// Back to what the training exam expects of the panel.
function timedClear() {
  clearInterval(clock.tick);
  examState.timed = false;
  examState.list = examState.all = examState.byId = null;
  for (let q of ["#examClock", "#exAns2", "#exQ"]) $(q).hidden = true;
  for (let q of ["#exAns", "#exPrev", "#exEnd", "#exNear"]) $(q).hidden = false;
  $("#exNext").textContent = "Suivante";
}

// ---- Course chapters (data/cours.json) and the Fiches musculaires quiz.
var course = null,
  courseFiches = [];
function initCourse(c) {
  if (!c) return;
  course = c;
  shownRead();
  shownApply();
  let by = new Map();
  names.forEach((x, k) => by.has(x[0]) || by.set(x[0], k));
  let id = (e) => by.get(e),
    ok = (k) => k != null;
  // A more precise French name than that of index.json, for two structures that have the same.
  for (let [e, fr] of Object.entries(c.noms || {})) {
    let k = id(e);
    if (ok(k)) names[k][1] = fr;
  }
  for (let [e, al] of Object.entries(c.alias)) {
    let k = id(e);
    if (ok(k)) names[k].push(...al);
  }
  for (let t of c.themes) t.set = new Set(t.n.map(id).filter(ok));
  for (let [e, f] of Object.entries(c.fiches)) {
    let k = id(e);
    if (ok(k))
      courseFiches.push({
        k,
        ...f,
      });
  }
  let og = {};
  let R = c.exam.map((x) => ({
    g: x.g,
    id: x.id,
    fr: x.t,
    box: x.box,
    views: x.views,
    deep: x.deep,
    ns: new Set(x.n.map(id).filter(ok)),
  }));
  for (let r of examRegions) r.g = "Autres r\xE9gions";
  examRegions.unshift(...R);
  let rs = $("#exRegion");
  rs.textContent = "";
  og = {};
  for (let r of examRegions) {
    if (!og[r.g]) {
      og[r.g] = createEl("optgroup");
      og[r.g].label = r.g;
      rs.append(og[r.g]);
    }
    let o = createEl("option", "", r.fr);
    o.value = r.id;
    og[r.g].append(o);
  }
  rs.value = R[0].id;
  rs.onchange();
}
// Changes when another quiz is asked for: a chapter still loading then no longer starts its own.
var quizAsk = 0;
async function startQuizFromMenu(m) {
  if (m === "motion") {
    closeOverlays();
    leaveMotion();
    return enterMotion({ quiz: true });
  }
  if (review.on || cases.on || qcm.on) quitQuiz();
  leaveBrain();
  let ask = ++quizAsk;
  let t = subjectPart();
  quizState.th = t ? t.set : null;
  if (m === "fiche" && !courseFiches.length) {
    toast("Fiches indisponibles.");
    return;
  }
  if (t || m === "fiche") {
    closeOverlays();
    if (!quizState.lay) quizState.lay = layers.map((r) => r.on);
    let need = new Set();
    if (t)
      for (let s of structures) {
        if (t.set.has(s.n)) need.add(s.sys);
      }
    if (m === "fiche") need.add(layers.findIndex((r) => r.key === "muscular"));
    for (let r of layers) {
      if (/^(regions|reference|fascia|insertions)$/.test(r.key)) need.delete(r.i);
    }
    if (!need.size) {
      toast("Ce chapitre n'a pas de structure affichable en 3D.");
      return;
    }
    toast("Chargement des couches…", 6e4);
    try {
      await Promise.all(layers.map((r) => setLayer(r, need.has(r.i))));
    } catch {
      if (ask !== quizAsk) return;
      toast("");
      restoreQuizLayers();
      return;
    }
    if (ask !== quizAsk) return;
    toast("");
  }
  startQuiz(m, false, subject.only && !!t);
  if (quizState.on) {
    if (t) $("#quizMode").textContent += " \xB7 " + t.full;
  } else restoreQuizLayers();
}
function nextFicheQuestion() {
  let P = courseFiches.filter((f) => !quizState.th || quizState.th.has(f.k));
  if (P.length < 4) P = courseFiches;
  let f,
    left = quizLeft(P, (x) => x.k);
  do f = left[(Math.random() * left.length) | 0];
  while (left.length > 1 && quizState.cur && quizState.cur.k === f.k);
  askFiche(P, f);
}
// Shows a question about the fiche f; the wrong answers come from P first.
function askFiche(P, f) {
  freshScreen();
  Object.assign(quizState, {
    cur: f,
    tries: 0,
    lock: false,
  });
  $("#quizScore").textContent = `${quizState.score} / ${quizState.total}`;
  let T = [
      ["n", "Innervation"],
      ["a", "Action"],
      ["o", "Origine"],
      ["i", "Terminaison"],
      ["w", ""],
    ][(Math.random() * 5) | 0],
    e = $("#quizPrompt"),
    n = $("#quizChoices");
  n.textContent = "";
  e.textContent = "";
  let st = structures.filter((s) => s.n === f.k && s.meshes.length && !s.hidden && layers[s.sys].on);
  // A whole muscle the atlas only has in heads or parts (biceps, deltoid, trapezius): show one of them; none: clear the last highlight.
  if (!st.length) {
    let b = " of " + names[f.k][0].replace(/ muscle$/, "").toLowerCase();
    st = structures.filter(
      (s) =>
        layers[s.sys].key === "muscular" && s.meshes.length && !s.hidden && !/bursa/i.test(s.id) && names[s.n][0].toLowerCase().includes(b),
    );
  }
  let s0 = st.find((s) => s.side !== 2) || st[0],
    show = () => {
      if (s0) {
        fadeOthers = true;
        setHighlight(s0);
        markAllChunksDirty();
        frameStructures(s0, 2.6);
      } else {
        fadeOthers = false;
        setHighlight(null);
        markAllChunksDirty();
      }
    },
    opts;
  if (T[0] === "w") {
    e.append("Quel muscle ?", createEl("small", "", "Origine : " + f.o + " \xB7 Terminaison : " + f.i));
    fadeOthers = false;
    setHighlight(null);
    markAllChunksDirty();
    let o = [],
      seen = new Set([displayName(f.k)]);
    for (let x of shuffle([...P, ...courseFiches])) {
      if (!seen.has(displayName(x.k)) && o.length < 3) {
        seen.add(displayName(x.k));
        o.push(x);
      }
    }
    opts = shuffle([[displayName(f.k), true], ...o.map((x) => [displayName(x.k), false])]);
  } else {
    e.append(T[1] + " : " + displayName(f.k) + " ?");
    show();
    // Also left out: the answers of other muscles that would be right here too, or right but less complete (proches, data/cours.json).
    let o = [],
      seen = new Set([f[T[0]], ...(course.proches?.[T[0]]?.[names[f.k][0]] || []).map((m) => course.fiches[m]?.[T[0]])]);
    for (let x of shuffle([...P, ...courseFiches])) {
      if (!seen.has(x[T[0]]) && o.length < 3) {
        seen.add(x[T[0]]);
        o.push(x[T[0]]);
      }
    }
    opts = shuffle([[f[T[0]], true], ...o.map((v) => [v, false])]);
  }
  let right;
  for (let [v, good] of opts) {
    let h = createEl("button", "btn", v);
    if (good) right = h;
    h.onclick = () => {
      if (quizState.lock) return;
      quizState.lock = true;
      quizState.total++;
      if (good) quizState.score++;
      reviewRecord(f.k, good);
      h.classList.add(good ? "ok" : "bad");
      right.classList.add("ok");
      let dl = createEl("dl");
      for (let [k, l] of [
        ["o", "Origine"],
        ["i", "Terminaison"],
        ["a", "Action"],
        ["n", "Innervation"],
      ])
        dl.append(createEl("dt", "", l), createEl("dd", "", f[k]));
      let nx = createEl("button", "btn", "Suivante");
      nx.onclick = nextQuestion;
      n.append(createEl("b", "", displayName(f.k)), dl, nx);
      show();
      $("#quizScore").textContent = `${quizState.score} / ${quizState.total}`;
      nx.scrollIntoView({
        block: "nearest",
      });
    };
    n.append(h);
  }
}
// ---- Cerveau (#tBrain) : seul l'encéphale reste (groupe Brain du système nerveux, sans méninges, nerfs, moelle ni organes des sens)
// et les autres couches s'éteignent. Le filtre passe par tf (brK), pas par hidden : dissection, Annuler et « tout réafficher » ne portent
// que sur ce que l'on fait dans le mode. Un second appui, un quiz ou un examen rendent l'état d'avant : couches, masquées, annulation,
// Estomper, caméra. Recentrer y recadre l'encéphale (brFr).
var brainKeep = null,
  brainSaved = null;
function frameBrain(dir) {
  let b = unionBoxes([...(brainKeep || groupMembers(atlasIndex.groups.findIndex((g) => names[g[0]][0] === "Brain")).filter((s) => s.chunk))]);
  if (b.isEmpty()) return;
  let s = b.getBoundingSphere(new Sphere());
  flyTo(s.center, s.radius * 0.9, (dir || (brainSaved?.female ? new Vector3(0.45, 0.5, 1) : new Vector3(1, 0.2, 0.5))).normalize());
}
// What « Cerveau » and « Bassin féminin » put away, and leaveBrain gives back.
function soloState() {
  return {
    lay: layers.map((r) => r.on),
    hid: new Set(structures.filter((s) => s.hidden)),
    nc: undoStack.slice(),
    ti: fadeOthers,
    t: (cameraTween ? cameraTween.toT : controls.target).clone(),
    p: (cameraTween ? cameraTween.toP : camera.position).clone(),
  };
}
async function toggleBrain() {
  if (brainSaved) {
    let other = brainSaved.female;
    leaveBrain();
    if (!other) return;
  }
  let nv = layers.find((r) => r.key === "nervous");
  if (!nv) return;
  let G = atlasIndex.groups,
    b = G.findIndex((g) => names[g[0]][0] === "Brain"),
    st = (brainSaved = soloState());
  brainFull = groupMembers(b).filter((s) => s.sys === nv.i);
  brainKeep = new Set(brainFull);
  brainAll = new Set([...brainFull, ...groupMembers(G.findIndex((g) => names[g[0]][0] === "Meninges")).filter((s) => s.sys === nv.i)]);
  loadNeuro()
    .then((d) => d.near.n.forEach((id) => [id, otherSide(id)].forEach((k) => structById.has(k) && brainAll && brainAll.add(structById.get(k)))))
    .catch(() => {});
  $("#tBrain").setAttribute("aria-pressed", true);
  if (selected && !brainKeep.has(selected)) deselect();
  if (!(await soloShow(nv))) return;
  if (brainSaved === st) {
    toast("Encéphale seul. Touchez de nouveau « Cerveau » pour revenir.", 3500);
    frameBrain();
  }
}
// Leaves one layer on. False when it could not load, or when the mode was left meanwhile.
async function soloShow(layer) {
  let st = brainSaved;
  for (let r of layers) {
    if (r !== layer && r.on) setLayer(r, false);
  }
  undoStack.length = 0;
  markAllChunksDirty();
  updateHiddenChip();
  if (layer.state !== "on") toast(`Chargement : ${layer.fr}\u2026`, 6e4);
  let face = new Texture();
  face.colorSpace = "srgb";
  shaderWarm("cut", [materials.plain, highlightMaterial, cutMaterial(face)], { planes: [new Plane(new Vector3(0, 0, -1), 0)] });
  try {
    await setLayer(layer, true);
  } catch {
    if (brainSaved === st) leaveBrain();
    return false;
  }
  return brainSaved === st;
}
// ---- Lobes (#tLobes, in brain mode, or whenever the nervous layer is shown among the others; there, « Ouvrir le crâne » takes away what
// covers the brain: the bones of the vault with their muscles, insertions and regions, the base stays): takes away or puts back at once a whole hemisphere, or one lobe of one side, never gyrus by
// gyrus. LOBES: [key, French name, group in the index]. A sulcus between two lobes goes with either; the telencephalic white matter (a
// hemisphere-shaped shell that hides everything deep) goes with the first lobe of its side. The hippocampus, in the limbic lobe of the
// model, is deep and stays. Undoable like any hiding; the buttons read what is hidden, so dissection and « tout réafficher » keep them right.
var LOBES = [
    ["F", "Frontal", "Frontal lobe"],
    ["P", "Pariétal", "Parietal lobe"],
    ["T", "Temporal", "Temporal lobe"],
    ["O", "Occipital", "Occipital lobe"],
    ["L", "Limbique", "Limbic lobe"],
    ["I", "Insula", "Insula"],
  ],
  LOBE_ALL = LOBES.map((l) => l[0]).join(""),
  LOBE_OF = {
    Hippocampus: "",
    "Dentate gyrus": "",
    "Longitudinal striae": "",
    "White matter of telencephalon": LOBE_ALL,
    "Medial occipitotemporal gyrus (Parahippocampal*)": "L",
    "Insula (Subcentral gyrus and ant. and post. sulci*)": "P",
    "Anterior occipital sulcus*": "TO",
    "Central sulcus": "FP",
    "Circular sulcus of insula": "I",
    "Collateral sulcus": "TL",
    "Lat_Fis-post": "PT",
    "Posterior transverse collateral sulcus": "TO",
    "Parieto-occipital sulcus": "PO",
    "Subparietal sulcus": "PL",
    "Sulcus interm_prim-Jensen": "P",
  },
  lobeParts = null;
function lobeList() {
  if (lobeParts) return lobeParts;
  let group = (en) => atlasIndex.groups.findIndex((e) => names[e[0]][0] === en),
    m = new Map();
  for (let [k, , en] of [...LOBES, ["", "", "Interlobar sulci"], [LOBE_ALL, "", "Cerebral tracts"], ["", "", "Telencephalon"]])
    for (let s of groupMembers(group(en))) {
      let l = LOBE_OF[names[s.n][0]] ?? k;
      if (l && !m.has(s)) m.set(s, l);
    }
  return (lobeParts = [...m].map(([s, l]) => ({ s, l })));
}
function lobeIn(k, side) {
  return lobeList().some((p) => p.l === k && p.s.side === side && !p.s.hidden);
}
// Puts the lobes ks ("FP"…) of the given sides (1 left, 2 right) in place (on) or away.
function lobeSet(ks, sides, on) {
  let out = [];
  for (let side of sides) {
    let away = LOBES.map((l) => l[0]).filter((k) => (ks.includes(k) ? !on : !lobeIn(k, side)));
    for (let { s, l } of lobeList())
      if (s.side === side && [...l].some((k) => ks.includes(k)) && s.hidden === on && (on ? ![...l].some((k) => away.includes(k)) : true)) out.push(s);
  }
  if (on) showStructures(out);
  else hideStructures(out);
}
function lobeReady() {
  let nv = layers.find((r) => r.key === "nervous");
  return brainSaved ? !brainSaved.female : (!!nv && nv.on && nv.state === "on" && !quizState.on && !examState.on && !motion.on && !masteryKeep);
}
var skullParts = null;
function skullList() {
  if (skullParts) return skullParts;
  let group = (en) => groupMembers(atlasIndex.groups.findIndex((e) => names[e[0]][0] === en));
  return (skullParts = [
    ...structures.filter((s) => /^(Frontal|Parietal|Occipital|Temporal) bone(\.[lr])?$/.test(s.id) || /^(Temporalis muscle|Superficial layer of temporal fascia)\b/.test(names[s.n][0])),
    ...group("Bones of cranium").filter((s) => layers[s.sys].key === "insertions"),
    ...group("Epicranius muscle"),
    // groupMembers leaves the regions out: read from the structures themselves.
    ...structures.filter((s) => layers[s.sys].key === "regions" && (names[atlasIndex.groups[s.grp]?.[0]]?.[0] === "Regions of epicranium" || /^Hairs of (head|eyebrow)/.test(s.id))),
  ]);
}
function lobeSync() {
  let ready = lobeReady();
  $("#tLobes").hidden = !ready;
  let pelvis = !!brainSaved?.female;
  $("#tStudy").hidden = !brainKeep || pelvis;
  if ($("#tStudy").hidden) $("#studyMenu").hidden = true;
  $("#tPelvis").hidden = !pelvis;
  if (!pelvis) $("#pelvisMenu").hidden = true;
  $("#tBrain").hidden = pelvis; // one mode at a time in the toolbar: four buttons at most on a phone
  $("#tFemale").hidden = !!brainSaved && !pelvis;
  if (!ready) return void ($("#lobeMenu").hidden = true);
  let bones = layers.find((r) => r.key === "skeletal");
  $("#lobeSkull").hidden = !!brainKeep || !bones.on;
  $("#lobeSkull").setAttribute("aria-pressed", skullList().every((s) => s.hidden || layers[s.sys] !== bones));
  let any = false;
  for (let b of document.querySelectorAll("#lobeGrid button")) {
    let on = [...b.dataset.l].some((k) => lobeIn(k, +b.dataset.side));
    any ||= on;
    b.setAttribute("aria-pressed", on);
  }
  $("#lobeDeep").setAttribute("aria-pressed", !any);
}
function lobeMenuBuild() {
  for (let [k, fr] of [[LOBE_ALL, "Entier"], ...LOBES]) {
    $("#lobeGrid").append(createEl("span", "", fr));
    for (let [side, t, long] of [
      [1, "G", "gauche"],
      [2, "D", "droit"],
    ]) {
      let b = createEl("button", "", t);
      b.dataset.l = k;
      b.dataset.side = side;
      b.setAttribute("aria-label", k === LOBE_ALL ? `Hémisphère ${long} entier` : `${fr} ${long}`);
      b.onclick = () => lobeSet(k, [side], b.getAttribute("aria-pressed") !== "true");
      $("#lobeGrid").append(b);
    }
  }
  $("#lobeSkull").onclick = () => {
    if ($("#lobeSkull").getAttribute("aria-pressed") === "true") return showStructures(skullList());
    hideStructures(skullList());
    frameBrain();
  };
  $("#lobeDeep").onclick = () => {
    let on = $("#lobeDeep").getAttribute("aria-pressed") === "true";
    lobeSet(LOBE_ALL, [1, 2], on);
    if (on) frameBrain();
    else flyTo(new Vector3(0, 1.622, 0), 0.052, new Vector3(1, 0.35, 0.6).normalize());
  };
}
function leaveBrain() {
  // Every other mode calls this on entering: « Ma maîtrise » gives way at the same time.
  leaveMastery();
  let b = brainSaved;
  if (!b) return;
  if (!selected && !selectedGroup) deselect(); // closes the sheet of a theme or a section
  cutClose();
  brainSaved = brainKeep = brainAll = studyTheme = null;
  toast("");
  for (let id of ["#tBrain", "#tFemale"]) $(id).setAttribute("aria-pressed", false);
  for (let s of structures) {
    if (s.hidden !== b.hid.has(s)) s.hidden = !s.hidden;
  }
  undoStack.length = 0;
  undoStack.push(...b.nc);
  fadeOthers = b.ti;
  $("#aFade").setAttribute("aria-pressed", fadeOthers);
  layers.forEach((r, j) => r.on !== b.lay[j] && setLayer(r, b.lay[j]).catch(() => {}));
  if (selected && selected.hidden) deselect();
  markAllChunksDirty();
  updateHiddenChip();
  camGo(b.t, b.p);
}

// ---- Study of the central nervous system (#tStudy, brain mode only). A theme of the course (data/neuro.json) shows its structures
// alone (brainKeep) and opens a sheet: text with clickable structures, list, quiz on the theme. The sheet of every brain structure gains
// its relations (neuroSheet): those of the course, by face, then what touches it in the atlas, by face (data/neuro-voisins.json, written
// by outils/snc/voisins.py for the left side; .l and .r are swapped for the right). « Montrer les rapports » keeps that structure and
// its neighbours only. brainAll: all that brain mode can show, deep vessels and pineal gland included, so a link to one of them adds it
// to the view (studyAdd) instead of leaving the mode.
var neuro = null,
  neuroP = null,
  brainAll = null,
  brainFull = null,
  studyTheme = null,
  studyN = 0; // the last view asked for: an earlier one still loading its layers gives up
var NEAR_FACES = { S: "En haut", I: "En bas", A: "En avant", P: "En arrière", M: "En dedans", L: "En dehors", T: "Se croise avec", D: "Située dans", C: "Contient" };
function loadNeuro() {
  let get = (f) => fetch(`data/${f}.json`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(f))));
  return (neuroP ||= Promise.all([get("neuro"), get("neuro-voisins")]).then(
    ([a, near]) => {
      neuro = { ...a, near };
      studyMenuBuild();
      return neuro;
    },
    (e) => {
      neuroP = null;
      throw e;
    },
  ));
}
var otherSide = (id) => id.replace(/\.([lr])$/, (m, s) => (s === "l" ? ".r" : ".l"));
// Neighbours of a structure: [[face, [structures]]…], or null.
function neighbours(st) {
  let f = neuro.near.v[st.side === 2 ? otherSide(st.id) : st.id];
  if (!f) return null;
  return Object.keys(NEAR_FACES)
    .filter((k) => f[k])
    .map((k) => [
      k,
      f[k]
        .map((q) => {
          let id = neuro.near.n[q < 0 ? -q - 1 : q];
          return structById.get(q < 0 !== (st.side === 2) ? otherSide(id) : id);
        })
        .filter(Boolean),
    ]);
}
// Text of the course: [English name|text] becomes a link to that structure, on the given side.
function studyText(o, txt, side) {
  txt.split(/\[([^[\]|]+)\|([^\]]+)\]/).forEach((x, k, a) => {
    if (k % 3 === 0) o.append(x);
    else if (k % 3 === 1) {
      let b = structureLink(x, side);
      b.className = "inl";
      b.textContent = a[k + 1];
      o.append(b);
    }
  });
  return o;
}
function studyMembers(t) {
  return t.s.flatMap((x) =>
    x[0] === "@" ? groupMembers(atlasIndex.groups.findIndex((g) => names[g[0]][0] === x.slice(1))) : structsByEnglishName.get(x) || [],
  );
}
function studyAdd(i) {
  if (!brainAll || !brainAll.has(i)) return false;
  brainKeep.add(i);
  markAllChunksDirty();
  return true;
}
// Shows the structures of the set alone, whatever was put away before; loads the layers they need.
async function studyShow(set) {
  let n = ++studyN;
  let need = [...new Set([...set].map((s) => s.sys))].map((k) => layers[k]).filter((l) => !l.on || l.state !== "on"),
    mode = brainSaved;
  if (need.length) toast(`Chargement : ${need.map((l) => l.fr).join(", ")}…`, 6e4);
  try {
    await Promise.all(need.map((l) => setLayer(l, true)));
  } finally {
    if (need.length) toast("");
  }
  if (!mode || brainSaved !== mode || n !== studyN) return false;
  brainKeep = set;
  for (let s of set) s.hidden = false;
  undoStack.length = 0;
  fadeOthers = false;
  markAllChunksDirty();
  updateHiddenChip();
  return true;
}
// t: a theme, or null for the whole brain.
async function studyOpen(t) {
  studyTheme = t;
  deselect();
  if (!(await studyShow(new Set(t ? studyMembers(t) : brainFull))) || studyTheme !== t) return;
  for (let b of document.querySelectorAll("#studyThemes button, #pelvisThemes button")) b.setAttribute("aria-pressed", (t ? t.id : "") === b.dataset.t);
  if (!t) return frameBrain();
  frameBrain(new Vector3().fromArray(t.vue));
  studySheet(t);
}
function studyHead(title, sub, chip) {
  $("#sheet").hidden = false;
  $("#sName").textContent = title;
  $("#sSub").textContent = sub;
  $("#actions").hidden = true;
  let o = $("#sheetBody");
  o.textContent = "";
  o.append(createEl("span", "chip", chip));
  requestRender();
  return o;
}
function studyList(o, title, sts) {
  o.append(createEl("h3", "", `${title} (${sts.length})`));
  let d = createEl("div", "links");
  for (let s of sts) d.append(studyLink(s, displayName(s.n)));
  o.append(d);
}
function studyLink(st, txt) {
  let b = createEl("button", "link", txt);
  b.onclick = () => selectStructure(st, { focus: true });
  return b;
}
function studySheet(t) {
  let o = brainSaved?.female ? studyHead(t.fr, "Texte rédigé par IA, à vérifier dans un ouvrage d'anatomie", "Bassin féminin") : studyHead(t.fr, `${t.cours} · synthèse corrigée`, "Étude du système nerveux central");
  for (let p of t.txt) o.append(studyText(createEl("p"), p, 1));
  let q = createEl("div", "endBtns");
  for (let [m, fr] of [
    ["find", "Quiz : localiser"],
    ["name", "Quiz : nommer"],
  ]) {
    let b = createEl("button", "btn", fr);
    b.onclick = () => startQuiz(m, true);
    q.append(b);
  }
  o.append(q);
  studyList(o, "Structures du thème", [...new Map([...brainKeep].filter((s) => s.side !== 2 && s.meshes.length).map((s) => [s.n, s])).values()]);
}
// Relations in the sheet of a structure (called by fillSheet).
// Where the shape of a rebuilt structure comes from (atlasIndex.snc.sources, written by outils/snc/generer.py).
var SNC_FROM = {
  allen: "Forme tirée de l'atlas Allen Human Reference Atlas 3D 2020 (cerveau humain annoté à la main), ajustée à ce cerveau.",
  neudorfer: "Forme tirée de l'atlas de Neudorfer et collègues, 2020 (IRM de 990 sujets), ajustée à ce cerveau.",
  cit168: "Forme tirée de l'atlas CIT168 de Pauli et collègues, 2018 (IRM de 168 sujets), ajustée à ce cerveau.",
  hcp: "Trajet et largeur tirés de l'atlas HCP1065 de Yeh, 2022 (IRM de diffusion de 1065 sujets), ajustés à ce cerveau ; les stries sont dessinées.",
  irm: "Forme tirée ou contrôlée sur l'IRM d'un cerveau entier à 7 T (Edlow et collègues, 2019), ajustée à ce cerveau.",
  cervelet: "Surface du modèle ; limite avec la substance blanche tirée de l'IRM à 7 T d'Edlow et collègues, 2019. Les plis fins de la surface sont dessinés.",
  modele: "Forme du modèle, retouchée d'après le cours.",
  cours: "Forme redessinée d'après le cours, à sa place et avec ses rapports.",
  crane: "Surface tirée de la face interne du crâne de l'atlas. Affichée seulement quand elle est choisie, pour ne pas cacher ce qu'elle enveloppe.",
  citerne: "Espace mesuré entre le cerveau et le crâne de l'atlas ; ses limites avec les citernes voisines sont schématiques. Affichée seulement quand elle est choisie.",
  moelle: "Section du modèle, conduite le long du canal vertébral avec le calibre de chaque segment (Frostell et collègues, 2016 ; Gray). Les limites des faisceaux sont celles d'un schéma.",
};
function neuroSheet(o, i) {
  if (!/^(nervous|arteries|veins|visceral)$/.test(layers[i.sys].key)) return;
  let d = createEl("div");
  o.append(d);
  loadNeuro()
    .then(() => {
      let near = neighbours(i),
        rap = near && neuro.rap[names[i.n][0]];
      if (selected !== i) return;
      let from = SNC_FROM[atlasIndex.snc.sources?.[names[i.n][0]]],
        told = () => {
          if (from) d.append(createEl("p", "en", from));
          else if (i.i >= atlasIndex.snc.structs && i.i < atlasIndex.snc.end)
            d.append(createEl("p", "en", "Absente du modèle d'origine : forme schématique reconstruite d'après le cours, à sa place et avec ses rapports."));
        };
      if (!near) return told(); // spinal cord, meninges: no table of neighbours
      let btns = createEl("div", "endBtns"),
        show = createEl("button", "btn", "Montrer les rapports en 3D");
      show.onclick = () => studyNear(i);
      btns.append(show);
      if (studyTheme) {
        let b = createEl("button", "btn", `‹ ${studyTheme.fr}`);
        b.onclick = () => (deselect(), studySheet(studyTheme));
        btns.append(b);
      }
      d.append(btns);
      told();
      if (rap) {
        let l = createEl("dl", "rap");
        for (let [k, t] of rap) l.append(createEl("dt", "", k), studyText(createEl("dd"), t, i.side));
        d.append(createEl("h3", "", "Rapports (cours)"), l);
      }
      let l = createEl("dl", "rap");
      for (let [k, sts] of near) {
        let r = createEl("dd", "links");
        r.append(...sts.map((s) => studyLink(s, displayName(s.n) + (s.side && i.side && s.side !== i.side ? " (côté opposé)" : ""))));
        l.append(createEl("dt", "", NEAR_FACES[k]), r);
      }
      d.append(createEl("h3", "", "Au contact dans l'atlas"), l);
    })
    .catch(() => {});
}
// The structure in place among its neighbours, seen through (« Estomper » makes them solid). What contains it stays out of the way.
async function studyNear(i) {
  if (!brainSaved || brainSaved.female) await toggleBrain();
  let set = new Set([i]);
  for (let [k, sts] of neighbours(i)) for (let s of sts) if (k !== "D" && names[s.n][0] !== "White matter of telencephalon") set.add(s);
  if (!(await studyShow(set))) return;
  await selectStructure(i, {});
  fadeOthers = true;
  undoStack.push(FADE_MARK);
  $("#aFade").setAttribute("aria-pressed", true);
  markAllChunksDirty();
  updateHiddenChip();
  frameStructures(i, 2.2);
}
function studyMenuBuild() {
  for (let t of [...neuro.themes, null]) {
    let b = createEl("button", "", t ? t.fr : "Tout l'encéphale");
    b.dataset.t = t ? t.id : "";
    b.setAttribute("aria-pressed", !t);
    b.onclick = () => {
      $("#studyMenu").hidden = true;
      studyOpen(t).catch(() => {});
    };
    $("#studyThemes").append(b);
  }
  for (let c of [...neuro.coupes, null]) {
    let b = createEl("button", "", c ? c.fr : "Plan mobile");
    b.title = c ? `${c.titre} : ${c.txt}` : "Couper ce qui est affiché par un plan que l'on déplace";
    b.onclick = () => {
      $("#studyMenu").hidden = true;
      if (c) studyCut(c).catch(() => {});
      else cutOpen(2);
    };
    $("#studyCuts").append(b);
  }
}

// ---- Sections of the brain (cut, #cutBar): a clipping plane moved by a slider, frontal, horizontal or sagittal, closed by the section
// itself: each shown structure that the plane crosses is filled with its colour in a texture (cutDraw, even-odd fill of its triangles'
// intersections, the largest first), redrawn by updateChunks, so it follows hiding and selection. Ventricles are dark, as on a scan.
// cut.id keeps the structure of each pixel: a tap on the section selects it. Seen from the front, from above or from the left.
var cut = null;
var cutMaterial = (map) => new MeshBasicMaterial({ map, side: DoubleSide, alphaTest: 0.5, toneMapped: false });
function cutOpen(a, v) {
  let box = unionBoxes([...brainKeep].filter((s) => isShown(s) && s.meshes.length));
  if (box.isEmpty()) return;
  if (cut) cutClose();
  explodeSet(0);
  let lo = box.min.getComponent(a) + 5e-4,
    hi = box.max.getComponent(a) - 5e-4,
    canvas = document.createElement("canvas"),
    map = new Texture(canvas),
    geo = new BufferGeometry();
  map.colorSpace = "srgb";
  geo.setAttribute("position", new BufferAttribute(new Float32Array(12), 3));
  geo.setAttribute("place", new BufferAttribute(new Uint16Array(16), 4)); // read by the depth pass
  geo.setAttribute("uv", new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  let mesh = new Mesh(geo, cutMaterial(map));
  mesh.frustumCulled = false;
  scene.add(mesh);
  cut = { a, v: MathUtils.clamp(v ?? (a ? (lo + hi) / 2 : 0.001), lo, hi), lo, hi, canvas, map, mesh, list: [] };
  renderer.clippingPlanes = [new Plane(new Vector3().setComponent(a, -1), cut.v)];
  let r = $("#cutBar input");
  Object.assign(r, { min: lo * 1e3, max: hi * 1e3, step: 0.5, value: cut.v * 1e3 });
  for (let b of document.querySelectorAll("#cutBar [data-a]")) b.setAttribute("aria-pressed", +b.dataset.a === a);
  markAllChunksDirty();
  updateHiddenChip();
  let s = box.getBoundingSphere(new Sphere());
  flyTo(s.center.setComponent(a, cut.v), s.radius * 0.8, new Vector3(0, 0, a === 1 ? -0.02 : 0.02).setComponent(a, 1).normalize()); // from above: forehead up
}
function cutMove(v) {
  if (!cut) return;
  cut.v = v;
  renderer.clippingPlanes[0].constant = v;
  chunksDirty = true;
  requestRender();
}
function cutClose() {
  if (!cut) return;
  scene.remove(cut.mesh);
  cut.map.dispose();
  cut.mesh.geometry.dispose();
  cut.mesh.material.dispose();
  cut = null;
  renderer.clippingPlanes = [];
  chunksDirty = true;
  updateHiddenChip();
  requestRender();
}
// A section of the course: whole brain, its plane, and the list of what it crosses, the largest first.
async function studyCut(c) {
  await studyOpen(null);
  if (!brainSaved) return;
  cutOpen("xyz".indexOf(c.axe), c.axe === "y" ? 1.6 + c.v / 1e3 : c.v / 1e3);
  // cadre: [height, radius] in mm, a closer view of the midline of a frontal section, too small on a phone when the whole brain is in view.
  if (c.cadre && cut) flyTo(new Vector3(0, 1.6 + c.cadre[0] / 1e3, cut.v), c.cadre[1] / 1e3, new Vector3(0, 0.02, 1).normalize());
  updateChunks();
  let o = studyHead(`${c.fr} : ${c.titre}`, "Cours 7 · synthèse corrigée", "Coupes du cerveau");
  o.append(createEl("p", "", c.txt), createEl("p", "en", "Touchez la coupe pour nommer une structure ; faites glisser le curseur pour déplacer le plan."));
  if (c.bilan != null) cutSummary(o, c.bilan);
  studyList(o, "Structures coupées", [...new Map(cut.list.map((s) => [s.n, s])).values()]);
  $("#sheet").scrollTop = 0;
}
// What the three frontal sections of neuro.bilan show or miss: {title: [[French name, English name or "@group", [seen, where] per section]…]}. A row
// is « visible » when the section crosses it; outils/coupes-qcm.mjs checks each row against the model.
function studyLinkTo(en) {
  if (en[0] !== "@") return structureLink(en, 1);
  let g = atlasIndex.groups.findIndex((x) => names[x[0]][0] === en.slice(1)),
    b = createEl("button", "", displayName(atlasIndex.groups[g][0]));
  b.onclick = () => selectGroup(g, { focus: true });
  return b;
}
var cutMark = (seen) => createEl("span", seen ? "vis" : "vis no", seen ? "✓" : "✗");
function cutSummary(o, k) {
  for (let [title, rows] of Object.entries(neuro.bilan)) {
    let list = createEl("ul", "vislist");
    for (let [fr, en, ...per] of rows) {
      let [seen, where] = per[k],
        li = createEl("li"),
        name = studyLinkTo(en),
        txt = createEl("div");
      name.className = "inl";
      txt.append(name, createEl("small", "", fold(name.textContent) === fold(fr) ? "" : ` ${fr}`), createEl("p", "", `${seen ? "Visible" : "Non visible"}. ${where}`));
      li.append(cutMark(seen), txt);
      list.append(li);
    }
    o.append(createEl("h3", "", title), list);
  }
  let d = createEl("details", "wiki"),
    t = createEl("table", "viscmp"),
    head = createEl("tr");
  head.append(createEl("th", "", "Structure"), ...neuro.coupes.filter((c) => c.bilan != null).map((c) => createEl("th", "", c.fr)));
  t.append(head);
  for (let [fr, , ...per] of Object.values(neuro.bilan).flat()) {
    let tr = createEl("tr");
    tr.append(createEl("td", "", fr));
    for (let [seen] of per) {
      let td = createEl("td");
      td.append(cutMark(seen));
      td.setAttribute("aria-label", seen ? "visible" : "non visible");
      tr.append(td);
    }
    t.append(tr);
  }
  d.append(createEl("summary", "", "Comparer les trois coupes"), t);
  o.append(d);
}
function cutDraw() {
  let { a, v, canvas } = cut,
    U = a === 0 ? 2 : 0,
    W = a === 1 ? 2 : 1,
    res = isLite ? 4000 : 7000,
    sts = [...brainKeep].filter((s) => s.chunk && isShown(s) && s.box.min.getComponent(a) < v && s.box.max.getComponent(a) > v),
    box = unionBoxes(sts),
    u0 = box.min.getComponent(U) - 1e-3,
    w0 = box.min.getComponent(W) - 1e-3,
    nu = Math.max(1, Math.ceil((box.max.getComponent(U) + 1e-3 - u0) * res)) || 1,
    nw = Math.max(1, Math.ceil((box.max.getComponent(W) + 1e-3 - w0) * res)) || 1,
    mid = -u0 * res,
    id = new Uint16Array(nu * nw),
    fills = [];
  for (let s of sts) {
    let p = s.chunk.pos,
      t = s.chunk.all,
      rows = [];
    for (let k = s.i0; k < s.i1; k += 3) {
      let up = p[t[k] * 3 + a] > v;
      if (up === p[t[k + 1] * 3 + a] > v && up === p[t[k + 2] * 3 + a] > v) continue;
      let q = [t[k] * 3, t[k + 1] * 3, t[k + 2] * 3],
        d = q.map((j) => p[j + a] - v),
        x = [];
      for (let e = 0; e < 3; e++) {
        let i = q[e],
          j = q[(e + 1) % 3],
          di = d[e],
          dj = d[(e + 1) % 3];
        if (di > 0 === dj > 0) continue;
        let f = di / (di - dj);
        x.push((p[i + U] + (p[j + U] - p[i + U]) * f - u0) * res, (p[i + W] + (p[j + W] - p[i + W]) * f - w0) * res);
      }
      let lo = Math.ceil(Math.min(x[1], x[3]) - 0.5),
        hi = Math.ceil(Math.max(x[1], x[3]) - 0.5);
      for (let r = lo; r < hi; r++) (rows[r] ||= []).push(x[0] + ((x[2] - x[0]) * (r + 0.5 - x[1])) / (x[3] - x[1]));
    }
    let spans = [],
      area = 0;
    rows.forEach((x, r) => {
      x.sort((m, n) => m - n);
      // An open mesh leaves an odd row: the midline closes a half structure that reaches it, else the crossing that fills least without it goes.
      if (x.length % 2) {
        let end = s.side === 1 ? 0 : x.length - 1;
        if (a && s.side && Math.abs(x[end] - mid) < 2e-3 * res) x.splice(s.side === 1 ? 0 : x.length, 0, mid);
        else {
          let fill = (y) => y.reduce((m, e, k) => m + (k % 2 ? e : -e), 0),
            L = x.map((_, k) => fill(x.filter((_, j) => j !== k)));
          x.splice(L.indexOf(Math.min(...L)), 1);
        }
      }
      for (let k = 0; k < x.length; k += 2) {
        let i = Math.max(0, Math.round(x[k])),
          j = Math.min(nu, Math.round(x[k + 1]));
        if (j > i) {
          spans.push(r * nu + i, r * nu + j);
          area += j - i;
        }
      }
    });
    if (area) fills.push({ s, spans, area });
  }
  // The largest first, but what bridges the third ventricle goes over it, however small the ventricle is there.
  // The cerebellar lobules go first: the branches of their white matter, inside them, cover more than one lobule and would be hidden.
  let bridge = ({ s }) => /^(Anterior commissure|Posterior commissure|Interthalamic adhesion)$/.test(names[s.n][0]),
    lobule = ({ s }) => /^(Vermis of cerebellum|Cerebellar hemisphere)$/.test(names[atlasIndex.groups[s.grp]?.[0]]?.[0]);
  fills.sort((m, n) => bridge(m) - bridge(n) || lobule(n) - lobule(m) || n.area - m.area);
  fills.forEach(({ spans }, k) => {
    for (let j = 0; j < spans.length; j += 2) id.fill(k + 1, spans[j], spans[j + 1]);
  });
  let img = new ImageData(nu, nw),
    px = img.data,
    rgb = fills.map(({ s }) => {
      if (/ventricle|^Aqueduct/i.test(names[s.n][0])) return [22, 28, 38];
      return isSelectedPart(s) ? [255, 150, 60] : tintOf(s).map((c) => 255 * Math.pow(c / 255, 1 / 2.2));
    });
  for (let r = 0; r < nw; r++)
    for (let c = 0; c < nu; c++) {
      let k = r * nu + c,
        i = id[k];
      if (!i) continue;
      let edge = id[k + 1] !== i || id[k - 1] !== i || id[k + nu] !== i || id[k - nu] !== i ? 0.6 : 1,
        o = ((nw - 1 - r) * nu + c) * 4;
      for (let j = 0; j < 3; j++) px[o + j] = rgb[i - 1][j] * edge;
      px[o + 3] = 255;
    }
  if (canvas.width !== nu || canvas.height !== nw) {
    canvas.width = nu;
    canvas.height = nw;
    cut.map.dispose();
  }
  canvas.getContext("2d").putImageData(img, 0, 0);
  cut.map.needsUpdate = true;
  let { position: g, place } = cut.mesh.geometry.attributes;
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ].forEach(([m, n], k) => {
    let c = [];
    c[a] = v - 5e-5;
    c[U] = u0 + (m * nu) / res;
    c[W] = w0 + (n * nw) / res;
    g.setXYZ(k, ...c);
  });
  packVertices({ place: place.array, vx: [] }, 0, 4, { pos: g.array });
  g.needsUpdate = place.needsUpdate = true;
  Object.assign(cut, { id, nu, nw, u0, w0, U, W, res, list: fills.map((f) => f.s) });
}
// The structure under a tap on the section, or null (also when the section is seen from behind).
function cutPick(x, y) {
  let n = canvas.getBoundingClientRect(),
    p = new Vector3();
  if (camera.position.getComponent(cut.a) < cut.v) return null;
  pointerNdc.set(((x - n.left) / n.width) * 2 - 1, -((y - n.top) / n.height) * 2 + 1);
  raycaster.setFromCamera(pointerNdc, camera);
  if (!raycaster.ray.intersectPlane(renderer.clippingPlanes[0], p)) return null;
  let c = Math.floor((p.getComponent(cut.U) - cut.u0) * cut.res),
    r = Math.floor((p.getComponent(cut.W) - cut.w0) * cut.res),
    i = c >= 0 && r >= 0 && c < cut.nu && r < cut.nw ? cut.id[r * cut.nu + c] : 0;
  return i ? { st: cut.list[i - 1], p } : null;
}
function wireCut() {
  wireFemale();
  $("#cutBar input").oninput = (e) => cutMove(e.target.value / 1e3);
  $("#cutX").onclick = cutClose;
  for (let b of document.querySelectorAll("#cutBar [data-a]")) b.onclick = () => cutOpen(+b.dataset.a);
}

// ---- Female pelvis (#tFemale), built like « Cerveau » and sharing its state (brainSaved.female, brainKeep, sections, theme sheets, quiz): the
// body of the atlas is that of a man, so this pelvis stands alone, with its own bones, where his is. Its layer loads on opening. A
// structure of it chosen from the search opens the mode; a structure of the other body leaves it. Themes and texts: data/femme-etude.json.
var femaleStudy = null;
const isFemale = (s) => layers[s.sys].key === "female";
// Where each shape comes from (data/femme.json, sources, written by outils/femme/generer.py).
const FEMALE_FROM = {
  hra: "Forme reconstruite sur le corps d'une femme de 59 ans (Visible Human ; Human Reference Atlas, HuBMAP), allégée. Après la ménopause, l'utérus et les ovaires sont plus petits que chez une jeune adulte.",
  atlas: "Forme prise au corps masculin de l'atlas et amenée sur les os de ce bassin : attaches et trajet sont justes, épaisseur et courbure approchées.",
  schema: "Absente de la reconstruction d'origine : forme schématique, dessinée d'après les ouvrages entre les repères de ce bassin.",
};
async function toggleFemale() {
  if (brainSaved) {
    let other = !brainSaved.female;
    leaveBrain();
    if (!other) return false;
  }
  let layer = layers.find((l) => l.key === "female");
  if (!layer) return void toast("Le bassin féminin n'a pas pu être lu. Rechargez la page.", 4000);
  let st = (brainSaved = { ...soloState(), female: true });
  brainFull = layer.structs;
  brainKeep = new Set(brainFull);
  brainAll = new Set(brainFull);
  $("#tFemale").setAttribute("aria-pressed", true);
  if (selected && !isFemale(selected)) deselect();
  femaleMenu();
  if (!(await soloShow(layer)) || brainSaved !== st) return false;
  toast("Bassin féminin seul. Touchez de nouveau « Bassin » pour revenir.", 3500);
  frameBrain();
  return true;
}
function femaleMenu() {
  femaleStudy ||= fetch("data/femme-etude.json")
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(({ themes }) => {
      for (let t of [...themes, null]) {
        let b = createEl("button", "", t ? t.fr : "Tout le bassin");
        b.dataset.t = t ? t.id : "";
        b.onclick = () => {
          $("#pelvisMenu").hidden = true;
          studyOpen(t).catch(() => {});
        };
        $("#pelvisThemes").append(b);
      }
    })
    .catch(() => (femaleStudy = null));
}
function wireFemale() {
  let act = (fr, f) => {
    let b = createEl("button", "", fr);
    b.onclick = () => (($("#pelvisMenu").hidden = true), f());
    return b;
  };
  for (let [a, fr] of [
    [0, "Sagittale médiane"],
    [2, "Frontale"],
    [1, "Horizontale"],
  ])
    $("#pelvisCuts").append(act(fr, () => cutOpen(a)));
  $("#pelvisQuiz").append(
    act("Localiser", () => startQuiz("find", true)),
    act("Nommer", () => startQuiz("name", true)),
  );
}
function femaleSheet(o, i) {
  let from = isFemale(i) && FEMALE_FROM[female.from[names[i.n][0]]];
  if (from) o.append(createEl("p", "en", from));
}

// ---- Exploded view: in isolation, the « Écarter » slider pushes each shown structure away from the centre of the shown set, along
// the line from that centre to its own, up to 1.5 times that distance (attribute xpo, uniform xpK, #define EXPLODE while the slider is above 0, so it costs nothing
// otherwise). Taps do not select meanwhile: the meshes are hit-tested where they rest. Hiding or showing anything puts it back to 0.
var explodeU = { xpK: { value: 0 } },
  exploded = false,
  explodeCount = -1,
  explodeZero = null;
function addExplodeShader(m) {
  let prev = m.onBeforeCompile;
  m.onBeforeCompile = (t, r) => {
    if (prev) prev.call(m, t, r);
    t.uniforms.xpK = explodeU.xpK;
    t.vertexShader = t.vertexShader
      .replace("#include <common>", "#include <common>\n#ifdef EXPLODE\nattribute vec3 xpo;\nuniform float xpK;\n#endif")
      .replace("#include <project_vertex>", "#ifdef EXPLODE\ntransformed += xpo * xpK;\n#endif\n#include <project_vertex>");
  };
}
function explodeMaterials() {
  return [materials.bone, materials.muscle, materials.plain, materials.fascia, highlightMaterial].filter(Boolean);
}
function explodeSet(k) {
  k = Math.min(1, Math.max(0, k));
  if (k > 0 && !exploded) {
    let shown = structures.filter((s) => s.meshes.length && layers[s.sys].on && isShown(s));
    if (!shown.length) return;
    // Each side explodes about its own centre (a left + right group would otherwise only pull the two limbs apart).
    let all = unionBoxes(shown).getCenter(new Vector3()),
      C = [0, 1, 2].map((k) => {
        let b = unionBoxes(shown.filter((s) => s.side === k));
        return b.isEmpty() ? all : b.getCenter(new Vector3());
      }),
      c = new Vector3(),
      n = Math.max(...chunks.map((ch) => ch.pos.length / 3)),
      used = new Set();
    if (!explodeZero || explodeZero.count < n) explodeZero = new BufferAttribute(new Float32Array(n * 3), 3);
    for (let s of shown) {
      let ch = s.chunk;
      if (!used.has(ch)) {
        used.add(ch);
        if (!ch.xpoAttr) ch.xpoAttr = new BufferAttribute(new Float32Array(ch.pos.length), 3);
        ch.xpoAttr.array.fill(0);
      }
      s.box.getCenter(c).sub(C[s.side]).multiplyScalar(1.5);
      let A = ch.xpoAttr.array;
      for (let v = s.v0; v < s.v1; v++) {
        A[v * 3] = c.x;
        A[v * 3 + 1] = c.y;
        A[v * 3 + 2] = c.z;
      }
    }
    for (let ch of chunks) {
      let a = used.has(ch) ? ch.xpoAttr : explodeZero;
      if (a === ch.xpoAttr) a.needsUpdate = true;
      ch.geo.setAttribute("xpo", a);
      ch.mesh.frustumCulled = false;
    }
    glowSync();
    explodeDefine(true);
    exploded = true;
  } else if (k === 0 && exploded) {
    for (let ch of chunks) {
      ch.geo.deleteAttribute("xpo");
      ch.mesh.frustumCulled = true;
    }
    glowSync();
    explodeDefine(false);
    exploded = false;
  }
  explodeU.xpK.value = k;
  let r = $("#explode input");
  if (r && +r.value !== Math.round(k * 100)) r.value = Math.round(k * 100);
  requestRender();
}
function explodeDefine(on) {
  for (let m of explodeMaterials()) {
    let d = { ...(m.defines || {}) };
    if (on) d.EXPLODE = "";
    else delete d.EXPLODE;
    m.defines = d;
    m.needsUpdate = true;
  }
}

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
  dissecting = false;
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
  fadeOthers = false;
  for (let s of structures) s.hidden = false;
  undoStack.length = 0;
  $("#motion").hidden = false;
  $("#bar").hidden = true;
  $("#tools").hidden = true;
  $("#mvNote").hidden = true;
  $("#mvMain").textContent = "";
  updateHiddenChip();
  viewOffset = -1;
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
  fadeOthers = s.fade;
  layers.forEach((r, j) => r.on !== s.lay[j] && setLayer(r, s.lay[j]).catch(() => {}));
  markAllChunksDirty();
  updateHiddenChip();
  viewOffset = -1;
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
  viewOffset = -1;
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
  viewOffset = -1;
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
  viewOffset = -1;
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
  viewOffset = -1;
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

// ---- Spaced repetition. Every answer to Localiser, Nommer and Fiches moves the structure in its Leitner box (leitner.js); one box per
// structure name, whatever the question or the side. A structure is right in Localiser when it is found at the first touch, as for
// the score; « Passer » without a touch is not an answer. The progress lives in this browser only (one localStorage key).
var REVIEW_KEY = "atlas-revision",
  reviewProgress = new Map(),
  reviewToday = () => leitner.dayNumber(),
  reviewCard = (n) => reviewProgress.get(names[n][0]);
function reviewLoad() {
  try {
    reviewProgress = leitner.parse(localStorage.getItem(REVIEW_KEY), reviewToday()) || new Map();
  } catch {}
}
function reviewSave() {
  try {
    localStorage.setItem(REVIEW_KEY, leitner.serialize(reviewProgress));
  } catch {
    if (!reviewSave.warned) toast("Ce navigateur refuse d'enregistrer la progression : elle sera perdue à la fermeture.", 5e3);
    reviewSave.warned = true;
  }
}
// id: the subject, given by the exercises that ask about several structures at once.
function reviewRecord(n, right, id = "") {
  if (n >= female.names) return void ($("#quizSaid").textContent = right ? "Juste." : `Faux : ${displayName(n)}.`); // its mode is not in the review nor in the statistics
  // Several touches can answer one question: only the first one counts in the log.
  if (id || quizState.told !== quizState.cur) {
    if (!id) {
      quizState.told = quizState.cur;
      quizState.log.set(n, right && quizState.log.get(n) !== false);
      $("#quizSaid").textContent = right ? "Juste." : `Faux : ${displayName(n)}.`; // for screen readers
    }
    studyAnswer(id || subjectOf(n), right);
  }
  reviewProgress.set(names[n][0], leitner.answerCard(reviewCard(n), right, reviewToday()));
  reviewSave();
  // In a review session a mistake comes back a few questions later.
  if (review.on && !right) review.queue = leitner.requeue(review.queue, review.cur);
}
reviewLoad();
// Another tab of the atlas has saved: take its progress, so that this one does not write over it.
addEventListener("storage", (e) => {
  if (e.key === REVIEW_KEY || e.key === null) reviewLoad();
});
// A page the browser had put to sleep gets no such event. Not when saving fails: only the memory has the answers then.
addEventListener("visibilitychange", () => document.hidden || reviewSave.warned || reviewLoad());

// ---- Review of the day (« À revoir aujourd'hui »): the due structures of every chapter, REVIEW_DUE at a time, then REVIEW_NEW never asked
// ones of the chapter chosen in the menu. The questions are those of the other quizzes (askQuestion, askFiche); the box picks the kind:
// name it, then find it, then its fiche for a muscle that has one. The session is grouped by layer and only shows the layer of the
// question, so a phone loads one at a time. Layers, hidden structures, undo stack, Estomper and camera come back at the end.
var REVIEW_DUE = 20,
  REVIEW_NEW = 5,
  // Layers the chapter quizzes never show: a name that only exists there is not offered as new.
  REVIEW_OUT = /^(regions|reference|fascia|insertions)$/,
  review = { on: false, queue: [], cur: null, sys: -1, loading: false, saved: null, scope: null },
  reviewItems = null;
// English name → {n, sys} for everything that can be asked, sys being the layer to show.
function reviewIndex() {
  // Opened before data/index.json has arrived: nothing yet, and nothing to remember.
  if (!structures.length) return new Map();
  if (!reviewItems) {
    reviewItems = new Map();
    let add = (n, sys) => n >= female.names || reviewItems.has(names[n][0]) || reviewItems.set(names[n][0], { n, sys });
    for (let s of structures) REVIEW_OUT.test(layers[s.sys].key) || add(s.n, s.sys);
    for (let f of courseFiches)
      add(
        f.k,
        layers.findIndex((l) => l.key === "muscular"),
      );
    for (let s of structures) add(s.n, s.sys);
  }
  return reviewItems;
}
// The askable structures of a chapter.
function reviewOfTheme(t) {
  return [...t.set].map((n) => reviewIndex().get(names[n][0])).filter((q) => q && !REVIEW_OUT.test(layers[q.sys].key));
}
// scope: a set of name indexes, to keep only these.
function reviewDue(scope = null) {
  return leitner
    .dueNames(reviewProgress, reviewToday())
    .map((en) => reviewIndex().get(en))
    .filter((q) => q && (!scope || scope.has(q.n)));
}
function reviewFresh() {
  let p = subjectPart();
  return p ? reviewOfTheme(p).filter((q) => !reviewCard(q.n)) : [];
}
// « À revoir aujourd'hui » (every subject) and « Séance guidée » (the part chosen in the subject).
function reviewLabel() {
  if (!atlasIndex) return;
  let p = subjectPart(),
    fresh = Math.min(REVIEW_NEW, reviewFresh().length),
    due = reviewDue().length,
    mine = p ? reviewDue(p.set).length : 0,
    news = `${fresh} nouvelle${fresh > 1 ? "s" : ""}`;
  $("#qReview b").textContent = `\xC0 revoir aujourd'hui (${due})`;
  $("#qReview small").textContent = due
    ? `${due > REVIEW_DUE ? `Par s\xE9ances de ${REVIEW_DUE}` : "Les structures dont la r\xE9vision est due"}${fresh ? `, puis ${news} dans \xAB ${subject.now.t} \xBB` : ""}.`
    : fresh
      ? `Rien \xE0 revoir. ${news[0].toUpperCase()}${news.slice(1)} \xE0 d\xE9couvrir dans \xAB ${subject.now.t} \xBB.`
      : p
        ? "Rien \xE0 revoir pour l'instant."
        : "Rien \xE0 revoir. Choisissez une mati\xE8re pour commencer.";
  $("#qReview").disabled = !due && !fresh;
  $("#coReview").hidden = !p;
  $("#coReview small").textContent = mine
    ? `${Math.min(mine, REVIEW_DUE)} \xE0 revoir${fresh ? `, puis ${news}` : ""}.`
    : fresh
      ? `${news} \xE0 d\xE9couvrir.`
      : "Tout a \xE9t\xE9 vu, rien \xE0 revoir aujourd'hui.";
  $("#coReview").disabled = !mine && !fresh;
}
// Leaves whatever is running before a study mode (review, cases, mastery), a chapter quiz still loading included.
function studyEnter() {
  closeOverlays();
  leaveMotion();
  leaveBrain();
  quizAsk++;
  if (quizState.on) quitQuiz();
  else restoreQuizLayers();
  leaveTopo();
  toast("");
}
// State of the explorer before a study mode, put back by studyRestore.
function studySave() {
  let s = {
    lay: layers.map((r) => r.on),
    xr: layers.map((r) => r.xray),
    hid: new Set(structures.filter((x) => x.hidden)),
    undo: undoStack.slice(),
    fade: fadeOthers,
    t: (cameraTween ? cameraTween.toT : controls.target).clone(),
    p: (cameraTween ? cameraTween.toP : camera.position).clone(),
  };
  deselect();
  dissecting = false;
  $("#tDissect").setAttribute("aria-pressed", "false");
  fadeOthers = false;
  for (let x of structures) x.hidden = false;
  for (let r of layers) r.xray = false;
  undoStack.length = 0;
  $("#tools").hidden = true;
  $("#bar").hidden = true;
  markAllChunksDirty();
  updateHiddenChip();
  return s;
}
function studyRestore(s) {
  setHighlight(null);
  for (let x of structures) x.hidden = s.hid.has(x);
  undoStack.length = 0;
  undoStack.push(...s.undo);
  fadeOthers = s.fade;
  layers.forEach((r, j) => {
    r.xray = s.xr[j];
    if (r.on !== s.lay[j]) setLayer(r, s.lay[j]).catch(() => {});
  });
  $("#tools").hidden = false;
  $("#bar").hidden = false;
  markAllChunksDirty();
  updateHiddenChip();
  viewOffset = -1;
  camGo(s.t, s.p);
}
function reviewFill() {
  // Layers already loaded first, one layer after the other, the same kind of question in a row.
  let byLayer = (a, b) =>
    (layers[b.sys].state === "on") - (layers[a.sys].state === "on") || a.sys - b.sys || reviewKind(a).localeCompare(reviewKind(b));
  review.queue = [...reviewDue(review.scope).slice(0, REVIEW_DUE).sort(byLayer), ...shuffle(reviewFresh()).slice(0, REVIEW_NEW).sort(byLayer)];
}
function reviewKind(q, shown = structures.some((s) => s.n === q.n)) {
  let kinds = [...(shown ? ["name", "find"] : []), ...(courseFiches.some((f) => f.k === q.n) ? ["fiche"] : [])],
    c = reviewCard(q.n);
  return kinds.length ? kinds[(c ? c[0] : 0) % kinds.length] : "";
}
// scope: the structures of one part of a subject; none: everything due.
function startReview(scope = null) {
  studyEnter();
  Object.assign(review, { on: true, scope, cur: null, sys: -1, loading: false, saved: studySave() });
  Object.assign(quizState, { on: true, mode: "name", th: null, cur: null, score: 0, total: 0, lock: true, only: false, log: new Map() });
  reviewFill();
  $("#quiz").hidden = false;
  updateHiddenChip();
  nextQuestion();
}
// Called by quitQuiz.
function reviewEnd() {
  let s = review.saved;
  Object.assign(review, { on: false, queue: [], cur: null, saved: null });
  $("#qSkip").hidden = false;
  studyRestore(s);
}
async function reviewNext() {
  clearTimeout(quizState.timer);
  if (review.loading) return;
  let q = review.queue.shift(),
    saved = review.saved;
  if (!q) return reviewSummary();
  let l = layers[q.sys];
  // The user may have switched the layer off or made it transparent in the layers panel: quizCandidates would find nothing to ask.
  l.xray = false;
  if (review.sys !== q.sys || !l.on) {
    review.loading = quizState.lock = true;
    quizState.cur = null;
    fadeOthers = false;
    setHighlight(null);
    $("#quizChoices").textContent = "";
    $("#quizPrompt").textContent = `Chargement : ${l.fr}\u2026`;
    let ok = await Promise.all(layers.map((r) => setLayer(r, r === l))).then(
      () => true,
      () => false,
    );
    // Left, or left and started again, while the layer was loading.
    if (review.saved !== saved) return;
    review.loading = false;
    review.sys = ok ? q.sys : -1;
    if (!ok) {
      review.queue = review.queue.filter((x) => x.sys !== q.sys);
      return reviewNext();
    }
  }
  let i = quizCandidates(),
    t = i.find((u) => u[0].n === q.n),
    mode = reviewKind(q, !!t);
  if (!mode) return reviewNext();
  review.cur = q;
  quizState.mode = mode;
  $("#quizMode").textContent =
    `À revoir \xB7 ${{ find: "Localiser", name: "Nommer", fiche: "Fiche" }[mode]} \xB7 encore ${review.queue.length + 1}`;
  $("#qSkip").hidden = false;
  $("#qReveal").hidden = mode !== "find";
  if (mode === "fiche") return askFiche(courseFiches, courseFiches.find((f) => f.k === q.n));
  askQuestion(i, t);
  // The last question, or its answer, may have zoomed on its structure: step back to look for the next one.
  if (mode === "find") {
    let r = unionBoxes(layers[q.sys].structs).getBoundingSphere(new Sphere()).radius;
    if (r < 0.4) frameStructures(layers[q.sys].structs, 1);
    else frameWholeBody();
  }
}
function reviewSummary() {
  let { score, total } = quizState,
    left = reviewDue(review.scope).length,
    more = left || reviewFresh().length;
  quizState.lock = true;
  quizState.cur = null;
  fadeOthers = false;
  setHighlight(null);
  markAllChunksDirty();
  $("#quizMode").textContent = "À revoir";
  $("#quizScore").textContent = "";
  $("#qSkip").hidden = $("#qReveal").hidden = true;
  let p = $("#quizPrompt"),
    n = $("#quizChoices");
  n.textContent = "";
  p.textContent = total ? "Séance terminée" : "Aucune question n'a pu être posée";
  p.append(
    createEl(
      "small",
      "",
      (total ? `${score} bonne${score > 1 ? "s" : ""} réponse${score > 1 ? "s" : ""} sur ${total}. ` : "") +
        (left ? `Encore ${left} à revoir aujourd'hui.` : "Plus rien à revoir aujourd'hui."),
    ),
  );
  if (!more) return;
  let b = createEl("button", "btn", left ? "Continuer la révision" : "Continuer avec de nouvelles structures");
  b.onclick = () => {
    quizState.score = quizState.total = 0;
    reviewFill();
    nextQuestion();
  };
  n.append(b);
}

// ---- Courses (« Réviser »). The chapters are filed under the subjects of the two anatomy courses of UCLouvain (data/cours.json: ues, matieres,
// regions; outils/matieres.mjs). The first page of #quizMenu has a tab per year (#ueTabs, year.now) and shows its subjects with their mastery,
// then the exercises that stand alone (sections to draw, clinical cases), started at once (subjectGo). The second one is a subject: which part
// of it (#qTheme: everything mixed, a region, a chapter), on which structures (#coOnly: all, or not known yet), then its exercises; the third
// one is the report, known and not known yet. ui.js shows the page named by data-tab. A structure has one level whatever the course: what is
// known in Ostéologie is known in Dissections too. subject.now: the subject open in the menu, SUBJECT_FREE for the layers on screen.
var SUBJECT_KEY = "atlas-cours",
  REGION_FR = { t: "Tête et cou", r: "Tronc", s: "Membre supérieur", i: "Membre inférieur" },
  SUBJECT_FREE = { id: "libre", t: "Quiz libre", ch: [], ex: ["fiche", "motion"] },
  subject = { now: null, only: false, last: null };
// A subject whose only exercise is hidden (#shownSet) is left out of every menu.
var subjectList = () => (course?.matieres || []).filter((m) => m.ch.length || m.ex.length);
// ---- Contents shown or not (#shownSet, first page of « Réviser », key atlas-contenus, all shown by default): the sections to draw, and the
// questions of past exams (timed exam, and the QCM whose `ref` says so). A choice is offered only when the atlas has the content. Hiding
// takes it out of the subjects (ex, nb), which all the menus read; m.full keeps what the file says. Scores are never erased.
var SHOWN_KEY = "atlas-contenus",
  shown = { coupes: true, annales: true },
  isAnnale = (q) => /annales|tutorat/i.test(q.ref);
function shownRead() {
  try {
    let kept = JSON.parse(localStorage.getItem(SHOWN_KEY)) || {};
    for (let k in shown) shown[k] = kept[k] !== false;
  } catch {}
}
function shownApply() {
  let has = { coupes: false, annales: false };
  for (let m of course?.matieres || []) {
    let { ex, nb } = (m.full ||= { ex: m.ex, nb: m.nb });
    has.coupes ||= ex.includes("coupes");
    has.annales ||= ex.includes("stations") || !!m.annales;
    m.ex = ex.filter((x) => (x !== "coupes" || shown.coupes) && (x !== "stations" || shown.annales));
    m.nb = nb && { ...nb };
    if (m.annales && !shown.annales) m.nb.qcm -= m.annales;
  }
  $("#shownSet").hidden = !has.coupes && !has.annales;
  for (let row of document.querySelectorAll("#shownSet [data-c]")) {
    let k = row.dataset.c;
    row.hidden = !has[k];
    for (let b of row.querySelectorAll("button")) b.setAttribute("aria-pressed", (b.dataset.v === "1") === shown[k]);
  }
}
function wireShown() {
  for (let b of document.querySelectorAll("#shownSet button"))
    b.onclick = () => {
      shown[b.closest("[data-c]").dataset.c] = b.dataset.v === "1";
      try {
        localStorage.setItem(SHOWN_KEY, JSON.stringify(shown));
      } catch {}
      shownApply();
      subjectHome();
    };
}
// Parts of a subject: { key, g (heading), t (short name), full (title), set (name indexes) }. The first one is the whole subject.
function subjectParts(m) {
  if (m.parts) return m.parts;
  let themes = m.ch.map((t) => course.themes.find((x) => x.t === t)).filter((t) => t?.set.size),
    all = new Set(themes.flatMap((t) => [...t.set])),
    parts = [{ key: "", g: "", t: m.reg || m.par === "Par région" ? "Toutes les régions, mélangées" : "Tout, mélangé", full: m.t, set: all }];
  if (m.reg)
    for (let [r, t] of Object.entries(REGION_FR)) {
      let set = new Set([...all].filter((n) => course.regions[names[n][0]] === r));
      if (set.size) parts.push({ key: "r:" + r, g: "Par région", t, full: `${m.t} \xB7 ${t}`, set });
    }
  for (let c of themes) {
    let t = c.t.replace(/^(Ostéo|Arthro|Myo|Neuro)logie \xB7 /, "");
    t = t[0].toUpperCase() + t.slice(1);
    parts.push({ key: "c:" + c.t, g: m.par, t, full: t === c.t ? t : `${m.t} \xB7 ${t}`, set: c.set });
  }
  return (m.parts = parts);
}
// The part chosen in the menu, null for the free quiz.
function subjectPart() {
  let m = subject.now;
  if (!m || !m.ch.length) return null;
  let parts = subjectParts(m);
  return parts.find((p) => p.key === $("#qTheme").value) || parts[0];
}
// The subject an answer about the structure n counts for: the one being studied, else the first one that has it.
function subjectOf(n) {
  let has = (m) => m?.ch.length && subjectParts(m)[0].set.has(n);
  return (has(subject.now) ? subject.now : subjectList().find(has))?.id || "";
}
// How many items of a subject are at each level: its structures, or, for a subject without chapters, its sections and cases.
function subjectCount(m) {
  if (m.ch.length) return masteryCount(reviewOfTheme(subjectParts(m)[0]));
  let c = [0, 0, 0, 0];
  if (m.nb.coupes) for (let s of Object.values(topoScores())) c[Math.max(0, ...Object.values(s)) >= 80 ? 3 : 2]++;
  if (m.nb.cas) for (let [k, v] of Object.entries(studyLog.x)) if (k.startsWith("cas:")) c[v[0] ? 3 : 1]++;
  c[0] = Math.max(0, (m.nb.coupes || 0) + (m.nb.cas || 0) - c[1] - c[2] - c[3]);
  return c;
}
var plural = (n, one, many = one + "s") => `${n} ${n > 1 ? many : one}`,
  sumOf = (c) => c.reduce((a, b) => a + b, 0),
  // « 0 % » after a first success, or « 100 % » with one left, would be wrong.
  knownShare = (c) => {
    let p = suivi.percent(c[3], sumOf(c));
    return `${p === 0 && c[3] ? "moins de 1" : p === 100 && c[3] < sumOf(c) ? 99 : p}\xA0%`;
  };
function levelBar(c) {
  let bar = createEl("span", "pbar");
  bar.setAttribute("aria-hidden", "true");
  for (let k of [3, 2, 1, 0]) {
    if (!c[k]) continue;
    let s = createEl("span", "lv" + k);
    s.style.flexGrow = c[k];
    bar.append(s);
  }
  return bar;
}
function levelRow(title, c, note, onclick) {
  let b = createEl("button", "prow"),
    head = createEl("span", "phd");
  head.append(createEl("b", "", title), createEl("span", "", knownShare(c)));
  b.append(head, levelBar(c), typeof note === "string" ? createEl("small", "", note) : note);
  b.onclick = onclick;
  return b;
}
// The four levels with their colour; words: false leaves the numbers alone, for the rows of a list.
function levelKey(c, words = true) {
  let box = createEl("span", "lvkey");
  box.title = masteryWords(c);
  for (let [k, one, many] of [
    [3, "maîtrisé", "maîtrisés"],
    [2, "en cours", "en cours"],
    [1, "fragile", "fragiles"],
    [0, "jamais vu", "jamais vus"],
  ]) {
    let s = createEl("span");
    s.append(createEl("span", "sw lv" + k), words ? `${c[k]} ${c[k] > 1 ? many : one}` : `${c[k]}`);
    box.append(s);
  }
  return box;
}
// « Ma progression »: the subjects under the name of their year; note(m, count) writes the small line.
function subjectRows(box, note) {
  box.textContent = "";
  course?.ues.forEach((u, k) => {
    let h = createEl("h3", "uehead");
    h.append(createEl("i", "", u.an), u.t);
    box.append(h);
    for (let m of subjectList()) if (m.ue === k) box.append(subjectRow(m, note));
  });
}
function subjectRow(m, note) {
  let c = subjectCount(m),
    b = levelRow(m.t, c, note(m, c), () => subjectGo(m));
  b.dataset.cours = m.id;
  return b;
}
// The year shown on the first page: the one chosen last (key atlas-annee).
var YEAR_KEY = "atlas-annee",
  year = { now: 0 };
function yearSet(k) {
  year.now = k;
  try {
    localStorage.setItem(YEAR_KEY, k);
  } catch {}
  subjectHome();
}
// An exercise of a subject that has nothing else (sections to draw, clinical cases): a line of its own, which starts it.
var EXERCISE_IC = { coupes: "#i-pen", cas: "#i-case" };
function exerciseRow(m) {
  let c = subjectCount(m),
    done = sumOf(c) - c[0],
    b = createEl("button", "opt"),
    s = createEl("span");
  b.innerHTML = `<svg class="ic"><use href="${EXERCISE_IC[m.ex[0]]}"/></svg>`;
  s.append(
    createEl("b", "", m.t),
    createEl("small", "", (m.nb.coupes ? plural(m.nb.coupes, "coupe") : `${m.nb.cas} cas`) + (done ? ` \xB7 ${plural(done, m.nb.coupes ? "travaillée" : "fait")}` : "")),
  );
  b.append(s);
  b.dataset.cours = m.id;
  b.onclick = () => subjectGo(m);
  return b;
}
// Opens the page of a subject; one without chapters starts its exercise at once.
function subjectGo(m) {
  if (m.ch.length || m === SUBJECT_FREE) return subjectOpen(m);
  $("#progress").hidden = true;
  subject.now = subject.from = m;
  document.querySelector(`#coTiles [data-ex="${m.ex[0]}"]`).click();
}
// First page of the menu, filled each time it is opened.
function subjectHome() {
  if (!atlasIndex || !course?.ues) return;
  let due = reviewDue(),
    tabs = $("#ueTabs"),
    u = course.ues[year.now],
    list = subjectList().filter((m) => m.ue === year.now),
    cards = list.filter((m) => m.ch.length),
    alone = list.filter((m) => !m.ch.length),
    sum = [0, 0, 0, 0];
  tabs.textContent = "";
  course.ues.forEach((x, k) => {
    let b = createEl("button", "", x.an);
    b.dataset.ue = k;
    b.setAttribute("aria-pressed", k === year.now);
    b.onclick = () => yearSet(k);
    tabs.append(b);
  });
  $("#courseList").replaceChildren(
    ...cards.map((m) =>
      subjectRow(m, (m, c) => {
        let set = subjectParts(m)[0].set,
          d = due.filter((q) => set.has(q.n)).length;
        c.forEach((v, k) => (sum[k] += v));
        return d ? `${d} à revoir sur ${sumOf(c)}` : plural(sumOf(c), "structure");
      }),
    ),
  );
  $("#ueHead").replaceChildren(createEl("b", "", u.t), createEl("small", "", `${u.code} \xB7 ${knownShare(sum)} maîtrisé`));
  $("#exerciseList").replaceChildren(...alone.map(exerciseRow));
  $("#qExam").hidden = !cards.some((m) => m.ex.includes("exam"));
  $("#ueMore").hidden = $("#qExam").hidden && !alone.length;
  let k = suivi.streak(studyLog, reviewToday()),
    week = suivi.sumDays(studyLog, reviewToday() - 6, reviewToday());
  $("#qMastery small").textContent = week.n
    ? `${k ? `${plural(k, "jour")} d'affilée \xB7 ` : ""}${plural(week.n, "réponse")} en 7 jours`
    : "Jours de travail, réussite et maîtrise par matière.";
  reviewLabel();
}
function menuPage(tab) {
  $("#progress").hidden = true;
  $("#quizMenu").hidden = false;
  $("#btnQuiz").setAttribute("aria-expanded", "true");
  $("#quizMenu").dataset.tab = tab;
  $("#quizMenu").scrollTop = 0;
}
function subjectOpen(m, key) {
  subject.now = m;
  subject.last = null;
  let sel = $("#qTheme"),
    group = null;
  sel.textContent = "";
  if (m.ch.length)
    for (let p of subjectParts(m)) {
      if (p.g && group?.label !== p.g) sel.append((group = Object.assign(createEl("optgroup"), { label: p.g })));
      (p.g ? group : sel).append(Object.assign(createEl("option", "", p.t), { value: p.key }));
    }
  if (key) sel.value = key;
  let u = course?.ues[m.ue];
  $("#coTitle").textContent = m.t;
  $("#coUe").textContent = u ? `${u.an} \xB7 ${u.t} (${u.code})` : "Sur les couches affichées à l'écran, sans cours.";
  $("#coPick").hidden = !m.ch.length;
  $("#coClock").hidden = !m.ch.length && m !== SUBJECT_FREE;
  $("#coSum").hidden = !m.ch.length;
  for (let b of document.querySelectorAll("#coTiles .tile, #coSum .tile")) {
    let ex = b.dataset.ex;
    b.hidden = ex === "base" ? !m.ch.length && m !== SUBJECT_FREE : ex === "3d" ? !m.ch.length : !m.ex.includes(ex);
  }
  let timed = m.ex.includes("stations"); // the timed exam needs data/stations.json (outils/matieres.mjs)
  $("#exMode").parentElement.hidden = !timed;
  if (!timed) $("#exMode [data-m='0']").click(); // the choice made before it was hidden
  subjectFill();
  menuPage("cours");
  try {
    if (m !== SUBJECT_FREE) localStorage.setItem(SUBJECT_KEY, m.id);
  } catch {}
}
// What depends on the part chosen and on the answers given.
function subjectFill() {
  let m = subject.now,
    p = subjectPart(),
    box = $("#coStat"),
    list = $("#coParts");
  box.textContent = list.textContent = "";
  if (!m) return;
  for (let b of document.querySelectorAll("#coOnly button")) b.setAttribute("aria-pressed", (b.dataset.o === "1") === subject.only);
  if (m !== SUBJECT_FREE) {
    let c = p ? masteryCount(reviewOfTheme(p)) : subjectCount(m),
      week = suivi.sumDays(studyLog, reviewToday() - 6, reviewToday(), m.id);
    box.append(
      createEl("b", "", `${knownShare(c)} maîtrisé`),
      levelBar(c),
      levelKey(c),
      createEl(
        "small",
        "",
        week.n ? `En 7 jours : ${plural(week.n, "réponse")}, ${suivi.percent(week.ok, week.n)}\xA0% justes.` : "Pas encore de réponse ces 7 derniers jours.",
      ),
    );
  }
  let score = (sel, prefix, word, nb) => {
    let r = suivi.sumResults(studyLog, prefix);
    $(sel).textContent = r.done ? `${plural(Math.min(r.done, nb), "fait")} sur ${nb}, ${suivi.percent(r.right, r.total)}\xA0% justes` : word;
  };
  score("#qQcm small", "qcm:", "Vrai ou faux, chaque réponse justifiée", m.nb?.qcm);
  score("#qCases small", "cas:" + (m.cas || ""), "Un patient, une lésion", m.nb?.cas);
  let seen = Object.keys(topoScores()).length;
  $("#qTopo small").textContent = seen ? `${plural(seen, "coupe travaillée", "coupes travaillées")}` : "Nommer, compléter, dessiner";
  reviewLabel();
  if (!p) return;
  let group = "";
  for (let x of subjectParts(m)) {
    if (!x.g) continue; // the whole subject is at the top of the page
    if (x.g !== group) list.append(createEl("h3", "", (group = x.g)));
    let c = masteryCount(reviewOfTheme(x)),
      b = levelRow(x.t, c, levelKey(c, false), () => {
        $("#qTheme").value = p === x ? "" : x.key; // a second touch: the whole subject again
        subjectFill();
        $("#quizMenu").scrollTop = 0;
      });
    b.setAttribute("aria-pressed", p === x);
    list.append(b);
  }
}
// The report of the chosen part: what is not known yet, what is known. After a session (session: { score, total, log, all }) it opens on its
// result, alone when the session went through every subject (all).
function reportOpen(session = null) {
  let p = session?.all ? null : subjectPart(),
    box = $("#rpBody");
  box.textContent = "";
  $("#rpTitle").textContent = session ? "Séance terminée" : "Rapport";
  if (session) {
    let missed = [...session.log].filter(([, ok]) => !ok).map(([n]) => n);
    box.append(createEl("p", "big", `${session.score} sur ${session.total}`));
    if (missed.length) {
      box.append(createEl("h3", "", "À retravailler"), reportList(missed));
      box.append(createEl("p", "", `${missed.length > 1 ? "Elles reviendront" : "Elle reviendra"} dans « À revoir aujourd'hui ».`));
    } else box.append(createEl("p", "", "Aucune erreur."));
  }
  if (p) {
    let by = [[], [], [], []];
    for (let q of reviewOfTheme(p)) by[leitner.levelOf(reviewCard(q.n))].push(q.n);
    let c = by.map((l) => l.length),
      seg = createEl("div", "seg2"),
      lists = createEl("div"),
      show = (known) => {
        for (let b of seg.children) b.setAttribute("aria-pressed", (b.dataset.k === "1") === known);
        lists.textContent = "";
        for (let [k, label] of known
          ? [[3, "Encore justes après 7 jours"]]
          : [
              [1, "Fragiles : dernière réponse fausse"],
              [2, "En cours : dernière réponse juste"],
              [0, "Jamais vues"],
            ]) {
          if (!by[k].length) continue;
          let d = createEl("details"),
            s = createEl("summary");
          s.append(createEl("span", "sw lv" + k), `${label} (${by[k].length})`);
          d.open = k > 0 || !c[1] && !c[2];
          d.append(s, reportList(by[k]));
          lists.append(d);
        }
        if (!lists.children.length)
          lists.append(
            createEl("p", "", known ? "Rien encore : une structure est maîtrisée quand vous la retrouvez encore après 7 jours." : "Tout est maîtrisé ici."),
          );
      };
    seg.setAttribute("role", "group");
    seg.setAttribute("aria-label", "Structures du rapport");
    for (let [k, label] of [
      [0, `Non maîtrisées (${c[0] + c[1] + c[2]})`],
      [1, `Maîtrisées (${c[3]})`],
    ]) {
      let b = createEl("button", "", label);
      b.dataset.k = k;
      b.onclick = () => show(k === 1);
      seg.append(b);
    }
    let btns = createEl("div", "endBtns"),
      go = createEl("button", "btn primary", "S'exercer sur les non maîtrisées"),
      see = createEl("button", "btn", "Voir en 3D");
    go.disabled = !(c[0] + c[1] + c[2]);
    go.onclick = () => {
      subject.only = true;
      startQuizFromMenu("name");
    };
    see.onclick = () => enterMastery({ t: p.full, set: p.set });
    btns.append(go, see);
    box.append(createEl("h3", "", p.full), levelBar(c), levelKey(c), btns, seg, lists);
    show(false);
  }
  menuPage("rapport");
}
// Names of structures, each a button that shows it on the model when the model has it.
function reportList(ns) {
  let ul = createEl("ul", "rplist");
  for (let n of [...ns].sort((a, b) => displayName(a).localeCompare(displayName(b), "fr"))) {
    let li = createEl("li"),
      sys = reviewIndex().get(names[n][0])?.sys,
      of = structures.filter((s) => s.n === n && s.sys === sys),
      st = of.find((s) => s.side !== 2) || of[0],
      b = createEl(st ? "button" : "span", "", displayName(n));
    if (st)
      b.onclick = () => {
        closeOverlays();
        selectStructure(st, { focus: true });
      };
    li.append(b);
    ul.append(li);
  }
  return ul;
}
function wireSubjects() {
  wireShown();
  $("#coFree").onclick = () => subjectOpen(SUBJECT_FREE);
  try {
    year.now = localStorage.getItem(YEAR_KEY) === "1" ? 1 : 0;
  } catch {}
  $("#qExam").onclick = () => {
    subjectOpen(subjectList().find((m) => m.ex.includes("exam")));
    menuPage("exam");
  };
  // An activity started from the page of a subject goes back to it when it is left.
  $("#quizMenu").addEventListener("click", (e) => {
    if (e.target.closest("#coTiles .tile, #coSum .tile, #coReview, #exStart")) subject.from = subject.now;
    else if (e.target.closest("#coFree, #qReview")) subject.from = null;
  });
  $("#coBack").onclick = () => {
    subjectHome();
    menuPage("quiz");
  };
  $("#rpBack").onclick = () => (subject.now?.ch.length ? subjectOpen(subject.now, $("#qTheme").value) : (subjectHome(), menuPage("quiz")));
  $("#qTheme").onchange = subjectFill;
  for (let b of document.querySelectorAll("#coOnly button"))
    b.onclick = () => {
      subject.only = b.dataset.o === "1";
      subjectFill();
    };
  $("#coReport").onclick = () => reportOpen();
  $("#co3d").onclick = () => {
    let p = subjectPart();
    if (p) enterMastery({ t: p.full, set: p.set });
  };
  $("#coStudy").onclick = async () => {
    closeOverlays();
    leaveMotion();
    if (!brainSaved || brainSaved.female) await toggleBrain();
    if (brainSaved) $("#tStudy").click();
  };
  $("#btnQuiz").addEventListener("click", subjectHome);
  // ui.js, once an activity is left by « Quitter »: the result of a session of three answers or more, and what was missed.
  document.addEventListener("atlas-quitte", () => {
    let s = subject.last,
      from = subject.from;
    subject.last = subject.from = null;
    if (s && s.log.size && s.total >= 3) reportOpen(s);
    else if (from && from !== SUBJECT_FREE && from === subject.now) from.ch.length ? subjectOpen(from, $("#qTheme").value) : (subjectHome(), menuPage("quiz"));
  });
}
// The subject of the last visit: « À revoir » takes its new structures there.
function subjectResume() {
  let id = null;
  try {
    id = localStorage.getItem(SUBJECT_KEY);
  } catch {}
  let m = subjectList().find((x) => x.id === id);
  if (m) subject.now = m;
}

// ---- Study log (suivi.js, localStorage key atlas-suivi): what was done, by day and by subject, the last result of each case and QCM, the marks
// of the exams. studyAnswer is called once per question by every exercise. « Ma progression » (#progress) sums it up.
var LOG_KEY = "atlas-suivi",
  TOPO_KEY = "atlas-topo",
  studyLog = suivi.emptyLog();
function logLoad() {
  try {
    studyLog = suivi.cleanLog(JSON.parse(localStorage.getItem(LOG_KEY)), leitner.dayNumber());
  } catch {}
}
function logSave() {
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(studyLog));
  } catch {}
}
function studyAnswer(id, right, total = 1) {
  suivi.addAnswer(studyLog, reviewToday(), id, right, total);
  logSave();
}
function studyResult(key, right, total) {
  suivi.addResult(studyLog, key, right, total, reviewToday());
  logSave();
}
function studyExam(kind, zone, mark, outOf) {
  suivi.addExam(studyLog, examState.time, kind, zone, mark, outOf);
  logSave();
}
// Best score of each section, by exercise (kept by topo.js).
function topoScores() {
  try {
    let s = JSON.parse(localStorage.getItem(TOPO_KEY));
    return s && typeof s === "object" && !Array.isArray(s) ? s : {};
  } catch {
    return {};
  }
}
logLoad();
addEventListener("storage", (e) => (e.key === LOG_KEY || e.key === null) && logLoad());
// Fills #progress (ui.js opens it).
function progressFill() {
  let today = reviewToday(),
    week = suivi.sumDays(studyLog, today - 6, today),
    prev = suivi.sumDays(studyLog, today - 13, today - 7),
    days = suivi.streak(studyLog, today),
    known = [...reviewProgress].filter(([en, c]) => leitner.levelOf(c) === 3 && reviewIndex().has(en)).length,
    box = $("#progStats");
  box.textContent = "";
  for (let [value, label] of [
    [days, days > 1 ? "jours d'affilée" : "jour d'affilée"],
    [week.n, week.n > 1 ? "réponses en 7 jours" : "réponse en 7 jours"],
    [week.n ? `${suivi.percent(week.ok, week.n)}\xA0%` : "–", prev.n ? `justes (${suivi.percent(prev.ok, prev.n)}\xA0% les 7 jours d'avant)` : "de réponses justes"],
    [known, known > 1 ? "structures maîtrisées" : "structure maîtrisée"],
  ]) {
    let d = createEl("div");
    d.append(createEl("b", "", String(value)), createEl("small", "", label));
    box.append(d);
  }
  subjectRows($("#progList"), (m, c) => {
    let r = suivi.sumDays(studyLog, today - 29, today, m.id);
    return r.n ? `30 jours : ${plural(r.n, "réponse")}, ${suivi.percent(r.ok, r.n)}\xA0% justes` : sumOf(c) > c[0] ? "Aucune réponse ici ces 30 derniers jours" : "Pas encore commencé";
  });
  let ex = $("#progExams");
  ex.textContent = "";
  if (studyLog.e.length) ex.append(createEl("h3", "", "Derniers examens de TP"));
  for (let [time, kind, zone, mark, outOf] of studyLog.e.slice(-5).reverse()) {
    let row = createEl("div", "exrow");
    row.append(
      createEl("span", "", `${new Date(time).toLocaleDateString("fr-BE", { day: "numeric", month: "short" })} \xB7 ${kind} \xB7 ${zone}`),
      createEl("b", "", `${String(mark).replace(".", ",")} / ${outOf}`),
    );
    ex.append(row);
  }
  $("#prExport").disabled = $("#prErase").disabled = !reviewProgress.size && !Object.keys(studyLog.j).length && !Object.keys(topoScores()).length;
}

// ---- « Ma maîtrise »: a chapter or a region seen in 3D with each structure painted by its level, in
// the plain colours of the legend (index.html, --lv0 to --lv3): grey never asked, red fragile, yellow in progress, green known; they stay
// apart for the common forms of colour blindness, and a touch gives the level in words. In the mode the chunks are drawn
// with one plain material (masteryMat) that reads the level from the attribute lvl (one byte per vertex, deleted on leaving) and only the
// structures of the chapter are shown (masteryKeep, a filter of isShown).
var MASTERY_LEVELS = ["Jamais vu", "Fragile", "En cours", "Maîtrisé"],
  masteryKeep = null,
  masterySaved = null,
  masteryMaterial = null;
function masteryMat() {
  if (masteryMaterial) return masteryMaterial;
  let m = (masteryMaterial = new MeshPhongMaterial({ side: DoubleSide, shininess: 20, specular: 0x222222 }));
  m.onBeforeCompile = (t) => {
    t.vertexShader = t.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float lvl;\nvarying float vLvl;")
      .replace("#include <project_vertex>", "#include <project_vertex>\nvLvl = lvl;");
    t.fragmentShader = t.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vLvl;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
{
  if (vLvl < 0.5) diffuseColor.rgb = ${fG("#59646f")};
  else if (vLvl < 1.5) diffuseColor.rgb = ${fG("#d9503f")};
  else if (vLvl < 2.5) diffuseColor.rgb = ${fG("#f2c55c")};
  else diffuseColor.rgb = ${fG("#3fbf9b")};
}`,
      );
  };
  m.customProgramCacheKey = () => "maitrise2";
  withPlace(m);
  return m;
}
// How many of these structures are at each level.
function masteryCount(items) {
  let c = [0, 0, 0, 0];
  for (let q of items) c[leitner.levelOf(reviewCard(q.n))]++;
  return c;
}
var masteryWords = (c) =>
  [`${c[3]} maîtrisé${c[3] > 1 ? "s" : ""}`, `${c[2]} en cours`, `${c[1]} fragile${c[1] > 1 ? "s" : ""}`, `${c[0]} jamais vu${c[0] > 1 ? "s" : ""}`].join(" \xB7 ");
async function enterMastery(t) {
  $("#progress").hidden = true;
  studyEnter();
  let saved = (masterySaved = studySave()),
    items = reviewOfTheme(t),
    sys = new Set(items.map((q) => q.sys)),
    need = layers.filter((r) => sys.has(r.i));
  masteryKeep = new Set();
  $("#maTitle").textContent = t.t;
  $("#maLegend").textContent = "";
  $("#maInfo").textContent = `Chargement : ${need.map((r) => r.fr).join(", ")}\u2026`;
  $("#mastery").hidden = false;
  viewOffset = -1;
  try {
    await Promise.all(layers.map((r) => setLayer(r, sys.has(r.i))));
  } catch {
    if (masterySaved === saved) leaveMastery();
    return;
  }
  if (masterySaved !== saved) return;
  let ns = new Set(items.map((q) => q.n));
  masteryKeep = new Set(structures.filter((s) => ns.has(s.n) && sys.has(s.sys) && s.meshes.length));
  for (let c of chunks) {
    if (!sys.has(c.sys)) continue;
    let a = new Uint8Array(c.pos.length / 3);
    for (let s of c.structs) a.fill(leitner.levelOf(reviewCard(s.n)), s.v0, s.v1);
    c.geo.setAttribute("lvl", new BufferAttribute(a, 1));
  }
  masteryCount(items).forEach((k, l) => {
    let s = createEl("span", "malv");
    s.append(createEl("span", "sw lv" + l), `${MASTERY_LEVELS[l]} \xB7 ${k}`);
    $("#maLegend").append(s);
  });
  $("#maInfo").textContent = "Touchez une structure pour lire son nom et son niveau.";
  viewOffset = -1;
  markAllChunksDirty();
  frameMastery();
}
function frameMastery() {
  // The fit is on a sphere: closer on a portrait screen, where a limb or a whole body fills the height and not the width.
  frameStructures([...masteryKeep], camera.aspect < 1 ? 0.8 : 1);
}
function masteryTap(st) {
  setHighlight(st);
  let p = $("#maInfo"),
    c = st && reviewCard(st.n);
  p.textContent = st ? "" : "Touchez une structure pour lire son nom et son niveau.";
  if (st) {
    let wait = c && c[1] - reviewToday();
    p.append(
      createEl("b", "", structureLabel(st)),
      ` ${MASTERY_LEVELS[leitner.levelOf(c)]}` + (c ? (wait > 0 ? `, à revoir dans ${wait} jour${wait > 1 ? "s" : ""}` : ", à revoir aujourd'hui") : ""),
    );
  }
  viewOffset = -1;
  requestRender();
}
function leaveMastery() {
  let s = masterySaved;
  if (!s) return;
  masterySaved = masteryKeep = null;
  for (let c of chunks) c.geo.deleteAttribute("lvl");
  $("#mastery").hidden = true;
  studyRestore(s);
}

// ---- Export, import and erase the progress (#progress). It exists nowhere but in this browser: the exported file is the only copy, and
// the way to another device. An import is merged (leitner.merge): for each structure the most recent card stays, nothing is lost.
function progressExport() {
  let a = createEl("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ ...JSON.parse(leitner.serialize(reviewProgress)), suivi: studyLog, coupes: topoScores() })], { type: "application/json" }));
  a.download = `atlas-progression-${new Date().toLocaleDateString("sv")}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}
async function progressImport(file) {
  let text = await file.text().catch(() => ""),
    p = leitner.parse(text, reviewToday()),
    more = p ? JSON.parse(text) : {},
    log = suivi.cleanLog(more.suivi, reviewToday()),
    done = Object.keys(log.j).length || Object.keys(log.x).length || log.e.length;
  for (let en of p ? [...p.keys()] : []) reviewIndex().has(en) || p.delete(en);
  if (!p || (!p.size && !done)) {
    toast("Ce fichier ne contient pas de progression de l'atlas.", 4e3);
    return;
  }
  leaveMastery();
  toast(`Progression importée (${p.size} structure${p.size > 1 ? "s" : ""}) et fusionnée avec celle de cet appareil.`, 4e3);
  reviewProgress = leitner.merge(reviewProgress, p);
  studyLog = suivi.mergeLogs(studyLog, log);
  logSave();
  topoMerge(more.coupes);
  reviewSave.warned = false;
  reviewSave();
  progressFill();
}
// The best score of each section, from an exported file.
function topoMerge(from) {
  let mine = topoScores();
  if (!from || typeof from !== "object") return;
  for (let [id, by] of Object.entries(from))
    for (let what of ["nommer", "completer", "dessiner"])
      if (by?.[what] >= 0 && by[what] <= 100) (mine[id] ||= {})[what] = Math.max(by[what], mine[id][what] ?? 0);
  try {
    localStorage.setItem(TOPO_KEY, JSON.stringify(mine));
  } catch {}
}
function progressErase() {
  if (!confirm("Effacer toute votre progression (niveaux, statistiques, notes) sur cet appareil ? C'est définitif : exportez-la d'abord si vous voulez la garder.")) return;
  leaveMastery();
  reviewProgress = new Map();
  studyLog = suivi.emptyLog();
  try {
    for (let k of [REVIEW_KEY, LOG_KEY, TOPO_KEY]) localStorage.removeItem(k);
  } catch {}
  progressFill();
  toast("Progression effacée.");
}

// ---- Clinical cases (« Cas cliniques »: data/cas.json, made by outils/cas.mjs, fetched only when the quiz is opened). A case is a short
// patient story, then one question: touch the damaged structure, or choose the deficit among four. Only the structures of the case are
// shown (caseKeep, a filter of isShown), on the side of the case, and only their layers are loaded. The correction highlights the target,
// turns the rest transparent (layer.xray, not « Estomper », which would hide the muscles and vessels around) and explains. It runs in the
// quiz panel (quizState.mode "cas": score and lock are the quiz's own, « Passer » and « Montrer la réponse » too) and gives the explorer
// back like the review (studySave). Nothing goes into the Leitner boxes.
var CASE_THEMES = {
    "membre-superieur": "Membre supérieur",
    "membre-inferieur": "Membre inférieur",
    tronc: "Tronc",
    "tete-cou-neuro": "Tête, cou et neuro",
  },
  // token: changes at each screen, so that a loading that finishes late does nothing.
  cases = { on: false, all: null, theme: "", deck: [], count: 0, cur: null, targets: [], done: false, token: 0, saved: null },
  caseKeep = null;
async function startCases(theme = "") {
  // studySave would note an atlas without layers, and give that back.
  if (!structures.length) return toast("L'atlas se charge encore. Réessayez dans un instant.");
  studyEnter();
  let token = ++cases.token;
  Object.assign(cases, { on: true, cur: null, targets: [], done: false, saved: studySave() });
  Object.assign(quizState, { on: true, mode: "cas", th: null, cur: null, score: 0, total: 0, tries: 0, lock: true });
  $("#quiz").classList.add("cas");
  $("#quiz").hidden = false;
  updateHiddenChip();
  caseScreen("Cas cliniques", "Chargement des cas\u2026");
  if (!cases.all) {
    try {
      let r = await fetch("data/cas.json");
      if (!r.ok) throw new Error("HTTP " + r.status);
      cases.all = await r.json();
    } catch {
      if (token === cases.token) {
        quitQuiz();
        toast("Les cas cliniques n'ont pas pu être chargés.", 4e3);
      }
      return;
    }
  }
  if (token === cases.token) theme ? caseStart(theme) : caseMenu();
}
// Called by quitQuiz.
function casesEnd() {
  let s = cases.saved;
  cases.token++;
  Object.assign(cases, { on: false, deck: [], cur: null, targets: [], saved: null });
  caseKeep = null;
  $("#quiz").classList.remove("cas", "qcm");
  caseButtons(true, false);
  studyRestore(s);
}
// The buttons under the panel: « Passer » reads « Suivant » once the case is corrected.
function caseButtons(skip, reveal, next = false) {
  let b = $("#qSkip");
  b.hidden = !skip;
  b.textContent = next ? "Suivant" : "Passer";
  b.classList.toggle("primary", next);
  $("#qReveal").hidden = !reveal;
}
// Empties the panel and writes its head: mode line and one or two paragraphs.
function caseScreen(mode, ...lines) {
  freshScreen();
  $("#quizMode").textContent = mode;
  $("#quizScore").textContent = quizState.total ? `${quizState.score} / ${quizState.total}` : "";
  $("#quizPrompt").textContent = "";
  $("#quizPrompt").append(...lines.map((l, i) => l && createEl(i ? "span" : "b", "", l)).filter(Boolean));
  $("#quizChoices").textContent = "";
  $("#quiz").scrollTop = 0;
  caseButtons(false, false);
}
function caseChoice(label, onclick) {
  let b = createEl("button", "btn", label);
  b.onclick = onclick;
  $("#quizChoices").append(b);
  return b;
}
// Nothing highlighted nor transparent.
function caseClear() {
  fadeOthers = false;
  for (let r of layers) r.xray = false;
  setHighlight(null);
  markAllChunksDirty();
}
function caseMenu() {
  cases.token++;
  quizState.lock = true;
  quizState.score = quizState.total = 0;
  caseScreen("Cas cliniques", "Choisissez un thème", "Un patient, une question : touchez la structure lésée ou trouvez le déficit.");
  let themes = [...new Set(cases.all.map((c) => c.theme))].sort(
    (a, b) => Object.keys(CASE_THEMES).indexOf(a) - Object.keys(CASE_THEMES).indexOf(b),
  );
  for (let t of ["", ...themes]) {
    let n = cases.all.filter((c) => !t || c.theme === t).length;
    caseChoice(`${t ? CASE_THEMES[t] || t : "Tous les thèmes"} \xB7 ${n} cas`, () => caseStart(t));
  }
  viewOffset = -1;
  requestRender();
}
function caseStart(theme) {
  quizState.score = quizState.total = 0;
  cases.theme = theme;
  cases.deck = shuffle(cases.all.filter((c) => !theme || c.theme === theme));
  cases.count = cases.deck.length;
  caseNext();
}
// The structures of these names, in the layer the quizzes show them in, on the side of the case (median ones always).
function caseStructures(list, side) {
  let want = side === "l" ? 1 : side === "r" ? 2 : 0;
  return list.flatMap((en) => {
    let q = reviewIndex().get(en);
    return q ? structsByEnglishName.get(en).filter((s) => s.sys === q.sys && (!want || !s.side || s.side === want)) : [];
  });
}
async function caseNext() {
  clearTimeout(quizState.timer);
  let c = cases.deck.shift();
  if (!c) return caseSummary();
  let token = ++cases.token,
    targets = caseStructures(c.cible, c.cote),
    shown = [...targets, ...caseStructures(c.montre, c.cote)],
    need = new Set(shown.map((s) => s.sys)),
    mode = `Cas ${cases.count - cases.deck.length} sur ${cases.count} \xB7 ${c.titre}`;
  Object.assign(cases, { cur: c, targets: [], done: false });
  quizState.cur = null;
  quizState.lock = true;
  quizState.tries = 0;
  caseClear();
  caseScreen(mode, "", "Chargement\u2026");
  try {
    await Promise.all(layers.map((r) => setLayer(r, need.has(r.i))));
  } catch {
    if (token !== cases.token) return;
    caseScreen(mode, "", "Les modèles de ce cas n'ont pas pu être chargés.");
    caseButtons(true, false, true);
    return;
  }
  if (token !== cases.token) return;
  caseKeep = new Set(shown.filter((s) => s.meshes.length));
  cases.targets = targets.filter((s) => s.meshes.length);
  // Nothing to show or to touch: go on to the next one.
  if (!cases.targets.length) return caseNext();
  markAllChunksDirty();
  caseScreen(mode, "", c.enonce);
  $("#quizPrompt").append(createEl("strong", "", c.question));
  quizState.cur = cases.targets;
  quizState.lock = false;
  caseButtons(true, !c.choix);
  if (c.choix) {
    // Shuffled: the place of the right answer in the file says nothing.
    for (let k of shuffle([0, 1, 2, 3])) {
      let b = caseChoice(c.choix[k], () => {
        if (quizState.lock) return;
        b.classList.add(k === c.bon ? "ok" : "bad");
        caseAnswer(k === c.bon);
      });
      b.dataset.k = k;
    }
  }
  viewOffset = -1;
  updateViewOffset();
  cases.dir = caseSide();
  caseFrame();
}
// The side to look from at first: where the target shows best (a tendon from behind), with a handicap for the unusual sides, so that the
// front stays the rule. Some vertices of the target are tested, with parallel rays.
var CASE_SIDES = [
  [0, 0, 1, 0],
  [1, 0, 1, 0.15],
  [-1, 0, 1, 0.15],
  [1, 0, 0, 0.25],
  [-1, 0, 0, 0.25],
  [0, 0, -1, 0.25],
  [1, 0, -1, 0.3],
  [-1, 0, -1, 0.3],
  [0, 1, 0.2, 0.45],
  [0, -1, 0.2, 0.45],
];
function caseSide() {
  let meshes = [...caseKeep].map((s) => s.meshes[0]),
    pts = cases.targets.flatMap((s) => {
      let P = s.chunk.pos,
        step = Math.max(1, Math.floor((s.v1 - s.v0) / 16)),
        out = [];
      for (let v = s.v0; v < s.v1; v += step) out.push(new Vector3(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]));
      return out;
    }),
    best = null,
    most = -1;
  for (let [x, y, z, handicap] of CASE_SIDES) {
    let d = new Vector3(x, y, z).normalize(),
      back = d.clone().negate(),
      n = 0;
    for (let p of pts) {
      raycaster.set(p.clone().addScaledVector(d, 2), back);
      let h = raycaster.intersectObjects(meshes, false)[0];
      if (h && cases.targets.includes(h.object.userData.st)) n++;
    }
    n = n / pts.length - handicap;
    if (n > most) {
      most = n;
      best = d;
    }
  }
  return best;
}
// On a phone the panel hides the bottom of the view: step back until the framed sphere fits in what is left.
function caseFrame() {
  let w = canvas.clientWidth,
    h = canvas.clientHeight,
    k = Math.max(1, Math.min(w, h) / (w < 900 ? h - $("#quiz").offsetHeight : h));
  if (cases.done) frameStructures(cases.targets, 1.3 * k);
  else if (caseKeep) {
    let s = unionBoxes([...caseKeep]).getBoundingSphere(new Sphere());
    flyTo(s.center, s.radius * k, cases.dir.clone());
  }
  else frameWholeBody();
}
function caseTap(st, e) {
  if (quizState.lock || cases.cur.choix) return;
  if (cases.targets.includes(st) || caseNear(e)) return caseAnswer(!quizState.tries);
  if (!st) return;
  quizState.tries++;
  toast(`Non, ceci est : ${structureLabel(st)}`);
  if (quizState.tries >= 3) caseAnswer(null);
}
// A nerve runs a few pixels from its artery on a phone: a thin target visible under the finger counts, whatever was picked.
function caseNear(e) {
  if (e.pointerType === "mouse" || !THIN_LAYERS.has(layers[cases.targets[0].sys].key)) return false;
  let meshes = [...caseKeep].map((s) => s.meshes[0]);
  // Two circles of 4 and 8 pixels, and the centre first.
  for (let k = 0; k < 17; k++) {
    let a = (k * Math.PI) / 4,
      r = 4 * Math.ceil(k / 8),
      h = raycastAt(e.clientX + r * Math.cos(a), e.clientY + r * Math.sin(a), meshes);
    if (h && cases.targets.includes(h.object.userData.st)) return true;
  }
  return false;
}
// right: true scores, false is a wrong choice or a target found after a mistake, null shows the answer.
function caseAnswer(right) {
  let c = cases.cur,
    touched = !c.choix && right !== null;
  cases.done = quizState.lock = true;
  quizState.total++;
  if (right) quizState.score++;
  studyResult("cas:" + c.id, right ? 1 : 0, 1);
  studyAnswer(subject.now?.cas === c.theme ? subject.now.id : "cas", !!right);
  for (let r of layers) r.xray = [...caseKeep].some((s) => s.sys === r.i);
  setHighlight(null, { members: new Set(cases.targets), sys: new Set(cases.targets.map((s) => s.sys)) });
  markAllChunksDirty();
  let verdict = right ? "Bonne réponse." : touched ? "Trouvé, après une erreur." : right === false ? "Ce n'est pas ça." : "Réponse.",
    box = $("#quizChoices"),
    picked = [...box.children].filter((b) => b.classList.contains("bad") || +b.dataset.k === c.bon);
  for (let b of picked) if (+b.dataset.k === c.bon) b.classList.add("ok");
  caseScreen($("#quizMode").textContent, verdict, [...new Set(cases.targets.map(structureLabel))].join(", "));
  let story = createEl("details");
  story.append(createEl("summary", "", "Relire l'énoncé"), createEl("p", "", c.enonce + " " + c.question));
  box.append(...picked, createEl("p", "", c.explication), createEl("small", "", "Sources : " + c.sources.join(" ; ")), story);
  caseButtons(true, false, true);
  viewOffset = -1;
  updateViewOffset();
  caseFrame();
}
function caseSummary() {
  let { score, total } = quizState;
  cases.token++;
  quizState.lock = true;
  cases.done = false;
  caseClear();
  caseScreen(
    "Cas cliniques",
    "Série terminée",
    `${score} bonne${score > 1 ? "s" : ""} réponse${score > 1 ? "s" : ""} sur ${total} \xB7 ${CASE_THEMES[cases.theme] || cases.theme || "tous les thèmes"}.`,
  );
  caseChoice("Recommencer cette série", () => caseStart(cases.theme));
  caseChoice("Choisir un autre thème", caseMenu);
  viewOffset = -1;
}

// ---- QCM of past exams on the central nervous system (data/qcm.json, fetched when the quiz is opened; format in outils/coupes-qcm.mjs). A
// question has five statements, each to be judged true or false; « Corriger » marks them and gives the reason of every one. The score counts
// statements. It runs in the quiz panel (quizState.mode "qcm") and leaves the 3D view as it is; « Voir la coupe » ends the quiz and opens
// the section of the course that the question is about. Nothing goes into the Leitner boxes.
var qcm = { on: false, all: null, theme: "", deck: [], count: 0, cur: null, answers: [], done: false, token: 0 };
async function startQcm() {
  if (!structures.length) return toast("L'atlas se charge encore. Réessayez dans un instant.");
  studyEnter();
  deselect();
  let token = ++qcm.token;
  Object.assign(qcm, { on: true, cur: null, done: false });
  Object.assign(quizState, { on: true, mode: "qcm", th: null, cur: null, score: 0, total: 0, tries: 0, lock: true });
  $("#quiz").classList.add("cas", "qcm");
  $("#quiz").hidden = false;
  $("#tools").hidden = true;
  $("#bar").hidden = true;
  updateHiddenChip();
  caseScreen("QCM du SNC", "Chargement des questions…");
  if (!qcm.all) {
    try {
      let r = await fetch("data/qcm.json");
      if (!r.ok) throw new Error("HTTP " + r.status);
      qcm.all = await r.json();
    } catch {
      if (token === qcm.token) {
        quitQuiz();
        toast("Les QCM n'ont pas pu être chargés.", 4e3);
      }
      return;
    }
  }
  if (token === qcm.token) qcmMenu();
}
// Called by quitQuiz.
function qcmEnd() {
  qcm.token++;
  Object.assign(qcm, { on: false, deck: [], cur: null });
  $("#quiz").classList.remove("cas", "qcm");
  caseButtons(true, false);
}
function qcmMenu() {
  qcm.cur = null;
  quizState.lock = true;
  quizState.score = quizState.total = 0;
  qcm.list = qcm.all.questions.filter((q) => shown.annales || !isAnnale(q));
  caseScreen("QCM du SNC", "Système nerveux central", "Jugez chaque proposition vraie ou fausse : la correction justifie les cinq.");
  for (let t of ["", ...Object.keys(qcm.all.themes)]) {
    let n = qcm.list.filter((q) => !t || q.theme === t).length;
    if (!n) continue;
    caseChoice(`${t ? qcm.all.themes[t] : "Toutes les questions"} · ${n}`, () => qcmStart(t));
  }
  viewOffset = -1;
  requestRender();
}
function qcmStart(theme) {
  quizState.score = quizState.total = 0;
  qcm.theme = theme;
  qcm.deck = shuffle(qcm.list.filter((q) => !theme || q.theme === theme));
  qcm.count = qcm.deck.length;
  qcmNext();
}
function qcmNext() {
  let q = (qcm.cur = qcm.deck.shift());
  if (!q) return qcmSummary();
  Object.assign(qcm, { answers: q.p.map(() => null), done: false });
  quizState.lock = false;
  caseScreen(`QCM ${qcm.count - qcm.deck.length} sur ${qcm.count} · ${qcm.all.themes[q.theme]}`, "", q.enonce);
  let check = createEl("button", "btn primary", "Corriger");
  check.disabled = true;
  check.onclick = qcmCorrect;
  q.p.forEach(([text], k) => {
    let row = createEl("div", "qcmp"),
      pick = createEl("div", "qcmvf");
    for (let [label, value] of [
      ["Vrai", true],
      ["Faux", false],
    ]) {
      let b = createEl("button", "btn", label);
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", `${label} : proposition ${"ABCDE"[k]}`);
      b.onclick = () => {
        if (qcm.done) return;
        qcm.answers[k] = value;
        for (let x of pick.children) x.setAttribute("aria-pressed", x === b);
        check.disabled = qcm.answers.includes(null);
      };
      pick.append(b);
    }
    row.append(createEl("p", "", `${"ABCDE"[k]}. ${text}`), pick);
    $("#quizChoices").append(row);
  });
  $("#quizChoices").append(check);
  caseButtons(true, true);
  viewOffset = -1;
  updateViewOffset();
}
// Marks the statements; those left unanswered (« Montrer la réponse ») count as wrong.
function qcmCorrect() {
  let q = qcm.cur;
  if (!q || qcm.done) return;
  qcm.done = quizState.lock = true;
  let good = q.p.filter(([, value], k) => qcm.answers[k] === value).length;
  quizState.score += good;
  quizState.total += q.p.length;
  studyResult("qcm:" + suivi.textKey(q.enonce), good, q.p.length);
  studyAnswer("neu", good, q.p.length);
  caseScreen($("#quizMode").textContent, `${good} sur ${q.p.length}`, q.enonce);
  let box = $("#quizChoices");
  q.p.forEach(([text, value, why], k) => {
    let a = qcm.answers[k],
      row = createEl("div", `qcmp ${a === value ? "ok" : "bad"}`);
    row.append(
      createEl("p", "", `${"ABCDE"[k]}. ${text}`),
      createEl("b", "", value ? "Vrai" : "Faux"),
      ` · ${why} `,
      createEl("small", "", a === null ? "Sans réponse." : a === value ? "Bonne réponse." : `Vous aviez répondu ${a ? "vrai" : "faux"}.`),
    );
    box.append(row);
  });
  if (q.note) box.append(createEl("p", "", q.note));
  box.append(createEl("small", "", q.ref));
  if (q.coupe != null) caseChoice("Voir la coupe en 3D (quitte le quiz)", () => qcmSection(q.coupe).catch(() => {}));
  caseButtons(true, false, true);
  viewOffset = -1;
  updateViewOffset();
}
async function qcmSection(k) {
  quitQuiz();
  await toggleBrain();
  await loadNeuro();
  if (brainSaved) await studyCut(neuro.coupes.find((c) => c.bilan === k));
}
function qcmSummary() {
  let { score, total } = quizState;
  quizState.lock = true;
  caseScreen("QCM du SNC", "Série terminée", `${score} proposition${score > 1 ? "s" : ""} juste${score > 1 ? "s" : ""} sur ${total}.`);
  caseChoice("Recommencer cette série", () => qcmStart(qcm.theme));
  caseChoice("Choisir un autre thème", qcmMenu);
  viewOffset = -1;
}

// ---- « Coupes à dessiner » (topo.js and data/topo.json, fetched when the mode is opened ; the menu
// offers the mode only when the file is there): the sections of the examination of topographic
// anatomy, drawn in chalk. The mode has its own panel over the 3D view, which does not move meanwhile. Here: its way in and out, the link with
// the Leitner boxes, « Voir en 3D », which isolates on the model, on the right side, what the section crosses, and the same model beside the
// board (topoModel): the 3D view takes the left of the screen, or its top on a phone (class topo3d), filtered by caseKeep.
var topo = { module: null, token: 0, saved: null, asked: 0, cur: null };
async function startTopo() {
  if (!structures.length) return toast("L'atlas se charge encore. Réessayez dans un instant.");
  studyEnter();
  deselect();
  let token = ++topo.token;
  try {
    topo.module ||= await import("./topo.js");
    if (token !== topo.token) return;
    await topo.module.open({
      box: $("#topo"),
      record: (en, right) => structsByEnglishName.has(en) && reviewRecord(structsByEnglishName.get(en)[0].n, right, "topo"),
      view3d: (c) => topoIn3d(c).catch(() => toast("La vue 3D n'a pas pu être chargée.", 4e3)),
      model: topoModel,
      light: topoLight,
      fresh: freshScreen,
    });
    if (token === topo.token) $("#tools").hidden = $("#bar").hidden = true;
  } catch {
    if (token !== topo.token) return;
    leaveTopo();
    toast("Les coupes n'ont pas pu être chargées.", 4e3);
  }
}
function leaveTopo() {
  topo.token++;
  if ($("#topo").hidden) return;
  topoModel(null);
  topo.module.close();
  $("#tools").hidden = $("#bar").hidden = false;
}
// Female sections: the organs of the drawing are not in this model, which is a man's.
const TOPO_MALE = "Modèle masculin : utérus, vagin, trompes et ovaires n'y sont pas. Ils sont dans « Bassin », le bassin féminin.";
function topoStructures(c) {
  let wanted = new Set(c.ens),
    other = c.cote === 1 ? 2 : c.cote === 0 ? 0 : 1; // the side left out: cote 1 = left half, 0 = both, none = right half
  return structures.filter((s) => (!other || s.side !== other) && wanted.has(names[s.n][0]));
}
function topoFly(c) {
  let [x, y, z] = c.p;
  flyTo(new Vector3(x, y, z), c.r || 0.15, new Vector3(c.cote ? 0.25 : -0.25, 0.15, 1).normalize());
}
// The model of section c beside the board; null takes it away and gives the explorer back. True once shown, null if another request came meanwhile.
async function topoModel(c) {
  let asked = ++topo.asked;
  document.body.classList.toggle("topo3d", !!c);
  if (!c) {
    if (!topo.saved) return null;
    caseKeep = null;
    studyRestore(topo.saved);
    topo.saved = null;
    $("#tools").hidden = $("#bar").hidden = true;
    return null;
  }
  topo.saved ||= studySave();
  topo.cur = c;
  let sts = topoStructures(c),
    need = new Set(sts.map((s) => s.sys));
  caseKeep = new Set(sts);
  setHighlight(null);
  markAllChunksDirty();
  onResize();
  topoFly(c);
  await Promise.all(layers.map((l, k) => setLayer(l, need.has(k))));
  if (asked !== topo.asked) return null;
  if (c.femme) toast(TOPO_MALE, 7e3);
  markAllChunksDirty();
  return true;
}
// Highlights on the model beside the structure chosen on the section.
function topoLight(en) {
  if (!topo.saved) return;
  let members = en ? (structsByEnglishName.get(en) || []).filter((s) => caseKeep.has(s)) : [];
  setHighlight(null, members.length ? { members: new Set(members) } : null);
}
async function topoIn3d(c) {
  leaveTopo();
  let token = topo.token,
    sts = topoStructures(c),
    need = new Set(sts.map((s) => s.sys));
  toast("Chargement de la région…");
  await Promise.all(layers.map((l, k) => setLayer(l, need.has(k))));
  if (token !== topo.token) return;
  showAllStructures();
  let keep = new Set(sts);
  hideStructures(structures.filter((s) => need.has(s.sys) && !keep.has(s)));
  topoFly(c);
  toast(c.femme ? TOPO_MALE : "Ce que la coupe traverse, seul. « Réafficher » rend le reste du corps.", c.femme ? 7e3 : 5e3);
}

// ---- Startup: data files, structures, landmarks, search entries, window.atlas, skeleton.
async function main() {
  wireUi();
  wireExamMenu();
  onResize();
  frameWholeBody(true);
  requestAnimationFrame(frame);
  shaderWarmLayer("skeletal");
  let [i, , t, kc] = await Promise.all([
    fetch("data/index.json").then((n) => n.json()),
    fetch("data/attach.json")
      .then((n) => n.json())
      .then((n) => {
        fAt = n;
      })
      .catch(() => {}),
    fetch("data/facts.json").then((n) => n.json()),
    fetch("data/cours.json")
      .then((n) => n.json())
      .catch(() => null),
    moteur.start(),
  ]);
  atlasIndex = i;
  facts = t;
  await addedMerge();
  await femaleMerge();
  names = i.names;
  initCourse(kc);
  i.systems.forEach((n, s) => {
    let r = new Group();
    r.visible = false;
    scene.add(r);
    layers.push({
      ...n,
      i: s,
      group: r,
      meshes: [],
      structs: [],
      state: "off",
      on: false,
      xray: false,
    });
  });
  let veils = new Set(i.snc?.veils);
  i.structs.forEach(([n, s, r, o, a], c) => {
    let l = {
      i: c,
      id: n,
      n: s,
      side: r,
      sys: o,
      grp: a,
      meshes: [],
      node: null,
      hidden: false,
      veil: veils.has(n),
    };
    structures.push(l);
    layers[o].structs.push(l);
    structById.set(n, l);
    let u = names[s][0];
    if (!structsByEnglishName.has(u)) structsByEnglishName.set(u, []);
    structsByEnglishName.get(u).push(l);
  });
  for (let [n, s, r, o, a] of i.landmarks) {
    let c = {
      n,
      t: s,
      p: [r, o, a],
    };
    landmarks.push(c);
    // « Fémur » as a landmark of the femur: the structure itself, offered nowhere.
    if (n === structures[s].n) continue;
    if (!landmarksByStruct.has(s)) landmarksByStruct.set(s, []);
    landmarksByStruct.get(s).push(c);
  }
  let e = new Map();
  for (let n of structures) {
    // By the displayed name: two arteries of the brain have another English name on each side.
    let s = displayName(n.n) + "|" + n.sys;
    if (e.has(s)) e.get(s).sts.push(n);
    else {
      let r = {
        n: n.n,
        sys: n.sys,
        sts: [n],
      };
      e.set(s, r);
      searchEntries.push(r);
    }
  }
  // One entry for the two sides, as for the structures.
  let seen = new Set();
  for (let n of landmarks) {
    let s = structures[n.t],
      k = n.n + "|" + s.n;
    if (n.n === s.n || seen.has(k)) continue;
    seen.add(k);
    searchEntries.push({
      n: n.n,
      sys: s.sys,
      lm: n,
    });
  }
  atlasIndex.groups.forEach(([n], g) => {
    let m = groupMembers(g);
    if (m.length)
      searchEntries.push({
        n,
        g,
        count: m.length,
        sysSet: new Set(m.map((s) => s.sys)),
        pk: fold(
          groupPath(g)
            .slice(0, -1)
            .map((k) => names[atlasIndex.groups[k][0]].join(" "))
            .join(" "),
        ),
      });
  });
  for (let n of searchEntries) {
    n.f = fold(displayName(n.n));
    n.k = fold(names[n.n].join(" ") + " ") + (n.pk || "");
  }
  searchEntries.sort((n, s) => n.f.localeCompare(s.f));
  buildLayerList();
  subjectResume();
  subjectHome();
  window.atlas = {
    QUALITY: quality,
    renderer: renderer,
    CHUNKS: chunks,
    gloss: glossOf,
    S: structures,
    SYS: layers,
    select: selectStructure,
    search: { load: searchLoad, find: (text) => searchFind(text), entries: searchEntries, names: namedStructures },
    landmarks: { all: landmarks, place: landmarkPlace, show: showLandmark },
    setSystem: (l, on) => setLayer(l, on, true),
    startQuiz: startQuiz,
    quiz: quizState,
    quizLabel: displayName,
    review: review,
    cases: cases,
    startExam: startExam,
    finishExam: finishExam,
    names: names,
    Raycaster: Raycaster,
    stationSee: stationSee,
    stationGrade: (text, s) => stationGrade(text, s) === "juste",
    exam: examState,
    // Has something been written in the exam that is running?
    examTyped: () => examState.on && !examState.done && (examState.list || examState.pins).some((s) => s.ans.trim() || (s.ans2 || "").trim()),
    grade: (text, st) => ((g) => ANSWER_ADVICE[g] || g)(answerGrade(text, st)),
    camera: camera,
    controls: controls,
    pick: pickStructure,
    tint: tintOf,
    p1: p1Log,
    ouvriers: ouvriers.state,
    get p1Busy() {
      return p1Busy || !!p1Q.length || twBusy;
    },
    p4: p4Move,
    fx: FX,
    motion: {
      get ready() {
        return motion.ready && motion.b.mv === motion.mv;
      },
      get state() {
        return motion;
      },
      enter: enterMotion,
      leave: leaveMotion,
      select: motionSelect,
      // For outils/mouvements.mjs: frames of a movement at an angle, and the point p in them.
      pose: (deg) => motionPose(motion.b, deg, new Float32Array(MV_FRAMES * 12)),
      at: motionAt,
      // Stops playback, as dragging the slider does.
      seek: (t) => {
        motion.playing = false;
        motionPlayIcon();
        motionSeek(t);
      },
    },
  };
  toast("Chargement du squelette\u2026", 6e4);
  let resume = resumeRead();
  if (resume) resumeView(resume);
  onReceived = (part) => toast(`Chargement du squelette\u2026 ${Math.round(part * 100)}\xA0%`, 6e4);
  try {
    let ready = setLayer(layers[0], true);
    onReceived = null; // read by loadModelFile, already called
    await ready;
    fibDraw();
    if (resume) return void (await resumeLayers(resume));
    toast("Touchez une structure pour voir son nom.", 3500);
  } catch {
    toast("");
    atlasFatal("Le squelette n'a pas pu être chargé. Vérifiez la connexion, puis rechargez la page.");
  }
}
main().catch((i) => {
  console.error(i);
  atlasFatal("Les données de l'atlas n'ont pas pu être chargées. Vérifiez la connexion, puis rechargez la page.");
});
