// Tissues of the viscera: which tissue and colour each organ has, and the shader of their material (materials.organ in app.js). The models
// have neither texture nor unwrapping: the grain comes from two small noise textures in three dimensions (job « tissus » of calculs.js), read
// at a place in millimetres. For a solid organ it is the place in the body; for a hollow one (gut, ducts) the distance along its axis and the
// two coordinates across it (organField), so that the fibres follow every loop. No seam, no stretching, three reads per pixel.

// One line per tissue. Lengths in mm: [period along the axis, period across, relief, contrast] for the two scales of grain, then the lobules
// [size, relief, contrast of the grooves]. gloss, tight: strength and sharpness of the wet lights; rim: pale edge of a serous membrane;
// vein: thin vessels under the surface. On a solid organ, along is the vertical.
const TISSUES = {
  plain: { a: [40, 40, 0, 0], b: [90, 90, 0, 0], l: [20, 0, 0], gloss: 0.12, tight: 40, rim: 0, vein: 0 },
  // Serosa of the small intestine: fine rings round the gut, a long silky grain over them.
  gut: { a: [17, 47, 0.06, 0.34], b: [150, 19, 0.08, 0.36], l: [7, 0, 0], gloss: 1, tight: 70, rim: 0.3, vein: 0.3 },
  colon: { a: [9, 90, 0.05, 0.5], b: [120, 30, 0.1, 0.3], l: [9, 0, 0], gloss: 0.75, tight: 60, rim: 0.22, vein: 0.25 },
  taenia: { a: [90, 5, 0.05, 0.4], b: [160, 14, 0.05, 0.25], l: [8, 0, 0], gloss: 0.7, tight: 60, rim: 0.2, vein: 0 },
  stomach: { a: [170, 9, 0.06, 0.5], b: [260, 30, 0.14, 0.4], l: [9, 0, 0], gloss: 0.8, tight: 70, rim: 0.25, vein: 0.3 },
  liver: { a: [23, 23, 0.05, 0.3], b: [80, 80, 0.16, 0.34], l: [6, 0.008, 0.1], gloss: 0.8, tight: 90, rim: 0.14, vein: 0 },
  kidney: { a: [19, 19, 0.06, 0.36], b: [61, 61, 0.3, 0.4], l: [37, 0.16, 0.34], gloss: 0.95, tight: 80, rim: 0.2, vein: 0.6 },
  spleen: { a: [17, 17, 0.05, 0.3], b: [57, 57, 0.24, 0.38], l: [8, 0.02, 0.16], gloss: 0.7, tight: 80, rim: 0.22, vein: 0 },
  lung: { a: [6, 6, 0.05, 0.3], b: [60, 60, 0.1, 0.26], l: [26, 0.22, 0.5], gloss: 0.42, tight: 45, rim: 0.3, vein: 0.35 },
  fat: { a: [8, 8, 0.09, 0.4], b: [34, 34, 0.35, 0.45], l: [17, 0.3, 0.5], gloss: 0.7, tight: 55, rim: 0.12, vein: 0.3 },
  gland: { a: [6, 6, 0.04, 0.24], b: [40, 40, 0.1, 0.2], l: [10, 0.2, 0.6], gloss: 0.45, tight: 50, rim: 0.12, vein: 0.2 },
  flesh: { a: [90, 7, 0.06, 0.55], b: [130, 24, 0.12, 0.4], l: [9, 0, 0], gloss: 0.6, tight: 60, rim: 0.12, vein: 0 },
  mucosa: { a: [6, 6, 0.03, 0.2], b: [40, 40, 0.1, 0.25], l: [5, 0.07, 0.35], gloss: 0.75, tight: 70, rim: 0.15, vein: 0.25 },
  duct: { a: [60, 5, 0.03, 0.3], b: [60, 20, 0.05, 0.2], l: [6, 0, 0], gloss: 0.7, tight: 60, rim: 0.15, vein: 0 },
  airway: { a: [12, 12, 0.03, 0.25], b: [50, 50, 0.06, 0.2], l: [9, 0, 0], gloss: 0.6, tight: 60, rim: 0.2, vein: 0.25 },
  capsule: { a: [21, 21, 0.04, 0.2], b: [50, 50, 0.06, 0.18], l: [9, 0, 0], gloss: 0.7, tight: 80, rim: 0.2, vein: 0.5 },
};
const KEYS = Object.keys(TISSUES);

// [names (English, as in data/index.json), tissue, colour]. First line that fits; a structure that fits none keeps the colour of its model.
const ORGANS = [
  [/^Jejunum|^Duodenum/, "gut", "#d9857a"],
  [/^(Ascending|Transverse|Descending|Sigmoid) colon|^Vermiform appendix|^Rectum|^Anal canal/, "colon", "#c9695c"],
  [/taenia$/, "taenia", "#dc9a8b"],
  [/^Stomach/, "stomach", "#d2786a"],
  [/^Liver|segment of liver \(/, "liver", "#944333"],
  [/^Gallbladder/, "capsule", "#6f8c33"],
  [/^Bile duct/, "duct", "#7f9440"],
  [/^Kidney/, "kidney", "#9a4a3c"],
  [/^Renal pelvis|^Ureter/, "duct", "#dcb98c"],
  [/^Urethra|^Female urethra/, "duct", "#d9a58c"],
  [/^Spleen/, "spleen", "#7d3540"],
  [/lobe of (left|right) lung/, "lung", "#d69c98"],
  [/omentum$|^Meso|^Broad ligament/, "fat", "#e5a94e"],
  [/^Pancreas/, "gland", "#dfa26c"],
  [/^Suprarenal gland/, "gland", "#d89a4a"],
  [/^Thyroid gland/, "gland", "#a8483c"],
  [/parathyroid/, "gland", "#c98a4b"],
  [/lobe of thymus|(parotid|Parotid|Submandibular|Sublingual) gland|^Seminal gland/, "gland", "#d99a72"],
  [/^Prostate|^Greater vestibular gland/, "gland", "#c07a64"],
  [/hypophysis|^Pineal gland|tonsil/, "gland", "#c47a66"],
  [/duct\b|^Ductus/, "duct", "#d9ae86"],
  [/^Oesophagus|pharynx$/, "flesh", "#b9584b"],
  [/^Tongue|[Ss]oft palate|^Uvula of palate|^Gingiva|^Mucosa/, "mucosa", "#cf7a74"],
  [/^Trachea|bronch|^Epiglottis/, "airway", "#d9c3b0"],
  [/^Urinary bladder/, "capsule", "#cf8a78"],
  [/^Testis|^Epididymis|^Ovary/, "capsule", "#d9a394"],
  [/penis|clitoris|vestibule/, "capsule", "#b86a66"],
  [/^(Fundus|Body|Isthmus|Cervix) of uterus|uterine tube$|^Vagina/, "flesh", "#c87468"],
  [/^(Left|Right) (ventricle|atrium)|papillary muscle/, "flesh", "#a13a2e"],
  [/leaflet/, "capsule", "#e2cfc0"],
];
// A little apart, so that two neighbours are told from each other: segments of the liver, lobes of the lungs, chambers of the heart.
const APART = [/\((I|IV|VII)\)$/, /\((II|V)\)$/, /\((III|VIII)\)$/, /^Middle lobe|^Inferior lobe of left|atrium$/];
const SHADES = [0.9, 1.1, 1, 0.92];
const LAYERS = /^(visceral|heart|lymphoid|female)$/;
export const isOrganLayer = (key) => LAYERS.test(key);
// { tissue: number from 1 on, colour: "#rrggbb" or null, shade } of a structure of these layers.
export function tissueOf(english) {
  let o = ORGANS.find(([name]) => name.test(english)),
    k = APART.findIndex((name) => name.test(english));
  return { tissue: KEYS.indexOf(o ? o[1] : "plain"), colour: o ? o[2] : null, shade: k < 0 ? 1 : SHADES[k] };
}

const f = (x) => (+x).toFixed(5),
  TABLE = KEYS.flatMap((k) => {
    let { a, b, l, gloss, tight, rim, vein } = TISSUES[k];
    return [
      [1 / a[0], 1 / a[1], a[2], a[3]],
      [1 / b[0], 1 / b[1], b[2], b[3]],
      [1 / l[0], l[1], l[2], gloss],
      [tight, rim, vein, 0],
    ].map((v) => `vec4(${v.map(f).join(", ")})`);
  });
// The patches of the shader: [stage, text of three.js, what replaces it].
export const ORGAN_SHADER = [
  [
    "vertexShader",
    "#include <common>",
    `#include <common>
const vec4 TISSUE[${TABLE.length}] = vec4[${TABLE.length}](${TABLE.join(", ")});
varying highp vec3 vAt;
varying float vHollow;
flat varying highp vec4 tA, tB, tL, tW;`,
  ],
  [
    "vertexShader",
    "#include <begin_vertex>",
    `#include <begin_vertex>
int tissue = int(vx.x >> 28) * 4;
tA = TISSUE[tissue]; tB = TISSUE[tissue + 1]; tL = TISSUE[tissue + 2]; tW = TISSUE[tissue + 3];
vHollow = float(vx.y >> 24) / 127.5 - 1.0;
// place.w is zero on a solid organ: see organField.
vAt = place.w > 0.0 ? vec3(place.w * 0.1, unpackSnorm2x16(vx.z) * 125.0) : transformed.yxz * 1000.0;`,
  ],
  [
    "fragmentShader",
    "#include <common>",
    `#include <common>
uniform mediump sampler3D tisA, tisB;
varying highp vec3 vAt;
varying float vHollow;
flat varying highp vec4 tA, tB, tL, tW;
vec2 orgSlope;
float orgCrest;
// Wet lights: a tight patch with a clear edge, which the relief breaks into streaks, in a faint wider sheen.
vec3 orgWet(vec3 L, vec3 C, vec3 V, vec3 N) {
  float nh = clamp(dot(N, normalize(L + V)), 0.0, 1.0) * step(0.0, dot(N, L)), p = pow(nh, tW.x);
  return C * tL.w * (0.3 * smoothstep(0.35, 0.8, p) * (0.55 + 0.45 * orgCrest) + 0.05 * p + 0.02 * pow(nh, 9.0));
}`,
  ],
  [
    "fragmentShader",
    "#include <color_fragment>",
    `#include <color_fragment>
  {
    highp vec3 dx = dFdx(vAt), dy = dFdy(vAt);
    vec4 a = texture(tisA, vAt * tA.xyy), b = texture(tisA, vAt * tB.xyy + 0.37), l = texture(tisB, vAt * tL.x + (b.xyz - 0.5) * 0.5);
    vec3 ga = (a.xyz * 2.0 - 1.0) * tA.xyy * tA.z, gb = (b.xyz * 2.0 - 1.0) * tB.xyy * tB.z, gl = (l.xyz * 2.0 - 1.0) * tL.x * tL.y;
    highp vec3 g = (ga * 8.0 + gb * 8.0 + gl * 8.0);
    orgSlope = vec2(dot(g, dx), dot(g, dy)) * 1e-3;
    orgCrest = clamp(a.w * 0.6 + b.w * 0.4 + (l.w - 0.6) * tL.z, 0.0, 1.0);
    vec3 c = diffuseColor.rgb, deep = c * c / max(max(c.r, max(c.g, c.b)), 1e-3);
    float k = 1.0 + (a.w - 0.5) * tA.w * 1.5 + (b.w - 0.5) * tB.w * 1.5;
    c = mix(deep * 0.75, c, clamp(0.5 + 0.5 * k, 0.0, 1.0)) * (0.35 + 0.65 * k);
    c = mix(c, deep * 0.62, tL.z * (1.0 - smoothstep(0.0, 0.5, l.w)));
    // Hollows darker and redder, crests paler.
    c = mix(c, deep * 0.5, 0.75 * clamp(vHollow, 0.0, 1.0)) * (1.0 - 0.16 * min(vHollow, 0.0));
    float vein = smoothstep(0.045, 0.0, abs(b.w - 0.5)) * smoothstep(0.35, 0.6, a.w);
    diffuseColor.rgb = mix(c, c * vec3(0.72, 0.3, 0.27), tW.z * vein);
  }`,
  ],
  [
    "fragmentShader",
    "#include <normal_fragment_maps>",
    `#include <normal_fragment_maps>
  {
    highp vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition), r1 = cross(py, normal), r2 = cross(normal, px);
    highp float det = dot(px, r1);
    float facing = abs(dot(normal, normalize(vViewPosition)));
    normal = normalize(abs(det) * normal - sign(det) * smoothstep(0.05, 0.4, facing) * (orgSlope.x * r1 + orgSlope.y * r2));
    diffuseColor.rgb *= mix(0.62, 1.0, smoothstep(0.0, 0.6, facing));
  }`,
  ],
  [
    "fragmentShader",
    "#include <opaque_fragment>",
    `  {
    // The shadow side of a living tissue keeps its colour: light goes through it.
    float lum = dot(reflectedLight.directDiffuse, vec3(0.3333)) / (dot(diffuseColor.rgb, vec3(0.3333)) + 1e-3);
    outgoingLight += diffuseColor.rgb * vec3(0.3, 0.1, 0.07) * (1.0 - smoothstep(0.0, 0.4, lum));
    vec3 V = normalize(vViewPosition), wet = vec3(0.0);
    #if NUM_DIR_LIGHTS > 0
    wet += orgWet(directionalLights[0].direction, directionalLights[0].color, V, normal);
    #endif
    #if NUM_DIR_LIGHTS > 1
    wet += orgWet(directionalLights[1].direction, directionalLights[1].color, V, normal) * 0.6;
    #endif
    float edge = 1.0 - abs(dot(normal, V));
    outgoingLight += wet + mix(diffuseColor.rgb, vec3(1.0), 0.35) * tW.y * edge * edge * edge * 0.5;
  }
#include <opaque_fragment>`,
  ],
];
