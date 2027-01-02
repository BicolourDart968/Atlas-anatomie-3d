import { C as Vector3 } from "../../vendor/three.bundle.js";
import { $, layers, names, structsByEnglishName, structures, toast } from "../coeur/etat.js";
import { caseKeep, setCaseKeep, topo } from "../coeur/modes.js";
import { onResize } from "../coeur/scene.js";
import { flyTo } from "../rendu/camera.js";
import { setHighlight } from "../rendu/surbrillance.js";
import { markAllChunksDirty } from "../coeur/visibilite.js";
import { setLayer } from "../geometrie/chargement.js";
import { deselect, hideStructures, showAllStructures } from "../explorer/selection.js";
import { reviewRecord, studyEnter, studyRestore, studySave } from "./revision.js";

// ---- « Coupes à dessiner » (topo.js and data/topo.json, fetched when the mode is opened ; the menu
// offers the mode only when the file is there): the sections of the examination of topographic
// anatomy, drawn in chalk. The mode has its own panel over the 3D view, which does not move meanwhile. Here: its way in and out, the link with
// the Leitner boxes, « Voir en 3D », which isolates on the model, on the right side, what the section crosses, and the same model beside the
// board (topoModel): the 3D view takes the left of the screen, or its top on a phone (class topo3d), filtered by caseKeep.
async function startTopo() {
  if (!structures.length) return toast("L'atlas se charge encore. Réessayez dans un instant.");
  studyEnter();
  deselect();
  let token = ++topo.token;
  try {
    topo.module ||= await import("../../topo.js");
    if (token !== topo.token) return;
    await topo.module.open({
      box: $("#topo"),
      record: (en, right) => structsByEnglishName.has(en) && reviewRecord(structsByEnglishName.get(en)[0].n, right, "topo"),
      view3d: (c) => topoIn3d(c).catch(() => toast("La vue 3D n'a pas pu être chargée.", 4e3)),
      model: topoModel,
      light: topoLight,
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
    setCaseKeep(null);
    studyRestore(topo.saved);
    topo.saved = null;
    $("#tools").hidden = $("#bar").hidden = true;
    return null;
  }
  topo.saved ||= studySave();
  topo.cur = c;
  let sts = topoStructures(c),
    need = new Set(sts.map((s) => s.sys));
  setCaseKeep(new Set(sts));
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

export { leaveTopo, startTopo, topoFly };
