// ---- Clinical cases, taken out of app.js. app.js and this file import each other, and this one is evaluated first: nothing here reads a
// name of app.js before a function is called.
import { Se as Sphere, C as Vector3 } from "./vendor/three.bundle.js";
import {
  $,
  THIN_LAYERS,
  canvas,
  createEl,
  flyTo,
  frameStructures,
  frameWholeBody,
  freshScreen,
  layers,
  markAllChunksDirty,
  quitQuiz,
  quizState,
  raycastAt,
  raycaster,
  requestRender,
  reviewIndex,
  setFadeOthers,
  setHighlight,
  setLayer,
  setViewOffset,
  shuffle,
  structsByEnglishName,
  structureLabel,
  structures,
  studyAnswer,
  studyEnter,
  studyRestore,
  studyResult,
  studySave,
  subject,
  toast,
  unionBoxes,
  updateHiddenChip,
  updateViewOffset,
} from "./app.js";

// ---- Clinical cases (« Cas cliniques »: data/cas.json, made by outils/cas.mjs, fetched only when the quiz is opened). A case is a short
// patient story, then one question: touch the damaged structure, or choose the deficit among four. Only the structures of the case are
// shown (caseKeep, a filter of isShown), on the side of the case, and only their layers are loaded. The correction highlights the target,
// turns the rest transparent (layer.xray, not « Estomper », which would hide the muscles and vessels around) and explains. It runs in the
// quiz panel (quizState.mode "cas": score and lock are the quiz's own, « Passer » and « Montrer la réponse » too) and gives the explorer
// back like the review (studySave). Nothing goes into the Leitner boxes.
var CASE_THEMES = {
    "membre-superieur": "Membre supérieur",
    "membre-inferieur": "Membre inférieur",
    tronc: "Tronc",
    "tete-cou-neuro": "Tête, cou et neuro",
  },
  // token: changes at each screen, so that a loading that finishes late does nothing.
  cases = { on: false, all: null, theme: "", deck: [], count: 0, cur: null, targets: [], done: false, token: 0, saved: null },
  caseKeep = null;
async function startCases(theme = "") {
  // studySave would note an atlas without layers, and give that back.
  if (!structures.length) return toast("L'atlas se charge encore. Réessayez dans un instant.");
  studyEnter();
  let token = ++cases.token;
  Object.assign(cases, { on: true, cur: null, targets: [], done: false, saved: studySave() });
  Object.assign(quizState, { on: true, mode: "cas", th: null, cur: null, score: 0, total: 0, tries: 0, lock: true });
  $("#quiz").classList.add("cas");
  $("#quiz").hidden = false;
  updateHiddenChip();
  caseScreen("Cas cliniques", "Chargement des cas\u2026");
  if (!cases.all) {
    try {
      let r = await fetch("data/cas.json");
      if (!r.ok) throw new Error("HTTP " + r.status);
      cases.all = await r.json();
    } catch {
      if (token === cases.token) {
        quitQuiz();
        toast("Les cas cliniques n'ont pas pu être chargés.", 4e3);
      }
      return;
    }
  }
  if (token === cases.token) theme ? caseStart(theme) : caseMenu();
}
// Called by quitQuiz.
function casesEnd() {
  let s = cases.saved;
  cases.token++;
  Object.assign(cases, { on: false, deck: [], cur: null, targets: [], saved: null });
  caseKeep = null;
  $("#quiz").classList.remove("cas", "qcm");
  caseButtons(true, false);
  studyRestore(s);
}
// The buttons under the panel: « Passer » reads « Suivant » once the case is corrected.
function caseButtons(skip, reveal, next = false) {
  let b = $("#qSkip");
  b.hidden = !skip;
  b.textContent = next ? "Suivant" : "Passer";
  b.classList.toggle("primary", next);
  $("#qReveal").hidden = !reveal;
}
// Empties the panel and writes its head: mode line and one or two paragraphs.
function caseScreen(mode, ...lines) {
  freshScreen();
  $("#quizMode").textContent = mode;
  $("#quizScore").textContent = quizState.total ? `${quizState.score} / ${quizState.total}` : "";
  $("#quizPrompt").textContent = "";
  $("#quizPrompt").append(...lines.map((l, i) => l && createEl(i ? "span" : "b", "", l)).filter(Boolean));
  $("#quizChoices").textContent = "";
  $("#quiz").scrollTop = 0;
  caseButtons(false, false);
}
function caseChoice(label, onclick) {
  let b = createEl("button", "btn", label);
  b.onclick = onclick;
  $("#quizChoices").append(b);
  return b;
}
// Nothing highlighted nor transparent.
function caseClear() {
  setFadeOthers(false);
  for (let r of layers) r.xray = false;
  setHighlight(null);
  markAllChunksDirty();
}
function caseMenu() {
  cases.token++;
  quizState.lock = true;
  quizState.score = quizState.total = 0;
  caseScreen("Cas cliniques", "Choisissez un thème", "Un patient, une question : touchez la structure lésée ou trouvez le déficit.");
  let themes = [...new Set(cases.all.map((c) => c.theme))].sort(
    (a, b) => Object.keys(CASE_THEMES).indexOf(a) - Object.keys(CASE_THEMES).indexOf(b),
  );
  for (let t of ["", ...themes]) {
    let n = cases.all.filter((c) => !t || c.theme === t).length;
    caseChoice(`${t ? CASE_THEMES[t] || t : "Tous les thèmes"} \xB7 ${n} cas`, () => caseStart(t));
  }
  setViewOffset(-1);
  requestRender();
}
function caseStart(theme) {
  quizState.score = quizState.total = 0;
  cases.theme = theme;
  cases.deck = shuffle(cases.all.filter((c) => !theme || c.theme === theme));
  cases.count = cases.deck.length;
  caseNext();
}
// The structures of these names, in the layer the quizzes show them in, on the side of the case (median ones always).
function caseStructures(list, side) {
  let want = side === "l" ? 1 : side === "r" ? 2 : 0;
  return list.flatMap((en) => {
    let q = reviewIndex().get(en);
    return q ? structsByEnglishName.get(en).filter((s) => s.sys === q.sys && (!want || !s.side || s.side === want)) : [];
  });
}
async function caseNext() {
  clearTimeout(quizState.timer);
  let c = cases.deck.shift();
  if (!c) return caseSummary();
  let token = ++cases.token,
    targets = caseStructures(c.cible, c.cote),
    shown = [...targets, ...caseStructures(c.montre, c.cote)],
    need = new Set(shown.map((s) => s.sys)),
    mode = `Cas ${cases.count - cases.deck.length} sur ${cases.count} \xB7 ${c.titre}`;
  Object.assign(cases, { cur: c, targets: [], done: false });
  quizState.cur = null;
  quizState.lock = true;
  quizState.tries = 0;
  caseClear();
  caseScreen(mode, "", "Chargement\u2026");
  try {
    await Promise.all(layers.map((r) => setLayer(r, need.has(r.i))));
  } catch {
    if (token !== cases.token) return;
    caseScreen(mode, "", "Les modèles de ce cas n'ont pas pu être chargés.");
    caseButtons(true, false, true);
    return;
  }
  if (token !== cases.token) return;
  caseKeep = new Set(shown.filter((s) => s.meshes.length));
  cases.targets = targets.filter((s) => s.meshes.length);
  // Nothing to show or to touch: go on to the next one.
  if (!cases.targets.length) return caseNext();
  markAllChunksDirty();
  caseScreen(mode, "", c.enonce);
  $("#quizPrompt").append(createEl("strong", "", c.question));
  quizState.cur = cases.targets;
  quizState.lock = false;
  caseButtons(true, !c.choix);
  if (c.choix) {
    // Shuffled: the place of the right answer in the file says nothing.
    for (let k of shuffle([0, 1, 2, 3])) {
      let b = caseChoice(c.choix[k], () => {
        if (quizState.lock) return;
        b.classList.add(k === c.bon ? "ok" : "bad");
        caseAnswer(k === c.bon);
      });
      b.dataset.k = k;
    }
  }
  setViewOffset(-1);
  updateViewOffset();
  cases.dir = caseSide();
  caseFrame();
}
// The side to look from at first: where the target shows best (a tendon from behind), with a handicap for the unusual sides, so that the
// front stays the rule. Some vertices of the target are tested, with parallel rays.
var CASE_SIDES = [
  [0, 0, 1, 0],
  [1, 0, 1, 0.15],
  [-1, 0, 1, 0.15],
  [1, 0, 0, 0.25],
  [-1, 0, 0, 0.25],
  [0, 0, -1, 0.25],
  [1, 0, -1, 0.3],
  [-1, 0, -1, 0.3],
  [0, 1, 0.2, 0.45],
  [0, -1, 0.2, 0.45],
];
function caseSide() {
  let meshes = [...caseKeep].map((s) => s.meshes[0]),
    pts = cases.targets.flatMap((s) => {
      let P = s.chunk.pos,
        step = Math.max(1, Math.floor((s.v1 - s.v0) / 16)),
        out = [];
      for (let v = s.v0; v < s.v1; v += step) out.push(new Vector3(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]));
      return out;
    }),
    best = null,
    most = -1;
  for (let [x, y, z, handicap] of CASE_SIDES) {
    let d = new Vector3(x, y, z).normalize(),
      back = d.clone().negate(),
      n = 0;
    for (let p of pts) {
      raycaster.set(p.clone().addScaledVector(d, 2), back);
      let h = raycaster.intersectObjects(meshes, false)[0];
      if (h && cases.targets.includes(h.object.userData.st)) n++;
    }
    n = n / pts.length - handicap;
    if (n > most) {
      most = n;
      best = d;
    }
  }
  return best;
}
// On a phone the panel hides the bottom of the view: step back until the framed sphere fits in what is left.
function caseFrame() {
  let w = canvas.clientWidth,
    h = canvas.clientHeight,
    k = Math.max(1, Math.min(w, h) / (w < 900 ? h - $("#quiz").offsetHeight : h));
  if (cases.done) frameStructures(cases.targets, 1.3 * k);
  else if (caseKeep) {
    let s = unionBoxes([...caseKeep]).getBoundingSphere(new Sphere());
    flyTo(s.center, s.radius * k, cases.dir.clone());
  }
  else frameWholeBody();
}
function caseTap(st, e) {
  if (quizState.lock || cases.cur.choix) return;
  if (cases.targets.includes(st) || caseNear(e)) return caseAnswer(!quizState.tries);
  if (!st) return;
  quizState.tries++;
  toast(`Non, ceci est : ${structureLabel(st)}`);
  if (quizState.tries >= 3) caseAnswer(null);
}
// A nerve runs a few pixels from its artery on a phone: a thin target visible under the finger counts, whatever was picked.
function caseNear(e) {
  if (e.pointerType === "mouse" || !THIN_LAYERS.has(layers[cases.targets[0].sys].key)) return false;
  let meshes = [...caseKeep].map((s) => s.meshes[0]);
  // Two circles of 4 and 8 pixels, and the centre first.
  for (let k = 0; k < 17; k++) {
    let a = (k * Math.PI) / 4,
      r = 4 * Math.ceil(k / 8),
      h = raycastAt(e.clientX + r * Math.cos(a), e.clientY + r * Math.sin(a), meshes);
    if (h && cases.targets.includes(h.object.userData.st)) return true;
  }
  return false;
}
// right: true scores, false is a wrong choice or a target found after a mistake, null shows the answer.
function caseAnswer(right) {
  let c = cases.cur,
    touched = !c.choix && right !== null;
  cases.done = quizState.lock = true;
  quizState.total++;
  if (right) quizState.score++;
  studyResult("cas:" + c.id, right ? 1 : 0, 1);
  studyAnswer(subject.now?.cas === c.theme ? subject.now.id : "topo", !!right);
  for (let r of layers) r.xray = [...caseKeep].some((s) => s.sys === r.i);
  setHighlight(null, { members: new Set(cases.targets), sys: new Set(cases.targets.map((s) => s.sys)) });
  markAllChunksDirty();
  let verdict = right ? "Bonne réponse." : touched ? "Trouvé, après une erreur." : right === false ? "Ce n'est pas ça." : "Réponse.",
    box = $("#quizChoices"),
    picked = [...box.children].filter((b) => b.classList.contains("bad") || +b.dataset.k === c.bon);
  for (let b of picked) if (+b.dataset.k === c.bon) b.classList.add("ok");
  caseScreen($("#quizMode").textContent, verdict, [...new Set(cases.targets.map(structureLabel))].join(", "));
  let story = createEl("details");
  story.append(createEl("summary", "", "Relire l'énoncé"), createEl("p", "", c.enonce + " " + c.question));
  box.append(...picked, createEl("p", "", c.explication), createEl("small", "", "Sources : " + c.sources.join(" ; ")), story);
  caseButtons(true, false, true);
  setViewOffset(-1);
  updateViewOffset();
  caseFrame();
}
function caseSummary() {
  let { score, total } = quizState;
  cases.token++;
  quizState.lock = true;
  cases.done = false;
  caseClear();
  caseScreen(
    "Cas cliniques",
    "Série terminée",
    `${score} bonne${score > 1 ? "s" : ""} réponse${score > 1 ? "s" : ""} sur ${total} \xB7 ${CASE_THEMES[cases.theme] || cases.theme || "tous les thèmes"}.`,
  );
  caseChoice("Recommencer cette série", () => caseStart(cases.theme));
  caseChoice("Choisir un autre thème", caseMenu);
  setViewOffset(-1);
}

// What app.js sets here (an import is read-only).
function setCaseKeep(set) {
  caseKeep = set;
}

export {
  caseAnswer,
  caseButtons,
  caseChoice,
  caseFrame,
  caseKeep,
  caseNext,
  caseScreen,
  caseTap,
  cases,
  casesEnd,
  setCaseKeep,
  startCases,
};
