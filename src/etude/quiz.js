import { C as Vector3 } from "../../vendor/three.bundle.js";
import * as leitner from "../../leitner.js";
import { $, createEl, layers, names, setDissecting, setFadeOthers, shuffle, toast } from "../coeur/etat.js";
import { brainKeep, cases, quizState, registerMode } from "../coeur/modes.js";
import { setViewOffset } from "../coeur/scene.js";
import { frameStructures, unionBoxes, updateViewOffset } from "../rendu/camera.js";
import { displayName, structureLabel } from "../rendu/materiaux.js";
import { setHighlight } from "../rendu/surbrillance.js";
import { markAllChunksDirty } from "../coeur/visibilite.js";
import { setLayer } from "../geometrie/chargement.js";
import { deselect, updateHiddenChip } from "../explorer/selection.js";
import { closeOverlays } from "../explorer/couches.js";
import { nextFicheQuestion } from "./quiz-fiches.js";
import { leaveBrain } from "../modes/cerveau.js";
import { studySheet, studyTheme } from "../modes/etude-snc.js";
import { review, reviewCard, reviewEnd, reviewNext, reviewRecord } from "./revision.js";
import { SUBJECT_FREE, subject } from "./cours.js";
import { qcm, qcmCorrect, qcmEnd, qcmNext } from "./qcm.js";
import { leaveMotion } from "../modes/mouvement.js";
import { caseAnswer, caseNext, casesEnd } from "./cas.js";

// ---- Quiz: Localiser, Nommer (quizState).
function quizCandidates() {
  let i = new Map();
  for (let t of layers)
    if (!(!t.on || t.state !== "on" || t.xray))
      for (let e of t.structs) {
        if (!(e.hidden || e.veil || !e.meshes.length || (brainKeep && !brainKeep.has(e)) || (quizState.th && !quizState.th.has(e.n)))) {
          if (!i.has(e.n)) i.set(e.n, []);
          i.get(e.n).push(e);
        }
      }
  return [...i.values()];
}
// study: on the structures of the theme shown in brain mode, which stays on.
// only: ask about the structures not known yet, as long as some are left.
function startQuiz(i, study, only = false) {
  leaveMotion();
  if (study) quizState.th = null;
  else leaveBrain();
  closeOverlays();
  if (quizCandidates().length < 4) {
    toast("Affichez au moins une couche pour lancer un quiz.");
    return;
  }
  deselect();
  setDissecting(false);
  $("#tDissect").setAttribute("aria-pressed", "false");
  Object.assign(quizState, {
    on: true,
    mode: i,
    score: 0,
    total: 0,
    cur: null,
    only,
    log: new Map(),
  });
  $("#quiz").hidden = false;
  $("#tools").hidden = true;
  $("#bar").hidden = true;
  $("#quizMode").textContent = i === "find" ? "Localiser" : i === "fiche" ? "Fiches musculaires" : "Nommer";
  $("#qReveal").hidden = i !== "find";
  updateHiddenChip();
  nextQuestion();
}
function quitQuiz() {
  clearTimeout(quizState.timer);
  subject.last =
    review.on || (subject.now && subject.now !== SUBJECT_FREE && !studyTheme)
      ? { score: quizState.score, total: quizState.total, log: quizState.log, all: review.on && !review.scope }
      : null;
  quizState.log = new Map();
  quizState.on = false;
  setFadeOthers(false);
  $("#quiz").hidden = true;
  $("#tools").hidden = false;
  $("#bar").hidden = false;
  setHighlight(null);
  markAllChunksDirty();
  updateHiddenChip();
  restoreQuizLayers();
  if (review.on) reviewEnd();
  if (cases.on) casesEnd();
  if (qcm.on) qcmEnd();
  if (studyTheme) studySheet(studyTheme);
  if (quizState.total) toast(`Score : ${quizState.score} sur ${quizState.total}`, 4e3);
}
function restoreQuizLayers() {
  let l = quizState.lay;
  quizState.lay = null;
  if (l) layers.forEach((r, j) => r.on !== l[j] && setLayer(r, l[j]).catch(() => {}));
}
// Of a list of questions, those about structures not known yet when the quiz is limited to them; all of them once there are none.
function quizLeft(list, nameOf) {
  let left = quizState.only ? list.filter((x) => leitner.levelOf(reviewCard(nameOf(x))) < 3) : list;
  return left.length ? left : list;
}
function nextQuestion() {
  if (review.on) return reviewNext();
  if (cases.on) return caseNext();
  if (qcm.on) return qcmNext();
  if ((clearTimeout(quizState.timer), quizState.mode === "fiche")) return nextFicheQuestion();
  let i = quizCandidates();
  if (i.length < 4) {
    quitQuiz();
    return;
  }
  let t,
    left = quizLeft(i, (u) => u[0].n);
  do t = left[Math.floor(Math.random() * left.length)];
  while (left.length > 1 && quizState.cur && t[0].n === quizState.cur[0].n);
  askQuestion(i, t);
}
// Shows a Localiser or Nommer question (quizState.mode) about t, an entry of the candidates i.
// Wrong answers of « Nommer »: the same kind of structure first (nerve for a nerve), from the chapter, then from the same place in the body.
var structCentre = (s) => (s.box || (s.box = unionBoxes([s]))).getCenter(new Vector3());
function nearFirst(s, list) {
  let c = structCentre(s),
    far = new Map(list.map((u) => [u, Math.round(Math.min(...u.map((x) => (x.meshes.length ? structCentre(x).distanceTo(c) : 9))) / 0.06)]));
  return list.sort((x, y) => far.get(x) - far.get(y));
}
function wrongNames(s, same, others) {
  let taken = new Set([displayName(s.n)]),
    out = [],
    add = (list) => {
      for (let u of list) {
        let name = displayName(u[0].n);
        if (out.length < 3 && !taken.has(name)) taken.add(name), out.push(u);
      }
    };
  add(same);
  if (out.length < 3)
    add(nearFirst(s, layers[s.sys].structs.filter((x) => x.meshes.length && !x.veil && !/bursa|sheath/i.test(x.id) && names[x.n][1]).map((x) => [x])));
  add(others);
  return out;
}
function askQuestion(i, t) {
  freshScreen();
  Object.assign(quizState, {
    cur: t,
    tries: 0,
    lock: false,
  });
  $("#quizScore").textContent = `${quizState.score} / ${quizState.total}`;
  let e = $("#quizPrompt"),
    n = $("#quizChoices");
  if (((n.textContent = ""), (e.textContent = ""), quizState.mode === "find")) {
    setFadeOthers(false);
    setHighlight(null);
    markAllChunksDirty();
    e.append(
      "Touchez : " + displayName(t[0].n),
      createEl("small", "", layers[t[0].sys].fr + (names[t[0].n][2] ? " \xB7 " + names[t[0].n][2] : "")),
    );
    return;
  }
  $("#qSkip").hidden = false;
  let s = t[Math.floor(Math.random() * t.length)];
  setFadeOthers(true);
  setHighlight(s);
  e.textContent = "Quelle est cette structure ?";
  let r = i.filter((u) => u[0].n !== s.n && u[0].sys === s.sys),
    o = r.filter((u) => u[0].grp === s.grp),
    a = shuffle(r.filter((u) => u[0].grp !== s.grp)),
    c = shuffle(i.filter((u) => u[0].n !== s.n && u[0].sys !== s.sys)),
    l = wrongNames(s, [...shuffle(o), ...nearFirst(s, a)], c);
  for (let u of shuffle([t, ...l])) {
    let h = createEl("button", "btn", displayName(u[0].n));
    h.onclick = () => answer(h, u === t);
    n.append(h);
  }
  // h: the button touched, null when the time is up.
  function answer(h, f) {
    if (quizState.lock) return;
    quizState.lock = true;
    quizState.total++;
    if (f) quizState.score++;
    reviewRecord(t[0].n, f);
    if (h) h.classList.add(f ? "ok" : "bad");
    if (!f) [...n.children].find((d) => d.textContent === displayName(t[0].n)).classList.add("ok");
    $("#quizScore").textContent = `${quizState.score} / ${quizState.total}`;
    quizState.timer = setTimeout(nextQuestion, f ? 900 : 6000);
    if (f) return;
    // Time to look at the structure and at its name; a button goes on sooner.
    let on = createEl("button", "btn primary", "Suivante");
    on.onclick = nextQuestion;
    $("#qSkip").hidden = true;
    n.append(on);
  }
  clockStart(() => {
    toast("Temps écoulé.", 1800);
    answer(null, false);
  });
  setViewOffset(-1);
  updateViewOffset();
  frameStructures(s, 2.6);
}
function revealAnswer() {
  if (cases.on) return caseAnswer(null);
  if (qcm.on) return qcmCorrect();
  quizState.lock = true;
  quizState.total++;
  reviewRecord(quizState.cur[0].n, false);
  setFadeOthers(true);
  setHighlight(quizState.cur[0]);
  frameStructures(quizState.cur[0], 2.6);
  $("#quizScore").textContent = `${quizState.score} / ${quizState.total}`;
  quizState.timer = setTimeout(nextQuestion, 2600);
}
function answerFind(i) {
  if (!(quizState.lock || !i)) {
    if (i.n === quizState.cur[0].n) {
      quizState.lock = true;
      quizState.total++;
      if (!quizState.tries) quizState.score++;
      reviewRecord(i.n, !quizState.tries);
      setHighlight(i);
      toast(quizState.tries ? "Trouv\xE9." : "Juste du premier coup.", 1200);
      $("#quizScore").textContent = `${quizState.score} / ${quizState.total}`;
      quizState.timer = setTimeout(nextQuestion, 1100);
      return;
    }
    quizState.tries++;
    reviewRecord(quizState.cur[0].n, false);
    toast(`Non, ceci est : ${structureLabel(i)}`);
    if (quizState.tries >= 3) revealAnswer();
  }
}

// ---- Double taps. The button of the next question lies where the last tap was: a second tap there, before the new screen can be read,
// would answer it or skip it. Each new question calls freshScreen; that second tap is dropped, a tap anywhere else counts.
var freshAt = -1e4,
  lastTap = null,
  freshScreen = () => (freshAt = performance.now());
document.addEventListener(
  "click",
  (e) => {
    if (!e.isTrusted || !e.detail) return; // keyboard, or a click made by the code
    let now = performance.now(),
      before = lastTap;
    lastTap = { x: e.clientX, y: e.clientY, t: now };
    if (!before || before.t > freshAt || now - before.t > 700 || Math.hypot(e.clientX - before.x, e.clientY - before.y) > 40) return;
    e.preventDefault();
    e.stopPropagation();
  },
  true,
);

// ---- Time limit of the Nommer questions, those of « À revoir » included (#qClock in the quiz menu, off by default, key atlas-chrono).
// The clock belongs to one question: it stops by itself once that question is answered, skipped or left. A step counts for 250 ms at most,
// so that a page put in the background, whose timers are slowed down, does not use up the time.
var CLOCK_KEY = "atlas-chrono",
  clock = { tick: 0 };
function clockSeconds() {
  try {
    return +localStorage.getItem(CLOCK_KEY) || 0;
  } catch {
    return clock.seconds || 0;
  }
}
function clockButtons() {
  for (let b of document.querySelectorAll("#qClock button")) {
    b.setAttribute("aria-pressed", +b.dataset.s === clockSeconds());
    b.onclick = () => {
      clock.seconds = +b.dataset.s;
      try {
        localStorage.setItem(CLOCK_KEY, b.dataset.s);
      } catch {}
      clockButtons();
    };
  }
}
function clockStop() {
  clearInterval(clock.tick);
  $("#quizClock").hidden = true;
}
function clockStart(over) {
  clockStop();
  let cur = quizState.cur,
    total = clockSeconds() * 1000;
  if (total) clockRun($("#quizClock"), total, 250, () => quizState.on && !quizState.lock && quizState.cur === cur, over);
}
// One clock at a time, on the given bar. max: the most a step can count for; alive: false stops it; show(left): called when it moves.
function clockRun(bar, total, max, alive, over, show) {
  clearInterval(clock.tick);
  let left = total,
    last = performance.now(),
    draw = () => {
      bar.firstChild.style.transform = `scaleX(${Math.max(0, left / total)})`;
      bar.classList.toggle("late", left <= total / 4);
      if (show) show(Math.max(0, left));
    };
  draw();
  bar.hidden = false;
  clock.tick = setInterval(() => {
    if (!alive()) {
      clearInterval(clock.tick);
      bar.hidden = true;
      return;
    }
    let now = performance.now();
    left -= Math.min(max, now - last);
    last = now;
    draw();
    if (left > 0) return;
    clearInterval(clock.tick);
    bar.hidden = true;
    over();
  }, 100);
}

// What the lower layers call here (see modes in coeur/modes.js).
registerMode({ answerFind, quitQuiz, startQuiz });

export {
  askQuestion,
  clock,
  clockButtons,
  clockRun,
  freshScreen,
  nextQuestion,
  quitQuiz,
  quizCandidates,
  quizLeft,
  restoreQuizLayers,
  revealAnswer,
  startQuiz,
};
