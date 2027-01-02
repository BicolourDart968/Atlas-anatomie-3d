import { Vt as Box3, Ee as Plane, uo as Raycaster, Se as Sphere, C as Vector3 } from "./vendor/three.bundle.js";
import { grader } from "./reponses.js";
import * as leitner from "./leitner.js";
import {
  $,
  createEl,
  examState,
  layers,
  names,
  p1Busy,
  p1Q,
  setFadeOthers,
  shuffle,
  structsByEnglishName,
  structures,
  toast,
} from "./src/coeur/etat.js";
import { brainSaved, masteryKeep, motion, quizState, topo } from "./src/coeur/modes.js";
import { renderer, requestRender, scene, setViewOffset } from "./src/coeur/scene.js";
import { fitDistance, flyTo, frameWholeBody, unionBoxes, updateViewOffset } from "./src/rendu/camera.js";
import { displayName } from "./src/rendu/materiaux.js";
import { setHighlight } from "./src/rendu/surbrillance.js";
import { markAllChunksDirty, markChunkDirty } from "./src/coeur/visibilite.js";
import { bi } from "./src/geometrie/assemblage.js";
import { loadLayer } from "./src/geometrie/chargement.js";
import { female } from "./src/geometrie/structures-ajoutees.js";
import {
  clock,
  clockRun,
  closeOverlays,
  deselect,
  freshScreen,
  leaveBrain,
  plural,
  quitQuiz,
  quizAsk,
  quizAskNext,
  reviewCard,
  reviewProgress,
  reviewSave,
  reviewToday,
  studyAnswer,
  studyEnter,
  studyExam,
  updateHiddenChip,
} from "./app.js";
import { leaveMotion } from "./mouvement.js";

// ---- Dissection exam: regions, pins, clipping planes, correction (examState).
var EXAM_VIEWS = {
    ant: {
      fr: "ant\xE9rieure",
      dir: [0, 0, -1],
    },
    post: {
      fr: "post\xE9rieure",
      dir: [0, 0, 1],
    },
    palm: {
      fr: "ant\xE9rieure (palmaire)",
      dir: [0, 0, -1],
    },
    dorsm: {
      fr: "post\xE9rieure (dorsale)",
      dir: [0, 0, 1],
    },
    dors: {
      fr: "dorsale",
      dir: [0, -0.85, -0.53],
    },
    plant: {
      fr: "plantaire",
      dir: [0, 0.94, 0.34],
    },
  },
  examRegions = [
    {
      g: "Membre sup\xE9rieur",
      id: "cou",
      fr: "Cou",
      box: [-0.1, 0.1, 1.4, 1.51, -0.11, 0.09],
      views: ["ant", "post"],
      deep: true,
    },
    {
      g: "Membre sup\xE9rieur",
      id: "thorax",
      fr: "Thorax",
      box: [-0.18, 0.18, 1.06, 1.42, -0.14, 0.15],
      views: ["ant", "post"],
    },
    {
      g: "Membre sup\xE9rieur",
      id: "axillaire",
      fr: "Fosse axillaire",
      box: [0.08, 0.22, 1.2, 1.41, -0.09, 0.08],
      views: ["ant", "post"],
      deep: true,
    },
    {
      g: "Membre sup\xE9rieur",
      id: "bras",
      fr: "Bras",
      box: [0.145, 0.28, 1.08, 1.43, -0.1, 0.07],
      views: ["ant", "post"],
    },
    {
      g: "Membre sup\xE9rieur",
      id: "avant-bras",
      fr: "Avant-bras",
      box: [0.17, 0.32, 0.85, 1.12, -0.09, 0.07],
      views: ["ant", "post"],
    },
    {
      g: "Membre sup\xE9rieur",
      id: "main",
      fr: "Main",
      box: [0.2, 0.35, 0.67, 0.87, -0.04, 0.14],
      views: ["palm", "dorsm"],
    },
    {
      g: "Membre inf\xE9rieur",
      id: "fesses",
      fr: "R\xE9gion glut\xE9ale (fesses)",
      box: [0, 0.2, 0.7, 0.99, -0.15, 0],
      views: ["post"],
      deep: true,
    },
    {
      g: "Membre inf\xE9rieur",
      id: "femoral",
      fr: "Triangle f\xE9moral",
      box: [0, 0.15, 0.68, 0.96, -0.02, 0.1],
      views: ["ant"],
    },
    {
      g: "Membre inf\xE9rieur",
      id: "cuisse",
      fr: "Cuisse",
      box: [0, 0.19, 0.42, 0.9, -0.12, 0.1],
      views: ["ant", "post"],
    },
    {
      g: "Membre inf\xE9rieur",
      id: "jambe",
      fr: "Jambe",
      box: [0.01, 0.16, 0.09, 0.45, -0.12, 0.05],
      views: ["ant", "post"],
    },
    {
      g: "Membre inf\xE9rieur",
      id: "pied",
      fr: "Pied",
      box: [0.02, 0.15, -0.01, 0.1, -0.11, 0.15],
      views: ["dors", "plant"],
    },
  ],
  EXAM_LAYERS = ["skeletal", "muscular", "arteries", "veins", "nervous"],
  WS =
    /bursa|sheath|retinacul|capsule|ligament|pudend|penis|clitor|anal\b|analis|scrot|labial|testic|ovari|perine|rectal|vesical|uterin|vagin|coccyg|sphincter|prostat|duct|risorius|masseter|labii|anguli oris|mentalis|buccinator|pterygoid|lingual|gloss|alveolar|iliocostalis|longissimus/i,
  XS = 10,
  Mm = new Raycaster();
function qS(i, t) {
  let e = i.chunk.pos,
    n = Math.max(1, Math.floor((i.v1 - i.v0) / t)),
    s = [];
  for (let r = i.v0; r < i.v1; r += n) s.push(new Vector3(e[r * 3], e[r * 3 + 1], e[r * 3 + 2]));
  return s;
}
function Sm(i, t, e, n, s) {
  let r = [];
  for (let c of t) {
    if (!e.has(c)) r.push(...c.meshes);
  }
  let o = n.clone().expandByScalar(-0.004),
    a = new Map();
  for (let c of i) {
    if (e.has(c)) continue;
    let l = qS(c, 60),
      u = l.filter((f) => o.containsPoint(f));
    if (u.length < 3 || u.length < l.length * 0.2) continue;
    let h = [];
    for (let f of u) {
      Mm.set(f.clone().addScaledVector(s, -1), s);
      let d = Mm.intersectObjects(r, false).find((g) => n.containsPoint(g.point));
      if (d && d.object.userData.st === c) h.push(d.point.clone());
    }
    if (h.length >= 3 && h.length >= u.length * 0.12)
      a.set(c, {
        vis: h,
        frac: h.length / u.length,
      });
  }
  return a;
}
// Written answers are corrected by reponses.js. Another structure close to this one that the same words would name as well makes an answer
// incomplete; place: the region of the exam, which an answer may add.
var ANSWER_KINDS = { skeletal: "os", muscular: "muscle", arteries: "artere", veins: "veine", nervous: "nerf" },
  ANSWER_ADVICE = {
    juste: "",
    faux: "",
    voisin: "Presque : ce n'est pas la bonne branche ou la bonne partie.",
    incomplet: "Incomplet : ce nom ne suffit pas à désigner cette structure.",
  },
  answers = null;
function answerGrade(text, st, list = names[st.n], place = "") {
  answers ||= grader(names.slice(0, female.names)); // the female pelvis is never asked in an exam
  let zone = st.box && st.box.clone().expandByScalar(0.05),
    near = new Map();
  return answers.grade(text, list, {
    kind: ANSWER_KINDS[layers[st.sys].key],
    own: [st.n],
    place,
    near: (n) => {
      if (!near.has(n))
        near.set(n, !zone || (structsByEnglishName.get(names[n][0]) || []).some((s) => s.box && (s.side === st.side || !s.side || !st.side) && zone.intersectsBox(s.box)));
      return near.get(n);
    },
  });
}
// A mode opened while an exam was loading: it stays, the exam does not start over it.
var otherMode = () => examState.on || motion.on || quizState.on || !!brainSaved || !!masteryKeep || !!topo.saved;
var examNames = (found) => new Set([...found.keys()].map((s) => s.n)).size;
async function startExam() {
  leaveMotion();
  let i = examRegions.find((p) => p.id === $("#exRegion").value),
    t = EXAM_VIEWS[$("#exView").value],
    e = $("#exPlan").value === "1";
  leaveBrain();
  closeOverlays();
  if (quizState.on) quitQuiz();
  deselect();
  let ask = quizAskNext();
  toast("Pr\xE9paration de la r\xE9gion, chargement des muscles, vaisseaux et nerfs\u2026", 18e4);
  let ks = new Set(EXAM_LAYERS);
  if (i.ns)
    for (let q of structures) {
      if (i.ns.has(q.n) && /^(joints|lymphoid)$/.test(layers[q.sys].key)) ks.add(layers[q.sys].key);
    }
  let n = [...ks].map((p) => layers.find((y) => y.key === p));
  try {
    await Promise.all(n.map(loadLayer));
  } catch {
    return;
  }
  // The pins are set on the surface: wait for the anatomical fixes, which move nerves and vessels by up to 3 cm.
  while (p1Busy || p1Q.length || layers.some((l) => l.state === "loading")) await new Promise((p) => setTimeout(p, 50));
  if (ask !== quizAsk || otherMode()) return void toast("");
  studyEnter();
  await new Promise((p) => setTimeout(p, 40));
  scene.updateMatrixWorld(true);
  let s = i.box,
    r = new Box3(new Vector3(s[0], s[2], s[4]), new Vector3(s[1], s[3], s[5])),
    o = new Vector3().fromArray(t.dir).normalize(),
    a = new Set(),
    c = [];
  let inR = (y) => {
    let P = y.chunk.pos,
      k = 0,
      m = (y.v1 - y.v0) * 0.02;
    for (let v = y.v0; v < y.v1; v++) if (r.containsPoint(bi.set(P[v * 3], P[v * 3 + 1], P[v * 3 + 2])) && ++k >= m) return true;
    return false;
  };
  for (let p of n)
    for (let y of p.structs) {
      if (!y.meshes.length || (y.box || (y.box = unionBoxes([y])), !y.box.intersectsBox(r) || !inR(y))) continue;
      let v = names[y.n][0];
      if (!/bursa|sheath/i.test(v)) {
        a.add(y);
        if (i.ns ? i.ns.has(y.n) : p.key !== "skeletal" && !WS.test(v)) c.push(y);
      }
    }
  let l = Sm(c, a, new Set(), r, o),
    u = l,
    h = new Set();
  // Deep: the muscles in front are lifted, then those behind them, as long as that shows more of the structures to know.
  if (e)
    for (let pass = 0, off = h; pass < 4 && (!pass || examNames(u) < XS * 1.5); pass++) {
      off = new Set(off);
      let muscles = [...a].filter((y) => layers[y.sys].key === "muscular" && !off.has(y));
      for (let [p, y] of Sm(muscles, a, off, r, o)) if (y.frac >= 0.25) off.add(p);
      let next = Sm(c, a, off, r, o);
      if (!pass || examNames(next) > examNames(u)) [h, u] = [off, next];
    }
  let f = shuffle([...u.entries()]);
  if (e) f.sort((p, y) => l.has(p[0]) - l.has(y[0]));
  // The structures were looked for along parallel rays: from the place the camera takes, one in front may still hide the point. The pin
  // goes to the point nearest the middle of the structure that is seen from there, away from the other pins if one is.
  let ball = r.getBoundingSphere(new Sphere()),
    eye = ball.center.clone().addScaledVector(o, -Math.min(4, Math.max(0.05, fitDistance(ball.radius * 0.8) * 1.15))),
    solid = [...a].filter((y) => !h.has(y)).flatMap((y) => y.meshes),
    seen = (st, p) => {
      Mm.set(eye, p.clone().sub(eye).normalize());
      let hit = Mm.intersectObjects(solid, false).find((k) => r.containsPoint(k.point));
      return hit && hit.object.userData.st === st && hit.point.distanceTo(p) < 0.004;
    },
    apart = (p) => g.every((q) => p.clone().sub(q.p).projectOnPlane(o).length() > ball.radius * 0.07);
  let d = new Set(),
    g = [];
  for (let [p, y] of f) {
    if (d.has(p.n) || g.length >= XS) continue;
    let v = y.vis.reduce((T, w) => T.add(w), new Vector3()).divideScalar(y.vis.length),
      free = y.vis.sort((T, w) => T.distanceToSquared(v) - w.distanceToSquared(v)).filter((w) => seen(p, w)),
      x = free.find(apart) || free[0];
    if (!x) continue;
    d.add(p.n);
    g.push({
      st: p,
      p: x.clone().addScaledVector(eye.clone().sub(x).normalize(), 0.002),
      ans: "",
      ok: null,
    });
  }
  if ((toast(""), g.length < 3)) {
    toast("Trop peu de structures visibles dans cette r\xE9gion avec ces r\xE9glages. Essayez un autre plan.", 5e3);
    return;
  }
  shuffle(g);
  for (let p of h) a.delete(p);
  Object.assign(examState, {
    on: true,
    done: false,
    show: a,
    pins: g,
    cur: 0,
    place: i.fr,
    title: `${i.fr} \xB7 vue ${t.fr} \xB7 plan ${e ? "profond" : "superficiel"}`,
  });
  setFadeOthers(false);
  for (let p of layers) p.group.visible = n.includes(p);
  renderer.clippingPlanes = [
    new Plane(new Vector3(1, 0, 0), -s[0]),
    new Plane(new Vector3(-1, 0, 0), s[1]),
    new Plane(new Vector3(0, 1, 0), -s[2]),
    new Plane(new Vector3(0, -1, 0), s[3]),
    new Plane(new Vector3(0, 0, 1), -s[4]),
    new Plane(new Vector3(0, 0, -1), s[5]),
  ];
  markAllChunksDirty();
  let _ = $("#pins");
  _.textContent = "";
  g.forEach((p, y) => {
    // A triangle on its tip: the tip touches the structure, the wide side carries the number.
    p.el = createEl("button", "pin");
    p.el.innerHTML = '<svg viewBox="0 0 34 40" aria-hidden="true"><path d="M3.5 1.5h27a2 2 0 0 1 1.8 2.9L17 39 1.7 4.4a2 2 0 0 1 1.8-2.9z"/></svg>';
    p.el.append(createEl("span", "", String(y + 1)));
    p.el.setAttribute("aria-label", `\xC9pingle ${y + 1}`);
    p.el.onclick = () => showPin(y);
    _.append(p.el);
  });
  $("#bar").hidden = true;
  $("#tools").hidden = true;
  $("#hiddenChip").hidden = true;
  $("#exam").hidden = false;
  $("#examAsk").hidden = false;
  $("#examRes").hidden = true;
  $("#examTitle").textContent = examState.title;
  setViewOffset(-1);
  updateViewOffset();
  let m = r.getBoundingSphere(new Sphere());
  if (i.ns && g.length < XS)
    toast(`${plural(g.length, "structure")} à nommer : ce sont les seules bien visibles dans ce plan, sur ${i.ns.size} au programme de la région.`, 5e3);
  examState.frame = () => flyTo(m.center, m.radius * 0.8, o.clone().negate());
  examState.frame();
  showPin(0, true);
}
function showPin(i, t) {
  examState.cur = (i + examState.pins.length) % examState.pins.length;
  let e = examState.pins[examState.cur];
  if ((examState.pins.forEach((s, r) => s.el.classList.toggle("cur", r === examState.cur)), examState.done)) {
    setHighlight(e.st);
    for (let s of $("#examRes").querySelectorAll(".row")) s.classList.toggle("cur", +s.dataset.i === examState.cur);
    if (!t) flyTo(e.p, 0.09);
    return;
  }
  let n = examState.pins.filter((s) => s.ans.trim()).length;
  $("#examCount").textContent = `\xC9pingle ${examState.cur + 1} sur ${examState.pins.length} \xB7 ${n} r\xE9ponse${n > 1 ? "s" : ""}`;
  $("#exAns").value = e.ans;
  $("#exHint").hidden = !/^\(?(Branche|Rameau|Division)/.test(displayName(e.st.n));
  requestRender();
}
function updateExamScore() {
  let i = examState.pins.filter((t) => t.ok).length;
  $("#examCount").textContent = `Note : ${i} / ${examState.pins.length}`;
  if (examState.pins.some((t) => t.ans.trim())) studyExam("Entra\xEEnement", examState.title, i, examState.pins.length);
}
// The names of a corrected exam go to the spaced repetition and to the statistics; a correction changed by hand replaces the first one.
function examRecord(rows) {
  examState.cards = new Map();
  for (let [n, ok] of rows) {
    if (n !== null) {
      if (!examState.cards.has(n)) examState.cards.set(n, reviewCard(n));
      reviewProgress.set(names[n][0], leitner.answerCard(examState.cards.get(n), ok, reviewToday()));
    }
    studyAnswer("tp", ok);
  }
  reviewSave();
}
function examRevise(n, ok) {
  if (!examState.cards) return; // a blank exam is not recorded
  if (n !== null) {
    reviewProgress.set(names[n][0], leitner.answerCard(examState.cards.get(n), ok, reviewToday()));
    reviewSave();
  }
  studyAnswer("tp", ok ? 1 : -1, 0);
}
function finishExam() {
  examState.done = true;
  examState.time = Date.now();
  $("#exAns").blur();
  $("#examAsk").hidden = true;
  let i = $("#examRes");
  i.hidden = false;
  i.textContent = "";
  examState.pins.forEach((s, r) => {
    let grade = answerGrade(s.ans, s.st, undefined, examState.place);
    s.ok = grade === "juste";
    let [o, a, c] = names[s.st.n],
      l = createEl("div", "row");
    l.dataset.i = r;
    let u = createEl("span", "num", String(r + 1)),
      h = createEl("button", "what");
    h.append(
      createEl("b", "", a || o),
      createEl("small", "", [c, layers[s.st.sys].fr].filter(Boolean).join(" \xB7 ")),
      createEl("span", "yours", s.ans.trim() ? `Votre r\xE9ponse : ${s.ans.trim()}` : "Pas de r\xE9ponse"),
    );
    let advice = ANSWER_ADVICE[grade];
    if (advice) h.append(createEl("span", "yours", advice));
    h.onclick = () => showPin(r);
    let f = createEl("button", "verdict"),
      d = () => {
        l.classList.toggle("ok", s.ok);
        l.classList.toggle("bad", !s.ok);
        s.el.classList.toggle("ok", s.ok);
        s.el.classList.toggle("bad", !s.ok);
        f.textContent = s.ok ? "Juste" : "Faux";
        f.title = "Changer la correction";
      };
    f.onclick = () => {
      s.ok = !s.ok;
      examRevise(s.st.n, s.ok);
      d();
      updateExamScore();
    };
    d();
    l.append(u, h, f);
    i.append(l);
  });
  let t = createEl("div", "endBtns"),
    e = createEl("button", "btn", "Nouvel examen, m\xEAme r\xE9gion");
  e.onclick = () => {
    quitExam(true);
    startExam();
  };
  let n = createEl("button", "btn", "Quitter");
  n.onclick = () => quitExam();
  t.append(e, n);
  i.prepend(
    createEl(
      "p",
      "en",
      "La correction automatique tol\xE8re les fautes de frappe et les abr\xE9viations a., v., n. Touchez \xAB Juste \xBB ou \xAB Faux \xBB pour la rectifier, et une ligne pour voir la structure. Les noms manqu\xE9s reviendront dans \xAB \xC0 revoir aujourd'hui \xBB.",
    ),
  );
  i.append(t);
  i.scrollTop = 0;
  updateExamScore();
  if (examState.pins.some((s) => s.ans.trim())) examRecord(examState.pins.map((s) => [s.st.n, s.ok]));
  setViewOffset(-1);
  showPin(0, true);
}
function quitExam(i) {
  if (examState.timed) timedClear();
  examState.on = false;
  examState.cards = null;
  examState.pins = [];
  renderer.clippingPlanes = [];
  $("#pins").textContent = "";
  $("#exam").hidden = true;
  $("#bar").hidden = false;
  $("#tools").hidden = false;
  for (let t of layers) t.group.visible = t.on && t.state === "on";
  setHighlight(null);
  markAllChunksDirty();
  updateHiddenChip();
  setViewOffset(-1);
  if (!i) frameWholeBody();
}
function wireExamMenu() {
  let i = $("#exRegion"),
    t = {};
  for (let n of examRegions) {
    if (!t[n.g]) {
      t[n.g] = createEl("optgroup");
      t[n.g].label = n.g;
      i.append(t[n.g]);
    }
    let s = createEl("option", "", n.fr);
    s.value = n.id;
    t[n.g].append(s);
  }
  let e = () => {
    let n = examRegions.find((r) => r.id === i.value),
      s = $("#exView");
    s.textContent = "";
    for (let r of n.views) {
      let o = createEl("option", "", "Vue " + EXAM_VIEWS[r].fr);
      o.value = r;
      s.append(o);
    }
    $("#exPlan").value = n.deep ? "1" : "0";
  };
  i.onchange = e;
  i.value = "bras";
  e();
  $("#exStart").onclick = () => ($("#exMode [data-m='1']").getAttribute("aria-pressed") === "true" ? startTimed() : startExam());
  wireTimed();
  $("#exAns").addEventListener("input", (n) => {
    if (examState.timed) return void (examState.list[examState.cur].ans = n.target.value);
    examState.pins[examState.cur].ans = n.target.value;
    examState.pins[examState.cur].el.classList.toggle("filled", !!n.target.value.trim());
  });
  $("#exAns").addEventListener("keydown", (n) => {
    if (n.key !== "Enter") return;
    if (!examState.timed) return showPin(examState.cur + 1);
    n.preventDefault();
    $("#exAns2").focus();
  });
  $("#exPrev").onclick = () => showPin(examState.cur - 1);
  $("#exNext").onclick = () => (examState.timed ? stationNext() : showPin(examState.cur + 1));
  $("#exEnd").onclick = () => (examState.timed ? finishTimed() : finishExam());
  $("#exQuit").onclick = () => quitExam();
}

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

export { ANSWER_ADVICE, answerGrade, examRegions, finishExam, startExam, stationGrade, stationSee, wireExamMenu };
