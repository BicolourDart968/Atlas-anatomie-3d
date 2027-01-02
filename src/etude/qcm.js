import * as suivi from "../../suivi.js";
import { $, createEl, shuffle, structures, toast } from "../coeur/etat.js";
import { brainSaved, quizState } from "../coeur/modes.js";
import { requestRender, setViewOffset } from "../coeur/scene.js";
import { updateViewOffset } from "../rendu/camera.js";
import { deselect, updateHiddenChip } from "../explorer/selection.js";
import { quitQuiz } from "./quiz.js";
import { toggleBrain } from "../modes/cerveau.js";
import { loadNeuro, neuro } from "../modes/etude-snc.js";
import { studyCut } from "../modes/coupes-cerveau.js";
import { studyEnter } from "./revision.js";
import { isAnnale, shown } from "./cours.js";
import { studyAnswer, studyResult } from "./progression.js";
import { caseButtons, caseChoice, caseScreen } from "./cas.js";

// ---- QCM of past exams on the central nervous system (data/qcm.json, fetched when the quiz is opened; format in outils/coupes-qcm.mjs). A
// question has five statements, each to be judged true or false; « Corriger » marks them and gives the reason of every one. The score counts
// statements. It runs in the quiz panel (quizState.mode "qcm") and leaves the 3D view as it is; « Voir la coupe » ends the quiz and opens
// the section of the course that the question is about. Nothing goes into the Leitner boxes.
var qcm = { on: false, all: null, theme: "", deck: [], count: 0, cur: null, answers: [], done: false, token: 0 };
async function startQcm() {
  if (!structures.length) return toast("L'atlas se charge encore. Réessayez dans un instant.");
  studyEnter();
  deselect();
  let token = ++qcm.token;
  Object.assign(qcm, { on: true, cur: null, done: false });
  Object.assign(quizState, { on: true, mode: "qcm", th: null, cur: null, score: 0, total: 0, tries: 0, lock: true });
  $("#quiz").classList.add("cas", "qcm");
  $("#quiz").hidden = false;
  $("#tools").hidden = true;
  $("#bar").hidden = true;
  updateHiddenChip();
  caseScreen("QCM du SNC", "Chargement des questions…");
  if (!qcm.all) {
    try {
      let r = await fetch("data/qcm.json");
      if (!r.ok) throw new Error("HTTP " + r.status);
      qcm.all = await r.json();
    } catch {
      if (token === qcm.token) {
        quitQuiz();
        toast("Les QCM n'ont pas pu être chargés.", 4e3);
      }
      return;
    }
  }
  if (token === qcm.token) qcmMenu();
}
// Called by quitQuiz.
function qcmEnd() {
  qcm.token++;
  Object.assign(qcm, { on: false, deck: [], cur: null });
  $("#quiz").classList.remove("cas", "qcm");
  caseButtons(true, false);
}
function qcmMenu() {
  qcm.cur = null;
  quizState.lock = true;
  quizState.score = quizState.total = 0;
  qcm.list = qcm.all.questions.filter((q) => shown.annales || !isAnnale(q));
  caseScreen("QCM du SNC", "Système nerveux central", "Jugez chaque proposition vraie ou fausse : la correction justifie les cinq.");
  for (let t of ["", ...Object.keys(qcm.all.themes)]) {
    let n = qcm.list.filter((q) => !t || q.theme === t).length;
    if (!n) continue;
    caseChoice(`${t ? qcm.all.themes[t] : "Toutes les questions"} · ${n}`, () => qcmStart(t));
  }
  setViewOffset(-1);
  requestRender();
}
function qcmStart(theme) {
  quizState.score = quizState.total = 0;
  qcm.theme = theme;
  qcm.deck = shuffle(qcm.list.filter((q) => !theme || q.theme === theme));
  qcm.count = qcm.deck.length;
  qcmNext();
}
function qcmNext() {
  let q = (qcm.cur = qcm.deck.shift());
  if (!q) return qcmSummary();
  Object.assign(qcm, { answers: q.p.map(() => null), done: false });
  quizState.lock = false;
  caseScreen(`QCM ${qcm.count - qcm.deck.length} sur ${qcm.count} · ${qcm.all.themes[q.theme]}`, "", q.enonce);
  let check = createEl("button", "btn primary", "Corriger");
  check.disabled = true;
  check.onclick = qcmCorrect;
  q.p.forEach(([text], k) => {
    let row = createEl("div", "qcmp"),
      pick = createEl("div", "qcmvf");
    for (let [label, value] of [
      ["Vrai", true],
      ["Faux", false],
    ]) {
      let b = createEl("button", "btn", label);
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", `${label} : proposition ${"ABCDE"[k]}`);
      b.onclick = () => {
        if (qcm.done) return;
        qcm.answers[k] = value;
        for (let x of pick.children) x.setAttribute("aria-pressed", x === b);
        check.disabled = qcm.answers.includes(null);
      };
      pick.append(b);
    }
    row.append(createEl("p", "", `${"ABCDE"[k]}. ${text}`), pick);
    $("#quizChoices").append(row);
  });
  $("#quizChoices").append(check);
  caseButtons(true, true);
  setViewOffset(-1);
  updateViewOffset();
}
// Marks the statements; those left unanswered (« Montrer la réponse ») count as wrong.
function qcmCorrect() {
  let q = qcm.cur;
  if (!q || qcm.done) return;
  qcm.done = quizState.lock = true;
  let good = q.p.filter(([, value], k) => qcm.answers[k] === value).length;
  quizState.score += good;
  quizState.total += q.p.length;
  studyResult("qcm:" + suivi.textKey(q.enonce), good, q.p.length);
  studyAnswer("neu", good, q.p.length);
  caseScreen($("#quizMode").textContent, `${good} sur ${q.p.length}`, q.enonce);
  let box = $("#quizChoices");
  q.p.forEach(([text, value, why], k) => {
    let a = qcm.answers[k],
      row = createEl("div", `qcmp ${a === value ? "ok" : "bad"}`);
    row.append(
      createEl("p", "", `${"ABCDE"[k]}. ${text}`),
      createEl("b", "", value ? "Vrai" : "Faux"),
      ` · ${why} `,
      createEl("small", "", a === null ? "Sans réponse." : a === value ? "Bonne réponse." : `Vous aviez répondu ${a ? "vrai" : "faux"}.`),
    );
    box.append(row);
  });
  if (q.note) box.append(createEl("p", "", q.note));
  box.append(createEl("small", "", q.ref));
  if (q.coupe != null) caseChoice("Voir la coupe en 3D (quitte le quiz)", () => qcmSection(q.coupe).catch(() => {}));
  caseButtons(true, false, true);
  setViewOffset(-1);
  updateViewOffset();
}
async function qcmSection(k) {
  quitQuiz();
  await toggleBrain();
  await loadNeuro();
  if (brainSaved) await studyCut(neuro.coupes.find((c) => c.bilan === k));
}
function qcmSummary() {
  let { score, total } = quizState;
  quizState.lock = true;
  caseScreen("QCM du SNC", "Série terminée", `${score} proposition${score > 1 ? "s" : ""} juste${score > 1 ? "s" : ""} sur ${total}.`);
  caseChoice("Recommencer cette série", () => qcmStart(qcm.theme));
  caseChoice("Choisir un autre thème", qcmMenu);
  setViewOffset(-1);
}

export { qcm, qcmCorrect, qcmEnd, qcmNext, startQcm };
