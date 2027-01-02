import { C as Vector3 } from "../../vendor/three.bundle.js";
import {
  $,
  atlasIndex,
  createEl,
  layers,
  names,
  selected,
  setFadeOthers,
  structById,
  structsByEnglishName,
  toast,
  undoStack,
} from "../coeur/etat.js";
import { brainKeep, brainSaved, modes, registerMode, setBrainKeep } from "../coeur/modes.js";
import { requestRender } from "../coeur/scene.js";
import { frameStructures } from "../rendu/camera.js";
import { displayName } from "../rendu/materiaux.js";
import { markAllChunksDirty } from "../coeur/visibilite.js";
import { setLayer } from "../geometrie/chargement.js";
import { FADE_MARK, deselect, selectStructure, updateHiddenChip } from "../explorer/selection.js";
import { structureLink } from "../explorer/fiche.js";
import { groupMembers } from "../explorer/groupes.js";
import { frameBrain, toggleBrain } from "./cerveau.js";
import { cutOpen, studyCut } from "./coupes-cerveau.js";

// ---- Study of the central nervous system (#tStudy, brain mode only). A theme of the course (data/neuro.json) shows its structures
// alone (brainKeep) and opens a sheet: text with clickable structures, list, quiz on the theme. The sheet of every brain structure gains
// its relations (neuroSheet): those of the course, by face, then what touches it in the atlas, by face (data/neuro-voisins.json, written
// by outils/snc/voisins.py for the left side; .l and .r are swapped for the right). « Montrer les rapports » keeps that structure and
// its neighbours only. brainAll: all that brain mode can show, deep vessels and pineal gland included, so a link to one of them adds it
// to the view (studyAdd) instead of leaving the mode.
var neuro = null,
  neuroP = null,
  brainAll = null,
  brainFull = null,
  studyTheme = null,
  studyN = 0; // the last view asked for: an earlier one still loading its layers gives up
var NEAR_FACES = { S: "En haut", I: "En bas", A: "En avant", P: "En arrière", M: "En dedans", L: "En dehors", T: "Se croise avec", D: "Située dans", C: "Contient" };
function loadNeuro() {
  let get = (f) => fetch(`data/${f}.json`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(f))));
  return (neuroP ||= Promise.all([get("neuro"), get("neuro-voisins")]).then(
    ([a, near]) => {
      neuro = { ...a, near };
      studyMenuBuild();
      return neuro;
    },
    (e) => {
      neuroP = null;
      throw e;
    },
  ));
}
var otherSide = (id) => id.replace(/\.([lr])$/, (m, s) => (s === "l" ? ".r" : ".l"));
// Neighbours of a structure: [[face, [structures]]…], or null.
function neighbours(st) {
  let f = neuro.near.v[st.side === 2 ? otherSide(st.id) : st.id];
  if (!f) return null;
  return Object.keys(NEAR_FACES)
    .filter((k) => f[k])
    .map((k) => [
      k,
      f[k]
        .map((q) => {
          let id = neuro.near.n[q < 0 ? -q - 1 : q];
          return structById.get(q < 0 !== (st.side === 2) ? otherSide(id) : id);
        })
        .filter(Boolean),
    ]);
}
// Text of the course: [English name|text] becomes a link to that structure, on the given side.
function studyText(o, txt, side) {
  txt.split(/\[([^[\]|]+)\|([^\]]+)\]/).forEach((x, k, a) => {
    if (k % 3 === 0) o.append(x);
    else if (k % 3 === 1) {
      let b = structureLink(x, side);
      b.className = "inl";
      b.textContent = a[k + 1];
      o.append(b);
    }
  });
  return o;
}
function studyMembers(t) {
  return t.s.flatMap((x) =>
    x[0] === "@" ? groupMembers(atlasIndex.groups.findIndex((g) => names[g[0]][0] === x.slice(1))) : structsByEnglishName.get(x) || [],
  );
}
function studyAdd(i) {
  if (!brainAll || !brainAll.has(i)) return false;
  brainKeep.add(i);
  markAllChunksDirty();
  return true;
}
// Shows the structures of the set alone, whatever was put away before; loads the layers they need.
async function studyShow(set) {
  let n = ++studyN;
  let need = [...new Set([...set].map((s) => s.sys))].map((k) => layers[k]).filter((l) => !l.on || l.state !== "on"),
    mode = brainSaved;
  if (need.length) toast(`Chargement : ${need.map((l) => l.fr).join(", ")}…`, 6e4);
  try {
    await Promise.all(need.map((l) => setLayer(l, true)));
  } finally {
    if (need.length) toast("");
  }
  if (!mode || brainSaved !== mode || n !== studyN) return false;
  setBrainKeep(set);
  for (let s of set) s.hidden = false;
  undoStack.length = 0;
  setFadeOthers(false);
  markAllChunksDirty();
  updateHiddenChip();
  return true;
}
// t: a theme, or null for the whole brain.
async function studyOpen(t) {
  studyTheme = t;
  deselect();
  if (!(await studyShow(new Set(t ? studyMembers(t) : brainFull))) || studyTheme !== t) return;
  for (let b of document.querySelectorAll("#studyThemes button, #pelvisThemes button")) b.setAttribute("aria-pressed", (t ? t.id : "") === b.dataset.t);
  if (!t) return frameBrain();
  frameBrain(new Vector3().fromArray(t.vue));
  studySheet(t);
}
function studyHead(title, sub, chip) {
  $("#sheet").hidden = false;
  $("#sName").textContent = title;
  $("#sSub").textContent = sub;
  $("#actions").hidden = true;
  let o = $("#sheetBody");
  o.textContent = "";
  o.append(createEl("span", "chip", chip));
  requestRender();
  return o;
}
function studyList(o, title, sts) {
  o.append(createEl("h3", "", `${title} (${sts.length})`));
  let d = createEl("div", "links");
  for (let s of sts) d.append(studyLink(s, displayName(s.n)));
  o.append(d);
}
function studyLink(st, txt) {
  let b = createEl("button", "link", txt);
  b.onclick = () => selectStructure(st, { focus: true });
  return b;
}
function studySheet(t) {
  let o = brainSaved?.female ? studyHead(t.fr, "Texte rédigé par IA, à vérifier dans un ouvrage d'anatomie", "Bassin féminin") : studyHead(t.fr, `${t.cours} · synthèse corrigée`, "Étude du système nerveux central");
  for (let p of t.txt) o.append(studyText(createEl("p"), p, 1));
  let q = createEl("div", "endBtns");
  for (let [m, fr] of [
    ["find", "Quiz : localiser"],
    ["name", "Quiz : nommer"],
  ]) {
    let b = createEl("button", "btn", fr);
    b.onclick = () => modes.startQuiz(m, true);
    q.append(b);
  }
  o.append(q);
  studyList(o, "Structures du thème", [...new Map([...brainKeep].filter((s) => s.side !== 2 && s.meshes.length).map((s) => [s.n, s])).values()]);
}
// Relations in the sheet of a structure (called by fillSheet).
// Where the shape of a rebuilt structure comes from (atlasIndex.snc.sources, written by outils/snc/generer.py).
var SNC_FROM = {
  allen: "Forme tirée de l'atlas Allen Human Reference Atlas 3D 2020 (cerveau humain annoté à la main), ajustée à ce cerveau.",
  neudorfer: "Forme tirée de l'atlas de Neudorfer et collègues, 2020 (IRM de 990 sujets), ajustée à ce cerveau.",
  cit168: "Forme tirée de l'atlas CIT168 de Pauli et collègues, 2018 (IRM de 168 sujets), ajustée à ce cerveau.",
  hcp: "Trajet et largeur tirés de l'atlas HCP1065 de Yeh, 2022 (IRM de diffusion de 1065 sujets), ajustés à ce cerveau ; les stries sont dessinées.",
  irm: "Forme tirée ou contrôlée sur l'IRM d'un cerveau entier à 7 T (Edlow et collègues, 2019), ajustée à ce cerveau.",
  cervelet: "Surface du modèle ; limite avec la substance blanche tirée de l'IRM à 7 T d'Edlow et collègues, 2019. Les plis fins de la surface sont dessinés.",
  modele: "Forme du modèle, retouchée d'après le cours.",
  cours: "Forme redessinée d'après le cours, à sa place et avec ses rapports.",
  crane: "Surface tirée de la face interne du crâne de l'atlas. Affichée seulement quand elle est choisie, pour ne pas cacher ce qu'elle enveloppe.",
  citerne: "Espace mesuré entre le cerveau et le crâne de l'atlas ; ses limites avec les citernes voisines sont schématiques. Affichée seulement quand elle est choisie.",
  moelle: "Section du modèle, conduite le long du canal vertébral avec le calibre de chaque segment (Frostell et collègues, 2016 ; Gray). Les limites des faisceaux sont celles d'un schéma.",
};
function neuroSheet(o, i) {
  if (!/^(nervous|arteries|veins|visceral)$/.test(layers[i.sys].key)) return;
  let d = createEl("div");
  o.append(d);
  loadNeuro()
    .then(() => {
      let near = neighbours(i),
        rap = near && neuro.rap[names[i.n][0]];
      if (selected !== i) return;
      let from = SNC_FROM[atlasIndex.snc.sources?.[names[i.n][0]]],
        told = () => {
          if (from) d.append(createEl("p", "en", from));
          else if (i.i >= atlasIndex.snc.structs && i.i < atlasIndex.snc.end)
            d.append(createEl("p", "en", "Absente du modèle d'origine : forme schématique reconstruite d'après le cours, à sa place et avec ses rapports."));
        };
      if (!near) return told(); // spinal cord, meninges: no table of neighbours
      let btns = createEl("div", "endBtns"),
        show = createEl("button", "btn", "Montrer les rapports en 3D");
      show.onclick = () => studyNear(i);
      btns.append(show);
      if (studyTheme) {
        let b = createEl("button", "btn", `‹ ${studyTheme.fr}`);
        b.onclick = () => (deselect(), studySheet(studyTheme));
        btns.append(b);
      }
      d.append(btns);
      told();
      if (rap) {
        let l = createEl("dl", "rap");
        for (let [k, t] of rap) l.append(createEl("dt", "", k), studyText(createEl("dd"), t, i.side));
        d.append(createEl("h3", "", "Rapports (cours)"), l);
      }
      let l = createEl("dl", "rap");
      for (let [k, sts] of near) {
        let r = createEl("dd", "links");
        r.append(...sts.map((s) => studyLink(s, displayName(s.n) + (s.side && i.side && s.side !== i.side ? " (côté opposé)" : ""))));
        l.append(createEl("dt", "", NEAR_FACES[k]), r);
      }
      d.append(createEl("h3", "", "Au contact dans l'atlas"), l);
    })
    .catch(() => {});
}
// The structure in place among its neighbours, seen through (« Estomper » makes them solid). What contains it stays out of the way.
async function studyNear(i) {
  if (!brainSaved || brainSaved.female) await toggleBrain();
  let set = new Set([i]);
  for (let [k, sts] of neighbours(i)) for (let s of sts) if (k !== "D" && names[s.n][0] !== "White matter of telencephalon") set.add(s);
  if (!(await studyShow(set))) return;
  await selectStructure(i, {});
  setFadeOthers(true);
  undoStack.push(FADE_MARK);
  $("#aFade").setAttribute("aria-pressed", true);
  markAllChunksDirty();
  updateHiddenChip();
  frameStructures(i, 2.2);
}
function studyMenuBuild() {
  for (let t of [...neuro.themes, null]) {
    let b = createEl("button", "", t ? t.fr : "Tout l'encéphale");
    b.dataset.t = t ? t.id : "";
    b.setAttribute("aria-pressed", !t);
    b.onclick = () => {
      $("#studyMenu").hidden = true;
      studyOpen(t).catch(() => {});
    };
    $("#studyThemes").append(b);
  }
  for (let c of [...neuro.coupes, null]) {
    let b = createEl("button", "", c ? c.fr : "Plan mobile");
    b.title = c ? `${c.titre} : ${c.txt}` : "Couper ce qui est affiché par un plan que l'on déplace";
    b.onclick = () => {
      $("#studyMenu").hidden = true;
      if (c) studyCut(c).catch(() => {});
      else cutOpen(2);
    };
    $("#studyCuts").append(b);
  }
}

// What the lower layers call here (see modes in coeur/modes.js).
registerMode({ neuroSheet, studyAdd });

// What other files change here (an import is read-only).
function setBrainFull(v) {
  return (brainFull = v);
}
function setBrainAll(v) {
  return (brainAll = v);
}
function setStudyTheme(v) {
  return (studyTheme = v);
}

export {
  brainAll,
  brainFull,
  loadNeuro,
  neuro,
  otherSide,
  setBrainAll,
  setBrainFull,
  setStudyTheme,
  studyHead,
  studyList,
  studyOpen,
  studySheet,
  studyTheme,
};
