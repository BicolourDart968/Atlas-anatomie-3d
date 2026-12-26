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
    on: false,
    done: false,
    show: new Set(),
    pins: [],
    cur: 0,
    title: "",
  },
  THIN_LAYERS = new Set(["arteries", "veins", "nervous", "lymphoid"]);

// ---- Quality (Fluide = lite/, Détaillée = models/), renderer, scene, camera, lights and orbit controls.
function pickQuality() {
  let i = location.hash.replace("#", "");
  if (i === "fluide" || i === "detaille") return i;
  try {
    let n = localStorage.getItem("atlas-qualite");
    if (n === "fluide" || n === "detaille") return n;
  } catch {}
  let t = matchMedia("(pointer: coarse)").matches || Math.min(innerWidth, innerHeight) < 700,
    e = navigator.deviceMemory && navigator.deviceMemory <= 4;
  return t || e ? "fluide" : "detaille";
}
var quality = pickQuality(),
  isLite = quality === "fluide",
  gS = /^(skeletal|muscular|cardiovascular|nervous|joints|visceral)/,
  canvas = $("#view"),
  renderer,
  isTouch = matchMedia("(pointer: coarse)").matches,
  msaa = isTouch || (!isLite && Math.min(window.devicePixelRatio || 1, 2) < 1.5),
  one = !isTouch;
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
function updateViewOffset() {
  let i = canvas.clientWidth,
    t = canvas.clientHeight,
    e = 0,
    x = 0; // wide screen, brain mode: the model moves out from under the sheet
  if (i < 900) {
    let n = [$("#exam"), $("#motion"), $("#quiz"), $("#mastery"), $("#sheet")].find((x) => !x.hidden);
    if (n) e = Math.round(n.offsetHeight / 2);
  } else if (brainSaved && !$("#sheet").hidden) x = Math.round($("#sheet").offsetWidth / 2);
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
  flyTo(n.center, Math.max(n.radius, 0.01) * t, null, hit);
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
      toast("Clic gauche : tourner · Clic droit ou Maj + glisser : déplacer · Molette, pincer ou + / − : zoomer · R : recentrer", 9000);
      localStorage.atlasHint2 = 1;
    }, 5000);
} catch {}
// ---- Contact shadows (screen-space ambient occlusion). Two neighbouring muscles are lit alike up to their common edge, so the relief
// reads flat; the grooves between structures and the hollows of a surface are darkened. Computed from the depth of what is drawn, not
// baked on the meshes: hiding a muscle (dissection) must not leave the one under it in the dark.
// 1. Depth of the opaque structures (ghosted layers, the fascia veil and the marker do not write depth).
// 2. Occlusion per pixel at half resolution: 14 samples on a spiral disc of world radius 1.4 cm (wider from far away, so the whole body
//    keeps its volume), each occluding by how far it rises above the tangent plane, fading to nothing at the radius. Normals from depth
//    differences.
// 3. The image is multiplied by the occlusion, blurred 4 x 4 (the size of the sample rotation pattern) between pixels of like depth.
//    Shadows are warm, not grey. The canvas alpha is kept.
// ---- Frame pipeline. Measured on an integrated GPU with the detailed models (3 to 4 million triangles, several per pixel): a pass
// over the geometry costs about 10 ms whatever its resolution or shader, 4x multisampling 8 ms more (mostly its resolve), and reading
// the depth of a multisampled target back (a blit) as much as a pass. Drawing depth, then the multisampled scene, left no time: the
// app used to drop to 60 % resolution without shadows as soon as the camera moved. With a mouse (one) the scene now goes to an
// offscreen target, flagged isXRRenderTarget so that three.js tone-maps and encodes it exactly as on screen, and one full-screen quad
// copies it to the canvas times the occlusion (the canvas needs neither antialiasing nor depth). Two targets:
// - R, a still frame: multisampled as the canvas was, its depth resolved for step 2. Slow, and the same image as before.
// - M, a frame in motion (mot: the camera moved, or frames follow each other): no multisampling, so its depth texture is the one
//   the scene was drawn with and the geometry is drawn once. Full resolution, shadows on; edges are smoothed in the quad (FXAA).
//   The adaptive resolution (rsc, see Pm) shrinks this target only, the quad upscales.
// Touch devices keep the older way, which tile-based GPUs handle well (nothing multisampled to store and resolve): depth in a pass of
// its own at half resolution (R), the scene straight to the antialiased canvas, the quad blended over it. There the shadows are
// dropped below 85 % resolution: they cost a whole pass.
// For the bench: FX.draw() draws one frame, FX.mot forces the motion (true) or still (false) variant, FX.aa = false leaves the
// motion frame unsmoothed, FX.st is [adaptive resolution level (index in RSL), last frame drawn as motion].
var FX = {
    ao: true,
    wet: true,
    fas: true,
    aa: true,
  },
  FXU = {
    w: {
      value: 1,
    },
    b: {
      value: 1,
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
      `uniform sampler2D tD;uniform mat4 pI;uniform vec2 px;uniform float rad,prj,asp;varying vec2 vUv;
vec3 P3(vec2 u){vec4 p=pI*vec4(u*2.-1.,textureLod(tD,u+px*.25,0.).x*2.-1.,1.);return p.xyz/p.w;}
void main(){
if(textureLod(tD,vUv+px*.25,0.).x>=1.){gl_FragColor=vec4(1.);return;}
vec3 P=P3(vUv),r=P3(vUv+vec2(px.x,0.))-P,l=P-P3(vUv-vec2(px.x,0.)),u=P3(vUv+vec2(0.,px.y))-P,d=P-P3(vUv-vec2(0.,px.y));
vec3 N=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(d.z)?u:d));
float rs=min(rad*prj/-P.z,.1),n=fract((mod(gl_FragCoord.x,4.)*5.+mod(gl_FragCoord.y,4.)*7.)/16.),o=0.;
for(int i=0;i<14;i++){float f=(float(i)+.5)/14.,a=6.2831853*n+float(i)*2.3999632;vec3 v=P3(vUv+vec2(cos(a)/asp,sin(a))*sqrt(f)*rs)-P;float l2=dot(v,v);
o+=max(0.,dot(N,v)*inversesqrt(l2+1e-9)-.12)*max(0.,1.-l2/(rad*rad));}
gl_FragColor=vec4(vec3(1.-clamp(o/14.*5.,0.,1.)*smoothstep(1.,3.,rs/px.y)),1.);}`,
      {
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
    bl =
      "float s=0.,w=0.;for(int j=0;j<4;j++)for(int i=0;i<4;i++){vec2 u=vUv+(vec2(float(i),float(j))-1.5)*px;float k=max(.02,1.-abs((1.-textureLod(tD,u,0.).x)/d0-1.)*25.);s+=textureLod(tA,u,0.).x*k;w+=k;}vec3 o=mix(vec3(.30,.17,.16),vec3(1.),s/w);",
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
      "uniform sampler2D tA,tD,tC;uniform vec2 px,cp;uniform float on,aa;varying vec2 vUv;" +
        (one
          ? fx +
            "void main(){float d0=1.-textureLod(tD,vUv,0.).x;vec4 c=aa>.5?fxaa():textureLod(tC,vUv,0.);if(on<.5||d0<=0.){gl_FragColor=c;return;}" +
            bl +
            "float bm=step(.95,c.a)*step(c.a,.995);gl_FragColor=vec4(c.rgb*mix(o,vec3(1.),bm*.65),max(c.a,bm));}"
          : "void main(){float d0=1.-textureLod(tD,vUv,0.).x;if(d0<=0.)discard;" +
            bl +
            "float a=textureLod(tC,vUv,0.).a,bm=step(.95,a)*step(a,.995);gl_FragColor=vec4(mix(o,vec3(1.),bm*.65),1.);}"),
      {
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
function aoDraw() {
  FXU.w.value = +FX.wet;
  FXU.b.value = +FX.fas;
  let ao = FX.ao && (one || rsc > 0.8);
  if (!one && !ao) {
    renderer.render(scene, camera);
    return;
  }
  if (!aoS) aoS = aoInit();
  let { R, M, A, mA, mC, q, cam, dm, sz } = aoS,
    mo = one && (FX.mot == null ? mot : FX.mot),
    D = mo ? M : R,
    k = mo ? rsc : 1;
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
  if (one) renderer.render(scene, camera);
  else {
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
  v.aa.value = +(mo && msaa && FX.aa);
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
FX.draw = aoDraw;
Object.defineProperty(FX, "st", {
  get: () => [rsl, mot],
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
    for (let [k, n] of Object.entries({ position: 3, normal: 3, color: 3, fib: 4, apw: 1, bo: 3, ba: 4, mvw: 4 }))
      warmGeo.setAttribute(k, new BufferAttribute(new Float32Array(3 * n), n));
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

// ---- Adaptive resolution. A device that cannot hold the frame rate during a gesture draws fewer pixels (rsc: the motion target
// shrinks, or the canvas on touch devices); still frames are always at full resolution. In small steps (RSL), and only on evidence:
// - frames are judged in windows of 30 in a row within one gesture, by their mean interval without the 3 longest, so a hitch of a
//   few frames (a decode, a garbage collection) does nothing; nothing is counted while a layer loads or is being corrected;
// - a step down when the mean is over 23.5 ms (under 43 images per second). If that step does not shorten the frames by 4 %, it is
//   taken back and none is tried for the next 40 slow windows (rsX): the device is bound by the triangle count, not by the pixels
//   (or the browser caps the frame rate), and would lose sharpness for nothing;
// - a step up after rsW windows under 19 ms, twice as many each time, so the level cannot flicker.
var RSL = [1, 0.92, 0.85, 0.75, 0.65],
  rsl = 0,
  rsF = [],
  rsP = 0,
  rsG = 0,
  rsW = 4,
  rsX = 0,
  cmP = new Matrix4();
function rsStep(d) {
  if (Eo < 5 || p1Busy || p1Q.length || layers.some((x) => x.state === "loading")) return;
  if (rsF.push(Math.min(d, 100)) < 30) return;
  let m =
    rsF
      .sort((x, y) => x - y)
      .slice(0, 27)
      .reduce((x, y) => x + y) / 27;
  rsF = [];
  if (rsP) {
    if (m > rsP * 0.96) {
      rsl--;
      rsX = 40;
    }
    rsP = 0;
  } else if (m > 23.5) {
    rsG = 0;
    if (rsX) rsX--;
    else if (rsl < RSL.length - 1) {
      rsP = m;
      rsl++;
    }
  } else if (m < 19 && rsl > 0 && ++rsG >= rsW) {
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

// ---- Render loop (frame): camera tween, controls, chunk index updates, landmark marker and exam pins, then aoDraw.
var rfT = 0;
function frame(i) {
  let rfD = i - rfT;
  rfT = i;
  if (motion.on) motionTick(i);
  if ((requestAnimationFrame(frame), cameraTween)) {
    if (cameraTween.t0 == null) cameraTween.t0 = i;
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
  if (
    ((controls.dampingFactor = 1 - Math.pow(0.88, Math.min(rfD, 50) / 16.7)),
    pointersDown || rsEnd(),
    controls.update() && (needsRender = true),
    chunksDirty && (updateChunks(), (needsRender = true)),
    !needsRender)
  ) {
    if ((mot || (!one && rsc < 1)) && i - Zh > (one ? 220 : 1200)) {
      if (!one) setResolutionScale(1);
      mot = false;
      Eo = 0;
      needsRender = true;
    }
    return;
  }
  needsRender = false;
  let t = i - Zh;
  Zh = i;
  if (t < 120) {
    Eo++;
    rsStep(rfD);
    if (one || Eo > 2) setResolutionScale(RSL[rsl]);
  } else {
    Eo = 0;
    rsF.length = 0;
  }
  let e = camera.position.distanceTo(controls.target);
  camera.near = Math.max(0.001, e * 0.01);
  camera.far = e + 12;
  if (viewOffset < 0) updateViewOffset();
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  mot = one && (Eo > 2 || !cmP.equals(camera.matrixWorld));
  cmP.copy(camera.matrixWorld);
  let n = $("#mark"),
    cw = canvas.clientWidth,
    ch = canvas.clientHeight;
  if (markedLandmark) {
    landmarkMarker.position.fromArray(markedLandmark.p);
    landmarkMarker.scale.setScalar(camera.position.distanceTo(landmarkMarker.position) * 0.008);
    landmarkMarker.updateMatrixWorld();
    Ji.copy(landmarkMarker.position).project(camera);
    n.hidden = Ji.z > 1;
    n.style.transform = `translate3d(${(((Ji.x + 1) / 2) * cw).toFixed(1)}px,${(((1 - Ji.y) / 2) * ch).toFixed(1)}px,0) translate(10px,-50%)`;
  }
  for (let s of examState.pins) {
    Ji.copy(s.p).project(camera);
    s.el.hidden = Ji.z > 1;
    s.el.style.transform = `translate3d(${(((Ji.x + 1) / 2) * cw).toFixed(1)}px,${(((1 - Ji.y) / 2) * ch).toFixed(1)}px,0) translate(-50%,-50%)`;
  }
  aoDraw();
}

// ---- Loaders and materials: glTF/Draco, the muscle fibre shader (withFibreShader), plain, bone, highlight and x-ray materials.
var dracoLoader = new DRACOLoader().setDecoderPath("draco/");
dracoLoader.setDecoderConfig({
  type: "js",
});
dracoLoader.setWorkerLimit(2);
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
attribute vec4 fib;
attribute float apw;
varying vec4 vFib;
varying float vApW;
varying vec3 vObj;`,
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
vFib = fib; vApW = apw; vObj = position;`,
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
      t.uniforms.fNor = {
        value: fT.f,
      };
      t.fragmentShader = t.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
uniform sampler2D mAlb, mNor, tAlb, tNor, fNor;
uniform float fxW, fxB;
float gCr;
// Wet flesh, per light (direction L, colour C): small glints on the crests of the bundles (cr), on the shaded normal N, so they break
// into streaks along the fibres. A broad sheen on the smooth normal of the mesh made the muscle a plastic shell.
vec3 fibWet(vec3 L, vec3 C, vec3 V, vec3 N, float cr) {
  float nh = clamp(dot(N, normalize(L + V)), 0.0, 1.0) * step(0.0, dot(N, L));
  return C * (pow(nh, 70.0) * 0.2 * cr * fxW);
}
varying vec4 vFib;
varying float vApW;
varying vec3 vObj;
// Procedural fibre textures (canvas, built once; see fibTex): muscle 1024 px (about 340 fibres across 16 cm), tendon 512 px.
// Palette (linear): flesh base, silky pink-silver glaze of the myotendinous zone.
const vec3 FL_B = ${fG("#b4483f")}, GLZ_A = ${fG("#d9b4ad")}, GLZ_B = ${fG("#e3cbc4")};
// Tangent frame from screen derivatives (as three.js does without tangents), applied to a tangent-space normal m.
vec3 fibPert(vec3 N, vec3 q0, vec3 q1, vec2 uv, vec3 m) {
  vec2 s0 = dFdx(uv), s1 = dFdy(uv);
  vec3 q1p = cross(q1, N), q0p = cross(N, q0);
  vec3 T = q1p * s0.x + q0p * s1.x, B = q1p * s0.y + q0p * s1.y;
  float d = max(dot(T, T), dot(B, B)), sc = d == 0.0 ? 0.0 : inversesqrt(d);
  return normalize(mat3(T * sc, B * sc, N) * m);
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
  // radial), so there is no seam and no stretching. The fan convergence is already in these coordinates (fibSt).
  bool fibR = vFib.w < 0.0;
  vec2 fq = fibR ? vFib.x * normalize(vFib.yz + 1e-9) : vFib.yz;
  float fqL = max(length(fq), 1e-6);
  float fwA = fibR ? pow(abs(fq.y) / fqL, 4.0) : 1.0, fwB = fibR ? pow(abs(fq.x) / fqL, 4.0) : 0.0;
  fwB = fwB / (fwA + fwB + 1e-6);
  float fal = fibR ? dot(vObj, vec3(0.3, 0.9, 0.3)) : vFib.x;
  vec2 uvA = vec2(fq.x, fal) / 0.16, uvB = vec2(fq.y, fal) / 0.16 + vec2(0.37, 0.61);
  // 18 texture reads in all, and on a close-up they are most of the frame. Those whose weight is exactly zero are skipped: the second
  // plane on a sheet (fwB = 0), the junction noise away from the junction, the tendon textures on flesh; 5 are left on most pixels and
  // the image is the same. Inside a branch the mip level must come from derivatives taken outside it (textureGrad).
  vec2 dxA = dFdx(uvA), dyA = dFdy(uvA), dxB = dFdx(uvB), dyB = dFdy(uvB);
  // Flesh: fine scale (about 19 fibres/cm) plus the same texture 4x coarser, which carries the fibres at normal viewing distance.
  vec4 mnA = texture2D(mNor, uvA), mcA = texture2D(mNor, uvA * 0.25 + vec2(0.19, 0.43)), mnB = mnA, mcB = mcA;
  vec3 maA = texture2D(mAlb, uvA).rgb, mbA = texture2D(mAlb, uvA * 0.25 + vec2(0.19, 0.43)).rgb, maB = maA, mbB = mbA;
  // Fascicles (fNor: 8 cm across, 16 cm along). Gluteus maximus and deltoid (|w| = 0.4) have the coarsest bundles of the body: 8 mm.
  vec2 fasS = vec2(abs(vFib.w) > 0.3 ? 1.1 : 2.0, 1.0);
  vec4 faA = texture2D(fNor, uvA * fasS), faB = faA;
  if (fibR) {
    mnB = textureGrad(mNor, uvB, dxB, dyB); mcB = textureGrad(mNor, uvB * 0.25 + vec2(0.71, 0.13), dxB * 0.25, dyB * 0.25);
    maB = textureGrad(mAlb, uvB, dxB, dyB).rgb; mbB = textureGrad(mAlb, uvB * 0.25 + vec2(0.71, 0.13), dxB * 0.25, dyB * 0.25).rgb;
    faB = textureGrad(fNor, uvB * fasS, dxB * fasS, dyB * fasS);
  }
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
  vec3 fdx = dFdx(-vViewPosition), fdy = dFdy(-vViewPosition);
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
    (i.customProgramCacheKey = () => "fib5"),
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
      t.fragmentShader = t.fragmentShader.replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>
  diffuseColor.rgb *= mix(0.6, 1.0, smoothstep(0.0, 0.65, abs(dot(normal, normalize(vViewPosition)))));`,
      );
    }),
    (i.customProgramCacheKey = () => "gz2"),
    i
  ),
  materials = {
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
  },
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

// ---- Visibility and chunks: what is drawn (isShown, isGhosted, isPickable), index rebuild per chunk, highlight, body zones.
var highlightGroup = new Group();
scene.add(highlightGroup);
var isShown = (i) =>
    examState.on ? examState.show.has(i) : !i.hidden && (!brainKeep || brainKeep.has(i)) && (!motionKeep || motionKeep.has(i)) && (!masteryKeep || masteryKeep.has(i)) && (!caseKeep || caseKeep.has(i)),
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
// group: a selectedGroup to highlight instead of a structure (its shown members); without it a group selection ends.
function setHighlight(i, group = null) {
  selected = i;
  selectedGroup = group;
  highlightGroup.clear();
  if (i && i.meshes.length) highlightGroup.add(i.meshes[0]);
  if (group) for (let s of group.members) if (s.meshes.length && isShown(s)) highlightGroup.add(s.meshes[0]);
  chunksDirty = true;
  requestRender();
}
function rebuildChunkIndex(i) {
  let t = 0,
    e = 0;
  for (let s of i.structs) {
    if (isShown(s)) t += s.i1 - s.i0;
    else e += s.i + 1;
  }
  if (e === i.sig || ((i.sig = e), (i.empty = t === 0), i.empty)) return;
  if (t === i.all.length) {
    i.geo.setIndex(i.allAttr);
    i.geo.setDrawRange(0, 1 / 0);
    return;
  }
  if (!i.draw) {
    i.draw = new Uint32Array(i.all.length);
    i.drawAttr = new BufferAttribute(i.draw, 1);
  }
  let n = 0;
  for (let s of i.structs) {
    if (isShown(s)) {
      i.draw.set(i.all.subarray(s.i0, s.i1), n);
      n += s.i1 - s.i0;
    }
  }
  i.drawAttr.needsUpdate = true;
  i.geo.setIndex(i.drawAttr);
  i.geo.setDrawRange(0, t);
}
function updateChunks() {
  chunksDirty = false;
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
    t.mesh.visible = !t.empty && !(i && !brainKeep && !isSelectedLayer(t.sys) && t.sys !== 0);
    t.mesh.material = e ? (i && brainKeep ? nearMaterial : xrayMaterial) : masteryKeep ? masteryMat() : t.mat;
    t.mesh.renderOrder = e ? 1 : t.mat.p2ro || 0;
  }
  if (cut) cutDraw();
}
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
// Os longs : l'attribut ba (boneAxis) porte l'axe et la part de diaphyse. Le grain s'y étire en stries le long du corps de l'os ; les
// extrémités, spongieuses, sont plus poreuses et plus jaunes. La lumière est plafonnée à un ton d'ivoire : pas d'arête brûlée en blanc.
var BONE_V = [
    "#include <common>",
    `#include <common>
attribute vec3 bo;
attribute vec4 ba;
varying vec3 vBo;
varying vec4 vBa;
varying vec3 vWp;`,
    "#include <begin_vertex>",
    `#include <begin_vertex>
vBo = bo; vBa = ba; vWp = position;`,
  ],
  BONE_F = `varying vec3 vBo;
varying vec4 vBa;
varying vec3 vWp;
float bHash(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
vec4 bNoise(vec3 x){vec3 i=floor(x),f=fract(x),u=f*f*(3.-2.*f),du=6.*f*(1.-f);
  float a=bHash(i),b=bHash(i+vec3(1,0,0)),c=bHash(i+vec3(0,1,0)),d=bHash(i+vec3(1,1,0)),e=bHash(i+vec3(0,0,1)),f1=bHash(i+vec3(1,0,1)),g=bHash(i+vec3(0,1,1)),h=bHash(i+vec3(1,1,1));
  float k1=b-a,k2=c-a,k3=e-a,k4=a-b-c+d,k5=a-c-e+g,k6=a-b-e+f1,k7=-a+b+c-d+e-f1-g+h;
  return vec4(a+k1*u.x+k2*u.y+k3*u.z+k4*u.x*u.y+k5*u.y*u.z+k6*u.z*u.x+k7*u.x*u.y*u.z,
    du*vec3(k1+k4*u.y+k6*u.z+k7*u.y*u.z,k2+k5*u.z+k4*u.x+k7*u.z*u.x,k3+k6*u.x+k5*u.y+k7*u.x*u.y));}`,
  BONE_N = `
  float bCav=vBo.x*.8,bRug=vBo.y,bCart=vBo.z;
  float bFade=(1.-bCart)*(1.-smoothstep(5e-4,1.5e-3,length(fwidth(vWp))));
  vec3 bD=vBa.xyz,bQ=vWp-bD*dot(vWp,bD)*.88;
  float bLong=dot(bD,bD),bSh=vBa.w*bLong,bEp=bLong-bSh;
  vec4 bG=bNoise(bQ*650.);
  #ifndef BONE_LITE
  bG+=.5*bNoise(bQ*1700.+7.);
  #endif
  vec4 bM=bNoise(vWp*48.+3.);
  vec3 bGr=(bG.yzw-bD*dot(bG.yzw,bD)*.88)*(mix(.05,.24,bRug)+.06*bSh)*bFade+bM.yzw*.06*(1.-bCart);
  vec3 bGv=(viewMatrix*vec4(bGr,0.)).xyz;
  normal=normalize(normal-(bGv-dot(bGv,normal)*normal));
  float bL=bNoise(vWp*13.).x*.6+bM.x*.4;
  vec3 bTint=mix(vec3(1.),vec3(.95,.87,.72),smoothstep(.4,.8,bL)*.7)*(1.+.05*(bL-.5));
  bTint*=mix(vec3(1.),vec3(.95,.9,.8),.6*bEp)*(1.-.07*bSh*bFade*smoothstep(.6,1.2,bG.x));
  bTint=mix(bTint,bTint*vec3(.9,.82,.66),bCav*.7);
  vec3 bPc=vWp*700.,bPi=floor(bPc),bPj=vec3(bHash(bPi+3.),bHash(bPi+5.),bHash(bPi+9.))-.5;
  float bPr=.08+.14*bHash(bPi+13.),bPo=step(.975-.05*bEp,bHash(bPi+11.))*smoothstep(bPr,bPr*.4,length(fract(bPc)-.5-bPj*.5))*bFade;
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
  m.customProgramCacheKey = () => "bone3";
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

// ---- Muscle fibre field (fib attribute): directions, attachments, round and flat muscles.
// Fibres set by hand where the data below gets them wrong (left side; x is mirrored on the right). Three numbers: their direction. A fourth
// one: the point they converge on. Abdominal wall (sheets wrapping the trunk, no narrow end): external oblique down and medially, internal
// oblique up and medially, transversus horizontal. Latissimus dorsi: its insertion surface in the data is the slip on the scapula, not
// the humerus.
var fDir = {
  "External abdominal oblique muscle": [-0.6, -0.75, 0.25],
  "Internal abdominal oblique muscle": [-0.6, 0.75, 0.25],
  "Transversus abdominis muscle": [-1, 0, 0.3],
  "Latissimus dorsi muscle": [0.19, 1.36, 0, 1],
  Platysma: [0.35, -1, 0.1],
};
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
                p: new Vector3(v[j] * sg, v[j + 1], v[j + 2]),
                r: v[j + 3],
              };
          }
      }
    };
  get(m[1], "");
  if (par) get(par[1][0].toUpperCase() + par[1].slice(1), "p");
  return r;
}
function PS(i, t, e, n, id) {
  let s = Math.max(1, Math.floor((n - e) / 2e3)),
    r = 0,
    o = 0,
    a = 0,
    c = 0;
  for (let d = e; d < n; d += s) {
    o += i[d * 3];
    a += i[d * 3 + 1];
    c += i[d * 3 + 2];
    r++;
  }
  o /= r;
  a /= r;
  c /= r;
  let l = [0, 0, 0, 0, 0, 0];
  for (let d = e; d < n; d += s) {
    let g = i[d * 3] - o,
      _ = i[d * 3 + 1] - a,
      m = i[d * 3 + 2] - c;
    l[0] += g * g;
    l[1] += g * _;
    l[2] += g * m;
    l[3] += _ * _;
    l[4] += _ * m;
    l[5] += m * m;
  }
  let mul = (v) => v.set(l[0] * v.x + l[1] * v.y + l[2] * v.z, l[1] * v.x + l[3] * v.y + l[4] * v.z, l[2] * v.x + l[4] * v.y + l[5] * v.z),
    u = new Vector3(/\.r$/.test(id || "") ? -0.3 : 0.3, 1, 0.2).normalize();
  for (let d = 0; d < 40; d++) {
    if ((mul(u), !u.lengthSq())) {
      u.set(0, 1, 0);
      break;
    }
    u.normalize();
  }
  let w2 = new Vector3().crossVectors(u, Math.abs(u.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0)).normalize();
  for (let d = 0; d < 40; d++) {
    mul(w2);
    w2.addScaledVector(u, -w2.dot(u));
    if (!w2.lengthSq()) break;
    w2.normalize();
  }
  // Flatness zs: thickness over width, 0.05 (sheet) to 1 (round). Sheets (zs < 0.5) keep a single across-fibre coordinate, their width in the
  // sheet's plane, so fibres run unbroken over the bumps of the surface. ponytail: fibres widen where a sheet turns away from its mean plane
  // (flank of the abdominal wall); unroll the sheet (arc length) if that shows.
  let th = new Vector3().crossVectors(u, w2);
  if (th.lengthSq() < 0.5) th.set(0, 0, 0);
  let l3 = th.lengthSq() ? mul(th.clone()).dot(th) : 0,
    l2 = w2.lengthSq() ? mul(w2.clone()).dot(w2) : 0,
    zs = l2 > 0 ? Math.min(1, Math.max(0.05, (Math.sqrt(l3 / l2) - 0.15) * 1.6)) : 1,
    fx = id && fDir[id.replace(/\.[lr]$/, "")];
  if (fx) zs = Math.min(zs, 0.3); // Fan sheets with no attachment data: fibres converge toward the narrower end. For each candidate axis in the sheet's plane compare
  // the spread of its two end slices. Sheets only: on a round muscle any crosswise direction ends in a narrow slice. On a narrow sheet
  // (width under a third of the length) the axis must stay near its length: across a strap that tapers into a tendon, one edge slice is
  // shorter than the other.
  let best = null,
    cd = [],
    q = new Vector3();
  let l1 = mul(u.clone()).dot(u);
  for (let k = 0; k < 16 && zs < 0.5; k++) {
    if (l2 < 0.12 * l1 && Math.abs(Math.sin((k * Math.PI) / 16)) > 0.4) continue;
    let A = u
      .clone()
      .multiplyScalar(Math.cos((k * Math.PI) / 16))
      .addScaledVector(w2, Math.sin((k * Math.PI) / 16));
    if (!A.lengthSq()) continue;
    let t0 = 1 / 0,
      t1 = -1 / 0;
    for (let d = e; d < n; d += s) {
      let x = (i[d * 3] - o) * A.x + (i[d * 3 + 1] - a) * A.y + (i[d * 3 + 2] - c) * A.z;
      if (x < t0) t0 = x;
      if (x > t1) t1 = x;
    }
    let L = t1 - t0;
    if (!(L > 0)) continue;
    let sl = [
      [0, new Vector3(), 0],
      [0, new Vector3(), 0],
    ];
    for (let d = e; d < n; d += s) {
      let x = (i[d * 3] - o) * A.x + (i[d * 3 + 1] - a) * A.y + (i[d * 3 + 2] - c) * A.z,
        k = x < t0 + L * 0.2 ? 0 : x > t1 - L * 0.2 ? 1 : -1;
      if (!(k < 0)) {
        sl[k][0]++;
        sl[k][1].add(q.set(i[d * 3], i[d * 3 + 1], i[d * 3 + 2]));
      }
    }
    if (!sl[0][0] || !sl[1][0]) continue;
    for (let z of sl) z[1].divideScalar(z[0]);
    for (let d = e; d < n; d += s) {
      let x = (i[d * 3] - o) * A.x + (i[d * 3 + 1] - a) * A.y + (i[d * 3 + 2] - c) * A.z,
        k = x < t0 + L * 0.2 ? 0 : x > t1 - L * 0.2 ? 1 : -1;
      if (k < 0) continue;
      q.set(i[d * 3], i[d * 3 + 1], i[d * 3 + 2]).sub(sl[k][1]);
      let h = q.dot(A);
      sl[k][2] += q.lengthSq() - h * h;
    }
    let W = sl.map((z) => Math.sqrt(z[2] / z[0])),
      nk = W[0] < W[1] ? 0 : 1,
      rr = W[nk] / Math.max(W[1 - nk], 1e-9);
    cd.push({
      rr,
      A: A.clone().multiplyScalar(nk ? 1 : -1),
      end: sl[nk][1],
      D: Math.abs(sl[1][1].clone().sub(sl[0][1]).dot(A)),
      L,
    });
  }
  for (let z of cd) {
    if (!best || z.rr < best.rr) best = z;
  }
  // Re-aim the fibre axis; the thickness axis stays the muscle's own normal (least spread), made perpendicular to the new axis.
  let aim = (A) => {
      u = A.clone().normalize();
      if (th.lengthSq()) {
        th.addScaledVector(u, -th.dot(u));
        if (th.lengthSq() < 1e-6) th.set(0, 0, 0);
        else th.normalize();
      }
    },
    c0 = new Vector3(o, a, c),
    sx = /\.r$/.test(id) ? -1 : 1,
    ap = null,
    ax = null;
  // Where the fibres go, in order of trust: set by hand, from the attachment surfaces, from the shape alone. A surface counts if it lies on
  // the muscle (within 3 cm). A head with one surface of its own borrows the whole muscle's farthest one.
  let near = (P) => {
      for (let d = e; d < n; d += s) if (q.set(i[d * 3], i[d * 3 + 1], i[d * 3 + 2]).distanceToSquared(P.p) < 9e-4) return true;
    },
    A = fx || !id ? {} : fibAt(id),
    own = [A.o, A.e].filter((P) => P && near(P)),
    par = [A.po, A.pe].filter((P) => P && near(P)),
    pk =
      own.length > 1
        ? own
        : own.length
          ? [own[0], par.sort((x, y) => y.p.distanceTo(own[0].p) - x.p.distanceTo(own[0].p))[0]].filter(Boolean)
          : par;
  pk.sort((x, y) => x.r - y.r);
  if (fx) {
    if (fx[3])
      pk = [
        {
          p: new Vector3(fx[0] * sx, fx[1], fx[2]),
          r: 0.01,
          k: 1,
        },
      ];
    else aim(new Vector3(fx[0] * sx, fx[1], fx[2]));
  }
  // From the narrower surface N, fibres run to the other one (or to the middle of the muscle). On a sheet they fan out from N when N is
  // small next to the far end of the muscle and that end is the wide one (pectoral, lower trapezius, gluteus medius): rays from a point
  // just behind N. A strap that narrows again at the far end keeps parallel fibres, which follow its outline.
  if (pk.length) {
    let N = pk[0],
      d = (pk[1] ? pk[1].p : c0).clone().sub(N.p).normalize(),
      x0 = 1 / 0,
      x1 = -1 / 0,
      X = (k) =>
        q
          .set(i[k * 3], i[k * 3 + 1], i[k * 3 + 2])
          .sub(N.p)
          .dot(d);
    for (let k = e; k < n; k += s) {
      let x = X(k);
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
    }
    let wA = 0,
      nA = 0,
      wF = 0,
      xF = 0,
      nF = 0;
    for (let k = e; k < n; k += s) {
      let x = X(k),
        w = q.lengthSq() - x * x;
      wA += w;
      nA++;
      if (x > x1 - 0.2 * (x1 - x0)) {
        wF += w;
        xF += x;
        nF++;
      }
    }
    wA = Math.sqrt(wA / nA);
    wF = Math.sqrt(wF / nF);
    xF /= nF;
    if (zs < 0.5 && (N.k || (N.r < 0.4 * wF && wF >= wA))) {
      ax = d;
      ap = N.p.clone().addScaledVector(d, -Math.max((xF * N.r) / (wF - N.r), 0.08 * xF));
    } else if (d.lengthSq()) aim(d);
  } else if (!fx && best && best.rr < 0.4) {
    ax = best.A.clone().negate();
    ap = best.end.clone().addScaledVector(best.A, Math.max((best.D * best.rr) / (1 - best.rr), best.L * 0.12));
  }
  if (ap) {
    let L0 = q.copy(c0).sub(ap).dot(ax),
      f = th.lengthSq()
        ? th.clone().addScaledVector(ax, -th.dot(ax)).normalize()
        : new Vector3().crossVectors(ax, Math.abs(ax.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0)).normalize(),
      h = new Vector3().crossVectors(f, ax).normalize();
    for (let d = e; d < n; d++) {
      q.set(i[d * 3], i[d * 3 + 1], i[d * 3 + 2]).sub(ap);
      let al = Math.max(q.dot(ax), L0 * 0.1),
        k = L0 / al;
      t[d * 4] = al;
      t[d * 4 + 1] = q.dot(h) * k;
      t[d * 4 + 2] = 0;
    }
    return;
  }
  let f = th.lengthSq() ? th : new Vector3().crossVectors(u, Math.abs(u.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0)).normalize(),
    h = new Vector3().crossVectors(f, u).normalize();
  // Ring muscles around an opening (orbicularis oculi, sphincters): fibres circle its centre, so the across-fibre coordinate is the distance to it.
  if (/orbicularis oculi|sphincter/i.test(id)) {
    for (let d = e; d < n; d++) {
      q.set(i[d * 3], i[d * 3 + 1], i[d * 3 + 2]).sub(c0);
      t[d * 4] = 0;
      t[d * 4 + 1] = Math.hypot(q.dot(u), q.dot(h));
      t[d * 4 + 2] = 0;
    }
    return;
  }
  for (let d = e; d < n; d++) {
    let g = i[d * 3],
      _ = i[d * 3 + 1],
      m = i[d * 3 + 2];
    t[d * 4] = g * u.x + _ * u.y + m * u.z;
    t[d * 4 + 1] = g * h.x + _ * h.y + m * h.z;
    t[d * 4 + 2] = zs < 0.5 ? 0 : (g * f.x + _ * f.y + m * f.z) * zs;
  }
  fibSt(t, e, n, zs < 0.5);
  if (!(zs < 0.5)) fibRd(t, e, n, zs);
}
// Round muscles: the shader keeps only the angle around the fibre axis, laid on a circle of the muscle's mean radius (stored in x; a
// negative amplitude flags it). Fibres then run unbroken over the bumps of the surface and converge where the muscle narrows.
function fibRd(t, e, n, zs) {
  let a = 0,
    b = 0;
  for (let d = e; d < n; d++) {
    a += t[d * 4 + 1] ** 2;
    b += (t[d * 4 + 2] / zs) ** 2;
  }
  a = Math.sqrt(a / (n - e));
  b = Math.sqrt(b / (n - e));
  if (!(a > 0 && b > 0)) return;
  for (let d = e; d < n; d++) {
    t[d * 4] = a * Math.SQRT2;
    t[d * 4 + 2] *= a / b / zs;
    t[d * 4 + 3] *= -1;
  }
}
// Slice coordinates: centre each slice across the fibre axis and (wide) scale its width to the muscle's mean width.
// A fibre keeps its relative place from end to end, so fibres follow a bulging belly and converge into narrow tendons. Centre and width
// are smooth cubic fits along the axis: piecewise values would put a kink in every fibre at each slice boundary.
function fibSt(t, e, n, wide) {
  let x0 = 1 / 0,
    x1 = -1 / 0;
  for (let d = e; d < n; d++) {
    let x = t[d * 4];
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
  }
  if (!(x1 > x0)) return;
  let X = (d) => ((t[d * 4] - x0) / (x1 - x0)) * 2 - 1,
    fit = (f) => {
      let A = new Float64Array(16),
        b = new Float64Array(4);
      for (let d = e; d < n; d++) {
        let x = X(d),
          y = x * x,
          z = x * x * x,
          v = f(d);
        b[0] += v;
        b[1] += x * v;
        b[2] += y * v;
        b[3] += z * v;
        A[1] += x;
        A[2] += y;
        A[3] += z;
        A[5] += x * x;
        A[6] += x * y;
        A[7] += x * z;
        A[10] += y * y;
        A[11] += y * z;
        A[15] += z * z;
      }
      A[0] = n - e;
      for (let r = 1; r < 4; r++) for (let c = 0; c < r; c++) A[r * 4 + c] = A[c * 4 + r];
      for (let r = 0; r < 4; r++) A[r * 5] += 1e-9 * (A[0] + 1);
      for (let c = 0; c < 4; c++) {
        let m = c;
        for (let r = c + 1; r < 4; r++) {
          if (Math.abs(A[r * 4 + c]) > Math.abs(A[m * 4 + c])) m = r;
        }
        for (let k = 0; k < 4; k++) [A[c * 4 + k], A[m * 4 + k]] = [A[m * 4 + k], A[c * 4 + k]];
        [b[c], b[m]] = [b[m], b[c]];
        for (let r = 0; r < 4; r++) {
          if (r === c) continue;
          let g = A[r * 4 + c] / A[c * 5];
          for (let k = 0; k < 4; k++) A[r * 4 + k] -= g * A[c * 4 + k];
          b[r] -= g * b[c];
        }
      }
      let q = [0, 1, 2, 3].map((r) => b[r] / A[r * 5]);
      return (d) => {
        let x = X(d);
        return q[0] + x * (q[1] + x * (q[2] + x * q[3]));
      };
    };
  for (let k = 1; k < 3; k++) {
    let m = fit((d) => t[d * 4 + k]),
      mv = new Float64Array(n - e);
    for (let d = e; d < n; d++) mv[d - e] = m(d);
    for (let d = e; d < n; d++) t[d * 4 + k] -= mv[d - e];
    if (k > 1 || !wide) continue;
    let G = 0;
    for (let d = e; d < n; d++) G += t[d * 4 + k] ** 2;
    G = Math.sqrt(G / (n - e));
    if (!(G > 0)) continue;
    let r2 = fit((d) => t[d * 4 + k] ** 2),
      sc = new Float64Array(n - e);
    for (let d = e; d < n; d++) sc[d - e] = G / Math.max(Math.sqrt(Math.max(r2(d), 0)), G / 3);
    for (let d = e; d < n; d++) t[d * 4 + k] *= sc[d - e];
  }
}
// Flat-shaded structures (each triangle with its own three vertices and its face normal: external oblique, multifidus) show as facets.
// Give the vertices that share a position one normal, the area-weighted mean of their faces.
function nWeld(p, o, l, i0, i1) {
  for (let j = i0; j < Math.min(i1, i0 + 90); j += 3) {
    let a = l[j] * 3,
      b = l[j + 1] * 3,
      c = l[j + 2] * 3;
    for (let k = 0; k < 3; k++) if (o[a + k] !== o[b + k] || o[a + k] !== o[c + k]) return;
  }
  // Places by hash of the three coordinates: slot holds a place, at one of its vertices (+ 0 turns -0 into 0), T the sum of its normals.
  let bits = 33 - Math.clz32(i1 - i0),
    mask = (1 << bits) - 1,
    slot = new Int32Array(1 << bits).fill(-1),
    at = new Int32Array(i1 - i0),
    T = new Float64Array((i1 - i0) * 3),
    np = 0,
    f3 = new Float32Array(3),
    u3 = new Uint32Array(f3.buffer),
    place = (v) => {
      f3[0] = p[v] + 0;
      f3[1] = p[v + 1] + 0;
      f3[2] = p[v + 2] + 0;
      let h = Math.imul(u3[0], 0x9e3779b1) ^ Math.imul(u3[1], 0x85ebca6b) ^ Math.imul(u3[2], 0xc2b2ae35);
      h = (h ^ (h >>> 15)) & mask;
      for (; slot[h] >= 0; h = (h + 1) & mask) {
        let w = at[slot[h]];
        if (p[w] === p[v] && p[w + 1] === p[v + 1] && p[w + 2] === p[v + 2]) return slot[h] * 3;
      }
      at[np] = v;
      slot[h] = np;
      return np++ * 3;
    };
  for (let j = i0; j < i1; j += 3) {
    let a = l[j] * 3,
      b = l[j + 1] * 3,
      c = l[j + 2] * 3,
      ux = p[b] - p[a],
      uy = p[b + 1] - p[a + 1],
      uz = p[b + 2] - p[a + 2],
      vx = p[c] - p[a],
      vy = p[c + 1] - p[a + 1],
      vz = p[c + 2] - p[a + 2],
      nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx,
      g = nx * o[a] + ny * o[a + 1] + nz * o[a + 2] < 0 ? -1 : 1;
    for (let k = 0; k < 3; k++) {
      let t = place(k ? (k > 1 ? c : b) : a);
      T[t] += nx * g;
      T[t + 1] += ny * g;
      T[t + 2] += nz * g;
    }
  }
  for (let j = i0; j < i1; j++) {
    let v = l[j] * 3,
      t = place(v),
      h = Math.hypot(T[t], T[t + 1], T[t + 2]);
    if (h) {
      o[v] = (T[t] / h) * 32767;
      o[v + 1] = (T[t + 1] / h) * 32767;
      o[v + 2] = (T[t + 2] / h) * 32767;
    }
  }
}
// ---- Phase 1 anatomical fixes (thoracic wall, axilla, shoulder, arm, abdominal wall). Vessels and nerves are moved after decoding,
// against the real surfaces of the muscles they must lie on or under; the Draco data stay as they are, so models/ and lite/ match.
// Ray casts through muscle volumes. Each triangle is projected to (s, t, depth) by proj and bucketed by its (s, t) footprint; a query
// point gives the line of constant (s, t) through it, and the function returns where that line is inside the meshes: sorted
// [enter, exit] depth intervals (union of all parts). Faces are told apart by their outward normal (orientation fixed from each mesh's
// signed volume, or given as sg for a cropped part): facing toward decreasing depth = entering. dir(x, y, z, out) is the unit direction of increasing depth. open: the line
// starts at depth 0 inside the volume (a bone around the axis), so an exit met first closes an interval from 0. open = 2: an open sheet
// (a fascia), the sorted crossing depths themselves.
// Triangles and cells are flat arrays (T: 10 numbers per triangle; the triangles of cell c are list[start[c]..start[c + 1]], in the order of the
// mesh, on which the result depends to the last bit): this runs for every fix, and text keys took most of its time.
function p1Ray(parts, proj, dir, cell, open) {
  let q = [0, 0, 0],
    D = [0, 0, 0],
    n = parts.reduce((k, p) => k + (p.i1 - p.i0) / 3, 0),
    T = new Float64Array(n * 10),
    C = new Int32Array(n * 4),
    m = 0,
    S0 = 1 / 0,
    S1 = -1 / 0,
    U0 = 1 / 0,
    U1 = -1 / 0;
  for (let { pos: P, idx: I, i0, i1, sg: given } of parts) {
    let V = 0;
    if (!given)
      for (let t = i0; t < i1; t += 3) {
        let a = I[t] * 3,
          b = I[t + 1] * 3,
          c = I[t + 2] * 3;
        V +=
          P[a] * ((P[b + 1] - P[a + 1]) * (P[c + 2] - P[a + 2]) - (P[b + 2] - P[a + 2]) * (P[c + 1] - P[a + 1])) +
          P[a + 1] * ((P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2])) +
          P[a + 2] * ((P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[c] - P[a]));
      }
    let sg = given || (V < 0 ? -1 : 1);
    for (let t = i0; t < i1; t += 3) {
      let a = I[t] * 3,
        b = I[t + 1] * 3,
        c = I[t + 2] * 3,
        ux = P[b] - P[a],
        uy = P[b + 1] - P[a + 1],
        uz = P[b + 2] - P[a + 2],
        vx = P[c] - P[a],
        vy = P[c + 1] - P[a + 1],
        vz = P[c + 2] - P[a + 2],
        o = m * 10;
      dir((P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3, D);
      for (let k = 0; k < 3; k++) {
        let v = I[t + k] * 3;
        proj(P[v], P[v + 1], P[v + 2], q);
        T[o + k * 3] = q[0];
        T[o + k * 3 + 1] = q[1];
        T[o + k * 3 + 2] = q[2];
      }
      T[o + 9] = ((uy * vz - uz * vy) * D[0] + (uz * vx - ux * vz) * D[1] + (ux * vy - uy * vx) * D[2]) * sg;
      let s0 = Math.floor(Math.min(T[o], T[o + 3], T[o + 6]) / cell),
        s1 = Math.floor(Math.max(T[o], T[o + 3], T[o + 6]) / cell),
        t0 = Math.floor(Math.min(T[o + 1], T[o + 4], T[o + 7]) / cell),
        t1 = Math.floor(Math.max(T[o + 1], T[o + 4], T[o + 7]) / cell);
      // Across the seam of an angle, or a broken triangle.
      if (!((s1 - s0 + 1) * (t1 - t0 + 1) <= 400)) continue;
      C[m * 4] = s0;
      C[m * 4 + 1] = s1;
      C[m * 4 + 2] = t0;
      C[m * 4 + 3] = t1;
      if (s0 < S0) S0 = s0;
      if (s1 > S1) S1 = s1;
      if (t0 < U0) U0 = t0;
      if (t1 > U1) U1 = t1;
      m++;
    }
  }
  if (!m) return () => [];
  let nu = U1 - U0 + 1,
    start = new Int32Array((S1 - S0 + 1) * nu + 1),
    each = (f) => {
      for (let j = 0; j < m; j++)
        for (let s = C[j * 4]; s <= C[j * 4 + 1]; s++) for (let u = C[j * 4 + 2]; u <= C[j * 4 + 3]; u++) f((s - S0) * nu + u - U0, j);
    };
  each((c) => start[c + 1]++);
  for (let c = 1; c < start.length; c++) start[c] += start[c - 1];
  let list = new Int32Array(start[start.length - 1]),
    at = start.slice();
  each((c, j) => (list[at[c]++] = j));
  return (x, y, z) => {
    proj(x, y, z, q);
    let S = q[0],
      U = q[1],
      s = Math.floor(S / cell),
      u = Math.floor(U / cell),
      h = [];
    if (!(s >= S0 && s <= S1 && u >= U0 && u <= U1)) return h;
    let c0 = (s - S0) * nu + u - U0;
    for (let i = start[c0]; i < start[c0 + 1]; i++) {
      let r = list[i] * 10,
        d = (T[r + 4] - T[r + 7]) * (T[r] - T[r + 6]) + (T[r + 6] - T[r + 3]) * (T[r + 1] - T[r + 7]);
      if (!d) continue;
      let a = ((T[r + 4] - T[r + 7]) * (S - T[r + 6]) + (T[r + 6] - T[r + 3]) * (U - T[r + 7])) / d,
        b = ((T[r + 7] - T[r + 1]) * (S - T[r + 6]) + (T[r] - T[r + 6]) * (U - T[r + 7])) / d,
        c = 1 - a - b;
      if (a >= 0 && b >= 0 && c >= 0) h.push([a * T[r + 2] + b * T[r + 5] + c * T[r + 8], T[r + 9]]);
    }
    if (h.length > 1) h.sort((u, v) => u[0] - v[0]);
    let o = [],
      k = 0,
      s0 = 0;
    if (open === 2) return h.map((v) => v[0]);
    for (let [d, f] of h) {
      if (f < 0) {
        if (!k++) s0 = d;
      } else if (k > 0) {
        if (!--k) o.push([s0, d]);
      } else if (open) o.push([0, d]);
    }
    return o;
  };
}
// Projections. Front: the pectorals face forward, depth = z (anterior). Radial: the lateral wall of the thorax, depth = distance to the
// trunk's vertical axis (x = 0, the model's plane of symmetry; z = zc), (s, t) = (arc length on a circle of radius r0, height).
var p1Front = (x, y, z, q) => ((q[0] = x), (q[1] = y), (q[2] = z), q),
  p1Rad = (zc, r0) => (x, y, z, q) => ((q[0] = Math.atan2(z - zc, Math.abs(x)) * r0), (q[1] = y), (q[2] = Math.hypot(x, z - zc)), q);
// Bounds for a vertex at depth d: allowed range [lo, hi] less the inside of the volumes `ins` (each kept clear by m). The free stretch
// nearest to d is returned; when nothing is free (two muscles that touch or overlap in the model) the middle of [lo, hi] is the
// target, so the tube lies along their contact; pf < 0 keeps it at lo instead (out of the lower muscle), pf > 0 at hi.
function p1Gap(d, ins, lo, hi, m, pf) {
  let g = [],
    a = lo;
  for (let [u, v] of ins) {
    if (v + m <= a) continue;
    if (u - m >= hi) break;
    if (u - m > a) g.push([a, u - m]);
    a = Math.max(a, v + m);
  }
  if (a < hi) g.push([a, hi]);
  let b = null,
    bd = 1 / 0;
  for (let [u, v] of g) {
    let e = d < u ? u - d : d > v ? d - v : 0;
    if (e < bd) {
      bd = e;
      b = [u, v];
    }
  }
  return b || (pf < 0 ? [lo, lo] : pf > 0 ? [hi, hi] : lo > -1 / 0 && hi < 1 / 0 ? [(lo + hi) / 2, (lo + hi) / 2] : [lo, hi]);
}
// Deep face of the outermost layer of a muscle on that line: its top interval, merged downward through gaps under 3 mm.
function p1Deep(ins) {
  let i = ins.length - 1,
    a = ins[i][0];
  for (; i > 0 && a - ins[i - 1][1] < 0.003; i--) a = ins[i - 1][0];
  return a;
}
var p1Merge = (...L) => {
  let a = [].concat(...L).sort((u, v) => u[0] - v[0]),
    o = [];
  for (let v of a) {
    if (o.length && v[0] <= o[o.length - 1][1]) o[o.length - 1][1] = Math.max(o[o.length - 1][1], v[1]);
    else o.push([v[0], v[1]]);
  }
  return o;
};
// Tube radius of a mesh: r = 2 V / A (cylinder: V = pi r^2 L, A = 2 pi r L). Vessel meshes are open at their ends, so the volume is taken
// from the mesh's own centroid, which keeps the missing end caps' share small.
function p1Radius(P, I, i0, i1) {
  let V = 0,
    A = 0,
    o = [0, 0, 0],
    n = 0;
  for (let t = i0; t < i1; t++)
    for (let k = 0; k < 3; k++) {
      o[k] += P[I[t] * 3 + k];
      n += k ? 0 : 1;
    }
  o = o.map((v) => v / n);
  for (let t = i0; t < i1; t += 3) {
    let a = I[t] * 3,
      b = I[t + 1] * 3,
      c = I[t + 2] * 3,
      ux = P[b] - P[a],
      uy = P[b + 1] - P[a + 1],
      uz = P[b + 2] - P[a + 2],
      vx = P[c] - P[a],
      vy = P[c + 1] - P[a + 1],
      vz = P[c + 2] - P[a + 2],
      nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    A += Math.hypot(nx, ny, nz) / 2;
    V += ((P[a] - o[0]) * nx + (P[a + 1] - o[1]) * ny + (P[a + 2] - o[2]) * nz) / 6;
  }
  return A > 0 ? Math.min(0.004, Math.max(2e-4, (2 * Math.abs(V)) / A)) : 0.001;
}
// Move the vertices v0..v1 of a vessel or nerve so that each one's depth (along dir) stays within the bounds [lo, hi] that
// lim(x, y, z, d, k) returns for vertex k (null where nothing constrains it). The whole cross-section moves together: each vertex takes the strongest
// push found within 2.5 radii (the far side of the tube). The push spreads with a smooth falloff over `reach` metres, so the path bends
// gently around the muscle instead of stepping at its edge, and fades to zero within 6 mm of the anchors (the parent vessel the structure must
// stay attached to). Passes with a shrinking falloff: the wide one bends the path, the narrow ones take back what it overshot.
// Returns how many vertices still miss their bounds by more than half a radius.
// Neighbours come from p1Grid. A vertex with no push within reach does not move: whole cells are passed over (busy), and once a pass has
// nothing to push the next ones, which would start from the same place, are not run.
// Cells of side R over the n points of P from v0: the points of cell c are list[start[c]..start[c + 1]], in ascending order; near(c, out)
// writes the up to 27 cells around c in x, y, z order and returns how many (the sums below depend on both orders to the last bit).
function p1Grid(P, v0, n, R) {
  let X = new Int32Array(n * 3),
    m = [1 / 0, 1 / 0, 1 / 0],
    M = [-1 / 0, -1 / 0, -1 / 0];
  for (let i = 0; i < n * 3; i++) {
    let c = (X[i] = Math.floor(P[v0 * 3 + i] / R)),
      k = i % 3;
    if (c < m[k]) m[k] = c;
    if (c > M[k]) M[k] = c;
  }
  // One cell of margin on each side: the key of a neighbour never wraps onto the next row.
  let ny = M[1] - m[1] + 3,
    nz = M[2] - m[2] + 3,
    bits = 32 - Math.clz32(n * 2),
    mask = (1 << bits) - 1,
    slot = new Int32Array(1 << bits).fill(-1),
    keys = new Float64Array(n),
    cell = new Int32Array(n),
    nc = 0,
    find = (key) => {
      let h = (Math.imul(key | 0, 0x9e3779b1) >>> 7) & mask;
      while (slot[h] >= 0 && keys[slot[h]] !== key) h = (h + 1) & mask;
      return h;
    };
  for (let k = 0; k < n; k++) {
    let key = ((X[k * 3] - m[0] + 1) * ny + X[k * 3 + 1] - m[1] + 1) * nz + X[k * 3 + 2] - m[2] + 1,
      h = find(key);
    if (slot[h] < 0) {
      slot[h] = nc;
      keys[nc++] = key;
    }
    cell[k] = slot[h];
  }
  let start = new Int32Array(nc + 1),
    list = new Int32Array(n);
  for (let k = 0; k < n; k++) start[cell[k] + 1]++;
  for (let c = 0; c < nc; c++) start[c + 1] += start[c];
  let at = start.slice();
  for (let k = 0; k < n; k++) list[at[cell[k]]++] = k;
  return {
    nc,
    start,
    list,
    near(c, out) {
      let o = 0;
      for (let a = -1; a < 2; a++)
        for (let b = -1; b < 2; b++)
          for (let d = -1; d < 2; d++) {
            let i = slot[find(keys[c] + (a * ny + b) * nz + d)];
            if (i >= 0) out[o++] = i;
          }
      return o;
    },
    // Cells that hold a non-zero value of v.
    busy(v) {
      let o = new Uint8Array(nc);
      for (let k = 0; k < n; k++) if (v[k]) o[cell[k]] = 1;
      return o;
    },
  };
}
function p1Push(P, v0, v1, lim, dir, depth, r, reach, anchors) {
  let n = v1 - v0,
    D = [0, 0, 0],
    aw = new Float32Array(n).fill(1);
  if (anchors && anchors.length)
    for (let k = 0; k < n; k++) {
      let i = (v0 + k) * 3,
        dm = 1 / 0;
      for (let A of anchors)
        for (let j = A.v0; j < A.v1; j++) {
          let d2 = (A.pos[j * 3] - P[i]) ** 2 + (A.pos[j * 3 + 1] - P[i + 1]) ** 2 + (A.pos[j * 3 + 2] - P[i + 2]) ** 2;
          if (d2 < dm) dm = d2;
        }
      let f = Math.min(1, Math.sqrt(dm) / P1_FADE);
      aw[k] = f * f * (3 - 2 * f);
    }
  // Push that vertex k needs where it stands (want, free: nothing constrains it), measured again only once it has moved.
  let free = new Uint8Array(n),
    want = new Float64Array(n),
    moved = new Uint8Array(n).fill(1),
    need = (k) => {
      let i = (v0 + k) * 3,
        d = depth(P[i], P[i + 1], P[i + 2]),
        b = lim(P[i], P[i + 1], P[i + 2], d, k);
      free[k] = b ? 0 : 1;
      if (!b) return 0;
      let [lo, hi] = b;
      return lo > hi ? (lo + hi) / 2 - d : d < lo ? lo - d : d > hi ? hi - d : 0;
    },
    measure = () => {
      for (let k = 0; k < n; k++) if (moved[k]) want[k] = need(k);
      moved.fill(0);
    },
    rc = Math.max(2.5 * r, 0.0015);
  let nb = new Int32Array(27);
  for (let R of [reach, reach / 2, reach / 4, rc, rc]) {
    let s = new Float32Array(n),
      c = new Float32Array(n),
      any = false;
    measure();
    for (let k = 0; k < n; k++) if ((s[k] = want[k])) any = true;
    if (!any) break;
    // Strongest push within the cross-section (back and out kept apart, then summed: a tube squeezed between two sheets takes both).
    let g = p1Grid(P, v0, n, rc),
      on = g.busy(s),
      R2 = rc * rc;
    for (let e = 0; e < g.nc; e++) {
      let nn = g.near(e, nb),
        live = 0;
      for (let u = 0; u < nn; u++) if (on[nb[u]]) nb[live++] = nb[u];
      if (!live) continue;
      for (let h = g.start[e]; h < g.start[e + 1]; h++) {
        let k = g.list[h],
          i = (v0 + k) * 3,
          x = P[i],
          y = P[i + 1],
          z = P[i + 2],
          lo = 0,
          hi = 0;
        for (let u = 0; u < live; u++)
          for (let w = g.start[nb[u]], w1 = g.start[nb[u] + 1]; w < w1; w++) {
            let m = g.list[w],
              v = s[m];
            if (v >= lo && v <= hi) continue;
            let j = (v0 + m) * 3,
              dx = P[j] - x,
              dy = P[j + 1] - y,
              dz = P[j + 2] - z;
            if (dx * dx + dy * dy + dz * dz < R2) {
              if (v < lo) lo = v;
              if (v > hi) hi = v;
            }
          }
        c[k] = lo + hi;
      }
    }
    s.fill(0);
    let G = R === rc ? g : p1Grid(P, v0, n, R);
    on = G.busy(c);
    R2 = R * R;
    for (let e = 0; e < G.nc; e++) {
      let nn = G.near(e, nb),
        live = false;
      for (let u = 0; u < nn; u++) if (on[nb[u]]) live = true;
      if (!live) continue;
      for (let h = G.start[e]; h < G.start[e + 1]; h++) {
        let k = G.list[h],
          i = (v0 + k) * 3,
          x = P[i],
          y = P[i + 1],
          z = P[i + 2],
          a = 0,
          t = 0;
        for (let u = 0; u < nn; u++)
          for (let w = G.start[nb[u]], w1 = G.start[nb[u] + 1]; w < w1; w++) {
            let m = G.list[w],
              j = (v0 + m) * 3,
              dx = P[j] - x,
              dy = P[j + 1] - y,
              dz = P[j + 2] - z,
              d2 = dx * dx + dy * dy + dz * dz;
            if (d2 < R2) {
              let q = 1 - d2 / R2;
              q *= q;
              a += q * c[m];
              t += q;
            }
          }
        let v = t ? a / t : 0,
          q = c[k];
        if (q < 0 && v > q) v = q;
        if (q > 0 && v < q) v = q;
        s[k] = v * aw[k];
      }
    }
    for (let k = 0; k < n; k++) {
      if (!s[k]) continue;
      moved[k] = 1;
      let i = (v0 + k) * 3;
      dir(P[i], P[i + 1], P[i + 2], D);
      P[i] += D[0] * s[k];
      P[i + 1] += D[1] * s[k];
      P[i + 2] += D[2] * s[k];
    }
  }
  let bad = 0,
    tot = 0,
    mx = 0;
  measure();
  for (let k = 0; k < n; k++) {
    let e = Math.abs(want[k]);
    if (free[k]) continue;
    tot++;
    if (e > Math.max(0.5 * r, 3e-4)) bad++;
    mx = Math.max(mx, e);
  }
  return {
    tot,
    bad,
    max: mx,
  };
}
// The fixes. Each: target structure (id), or several moved as one (ids: a nerve plexus, so its parts stay joined), the muscles it is
// placed against (refs), the parents it stays attached to (anchors, used when loaded), and run(T, R, A) with T the target part, R / A
// the ref / anchor parts by name. A part: {pos, idx, v0, v1, i0, i1}; a group target also has who[k], the index in ids of vertex k.
var P1_PM = [
    "Sternocostal head of pectoralis major muscle",
    "Clavicular head of pectoralis major muscle",
    "(Abdominal part of pectoralis major muscle)",
  ],
  P1_ZF = (x, y, z, o) => ((o[0] = 0), (o[1] = 0), (o[2] = 1), o),
  P1_Z = (x, y, z) => z,
  P1_M = 3e-4,
  P1_C = 0.004,
  P1_FADE = 0.006,
  P1_SA = "Serratus anterior muscle",
  P1_SS = "Subscapularis muscle",
  P1_TM = "Teres major muscle",
  P1_LD = "Latissimus dorsi muscle",
  P1_pm = "Pectoralis minor muscle",
  P1_IC = ["Innermost intercostal muscles", "Internal intercostal muscles", "External intercostal muscles"],
  P1_BI = ["Long head of biceps brachii", "Short head of biceps brachii"],
  P1_DE = ["Clavicular part of deltoid muscle", "Acromial part of deltoid muscle"],
  P1_BR = "Brachialis muscle",
  P1_CB = "Coracobrachialis muscle",
  P1_HU = "Humerus",
  P1_PX = [
    "Roots of brachial plexus",
    "Superior trunk of brachial plexus",
    "Middle trunk of brachial plexus",
    "Inferior trunk of brachial plexus",
    "Anterior division of superior trunk of brachial plexus",
    "Anterior division of middle trunk of brachial plexus",
    "Anterior division of inferior trunk of brachial plexus",
    "Posterior division of superior trunk of brachial plexus",
    "Posterior division of middle trunk of brachial plexus",
    "Posterior division of inferior trunk of brachial plexus",
  ],
  P1_SN = ["Superior subscapular nerve", "Inferior subscapular nerve"];
// Ray structures are built once per muscle set and projection, shared by every fix that uses them, and dropped when the queue is done.
// The key carries the side (sign of x of the first vertex): the left and right limbs are mirrored chunks with the same layout, and
// without it the right arm reused the left arm's rays (its fixes then did nothing).
var p1RC = new Map();
function p1C(key, L, proj, dir, open) {
  let k =
      key +
      (open ? "o" + open : "") +
      "|" +
      L.map((p) => p.pos.length + ":" + p.v0 + ":" + p.i0 + (p.pos[p.v0 * 3] < 0 ? "r" : "")).join(","),
    r = p1RC.get(k);
  if (!r) p1RC.set(k, (r = p1Ray(L, proj, dir, P1_C, open)));
  return r;
}
var p1Top = (I) => (I.length ? I[I.length - 1][1] : -1 / 0);
// Pectoral region: rays front to back (depth = z).
var p1Pec = (R) => [
  p1C(
    "front",
    P1_PM.map((k) => R[k]),
    p1Front,
    P1_ZF,
  ),
  p1C("front", [R[P1_pm]], p1Front, P1_ZF),
];
// Thoracic lateral wall: radial depth around the trunk axis, centred on the serratus anterior (z centre of its bounding box, mean radius).
function p1Wall(sa) {
  let z0 = 1 / 0,
    z1 = -1 / 0,
    r = 0,
    n = 0,
    P = sa.pos;
  for (let i = sa.v0; i < sa.v1; i++) {
    z0 = Math.min(z0, P[i * 3 + 2]);
    z1 = Math.max(z1, P[i * 3 + 2]);
  }
  let zc = (z0 + z1) / 2;
  for (let i = sa.v0; i < sa.v1; i++) {
    r += Math.hypot(P[i * 3], P[i * 3 + 2] - zc);
    n++;
  }
  let dir = (x, y, z, o) => {
      let L = Math.hypot(x, z - zc) || 1;
      o[0] = x / L;
      o[1] = 0;
      o[2] = (z - zc) / L;
      return o;
    },
    proj = p1Rad(zc, r / n),
    key = "wall" + P.length + ":" + sa.v0;
  return {
    proj,
    dir,
    depth: (x, y, z) => Math.hypot(x, z - zc),
    ray: (L) => p1C(key, L, proj, dir),
  };
}
// Arm: radial depth from the shaft axis of the humerus (its principal axis through its centroid); (s, t) = (arc length around the axis,
// measured from the front so the seam is behind the bone, position along it).
function p1Hum(h) {
  let P = h.pos,
    c = [0, 0, 0],
    n = h.v1 - h.v0;
  for (let i = h.v0; i < h.v1; i++) for (let k = 0; k < 3; k++) c[k] += P[i * 3 + k] / n;
  let M = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = h.v0; i < h.v1; i++) {
    let d = [0, 1, 2].map((k) => P[i * 3 + k] - c[k]);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) M[a * 3 + b] += d[a] * d[b];
  }
  let a = [0, 1, 0];
  for (let it = 0; it < 50; it++) {
    let v = [0, 1, 2].map((r) => M[r * 3] * a[0] + M[r * 3 + 1] * a[1] + M[r * 3 + 2] * a[2]),
      L = Math.hypot(...v);
    a = v.map((x) => x / L);
  }
  let e1 = [-a[2] * a[0], -a[2] * a[1], 1 - a[2] * a[2]],
    L1 = Math.hypot(...e1);
  e1 = e1.map((x) => x / L1);
  let e2 = [a[1] * e1[2] - a[2] * e1[1], a[2] * e1[0] - a[0] * e1[2], a[0] * e1[1] - a[1] * e1[0]],
    r0 = 0.015,
    loc = (x, y, z) => {
      let d = [x - c[0], y - c[1], z - c[2]],
        t = d[0] * a[0] + d[1] * a[1] + d[2] * a[2],
        u = [d[0] - t * a[0], d[1] - t * a[1], d[2] - t * a[2]];
      return [t, u];
    },
    key = "hum" + P.length + ":" + h.v0,
    proj = (x, y, z, q) => {
      let [t, u] = loc(x, y, z);
      q[0] = Math.atan2(u[0] * e2[0] + u[1] * e2[1] + u[2] * e2[2], u[0] * e1[0] + u[1] * e1[1] + u[2] * e1[2]) * r0;
      q[1] = t;
      q[2] = Math.hypot(...u);
      return q;
    },
    dir = (x, y, z, o) => {
      let u = loc(x, y, z)[1],
        L = Math.hypot(...u) || 1;
      o[0] = u[0] / L;
      o[1] = u[1] / L;
      o[2] = u[2] / L;
      return o;
    };
  return {
    proj,
    dir,
    depth: (x, y, z) => Math.hypot(...loc(x, y, z)[1]),
    ray: (L, open) => p1C(key, L, proj, dir, open),
  };
}
// On the outer face of serratus anterior (deepest point `off` radii off it, or off the intercostal muscles where the serratus is absent),
// clear of the muscles `ob` they run under or beside. Where no serratus or intercostal lies on the ray but an obstacle does, the nearest
// free place outside it.
function p1OnWall(T, R, A, ob, an, off, ic) {
  let W = p1Wall(R[P1_SA]),
    sa = W.ray([R[P1_SA]]),
    o = ob.length && W.ray(ob.map((k) => R[k])),
    w = ic && W.ray(P1_IC.map((k) => R[k]));
  return p1Push(
    T.pos,
    T.v0,
    T.v1,
    (x, y, z, d) => {
      let c = sa(x, y, z),
        t = Math.max(p1Top(c), w ? p1Top(w(x, y, z)) : -1 / 0),
        O = o ? o(x, y, z) : [];
      return t > -1 / 0 ? p1Gap(d, O, t + off * T.r, 1 / 0, P1_M) : O.length ? p1Gap(d, O, -1 / 0, 1 / 0, P1_M) : null;
    },
    W.dir,
    W.depth,
    T.r,
    0.012,
    an.map((k) => A[k]).filter(Boolean),
  );
}
var p1Fix = [
  // 1A-1. Lateral pectoral nerve (course: « nerf pectoral supérieur »): under the deep face of pectoralis major, on pectoralis minor.
  // 1B. Pectoral branches of the thoraco-acromial artery: same interpectoral plane, still joined to their trunk. Where the two muscles touch
  // they stay on pectoralis minor (course: the branch supplies pectoralis minor, then « traverse le grand pectoral »).
  ...[
    ["Lateral pectoral nerve", []],
    ["Pectoral branches of thoraco-acromial artery", ["Thoraco-acromial artery"]],
  ].map(([id, an]) => ({
    id,
    refs: [...P1_PM, P1_pm],
    anchors: an,
    run(T, R, A) {
      let [PM, pm] = p1Pec(R);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let a = PM(x, y, z),
            b = pm(x, y, z);
          if (!a.length && !b.length) return null;
          return p1Gap(
            d,
            p1Merge(a, b),
            b.length ? p1Top(b) + P1_M : -1 / 0,
            a.length ? p1Deep(a) - P1_M : 1 / 0,
            P1_M,
            an.length ? -1 : 0,
          );
        },
        P1_ZF,
        P1_Z,
        T.r,
        0.012,
        an.map((k) => A[k]).filter(Boolean),
      );
    },
  })),
  // 1A-3. Medial pectoral nerve: behind pectoralis minor, through it (back to front) halfway down its stretch over the muscle, then between
  // it and the deep face of pectoralis major. The nerve runs downward, so "proximal" is above the middle height yp of that stretch.
  {
    id: "Medial pectoral nerve",
    refs: [...P1_PM, P1_pm],
    run(T, R) {
      let [PM, pm] = p1Pec(R),
        y0 = 1 / 0,
        y1 = -1 / 0,
        P = T.pos;
      for (let i = T.v0; i < T.v1; i++) {
        if (pm(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).length) {
          y0 = Math.min(y0, P[i * 3 + 1]);
          y1 = Math.max(y1, P[i * 3 + 1]);
        }
      }
      let yp = (y0 + y1) / 2;
      return p1Push(
        P,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let a = PM(x, y, z),
            b = pm(x, y, z),
            hi = a.length ? p1Deep(a) - P1_M : 1 / 0;
          if (!a.length && !b.length) return null;
          return b.length
            ? y > yp
              ? p1Gap(d, p1Merge(a, b), -1 / 0, b[0][0] - P1_M, P1_M)
              : p1Gap(d, p1Merge(a, b), p1Top(b) + P1_M, hi, P1_M)
            : p1Gap(d, a, -1 / 0, hi, P1_M);
        },
        P1_ZF,
        P1_Z,
        T.r,
        0.008,
      );
    },
  },
  // 1A-4/5. Lateral thoracic vein and artery, thoracodorsal vein: centre 1.5 radii out from the serratus anterior (the artery also off the
  // intercostal muscles below the serratus), clear of the pectorals near the axilla.
  // 1B. Thoracodorsal artery, subscapular vein: same outer face, in the posterior axillary space (clear of subscapularis, teres major and
  // latissimus dorsi), next to the thoracodorsal nerve and vein.
  ...[
    ["Lateral thoracic vein", ["Axillary vein"], [P1_pm]],
    ["Thoracodorsal vein", ["Subscapular vein", "Axillary vein"], [P1_pm, ...P1_PM]],
    ["Lateral thoracic artery", ["Axillary artery"], [P1_pm], 1],
    ["Thoracodorsal artery", ["Subscapular artery"], [P1_SS, P1_TM, P1_LD]],
    ["Subscapular vein", ["Axillary vein"], [P1_SS, P1_TM, P1_LD]],
  ].map(([id, an, ob, ic]) => ({
    id,
    refs: [P1_SA, ...ob, ...(ic ? P1_IC : [])],
    anchors: an,
    run(T, R, A) {
      return p1OnWall(T, R, A, ob, an, 0.5, ic);
    },
  })),
  // 1A-6. Long thoracic nerve: pressed on the outer face of serratus anterior (deepest point 0.1 to 2.4 radii off it), outside latissimus
  // dorsi. Thoracodorsal nerve: outside serratus anterior and under the deep face of latissimus dorsi.
  {
    id: "Long thoracic nerve",
    refs: [P1_SA, P1_LD],
    run(T, R) {
      let W = p1Wall(R[P1_SA]),
        sa = W.ray([R[P1_SA]]),
        ld = W.ray([R[P1_LD]]);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let c = sa(x, y, z);
          if (!c.length) return null;
          let t = p1Top(c);
          return p1Gap(d, ld(x, y, z), t + 0.1 * T.r, t + 2.4 * T.r, P1_M);
        },
        W.dir,
        W.depth,
        T.r,
        0.012,
      );
    },
  },
  {
    id: "Thoracodorsal nerve",
    refs: [P1_SA, P1_LD],
    run(T, R) {
      let W = p1Wall(R[P1_SA]),
        sa = W.ray([R[P1_SA]]),
        ld = W.ray([R[P1_LD]]);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let c = sa(x, y, z),
            l = ld(x, y, z);
          if (!c.length && !l.length) return null;
          return p1Gap(d, p1Merge(c, l), c.length ? p1Top(c) + 0.3 * T.r : -1 / 0, l.length ? l[0][0] - P1_M : 1 / 0, P1_M);
        },
        W.dir,
        W.depth,
        T.r,
        0.012,
      );
    },
  },
  // 1B. Brachial plexus in the neck: trunks and divisions out of the omohyoid, which crosses them (course: superior trunk above its tendon,
  // inferior trunk against the clavicle), to the nearest free side. Roots, trunks and divisions move as one so they stay joined.
  {
    ids: P1_PX,
    refs: ["Omohyoid muscle"],
    run(T, R) {
      let o = p1C("front", [R["Omohyoid muscle"]], p1Front, P1_ZF);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let I = o(x, y, z);
          return I.length ? p1Gap(d, I, -1 / 0, 1 / 0, P1_M) : null;
        },
        P1_ZF,
        P1_Z,
        T.r,
        0.012,
      );
    },
  },
  // 1B. Posterior cord, divisions and subscapular nerves in the axilla: out of the serratus anterior. The subscapular nerves lie on the
  // front of subscapularis (course: « à la face antérieure de la scapula »), between it and the serratus (the two overlap a few mm in the
  // model: the nerves then sit on the serratus, in the subscapularis' front layer); the plexus parts in the axilla.
  // Moved as one, attached to the nerves that leave them (axillary, radial, thoracodorsal).
  {
    ids: [...P1_PX.slice(1), "Posterior cord of brachial plexus", ...P1_SN],
    refs: [P1_SA, P1_SS, P1_TM],
    anchors: ["Axillary nerve", "Radial nerve"],
    run(T, R, A) {
      let W = p1Wall(R[P1_SA]),
        sa = W.ray([R[P1_SA]]),
        ss = W.ray([R[P1_SS], R[P1_TM]]),
        nS = T.ids.length - 2;
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d, k) => {
          let c = sa(x, y, z);
          if (!c.length) return null;
          let s = ss(x, y, z),
            O = p1Merge(c, s);
          return T.who[k] >= nS
            ? p1Gap(d, O, p1Top(c) + 0.3 * T.r, s.length ? s[0][0] - P1_M : 1 / 0, P1_M, -1)
            : p1Gap(d, O, p1Top(c) + 0.5 * T.r, 1 / 0, P1_M);
        },
        W.dir,
        W.depth,
        T.r,
        0.012,
        this.anchors.map((k) => A[k]).filter(Boolean),
      );
    },
  },
  // 1B. Anterior circumflex humeral artery and vein: deep to the deltoid, on the front of the surgical neck, under the tendons of
  // coracobrachialis and the short head of biceps (course: « passe au-devant de l'humérus, en dessous des tendons du coraco-brachial et
  // du chef court du biceps »). Where the deltoid covers them.
  ...[
    ["Anterior circumflex humeral artery", "Axillary artery"],
    ["Anterior circumflex humeral vein", "Axillary vein"],
  ].map(([id, an]) => ({
    id,
    refs: [P1_HU, ...P1_DE, P1_CB, ...P1_BI],
    anchors: [an],
    run(T, R, A) {
      let H = p1Hum(R[P1_HU]),
        de = H.ray(P1_DE.map((k) => R[k])),
        hu = H.ray([R[P1_HU]], 1),
        tn = H.ray([R[P1_CB], ...P1_BI.map((k) => R[k])]);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let D = de(x, y, z);
          if (!D.length) return null;
          let b = hu(x, y, z);
          return p1Gap(d, p1Merge(D, b, tn(x, y, z)), b.length ? p1Top(b) + 0.5 * T.r : -1 / 0, D[0][0] - P1_M, P1_M);
        },
        H.dir,
        H.depth,
        T.r,
        0.01,
        [A[an]].filter(Boolean),
      );
    },
  })),
  // 1B. Musculocutaneous nerve: after piercing coracobrachialis (left as it is), between biceps in front and brachialis behind (course:
  // « chemine entre le muscle brachial et le muscle biceps brachial »).
  {
    id: "Musculocutaneous nerve",
    refs: [P1_HU, ...P1_BI, P1_BR],
    run(T, R) {
      let H = p1Hum(R[P1_HU]),
        bi = H.ray(P1_BI.map((k) => R[k])),
        br = H.ray([R[P1_BR]]);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let B = bi(x, y, z),
            b = br(x, y, z);
          if (!B.length && !b.length) return null;
          return p1Gap(d, p1Merge(B, b), b.length ? p1Top(b) + P1_M : -1 / 0, B.length ? B[0][0] - P1_M : 1 / 0, P1_M);
        },
        H.dir,
        H.depth,
        T.r,
        0.012,
      );
    },
  },
  // 1C. Median and ulnar nerves in the arm: with the brachial artery in the medial bicipital groove, medial to coracobrachialis and the
  // biceps (only the musculocutaneous nerve pierces coracobrachialis). In the model both nerves run 1.5 to 2 cm lateral to the artery,
  // inside the medial edge of the two muscles. Their stretch along the muscles is brought against the artery (centres 4.5 mm apart):
  // the median nerve in front of it, on its lateral side above and crossing to its medial side toward the elbow, as it already does;
  // the ulnar nerve behind and medial to it, down to mid-arm where it leaves for the posterior compartment. Each cross-section moves as
  // one, so the tube keeps its shape; the shift fades over 2.5 to 4 cm at both ends, where the model's own course is kept.
  // P1_BA: centre line of the model's left brachial artery (x mirrored on the right), so the nerves do not wait for the artery layer.
  ...[
    ["Median nerve", 1.2, 1.17, 0.3, 0.95, 1],
    ["Ulnar nerve", 1.25, 1.21, -0.6, -0.8, 0],
  ].map(([id, ya, yb, dx, dz, cross]) => ({
    id,
    refs: [],
    run(T) {
      let P = T.pos,
        sg = P[T.v0 * 3] < 0 ? -1 : 1,
        B = new Map(),
        st = (a, b, v) => {
          let t = Math.min(1, Math.max(0, (v - a) / (b - a)));
          return t * t * (3 - 2 * t);
        },
        at = (L, y) => {
          let i = 1;
          for (; i < L.length - 1 && L[i][1] > y; i++);
          let a = L[i - 1],
            b = L[i],
            t = Math.min(1, Math.max(0, (a[1] - y) / (a[1] - b[1])));
          return [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t];
        };
      for (let i = T.v0; i < T.v1; i++) {
        let y = P[i * 3 + 1];
        if (y < yb - 0.01 || y > 1.39) continue;
        let k = Math.round(y * 100),
          b = B.get(k);
        if (!b) B.set(k, (b = [0, 0, 0, 0]));
        b[0] += P[i * 3];
        b[1] += y;
        b[2] += P[i * 3 + 2];
        b[3]++;
      }
      let C = [...B.values()].map((b) => [b[0] / b[3], b[1] / b[3], b[2] / b[3]]).sort((a, b) => b[1] - a[1]),
        tot = 0,
        mx = 0;
      if (C.length < 2)
        return {
          tot: 0,
          bad: 0,
          max: 0,
        };
      for (let i = T.v0; i < T.v1; i++) {
        let y = P[i * 3 + 1],
          w = st(1.372, 1.347, y) * st(yb, ya, y);
        if (!w) continue;
        let [ax, az] = at(P1_BA, y),
          [nx, nz] = at(C, y);
        ax *= sg;
        let l = cross ? Math.min(1, Math.max(-1, ((nx - ax) * sg) / 0.008)) : 1,
          ux = sg * dx * l,
          L = Math.hypot(ux, dz),
          ex = (ax + (ux / L) * 0.0045 - nx) * w,
          ez = (az + (dz / L) * 0.0045 - nz) * w;
        P[i * 3] += ex;
        P[i * 3 + 2] += ez;
        tot++;
        mx = Math.max(mx, Math.hypot(ex, ez));
      }
      return {
        tot,
        bad: 0,
        max: mx,
      };
    },
  })),
];
var P1_BA = [
  [0.136, 1.366, -0.012],
  [0.138, 1.36, -0.012],
  [0.142, 1.35, -0.012],
  [0.146, 1.34, -0.013],
  [0.149, 1.33, -0.015],
  [0.151, 1.32, -0.017],
  [0.155, 1.31, -0.019],
  [0.159, 1.3, -0.02],
  [0.163, 1.29, -0.021],
  [0.167, 1.28, -0.023],
  [0.169, 1.27, -0.024],
  [0.171, 1.261, -0.024],
  [0.173, 1.25, -0.025],
  [0.174, 1.24, -0.025],
  [0.176, 1.23, -0.025],
  [0.177, 1.22, -0.025],
  [0.179, 1.209, -0.024],
  [0.181, 1.2, -0.024],
  [0.183, 1.19, -0.023],
  [0.186, 1.18, -0.022],
  [0.19, 1.17, -0.019],
  [0.194, 1.16, -0.016],
];
// 3. Missing stretches of nerves, built from the neighbouring structures and merged into the loaded structure (same name, selection,
// sheet). Musculocutaneous nerve: the model's nerve starts under the biceps, 8 cm below the plexus, and never meets coracobrachialis.
// Its first part is added: from the lateral cord (the model has no separate cord: the first stretch of the median nerve stands for it),
// obliquely down and out through coracobrachialis (course: « perfore le muscle coraco-brachial »), to the loaded nerve, which then runs
// between biceps and brachialis. It enters the deep medial face of the muscle about 4 cm below the tip of the coracoid process.
// A tube along a Catmull-Rom curve through C[1]..C[n-2] (C[0] and C[n-1] only shape the ends), radius r, 8 sides, normals outward.
function p3Tube(C, r) {
  let L = [],
    cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let s = 1; s < C.length - 2; s++)
    for (let k = 0; k < (s === C.length - 3 ? 11 : 10); k++)
      L.push([0, 1, 2].map((j) => cr(C[s - 1][j], C[s][j], C[s + 1][j], C[s + 2][j], k / 10)));
  let N = null,
    F = L.map((p, i) => {
      let a = L[Math.max(0, i - 1)],
        b = L[Math.min(L.length - 1, i + 1)],
        T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
        l = Math.hypot(...T) || 1;
      T = T.map((v) => v / l);
      N = N || [1, 0, 0];
      let d = N[0] * T[0] + N[1] * T[1] + N[2] * T[2];
      N = N.map((v, j) => v - d * T[j]);
      l = Math.hypot(...N) || 1;
      N = N.map((v) => v / l);
      return [p, N, [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]]];
    });
  return p2Grid(9, L.length, (u, v) => {
    let [p, n, b] = F[Math.round(v * (L.length - 1))],
      c = Math.cos(u * 2 * Math.PI) * r,
      s = Math.sin(u * 2 * Math.PI) * r;
    return [p[0] + n[0] * c + b[0] * s, p[1] + n[1] * c + b[1] * s, p[2] + n[2] * c + b[2] * s];
  });
}
// Centre of the vertices of part p within h of height y (null if none).
function p3Mid(p, y, h) {
  let c = [0, 0, 0],
    n = 0,
    P = p.pos;
  for (let i = p.v0; i < p.v1; i++)
    if (Math.abs(P[i * 3 + 1] - y) < h) {
      c[0] += P[i * 3];
      c[1] += P[i * 3 + 1];
      c[2] += P[i * 3 + 2];
      n++;
    }
  return n ? c.map((v) => v / n) : null;
}
var p3Gen = [
  {
    id: "Musculocutaneous nerve",
    refs: [P1_CB, "Median nerve", P1_HU, ...P1_BI, P1_BR],
    gen(T, R) {
      let y1 = -1 / 0;
      for (let i = T.v0; i < T.v1; i++) y1 = Math.max(y1, T.pos[i * 3 + 1]);
      let cb = R[P1_CB],
        me = R["Median nerve"],
        C = [
          p3Mid(me, y1 + 0.075, 0.004),
          p3Mid(me, y1 + 0.062, 0.004),
          p3Mid(cb, y1 + 0.028, 0.004),
          p3Mid(cb, y1 + 0.012, 0.004),
          p3Mid(T, y1 - 0.002, 0.003),
          p3Mid(T, y1 - 0.014, 0.004),
        ];
      return C.every(Boolean) ? p3Tube(C, p1Radius(T.pos, T.idx, T.i0, T.i1)) : null;
    },
  },
  // Brachial veins: the model's mesh is one flattened ribbon, 1.5 to 2 cm lateral to and behind the artery, with a 3 cm sideways hook
  // at mid-arm that no move can straighten. It is replaced (rep) by the two brachial veins of the course (« deux veines satellites de
  // l'artère brachiale »), 3 mm across, against the artery: both begin at the union of the radial and ulnar veins at the elbow, the
  // medial one on the medial side of the artery, the lateral one on its anterolateral side. In the lower third of the arm the lateral one
  // crosses in front of the artery and ends in the medial one; the medial one ends in the basilic vein where the basilic comes alongside
  // the artery, behind the median nerve, which crosses to the front of the artery there. Above, the model has no room for them: the biceps
  // lies against the front and lateral side of the artery, the median nerve in front of it, the basilic vein medial to it, the ulnar nerve
  // behind; the basilic vein carries the blood on to the axillary vein. Points (left side, x mirrored on the right) placed on the model as
  // corrected (data/trajets.json applied), clear of the muscles, the nerves, the basilic vein and the artery.
  {
    id: "Brachial veins",
    refs: [],
    gen(T) {
      let sg = T.pos[T.v0 * 3] < 0 ? -1 : 1,
        t = (C) =>
          p3Tube(
            C.map((p) => [p[0] * sg, p[1], p[2]]),
            0.0015,
          ),
        a = t(P3_BV[0]),
        b = t(P3_BV[1]),
        pos = new Float32Array(a.pos.length + b.pos.length),
        idx = new Uint32Array(a.idx.length + b.idx.length);
      pos.set(a.pos);
      pos.set(b.pos, a.pos.length);
      idx.set(a.idx);
      for (let k = 0; k < b.idx.length; k++) idx[a.idx.length + k] = b.idx[k] + a.pos.length / 3;
      return {
        pos,
        idx,
        rep: 1,
      };
    },
  },
  // Saphenous nerve: the loaded nerve is cut above the ankle. Its last part is added: in front of the medial malleolus beside the great
  // saphenous vein, to the medial border of the foot (points on the left side, x mirrored; the first one is the loaded end).
  {
    id: "Saphenous nerve",
    refs: [],
    gen(T) {
      let sg = T.pos[T.v0 * 3] < 0 ? -1 : 1,
        y = 1 / 0;
      for (let i = T.v0; i < T.v1; i++) y = Math.min(y, T.pos[i * 3 + 1]);
      let a = p3Mid(T, y + 0.002, 0.004);
      return p3Tube([[a[0], a[1] + 0.02, a[2]], a, ...P3_SA.map((p) => [p[0] * sg, p[1], p[2]])], 0.001);
    },
  },
];
var P3_SA = [
  [0.0655, 0.097, -0.01],
  [0.063, 0.087, -0.004],
  [0.063, 0.08, 0.004],
  [0.0645, 0.074, 0.014],
  [0.066, 0.069, 0.024],
  [0.067, 0.064, 0.034],
  [0.068, 0.059, 0.044],
];
var P3_BV = [
  [
    [0.232, 1.064, -0.016],
    [0.23, 1.074, -0.0148],
    [0.2305, 1.078, -0.01],
    [0.2268, 1.081, -0.0062],
    [0.2205, 1.087, -0.0075],
    [0.2185, 1.094, -0.009],
    [0.2182, 1.1, -0.0097],
    [0.2161, 1.11, -0.0106],
    [0.2125, 1.12, -0.0111],
    [0.2065, 1.13, -0.0102],
    [0.1992, 1.14, -0.0096],
    [0.1918, 1.15, -0.0125],
    [0.1867, 1.16, -0.0174],
    [0.1822, 1.17, -0.0225],
    [0.1805, 1.177, -0.0245],
    [0.1774, 1.185, -0.027],
  ],
  [
    [0.232, 1.064, -0.016],
    [0.23, 1.074, -0.0148],
    [0.2318, 1.083, -0.0105],
    [0.2312, 1.092, -0.0062],
    [0.2262, 1.1, -0.0047],
    [0.2226, 1.11, -0.0068],
    [0.218, 1.12, -0.0065],
    [0.2107, 1.13, -0.0052],
    [0.2025, 1.14, -0.0044],
    [0.1949, 1.15, -0.0065],
    [0.1885, 1.155, -0.0104],
    [0.1867, 1.16, -0.0174],
    [0.1845, 1.166, -0.02],
  ],
];
// Add the mesh g {pos, idx} to a loaded structure (or put it in place of its own mesh if g.rep): the structure is rebuilt in a chunk of its own (its vertices + g) and leaves the
// shared chunk's draw list; the fixes already applied keep their marks (they follow the new chunk).
function p3Join(st, g) {
  let c = st.chunk,
    n = g.rep ? 0 : st.v1 - st.v0,
    ni = g.rep ? 0 : st.i1 - st.i0,
    pos = new Float32Array(n * 3 + g.pos.length),
    idx = new Uint32Array(ni + g.idx.length),
    col = c.geo.attributes.color.array,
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
    color: new Color().setRGB(col[st.v0 * 3] / 255, col[st.v0 * 3 + 1] / 255, col[st.v0 * 3 + 2] / 255),
    name: "p3",
  });
  me.updateMatrixWorld();
  c.structs.splice(c.structs.indexOf(st), 1);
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
// 4. Courses rebuilt from the relations of the course (dissection file of A. Renard, checked against the synthesis): outils/rapports-liste.js
// states each relation (between which muscles, under which retinaculum, along which artery), outils/rapports.js measures it on the
// geometry, outils/trajets.js moves the centre line of each nerve and vessel until the relations hold and writes data/trajets.json:
// per structure, nodes of its centre line and their displacement, flat [x,y,z,dx,dy,dz,...] in tenths of a millimetre, left side
// (x mirrored on the right). Each vertex takes the displacement of its two nearest nodes (inverse square distance). Applied once the
// fixes above are done for the structure, since the nodes were measured on their result. ?brut in the URL loads without it.
// data/hors-os.json (outils/hors-os.py), same format, comes second: its nodes are measured on the result of the first. It takes nerves and
// vessels out of the bones and puts the cut ends of the nerves back on their trunk. ?avant-os in the URL loads without it.
var P4 = null,
  P5 = {};
function p4Move(st, N, sg) {
  let P = st.chunk.pos,
    n = N.length / 6;
  for (let i = st.v0; i < st.v1; i++) {
    let x = P[i * 3] * sg,
      y = P[i * 3 + 1],
      z = P[i * 3 + 2],
      a = 0,
      b = -1,
      da = 1 / 0,
      db = 1 / 0;
    for (let k = 0; k < n; k++) {
      let ey = N[k * 6 + 1] - y;
      if (ey * ey >= db) continue;
      let ex = N[k * 6] - x,
        ez = N[k * 6 + 2] - z,
        d = ex * ex + ey * ey + ez * ez;
      if (d < da) {
        b = a;
        db = da;
        a = k;
        da = d;
      } else if (d < db) {
        b = k;
        db = d;
      }
    }
    let wa = 1 / (da + 1e-8),
      wb = b < 0 ? 0 : 1 / (db + 1e-8),
      s = wa + wb;
    a *= 6;
    b = b < 0 ? a : b * 6;
    P[i * 3] += (sg * (wa * N[a + 3] + wb * N[b + 3])) / s;
    P[i * 3 + 1] += (wa * N[a + 4] + wb * N[b + 4]) / s;
    P[i * 3 + 2] += (wa * N[a + 5] + wb * N[b + 5]) / s;
  }
  p1Done(st);
}
function p4All() {
  if (!P4 || p1Busy || p1Q.length) return;
  let n = 0;
  for (let sd of ["l", "r"])
    for (let id of new Set([...Object.keys(P4), ...Object.keys(P5)])) {
      let st = structById.get(id + "." + sd) || structById.get(id);
      if (!st || !st.chunk || st.p4 === st.chunk) continue;
      if (p1Fix.some((F, fi) => (F.ids || [F.id]).includes(id) && st["p1c" + fi] !== st.chunk) || p3Gen.some((G) => G.id === id && !st.p3))
        continue;
      let sg = st.id.endsWith(".r") || (st.id === id && structById.has(id + ".l")) ? -1 : 1; // some right copies have no suffix
      if (P4[id]) p4Move(st, P4[id], sg);
      if (P5[id]) p4Move(st, P5[id], sg);
      st.p4 = st.chunk;
      n++;
    }
  if (n) requestRender();
}
if (!/[?&]brut(&|$)/.test(location.search))
  Promise.all(["trajets", ...(/[?&]avant-os(&|$)/.test(location.search) ? [] : ["hors-os"])].map((f) => fetch("data/" + f + ".json").then((r) => (r.ok ? r.json() : {}))))
    .then((J) => {
      for (let j of J) for (let k in j) j[k] = Float32Array.from(j[k], (v) => v / 1e4);
      [P4, P5 = {}] = J;
      applyPhase1AnatomicalFixes();
    })
    .catch(() => {}); // 2. Abdominal wall: aponeurotic weight 0..1 per vertex (the muscle shader sharpens it with the fibre noise into pearly ivory), fleshy parts left as they are. Landmarks from the real geometry: the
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
function p1Done(st) {
  let c = st.chunk,
    m = st.meshes[0],
    P = c.pos,
    v = new Vector3();
  st.box.makeEmpty();
  for (let i = st.v0; i < st.v1; i++) st.box.expandByPoint(v.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]));
  m.geometry.boundingSphere = st.box.getBoundingSphere(new Sphere());
  c.geo.attributes.position.needsUpdate = true;
  c.geo.boundingBox.union(st.box);
  c.geo.boundingSphere = c.geo.boundingBox.getBoundingSphere(new Sphere());
  m.geometry.boundsTree = null;
}
// Run fix F on the loaded structures S(id): one target as it is, a group gathered into one array (who[k] = which id) and scattered back.
function p1Run(F, S, P) {
  let ids = (F.ids || [F.id]).filter((k) => S(k) && S(k).chunk),
    R = {},
    A = {};
  for (let k of F.refs) R[k] = P(k);
  for (let k of F.anchors || []) A[k] = P(k);
  let Ts = ids.map(P),
    n = Ts.reduce((s, t) => s + t.v1 - t.v0, 0),
    T =
      Ts.length > 1
        ? {
            pos: new Float32Array(n * 3),
            v0: 0,
            v1: n,
            who: new Uint8Array(n),
            ids,
          }
        : Ts[0],
    o = 0,
    r = 0;
  for (let [j, t] of Ts.entries()) {
    r += p1Radius(t.pos, t.idx, t.i0, t.i1) / Ts.length;
    if (T !== t) {
      T.pos.set(t.pos.subarray(t.v0 * 3, t.v1 * 3), o * 3);
      T.who.fill(j, o, o + t.v1 - t.v0);
      o += t.v1 - t.v0;
    }
  }
  T.r = F.r || r;
  let res = F.run(T, R, A);
  o = 0;
  for (let t of Ts) {
    if (T !== t) {
      t.pos.set(T.pos.subarray(o * 3, (o + t.v1 - t.v0) * 3), t.v0 * 3);
      o += t.v1 - t.v0;
    }
  }
  ids.forEach((k) => p1Done(S(k)));
  return {
    id: ids.join(" + "),
    ...res,
  };
}
// The muscles are loaded (hidden) with the nerves and vessels, so their corrected courses do not depend on the layers shown.
var p1Log = [],
  p1Q = [],
  p1Busy = false;
function loadFixMuscles() {
  if (layers.some((s) => /^(nervous|arteries|veins)$/.test(s.key) && s.state !== "off")) {
    let m = layers.find((s) => s.key === "muscular");
    if (m && m.state === "off" && !m.promise) loadLayer(m).catch(() => {});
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
      if (!sts.length || sts.some((s) => !s.chunk) || sts.every((s) => s[key] === s.chunk) || F.refs.some((k) => !P(k))) return;
      sts.forEach((s) => (s[key] = s.chunk));
      p1Q.push(() => {
        if (sts.some((s) => s[key] !== s.chunk)) return;
        let t = performance.now(),
          r = p1Run(F, S, P);
        p1Log.push({
          ...r,
          id: r.id + "." + sd,
          ms: Math.round(performance.now() - t),
        });
      });
    });
    p3Gen.forEach((G) => {
      let st = S(G.id);
      if (!st || !st.chunk || st.p3 || G.refs.some((k) => !P(k))) return;
      st.p3 = 1;
      p1Q.push(() => {
        let R = {},
          t = performance.now();
        for (let k of G.refs) R[k] = P(k);
        let g = G.gen(P(G.id), R);
        if (g) p3Join(st, g);
        p1Log.push({
          id: st.id,
          gen: g ? g.idx.length / 3 : 0,
          ms: Math.round(performance.now() - t),
        });
      });
    });
    let ra = S("Rectus abdominis muscle"),
      hip = landmarks.find((l) => names[l.n][0] === "Anterior superior iliac spine" && l.p[0] > 0 === (sd === "l"));
    if (!ra || !ra.chunk || !hip) continue;
    for (let id of P1_APO) {
      let st = S(id);
      if (!st || !st.chunk || st.p1a === st.chunk) continue;
      let g = st.chunk.geo.attributes;
      p1Apo(p1Part(st), p1Part(ra), hip.p, id === P1_APO[0], g.apw.array);
      {
        let w = g.apw.array.slice(st.v0, st.v1);
        twSmooth(w, st.v0, st.chunk.all, st.i0, st.i1, 10);
        g.apw.array.set(w, st.v0);
      }
      g.apw.needsUpdate = true;
      st.p1a = st.chunk;
      p1Log.push({
        id: st.id,
        apo: 1,
      });
    }
  }
  for (let sd of ["l", "r"]) {
    let S = (k) => structById.get(k + "." + sd) || structById.get(k);
    applyPhase2FasciaFixes(sd, S, (k) => p1Part(S(k)));
  }
  if (p1Q.length && !p1Busy) {
    p1Busy = true;
    let step = () => {
      if (layers.some((s) => s.state === "loading")) return void setTimeout(step, 60);
      try {
        p1Q.shift()();
      } catch (e) {
        console.error("Phase 1", e);
      }
      // One frame at the end: each one sends whole chunks to the graphics card again.
      if (p1Q.length) bvI(step);
      else {
        requestRender();
        p1Busy = false;
        bvWarm();
        p1RC.clear();
        p4All();
      }
    };
    bvI(step);
  } else p4All();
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
if (typeof jh < "u") addExplodeShader((materials.fascia = createFasciaMaterial())); // Opacity slider in the Fascias layer row (5 to 100 %). Below 75 % a click goes through the fascias to what lies behind; a fascia is still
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
  ); // Limb and trunk frames. p2Axis: principal axis of some bones through their centroid; radial depth from it (s = arc around it measured
// from the front, t = along it) or, for septa, circumferential depth (arc length around the axis at the point's own radius).
function p2Axis(L, circ) {
  let c = [0, 0, 0],
    n = 0;
  for (let p of L) for (let i = p.v0; i < p.v1; i++, n++) for (let k = 0; k < 3; k++) c[k] += p.pos[i * 3 + k];
  c = c.map((v) => v / n);
  let M = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let p of L)
    for (let i = p.v0; i < p.v1; i++) {
      let d = [0, 1, 2].map((k) => p.pos[i * 3 + k] - c[k]);
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) M[a * 3 + b] += d[a] * d[b];
    }
  let a = [0, 1, 0];
  for (let it = 0; it < 50; it++) {
    let v = [0, 1, 2].map((r) => M[r * 3] * a[0] + M[r * 3 + 1] * a[1] + M[r * 3 + 2] * a[2]),
      l = Math.hypot(...v);
    a = v.map((x) => x / l);
  }
  let e1 = [-a[2] * a[0], -a[2] * a[1], 1 - a[2] * a[2]],
    l1 = Math.hypot(...e1);
  e1 = e1.map((x) => x / l1);
  let e2 = [a[1] * e1[2] - a[2] * e1[1], a[2] * e1[0] - a[0] * e1[2], a[0] * e1[1] - a[1] * e1[0]],
    loc = (x, y, z) => {
      let d = [x - c[0], y - c[1], z - c[2]],
        t = d[0] * a[0] + d[1] * a[1] + d[2] * a[2],
        u = [d[0] - t * a[0], d[1] - t * a[1], d[2] - t * a[2]];
      return [t, u, Math.hypot(...u), Math.atan2(u[0] * e2[0] + u[1] * e2[1] + u[2] * e2[2], u[0] * e1[0] + u[1] * e1[1] + u[2] * e1[2])];
    },
    key = (circ ? "axc" : "axr") + L.map((p) => p.pos.length + ":" + p.v0).join(","),
    proj,
    dir,
    depth;
  if (circ) {
    proj = (x, y, z, q) => {
      let [t, , r, f] = loc(x, y, z);
      q[0] = r;
      q[1] = t;
      q[2] = f * r;
      return q;
    };
    depth = (x, y, z) => {
      let [, , r, f] = loc(x, y, z);
      return f * r;
    };
    dir = (x, y, z, o) => {
      let [, u, r] = loc(x, y, z),
        w = [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]];
      r = r || 1;
      o[0] = w[0] / r;
      o[1] = w[1] / r;
      o[2] = w[2] / r;
      return o;
    };
  } else {
    proj = (x, y, z, q) => {
      let [t, , r, f] = loc(x, y, z);
      q[0] = f * 0.015;
      q[1] = t;
      q[2] = r;
      return q;
    };
    depth = (x, y, z) => loc(x, y, z)[2];
    dir = (x, y, z, o) => {
      let [, u, r] = loc(x, y, z);
      r = r || 1;
      o[0] = u[0] / r;
      o[1] = u[1] / r;
      o[2] = u[2] / r;
      return o;
    };
  }
  return {
    proj,
    dir,
    depth,
    ray: (L2, open) => p1C(key, L2, proj, dir, open),
  };
}
// Trunk: radial depth from the vertical axis at the abdominal wall's centre (x = 0, z = centre of transversus abdominis on both sides).
function p2Trunk(L) {
  let z0 = 1 / 0,
    z1 = -1 / 0,
    r = 0,
    n = 0;
  for (let p of L)
    for (let i = p.v0; i < p.v1; i++) {
      z0 = Math.min(z0, p.pos[i * 3 + 2]);
      z1 = Math.max(z1, p.pos[i * 3 + 2]);
    }
  let zc = (z0 + z1) / 2;
  for (let p of L)
    for (let i = p.v0; i < p.v1; i++) {
      r += Math.hypot(p.pos[i * 3], p.pos[i * 3 + 2] - zc);
      n++;
    }
  let proj = p1Rad(zc, r / n),
    dir = (x, y, z, o) => {
      let l = Math.hypot(x, z - zc) || 1;
      o[0] = x / l;
      o[1] = 0;
      o[2] = (z - zc) / l;
      return o;
    };
  return {
    proj,
    dir,
    depth: (x, y, z) => Math.hypot(x, z - zc),
    ray: (L2, open) => p1C("trunk" + zc.toFixed(4), L2, proj, dir, open),
  };
}
var P2_PM = P1_PM,
  P2_FR = [p1Front, P1_ZF, P1_Z],
  p2Flat = (R) => [].concat(...Object.values(R)).filter(Boolean),
  P2_BACK = [
    "Iliocostalis lumborum muscle",
    "Iliocostalis thoracis muscle",
    "Longissimus thoracis muscle",
    "Spinalis thoracis muscle",
    "Multifidus lumborum muscle",
    "Multifidus thoracis muscle",
    "Quadratus lumborum muscle",
    "Psoas major",
    P1_LD,
    "Serratus posterior inferior muscle",
    "Transversus abdominis muscle",
    "Internal abdominal oblique muscle",
  ],
  P2_THIGH = [
    "Vastus medialis muscle",
    "Vastus lateralis muscle",
    "Vastus intermedius muscle",
    "Rectus femoris muscle",
    "Sartorius muscle",
    "Gracilis muscle",
    "Adductor longus",
    "Adductor brevis",
    "Adductor magnus",
    "Long head of biceps femoris",
    "Short head of biceps femoris",
    "Semimembranosus muscle",
    "Semitendinosus muscle",
  ],
  P2_LEG = [
    "Tibialis anterior muscle",
    "Extensor digitorum longus",
    "Extensor hallucis longus",
    "Fibularis longus muscle",
    "Fibularis brevis muscle",
    "Soleus muscle",
    "Medial head of gastrocnemius",
    "Lateral head of gastrocnemius",
    "Tibialis posterior muscle",
    "Flexor digitorum longus",
    "Flexor hallucis longus",
    "Popliteus muscle",
  ],
  P2_POP = [
    "Medial head of gastrocnemius",
    "Lateral head of gastrocnemius",
    "Semimembranosus muscle",
    "Semitendinosus muscle",
    "Long head of biceps femoris",
    "Short head of biceps femoris",
    "Plantaris muscle",
    "Popliteus muscle",
  ],
  P2_DEL = [...P1_DE, "Scapular spinal part of deltoid muscle"],
  P2_VEINS = ["Cephalic vein", "Basilic vein", "Median antebrachial vein", "Median cubital vein"];
// Triangles of sheet T to open where the tubes L pass: centroid inside one of them (front-to-back or side rays) or within g of its surface.
function p2Cut(T, L, g) {
  let R = [
      p1Ray(L, p1Front, P1_ZF, P1_C),
      p1Ray(
        L,
        (x, y, z, q) => ((q[0] = y), (q[1] = z), (q[2] = x), q),
        (x, y, z, o) => ((o[0] = 1), (o[1] = 0), (o[2] = 0), o),
        P1_C,
      ),
    ],
    o = [],
    P = T.pos,
    I = T.idx;
  for (let t = T.i0; t < T.i1; t += 3) {
    let c = [0, 1, 2].map((k) => (P[I[t] * 3 + k] + P[I[t + 1] * 3 + k] + P[I[t + 2] * 3 + k]) / 3);
    if (R[0](...c).some(([u, w]) => c[2] > u - g && c[2] < w + g) || R[1](...c).some(([u, w]) => c[0] > u - g && c[0] < w + g)) o.push(t);
  }
  return o;
}
// Sheet out of the volumes L along the axis (x, y or z) nearest each vertex's normal, to the nearest free side: one pass per axis.
var P2_AX = [
  [(x, y, z, q) => ((q[0] = y), (q[1] = z), (q[2] = x), q), (x, y, z, o) => ((o[0] = 1), (o[1] = 0), (o[2] = 0), o), (x, y, z) => x, "ax0"],
  [(x, y, z, q) => ((q[0] = z), (q[1] = x), (q[2] = y), q), (x, y, z, o) => ((o[0] = 0), (o[1] = 1), (o[2] = 0), o), (x, y, z) => y, "ax1"],
  [p1Front, P1_ZF, P1_Z, "front"],
];
// Obstacles cropped to the box of the sheet (+5 cm, so the muscles crossing its rays stay whole): only their triangles there, with the orientation of the whole mesh.
function p2Crop(L, T) {
  let m = [1 / 0, 1 / 0, 1 / 0],
    M = [-1 / 0, -1 / 0, -1 / 0];
  for (let i = T.v0; i < T.v1; i++)
    for (let k = 0; k < 3; k++) {
      m[k] = Math.min(m[k], T.pos[i * 3 + k] - 0.05);
      M[k] = Math.max(M[k], T.pos[i * 3 + k] + 0.05);
    }
  return L.map((p) => {
    let P = p.pos,
      I = p.idx,
      V = 0,
      o = [];
    for (let t = p.i0; t < p.i1; t += 3) {
      let a = I[t] * 3,
        b = I[t + 1] * 3,
        c = I[t + 2] * 3;
      V +=
        P[a] * ((P[b + 1] - P[a + 1]) * (P[c + 2] - P[a + 2]) - (P[b + 2] - P[a + 2]) * (P[c + 1] - P[a + 1])) +
        P[a + 1] * ((P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2])) +
        P[a + 2] * ((P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[c] - P[a]));
      let ok = 0;
      for (let k = 0; k < 3; k++) {
        let lo = Math.min(P[a + k], P[b + k], P[c + k]),
          hi = Math.max(P[a + k], P[b + k], P[c + k]);
        if (hi >= m[k] && lo <= M[k]) ok++;
      }
      if (ok === 3) o.push(I[t], I[t + 1], I[t + 2]);
    }
    return {
      pos: P,
      idx: Uint32Array.from(o),
      v0: p.v0,
      v1: p.v1,
      i0: 0,
      i1: o.length,
      sg: V < 0 ? -1 : 1,
    };
  }).filter((p) => p.i1);
}
function p2Out3(T, L) {
  L = p2Crop(L, T);
  let N = p2Normals(T),
    w = new Uint8Array(T.v1 - T.v0),
    r = {
      tot: 0,
      bad: 0,
      max: 0,
    };
  for (let k = 0; k < w.length; k++) {
    let a = Math.abs(N[k * 3]),
      b = Math.abs(N[k * 3 + 1]),
      c = Math.abs(N[k * 3 + 2]);
    w[k] = a >= b && a >= c ? 0 : b >= c ? 1 : 2;
  }
  P2_AX.forEach(([pr, dr, dp, key], j) => {
    let I = p1Ray(L, pr, dr, P1_C),
      q = [0, 0, 0],
      s = p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d, k) => {
          if (w[k] !== j) return null;
          let a = I(x, y, z);
          return a.length ? p1Gap(d, a, -1 / 0, 1 / 0, P1_M) : null;
        },
        dr,
        dp,
        T.r,
        0.008,
      );
    r.tot += s.tot;
    r.bad += s.bad;
    r.max = Math.max(r.max, s.max);
  });
  return r;
}
// Sheet out of the volumes on its ray, to the nearest free side.
var p2Out = (T, ray, F) =>
  p1Push(
    T.pos,
    T.v0,
    T.v1,
    (x, y, z, d) => {
      let I = ray(x, y, z);
      return I.length ? p1Gap(d, I, -1 / 0, 1 / 0, P1_M) : null;
    },
    F.dir,
    F.depth,
    T.r,
    0.01,
  );
// Tube T off sheet S (circumferential rays around the bones' axis), to the side where part G lies (its compartment), 1.5 radii clear.
function p2OffSheet(T, S, bones, G, an) {
  let A = p2Axis(bones, 1),
    h = A.ray([S], 2),
    c = [0, 0, 0],
    n = 0;
  for (let i = G.v0; i < G.v1; i++, n++) for (let k = 0; k < 3; k++) c[k] += G.pos[i * 3 + k];
  c = c.map((v) => v / n);
  let ag = A.depth(...c) / Math.max(1e-6, A.proj(...c, [0, 0, 0])[0]);
  return p1Push(
    T.pos,
    T.v0,
    T.v1,
    (x, y, z, d) => {
      let H = h(x, y, z);
      if (!H.length) return null;
      let q = A.proj(x, y, z, [0, 0, 0]),
        s = ag * q[0] > d ? 1 : -1;
      return s > 0 ? [H[H.length - 1] + 1.5 * T.r, 1 / 0] : [-1 / 0, H[0] - 1.5 * T.r];
    },
    A.dir,
    A.depth,
    T.r,
    0.015,
    an,
  );
}
// Fixes: same form as phase 1 (r: fixed half-thickness for a sheet; refs ending in * take both sides, for a midline fascia).
var p2Fix = [
  // 1. Clavipectoral fascia: out of pectoralis major and minor, subclavius and the clavicle (front-to-back rays).
  // Its lower part (clavi-pectoro-axillary) reaches the axilla: out of the muscles there too.
  {
    id: "Clavipectoral fascia",
    r: 4e-4,
    refs: [
      ...P2_PM,
      P1_pm,
      "Subclavius muscle",
      "Clavicle",
      P1_LD,
      P1_TM,
      P1_SA,
      P1_CB,
      "Short head of biceps brachii",
      "Medial head of triceps brachii",
      ...P1_IC,
    ],
    run(T, R) {
      return p2Out3(T, p2Flat(R));
    },
  },
  // 2. Pectoral fascia: strictly on the front of pectoralis major. Above the muscle (infraclavicular part) the pectoral nerves are kept
  // under it: they reach the muscle through the clavipectoral fascia, not through this one.
  {
    id: "Pectoral fascia",
    r: 4e-4,
    refs: P2_PM,
    run(T, R) {
      let I = p1C(
        "front",
        P2_PM.map((k) => R[k]),
        p1Front,
        P1_ZF,
      );
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let a = I(x, y, z);
          return a.length ? [p1Top(a) + P1_M, 1 / 0] : null;
        },
        P1_ZF,
        P1_Z,
        T.r,
        0.01,
      );
    },
  },
  ...["Lateral pectoral nerve", "Medial pectoral nerve"].map((id) => ({
    id,
    refs: [...P2_PM, "Pectoral fascia"],
    run(T, R) {
      let I = p1C(
          "front",
          P2_PM.map((k) => R[k]),
          p1Front,
          P1_ZF,
        ),
        h = p1C("front", [R["Pectoral fascia"]], p1Front, P1_ZF, 2);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          if (I(x, y, z).length) return null;
          let H = h(x, y, z);
          return H.length ? [-1 / 0, H[0] - 1.5 * T.r] : null;
        },
        P1_ZF,
        P1_Z,
        T.r,
        0.008,
      );
    },
  })),
  // 4. Thoracolumbar fascia, three layers: out of the back muscles (erector spinae, quadratus lumborum, psoas, latissimus dorsi...).
  ...["Anterior", "Middle", "Posterior"].map((l) => ({
    id: l + " layer of thoracolumbar fascia",
    r: 4e-4,
    refs: P2_BACK,
    run(T, R) {
      return p2Out(T, p1C("front", p2Flat(R), p1Front, P1_ZF), {
        dir: P1_ZF,
        depth: P1_Z,
      });
    },
  })),
  // 5. Transversalis fascia: on the deep face of the first muscle met from the inside (transversus, rectus, quadratus lumborum, psoas,
  // iliacus), 1.6 to 2.4 mm in, which leaves room for the posterior layer of the rectus sheath.
  {
    id: "Transversalis fascia",
    r: 4e-4,
    refs: ["Transversus abdominis muscle*", "Rectus abdominis muscle*", "Quadratus lumborum muscle*", "Psoas major*", "Iliacus muscle*"],
    run(T, R) {
      let L = p2Flat(R),
        W = p2Trunk(R["Transversus abdominis muscle*"]),
        I = W.ray(L);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let a = I(x, y, z);
          return a.length ? [a[0][0] - 0.0024, a[0][0] - 0.0016] : null;
        },
        W.dir,
        W.depth,
        T.r,
        0.012,
      );
    },
  },
  // 6. Intermuscular septa of the thigh: out of the muscles around the femur (circumferential rays); the medial one also off the femoral vessels.
  // 7. Superficial fibular nerve off the anterior septum of the leg, to the side of fibularis longus (lateral compartment), before the
  // septa move so they then clear it.
  ...[["Superficial fibular nerve", "Anterior intermuscular septum of leg", ["Tibia", "Fibula"], "Fibularis longus muscle", []]].map(
    ([id, sp, bo, g, an]) => ({
      id,
      refs: [sp, ...bo, g],
      anchors: an,
      run(T, R, A) {
        return p2OffSheet(
          T,
          R[sp],
          bo.map((k) => R[k]),
          R[g],
          an.map((k) => A[k]).filter(Boolean),
        );
      },
    }),
  ),
  // The femoral vessels run across the medial septum's surface in the model: the septum is opened where they pass (cut: its triangles
  // inside the vessels' lumen, about an eighth of it).
  ...[
    ["Medial femoral intermuscular septum", ["Femoral artery", "Femoral vein"]],
    ["Lateral femoral intermuscular septum", []],
  ].map(([id, ex]) => ({
    id,
    r: 4e-4,
    refs: [...P2_THIGH, "Gluteus maximus muscle", ...ex],
    run(T, R) {
      return p2Out3(
        T,
        [...P2_THIGH, "Gluteus maximus muscle"].map((k) => R[k]),
      );
    },
    cut: ex.length
      ? (T, R) =>
          p2Cut(
            T,
            ex.map((k) => R[k]),
            0,
          )
      : null,
  })),
  // 7. Septa of the leg: anterior and posterior around the tibia and fibula (circumferential), transverse radial; the anterior one also
  // off the superficial fibular nerve.
  ...[
    ["Anterior intermuscular septum of leg", 1, ["Superficial fibular nerve"]],
    ["Posterior intermuscular septum of leg", 1, []],
    ["Transverse intermuscular septum of leg", 0, []],
  ].map(([id, circ, ex]) => ({
    id,
    r: 4e-4,
    refs: [...P2_LEG, "Plantaris muscle", ...ex],
    run(T, R) {
      return p2Out3(
        T,
        [...P2_LEG, "Plantaris muscle", ...ex].map((k) => R[k]),
      );
    },
  })),
  // 7. Superficial fibular nerve: deep to the crural fascia, then through it in the lower third of the leg (course: it becomes
  // subcutaneous in the lower part of the leg).
  {
    id: "Superficial fibular nerve",
    refs: ["Tibia", "Fibula", "Crural fascia"],
    run(T, R) {
      let A = p2Axis([R.Tibia, R.Fibula]),
        h = A.ray([R["Crural fascia"]], 2),
        y0 = 1 / 0,
        y1 = -1 / 0;
      for (let i = R.Tibia.v0; i < R.Tibia.v1; i++) {
        y0 = Math.min(y0, R.Tibia.pos[i * 3 + 1]);
        y1 = Math.max(y1, R.Tibia.pos[i * 3 + 1]);
      }
      let yl = y0 + (y1 - y0) / 3;
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let H = h(x, y, z);
          if (!H.length) return null;
          return y > yl ? [-1 / 0, H[0] - 1.5 * T.r] : [H[H.length - 1] + 1.5 * T.r, 1 / 0];
        },
        A.dir,
        A.depth,
        T.r,
        0.012,
      );
    },
  },
  // 8. Popliteal fascia: on the muscles bordering the popliteal fossa (back-to-front rays), left spanning the fossa where they are farther than 8 mm.
  {
    id: "Popliteal fascia",
    r: 4e-4,
    refs: P2_POP,
    run(T, R) {
      let pr = (x, y, z, q) => ((q[0] = x), (q[1] = y), (q[2] = -z), q),
        dr = (x, y, z, o) => ((o[0] = 0), (o[1] = 0), (o[2] = -1), o),
        I = p1C(
          "back",
          P2_POP.map((k) => R[k]),
          pr,
          dr,
        );
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let a = I(x, y, z);
          if (!a.length) return null;
          let t = p1Top(a);
          return d - t > 0.008 ? null : [t + P1_M, t + 0.0015];
        },
        dr,
        (x, y, z) => -z,
        T.r,
        0.01,
      );
    },
  },
  // 9. Deltoid fascia on the outer face of the deltoid (radial from the humerus); superficial temporal fascia on the outer face of temporalis.
  {
    id: "Deltoid fascia",
    r: 4e-4,
    refs: P2_DEL,
    run(T, R) {
      return p2Out3(
        T,
        P2_DEL.map((k) => R[k]),
      );
    },
  },
  {
    id: "Superficial layer of temporal fascia",
    r: 4e-4,
    refs: ["Temporalis muscle", "Temporoparietalis muscle"],
    run(T, R) {
      let pr = (x, y, z, q) => ((q[0] = y), (q[1] = z), (q[2] = Math.abs(x)), q),
        dr = (x, y, z, o) => ((o[0] = Math.sign(x) || 1), (o[1] = 0), (o[2] = 0), o);
      return p2Out3(T, [R["Temporalis muscle"], R["Temporoparietalis muscle"]]);
    },
  },
  // 8. Small saphenous vein: superficial to the crural fascia in the calf, through the popliteal fascia halfway up it, deep to it above,
  // to the popliteal vein (back-to-front rays; kept attached to the popliteal vein).
  {
    id: "Small saphenous vein",
    refs: ["Popliteal fascia", "Crural fascia"],
    anchors: ["Popliteal vein"],
    run(T, R, A) {
      let pr = (x, y, z, q) => ((q[0] = x), (q[1] = y), (q[2] = -z), q),
        dr = (x, y, z, o) => ((o[0] = 0), (o[1] = 0), (o[2] = -1), o),
        pf = R["Popliteal fascia"],
        h = p1C("back", [pf, R["Crural fascia"]], pr, dr, 2),
        y0 = 1 / 0,
        y1 = -1 / 0;
      for (let i = pf.v0; i < pf.v1; i++) {
        y0 = Math.min(y0, pf.pos[i * 3 + 1]);
        y1 = Math.max(y1, pf.pos[i * 3 + 1]);
      }
      let yp = (y0 + y1) / 2;
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let H = h(x, y, z);
          if (!H.length) return null;
          return y < yp ? [H[H.length - 1] + 1.5 * T.r, 1 / 0] : [-1 / 0, H[0] - 1.5 * T.r];
        },
        dr,
        (x, y, z) => -z,
        T.r,
        0.012,
        [A["Popliteal vein"]].filter(Boolean),
      );
    },
  },
  // 3. Superficial veins of the forearm: over the antebrachial fascia, centre 1.5 radii out (radial from the radius and ulna).
  ...P2_VEINS.map((id) => ({
    id,
    refs: ["Radius", "Ulna", "Antebrachial fascia"],
    run(T, R) {
      let A = p2Axis([R.Radius, R.Ulna]),
        h = A.ray([R["Antebrachial fascia"]], 2);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let H = h(x, y, z);
          return H.length ? [H[H.length - 1] + 1.5 * T.r, 1 / 0] : null;
        },
        A.dir,
        A.depth,
        T.r,
        0.012,
      );
    },
  })),
];
// Procedural fascias (course: data/ syntheses). Each generator takes the loaded parts it is built on and returns {pos, idx} in world space
// (hiatus: also cut, the fascia lata triangles to open). Built from the real surfaces; no fixed coordinates.
// Vertex normals of a part (area-weighted, outward from its signed volume).
function p2Normals(p) {
  let P = p.pos,
    I = p.idx,
    N = new Float32Array((p.v1 - p.v0) * 3),
    V = 0;
  for (let t = p.i0; t < p.i1; t += 3) {
    let a = I[t] * 3,
      b = I[t + 1] * 3,
      c = I[t + 2] * 3;
    V +=
      P[a] * ((P[b + 1] - P[a + 1]) * (P[c + 2] - P[a + 2]) - (P[b + 2] - P[a + 2]) * (P[c + 1] - P[a + 1])) +
      P[a + 1] * ((P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2])) +
      P[a + 2] * ((P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[c] - P[a]));
  }
  let sg = V < 0 ? -1 : 1;
  for (let t = p.i0; t < p.i1; t += 3) {
    let a = I[t],
      b = I[t + 1],
      c = I[t + 2],
      ux = P[b * 3] - P[a * 3],
      uy = P[b * 3 + 1] - P[a * 3 + 1],
      uz = P[b * 3 + 2] - P[a * 3 + 2],
      vx = P[c * 3] - P[a * 3],
      vy = P[c * 3 + 1] - P[a * 3 + 1],
      vz = P[c * 3 + 2] - P[a * 3 + 2],
      n = [(uy * vz - uz * vy) * sg, (uz * vx - ux * vz) * sg, (ux * vy - uy * vx) * sg];
    for (let v of [a, b, c]) for (let k = 0; k < 3; k++) N[(v - p.v0) * 3 + k] += n[k];
  }
  for (let i = 0; i < N.length; i += 3) {
    let l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1;
    N[i] /= l;
    N[i + 1] /= l;
    N[i + 2] /= l;
  }
  return N;
}
// Grid of (nu x nv) points f(u, v) -> [x, y, z] as a triangle mesh; skip(i, j) leaves a cell out (a hole).
function p2Grid(nu, nv, f, skip) {
  let pos = new Float32Array(nu * nv * 3),
    idx = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) pos.set(f(i / (nu - 1), j / (nv - 1)), (j * nu + i) * 3);
  for (let j = 0; j < nv - 1; j++)
    for (let i = 0; i < nu - 1; i++) {
      if (skip && skip(i, j, pos)) continue;
      let a = j * nu + i;
      idx.push(a, a + 1, a + nu, a + 1, a + nu + 1, a + nu);
    }
  return {
    pos,
    idx: new Uint32Array(idx),
  };
}
// Rectus sheath: the rectus abdominis surface offset outward, front layer whole (1.2 mm off), back layer (0.8 mm off) only above the
// arcuate line, at a quarter of the muscle's height from its lower end: below it only the transversalis fascia lies behind the muscle.
// The model's internal oblique already wraps the rectus (its aponeurosis forms the sheath), so the sheet is then kept out of the broad
// muscles, which leaves no coplanar faces for z-fighting.
function p2RectusSheath(R) {
  let p = R["Rectus abdominis muscle"],
    N = p2Normals(p),
    P = p.pos,
    I = p.idx,
    y0 = 1 / 0,
    y1 = -1 / 0;
  for (let i = p.v0; i < p.v1; i++) {
    y0 = Math.min(y0, P[i * 3 + 1]);
    y1 = Math.max(y1, P[i * 3 + 1]);
  }
  let ya = y0 + (y1 - y0) / 4,
    pos = [],
    idx = [];
  for (let [front, off] of [
    [1, 0.0012],
    [0, 8e-4],
  ]) {
    let map = new Map();
    for (let t = p.i0; t < p.i1; t += 3) {
      let v = [I[t], I[t + 1], I[t + 2]],
        nz = v.reduce((s, k) => s + N[(k - p.v0) * 3 + 2], 0) / 3,
        cy = v.reduce((s, k) => s + P[k * 3 + 1], 0) / 3;
      if (front ? nz < -0.25 : nz >= -0.25 || cy < ya) continue;
      for (let k of v) {
        if (!map.has(k)) {
          map.set(k, pos.length / 3);
          pos.push(...[0, 1, 2].map((c) => P[k * 3 + c] + N[(k - p.v0) * 3 + c] * off));
        }
      }
      idx.push(...v.map((k) => map.get(k)));
    }
  }
  let g = {
    pos: new Float32Array(pos),
    idx: new Uint32Array(idx),
    arc: ya,
  };
  return p2Clear(
    g,
    ["Internal abdominal oblique muscle", "Transversus abdominis muscle", "External abdominal oblique muscle"].map((k) => R[k]),
  );
}
// Axillary fascia: the floor of the axilla, a concave sheet (domed up into the axilla) between the lower border of pectoralis major in
// front, latissimus dorsi and teres major behind, the serratus anterior medially and the arm muscles laterally, at the height of the
// anterior axillary fold; then kept out of the muscles (vertical rays).
function p2Axillary(R) {
  let pm = P1_PM.map((k) => R[k]),
    ld = [R[P1_LD], R[P1_TM]],
    sa = [R[P1_SA]],
    arm = [R[P1_CB], R["Short head of biceps brachii"], R["Long head of triceps brachii"]],
    each = (L, f) => {
      for (let p of L)
        for (let i = p.v0; i < p.v1; i++) f(Math.abs(p.pos[i * 3]), p.pos[i * 3 + 1], p.pos[i * 3 + 2], Math.sign(p.pos[i * 3]));
    };
  let sx = 1;
  each(sa, (x, y, z, s) => {
    sx = s;
  });
  let yF = 1 / 0;
  each(pm, (x, y) => {
    if (x > 0.12 && x < 0.17) yF = Math.min(yF, y);
  });
  // lateral wall (serratus) and arm, within 3 cm under the fold
  let xm = 0,
    xa = 1 / 0,
    zA = 1 / 0,
    zP = -1 / 0;
  each(sa, (x, y, z) => {
    if (y < yF + 0.01 && y > yF - 0.03) xm = Math.max(xm, x);
  });
  each(arm, (x, y, z) => {
    if (y < yF + 0.01 && y > yF - 0.04 && x > xm) xa = Math.min(xa, x);
  });
  // front and back edges: the nearest pectoralis major and latissimus dorsi / teres major points over that span, the window widened
  // (1 cm steps) until both are found.
  for (let e = 0; e < 6 && !(zA < 1 / 0 && zP > -1 / 0); e++) {
    let g = 0.01 * e;
    if (!(zA < 1 / 0))
      each(pm, (x, y, z) => {
        if (x > xm - g && x < xa + g && y < yF + 0.03 + g) zA = Math.min(zA, z);
      });
    if (!(zP > -1 / 0))
      each(ld, (x, y, z) => {
        if (x > xm - 0.01 - g && x < xa + g && y < yF + 0.03 + g) zP = Math.max(zP, z);
      });
  }
  if (![xm, xa, zA, zP, yF].every(Number.isFinite) || !(xa > xm && zA > zP)) return null;
  // at the level of the anterior axillary fold (the posterior muscles go much lower down the trunk, so their low point is not the fold),
  // domed 30 % of the span up into the axilla; then kept out of the muscles
  let w = Math.min(xa - xm, zA - zP),
    g = p2Grid(14, 10, (u, v) => [
      sx * (xm + (xa - xm) * u),
      yF + 0.3 * w * Math.sin(Math.PI * u) * Math.sin(Math.PI * v),
      zP + (zA - zP) * v,
    ]);
  return p2Clear(g, [...pm, ...ld, ...sa, ...arm]);
}
// Keep a generated sheet out of the volumes L (3-axis exit, as for the loaded fascias).
function p2Clear(g, L) {
  let T = {
    pos: g.pos,
    idx: g.idx,
    v0: 0,
    v1: g.pos.length / 3,
    i0: 0,
    i1: g.idx.length,
    r: 4e-4,
  };
  p2Out3(T, L.filter(Boolean));
  return g;
}
// Saphenous opening and cribriform fascia: where the great saphenous vein turns deep to join the femoral vein, an oval opening
// (3.5 x 2 cm, long axis vertical) is cut in the fascia lata and filled by a thin membrane 0.5 mm deeper, holed where the great
// saphenous vein and the anterior cutaneous branches of the femoral nerve pass.
function p2Hiatus(R) {
  let G = R["Great saphenous vein"],
    V = R["Femoral vein"],
    FL = R["Fascia lata"],
    J = null,
    bd = 1 / 0;
  for (let i = G.v0; i < G.v1; i++)
    for (let j = V.v0; j < V.v1; j += 2) {
      let d = (G.pos[i * 3] - V.pos[j * 3]) ** 2 + (G.pos[i * 3 + 1] - V.pos[j * 3 + 1]) ** 2 + (G.pos[i * 3 + 2] - V.pos[j * 3 + 2]) ** 2;
      if (d < bd) {
        bd = d;
        J = [G.pos[i * 3], G.pos[i * 3 + 1], G.pos[i * 3 + 2]];
      }
    }
  // centre: the fascia lata vertex nearest the junction; frame: x and y in the sheet (it faces forward there)
  let C = null;
  bd = 1 / 0;
  for (let i = FL.v0; i < FL.v1; i++) {
    let d = (FL.pos[i * 3] - J[0]) ** 2 + (FL.pos[i * 3 + 1] - J[1]) ** 2 + (FL.pos[i * 3 + 2] - J[2]) ** 2;
    if (d < bd) {
      bd = d;
      C = [FL.pos[i * 3], FL.pos[i * 3 + 1], FL.pos[i * 3 + 2]];
    }
  }
  if (bd > 0.03 ** 2) return null;
  // only the front of the sheet near the opening (the fascia lata wraps the whole thigh: its back face has the same x, y)
  let ea = 0.0175,
    eb = 0.01,
    inE = (x, y, s, z) => Math.abs(z - C[2]) < 0.015 && ((y - C[1]) / (ea * s)) ** 2 + ((x - C[0]) / (eb * s)) ** 2 < 1,
    cut = [];
  for (let t = FL.i0; t < FL.i1; t += 3) {
    let cx = 0,
      cy = 0,
      cz = 0;
    for (let k = 0; k < 3; k++) {
      cx += FL.pos[FL.idx[t + k] * 3] / 3;
      cy += FL.pos[FL.idx[t + k] * 3 + 1] / 3;
      cz += FL.pos[FL.idx[t + k] * 3 + 2] / 3;
    }
    if (inE(cx, cy, 1, cz)) cut.push(t);
  }
  // membrane: z from the nearest fascia lata vertex outside the opening, 0.5 mm deeper; holes around the passing vessels and nerves
  let rim = [];
  for (let i = FL.v0; i < FL.v1; i++) {
    let x = FL.pos[i * 3],
      y = FL.pos[i * 3 + 1],
      z = FL.pos[i * 3 + 2];
    if (!inE(x, y, 1, z) && inE(x, y, 1.6, z)) rim.push([x, y, z]);
  }
  if (rim.length < 6) return null;
  let zAt = (x, y) => {
    let s = 0,
      w = 0;
    for (let r of rim) {
      let d = 1 / ((r[0] - x) ** 2 + (r[1] - y) ** 2 + 1e-8);
      s += d * r[2];
      w += d;
    }
    return s / w - 5e-4;
  };
  let pass = [G, R["Anterior cutaneous branches of femoral nerve"]].filter(Boolean),
    hole = (x, y, z) =>
      pass.some((p) => {
        for (let i = p.v0; i < p.v1; i += 2)
          if ((p.pos[i * 3] - x) ** 2 + (p.pos[i * 3 + 1] - y) ** 2 + (p.pos[i * 3 + 2] - z) ** 2 < 0.003 ** 2) return true;
      }),
    n = 16;
  let g = p2Grid(
    n,
    n,
    (u, v) => {
      let a = u * 2 - 1,
        b = v * 2 - 1,
        r = Math.max(Math.abs(a), Math.abs(b)),
        s = r ? Math.hypot(a, b) / r : 1,
        x = C[0] + (a / s) * eb * 1.02,
        y = C[1] + (b / s) * ea * 1.02;
      return [x, y, zAt(x, y)];
    },
    (i, j, P) => {
      let k = (j * n + i) * 3;
      return hole(P[k], P[k + 1], P[k + 2]);
    },
  );
  return {
    ...g,
    cut,
    centre: C,
  };
}
// Vastoadductor membrane: roof of the adductor canal, between vastus medialis and the adductors (longus, magnus), in front of the femoral
// vessels and deep to sartorius. Each slice through the canal (where sartorius lies over the femoral artery) gives a curve from the
// vastus point nearest the artery to the adductor point nearest it, as an arc around the artery on the sartorius side, never nearer
// than its radius + 4 mm.
function p2Vasto(R) {
  let VM = R["Vastus medialis muscle"],
    AD = [R["Adductor longus"], R["Adductor magnus"]],
    SAR = R["Sartorius muscle"],
    FA = R["Femoral artery"],
    slice = (L, y) => {
      let o = [];
      for (let p of L)
        for (let i = p.v0; i < p.v1; i++) {
          if (Math.abs(p.pos[i * 3 + 1] - y) < 0.004) o.push([p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]]);
        }
      return o;
    },
    cen = (a) => [0, 1, 2].map((k) => a.reduce((s, p) => s + p[k], 0) / a.length);
  let rows = [];
  for (let y = 0.5; y < 0.95; y += 0.01) {
    let fa = slice([FA], y),
      sr = slice([SAR], y),
      vm = slice([VM], y),
      ad = slice(AD, y);
    if (fa.length < 3 || sr.length < 3 || vm.length < 3 || ad.length < 3) continue;
    let F = cen(fa),
      S = cen(sr);
    if (Math.hypot(F[0] - S[0], F[2] - S[2]) > 0.025) continue;
    let near = (a) => a.reduce((b, p) => (Math.hypot(p[0] - F[0], p[2] - F[2]) < Math.hypot(b[0] - F[0], b[2] - F[2]) ? p : b)),
      A = near(vm),
      B = near(ad),
      d = [S[0] - F[0], S[2] - F[2]],
      l = Math.hypot(...d) || 1,
      rf = Math.sqrt(fa.reduce((s, p) => s + (p[0] - F[0]) ** 2 + (p[2] - F[2]) ** 2, 0) / fa.length),
      an = (p) => Math.atan2(p[2] - F[2], p[0] - F[0]),
      tA = an(A),
      tB = an(B),
      tS = Math.atan2(d[1], d[0]),
      w = (t) => (((t - tA) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI),
      dB = w(tB);
    // sweep from A to B the way that passes the sartorius side
    let sw = w(tS) < dB ? dB : dB - 2 * Math.PI;
    rows.push([F, tA, sw, Math.hypot(A[0] - F[0], A[2] - F[2]), Math.hypot(B[0] - F[0], B[2] - F[2]), rf + 0.004, y]);
  }
  if (rows.length < 4) return null;
  let nv = rows.length,
    g = {
      ...p2Grid(17, nv, (u, v) => {
        let [F, t0, sw, rA, rB, rm, y] = rows[Math.round(v * (nv - 1))],
          t = t0 + sw * u,
          r = Math.max(rA + (rB - rA) * u, u > 0.1 && u < 0.9 ? rm : 0);
        return [F[0] + r * Math.cos(t), y, F[2] + r * Math.sin(t)];
      }),
      span: [rows[0][6], rows[nv - 1][6]],
    };
  p2Clear(g, [VM, ...AD, SAR, FA, R["Femoral vein"]]);
  // refused (null: the membrane stays documented, not drawn) if it still cuts through the femoral artery: no artefact patch
  return p2Cut(
    {
      pos: g.pos,
      idx: g.idx,
      i0: 0,
      i1: g.idx.length,
    },
    [FA],
    0,
  ).length >
    (0.01 * g.idx.length) / 3
    ? null
    : g;
}
var p2Gen = [
  {
    id: "Axillary fascia",
    refs: [...P1_PM, P1_LD, P1_TM, P1_SA, P1_CB, "Short head of biceps brachii", "Long head of triceps brachii"],
    gen: p2Axillary,
  },
  {
    id: "Rectus sheath",
    refs: [
      "Rectus abdominis muscle",
      "Internal abdominal oblique muscle",
      "Transversus abdominis muscle",
      "External abdominal oblique muscle",
    ],
    gen: p2RectusSheath,
  },
  {
    id: "Cribriform fascia",
    refs: ["Fascia lata", "Great saphenous vein", "Femoral vein"],
    opt: ["Anterior cutaneous branches of femoral nerve"],
    gen: p2Hiatus,
  },
  {
    id: "Vastoadductor membrane",
    refs: ["Vastus medialis muscle", "Adductor longus", "Adductor magnus", "Sartorius muscle", "Femoral artery"],
    opt: ["Femoral vein"],
    gen: p2Vasto,
  },
];
// Phase 2 pass, per side, from the phase-1 pass once the fascia layer is loaded. The muscles and veins they lean on are loaded with it
// (hidden), so the corrections and the generated fascias appear even if those layers stay off. Fixes and generators share the phase-1
// queue and ray cache. A generated fascia is merged like a loaded one (IS): selection, highlight, hiding and search work the same.
function applyPhase2FasciaFixes(sd, S, P) {
  let fa = layers.find((s) => s.key === "fascia");
  if (!fa || fa.state !== "on") return;
  for (let k of ["muscular", "veins"]) {
    let s = layers.find((x) => x.key === k);
    if (s && s.state === "off" && !s.promise) loadLayer(s).catch(() => {});
  }
  let P2 = (k) => (k.endsWith("*") ? ["l", "r"].map((s) => p1Part(structById.get(k.slice(0, -1) + "." + s))).filter(Boolean) : P(k)),
    miss = (k) => {
      let v = P2(k);
      return !v || (Array.isArray(v) && v.length < 2);
    };
  p2Fix.forEach((F, fi) => {
    let st = S(F.id),
      key = "p2c" + fi;
    if (!st || !st.chunk || st[key] === st.chunk || F.refs.some(miss)) return;
    st[key] = st.chunk;
    p1Q.push(() => {
      if (st[key] !== st.chunk) return;
      let t = performance.now(),
        r = p1Run(F, S, P2);
      if (F.cut) {
        let R = {};
        F.refs.forEach((k) => (R[k] = P2(k)));
        p2Open(st, F.cut(P(F.id), R));
      }
      p1Log.push({
        ...r,
        id: st.id,
        ms: Math.round(performance.now() - t),
      });
    });
  });
  buildProceduralFascias(sd, S, P);
}
// Open triangles (absolute offsets in the chunk's index) of a loaded structure: made degenerate, so they draw and pick nothing.
function p2Open(st, cut) {
  let c = st.chunk,
    I = c.all;
  for (let t of cut) I[t + 1] = I[t + 2] = I[t];
  c.allAttr.needsUpdate = true;
  c.sig = -1;
  c.dirty = true;
  st.meshes[0].geometry.index.needsUpdate = true;
  p1Done(st);
}
function buildProceduralFascias(sd, S, P) {
  for (let G of p2Gen) {
    let st = S(G.id);
    if (!st || st.chunk || st.p2g || G.refs.some((k) => !P(k))) continue;
    st.p2g = 1;
    p1Q.push(() => {
      let R = {},
        t = performance.now();
      for (let k of [...G.refs, ...(G.opt || [])]) R[k] = P(k);
      let m = G.gen(R);
      if (!m) {
        p1Log.push({
          id: st.id,
          gen: 0,
        });
        return;
      }
      if (m.cut) p2Open(S("Fascia lata"), m.cut);
      let g = new BufferGeometry();
      g.setAttribute("position", new BufferAttribute(m.pos, 3));
      g.setIndex(new BufferAttribute(m.idx, 1));
      g.computeVertexNormals();
      g.computeBoundingBox();
      let me = new Mesh(g, {
        color: new Color(14866118),
        name: "p2",
      });
      me.updateMatrixWorld();
      st.box = g.boundingBox.clone();
      buildChunk([
        {
          st,
          parts: [me],
        },
      ]);
      chunksDirty = true;
      p1Log.push({
        id: st.id,
        gen: m.idx.length / 3,
        ms: Math.round(performance.now() - t),
      });
    });
  }
}

// ---- Fibre textures and tendon weights (apw attribute).
// Fibre textures, drawn once on off-screen canvases: albedo and a normal map (height in the blue channel, z rebuilt in the shader) for flesh
// (1024) and fibrous tissue (512). All filaments run along v and wrap in both directions, so they tile without seams.
function fibTex() {
  let sd = 12345,
    R = () => {
      sd = (sd + 1831565813) | 0;
      let t = Math.imul(sd ^ (sd >>> 15), 1 | sd);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    cv = (n) => {
      let c = document.createElement("canvas");
      c.width = c.height = n;
      return c.getContext("2d", {
        willReadFrequently: true,
      });
    },
    ln = (g, n, x, w, a, al, st) => {
      let k = 1 + ((R() * 3) | 0),
        ph = R() * 6.3;
      g.globalAlpha = al;
      g.strokeStyle = st;
      g.lineWidth = w;
      for (let o of [-n, 0, n]) {
        g.beginPath();
        for (let y = 0; y <= n; y += n / 16) {
          let X = x + o + a * Math.sin((k * 6.2832 * y) / n + ph);
          if (y) g.lineTo(X, y);
          else g.moveTo(X, y);
        }
        g.stroke();
      }
    },
    rg = (a, b) => a + R() * (b - a),
    gray = (v) => `rgb(${v},${v},${v})`,
    mk = (n, base, fil, groove, peri, nf, np, pa) => {
      let A = cv(n),
        H = cv(n),
        W = n / 1024;
      A.fillStyle = base;
      A.fillRect(0, 0, n, n);
      H.fillStyle = gray(128);
      H.fillRect(0, 0, n, n);
      for (let i = 0; i < nf; i++) {
        let x = ((i + R() * 0.8) * n) / nf,
          w = rg(1, 4) * W,
          f = fil[(R() * fil.length) | 0],
          a = rg(0.3, 1.2) * W;
        ln(A, n, x, w, a, rg(0.55, 0.9), f);
        ln(H, n, x, w, a, 0.9, gray((150 + R() * 80) | 0));
        if (R() < 0.7) {
          ln(A, n, x + w * 0.6, Math.max(0.8, W), a, rg(0.5, 0.85), groove);
          ln(H, n, x + w * 0.6, Math.max(0.8, W), a, 0.9, gray(40));
        }
      }
      for (let i = 0; i < np; i++) {
        let x = ((i + rg(0.1, 0.9)) * n) / np + rg(-8, 8),
          w = rg(1, 2) * W,
          a = rg(0.3, 1) * W;
        ln(A, n, x, w, a, rg(pa[0], pa[1]), peri[(R() * peri.length) | 0]);
        ln(H, n, x, w, a, 0.6, gray(70));
      }
      {
        let N = cv(128),
          z = N.getImageData(0, 0, 128, 128),
          p = z.data;
        for (let i = 0; i < p.length; i += 4) {
          p[i] = p[i + 1] = p[i + 2] = R() * 255;
          p[i + 3] = 255;
        }
        N.putImageData(z, 0, 0);
        A.globalAlpha = 0.05;
        A.globalCompositeOperation = "overlay";
        A.fillStyle = A.createPattern(N.canvas, "repeat");
        A.fillRect(0, 0, n, n);
        A.globalCompositeOperation = "source-over";
        A.globalAlpha = 1;
      }
      let hd = H.getImageData(0, 0, n, n).data,
        h = new Uint8Array(n * n);
      for (let i = 0; i < n * n; i++) h[i] = hd[i * 4];
      let o = H.createImageData(n, n),
        q = o.data;
      for (let y = 0; y < n; y++) {
        let u = ((y + n - 1) % n) * n,
          m = y * n,
          w = ((y + 1) % n) * n;
        for (let x = 0; x < n; x++) {
          let l = (x + n - 1) % n,
            r = (x + 1) % n,
            dx = h[u + r] + 2 * h[m + r] + h[w + r] - h[u + l] - 2 * h[m + l] - h[w + l],
            dy = h[w + l] + 2 * h[w + x] + h[w + r] - h[u + l] - 2 * h[u + x] - h[u + r],
            nx = -dx / 340,
            ny = dy / 340,
            s = 0.5 / Math.sqrt(nx * nx + ny * ny + 1),
            i = (m + x) * 4;
          q[i] = (nx * s + 0.5) * 255;
          q[i + 1] = (ny * s + 0.5) * 255;
          q[i + 2] = h[m + x];
          q[i + 3] = 255;
        }
      }
      H.putImageData(o, 0, 0);
      return [A.canvas, H.canvas];
    },
    tx = (c, srgb) => {
      let t = new Texture(c);
      t.wrapS = t.wrapT = 1e3;
      t.anisotropy = renderer.capabilities.getMaxAnisotropy();
      if (srgb) t.colorSpace = "srgb";
      t.needsUpdate = true;
      return t;
    },
    m = mk(1024, "#b4483f", ["#a33b33", "#c0574d", "#b4483f"], "#7b2620", ["#dfa59b", "#ebd0c8", "#e6bcb2"], 340, 26, [0.25, 0.45]),
    e = mk(512, "#e3ddd4", ["#cbc3b7", "#efeae2", "#e3ddd4"], "#cbc3b7", ["#efeae2", "#d6cec3"], 230, 10, [0.4, 0.65]),
    // Fascicles: the bundles of fibres that give a muscle its corded surface. The fibre textures above are flat streaks; without bundles a
    // broad muscle (pectoralis major, gluteus maximus) reads as a painted shell. 18 bundles across the tile (8 cm: 0.6 to 8 mm wide, 4.4 mm
    // on average), rounded tops and narrow V grooves. Along the tile (16 cm) the borders wander and each groove fades out and back, so
    // bundles merge and split. R = slope across the fibres (normal x), G = tone of the bundle, B = height.
    fas = (n) => {
      let g = cv(n),
        o = g.createImageData(n, n),
        q = o.data,
        N = 18,
        h = new Float32Array(n),
        tn = [],
        jt = [],
        ph = [],
        b = new Float32Array(N + 1),
        d = new Float32Array(N + 1);
      for (let i = 0; i < N; i++) {
        tn.push(R());
        jt.push(rg(-0.22, 0.22));
        ph.push([R() * 6.3, R() * 6.3, R() * 6.3, 1 + ((R() * 3) | 0), 1 + ((R() * 3) | 0)]);
      }
      for (let y = 0; y < n; y++) {
        let a = (6.2832 * y) / n;
        for (let i = 0; i < N; i++) {
          let p = ph[i];
          b[i] = ((i + jt[i] + 0.15 * Math.sin(p[3] * a + p[0]) + 0.06 * Math.sin(4 * a + p[1])) * n) / N;
          d[i] = Math.min(1, Math.max(0, 0.7 + 0.65 * Math.sin(p[4] * a + p[2])));
        }
        b[N] = b[0] + n;
        d[N] = d[0];
        for (let x = 0; x < n; x++) {
          let X = x < b[0] ? x + n : x,
            i = 0;
          while (i < N - 1 && b[i + 1] <= X) i++;
          let l = 0.22 * (b[i + 1] - b[i]) + 0.5,
            eL = Math.exp(-(X - b[i]) / l),
            eR = Math.exp(-(b[i + 1] - X) / l),
            t = tn[i];
          h[x] = 1 - Math.max(d[i] * eL, d[i + 1] * eR);
          t += (tn[(i + N - 1) % N] - t) * 0.5 * eL * (1 - d[i]) + (tn[(i + 1) % N] - t) * 0.5 * eR * (1 - d[i + 1]);
          q[(y * n + x) * 4 + 1] = t * 255;
        }
        for (let x = 0; x < n; x++) {
          let k = (y * n + x) * 4,
            sl = (h[(x + 1) % n] - h[(x + n - 1) % n]) * 0.5;
          q[k] = Math.max(0, Math.min(255, (0.5 - sl * 2.5) * 255));
          q[k + 2] = h[x] * 255;
          q[k + 3] = 255;
        }
      }
      g.putImageData(o, 0, 0);
      return g.canvas;
    };
  return {
    a: tx(m[0], true),
    n: tx(m[1]),
    ta: tx(e[0], true),
    tn: tx(e[1]),
    f: tx(fas(512)),
  };
}
// Tendon weights (vApW in the shader). A tendon is a set of vertices flagged fibrous (c.fb: whole tendon meshes, or the tendon parts of a
// muscle mesh), and its meeting with the flesh is a triangle-sized jagged intersection. Both sides get a weight that meets in the middle:
// a flesh vertex within 14 mm of a tendon vertex rises to 0.7 at contact, a tendon vertex falls to 0.68 at contact with flesh (1 away from
// it). The weights are then Laplacian-smoothed over the triangle graph (4 passes), so even the coarse lite/ meshes never jump from 0 to 1
// on one triangle; the shader turns the weight into the glaze and the ivory. Runs per decoded file, over every muscular chunk loaded so far
// (a muscle and its tendon are often in different files), one structure per idle callback.
// ponytail: nearest tendon vertex, not nearest surface point; on coarse lite tendons the contact distance is off by a vertex spacing.
var twK = (x, y, z) => (Math.floor(x / 0.014) + 512) * 1048576 + (Math.floor(y / 0.014) + 512) * 1024 + Math.floor(z / 0.014) + 512,
  twG = new Map(),
  twN = new Set(),
  twP = [],
  twC = [],
  twI = [],
  twV = 0,
  twQ = [],
  twBusy = false,
  twSm = (t) => t * t * (3 - 2 * t);
// key(j), when given, welds the vertices that share a place: the tendon part of a muscle mesh has its own copy of the border vertices, and
// smoothing each side alone pulled them apart again (flesh 0.3, tendon 0.85 across one edge: the white teeth along the triangles).
function twSmooth(w, v0, I, i0, i1, k, key) {
  let n = w.length,
    s = new Float32Array(n),
    c = new Float32Array(n),
    id = new Int32Array(n);
  if (key) {
    let m = new Map();
    for (let j = 0; j < n; j++) {
      let q = key(j),
        g = m.get(q);
      if (g === void 0) {
        m.set(q, j);
        id[j] = j;
      } else {
        id[j] = g;
        w[g] = Math.max(w[g], w[j]);
      }
    }
  } else for (let j = 0; j < n; j++) id[j] = j;
  for (let p = 0; p < k; p++) {
    s.fill(0);
    c.fill(0);
    for (let t = i0; t < i1; t += 3) {
      let a = id[I[t] - v0],
        b = id[I[t + 1] - v0],
        d = id[I[t + 2] - v0];
      s[a] += w[b] + w[d];
      s[b] += w[a] + w[d];
      s[d] += w[a] + w[b];
      c[a] += 2;
      c[b] += 2;
      c[d] += 2;
    }
    for (let j = 0; j < n; j++) {
      if (c[j]) w[j] = 0.4 * w[j] + (0.6 * s[j]) / c[j];
    }
  }
  if (key) for (let j = 0; j < n; j++) w[j] = w[id[j]];
}
function applyTendonWeights() {
  let cs = chunks.filter((c) => c.fb),
    add = false;
  for (let c of cs) {
    if (c.twT) continue;
    c.twT = 1;
    c.twD = new Float32Array(c.fb.length).fill(1);
    for (let v = 0; v < c.fb.length; v++) {
      if (!c.fb[v]) continue;
      add = true;
      let x = c.pos[v * 3],
        y = c.pos[v * 3 + 1],
        z = c.pos[v * 3 + 2],
        k = twK(x, y, z),
        l = twG.get(k);
      if (!l) {
        twG.set(k, (l = []));
        for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (let d = -1; d < 2; d++) twN.add(k + a * 1048576 + b * 1024 + d);
      }
      l.push(twP.length / 3);
      twP.push(x, y, z);
      twC.push(c);
      twI.push(v);
    }
  }
  if (add) twV++;
  let R = 0.014,
    q = [];
  for (let c of cs) for (let st of c.structs) if (st.twC !== c || st.twV !== twV) q.push([st, c]);
  // Two rounds over the structures. First the flesh: each vertex finds its nearest tendon vertex and tells it how near the flesh is. Then,
  // once every tendon knows that distance whatever the order of the structures, the tendon side, the smoothing and the writing. After the
  // smoothing the flesh keeps at least, and the tendon at most, its distance ramp: the two sides meet on the contact even when the
  // tendon is a structure of its own, which no smoothing can join to the muscle. Next to the tendon of another structure the flesh keeps
  // three quarters of the ramp only: a belly lying under a tendon that is not its own (vastus lateralis under the iliotibial tract)
  // must not turn white along it.
  let ph1 =
      ([st, c]) =>
      () => {
        if (st.twC === c && st.twV === twV) return;
        let n = st.v1 - st.v0,
          w = (st.twW = new Float32Array(n)),
          X = (st.twX = new Uint8Array(n)),
          P = c.pos;
        for (let j = 0; j < n; j++) {
          let v = st.v0 + j;
          if (c.fb[v]) continue;
          let x = P[v * 3],
            y = P[v * 3 + 1],
            z = P[v * 3 + 2],
            k = twK(x, y, z);
          if (!twN.has(k)) continue;
          // Its own cell first (rank 13 of 27), then the others that can still hold a nearer one; at equal distance the lowest rank wins.
          let dm = R * R,
            bs = -1,
            br = 27,
            fx = x - Math.floor(x / R) * R,
            fy = y - Math.floor(y / R) * R,
            fz = z - Math.floor(z / R) * R;
          for (let u = -1; u < 27; u++) {
            if (u === 13) continue;
            let r = u < 0 ? 13 : u,
              a = ((r / 9) | 0) - 1,
              b = (((r / 3) | 0) % 3) - 1,
              d = (r % 3) - 1,
              ex = a < 0 ? fx : a > 0 ? R - fx : 0,
              ey = b < 0 ? fy : b > 0 ? R - fy : 0,
              ez = d < 0 ? fz : d > 0 ? R - fz : 0;
            if (ex * ex + ey * ey + ez * ez > dm + 1e-9) continue;
            let l = twG.get(k + a * 1048576 + b * 1024 + d);
            if (l)
              for (let id of l) {
                let d2 = (twP[id * 3] - x) ** 2 + (twP[id * 3 + 1] - y) ** 2 + (twP[id * 3 + 2] - z) ** 2;
                if (d2 < dm || (d2 === dm && bs >= 0 && r < br)) {
                  dm = d2;
                  bs = id;
                  br = r;
                }
              }
          }
          if (bs < 0) continue;
          let d = Math.sqrt(dm);
          w[j] = 0.7 * (1 - twSm(d / R));
          let T = twC[bs],
            ti = twI[bs];
          if (d < T.twD[ti]) T.twD[ti] = d;
          X[j] = T !== c || ti < st.v0 || ti >= st.v1 ? 1 : 0;
        }
      },
    ph2 =
      ([st, c]) =>
      () => {
        let w = st.twW,
          X = st.twX;
        if (!w) return;
        st.twW = st.twX = null;
        let n = st.v1 - st.v0,
          P = c.pos,
          A = c.geo.attributes.apw.array,
          any = false;
        let nf = 0;
        for (let j = 0; j < n; j++) {
          let v = st.v0 + j;
          if (c.fb[v]) {
            nf++;
            w[j] = 1 - 0.32 * (1 - twSm(Math.min(c.twD[v], R) / R));
          }
          if (w[j]) any = true;
        }
        // Welded by position (a mesh with both flesh and tendon; key = the three coordinates in tenths of a millimetre), the 0.4 mm lift of the
        // fibrous vertices (IS) taken back first; 6 passes: the ramp spans two rings of triangles on each side.
        if (any) {
          let w0 = w.slice(),
            Nn = c.geo.attributes.normal.array,
            K = (j) => {
              let q = (st.v0 + j) * 3,
                o = c.fb[st.v0 + j] ? 4e-4 / 32767 : 0;
              return (
                ((Math.round((P[q] - Nn[q] * o) * 1e4) + 3e4) * 65536 + Math.round((P[q + 1] - Nn[q + 1] * o) * 1e4) + 3e4) * 65536 +
                Math.round((P[q + 2] - Nn[q + 2] * o) * 1e4) +
                3e4
              );
            };
          twSmooth(w, st.v0, c.all, st.i0, st.i1, 6, nf && nf < n ? K : null);
          for (let j = 0; j < n; j++) {
            let v = st.v0 + j;
            A[v] = c.fb[v] ? Math.min(w[j], w0[j]) : Math.max(A[v], w[j], w0[j] * (X[j] ? 0.75 : 1));
          }
        }
        c.geo.attributes.apw.needsUpdate = true;
        st.twC = c;
        st.twV = twV;
      };
  twQ = [...q.map(ph1), ...q.map(ph2)];
  if (twQ.length && !twBusy) {
    twBusy = true;
    let step = () => {
      let t = performance.now();
      try {
        do {
          if (twQ.length) twQ.shift()();
        } while (twQ.length && performance.now() - t < 6);
      } catch (e) {
        console.error("Tendon weights", e);
      }
      if (twQ.length) bvI(step);
      else {
        twBusy = false;
        requestRender();
      }
    };
    bvI(step);
  }
}

// Axis of a long bone (principal axis of its vertices, when it is over 2.6 times longer than wide) and, per vertex, how much it belongs
// to the shaft: 1 in the middle, 0 at the ends. Other bones keep zeros, and so do the ribs, too curved for one axis.
function boneAxis(pos, out, v0, v1) {
  let n = v1 - v0,
    m = [0, 0, 0],
    C = [0, 0, 0, 0, 0, 0, 0, 0, 0],
    each = (f) => {
      for (let k = v0; k < v1; k++) f(pos[k * 3] - m[0], pos[k * 3 + 1] - m[1], pos[k * 3 + 2] - m[2], k);
    },
    c = [0, 0, 0];
  each((x, y, z) => ((c[0] += x / n), (c[1] += y / n), (c[2] += z / n)));
  m = c;
  each((...p) => {
    for (let i = 0; i < 9; i++) C[i] += (p[(i / 3) | 0] * p[i % 3]) / n;
  });
  let mul = (u) => [0, 3, 6].map((i) => C[i] * u[0] + C[i + 1] * u[1] + C[i + 2] * u[2]),
    d = [0.3, 0.9, 0.31],
    l = 0;
  for (let k = 0; k < 40; k++) {
    d = mul(d);
    l = Math.hypot(...d);
    d = d.map((x) => x / l);
  }
  // l: variance along the axis; the rest is shared by the two others
  if (l < 6.8 * ((C[0] + C[4] + C[8] - l) / 2)) return;
  let half = 0;
  each((x, y, z) => (half = Math.max(half, Math.abs(x * d[0] + y * d[1] + z * d[2]))));
  each((x, y, z, k) => {
    let t = Math.abs(x * d[0] + y * d[1] + z * d[2]) / half;
    out.set([...d.map((q) => Math.round(q * 127)), Math.round(127 * (1 - MathUtils.smoothstep(t, 0.5, 0.85)))], k * 4);
  });
}

// ---- Chunk building: one merged geometry per layer and body zone; a structure is a vertex range [v0, v1) and an index range [i0, i1).
// The work is cut into steps, one per structure (chunkSteps): ingestModel hands the main thread back between them, buildChunk runs them all.
// The tree that makes a raycast quick is built at idle (bvWarm), or here when a ray enters the box of a structure that has none yet
// (acceleratedRaycast does it).
function pickRaycast(ray, hits) {
  if (ray.ray.intersectsBox(this.geometry.boundingBox)) acceleratedRaycast.call(this, ray, hits);
}
var bi = new Vector3(),
  pm = new Matrix3();
function buildChunk(i) {
  for (let _ of chunkSteps(i));
}
function* chunkSteps(i) {
  let t = layers[i[0].st.sys],
    e = t.key === "muscular" || i[0].st.id === "Linea alba",
    n = 0,
    s = 0;
  for (let v of i)
    for (let x of v.parts) {
      n += x.geometry.attributes.position.count;
      s += x.geometry.index.count;
    }
  let r = new Float32Array(n * 3),
    o = new Int16Array(n * 3),
    a = new Uint8Array(n * 3),
    c = e ? new Float32Array(n * 4) : null,
    ap = e ? new Float32Array(n) : null,
    bo = t.key === "skeletal" ? new Uint8Array(n * 3) : null,
    ba = bo && new Int8Array(n * 4),
    l = new Uint32Array(s),
    u = 0,
    h = 0,
    f = new Box3();
  for (let { st: v, parts: x } of i) {
    v.v0 = u;
    v.i0 = h;
    for (let T of x) {
      let w = T.geometry,
        E = w.attributes.position,
        P = w.attributes.normal,
        S = w.index,
        M = T.matrixWorld,
        R = M.determinant() < 0,
        U = w.attributes._relief,
        K = /cartilage/i.test(T.material.name) ? 255 : 0;
      pm.getNormalMatrix(M);
      let L = FBR.test(v.id) && !FBX.test(v.id) ? FIV : CS(T.material, e);
      for (let D = 0; D < E.count; D++) {
        let N = (u + D) * 3;
        bi.fromBufferAttribute(E, D).applyMatrix4(M);
        r[N] = bi.x;
        r[N + 1] = bi.y;
        r[N + 2] = bi.z;
        bi.fromBufferAttribute(P, D).applyMatrix3(pm).normalize();
        o[N] = bi.x * 32767;
        o[N + 1] = bi.y * 32767;
        o[N + 2] = bi.z * 32767;
        a[N] = L.r;
        a[N + 1] = L.g;
        a[N + 2] = L.b;
        if (bo) {
          bo[N] = U ? U.getX(D) * 255 : 0;
          bo[N + 1] = U ? U.getY(D) * 255 : 0;
          bo[N + 2] = K;
        }
        if (c) {
          c[(u + D) * 4 + 3] = L.amp;
          ap[u + D] = L.fb;
        }
      }
      for (let D = 0; D < S.count; D += 3) {
        l[h++] = S.getX(D) + u;
        l[h++] = S.getX(D + (R ? 2 : 1)) + u;
        l[h++] = S.getX(D + (R ? 1 : 2)) + u;
      }
      u += E.count;
    }
    v.v1 = u;
    v.i1 = h;
    nWeld(r, o, l, v.i0, v.i1);
    if (bo && !/\b(ribs?|cartilage|sternum|nasal|canine|incisor|premolar|molar)\b/i.test(v.id)) boneAxis(r, ba, v.v0, v.v1);
    if (c)
      (() => {
        for (let k = v.v0; k < v.v1; k++) if (ap[k]) for (let j = 0; j < 3; j++) r[k * 3 + j] += (o[k * 3 + j] / 32767) * 4e-4;
      })();
    if (c) PS(r, c, v.v0, v.v1, v.id);
    if (c && /^(gluteus maximus|.*deltoid) muscle/i.test(v.id))
      (() => {
        for (let k = v.v0; k < v.v1; k++) c[k * 4 + 3] *= 2;
      })();
    f.union(v.box);
    yield;
  }
  let d = {
      position: new BufferAttribute(r, 3),
      normal: new BufferAttribute(o, 3, true),
      color: new BufferAttribute(a, 3, true),
    },
    g = new BufferGeometry();
  for (let v of Object.keys(d)) g.setAttribute(v, d[v]);
  if (c) {
    g.setAttribute("fib", new BufferAttribute(c, 4));
    g.setAttribute("apw", new BufferAttribute(ap, 1));
  }
  if (bo) {
    g.setAttribute("bo", new BufferAttribute(bo, 3, true));
    g.setAttribute("ba", new BufferAttribute(ba, 4, true));
  }
  let _ = new BufferAttribute(l, 1);
  g.setIndex(_);
  g.boundingBox = f;
  g.boundingSphere = f.getBoundingSphere(new Sphere());
  let m = e ? materials.muscle : t.key === "skeletal" ? materials.bone : t.key === "fascia" ? materials.fascia : materials.plain,
    p = new Mesh(g, m);
  p.matrixAutoUpdate = false;
  p.raycast = () => {};
  let y = {
    fb: ap && Uint8Array.from(ap),
    sys: t.i,
    structs: i.map((v) => v.st),
    all: l,
    allAttr: _,
    draw: null,
    drawAttr: null,
    geo: g,
    mesh: p,
    mat: m,
    pos: r,
    dirty: true,
    empty: false,
    sig: 0,
  };
  for (let { st: v } of i) {
    let x = new BufferGeometry();
    for (let w of Object.keys(d)) x.setAttribute(w, d[w]);
    x.setIndex(new BufferAttribute(l.subarray(v.i0, v.i1), 1));
    x.boundingBox = v.box;
    x.boundingSphere = v.box.getBoundingSphere(new Sphere());
    let T = new Mesh(x, highlightMaterial);
    T.matrixAutoUpdate = false;
    T.renderOrder = 2;
    T.raycast = pickRaycast;
    T.userData.st = v;
    v.chunk = y;
    v.meshes = [T];
    t.meshes.push(T);
  }
  t.group.add(p);
  chunks.push(y);
}
var LS = new Box3(),
  ingestQ = [],
  ingestOn = false,
  SLICE = 10,
  yieldMain = () => (window.scheduler && scheduler.yield ? scheduler.yield() : new Promise((r) => setTimeout(r)));
// One file at a time, in slices of SLICE ms: the page answers while a layer is put together. The files of the layers shown go first: those
// loaded hidden, for the corrections, wait until no shown layer is loading.
function ingestModel(scene, file) {
  return new Promise((ok, ko) => {
    ingestQ.push({ scene, file, ok, ko });
    ingestNext();
  });
}
function ingestNext() {
  if (ingestOn || !ingestQ.length) return;
  let k = ingestQ.findIndex((q) => layers.some((l) => l.on && l.files.includes(q.file)));
  if (k < 0) {
    if (layers.some((l) => l.on && l.state === "loading")) return void setTimeout(ingestNext, 50);
    k = 0;
  }
  let [q] = ingestQ.splice(k, 1);
  ingestOn = true;
  ingestScene(q.scene)
    .then(q.ok, q.ko)
    .finally(() => {
      ingestOn = false;
      ingestNext();
    });
}
async function ingestScene(i) {
  i.updateMatrixWorld(true);
  let t = new Map();
  i.traverse((e) => {
    let n = structById.get(e.userData && e.userData.zid);
    if (!n) return;
    let s = (e.isMesh ? [e] : e.children.filter((o) => o.isMesh)).filter((o) => o.geometry.index && o.geometry.attributes.normal);
    if (!s.length) return;
    n.box = new Box3();
    for (let o of s) {
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      n.box.union(LS.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld));
    }
    let r = n.sys + ":" + bodyZone(n.box.getCenter(bi)) + (n.id === "Linea alba" ? "f" : "");
    if (!t.has(r)) t.set(r, []);
    t.get(r).push({
      st: n,
      parts: s,
    });
  });
  let t0 = performance.now();
  for (let e of t.values()) {
    for (let _ of chunkSteps(e))
      if (performance.now() - t0 > SLICE) {
        await yieldMain();
        t0 = performance.now();
      }
  }
  loadFixMuscles();
  chunksDirty = true;
  requestRender();
}
var bvI = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 400 }) : setTimeout(f, 40)),
  bvOn = false;
// Raycast trees of the layers shown, built at idle once nothing loads, moves or is being corrected (a correction drops the tree).
function bvWarm() {
  if (bvOn) return;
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

// ---- Layer loading (loadModelFile, loadLayer, setLayer).
var Rc = {};
function loadModelFile(i, t) {
  if (!Rc[i]) {
    let e = isLite && gS.test(atlasIndex.files[i]) ? "lite/" : "models/";
    Rc[i] = fetch(e + atlasIndex.files[i].replace(".glb", ".json"))
      .then((n) => {
        if (!n.ok) throw new Error("HTTP " + n.status);
        return n.json();
      })
      .then((n) => {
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
      .then((n) => ingestModel(n.scene, i))
      .catch((n) => {
        throw (delete Rc[i], n);
      });
  }
  return Rc[i];
}
function loadLayer(i) {
  if (i.state === "on") return Promise.resolve();
  if (i.promise) return i.promise;
  i.state = "loading";
  let t = i.bytes.reduce((s, r) => s + r, 0),
    e = i.files.map(() => 0),
    n = (s) => {
      i.bar.style.width = Math.min(100, s * 100) + "%";
    };
  n(0.03);
  i.promise = Promise.all([
    shaderWarmLayer(i.key),
    ...i.files.map((s, r) =>
      loadModelFile(s, (o) => {
        e[r] = o.loaded;
        n((e.reduce((a, c) => a + c, 0) / t) * 0.9);
      }),
    ),
  ])
    .then(() => {
      addedBuild(i);
      i.state = "on";
      try {
        applyPhase1AnatomicalFixes();
      } catch (e) {
        console.error("Phase 1", e);
      }
      // Once per layer, not per file: with only some of the tendons known, the weights (and their time) were for nothing.
      try {
        applyTendonWeights();
      } catch (e) {
        console.error("Tendon weights", e);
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
        n(0),
        toast(`Le chargement de \xAB ${i.fr} \xBB a \xE9chou\xE9. V\xE9rifiez la connexion puis r\xE9essayez.`),
        s
      );
    });
  return i.promise;
}
async function setLayer(i, t) {
  i.on = t;
  i.input.checked = t;
  if (t) await loadLayer(i);
  if (t) bvWarm();
  i.group.visible = i.on && !examState.on;
  if (!i.on && isSelectedLayer(i.i)) deselect();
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
function addedBuild(layer) {
  if (!added) return;
  let zones = new Map();
  for (let st of layer.structs) {
    let x = added.list.get(st.i);
    if (!x || st.chunk) continue;
    try {
      let m = added.buildMesh(x.a, x.side, isLite),
        g = new BufferGeometry();
      g.setAttribute("position", new BufferAttribute(m.pos, 3));
      g.setAttribute("normal", new BufferAttribute(m.nor, 3));
      g.setIndex(new BufferAttribute(m.idx, 1));
      g.computeBoundingBox();
      st.box = g.boundingBox;
      let zone = bodyZone(st.box.getCenter(new Vector3()));
      if (!zones.has(zone)) zones.set(zone, []);
      zones.get(zone).push({ st, m, parts: [new Mesh(g, { name: x.a.id, color: addedColor(x.a, layer) })] });
    } catch (e) {
      console.error("Ajout " + st.id, e);
    }
  }
  for (let L of zones.values()) {
    buildChunk(L);
    // The fibres and tendons of an added muscle are known: they replace what buildChunk guessed from the shape.
    for (let { st, m } of L) {
      let { fib, apw } = st.chunk.geo.attributes;
      if (fib) fib.array.set(m.fib, st.v0 * 4);
      if (apw) apw.array.set(m.apw, st.v0);
    }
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
  let c = best.chunk.geo.attributes.color.array,
    v = best.v0 * 3;
  return new Color().setRGB(c[v] / 255, c[v + 1] / 255, c[v + 2] / 255);
}

// ---- Hiding, undo and selection (hideStructures, showStructures, deselect, selectStructure).
var FADE_MARK = [];
function updateHiddenChip() {
  for (let k; !fadeOthers && (k = undoStack.indexOf(FADE_MARK)) >= 0;) undoStack.splice(k, 1);
  lobeSync();
  let i = structures.reduce((e, n) => e + (n.hidden && (!brainKeep || brainKeep.has(n)) ? 1 : 0), 0),
    t = $("#hiddenChip");
  t.hidden = !i || quizState.on;
  t.textContent = `${i} masqu\xE9e${i > 1 ? "s" : ""} \xB7 tout r\xE9afficher`;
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
  let t = i.filter((e) => !e.hidden);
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
  markedLandmark = null;
  landmarkMarker.visible = false;
  $("#mark").hidden = true;
  setHighlight(null);
  $("#sheet").hidden = true;
  requestRender();
}
async function selectStructure(i, t = {}) {
  if (brainKeep && !brainKeep.has(i) && !studyAdd(i)) leaveBrain();
  let e = layers[i.sys];
  if (!e.on || e.state !== "on") {
    toast(`Chargement : ${e.fr}\u2026`, 6e4);
    try {
      await setLayer(e, true);
    } finally {
      toast("");
    }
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
// point (monde) et le relief.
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
    K = [];
  for (let r of Object.values(o.reliefs)) {
    if (r.nom !== nom) continue;
    for (let e of r.el) {
      if (e.ech) {
        let n = e.ech.length / 3,
          s = Math.max(1, Math.floor(n / 24)),
          L = [];
        for (let j = 0; j < n; j += s) L.push(W(e.ech.slice(j * 3, j * 3 + 3)));
        let f = W(e.ech.slice(Math.floor(n / 6) * 3, Math.floor(n / 6) * 3 + 3)),
          ds = L.map((p) => D(p, V)),
          i = ds.indexOf(Math.min(...ds)),
          d6 = D(f, V);
        K.push(
          d6 <= ds[i] + 0.002
            ? {
                d: d6,
                p: f,
                r,
              }
            : {
                d: ds[i],
                p: L[i],
                r,
              },
        );
      } else
        for (let q of e.spheres) {
          let p = W(q);
          K.push({
            d: D(p, V),
            p,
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
    return A.find((c) => O.every((V) => c.d <= D(c.p, V))) || K[0];
  }
  return K[0];
}
var rlfCap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function rlfShow(nom, p, go) {
  markedLandmark = {
    p,
  };
  landmarkMarker.visible = true;
  $("#mark").textContent = rlfCap(nom);
  $("#mark").hidden = false;
  if (go) flyTo(new Vector3().fromArray(p), 0.05);
  requestRender();
}
async function rlfOs(st, hit, tch) {
  let m = await rlfLoad(),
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
  let d = createEl("div", "links");
  for (let r of L) {
    let b = createEl("button", "link", rlfCap(r.nom));
    b.onclick = () => {
      let f = rlfVol(o, r.nom, st, sx, m),
        q = f.r;
      rlfShow(q.parent && o.reliefs[q.parent] ? o.reliefs[q.parent].nom + " — " + q.nom : q.nom, f.p, true);
    };
    d.append(b);
  }
  $("#sheetBody").append(d);
}

// ---- Structure sheet (fillSheet): layer chip, breadcrumbs, fiche from facts.json, landmarks, description.
function showLandmark(i) {
  markedLandmark = i;
  landmarkMarker.visible = true;
  $("#mark").textContent = displayName(i.n);
  $("#mark").hidden = false;
  flyTo(new Vector3().fromArray(i.p), 0.06);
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
  if (!descCache[i])
    descCache[i] = fetch(`data/desc/${i}.json`)
      .then((t) => (t.ok ? t.json() : {}))
      .catch(() => ({}));
  return descCache[i];
}
function fillSheet(i) {
  requestRender();
  let [t, e, n] = names[i.n],
    s = layers[i.sys];
  $("#sheet").hidden = false;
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
      .then((t) => (t.ok ? t.json() : {}))
      .catch(() => ({}));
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
    box.append(createEl("p", "en", "Fiche rédigée par IA d'après Wikipédia (CC BY-SA) et le cours, à vérifier en cas de doute."));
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
  if (brainKeep && !members.every((s) => brainKeep.has(s) || studyAdd(s))) leaveBrain();
  let sys = new Set(members.map((s) => s.sys)),
    need = [...sys].map((k) => layers[k]).filter((l) => !l.on || l.state !== "on");
  if (need.length) {
    toast(`Chargement : ${need.map((l) => l.fr).join(", ")}\u2026`, 6e4);
    try {
      await Promise.all(need.map((l) => setLayer(l, true)));
    } finally {
      toast("");
    }
  }
  markedLandmark = null;
  landmarkMarker.visible = false;
  $("#mark").hidden = true;
  setHighlight(null, { g, members: new Set(members), sys });
  fillGroupSheet(g);
  if (opts.focus) frameGroup(members);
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
  let cp = renderer.clippingPlanes;
  raycaster.firstHitOnly = !cp.length;
  let h = raycaster.intersectObjects(ms, false).find((q) => cp.every((p) => p.distanceToPoint(q.point) >= 0));
  raycaster.firstHitOnly = false;
  if (!h) return;
  let w = camera.getWorldDirection(new Vector3()),
    d = h.point.clone().sub(camera.position).dot(w);
  if (d > controls.minDistance * 1.5) controls.target.copy(camera.position).addScaledVector(w, d);
}
var zPtr = new Map();
canvas.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "mouse" && (zPtr.set(e.pointerId, [e.clientX, e.clientY]), zPtr.size === 2)) {
    let [a, b] = [...zPtr.values()];
    zFocus((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, true);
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
canvas.addEventListener("pointerdown", (i) => {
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
function buildLayerList() {
  let i = $("#layerList");
  for (let t of layers) {
    let e = createEl("div", "layer"),
      n = createEl("span", "dot");
    n.style.setProperty("--c", LAYER_COLORS[t.key]);
    let s = createEl("label", "lname", t.fr),
      r = (t.bytes.reduce((c, l) => c + l, 0) / 1e6).toFixed(1).replace(".", ",");
    s.append(
      createEl("small", "", `${t.n} structures \xB7 ${r} Mo${t.shared ? " partag\xE9s entre art\xE8res, veines et c\u0153ur" : ""}`),
    );
    let o = createEl("button", "xr", "Transparent");
    o.setAttribute("aria-pressed", "false");
    o.onclick = () => {
      t.xray = !t.xray;
      o.setAttribute("aria-pressed", t.xray);
      markAllChunksDirty();
    };
    let a = createEl("input");
    a.type = "checkbox";
    a.id = "layer-" + t.key;
    s.htmlFor = a.id;
    a.onchange = () => {
      let v = a.checked;
      if (v) leaveBrain();
      setLayer(t, v).catch(() => {});
    };
    t.input = a;
    t.bar = createEl("span", "bar");
    e.append(n, s, o, a, t.bar);
    if (t.key === "fascia") p2Slider(e);
    i.append(e);
  }
}

// ---- Search (renderSearch).
var searchSystem = -1;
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
  n("Tout", -1);
  for (let a of layers) n(a.fr, a.i, LAYER_COLORS[a.key]);
  if ((i.append(e), !t && searchSystem < 0)) {
    i.append(
      createEl(
        "p",
        "hint",
        `${structures.length} structures et ${landmarks.length} rep\xE8res, en fran\xE7ais, latin ou anglais. Tapez un nom, ou choisissez un syst\xE8me pour parcourir sa liste.`,
      ),
    );
    return;
  }
  let s = t.split(/\s+/).filter(Boolean),
    r = [];
  let gr = [];
  for (let a of searchEntries) {
    let grp = a.g != null;
    if (searchSystem >= 0 && (grp ? !a.sysSet.has(searchSystem) : a.sys !== searchSystem)) continue;
    if (grp && !t) continue;
    let own = s.every((l) => a.k.includes(l));
    // A group also answers through the names of its ancestors (« œil » : Bulbe oculaire), after those that answer by their own.
    if (!own && !(grp && s.every((l) => a.k.includes(l) || a.pk.includes(l)))) continue;
    let c = !own ? 3 : t ? (a.f.startsWith(t) ? 0 : a.f.includes(" " + t) ? 1 : 2) : 0;
    (grp ? gr : r).push([c, a]);
  }
  r.sort((a, c) => a[0] - c[0]);
  gr.sort((a, c) => a[0] - c[0] || c[1].count - a[1].count);
  for (let [, a] of gr.slice(0, 6)) {
    let [c, l, u] = names[a.n],
      h = createEl("button", "res"),
      f = createEl("span", "", l || c);
    f.append(createEl("small", "", u || (l ? c : "")));
    h.append(f, createEl("span", "tag", `groupe \xB7 ${a.count} structure${a.count > 1 ? "s" : ""}`));
    h.onclick = () => {
      closeOverlays();
      $("#q").blur();
      $("#q").value = "";
      selectGroup(a.g, { focus: true });
    };
    i.append(h);
  }
  let o = t ? 80 : 1e3;
  if (!r.length && !gr.length) i.append(createEl("p", "hint", "Aucune structure ne correspond. Essayez le nom latin ou anglais."));
  for (let [, a] of r.slice(0, o)) {
    let [c, l, u] = names[a.n],
      h = createEl("button", "res"),
      f = createEl("span", "", l || c);
    f.append(createEl("small", "", u || (l ? c : "")));
    h.append(f, createEl("span", "tag", (a.lm ? "rep\xE8re \xB7 " : "") + layers[a.sys].fr));
    h.onclick = async () => {
      closeOverlays();
      $("#q").blur();
      $("#q").value = "";
      if (a.lm) {
        await selectStructure(structures[a.lm.t]);
        showLandmark(a.lm);
      } else
        await selectStructure(a.sts[0], {
          focus: true,
        });
    };
    i.append(h);
  }
  if (r.length > o) i.append(createEl("p", "hint", `${r.length - o} autres r\xE9sultats, pr\xE9cisez la recherche.`));
}

// ---- Wiring of the buttons of index.html.
function wireUi() {
  $("#btnLayers").onclick = () => toggleOverlay("#layers", "#btnLayers");
  $("#btnQuiz").onclick = () => toggleOverlay("#quizMenu", "#btnQuiz");
  let i = $("#q"),
    t = () => {
      closeOverlays("#results");
      $("#results").hidden = false;
      renderSearch();
    };
  i.addEventListener("focus", t);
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
  $("#tReset").onclick = () => (motion.on ? motionFrame() : brainSaved ? frameBrain() : masteryKeep ? frameMastery() : cases.on ? caseFrame() : frameWholeBody());
  $("#mMotion").onclick = () => (motion.on ? leaveMotion() : enterMotion());
  $("#mvQuit").onclick = leaveMotion;
  $("#hiddenChip").onclick = showAllStructures;
  $("#sClose").onclick = deselect;
  $("#sToggle").onclick = () => {
    let e = $("#sheet").classList.toggle("mini");
    requestRender();
    $("#sToggle").setAttribute("aria-expanded", !e);
    $("#sToggle").textContent = e ? "Fiche" : "R\xE9duire";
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
    fadeOthers = !fadeOthers;
    if (fadeOthers) undoStack.push(FADE_MARK);
    $("#aFade").setAttribute("aria-pressed", fadeOthers);
    markAllChunksDirty();
    updateHiddenChip();
  };
  $("#aFocus").onclick = () =>
    (selected || selectedGroup) && (selected ? frameStructures(selected) : frameGroup([...selectedGroup.members]));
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
        try {
          localStorage.setItem("atlas-qualite", e.dataset.q);
        } catch {}
        location.hash = e.dataset.q;
        location.reload();
      }
    };
  }
  for (let e of document.querySelectorAll("#quizMenu .opt[data-mode]")) e.onclick = () => startQuizFromMenu(e.dataset.mode);
  $("#qReview").onclick = startReview;
  $("#qCases").onclick = startCases;
  $("#qMastery").onclick = masteryList;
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
  $("#btnQuiz").addEventListener("click", reviewLabel);
  $("#qTheme").onchange = reviewLabel;
  $("#qQuit").onclick = quitQuiz;
  $("#qSkip").onclick = () => {
    if (!quizState.lock) quizState.total++;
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
};
function quizCandidates() {
  let i = new Map();
  for (let t of layers)
    if (!(!t.on || t.state !== "on" || t.xray))
      for (let e of t.structs) {
        if (!(e.hidden || !e.meshes.length || (brainKeep && !brainKeep.has(e)) || (quizState.th && !quizState.th.has(e.n)))) {
          if (!i.has(e.n)) i.set(e.n, []);
          i.get(e.n).push(e);
        }
      }
  return [...i.values()];
}
// study: on the structures of the theme shown in brain mode, which stays on.
function startQuiz(i, study) {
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
  if (studyTheme) studySheet(studyTheme);
  if (quizState.total) toast(`Score : ${quizState.score} sur ${quizState.total}`, 4e3);
}
function restoreQuizLayers() {
  let l = quizState.lay;
  quizState.lay = null;
  if (l) layers.forEach((r, j) => r.on !== l[j] && setLayer(r, l[j]).catch(() => {}));
}
function nextQuestion() {
  if (review.on) return reviewNext();
  if (cases.on) return caseNext();
  if ((clearTimeout(quizState.timer), quizState.mode === "fiche")) return nextFicheQuestion();
  let i = quizCandidates();
  if (i.length < 4) {
    quitQuiz();
    return;
  }
  let t;
  do t = i[Math.floor(Math.random() * i.length)];
  while (quizState.cur && t[0].n === quizState.cur[0].n);
  askQuestion(i, t);
}
// Shows a Localiser or Nommer question (quizState.mode) about t, an entry of the candidates i.
function askQuestion(i, t) {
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
  let s = t[Math.floor(Math.random() * t.length)];
  fadeOthers = true;
  setHighlight(s);
  e.textContent = "Quelle est cette structure ?";
  let r = i.filter((u) => u[0].n !== s.n && u[0].sys === s.sys),
    o = r.filter((u) => u[0].grp === s.grp),
    a = shuffle(r.filter((u) => u[0].grp !== s.grp)),
    c = shuffle(i.filter((u) => u[0].n !== s.n && u[0].sys !== s.sys)),
    l = [...shuffle(o), ...a, ...c].slice(0, 3);
  for (let u of shuffle([t, ...l])) {
    let h = createEl("button", "btn", displayName(u[0].n));
    h.onclick = () => {
      if (quizState.lock) return;
      quizState.lock = true;
      quizState.total++;
      let f = u === t;
      if (f) quizState.score++;
      reviewRecord(t[0].n, f);
      h.classList.add(f ? "ok" : "bad");
      if (!f) [...n.children].find((d) => d.textContent === displayName(t[0].n)).classList.add("ok");
      $("#quizScore").textContent = `${quizState.score} / ${quizState.total}`;
      quizState.timer = setTimeout(nextQuestion, f ? 900 : 2200);
    };
    n.append(h);
  }
  viewOffset = -1;
  updateViewOffset();
  frameStructures(s, 2.6);
}
function revealAnswer() {
  if (cases.on) return caseAnswer(null);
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
var YS = new Set(["muscle", "musculus", "m", "le", "la", "les", "du", "de", "des", "d", "l", "of", "the", "gauche", "droit", "droite"]),
  ZS = {
    a: "artere",
    aa: "arteres",
    v: "veine",
    vv: "veines",
    n: "nerf",
    nn: "nerfs",
    art: "artere",
    lig: "ligament",
  };
function bm(i) {
  return fold(i)
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .map((t) => ZS[t] || t)
    .filter((t) => t && !YS.has(t));
}
function Tm(i, t) {
  let e = Array.from(
    {
      length: t.length + 1,
    },
    (n, s) => s,
  );
  for (let n = 1; n <= i.length; n++) {
    let s = e[0];
    e[0] = n;
    for (let r = 1; r <= t.length; r++) {
      let o = e[r];
      e[r] = Math.min(e[r] + 1, e[r - 1] + 1, s + (i[n - 1] === t[r - 1] ? 0 : 1));
      s = o;
    }
  }
  return e[t.length];
}
function answerMatches(i, t) {
  let e = bm(i);
  if (!e.length) return false;
  let n = e.join(" ");
  for (let s of names[t.n]) {
    if (!s) continue;
    let r = bm(s),
      o = r.join(" ");
    if (
      n === o ||
      Tm(n, o) <= Math.max(1, Math.floor(o.length * 0.15)) ||
      (e.length === r.length && e.every((a) => r.includes(a))) ||
      (e.length >= 2 && e.length >= r.length - 1 && e.every((a) => r.some((c) => Tm(a, c) <= 1)))
    )
      return true;
  }
  return false;
}
async function startExam() {
  leaveMotion();
  let i = examRegions.find((p) => p.id === $("#exRegion").value),
    t = EXAM_VIEWS[$("#exView").value],
    e = $("#exPlan").value === "1";
  leaveBrain();
  closeOverlays();
  if (quizState.on) quitQuiz();
  deselect();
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
  // A quiz or another mode opened during the loading would stay on under the exam.
  studyEnter();
  await new Promise((p) => setTimeout(p, 40));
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
  if (e) {
    for (let [p, y] of l) {
      if (layers[p.sys].key === "muscular" && y.frac >= 0.25) h.add(p);
    }
    u = Sm(c, a, h, r, o);
  }
  let f = shuffle([...u.entries()]);
  if (e) f.sort((p, y) => l.has(p[0]) - l.has(y[0]));
  let d = new Set(),
    g = [];
  for (let [p, y] of f) {
    if (d.has(p.n) || g.length >= XS) continue;
    d.add(p.n);
    let v = y.vis.reduce((T, w) => T.add(w), new Vector3()).divideScalar(y.vis.length),
      x = y.vis.reduce((T, w) => (w.distanceToSquared(v) < T.distanceToSquared(v) ? w : T));
    g.push({
      st: p,
      p: x.clone().addScaledVector(o, -0.002),
      ans: "",
      ok: null,
    });
  }
  if ((toast(""), g.length < 3)) {
    toast("Trop peu de structures visibles dans cette r\xE9gion avec ces r\xE9glages. Essayez un autre plan.", 5e3);
    return;
  }
  shuffle(g);
  for (let p of h) a.delete(p);
  Object.assign(examState, {
    on: true,
    done: false,
    show: a,
    pins: g,
    cur: 0,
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
  let _ = $("#pins");
  _.textContent = "";
  g.forEach((p, y) => {
    p.el = createEl("button", "pin", String(y + 1));
    p.el.setAttribute("aria-label", `\xC9pingle ${y + 1}`);
    p.el.onclick = () => showPin(y);
    _.append(p.el);
  });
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
  flyTo(m.center, m.radius * 0.8, o.clone().negate());
  showPin(0, true);
}
function showPin(i, t) {
  examState.cur = (i + examState.pins.length) % examState.pins.length;
  let e = examState.pins[examState.cur];
  if ((examState.pins.forEach((s, r) => s.el.classList.toggle("cur", r === examState.cur)), examState.done)) {
    setHighlight(e.st);
    for (let s of $("#examRes").querySelectorAll(".row")) s.classList.toggle("cur", +s.dataset.i === examState.cur);
    if (!t) flyTo(e.p, 0.09);
    return;
  }
  let n = examState.pins.filter((s) => s.ans.trim()).length;
  $("#examCount").textContent = `\xC9pingle ${examState.cur + 1} sur ${examState.pins.length} \xB7 ${n} r\xE9ponse${n > 1 ? "s" : ""}`;
  $("#exAns").value = e.ans;
  requestRender();
}
function updateExamScore() {
  let i = examState.pins.filter((t) => t.ok).length;
  $("#examCount").textContent = `Note : ${i} / ${examState.pins.length}`;
}
function finishExam() {
  examState.done = true;
  $("#exAns").blur();
  $("#examAsk").hidden = true;
  let i = $("#examRes");
  i.hidden = false;
  i.textContent = "";
  examState.pins.forEach((s, r) => {
    s.ok = answerMatches(s.ans, s.st);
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
  i.append(
    createEl(
      "p",
      "en",
      "La correction automatique tol\xE8re les fautes de frappe et les abr\xE9viations a., v., n. Touchez \xAB Juste \xBB ou \xAB Faux \xBB pour la rectifier, et une ligne pour voir la structure.",
    ),
    t,
  );
  updateExamScore();
  viewOffset = -1;
  showPin(0, true);
}
function quitExam(i) {
  examState.on = false;
  examState.pins = [];
  renderer.clippingPlanes = [];
  $("#pins").textContent = "";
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
  $("#exStart").onclick = startExam;
  $("#exAns").addEventListener("input", (n) => {
    examState.pins[examState.cur].ans = n.target.value;
    examState.pins[examState.cur].el.classList.toggle("filled", !!n.target.value.trim());
  });
  $("#exAns").addEventListener("keydown", (n) => {
    if (n.key === "Enter") showPin(examState.cur + 1);
  });
  $("#exPrev").onclick = () => showPin(examState.cur - 1);
  $("#exNext").onclick = () => showPin(examState.cur + 1);
  $("#exEnd").onclick = finishExam;
  $("#exQuit").onclick = () => quitExam();
}

// ---- Course chapters (data/cours.json) and the Fiches musculaires quiz.
var course = null,
  courseFiches = [];
function initCourse(c) {
  if (!c) return;
  course = c;
  let by = new Map();
  names.forEach((x, k) => by.has(x[0]) || by.set(x[0], k));
  let id = (e) => by.get(e),
    ok = (k) => k != null;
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
  let sel = $("#qTheme"),
    og = {};
  c.themes.forEach((t, j) => {
    if (!t.set.size) return;
    if (!og[t.g]) {
      og[t.g] = createEl("optgroup");
      og[t.g].label = t.g;
      sel.append(og[t.g]);
    }
    let o = createEl("option", "", t.t);
    o.value = j;
    og[t.g].append(o);
  });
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
  if (review.on || cases.on) quitQuiz();
  leaveBrain();
  let ask = ++quizAsk;
  let j = $("#qTheme").value,
    t = course && j !== "" ? course.themes[+j] : null;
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
    toast("Chargement des couches du chapitre…", 6e4);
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
  startQuiz(m);
  if (quizState.on) {
    if (t) $("#quizMode").textContent += " \xB7 " + t.t;
  } else restoreQuizLayers();
}
function nextFicheQuestion() {
  let P = courseFiches.filter((f) => !quizState.th || quizState.th.has(f.k));
  if (P.length < 4) P = courseFiches;
  let f;
  do f = P[(Math.random() * P.length) | 0];
  while (quizState.cur && quizState.cur.k === f.k);
  askFiche(P, f);
}
// Shows a question about the fiche f; the wrong answers come from P first.
function askFiche(P, f) {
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
    let o = [],
      seen = new Set([f[T[0]]]);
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
  let b = unionBoxes([...brainKeep]);
  if (b.isEmpty()) return;
  let s = b.getBoundingSphere(new Sphere());
  flyTo(s.center, s.radius * 0.9, (dir || new Vector3(1, 0.2, 0.5)).normalize());
}
async function toggleBrain() {
  if (brainSaved) return leaveBrain();
  let nv = layers.find((r) => r.key === "nervous");
  if (!nv) return;
  let G = atlasIndex.groups,
    b = G.findIndex((g) => names[g[0]][0] === "Brain"),
    st = (brainSaved = {
      lay: layers.map((r) => r.on),
      hid: new Set(structures.filter((s) => s.hidden)),
      nc: undoStack.slice(),
      ti: fadeOthers,
      t: controls.target.clone(),
      p: camera.position.clone(),
    });
  brainFull = groupMembers(b).filter((s) => s.sys === nv.i);
  brainKeep = new Set(brainFull);
  brainAll = new Set(brainFull);
  loadNeuro()
    .then((d) => d.near.n.forEach((id) => [id, otherSide(id)].forEach((k) => structById.has(k) && brainAll && brainAll.add(structById.get(k)))))
    .catch(() => {});
  $("#tBrain").setAttribute("aria-pressed", true);
  if (selected && !brainKeep.has(selected)) deselect();
  for (let r of layers) {
    if (r !== nv && r.on) setLayer(r, false);
  }
  undoStack.length = 0;
  markAllChunksDirty();
  updateHiddenChip();
  if (nv.state !== "on") toast(`Chargement : ${nv.fr}\u2026`, 6e4);
  let face = new Texture();
  face.colorSpace = "srgb";
  shaderWarm("cut", [materials.plain, highlightMaterial, cutMaterial(face)], { planes: [new Plane(new Vector3(0, 0, -1), 0)] });
  try {
    await setLayer(nv, true);
  } catch {
    if (brainSaved === st) leaveBrain();
    return;
  }
  if (brainSaved === st) {
    toast("Encéphale seul. Touchez de nouveau « Cerveau » pour revenir.", 3500);
    frameBrain();
  }
}
// ---- Lobes (#tLobes, brain mode only): takes away or puts back at once a whole hemisphere, or one lobe of one side, never gyrus by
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
function lobeSync() {
  $("#tLobes").hidden = $("#tStudy").hidden = !brainKeep;
  if (!brainKeep) return void ($("#lobeMenu").hidden = $("#studyMenu").hidden = true);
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
  $("#tBrain").setAttribute("aria-pressed", false);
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
  for (let b of document.querySelectorAll("#studyThemes button")) b.setAttribute("aria-pressed", (t ? t.id : "") === b.dataset.t);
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
  let o = studyHead(t.fr, `${t.cours} · synthèse corrigée`, "Étude du système nerveux central");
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
function neuroSheet(o, i) {
  if (!/^(nervous|arteries|veins|visceral)$/.test(layers[i.sys].key)) return;
  let d = createEl("div");
  o.append(d);
  loadNeuro()
    .then(() => {
      let near = neighbours(i),
        rap = near && neuro.rap[names[i.n][0]];
      if (selected !== i || !near) return;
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
      if (i.i >= atlasIndex.snc.structs && i.i < atlasIndex.snc.end) d.append(createEl("p", "en", "Absente du modèle d'origine : forme schématique reconstruite d'après le cours, à sa place et avec ses rapports."));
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
  if (!brainSaved) await toggleBrain();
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
  updateChunks();
  let o = studyHead(`${c.fr} : ${c.titre}`, "Cours 7 · synthèse corrigée", "Coupes du cerveau");
  o.append(createEl("p", "", c.txt), createEl("p", "en", "Touchez la coupe pour nommer une structure ; faites glisser le curseur pour déplacer le plan."));
  studyList(o, "Structures coupées", [...new Map(cut.list.map((s) => [s.n, s])).values()]);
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
  fills.sort((m, n) => n.area - m.area);
  fills.forEach(({ spans }, k) => {
    for (let j = 0; j < spans.length; j += 2) id.fill(k + 1, spans[j], spans[j + 1]);
  });
  let img = new ImageData(nu, nw),
    px = img.data,
    rgb = fills.map(({ s }) => {
      if (/ventricle|^Aqueduct/i.test(names[s.n][0])) return [22, 28, 38];
      let c = s.chunk.geo.attributes.color.array,
        o = s.v0 * 3;
      return isSelectedPart(s) ? [255, 150, 60] : [0, 1, 2].map((k) => 255 * Math.pow(c[o + k] / 255, 1 / 2.2));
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
  let g = cut.mesh.geometry.attributes.position;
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
  g.needsUpdate = true;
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
  $("#cutBar input").oninput = (e) => cutMove(e.target.value / 1e3);
  $("#cutX").onclick = cutClose;
  for (let b of document.querySelectorAll("#cutBar [data-a]")) b.onclick = () => cutOpen(+b.dataset.a);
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
      for (let g of [ch.geo, ...ch.structs.filter((s) => s.meshes.length).map((s) => s.meshes[0].geometry)]) g.setAttribute("xpo", a);
      ch.mesh.frustumCulled = false;
      for (let s of ch.structs) if (s.meshes.length) s.meshes[0].frustumCulled = false;
    }
    explodeDefine(true);
    exploded = true;
  } else if (k === 0 && exploded) {
    for (let ch of chunks) {
      for (let g of [ch.geo, ...ch.structs.filter((s) => s.meshes.length).map((s) => s.meshes[0].geometry)]) g.deleteAttribute("xpo");
      ch.mesh.frustumCulled = true;
      for (let s of ch.structs) if (s.meshes.length) s.meshes[0].frustumCulled = true;
    }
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
  MV_ROLES = { moteur: "Moteur principal", synergiste: "Synergiste", antagoniste: "Antagoniste" },
  MV_SLOTS = 24,
  MV_FRAMES = 48,
  MV_DURATION = 4500,
  motionU = { mvM: { value: new Float32Array(MV_FRAMES * 12) }, mvC: { value: new Float32Array(MV_SLOTS * 4) } },
  motion = { on: false, ready: false, playing: false, t: 0, mv: null, defs: null, saved: null, quiz: null, card: null, cache: new Map() },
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
  let n = Math.max(...chunks.map((c) => c.pos.length / 3));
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
    for (let g of [c.geo, ...c.structs.filter((s) => s.meshes.length).map((s) => s.meshes[0].geometry)]) {
      if (b) g.setAttribute("mvw", a);
      else g.deleteAttribute("mvw");
    }
    c.mesh.frustumCulled = !b;
    for (let s of c.structs) if (s.meshes.length) s.meshes[0].frustumCulled = !b;
  }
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
function motionFrame(imm) {
  let b = motion.b;
  if (!b) return;
  let d = b.ax.d.clone(),
    dir = Math.abs(d.y) > 0.7 ? new Vector3(0, 0.15, 1) : d.multiplyScalar(d.x < 0 ? -1 : 1).add(new Vector3(0, 0.15, 0.45));
  if (b.mv.vue) dir.fromArray(b.mv.vue);
  flyTo(b.ax.o.clone(), b.radius * 1.15, dir.normalize());
  if (imm && cameraTween) cameraTween.t0 = -1e9;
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
    t: controls.target.clone(),
    p: camera.position.clone(),
  };
  Object.assign(motion, { on: true, ready: false, playing: false, quiz: null, card: null, b: null, mv: null });
  fadeOthers = false;
  for (let s of structures) s.hidden = false;
  undoStack.length = 0;
  $("#motion").hidden = false;
  $("#bar").hidden = true;
  $("#tools").hidden = true;
  $("#mvNote").textContent = "";
  $("#mvMain").textContent = "";
  updateHiddenChip();
  viewOffset = -1;
  try {
    let data = await motionLoad();
    motion.defs = data.mouvements;
    motion.lists = { ...data.listes, ...data.listesRegions };
    motion.zones = data.zones;
  } catch {
    toast("Les mouvements n'ont pas pu être chargés.");
    return leaveMotion();
  }
  if (!motion.on) return;
  motionMenuBuild(motion.zones);
  await shaderWarm("motion", motionMaterials().filter((m) => m !== aoS.dm), { motion: true });
  if (!motion.on) return;
  setMotionDefine(true);
  if (opts.quiz) motionQuizStart();
  else await motionSelect(opts.id || motion.defs[0].id);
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
  motion.ready = false;
  motion.playing = false;
  motion.card = null;
  for (let c of $("#mvList").querySelectorAll(".chip")) c.setAttribute("aria-pressed", c.dataset.id === id);
  motionMenu(false);
  let need = new Set(["skeletal", "muscular"]);
  for (let s of motionBones(mv)) need.add(layers[s.sys].key);
  let pending = layers.filter((r) => need.has(r.key) && r.state !== "on");
  if (pending.length) toast(`Chargement : ${pending.map((r) => r.fr).join(", ")}…`, 6e4);
  try {
    await Promise.all(layers.map((r) => setLayer(r, need.has(r.key))));
  } catch {
    toast("");
    return;
  }
  toast("");
  if (!motion.on || motion.mv !== mv) return;
  // The skinning of a chain takes a second or more on a phone, once per movement.
  if (mv.segments && !motion.cache.has(mv.id + ":" + chunks.length)) toast("Préparation du mouvement…", 6e4);
  await new Promise((r) => setTimeout(r, 30));
  // Left, or another movement picked, during the wait: nothing of this one may stay in the shaders.
  if (!motion.on || motion.mv !== mv) return toast("");
  let b;
  try {
    b = motionBuild(mv);
  } catch (e) {
    console.error("Mouvement", e);
    toast("Ce mouvement n'a pas pu être préparé.");
    return;
  }
  toast("");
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
  motion.playing = !opts.paused;
  motionPlayIcon();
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
  let t = motion.t + dt / MV_DURATION;
  motionSeek(t >= 1 ? 0 : t);
}
function motionPlayIcon() {
  let b = $("#mvPlay");
  if (!b) return;
  b.querySelector("use").setAttribute("href", motion.playing ? "#i-pause" : "#i-play");
  b.setAttribute("aria-label", motion.playing ? "Pause" : "Lecture");
  b.title = b.getAttribute("aria-label");
}
function sparkline(curve, peak) {
  let NS = "http://www.w3.org/2000/svg",
    s = document.createElementNS(NS, "svg"),
    pl = document.createElementNS(NS, "polyline"),
    z = document.createElementNS(NS, "line"),
    cur = document.createElementNS(NS, "line"),
    L0 = curve[0],
    y = (L) => 10 - (8 * (1 - L / L0)) / peak;
  s.setAttribute("viewBox", "0 0 60 20");
  s.setAttribute("class", "spark");
  s.setAttribute("aria-hidden", "true");
  z.setAttribute("x1", 0);
  z.setAttribute("x2", 60);
  z.setAttribute("y1", 10);
  z.setAttribute("y2", 10);
  z.setAttribute("class", "zero");
  pl.setAttribute("points", curve.map((L, j) => `${((j / (curve.length - 1)) * 60).toFixed(1)},${y(L).toFixed(1)}`).join(" "));
  cur.setAttribute("y1", 0);
  cur.setAttribute("y2", 20);
  cur.setAttribute("class", "cur");
  s.append(z, pl, cur);
  return s;
}
// Panel of the current movement: timeline with phases, angle, one row per listed muscle.
function motionPanel() {
  let b = motion.b,
    mv = b.mv,
    main = $("#mvMain");
  main.textContent = "";
  $("#mvPick").disabled = false;
  $("#mvTitle").textContent = mv.fr;
  $("#mvZone").textContent = mv.zone;
  $("#mvNote").textContent = mv.segments
    ? "Angles et longueurs calculés sur un modèle simplifié (axes fixes, longueur suivie le long du muscle)."
    : "Angles et raccourcissements calculés sur un modèle simplifié (axe fixe, muscle en ligne droite de l'origine à la terminaison).";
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
  let ang = createEl("b", "mvangle");
  ang.id = "mvAngle";
  tl.append(play, track, ang);
  main.append(tl);
  let rows = createEl("div", "mvrows");
  if (!b.muscles.length) rows.append(createEl("p", "hint", "Aucun muscle de ce mouvement n'est chargé."));
  // One row for the left and right muscles of a bilateral movement when both have the same role (or when the other one is in "aussi":
  // left out on one side to uncover a deep muscle).
  let other = (st) => st.id.replace(/[lr]$/, (e) => (e === "l" ? "r" : "l")),
    twin = (m, x) => x.st.n === m.st.n && x.role === m.role;
  b.rows = b.muscles.filter((m, i) => b.muscles.findIndex((x) => twin(m, x)) === i);
  // Prime movers first: on a phone only six rows show without scrolling.
  let rank = (m) => Object.keys(MV_ROLES).indexOf(m.role);
  b.rows.sort((x, y) => rank(x) - rank(y));
  for (let m of b.rows) {
    let r = createEl("button", "mvrow"),
      dot = createEl("span", "dot"),
      pair = b.muscles.filter((x) => twin(m, x)).length > 1 || (mv.bilateral && m.role !== "antagoniste" && mv.aussi?.includes(other(m.st))),
      nm = createEl("span", "mvname", mv.bilateral && !pair ? structureLabel(m.st) : displayName(m.st.n));
    dot.style.setProperty("--c", MV_COLORS[m.role]);
    nm.append(createEl("small", "", MV_ROLES[m.role] + (pair ? " \xB7 des deux côtés" : "")));
    m.elState = createEl("span", "mvstate");
    m.elPct = createEl("span", "mvpct");
    m.elSpark = sparkline(m.curve, m.peak);
    r.append(dot, nm, m.elState, m.elPct, m.elSpark);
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
  a.textContent = `${Math.round(deg)}${b.mv.unite || "\xB0"}`;
  a.title = `${b.mv.articulation} : ${a.textContent}`;
  if (document.activeElement !== seek) seek.value = Math.round(motion.t * 1000);
  for (let m of b.rows) {
    let p = Math.round(m.now * 100);
    if (m.elState.textContent !== m.state) {
      m.elState.textContent = m.state;
      m.elState.dataset.s = m.state === "maintient" ? "0" : m.state === "s'allonge" ? "-" : "+";
    }
    m.elPct.textContent = `${p > 0 ? "−" : p < 0 ? "+" : ""}${Math.abs(p)} %`;
    m.elPct.title = p >= 0 ? "Raccourcissement depuis le début du mouvement" : "Allongement depuis le début du mouvement";
    m.elSpark.querySelector(".cur").setAttribute("x1", (motion.t * 60).toFixed(1));
    m.elSpark.querySelector(".cur").setAttribute("x2", (motion.t * 60).toFixed(1));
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
// Menu of the movements: the title of the panel unfolds it, in place of the panel. One fold per body region (data.zones, in their
// order), one open at a time, so that forty movements stay within reach of a thumb.
function motionMenuBuild(zones) {
  let list = $("#mvList");
  list.textContent = "";
  for (let z of zones) {
    let defs = motion.defs.filter((d) => d.zone === z),
      fold = createEl("details"),
      head = createEl("summary", "", z),
      box = createEl("div", "mvzone");
    if (!defs.length) continue;
    fold.name = "mvzone";
    head.append(createEl("small", "", defs.length));
    for (let mv of defs) {
      let c = createEl("button", "chip", mv.fr);
      c.dataset.id = mv.id;
      c.onclick = () => motionSelect(mv.id);
      box.append(c);
    }
    fold.append(head, box);
    list.append(fold);
  }
  $("#mvPick").onclick = () => motionMenu($("#mvList").hidden);
}
function motionMenu(open) {
  let list = $("#mvList");
  list.hidden = !open;
  $("#mvPick").setAttribute("aria-expanded", open);
  if (open) {
    let c = list.querySelector("[aria-pressed=true]");
    for (let d of list.children) d.open = d.contains(c);
    c?.scrollIntoView({ block: "nearest" });
  }
  viewOffset = -1;
}
// Tap on the 3D view in the mode.
function motionTap(st) {
  if (!motion.ready) return;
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
  let P = new Float32Array(list.reduce((n, s) => n + s.v1 - s.v0, 0) * 3),
    box = unionBoxes(list),
    cell = 0.002,
    seen = new Set(),
    o = 0,
    swap = (i, j) => {
      for (let k = 0; k < 3; k++) [P[i * 3 + k], P[j * 3 + k]] = [P[j * 3 + k], P[i * 3 + k]];
    },
    split = (l, r, a) => {
      if (r - l < 8) return;
      let m = (l + r) >> 1;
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
      split(l, m, (a + 1) % 3);
      split(m + 1, r, (a + 1) % 3);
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
  for (let s of list)
    for (let v = s.v0 * 3, A = s.chunk.pos; v < s.v1 * 3; v += 3) {
      let k = (Math.floor((A[v] + 2) / cell) * 8192 + Math.floor((A[v + 1] + 2) / cell)) * 8192 + Math.floor((A[v + 2] + 2) / cell);
      if (seen.has(k)) continue;
      seen.add(k);
      for (let j = 0; j < 3; j++) P[o++] = A[v + j];
    }
  split(0, o / 3, 0);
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
function motionSkin(segs, bones, keep, still, taut = []) {
  let moving = segs.slice(1),
    box = unionBoxes(moving.flatMap((s) => [...s.bones])).expandByScalar(0.1),
    bends = (s) => layers[s.sys].key === "muscular" && s.box.intersectsBox(box),
    // The still bones all along the muscles that bend, not only near the joint: without its humerus, brachioradialis followed a finger.
    near = unionBoxes([...keep].filter(bends)).expandByScalar(0.03),
    owner = new Map();
  moving.forEach((s, i) => s.bones.forEach((b) => owner.set(b, i + 1)));
  let rides = new Map([...owner, ...motionNamed(still).map((s) => [s, 0]), ...moving.flatMap((s, i) => motionNamed(s.flesh).map((x) => [x, i + 1]))]);
  let trees = [boneTree(bones.filter((s) => !owner.has(s) && s.box.intersectsBox(near))), ...moving.map((s) => boneTree([...s.bones]))],
    // One chain per last segment: the frames from the fixed part to it, and the place of each segment in them.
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
  let skin = (st, arr) => {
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
function motionTouch(st, trees) {
  let P = st.chunk.pos,
    best = 1e9,
    out = null;
  for (let near of trees) {
    for (let v = st.v0; v < st.v1; v++) {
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
function motionEnds(mv, st, bones, trees, far) {
  let [org, ins] = ["origines", "terminaisons"].map((f, j) => {
    let e = mv[f] && mv[f][st.id],
      a = (fAt[st.id] || []).slice(j * 4, j * 4 + 3);
    if (e && e.os && !e.vers) return motionTouch(st, [boneTree([structById.get(e.os)])]);
    if (e) return (far[j] = motionEnd(e, bones));
    return a[0] != null ? new Vector3().fromArray(a) : null;
  });
  ins ||= motionTouch(st, trees.slice(1).reverse());
  return [org || muscleEnds(st, null, ins)[0], ins];
}
// Path of a muscle from its origin to its insertion, along its surface (shortest way over the mesh edges, a point kept every 6 mm or
// more): it bends with the tendon at each joint, so an extensor over the back of a joint lengthens, which a straight line would not
// show. Points {p, a, b, w} with their skinning. If the mesh is in several pieces, the way jumps between them.
function motionPath(st, [from, to], arr) {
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
      let [x, y, z] = [0, 1, 2].map((j) => Math.floor((P[(v + st.v0) * 3 + j] + 1.5) * 1e3 + (h & (1 << j) ? 0.5 : -0.5) * f));
      return (x * 32768 + y) * 32768 + z;
    };
  for (let i = st.i0; i < st.i1; i++) link(ix[i] - st.v0, ix[(i - st.i0) % 3 === 2 ? i - 2 : i + 1] - st.v0);
  // Seams, and the 0.4 mm step between flesh and tendon: vertices within half a millimetre are joined (cells of 1 mm).
  for (let v = 0; v < n; v++) if (!cells.has(cell(v, 0, 0))) cells.set(cell(v, 0, 0), v);
  for (let v = 0; v < n; v++) for (let h = 0; h < 8; h++) link(v, cells.get(cell(v, h, 1)) ?? v);
  let s = nearest(from),
    e = nearest(to),
    dist = new Float64Array(n).fill(Infinity),
    prev = new Int32Array(n).fill(-1),
    // Buckets of 0.25 mm stand for the priority queue.
    todo = [[s]];
  dist[s] = 0;
  let run = () => {
    for (let k = 0; k < todo.length; k++)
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
  };
  run();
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
  if (motion.quiz !== q || q.mv !== mv || !motion.ready) return;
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
  $("#mvPick").disabled = true;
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
function reviewRecord(n, right) {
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
  review = { on: false, queue: [], cur: null, sys: -1, loading: false, saved: null },
  reviewItems = null;
// English name → {n, sys} for everything that can be asked, sys being the layer to show.
function reviewIndex() {
  // Opened before data/index.json has arrived: nothing yet, and nothing to remember.
  if (!structures.length) return new Map();
  if (!reviewItems) {
    reviewItems = new Map();
    let add = (n, sys) => reviewItems.has(names[n][0]) || reviewItems.set(names[n][0], { n, sys });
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
function reviewDue() {
  return leitner
    .dueNames(reviewProgress, reviewToday())
    .map((en) => reviewIndex().get(en))
    .filter(Boolean);
}
function reviewFresh() {
  let j = $("#qTheme").value;
  return course && j !== "" ? reviewOfTheme(course.themes[+j]).filter((q) => !reviewCard(q.n)) : [];
}
function reviewLabel() {
  if (!atlasIndex) return;
  let due = reviewDue().length,
    fresh = Math.min(REVIEW_NEW, reviewFresh().length),
    some = `${fresh} nouvelle${fresh > 1 ? "s" : ""} du chapitre choisi`;
  $("#qReview b").textContent = `À revoir aujourd'hui (${due})`;
  $("#qReview small").textContent = due
    ? `${due > REVIEW_DUE ? `Par séances de ${REVIEW_DUE}` : "Les structures dont la révision est due"}${fresh ? `, puis ${some}.` : ". Choisissez un chapitre pour en ajouter de nouvelles."}`
    : fresh
      ? `Rien à revoir : ${some}.`
      : $("#qTheme").value === ""
        ? "Rien à revoir. Choisissez un chapitre pour découvrir de nouvelles structures."
        : "Rien à revoir, et tout ce chapitre a déjà été vu.";
  $("#qReview").disabled = !due && !fresh;
}
// Leaves whatever is running before a study mode (review, cases, mastery), a chapter quiz still loading included.
function studyEnter() {
  closeOverlays();
  leaveMotion();
  leaveBrain();
  quizAsk++;
  if (quizState.on) quitQuiz();
  else restoreQuizLayers();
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
  review.queue = [...reviewDue().slice(0, REVIEW_DUE).sort(byLayer), ...shuffle(reviewFresh()).slice(0, REVIEW_NEW).sort(byLayer)];
}
function reviewKind(q, shown = structures.some((s) => s.n === q.n)) {
  let kinds = [...(shown ? ["name", "find"] : []), ...(courseFiches.some((f) => f.k === q.n) ? ["fiche"] : [])],
    c = reviewCard(q.n);
  return kinds.length ? kinds[(c ? c[0] : 0) % kinds.length] : "";
}
function startReview() {
  studyEnter();
  Object.assign(review, { on: true, cur: null, sys: -1, loading: false, saved: studySave() });
  Object.assign(quizState, { on: true, mode: "name", th: null, cur: null, score: 0, total: 0, lock: true });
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
    left = reviewDue().length,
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

// ---- « Ma maîtrise »: progress per chapter (#progress), and a chapter seen in 3D with each structure painted by its level. Levels are told
// apart by a pattern as well as a colour, the same in the legend (index.html, .lv0 to .lv3) and on the model: plain grey never asked,
// orange stripes fragile, yellow dots in progress, green grid known; a touch gives the level in words. In the mode the chunks are drawn
// with one plain material (masteryMat) that reads the level from the attribute lvl (one byte per vertex, deleted on leaving) and only the
// structures of the chapter are shown (masteryKeep, a filter of isShown).
var MASTERY_LEVELS = ["Jamais vu", "Fragile", "En cours", "Acquis"],
  masteryKeep = null,
  masterySaved = null,
  masteryMaterial = null;
function masteryMat() {
  if (masteryMaterial) return masteryMaterial;
  let m = (masteryMaterial = new MeshPhongMaterial({ side: DoubleSide, shininess: 20, specular: 0x222222 }));
  m.onBeforeCompile = (t) => {
    // The pattern is laid on the screen (its step is a fraction of the height of the view), so that it stays readable at any zoom.
    t.vertexShader = t.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float lvl;\nvarying float vLvl;\nvarying vec4 vPat;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvLvl = lvl;\nvPat = vec4(gl_Position.x * projectionMatrix[1][1] / projectionMatrix[0][0], gl_Position.yzw);",
      );
    t.fragmentShader = t.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vLvl;\nvarying vec4 vPat;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
{
  vec2 p = vPat.xy / vPat.w * 45.0;
  if (vLvl < 0.5) diffuseColor.rgb = ${fG("#7d8894")};
  else if (vLvl < 1.5) diffuseColor.rgb = fract((p.x + p.y) * 0.6) < 0.45 ? ${fG("#5a1608")} : ${fG("#f26b3a")};
  else if (vLvl < 2.5) diffuseColor.rgb = length(fract(p * 0.8) - 0.5) < 0.27 ? ${fG("#4a3300")} : ${fG("#f2c14e")};
  else diffuseColor.rgb = min(fract(p.x * 0.7), fract(p.y * 0.7)) < 0.2 ? ${fG("#e9fff2")} : ${fG("#3aa874")};
}`,
      );
  };
  m.customProgramCacheKey = () => "maitrise1";
  return m;
}
// How many of these structures are at each level.
function masteryCount(items) {
  let c = [0, 0, 0, 0];
  for (let q of items) c[leitner.levelOf(reviewCard(q.n))]++;
  return c;
}
var masteryWords = (c) =>
  [`${c[3]} acquis`, `${c[2]} en cours`, `${c[1]} fragile${c[1] > 1 ? "s" : ""}`, `${c[0]} jamais vu${c[0] > 1 ? "s" : ""}`].join(" \xB7 ");
// Fills #progress (ui.js opens it): one row per chapter.
function masteryList() {
  let box = $("#progList"),
    group = "";
  box.textContent = "";
  $("#prExport").disabled = $("#prErase").disabled = !reviewProgress.size;
  if (!course) return;
  let seen = [...reviewProgress.keys()].filter((en) => reviewIndex().has(en)).length,
    due = reviewDue().length;
  $("#progSum").textContent = seen
    ? `${seen} structure${seen > 1 ? "s" : ""} déjà interrogée${seen > 1 ? "s" : ""}, ${due} à revoir aujourd'hui. Touchez un chapitre pour le voir en 3D.`
    : "Rien encore : répondez aux quiz Localiser, Nommer ou Fiches. Touchez un chapitre pour le voir en 3D.";
  for (let t of course.themes) {
    let items = reviewOfTheme(t);
    if (!items.length) continue;
    if (t.g !== group) box.append(createEl("h3", "", (group = t.g)));
    let c = masteryCount(items),
      b = createEl("button", "prow"),
      bar = createEl("span", "pbar");
    for (let k of [3, 2, 1, 0]) {
      if (!c[k]) continue;
      let s = createEl("span", "lv" + k);
      s.style.flexGrow = c[k];
      bar.append(s);
    }
    b.append(createEl("b", "", t.t), bar, createEl("small", "", masteryWords(c)));
    b.onclick = () => enterMastery(t);
    box.append(b);
  }
}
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
  a.href = URL.createObjectURL(new Blob([leitner.serialize(reviewProgress)], { type: "application/json" }));
  a.download = `atlas-progression-${new Date().toLocaleDateString("sv")}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}
async function progressImport(file) {
  let p = leitner.parse(await file.text().catch(() => ""), reviewToday());
  for (let en of p ? [...p.keys()] : []) reviewIndex().has(en) || p.delete(en);
  if (!p || !p.size) {
    toast("Ce fichier ne contient pas de progression de l'atlas.", 4e3);
    return;
  }
  leaveMastery();
  toast(`Progression importée (${p.size} structure${p.size > 1 ? "s" : ""}) et fusionnée avec celle de cet appareil.`, 4e3);
  reviewProgress = leitner.merge(reviewProgress, p);
  reviewSave.warned = false;
  reviewSave();
  masteryList();
}
function progressErase() {
  if (!confirm("Effacer toute votre progression sur cet appareil ? C'est définitif : exportez-la d'abord si vous voulez la garder.")) return;
  leaveMastery();
  reviewProgress = new Map();
  try {
    localStorage.removeItem(REVIEW_KEY);
  } catch {}
  masteryList();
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
async function startCases() {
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
  if (token === cases.token) caseMenu();
}
// Called by quitQuiz.
function casesEnd() {
  let s = cases.saved;
  cases.token++;
  Object.assign(cases, { on: false, deck: [], cur: null, targets: [], saved: null });
  caseKeep = null;
  $("#quiz").classList.remove("cas");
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
  ]);
  atlasIndex = i;
  facts = t;
  await addedMerge();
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
    if (!landmarksByStruct.has(s)) landmarksByStruct.set(s, []);
    landmarksByStruct.get(s).push(c);
  }
  let e = new Map();
  for (let n of structures) {
    let s = n.n + "|" + n.sys;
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
  for (let n of landmarks)
    searchEntries.push({
      n: n.n,
      sys: structures[n.t].sys,
      lm: n,
    });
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
    n.k = fold(names[n.n].join(" "));
  }
  searchEntries.sort((n, s) => n.f.localeCompare(s.f));
  buildLayerList();
  reviewLabel();
  window.atlas = {
    QUALITY: quality,
    renderer: renderer,
    CHUNKS: chunks,
    S: structures,
    SYS: layers,
    select: selectStructure,
    setSystem: setLayer,
    startQuiz: startQuiz,
    quiz: quizState,
    review: review,
    cases: cases,
    startExam: startExam,
    finishExam: finishExam,
    exam: examState,
    camera: camera,
    controls: controls,
    pick: pickStructure,
    p1: p1Log,
    get p1Busy() {
      return p1Busy || !!p1Q.length || twBusy;
    },
    p4: p4Move,
    fx: FX,
    motion: {
      get ready() {
        return motion.ready;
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
  try {
    await setLayer(layers[0], true);
    toast("Touchez une structure pour voir son nom.", 3500);
  } catch {}
}
main().catch((i) => {
  console.error(i);
  toast("Les donn\xE9es de l'atlas n'ont pas pu \xEAtre charg\xE9es. Rechargez la page.", 6e4);
});
