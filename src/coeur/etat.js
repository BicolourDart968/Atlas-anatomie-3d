

// ---- Shared helpers and global state: structures, layers, names, selection, undo stack (undoStack), exam state.
var $ = (i) => document.querySelector(i),
  createEl = (i, t, e) => {
    let n = document.createElement(i);
    if (t) n.className = t;
    if (e != null) n.textContent = e;
    return n;
  },
  // Accents off, lower case, and the ligatures œ æ spelled out: « œil » finds « Oeil ».
  fold = (i) => i.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/œ/g, "oe").replace(/æ/g, "ae"),
  shuffle = (i) => {
    for (let t = i.length - 1; t > 0; t--) {
      let e = Math.floor(Math.random() * (t + 1));
      [i[t], i[e]] = [i[e], i[t]];
    }
    return i;
  },
  SIDE_NAMES = ["", "gauche", "droite"],
  LAYER_COLORS = {
    skeletal: "#e9dfc7",
    joints: "#9fc5d6",
    insertions: "#d98b5f",
    muscular: "#c0443a",
    fascia: "#e2d6c6",
    arteries: "#d9413d",
    veins: "#3f6fd8",
    heart: "#a8323a",
    lymphoid: "#7fbf7a",
    nervous: "#e6c84f",
    visceral: "#b98ad0",
    female: "#d98aa0",
    regions: "#7f8c99",
    reference: "#5fa8d3",
  },
  FICHE_LABELS = {
    o: "Origine",
    i: "Terminaison",
    a: "Action",
    n: "Innervation",
    nerves: "Nerfs",
    arteries: "Art\xE8res",
    roots: "Racines",
    from: "Provient de",
    course: "Trajet",
    sensory: "Sensitif",
    motor: "Moteur",
    clinical: "Clinique",
    branches: "Branches",
    supplies: "Territoire",
    type: "Type",
    articulates: "S'articule avec",
    features: "Particularit\xE9s",
    muscles: "Muscles",
    drains: "Draine",
    to: "Se jette dans",
    into: "Se jette dans",
    tributaries: "Affluents",
    attach: "Attaches",
    layers: "Feuillets",
    compartments: "Loges",
    perforations: "Perforations",
    continuity: "Continuité",
    contents: "Contenu",
  },
  atlasIndex,
  facts,
  names,
  structures = [],
  layers = [],
  landmarks = [],
  searchEntries = [],
  structById = new Map(),
  structsByEnglishName = new Map(),
  landmarksByStruct = new Map(),
  selected = null,
  fadeOthers = false,
  dissecting = false,
  markedLandmark = null,
  undoStack = [],
  examState = {
    time: 0, // when the exam was handed in: names its mark in the log
    on: false,
    done: false,
    show: new Set(),
    pins: [],
    cur: 0,
    title: "",
  },
  THIN_LAYERS = new Set(["arteries", "veins", "nervous", "lymphoid"]);

// Merged geometry, one chunk per layer and zone of the body (geometrie/assemblage.js).
var chunks = [],
  chunksDirty = false;

// Queue of the anatomical fixes (geometrie/file-corrections.js).
var p1Q = [],
  p1Busy = false;

// Long work goes in slices of SLICE ms, with the browser let in between.
var SLICE = 10,
  yieldMain = () => (window.scheduler && scheduler.yield ? scheduler.yield() : new Promise((r) => setTimeout(r)));

// The female pelvis, asked for at once (geometrie/structures-ajoutees.js).
var femaleFile = fetch("data/femme.json")
  .then((r) => (r.ok ? r.json() : null))
  .catch(() => null);

// The group highlighted, if it is not one structure (explorer/groupes.js).
var selectedGroup = null;
// Group indices from the root down to g.
function groupPath(g) {
  let path = [];
  for (let k = g; k >= 0; k = atlasIndex.groups[k][1]) path.unshift(k);
  return path;
}

// Fingers on the 3D view (explorer/toucher.js).
var pointersDown = 0;

// The message at the bottom of the screen.
var ym;
function toast(i, t = 2600) {
  let e = $("#toast");
  clearTimeout(ym);
  e.hidden = !i;
  e.textContent = i;
  if (i)
    ym = setTimeout(() => {
      e.hidden = true;
    }, t);
}

// Chapters and subjects of data/cours.json (etude/quiz-fiches.js).
var course = null;
const isFemale = (s) => layers[s.sys].key === "female";

// What other files change here (an import is read-only).
function setChunksDirty(v) {
  return (chunksDirty = v);
}
function setSelected(v) {
  return (selected = v);
}
function setSelectedGroup(v) {
  return (selectedGroup = v);
}
function setP1Busy(v) {
  return (p1Busy = v);
}
function setMarkedLandmark(v) {
  return (markedLandmark = v);
}
function setFadeOthers(v) {
  return (fadeOthers = v);
}
function setPointersDown(v) {
  return (pointersDown = v);
}
function setDissecting(v) {
  return (dissecting = v);
}
function setCourse(v) {
  return (course = v);
}
function setAtlasIndex(v) {
  return (atlasIndex = v);
}
function setFacts(v) {
  return (facts = v);
}
function setNames(v) {
  return (names = v);
}

export {
  $,
  FICHE_LABELS,
  LAYER_COLORS,
  SIDE_NAMES,
  SLICE,
  THIN_LAYERS,
  atlasIndex,
  chunks,
  chunksDirty,
  course,
  createEl,
  dissecting,
  examState,
  facts,
  fadeOthers,
  femaleFile,
  fold,
  groupPath,
  isFemale,
  landmarks,
  landmarksByStruct,
  layers,
  markedLandmark,
  names,
  p1Busy,
  p1Q,
  pointersDown,
  searchEntries,
  selected,
  selectedGroup,
  setAtlasIndex,
  setChunksDirty,
  setCourse,
  setDissecting,
  setFacts,
  setFadeOthers,
  setMarkedLandmark,
  setNames,
  setP1Busy,
  setPointersDown,
  setSelected,
  setSelectedGroup,
  shuffle,
  structById,
  structsByEnglishName,
  structures,
  toast,
  undoStack,
  yieldMain,
};
