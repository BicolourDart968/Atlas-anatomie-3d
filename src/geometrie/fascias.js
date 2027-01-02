import { Xt as BufferAttribute, De as BufferGeometry, Mt as Color, ge as Mesh } from "../../vendor/three.bundle.js";
import { p2Fix, p2Gen } from "../../calculs.js";
import { canvas, requestRender } from "../coeur/scene.js";
import { createEl, layers, setChunksDirty, structById } from "../coeur/etat.js";
import { materials } from "../rendu/materiaux.js";
import { P7, fixRun, p1Done, p1Part, partRefs } from "./corrections.js";
import { fixAdd } from "./file-corrections.js";
import { buildChunk } from "./assemblage.js";
import { READY, loadLayer } from "./chargement.js";

// ---- Phase 2: fascias. Translucent connective-tissue veil, opacity slider and clicks that go through it, recalage of the fascia sheets
// against the real muscle surfaces (same ray structures and queue as phase 1), and the fascias the course needs that the model lacks.
// Fascia meshes are open sheets: against them the rays give crossing depths (p1Ray open = 2), not inside intervals.
// Veil material: ivory-champagne, 35 % by default; a light Fresnel term makes it fainter facing the camera and more opaque and pearly at
// grazing angles, so folds and septa stay readable. Drawn after the opaque layers, pulled forward against z-fighting on the muscles.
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
  setChunksDirty(true);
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

export { applyPhase2FasciaFixes, fasciaBuild, p2Open, p2Slider, p2Thru };
