import { Vt as Box3, Se as Sphere, C as Vector3 } from "../../vendor/three.bundle.js";
import {
  $,
  atlasIndex,
  createEl,
  fadeOthers,
  fold,
  groupPath,
  layers,
  names,
  selectedGroup,
  setFadeOthers,
  structures,
  toast,
} from "../coeur/etat.js";
import { camera, controls, requestRender } from "../coeur/scene.js";
import { flyTo, frameStructures, unionBoxes } from "../rendu/camera.js";
import { structureLabel } from "../rendu/materiaux.js";
import { markAllChunksDirty } from "../coeur/visibilite.js";
import { selectStructure, updateHiddenChip } from "./selection.js";
import { rlfLoad, rlfShow, rlfVol } from "./reliefs.js";
import { appendDescription, loadDescriptions, showFiche } from "./fiche.js";
import { groupCrumbs, groupMembers, openTogether } from "./groupes.js";

// ---- Places of data/recherche.json (carpal tunnel, arteries of the leg…): a text and the structures found there, on the left side. What is
// not of the place is faded, else it would hide it; placeFaded: until the sheet is closed or something else is searched.
var placeFaded = false;
function placeUnfade() {
  if (!placeFaded) return;
  placeFaded = false;
  if (!fadeOthers) return;
  setFadeOthers(false);
  $("#aFade").setAttribute("aria-pressed", false);
  markAllChunksDirty();
  updateHiddenChip();
}
async function selectPlace(p) {
  await openTogether(p.sts, { g: null, place: p });
  toast("");
  placeFaded ||= !fadeOthers;
  setFadeOthers(true);
  markAllChunksDirty();
  requestRender();
  $("#sheet").hidden = false;
  $("#sName").textContent = p.fr;
  $("#sSub").textContent = "";
  sheetActions(true);
  let o = $("#sheetBody");
  o.textContent = "";
  o.append(createEl("span", "chip", "R\xE9gion"));
  if (p.note) o.append(createEl("p", "", p.note));
  o.append(createEl("h3", "", `${p.note ? "Structures \xE0 voir" : "Structures principales"} (${p.sts.length})`));
  memberList(o, p.sts);
  placeFrame(p);
}
function placeFrame(p) {
  let all = unionBoxes(p.sts),
    box = p.frame && unionBoxes(p.frame);
  // A region: what its structures take up inside its box (the vessels go on beyond).
  if (p.box) box = new Box3(new Vector3(p.box[0], p.box[2], p.box[4]), new Vector3(p.box[1], p.box[3], p.box[5])).intersect(all);
  if (box.isEmpty()) box = all;
  let ball = box.getBoundingSphere(new Sphere());
  if (!p.relief) return flyTo(ball.center, Math.max(ball.radius, 0.03) * 1.2, new Vector3().fromArray(p.vue).normalize());
  // A hole of a bone: the point of its relief.
  let st = p.frame[0],
    now = selectedGroup;
  rlfLoad().then((m) => {
    let o = m.get(st.id),
      f = o && rlfVol(o, p.relief[1], st, st.side === 2 ? -1 : 1, m);
    if (selectedGroup !== now) return;
    if (f) rlfShow(p.fr, f.p, true, f.n);
    else frameStructures(st);
  });
}
// The structures of these English names, left side or median, without the muscle attachments; a muscle modelled by its heads gives them.
function namedStructures(list) {
  let out = [];
  for (let en of list) {
    let some = structures.filter((s) => s.side !== 2 && names[s.n][0] === en && layers[s.sys].key !== "insertions");
    if (!some.length) {
      let g = atlasIndex.groups.findIndex(([n]) => names[n][0] === en);
      if (g >= 0) some = groupMembers(g).filter((s) => s.side !== 2 && layers[s.sys].key !== "insertions");
    }
    if (!some.length) {
      let end = " of " + en.toLowerCase().replace(/ muscle$/, "");
      some = structures.filter((s) => {
        let n = names[s.n][0].toLowerCase().replace(/ muscle$/, "");
        return s.side !== 2 && layers[s.sys].key === "muscular" && n.endsWith(end) && /^(.* )?(head|part) of /.test(n);
      });
    }
    out.push(...some);
  }
  return [...new Set(out)];
}
// Seen from the side, a left+right group spans the whole chest: frame only the side facing the camera.
function frameGroup(members) {
  let d = camera.position.clone().sub(controls.target),
    near = d.x > 0 ? 1 : 2,
    one = members.filter((s) => s.side !== 3 - near);
  frameStructures(Math.abs(d.x) > Math.abs(d.z) && one.length ? one : members);
}
// The sheet's buttons for a structure or a group: no Masquer nor Autre côté for a group, Centrer becomes Cadrer.
function sheetActions(group) {
  $("#actions").hidden = false;
  $("#aHide").hidden = group;
  if (group) $("#aOther").hidden = true;
  $("#aIsolate").title = group ? "Masquer tout ce qui n'est pas dans le groupe" : "Masquer tout le reste";
  $("#aFocus").querySelector("span").textContent = group ? "Cadrer" : "Centrer";
  $("#aFocus").title = group ? "Cadrer le groupe" : "Centrer la vue sur cette structure";
  $("#aFade").setAttribute("aria-pressed", fadeOthers);
  updateHiddenChip();
}
function fillGroupSheet(g) {
  requestRender();
  let [en, fr, la] = names[atlasIndex.groups[g][0]],
    members = groupMembers(g);
  $("#sheet").hidden = false;
  $("#sheet").scrollTop = $("#sheetBody").scrollTop = 0;
  $("#sName").textContent = fr || en;
  let sub = $("#sSub");
  sub.textContent = "";
  if (la) sub.append(createEl("i", "", la), " \xB7 ");
  sub.append(fr ? en : "Nom fran\xE7ais indisponible");
  sheetActions(true);
  let o = $("#sheetBody");
  o.textContent = "";
  o.append(createEl("span", "chip", "Groupe"));
  let path = groupPath(g);
  if (path.length > 1) o.append(groupCrumbs(path.slice(0, -1)));
  let lays = [...new Set(members.map((s) => layers[s.sys]))];
  o.append(createEl("p", "gcount", `${members.length} structure${members.length > 1 ? "s" : ""} \xB7 ${lays.map((l) => l.fr).join(", ")}`));
  let box = createEl("div", "fiche"),
    desc = createEl("div");
  o.append(box, desc);
  showFiche(box, lays, en, "h3");
  Promise.all(lays.map((l) => loadDescriptions(l.desc || l.key))).then((all) => {
    let d = all.map((x) => x[en]).find(Boolean);
    if (d && selectedGroup && selectedGroup.g === g) appendDescription(desc, d);
  });
  o.append(createEl("h3", "", `Structures incluses (${members.length})`));
  memberList(o, members);
}
function memberList(o, members) {
  let list = createEl("div", "glist"),
    rows = members
      .map((st) => {
        let b = createEl("button", "gitem", structureLabel(st));
        b.append(createEl("small", "", layers[st.sys].fr));
        b.dataset.k = fold(structureLabel(st) + " " + names[st.n].join(" "));
        b.onclick = () => selectStructure(st, { focus: true });
        return b;
      })
      .sort((a, b) => a.textContent.localeCompare(b.textContent, "fr"));
  if (rows.length > 12) {
    let q = createEl("input", "gfilter");
    q.type = "search";
    q.placeholder = "Filtrer la liste\u2026";
    q.setAttribute("aria-label", "Filtrer les structures du groupe");
    q.oninput = () => {
      let w = fold(q.value.trim()).split(/\s+/).filter(Boolean);
      for (let b of rows) b.hidden = !w.every((x) => b.dataset.k.includes(x));
    };
    o.append(q);
  }
  list.append(...rows);
  o.append(list);
}

// What other files change here (an import is read-only).
function setPlaceFaded(v) {
  return (placeFaded = v);
}

export { fillGroupSheet, frameGroup, namedStructures, placeFrame, placeUnfade, selectPlace, setPlaceFaded, sheetActions };
