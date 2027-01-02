import { C as Vector3 } from "../../vendor/three.bundle.js";
import { $, LAYER_COLORS, createEl, layers, structById, structures, toast } from "../coeur/etat.js";
import { modes, registerMode } from "../coeur/modes.js";
import { camera, cameraTween, controls } from "../coeur/scene.js";
import { camGo } from "../rendu/camera.js";
import { markAllChunksDirty } from "../coeur/visibilite.js";
import { p2Slider } from "../geometrie/fascias.js";
import { setLayer } from "../geometrie/chargement.js";
import { updateHiddenChip } from "./selection.js";

// ---- Toast, overlays and the layer list.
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
  modes.studyEnter(); // a mode gives back the layers and the view it had borrowed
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
      if (v) modes.leaveBrain();
      setLayer(t, v, true).catch(() => {});
    };
    t.input = a;
    t.bar = createEl("span", "bar");
    e.append(n, s, o, a, t.bar);
    if (t.key === "fascia") p2Slider(e);
    if (t.key !== "female") i.append(e); // opened by its mode only
  }
}

// What the lower layers call here (see modes in coeur/modes.js).
registerMode({ resumeKeep });

export { buildLayerList, closeOverlays, resumeKeep, resumeLayers, resumeRead, resumeView, toggleOverlay };
