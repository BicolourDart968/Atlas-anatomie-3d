// ---- What is drawn and what can be touched, from the selection, « Estomper », the exam and the mode that is on.
import { chunks, examState, fadeOthers, layers, selected, selectedGroup, setChunksDirty } from "./etat.js";
import { brainKeep, caseKeep, masteryKeep, motionKeep } from "./modes.js";
import { requestRender } from "./scene.js";

var isShown = (i) =>
    examState.on ? examState.show.has(i) : !i.hidden && (!i.veil || isSelectedPart(i)) && (!brainKeep || brainKeep.has(i)) && (!motionKeep || motionKeep.has(i)) && (!masteryKeep || masteryKeep.has(i)) && (!caseKeep || caseKeep.has(i)),
  // The selection is one structure (selected) or one group (selectedGroup, see "Groups"); fading keeps it and its layers.
  isSelectedPart = (i) => i === selected || (!!selectedGroup && selectedGroup.members.has(i)),
  isSelectedLayer = (k) => (selected ? selected.sys === k : !!selectedGroup && selectedGroup.sys.has(k)),
  fadeActive = () => !examState.on && fadeOthers && (!!selected || !!selectedGroup),
  isGhosted = (i) => !examState.on && !isSelectedPart(i) && (fadeActive() || layers[i.sys].xray),
  isPickable = (i) => isShown(i) && !(fadeActive() && !brainKeep && !isSelectedPart(i) && !isSelectedLayer(i.sys) && i.sys !== 0);
function markChunkDirty(i) {
  if (i.chunk) {
    i.chunk.dirty = true;
    setChunksDirty(true);
    requestRender();
  }
}
function markAllChunksDirty() {
  for (let i of chunks) i.dirty = true;
  setChunksDirty(true);
  requestRender();
}
var veilsShown = () => (selected ? [selected] : selectedGroup ? [...selectedGroup.members] : []).filter((s) => s.veil);

export { fadeActive, isGhosted, isPickable, isSelectedLayer, isSelectedPart, isShown, markAllChunksDirty, markChunkDirty, veilsShown };
