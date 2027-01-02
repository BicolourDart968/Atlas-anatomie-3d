import { Xt as BufferAttribute, C as Vector3 } from "../../vendor/three.bundle.js";
import { $, chunks, layers, structures } from "../coeur/etat.js";
import { exploded, registerMode, setExploded } from "../coeur/modes.js";
import { requestRender } from "../coeur/scene.js";
import { unionBoxes } from "../rendu/camera.js";
import { highlightMaterial, materials } from "../rendu/materiaux.js";
import { glowSync } from "../rendu/surbrillance.js";
import { isShown } from "../coeur/visibilite.js";
import { explodeU } from "../rendu/deformations.js";

// ---- Exploded view: in isolation, the « Écarter » slider pushes each shown structure away from the centre of the shown set, along
// the line from that centre to its own, up to 1.5 times that distance (attribute xpo, uniform xpK, #define EXPLODE while the slider is above 0, so it costs nothing
// otherwise). Taps do not select meanwhile: the meshes are hit-tested where they rest. Hiding or showing anything puts it back to 0.
var explodeZero = null;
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
    setExploded(true);
  } else if (k === 0 && exploded) {
    for (let ch of chunks) {
      ch.geo.deleteAttribute("xpo");
      ch.mesh.frustumCulled = true;
    }
    glowSync();
    explodeDefine(false);
    setExploded(false);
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

// What the lower layers call here (see modes in coeur/modes.js).
registerMode({ explodeSet });

export { explodeSet };
