import { De as BufferGeometry, xn as Group, ge as Mesh } from "../../vendor/three.bundle.js";
import { requestRender, scene } from "../coeur/scene.js";
import { setChunksDirty, setSelected, setSelectedGroup } from "../coeur/etat.js";
import { highlightMaterial } from "./materiaux.js";
import { isShown, markChunkDirty, veilsShown } from "../coeur/visibilite.js";
import { showView } from "./vue-loin.js";

// ---- Visibility and chunks: highlight of the selection (setHighlight), triangle list of a chunk (rebuildChunkIndex).
// Veils (st.veil, atlasIndex.snc.veils: dura and arachnoid of the head, cisterns) would hide all they wrap: drawn only while selected, alone
// or with their group, never asked in a quiz.
var highlightGroup = new Group();
scene.add(highlightGroup);
// group: a selectedGroup to highlight instead of a structure (its shown members); without it a group selection ends.
function setHighlight(i, group = null) {
  let veils = veilsShown();
  setSelected(i);
  setSelectedGroup(group);
  for (let s of new Set([...veils, ...veilsShown()])) markChunkDirty(s);
  highlightGroup.clear();
  if (i && i.meshes.length) highlightGroup.add(glowOf(i));
  if (group) for (let s of group.members) if (s.meshes.length && isShown(s)) highlightGroup.add(glowOf(s));
  glowSync();
  setChunksDirty(true);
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

export { glowSync, rebuildChunkIndex, setHighlight };
