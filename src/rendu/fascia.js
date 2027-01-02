// ---- Material of the fascias.
import { Ve as DoubleSide } from "../../vendor/three.bundle.js";
import { jh, materials, withPlace } from "./materiaux.js";
import { addExplodeShader } from "./deformations.js";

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
