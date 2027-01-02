import { Se as Sphere } from "../../vendor/three.bundle.js";
import * as leitner from "../../leitner.js";
import {
  $,
  atlasIndex,
  createEl,
  fadeOthers,
  layers,
  names,
  setDissecting,
  setFadeOthers,
  shuffle,
  structures,
  toast,
  undoStack,
} from "../coeur/etat.js";
import { quizState, registerMode } from "../coeur/modes.js";
import { camera, cameraTween, controls, setViewOffset } from "../coeur/scene.js";
import { camGo, frameStructures, frameWholeBody, unionBoxes } from "../rendu/camera.js";
import { displayName } from "../rendu/materiaux.js";
import { setHighlight } from "../rendu/surbrillance.js";
import { markAllChunksDirty } from "../coeur/visibilite.js";
import { setLayer } from "../geometrie/chargement.js";
import { female } from "../geometrie/structures-ajoutees.js";
import { deselect, updateHiddenChip } from "../explorer/selection.js";
import { closeOverlays } from "../explorer/couches.js";
import { askQuestion, nextQuestion, quitQuiz, quizCandidates, restoreQuizLayers } from "./quiz.js";
import { askFiche, courseFiches, quizAsk, setQuizAsk } from "./quiz-fiches.js";
import { leaveBrain } from "../modes/cerveau.js";
import { subject, subjectOf, subjectPart } from "./cours.js";
import { studyAnswer } from "./progression.js";
import { leaveTopo } from "./coupes.js";
import { leaveMotion } from "../modes/mouvement.js";

// ---- Spaced repetition. Every answer to Localiser, Nommer and Fiches moves the structure in its Leitner box (leitner.js); one box per
// structure name, whatever the question or the side. A structure is right in Localiser when it is found at the first touch, as for
// the score; « Passer » without a touch is not an answer. The progress lives in this browser only (one localStorage key).
var REVIEW_KEY = "atlas-revision",
  reviewProgress = new Map(),
  reviewToday = () => leitner.dayNumber(),
  reviewCard = (n) => reviewProgress.get(names[n][0]);
function reviewLoad() {
  try {
    reviewProgress = leitner.parse(localStorage.getItem(REVIEW_KEY), reviewToday()) || new Map();
  } catch {}
}
function reviewSave() {
  try {
    localStorage.setItem(REVIEW_KEY, leitner.serialize(reviewProgress));
  } catch {
    if (!reviewSave.warned) toast("Ce navigateur refuse d'enregistrer la progression : elle sera perdue à la fermeture.", 5e3);
    reviewSave.warned = true;
  }
}
// id: the subject, given by the exercises that ask about several structures at once.
function reviewRecord(n, right, id = "") {
  if (n >= female.names) return void ($("#quizSaid").textContent = right ? "Juste." : `Faux : ${displayName(n)}.`); // its mode is not in the review nor in the statistics
  // Several touches can answer one question: only the first one counts in the log.
  if (id || quizState.told !== quizState.cur) {
    if (!id) {
      quizState.told = quizState.cur;
      quizState.log.set(n, right && quizState.log.get(n) !== false);
      $("#quizSaid").textContent = right ? "Juste." : `Faux : ${displayName(n)}.`; // for screen readers
    }
    studyAnswer(id || subjectOf(n), right);
  }
  reviewProgress.set(names[n][0], leitner.answerCard(reviewCard(n), right, reviewToday()));
  reviewSave();
  // In a review session a mistake comes back a few questions later.
  if (review.on && !right) review.queue = leitner.requeue(review.queue, review.cur);
}
reviewLoad();
// Another tab of the atlas has saved: take its progress, so that this one does not write over it.
addEventListener("storage", (e) => {
  if (e.key === REVIEW_KEY || e.key === null) reviewLoad();
});
// A page the browser had put to sleep gets no such event. Not when saving fails: only the memory has the answers then.
addEventListener("visibilitychange", () => document.hidden || reviewSave.warned || reviewLoad());

// ---- Review of the day (« À revoir aujourd'hui »): the due structures of every chapter, REVIEW_DUE at a time, then REVIEW_NEW never asked
// ones of the chapter chosen in the menu. The questions are those of the other quizzes (askQuestion, askFiche); the box picks the kind:
// name it, then find it, then its fiche for a muscle that has one. The session is grouped by layer and only shows the layer of the
// question, so a phone loads one at a time. Layers, hidden structures, undo stack, Estomper and camera come back at the end.
var REVIEW_DUE = 20,
  REVIEW_NEW = 5,
  // Layers the chapter quizzes never show: a name that only exists there is not offered as new.
  REVIEW_OUT = /^(regions|reference|fascia|insertions)$/,
  review = { on: false, queue: [], cur: null, sys: -1, loading: false, saved: null, scope: null },
  reviewItems = null;
// English name → {n, sys} for everything that can be asked, sys being the layer to show.
function reviewIndex() {
  // Opened before data/index.json has arrived: nothing yet, and nothing to remember.
  if (!structures.length) return new Map();
  if (!reviewItems) {
    reviewItems = new Map();
    let add = (n, sys) => n >= female.names || reviewItems.has(names[n][0]) || reviewItems.set(names[n][0], { n, sys });
    for (let s of structures) REVIEW_OUT.test(layers[s.sys].key) || add(s.n, s.sys);
    for (let f of courseFiches)
      add(
        f.k,
        layers.findIndex((l) => l.key === "muscular"),
      );
    for (let s of structures) add(s.n, s.sys);
  }
  return reviewItems;
}
// The askable structures of a chapter.
function reviewOfTheme(t) {
  return [...t.set].map((n) => reviewIndex().get(names[n][0])).filter((q) => q && !REVIEW_OUT.test(layers[q.sys].key));
}
// scope: a set of name indexes, to keep only these.
function reviewDue(scope = null) {
  return leitner
    .dueNames(reviewProgress, reviewToday())
    .map((en) => reviewIndex().get(en))
    .filter((q) => q && (!scope || scope.has(q.n)));
}
function reviewFresh() {
  let p = subjectPart();
  return p ? reviewOfTheme(p).filter((q) => !reviewCard(q.n)) : [];
}
// « À revoir aujourd'hui » (every subject) and « Séance guidée » (the part chosen in the subject).
function reviewLabel() {
  if (!atlasIndex) return;
  let p = subjectPart(),
    fresh = Math.min(REVIEW_NEW, reviewFresh().length),
    due = reviewDue().length,
    mine = p ? reviewDue(p.set).length : 0,
    news = `${fresh} nouvelle${fresh > 1 ? "s" : ""}`;
  $("#qReview b").textContent = `\xC0 revoir aujourd'hui (${due})`;
  $("#qReview small").textContent = due
    ? `${due > REVIEW_DUE ? `Par s\xE9ances de ${REVIEW_DUE}` : "Les structures dont la r\xE9vision est due"}${fresh ? `, puis ${news} dans \xAB ${subject.now.t} \xBB` : ""}.`
    : fresh
      ? `Rien \xE0 revoir. ${news[0].toUpperCase()}${news.slice(1)} \xE0 d\xE9couvrir dans \xAB ${subject.now.t} \xBB.`
      : p
        ? "Rien \xE0 revoir pour l'instant."
        : "Rien \xE0 revoir. Choisissez une mati\xE8re pour commencer.";
  $("#qReview").disabled = !due && !fresh;
  $("#coReview").hidden = !p;
  $("#coReview small").textContent = mine
    ? `${Math.min(mine, REVIEW_DUE)} \xE0 revoir${fresh ? `, puis ${news}` : ""}.`
    : fresh
      ? `${news} \xE0 d\xE9couvrir.`
      : "Tout a \xE9t\xE9 vu, rien \xE0 revoir aujourd'hui.";
  $("#coReview").disabled = !mine && !fresh;
}
// Leaves whatever is running before a study mode (review, cases, mastery), a chapter quiz still loading included.
function studyEnter() {
  closeOverlays();
  leaveMotion();
  leaveBrain();
  setQuizAsk(quizAsk + 1);
  if (quizState.on) quitQuiz();
  else restoreQuizLayers();
  leaveTopo();
  toast("");
}
// State of the explorer before a study mode, put back by studyRestore.
function studySave() {
  let s = {
    lay: layers.map((r) => r.on),
    xr: layers.map((r) => r.xray),
    hid: new Set(structures.filter((x) => x.hidden)),
    undo: undoStack.slice(),
    fade: fadeOthers,
    t: (cameraTween ? cameraTween.toT : controls.target).clone(),
    p: (cameraTween ? cameraTween.toP : camera.position).clone(),
  };
  deselect();
  setDissecting(false);
  $("#tDissect").setAttribute("aria-pressed", "false");
  setFadeOthers(false);
  for (let x of structures) x.hidden = false;
  for (let r of layers) r.xray = false;
  undoStack.length = 0;
  $("#tools").hidden = true;
  $("#bar").hidden = true;
  markAllChunksDirty();
  updateHiddenChip();
  return s;
}
function studyRestore(s) {
  setHighlight(null);
  for (let x of structures) x.hidden = s.hid.has(x);
  undoStack.length = 0;
  undoStack.push(...s.undo);
  setFadeOthers(s.fade);
  layers.forEach((r, j) => {
    r.xray = s.xr[j];
    if (r.on !== s.lay[j]) setLayer(r, s.lay[j]).catch(() => {});
  });
  $("#tools").hidden = false;
  $("#bar").hidden = false;
  markAllChunksDirty();
  updateHiddenChip();
  setViewOffset(-1);
  camGo(s.t, s.p);
}
function reviewFill() {
  // Layers already loaded first, one layer after the other, the same kind of question in a row.
  let byLayer = (a, b) =>
    (layers[b.sys].state === "on") - (layers[a.sys].state === "on") || a.sys - b.sys || reviewKind(a).localeCompare(reviewKind(b));
  review.queue = [...reviewDue(review.scope).slice(0, REVIEW_DUE).sort(byLayer), ...shuffle(reviewFresh()).slice(0, REVIEW_NEW).sort(byLayer)];
}
function reviewKind(q, shown = structures.some((s) => s.n === q.n)) {
  let kinds = [...(shown ? ["name", "find"] : []), ...(courseFiches.some((f) => f.k === q.n) ? ["fiche"] : [])],
    c = reviewCard(q.n);
  return kinds.length ? kinds[(c ? c[0] : 0) % kinds.length] : "";
}
// scope: the structures of one part of a subject; none: everything due.
function startReview(scope = null) {
  studyEnter();
  Object.assign(review, { on: true, scope, cur: null, sys: -1, loading: false, saved: studySave() });
  Object.assign(quizState, { on: true, mode: "name", th: null, cur: null, score: 0, total: 0, lock: true, only: false, log: new Map() });
  reviewFill();
  $("#quiz").hidden = false;
  updateHiddenChip();
  nextQuestion();
}
// Called by quitQuiz.
function reviewEnd() {
  let s = review.saved;
  Object.assign(review, { on: false, queue: [], cur: null, saved: null });
  $("#qSkip").hidden = false;
  studyRestore(s);
}
async function reviewNext() {
  clearTimeout(quizState.timer);
  if (review.loading) return;
  let q = review.queue.shift(),
    saved = review.saved;
  if (!q) return reviewSummary();
  let l = layers[q.sys];
  // The user may have switched the layer off or made it transparent in the layers panel: quizCandidates would find nothing to ask.
  l.xray = false;
  if (review.sys !== q.sys || !l.on) {
    review.loading = quizState.lock = true;
    quizState.cur = null;
    setFadeOthers(false);
    setHighlight(null);
    $("#quizChoices").textContent = "";
    $("#quizPrompt").textContent = `Chargement : ${l.fr}\u2026`;
    let ok = await Promise.all(layers.map((r) => setLayer(r, r === l))).then(
      () => true,
      () => false,
    );
    // Left, or left and started again, while the layer was loading.
    if (review.saved !== saved) return;
    review.loading = false;
    review.sys = ok ? q.sys : -1;
    if (!ok) {
      review.queue = review.queue.filter((x) => x.sys !== q.sys);
      return reviewNext();
    }
  }
  let i = quizCandidates(),
    t = i.find((u) => u[0].n === q.n),
    mode = reviewKind(q, !!t);
  if (!mode) return reviewNext();
  review.cur = q;
  quizState.mode = mode;
  $("#quizMode").textContent =
    `À revoir \xB7 ${{ find: "Localiser", name: "Nommer", fiche: "Fiche" }[mode]} \xB7 encore ${review.queue.length + 1}`;
  $("#qSkip").hidden = false;
  $("#qReveal").hidden = mode !== "find";
  if (mode === "fiche") return askFiche(courseFiches, courseFiches.find((f) => f.k === q.n));
  askQuestion(i, t);
  // The last question, or its answer, may have zoomed on its structure: step back to look for the next one.
  if (mode === "find") {
    let r = unionBoxes(layers[q.sys].structs).getBoundingSphere(new Sphere()).radius;
    if (r < 0.4) frameStructures(layers[q.sys].structs, 1);
    else frameWholeBody();
  }
}
function reviewSummary() {
  let { score, total } = quizState,
    left = reviewDue(review.scope).length,
    more = left || reviewFresh().length;
  quizState.lock = true;
  quizState.cur = null;
  setFadeOthers(false);
  setHighlight(null);
  markAllChunksDirty();
  $("#quizMode").textContent = "À revoir";
  $("#quizScore").textContent = "";
  $("#qSkip").hidden = $("#qReveal").hidden = true;
  let p = $("#quizPrompt"),
    n = $("#quizChoices");
  n.textContent = "";
  p.textContent = total ? "Séance terminée" : "Aucune question n'a pu être posée";
  p.append(
    createEl(
      "small",
      "",
      (total ? `${score} bonne${score > 1 ? "s" : ""} réponse${score > 1 ? "s" : ""} sur ${total}. ` : "") +
        (left ? `Encore ${left} à revoir aujourd'hui.` : "Plus rien à revoir aujourd'hui."),
    ),
  );
  if (!more) return;
  let b = createEl("button", "btn", left ? "Continuer la révision" : "Continuer avec de nouvelles structures");
  b.onclick = () => {
    quizState.score = quizState.total = 0;
    reviewFill();
    nextQuestion();
  };
  n.append(b);
}

// What the lower layers call here (see modes in coeur/modes.js).
registerMode({ studyEnter });

// What other files change here (an import is read-only).
function setReviewProgress(v) {
  return (reviewProgress = v);
}

export {
  REVIEW_KEY,
  review,
  reviewCard,
  reviewDue,
  reviewEnd,
  reviewIndex,
  reviewLabel,
  reviewNext,
  reviewOfTheme,
  reviewProgress,
  reviewRecord,
  reviewSave,
  reviewToday,
  setReviewProgress,
  startReview,
  studyEnter,
  studyRestore,
  studySave,
};
