import { Ee as Plane, Se as Sphere, He as Texture, C as Vector3 } from "../../vendor/three.bundle.js";
import {
  $,
  atlasIndex,
  createEl,
  examState,
  fadeOthers,
  layers,
  names,
  selected,
  selectedGroup,
  setFadeOthers,
  structById,
  structures,
  toast,
  undoStack,
} from "../coeur/etat.js";
import { brainKeep, brainSaved, masteryKeep, modes, motion, quizState, registerMode, setBrainKeep, setBrainSaved } from "../coeur/modes.js";
import { camera, cameraTween, controls } from "../coeur/scene.js";
import { camGo, flyTo, unionBoxes } from "../rendu/camera.js";
import { highlightMaterial, materials } from "../rendu/materiaux.js";
import { shaderWarm } from "../rendu/prechauffe.js";
import { markAllChunksDirty } from "../coeur/visibilite.js";
import { setLayer } from "../geometrie/chargement.js";
import { deselect, hideStructures, showStructures, updateHiddenChip } from "../explorer/selection.js";
import { groupMembers } from "../explorer/groupes.js";
import { brainAll, brainFull, loadNeuro, otherSide, setBrainAll, setBrainFull, setStudyTheme } from "./etude-snc.js";
import { cutClose, cutMaterial } from "./coupes-cerveau.js";

// ---- Cerveau (#tBrain) : seul l'encéphale reste (groupe Brain du système nerveux, sans méninges, nerfs, moelle ni organes des sens)
// et les autres couches s'éteignent. Le filtre passe par tf (brK), pas par hidden : dissection, Annuler et « tout réafficher » ne portent
// que sur ce que l'on fait dans le mode. Un second appui, un quiz ou un examen rendent l'état d'avant : couches, masquées, annulation,
// Estomper, caméra. Recentrer y recadre l'encéphale (brFr).
function frameBrain(dir) {
  let b = unionBoxes([...(brainKeep || groupMembers(atlasIndex.groups.findIndex((g) => names[g[0]][0] === "Brain")).filter((s) => s.chunk))]);
  if (b.isEmpty()) return;
  let s = b.getBoundingSphere(new Sphere());
  flyTo(s.center, s.radius * 0.9, (dir || (brainSaved?.female ? new Vector3(0.45, 0.5, 1) : new Vector3(1, 0.2, 0.5))).normalize());
}
// What « Cerveau » and « Bassin féminin » put away, and leaveBrain gives back.
function soloState() {
  return {
    lay: layers.map((r) => r.on),
    hid: new Set(structures.filter((s) => s.hidden)),
    nc: undoStack.slice(),
    ti: fadeOthers,
    t: (cameraTween ? cameraTween.toT : controls.target).clone(),
    p: (cameraTween ? cameraTween.toP : camera.position).clone(),
  };
}
async function toggleBrain() {
  if (brainSaved) {
    let other = brainSaved.female;
    leaveBrain();
    if (!other) return;
  }
  let nv = layers.find((r) => r.key === "nervous");
  if (!nv) return;
  let G = atlasIndex.groups,
    b = G.findIndex((g) => names[g[0]][0] === "Brain"),
    st = (setBrainSaved(soloState()));
  setBrainFull(groupMembers(b).filter((s) => s.sys === nv.i));
  setBrainKeep(new Set(brainFull));
  setBrainAll(new Set([...brainFull, ...groupMembers(G.findIndex((g) => names[g[0]][0] === "Meninges")).filter((s) => s.sys === nv.i)]));
  loadNeuro()
    .then((d) => d.near.n.forEach((id) => [id, otherSide(id)].forEach((k) => structById.has(k) && brainAll && brainAll.add(structById.get(k)))))
    .catch(() => {});
  $("#tBrain").setAttribute("aria-pressed", true);
  if (selected && !brainKeep.has(selected)) deselect();
  if (!(await soloShow(nv))) return;
  if (brainSaved === st) {
    toast("Encéphale seul. Touchez de nouveau « Cerveau » pour revenir.", 3500);
    frameBrain();
  }
}
// Leaves one layer on. False when it could not load, or when the mode was left meanwhile.
async function soloShow(layer) {
  let st = brainSaved;
  for (let r of layers) {
    if (r !== layer && r.on) setLayer(r, false);
  }
  undoStack.length = 0;
  markAllChunksDirty();
  updateHiddenChip();
  if (layer.state !== "on") toast(`Chargement : ${layer.fr}\u2026`, 6e4);
  let face = new Texture();
  face.colorSpace = "srgb";
  shaderWarm("cut", [materials.plain, highlightMaterial, cutMaterial(face)], { planes: [new Plane(new Vector3(0, 0, -1), 0)] });
  try {
    await setLayer(layer, true);
  } catch {
    if (brainSaved === st) leaveBrain();
    return false;
  }
  return brainSaved === st;
}
// ---- Lobes (#tLobes, in brain mode, or whenever the nervous layer is shown among the others; there, « Ouvrir le crâne » takes away what
// covers the brain: the bones of the vault with their muscles, insertions and regions, the base stays): takes away or puts back at once a whole hemisphere, or one lobe of one side, never gyrus by
// gyrus. LOBES: [key, French name, group in the index]. A sulcus between two lobes goes with either; the telencephalic white matter (a
// hemisphere-shaped shell that hides everything deep) goes with the first lobe of its side. The hippocampus, in the limbic lobe of the
// model, is deep and stays. Undoable like any hiding; the buttons read what is hidden, so dissection and « tout réafficher » keep them right.
var LOBES = [
    ["F", "Frontal", "Frontal lobe"],
    ["P", "Pariétal", "Parietal lobe"],
    ["T", "Temporal", "Temporal lobe"],
    ["O", "Occipital", "Occipital lobe"],
    ["L", "Limbique", "Limbic lobe"],
    ["I", "Insula", "Insula"],
  ],
  LOBE_ALL = LOBES.map((l) => l[0]).join(""),
  LOBE_OF = {
    Hippocampus: "",
    "Dentate gyrus": "",
    "Longitudinal striae": "",
    "White matter of telencephalon": LOBE_ALL,
    "Medial occipitotemporal gyrus (Parahippocampal*)": "L",
    "Insula (Subcentral gyrus and ant. and post. sulci*)": "P",
    "Anterior occipital sulcus*": "TO",
    "Central sulcus": "FP",
    "Circular sulcus of insula": "I",
    "Collateral sulcus": "TL",
    "Lat_Fis-post": "PT",
    "Posterior transverse collateral sulcus": "TO",
    "Parieto-occipital sulcus": "PO",
    "Subparietal sulcus": "PL",
    "Sulcus interm_prim-Jensen": "P",
  },
  lobeParts = null;
function lobeList() {
  if (lobeParts) return lobeParts;
  let group = (en) => atlasIndex.groups.findIndex((e) => names[e[0]][0] === en),
    m = new Map();
  for (let [k, , en] of [...LOBES, ["", "", "Interlobar sulci"], [LOBE_ALL, "", "Cerebral tracts"], ["", "", "Telencephalon"]])
    for (let s of groupMembers(group(en))) {
      let l = LOBE_OF[names[s.n][0]] ?? k;
      if (l && !m.has(s)) m.set(s, l);
    }
  return (lobeParts = [...m].map(([s, l]) => ({ s, l })));
}
function lobeIn(k, side) {
  return lobeList().some((p) => p.l === k && p.s.side === side && !p.s.hidden);
}
// Puts the lobes ks ("FP"…) of the given sides (1 left, 2 right) in place (on) or away.
function lobeSet(ks, sides, on) {
  let out = [];
  for (let side of sides) {
    let away = LOBES.map((l) => l[0]).filter((k) => (ks.includes(k) ? !on : !lobeIn(k, side)));
    for (let { s, l } of lobeList())
      if (s.side === side && [...l].some((k) => ks.includes(k)) && s.hidden === on && (on ? ![...l].some((k) => away.includes(k)) : true)) out.push(s);
  }
  if (on) showStructures(out);
  else hideStructures(out);
}
function lobeReady() {
  let nv = layers.find((r) => r.key === "nervous");
  return brainSaved ? !brainSaved.female : (!!nv && nv.on && nv.state === "on" && !quizState.on && !examState.on && !motion.on && !masteryKeep);
}
var skullParts = null;
function skullList() {
  if (skullParts) return skullParts;
  let group = (en) => groupMembers(atlasIndex.groups.findIndex((e) => names[e[0]][0] === en));
  return (skullParts = [
    ...structures.filter((s) => /^(Frontal|Parietal|Occipital|Temporal) bone(\.[lr])?$/.test(s.id) || /^(Temporalis muscle|Superficial layer of temporal fascia)\b/.test(names[s.n][0])),
    ...group("Bones of cranium").filter((s) => layers[s.sys].key === "insertions"),
    ...group("Epicranius muscle"),
    // groupMembers leaves the regions out: read from the structures themselves.
    ...structures.filter((s) => layers[s.sys].key === "regions" && (names[atlasIndex.groups[s.grp]?.[0]]?.[0] === "Regions of epicranium" || /^Hairs of (head|eyebrow)/.test(s.id))),
  ]);
}
function lobeSync() {
  let ready = lobeReady();
  $("#tLobes").hidden = !ready;
  let pelvis = !!brainSaved?.female;
  $("#tStudy").hidden = !brainKeep || pelvis;
  if ($("#tStudy").hidden) $("#studyMenu").hidden = true;
  $("#tPelvis").hidden = !pelvis;
  if (!pelvis) $("#pelvisMenu").hidden = true;
  $("#tBrain").hidden = pelvis; // one mode at a time in the toolbar: four buttons at most on a phone
  $("#tFemale").hidden = !!brainSaved && !pelvis;
  if (!ready) return void ($("#lobeMenu").hidden = true);
  let bones = layers.find((r) => r.key === "skeletal");
  $("#lobeSkull").hidden = !!brainKeep || !bones.on;
  $("#lobeSkull").setAttribute("aria-pressed", skullList().every((s) => s.hidden || layers[s.sys] !== bones));
  let any = false;
  for (let b of document.querySelectorAll("#lobeGrid button")) {
    let on = [...b.dataset.l].some((k) => lobeIn(k, +b.dataset.side));
    any ||= on;
    b.setAttribute("aria-pressed", on);
  }
  $("#lobeDeep").setAttribute("aria-pressed", !any);
}
function lobeMenuBuild() {
  for (let [k, fr] of [[LOBE_ALL, "Entier"], ...LOBES]) {
    $("#lobeGrid").append(createEl("span", "", fr));
    for (let [side, t, long] of [
      [1, "G", "gauche"],
      [2, "D", "droit"],
    ]) {
      let b = createEl("button", "", t);
      b.dataset.l = k;
      b.dataset.side = side;
      b.setAttribute("aria-label", k === LOBE_ALL ? `Hémisphère ${long} entier` : `${fr} ${long}`);
      b.onclick = () => lobeSet(k, [side], b.getAttribute("aria-pressed") !== "true");
      $("#lobeGrid").append(b);
    }
  }
  $("#lobeSkull").onclick = () => {
    if ($("#lobeSkull").getAttribute("aria-pressed") === "true") return showStructures(skullList());
    hideStructures(skullList());
    frameBrain();
  };
  $("#lobeDeep").onclick = () => {
    let on = $("#lobeDeep").getAttribute("aria-pressed") === "true";
    lobeSet(LOBE_ALL, [1, 2], on);
    if (on) frameBrain();
    else flyTo(new Vector3(0, 1.622, 0), 0.052, new Vector3(1, 0.35, 0.6).normalize());
  };
}
function leaveBrain() {
  // Every other mode calls this on entering: « Ma maîtrise » gives way at the same time.
  modes.leaveMastery();
  let b = brainSaved;
  if (!b) return;
  if (!selected && !selectedGroup) deselect(); // closes the sheet of a theme or a section
  cutClose();
  setBrainSaved(setBrainKeep(setBrainAll(setStudyTheme(null))));
  toast("");
  for (let id of ["#tBrain", "#tFemale"]) $(id).setAttribute("aria-pressed", false);
  for (let s of structures) {
    if (s.hidden !== b.hid.has(s)) s.hidden = !s.hidden;
  }
  undoStack.length = 0;
  undoStack.push(...b.nc);
  setFadeOthers(b.ti);
  $("#aFade").setAttribute("aria-pressed", fadeOthers);
  layers.forEach((r, j) => r.on !== b.lay[j] && setLayer(r, b.lay[j]).catch(() => {}));
  if (selected && selected.hidden) deselect();
  markAllChunksDirty();
  updateHiddenChip();
  camGo(b.t, b.p);
}

// What the lower layers call here (see modes in coeur/modes.js).
registerMode({ leaveBrain, lobeSync });

export { frameBrain, leaveBrain, lobeMenuBuild, soloShow, soloState, toggleBrain };
