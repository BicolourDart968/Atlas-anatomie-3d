import {
  Mt as Color,
  Ve as DoubleSide,
  ec as DRACOLoader,
  yn as FrontSide,
  Qa as GLTFLoader,
  Fa as MeshPhongMaterial,
  _i as MeshStandardMaterial,
} from "../../vendor/three.bundle.js";
import { packVertices, PLACE } from "../../calculs.js";
import * as ouvriers from "../../ouvriers.js";
import { isLite, nearMaterial, xrayMaterial } from "../coeur/scene.js";
import { FXU } from "./reglages.js";
import { boneMat } from "./os.js";
import { addExplodeShader, addMotionShader } from "./deformations.js";
import { SIDE_NAMES, names } from "../coeur/etat.js";
import { fibTex } from "./fibres.js";

var backFront = new Set(); // meshes drawn without back faces, during a frame in motion

// ---- Loaders and materials: glTF/Draco, the muscle fibre shader (withFibreShader), plain, bone, highlight and x-ray materials.
var dracoLoader = new DRACOLoader().setDecoderPath("draco/");
dracoLoader.setDecoderConfig({
  type: "js",
});
ouvriers.warm();
dracoLoader.setWorkerLimit(Math.min(4, Math.max(2, (navigator.hardwareConcurrency || 2) >> 1))); // each takes tens of MB
var gltfLoader = new GLTFLoader().setDRACOLoader(dracoLoader),
  displayName = (i) => names[i][1] || names[i][0],
  structureLabel = (i) => displayName(i.n) + (i.side ? ` (${SIDE_NAMES[i.side]})` : "");
var fT = fibTex(),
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
        .replace(
          "#include <common>",
          "#include <common>\nvarying float vGloss;\n#define GLOSS min(vGloss, 1.0)\n#define SHEEN clamp(vGloss - 1.0, 0.0, 1.0)",
        )
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
  float facing = abs(dot(normal, normalize(vViewPosition)));
  diffuseColor.rgb *= mix(mix(0.6, 0.86, GLOSS), 1.0, smoothstep(0.0, 0.65, facing));`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          "#include <roughnessmap_fragment>\n  roughnessFactor = mix(mix(roughnessFactor, 0.3, GLOSS), 0.27, SHEEN);",
        )
        .replace(
          "#include <lights_physical_fragment>",
          "#include <lights_physical_fragment>\n  material.specularColor = mix(material.specularColor, vec3(0.16), SHEEN);",
        )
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
// New values of the vertices v0..v1 of a chunk, for the card (packVertices).
function chunkWrite(c, v0, v1, src, at) {
  packVertices(c, v0, v1, src, at);
  if (src.pos || src.fib || src.bo) c.geo.attributes.place.needsUpdate = true;
  if (Object.keys(src).some((k) => k !== "pos")) c.geo.attributes.vx.needsUpdate = true;
}

export {
  backFront,
  chunkMaterials,
  chunkWrite,
  displayName,
  fG,
  fT,
  gltfLoader,
  highlightMaterial,
  jh,
  materials,
  structureLabel,
  withPlace,
};
