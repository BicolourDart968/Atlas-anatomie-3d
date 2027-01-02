import { $, course, createEl, layers, names, setCourse, setFadeOthers, shuffle, structures, toast } from "../coeur/etat.js";
import { cases, quizState } from "../coeur/modes.js";
import { frameStructures } from "../rendu/camera.js";
import { displayName } from "../rendu/materiaux.js";
import { setHighlight } from "../rendu/surbrillance.js";
import { markAllChunksDirty } from "../coeur/visibilite.js";
import { setLayer } from "../geometrie/chargement.js";
import { closeOverlays } from "../explorer/couches.js";
import { freshScreen, nextQuestion, quitQuiz, quizLeft, restoreQuizLayers, startQuiz } from "./quiz.js";
import { leaveBrain } from "../modes/cerveau.js";
import { review, reviewRecord } from "./revision.js";
import { shownApply, shownRead, subject, subjectPart } from "./cours.js";
import { qcm } from "./qcm.js";
import { enterMotion, leaveMotion } from "../modes/mouvement.js";
import { examRegions } from "./examen.js";

// ---- Course chapters (data/cours.json) and the Fiches musculaires quiz.
var courseFiches = [];
function initCourse(c) {
  if (!c) return;
  setCourse(c);
  shownRead();
  shownApply();
  let by = new Map();
  names.forEach((x, k) => by.has(x[0]) || by.set(x[0], k));
  let id = (e) => by.get(e),
    ok = (k) => k != null;
  // A more precise French name than that of index.json, for two structures that have the same.
  for (let [e, fr] of Object.entries(c.noms || {})) {
    let k = id(e);
    if (ok(k)) names[k][1] = fr;
  }
  for (let [e, al] of Object.entries(c.alias)) {
    let k = id(e);
    if (ok(k)) names[k].push(...al);
  }
  for (let t of c.themes) t.set = new Set(t.n.map(id).filter(ok));
  for (let [e, f] of Object.entries(c.fiches)) {
    let k = id(e);
    if (ok(k))
      courseFiches.push({
        k,
        ...f,
      });
  }
  let og = {};
  let R = c.exam.map((x) => ({
    g: x.g,
    id: x.id,
    fr: x.t,
    box: x.box,
    views: x.views,
    deep: x.deep,
    ns: new Set(x.n.map(id).filter(ok)),
  }));
  for (let r of examRegions) r.g = "Autres r\xE9gions";
  examRegions.unshift(...R);
  let rs = $("#exRegion");
  rs.textContent = "";
  og = {};
  for (let r of examRegions) {
    if (!og[r.g]) {
      og[r.g] = createEl("optgroup");
      og[r.g].label = r.g;
      rs.append(og[r.g]);
    }
    let o = createEl("option", "", r.fr);
    o.value = r.id;
    og[r.g].append(o);
  }
  rs.value = R[0].id;
  rs.onchange();
}
// Changes when another quiz is asked for: a chapter still loading then no longer starts its own.
var quizAsk = 0;
async function startQuizFromMenu(m) {
  if (m === "motion") {
    closeOverlays();
    leaveMotion();
    return enterMotion({ quiz: true });
  }
  if (review.on || cases.on || qcm.on) quitQuiz();
  leaveBrain();
  let ask = ++quizAsk;
  let t = subjectPart();
  quizState.th = t ? t.set : null;
  if (m === "fiche" && !courseFiches.length) {
    toast("Fiches indisponibles.");
    return;
  }
  if (t || m === "fiche") {
    closeOverlays();
    if (!quizState.lay) quizState.lay = layers.map((r) => r.on);
    let need = new Set();
    if (t)
      for (let s of structures) {
        if (t.set.has(s.n)) need.add(s.sys);
      }
    if (m === "fiche") need.add(layers.findIndex((r) => r.key === "muscular"));
    for (let r of layers) {
      if (/^(regions|reference|fascia|insertions)$/.test(r.key)) need.delete(r.i);
    }
    if (!need.size) {
      toast("Ce chapitre n'a pas de structure affichable en 3D.");
      return;
    }
    toast("Chargement des couches…", 6e4);
    try {
      await Promise.all(layers.map((r) => setLayer(r, need.has(r.i))));
    } catch {
      if (ask !== quizAsk) return;
      toast("");
      restoreQuizLayers();
      return;
    }
    if (ask !== quizAsk) return;
    toast("");
  }
  startQuiz(m, false, subject.only && !!t);
  if (quizState.on) {
    if (t) $("#quizMode").textContent += " \xB7 " + t.full;
  } else restoreQuizLayers();
}
function nextFicheQuestion() {
  let P = courseFiches.filter((f) => !quizState.th || quizState.th.has(f.k));
  if (P.length < 4) P = courseFiches;
  let f,
    left = quizLeft(P, (x) => x.k);
  do f = left[(Math.random() * left.length) | 0];
  while (left.length > 1 && quizState.cur && quizState.cur.k === f.k);
  askFiche(P, f);
}
// Shows a question about the fiche f; the wrong answers come from P first.
function askFiche(P, f) {
  freshScreen();
  Object.assign(quizState, {
    cur: f,
    tries: 0,
    lock: false,
  });
  $("#quizScore").textContent = `${quizState.score} / ${quizState.total}`;
  let T = [
      ["n", "Innervation"],
      ["a", "Action"],
      ["o", "Origine"],
      ["i", "Terminaison"],
      ["w", ""],
    ][(Math.random() * 5) | 0],
    e = $("#quizPrompt"),
    n = $("#quizChoices");
  n.textContent = "";
  e.textContent = "";
  let st = structures.filter((s) => s.n === f.k && s.meshes.length && !s.hidden && layers[s.sys].on);
  // A whole muscle the atlas only has in heads or parts (biceps, deltoid, trapezius): show one of them; none: clear the last highlight.
  if (!st.length) {
    let b = " of " + names[f.k][0].replace(/ muscle$/, "").toLowerCase();
    st = structures.filter(
      (s) =>
        layers[s.sys].key === "muscular" && s.meshes.length && !s.hidden && !/bursa/i.test(s.id) && names[s.n][0].toLowerCase().includes(b),
    );
  }
  let s0 = st.find((s) => s.side !== 2) || st[0],
    show = () => {
      if (s0) {
        setFadeOthers(true);
        setHighlight(s0);
        markAllChunksDirty();
        frameStructures(s0, 2.6);
      } else {
        setFadeOthers(false);
        setHighlight(null);
        markAllChunksDirty();
      }
    },
    opts;
  if (T[0] === "w") {
    e.append("Quel muscle ?", createEl("small", "", "Origine : " + f.o + " \xB7 Terminaison : " + f.i));
    setFadeOthers(false);
    setHighlight(null);
    markAllChunksDirty();
    let o = [],
      seen = new Set([displayName(f.k)]);
    for (let x of shuffle([...P, ...courseFiches])) {
      if (!seen.has(displayName(x.k)) && o.length < 3) {
        seen.add(displayName(x.k));
        o.push(x);
      }
    }
    opts = shuffle([[displayName(f.k), true], ...o.map((x) => [displayName(x.k), false])]);
  } else {
    e.append(T[1] + " : " + displayName(f.k) + " ?");
    show();
    // Also left out: the answers of other muscles that would be right here too, or right but less complete (proches, data/cours.json).
    let o = [],
      seen = new Set([f[T[0]], ...(course.proches?.[T[0]]?.[names[f.k][0]] || []).map((m) => course.fiches[m]?.[T[0]])]);
    for (let x of shuffle([...P, ...courseFiches])) {
      if (!seen.has(x[T[0]]) && o.length < 3) {
        seen.add(x[T[0]]);
        o.push(x[T[0]]);
      }
    }
    opts = shuffle([[f[T[0]], true], ...o.map((v) => [v, false])]);
  }
  let right;
  for (let [v, good] of opts) {
    let h = createEl("button", "btn", v);
    if (good) right = h;
    h.onclick = () => {
      if (quizState.lock) return;
      quizState.lock = true;
      quizState.total++;
      if (good) quizState.score++;
      reviewRecord(f.k, good);
      h.classList.add(good ? "ok" : "bad");
      right.classList.add("ok");
      let dl = createEl("dl");
      for (let [k, l] of [
        ["o", "Origine"],
        ["i", "Terminaison"],
        ["a", "Action"],
        ["n", "Innervation"],
      ])
        dl.append(createEl("dt", "", l), createEl("dd", "", f[k]));
      let nx = createEl("button", "btn", "Suivante");
      nx.onclick = nextQuestion;
      n.append(createEl("b", "", displayName(f.k)), dl, nx);
      show();
      $("#quizScore").textContent = `${quizState.score} / ${quizState.total}`;
      nx.scrollIntoView({
        block: "nearest",
      });
    };
    n.append(h);
  }
}

function quizAskNext() {
  return ++quizAsk;
}

// What other files change here (an import is read-only).
function setQuizAsk(v) {
  return (quizAsk = v);
}

export { askFiche, courseFiches, initCourse, nextFicheQuestion, quizAsk, quizAskNext, setQuizAsk, startQuizFromMenu };
