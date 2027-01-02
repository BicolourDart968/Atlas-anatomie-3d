// ---- Shaders that move the vertices: a movement being played (MOTION) and the exploded view (EXPLODE).

var explodeU = { xpK: { value: 0 } };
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
var MV_SLOTS = 24,
  MV_FRAMES = 48;
var motionU = { mvM: { value: new Float32Array(MV_FRAMES * 12) }, mvC: { value: new Float32Array(MV_SLOTS * 4) } };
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

export { MV_FRAMES, MV_SLOTS, addExplodeShader, addMotionShader, explodeU, motionU };
