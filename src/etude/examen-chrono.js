import { C as Vector3 } from "../../vendor/three.bundle.js";
import { $, createEl, examState, layers, names, p1Busy, p1Q, setFadeOthers, shuffle, structures, toast } from "../coeur/etat.js";
import { setViewOffset } from "../coeur/scene.js";
import { flyTo, frameWholeBody, updateViewOffset } from "../rendu/camera.js";
import { displayName } from "../rendu/materiaux.js";
import { setHighlight } from "../rendu/surbrillance.js";
import { markAllChunksDirty, markChunkDirty } from "../coeur/visibilite.js";
import { loadLayer } from "../geometrie/chargement.js";
import { deselect } from "../explorer/selection.js";
import { clock, clockRun, freshScreen } from "./quiz.js";
import { quizAsk } from "./quiz-fiches.js";
import { studyEnter } from "./revision.js";
import { studyExam } from "./progression.js";
import { ANSWER_ADVICE, answerGrade, examRecord, examRevise, otherMode, quitExam } from "./examen.js";

// ---- Timed dissection exam (data/stations.json, made by outils/stations.mjs ; the menu
// offers this exam only when the file is there). Ten
// stations, one at a time, two minutes each, no way back: name the pinned structure (0.5) and answer its question (0.5); two of them have
// no pin (dermatome, space, contents) and count 1 for the question alone. The name is corrected here, the question by the student,
// against the expected answer. examState.timed; examState.list: the stations; examState.pins: the pin of the current one.
var STATION = { count: 10, bare: 2, ms: 12e4, layers: ["skeletal", "joints", "muscular", "arteries", "veins", "nervous"] },
  stationBank = null,
  stationSeen = new Set(),
  stationMark = (n) => String(n).replace(".", ","),
  stationNames = (s) => (s.repere ? s.noms : [...names[s.st.n], ...(s.noms || [])]),
  stationGrade = (text, s) => answerGrade(text, s.st, stationNames(s)),
  stationTitle = (s) => (!s.st ? "Question sans \xE9pingle" : s.repere ? s.noms[0][0].toUpperCase() + s.noms[0].slice(1) : displayName(s.st.n));
function wireTimed() {
  let set = (timed) => {
    for (let b of document.querySelectorAll("#exMode button")) b.setAttribute("aria-pressed", (b.dataset.m === "1") === timed);
    for (let e of document.querySelectorAll("#quizMenu [data-pane='exam'] [data-ex]")) e.hidden = (e.dataset.ex === "1") !== timed;
  };
  for (let b of document.querySelectorAll("#exMode button")) b.onclick = () => set(b.dataset.m === "1");
  set(false);
  $("#exAns2").addEventListener("input", (e) => {
    if (examState.timed) examState.list[examState.cur].ans2 = e.target.value;
  });
}
// The draw favours what several groups were asked, then what has not come up since the page was opened. One question per structure.
function stationDraw(zone) {
  let pool = stationBank
      .filter((s) => !zone || s.z === zone)
      .map((s) => ({ s, k: Math.random() ** (1 / (s.g.length * (stationSeen.has(s) ? 0.05 : 1))) }))
      .sort((a, b) => b.k - a.k)
      .map((x) => x.s),
    used = new Set(),
    pinned = pool.filter((s) => s.s && !used.has(s.s) && used.add(s.s)).slice(0, STATION.count - STATION.bare),
    list = shuffle([...pinned, ...pool.filter((s) => !s.s).slice(0, STATION.bare)]);
  for (let s of list) stationSeen.add(s);
  return list;
}
async function startTimed() {
  let zone = $("#exZone").value,
    title = $("#exZone").selectedOptions[0].textContent;
  studyEnter();
  deselect();
  toast("Pr\xE9paration de l'examen, chargement des muscles, vaisseaux et nerfs\u2026", 18e4);
  let ask = quizAsk,
    n = STATION.layers.map((k) => layers.find((l) => l.key === k));
  try {
    let bank = stationBank || fetch("data/stations.json").then((r) => (r.ok ? r.json() : Promise.reject(r.status)));
    await Promise.all(n.map(loadLayer));
    stationBank = await bank;
  } catch {
    toast("Les questions de l'examen n'ont pas pu \xEAtre charg\xE9es. V\xE9rifiez la connexion.", 5e3);
    return;
  }
  while (p1Busy || p1Q.length || layers.some((l) => l.state === "loading")) await new Promise((p) => setTimeout(p, 50));
  if (ask !== quizAsk || otherMode()) return void toast("");
  studyEnter();
  let byId = new Map(structures.map((s) => [s.id, s]));
  for (let s of stationBank) if (s.s) s.st = byId.get(s.s);
  stationBank = stationBank.filter((s) => !s.s || (s.st && s.st.meshes.length));
  Object.assign(examState, {
    on: true,
    done: false,
    timed: true,
    title,
    list: stationDraw(zone).map((s) => ({ ...s, ans: "", ans2: "", ok: null, pts: null })),
    pins: [],
    cur: 0,
    all: n.flatMap((l) => l.structs).filter((s) => s.meshes.length && !s.veil && !/bursa|sheath/i.test(names[s.n][0])),
    byId,
  });
  examState.show = new Set(examState.all);
  setFadeOthers(false);
  for (let l of layers) l.group.visible = n.includes(l);
  markAllChunksDirty();
  for (let q of ["#bar", "#tools", "#hiddenChip", "#examRes", "#exPrev", "#exHint"]) $(q).hidden = true;
  for (let q of ["#exam", "#examAsk", "#exAns2", "#exQ"]) $(q).hidden = false;
  $("#examTitle").textContent = `Examen \xB7 ${title}`;
  setViewOffset(-1);
  stationShow(0);
}
// The structures covering the pinned one are lifted, as at the dissection table; only what changes is redrawn.
function stationPlace(s) {
  let off = new Set((s.ote || []).map((id) => examState.byId.get(id)));
  for (let t of examState.all) {
    if (examState.show.has(t) !== off.has(t)) continue;
    if (off.has(t)) examState.show.delete(t);
    else examState.show.add(t);
    markChunkDirty(t);
  }
  $("#pins").textContent = "";
  examState.pins = [];
  examState.frame = () => frameWholeBody();
  if (!s.st) return examState.frame();
  let el = createEl("div", "pin cur");
  el.innerHTML = '<svg viewBox="0 0 34 40" aria-hidden="true"><path d="M3.5 1.5h27a2 2 0 0 1 1.8 2.9L17 39 1.7 4.4a2 2 0 0 1 1.8-2.9z"/></svg>';
  el.append(createEl("span", "", String(examState.cur + 1)));
  $("#pins").append(el);
  let p = new Vector3(...s.p);
  examState.pins = [{ st: s.st, p, el, ans: "" }];
  updateViewOffset();
  examState.frame = () => flyTo(p, 0.11, new Vector3(...s.d));
  examState.frame();
}
function stationShow(i) {
  freshScreen();
  examState.cur = i;
  let s = examState.list[i],
    last = i === examState.list.length - 1;
  $("#exAns").hidden = !s.st;
  $("#exAns").value = $("#exAns2").value = "";
  $("#exQ").textContent = s.st ? s.q : `Sans \xE9pingle : ${s.q}`;
  $("#exNext").textContent = last ? "Terminer et corriger" : "Station suivante";
  $("#exEnd").hidden = true;
  setViewOffset(-1);
  stationPlace(s);
  let shown = "";
  clockRun($("#examClock"), STATION.ms, Infinity, () => examState.timed && !examState.done && examState.cur === i, stationNext, (left) => {
    let t = Math.ceil(left / 1000),
      text = `Station ${i + 1} sur ${examState.list.length} \xB7 ${Math.floor(t / 60)}:${String(t % 60).padStart(2, "0")}`;
    if (text !== shown) $("#examCount").textContent = shown = text;
  });
}
function stationNext() {
  if (examState.cur + 1 < examState.list.length) stationShow(examState.cur + 1);
  else finishTimed();
}
function stationScore() {
  let sum = 0,
    due = 0;
  for (let s of examState.list) {
    sum += (s.ok ? 0.5 : 0) + (s.pts || 0);
    due += s.pts === null;
  }
  $("#examCount").textContent = `Note${due ? " provisoire" : ""} : ${stationMark(sum)} / ${examState.list.length}` + (due ? ` \xB7 ${due} \xE0 juger` : "");
  if (stationTried()) studyExam(due ? "Examen, pas entièrement jugé" : "Examen", examState.title, sum, examState.list.length);
}
// An exam left blank is not a mark.
function stationTried() {
  return examState.list.some((s) => s.ans.trim() || s.ans2.trim());
}
function finishTimed() {
  examState.done = true;
  examState.time = Date.now();
  clearInterval(clock.tick);
  $("#examClock").hidden = true;
  document.activeElement?.blur();
  $("#examAsk").hidden = true;
  let box = $("#examRes"),
    rows = [];
  box.hidden = false;
  box.textContent = "";
  box.append(createEl("p", "en", "Le nom est corrig\xE9 automatiquement : touchez \xAB Juste \xBB ou \xAB Faux \xBB pour le rectifier. Les noms manqu\xE9s reviendront dans \xAB \xC0 revoir aujourd'hui \xBB. Pour la question, comparez votre r\xE9ponse \xE0 celle attendue et donnez-vous les points."));
  examState.list.forEach((s, i) => {
    let row = createEl("div", "row station"),
      what = createEl("button", "what"),
      ask = createEl("div", "ask"),
      choice = createEl("div", "marks"),
      full = s.st ? 0.5 : 1;
    let grade = s.st ? stationGrade(s.ans, s) : "";
    s.ok = s.st ? grade === "juste" : null;
    if (!s.ans2.trim()) s.pts = 0;
    what.append(createEl("b", "", stationTitle(s)));
    if (s.st) what.append(createEl("span", "yours", s.ans.trim() ? `Votre r\xE9ponse : ${s.ans.trim()}` : "Pas de r\xE9ponse"));
    let advice = s.st && !s.repere ? ANSWER_ADVICE[grade] : "";
    if (advice) what.append(createEl("span", "yours", advice));
    what.onclick = () => stationSee(i);
    let mine = s.ans2.trim();
    ask.append(
      createEl("b", "", s.q),
      createEl("span", "yours", mine ? `Votre r\xE9ponse : ${mine}` : "Pas de r\xE9ponse"),
      createEl("span", "due", `Attendu : ${s.a}`),
    );
    let verdict = createEl("button", "verdict"),
      marks = (full === 1 ? [1, 0.5, 0] : [0.5, 0]).map((v) => {
        let b = createEl("button", "", stationMark(v));
        b.setAttribute("aria-label", `${stationMark(v)} point pour la question ${i + 1}`);
        b.onclick = () => ((s.pts = v), draw());
        choice.append(b);
        return [b, v];
      }),
      draw = () => {
        row.classList.toggle("ok", !!s.ok);
        verdict.textContent = s.ok ? "Juste" : "Faux";
        for (let [b, v] of marks) b.setAttribute("aria-pressed", s.pts === v);
        stationScore();
      };
    verdict.title = "Changer la correction";
    verdict.onclick = () => ((s.ok = !s.ok), examRevise(s.repere ? null : s.st.n, s.ok), draw());
    row.append(createEl("span", "num", String(i + 1)), what);
    if (s.st) row.append(verdict);
    else row.classList.add("bare");
    row.append(ask, choice);
    rows.push([row, draw]);
    box.append(row);
  });
  let btns = createEl("div", "endBtns"),
    again = createEl("button", "btn", "Nouvel examen"),
    quit = createEl("button", "btn", "Quitter");
  again.onclick = () => (quitExam(true), startTimed());
  quit.onclick = () => quitExam();
  btns.append(again, quit);
  box.append(btns);
  for (let [, draw] of rows) draw();
  let named = examState.list.filter((s) => s.st);
  if (stationTried()) examRecord(named.map((s) => [s.repere ? null : s.st.n, s.ok]));
  box.scrollTop = 0;
  setViewOffset(-1);
  stationSee(examState.cur);
}
function stationSee(i) {
  examState.cur = i;
  let s = examState.list[i];
  $("#examRes")
    .querySelectorAll(".row")
    .forEach((r, k) => r.classList.toggle("cur", k === i));
  stationPlace(s);
  setHighlight(s.st || null);
}
// Back to what the training exam expects of the panel.
function timedClear() {
  clearInterval(clock.tick);
  examState.timed = false;
  examState.list = examState.all = examState.byId = null;
  for (let q of ["#examClock", "#exAns2", "#exQ"]) $(q).hidden = true;
  for (let q of ["#exAns", "#exPrev", "#exEnd"]) $(q).hidden = false;
  $("#exNext").textContent = "Suivante";
}

export { finishTimed, startTimed, stationGrade, stationNext, stationSee, timedClear, wireTimed };
