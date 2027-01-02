import { $, atlasIndex, createEl, isFemale, layers, setMarkedLandmark, structures, toast } from "../coeur/etat.js";
import { brainKeep, brainSaved, modes } from "../coeur/modes.js";
import { landmarkMarker } from "../coeur/scene.js";
import { displayName } from "../rendu/materiaux.js";
import { setHighlight } from "../rendu/surbrillance.js";
import { setLayer } from "../geometrie/chargement.js";
import { fillGroupSheet, frameGroup } from "./lieux.js";

// ---- Groups of the hierarchy (atlasIndex.groups) as one selection. A group stands for every structure below it, in every layer but
// the region and reference outlines. Selecting one loads the layers it needs (as selectStructure does), highlights its shown
// structures (setHighlight with a group), frames them and opens a group sheet: names, path (clickable, like the breadcrumbs of a
// structure sheet), description, count and the list of its structures, each opening its own sheet. The sheet's buttons isolate the
// group (through hideStructures, so Annuler works), fade the rest (fadeOthers, through isSelectedPart), frame it, and « Réafficher »
// brings back what the last isolation hid (lastIsolation, one batch of undoStack; also after isolating a structure). A group with no
// structure is never offered.
var groupMembersCache = null;
var lastIsolation = null;
function groupMembers(g) {
  if (!groupMembersCache) {
    let G = atlasIndex.groups;
    groupMembersCache = G.map(() => []);
    for (let st of structures) {
      if (/^(regions|reference)$/.test(layers[st.sys].key)) continue;
      for (let k = st.grp; k >= 0; k = G[k][1]) groupMembersCache[k].push(st);
    }
  }
  return groupMembersCache[g];
}
// Breadcrumbs: the closest five levels, each a button that selects its group.
function groupCrumbs(path) {
  let p = createEl("p", "crumbs");
  path.slice(-5).forEach((k, j) => {
    if (j) p.append(" \u203A ");
    let b = createEl("button", "", displayName(atlasIndex.groups[k][0]));
    b.title = "Sélectionner tout le groupe";
    b.onclick = () => selectGroup(k, { focus: true });
    p.append(b);
  });
  return p;
}
async function selectGroup(g, opts = {}) {
  let members = groupMembers(g);
  if (!members.length) return;
  await openTogether(members, { g });
  fillGroupSheet(g);
  if (opts.focus) frameGroup(members);
}
// Several structures chosen together: their layers opened, all of them lit. what goes into selectedGroup.
async function openTogether(members, what) {
  if (members.every(isFemale)) {
    if (!brainSaved?.female && !(await modes.toggleFemale())) return;
    members.forEach(modes.studyAdd);
  } else if (brainKeep && !members.every((s) => brainKeep.has(s) || modes.studyAdd(s))) modes.leaveBrain();
  let sys = new Set(members.map((s) => s.sys)),
    need = [...sys].map((k) => layers[k]).filter((l) => !l.on || l.state !== "on");
  if (need.length) {
    toast(`Chargement : ${need.map((l) => l.fr).join(", ")}\u2026`, 6e4);
    try {
      await Promise.all(need.map((l) => setLayer(l, true)));
    } catch {
      return; // loadLayer has said it, and its message must stay
    }
    toast("");
  }
  setMarkedLandmark(null);
  landmarkMarker.visible = false;
  $("#mark").hidden = true;
  setHighlight(null, { ...what, members: new Set(members), sys });
}

// What other files change here (an import is read-only).
function setLastIsolation(v) {
  return (lastIsolation = v);
}

export { groupCrumbs, groupMembers, lastIsolation, openTogether, selectGroup, setLastIsolation };
