// ---- Modes, as the lower layers see them. They never import a mode: they read its state here, and call it by `modes`.

// Functions of the modes that the lower layers call (`modes.leaveBrain()`); each file adds its own with registerMode.
var modes = {};
function registerMode(functions) {
  Object.assign(modes, functions);
}

// Quiz (etude/quiz.js) and the modes that borrow its panel: what is asked, the score.
var quizState = {
  on: false,
  mode: "",
  cur: null,
  score: 0,
  total: 0,
  tries: 0,
  lock: false,
  timer: 0,
  only: false,
  log: new Map(), // name index → right at the first try, for the report of the session
  told: null,
};

// Filters of isShown: what the mode shows, as a Set of structures, or null. brainSaved: the view to give back when the brain is left.
var brainKeep = null,
  brainSaved = null;

// Section of the brain (modes/coupes-cerveau.js), exploded view (modes/eclate.js).
var cut = null;
var exploded = false;

// « Ma maîtrise » (etude/progression.js), drawings (etude/coupes.js), Mouvement (modes/mouvement.js), clinical cases (etude/cas.js).
var masteryKeep = null;
var topo = { module: null, token: 0, saved: null, asked: 0, cur: null };
var motion = { on: false, ready: false, playing: false, t: 0, mv: null, defs: null, saved: null, quiz: null, card: null, cache: new Map() },
  motionKeep = null;
// token: changes at each screen, so that a loading that finishes late does nothing.
var cases = { on: false, all: null, theme: "", deck: [], count: 0, cur: null, targets: [], done: false, token: 0, saved: null },
  caseKeep = null;

// What other files change here (an import is read-only).
function setBrainSaved(v) {
  return (brainSaved = v);
}
function setBrainKeep(v) {
  return (brainKeep = v);
}
function setCut(v) {
  return (cut = v);
}
function setExploded(v) {
  return (exploded = v);
}
function setMasteryKeep(v) {
  return (masteryKeep = v);
}
function setCaseKeep(v) {
  return (caseKeep = v);
}
function setMotionKeep(v) {
  return (motionKeep = v);
}

export {
  brainKeep,
  brainSaved,
  caseKeep,
  cases,
  cut,
  exploded,
  masteryKeep,
  modes,
  motion,
  motionKeep,
  quizState,
  registerMode,
  setBrainKeep,
  setBrainSaved,
  setCaseKeep,
  setCut,
  setExploded,
  setMasteryKeep,
  setMotionKeep,
  topo,
};
