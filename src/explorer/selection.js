import {
  $,
  examState,
  fadeOthers,
  isFemale,
  layers,
  selected,
  selectedGroup,
  setMarkedLandmark,
  structures,
  toast,
  undoStack,
} from "../coeur/etat.js";
import { brainKeep, brainSaved, cut, modes, motion, quizState, registerMode } from "../coeur/modes.js";
import { landmarkMarker, requestRender } from "../coeur/scene.js";
import { frameStructures } from "../rendu/camera.js";
import { setHighlight } from "../rendu/surbrillance.js";
import { markChunkDirty } from "../coeur/visibilite.js";
import { setLayer } from "../geometrie/chargement.js";
import { rlfOs } from "./reliefs.js";
import { fillSheet } from "./fiche.js";
import { lastIsolation } from "./groupes.js";
import { placeUnfade } from "./lieux.js";

// ---- Hiding, undo and selection (hideStructures, showStructures, deselect, selectStructure).
var FADE_MARK = [];
function updateHiddenChip() {
  for (let k; !fadeOthers && (k = undoStack.indexOf(FADE_MARK)) >= 0;) undoStack.splice(k, 1);
  modes.lobeSync();
  let i = structures.reduce((e, n) => e + (n.hidden && (!brainKeep || brainKeep.has(n)) ? 1 : 0), 0),
    t = $("#hiddenChip");
  t.hidden = !i || quizState.on;
  t.textContent = `Tout r\xE9afficher (${i})`;
  $("#tUndo").disabled = !undoStack.length;
  $("#aShowAround").hidden = !lastIsolation || !undoStack.includes(lastIsolation);
  $("#explode").hidden = t.hidden || examState.on || motion.on || !!cut;
  $("#cutBar").hidden = !cut || quizState.on;
  if (i !== explodeCount) {
    explodeCount = i;
    modes.explodeSet(0);
  }
}
function hideStructures(i) {
  let t = i.filter((e) => !e.hidden && !e.veil);
  if (selected && selected.veil && i.includes(selected)) deselect(); // a veil closes with its sheet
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
  placeUnfade();
  setMarkedLandmark(null);
  landmarkMarker.visible = false;
  $("#mark").hidden = true;
  setHighlight(null);
  $("#sheet").hidden = true;
  requestRender();
}
async function selectStructure(i, t = {}) {
  if (isFemale(i)) {
    if (!brainSaved?.female && !(await modes.toggleFemale())) return;
    modes.studyAdd(i);
  } else if (brainKeep && !brainKeep.has(i) && !modes.studyAdd(i)) modes.leaveBrain();
  let e = layers[i.sys];
  if (!e.on || e.state !== "on") {
    toast(`Chargement : ${e.fr}\u2026`, 6e4);
    try {
      await setLayer(e, true, true);
    } catch {
      return; // loadLayer has said it, and its message must stay
    }
    toast("");
  }
  if (i.hidden) {
    i.hidden = false;
    updateHiddenChip();
  }
  setMarkedLandmark(null);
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
var explodeCount = -1;

// What the lower layers call here (see modes in coeur/modes.js).
registerMode({ deselect });

export { FADE_MARK, deselect, hideStructures, selectStructure, showAllStructures, showStructures, updateHiddenChip };
