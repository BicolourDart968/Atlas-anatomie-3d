import * as leitner from "../../leitner.js";
import * as suivi from "../../suivi.js";
import { $, atlasIndex, course, createEl, names, structures } from "../coeur/etat.js";
import { brainSaved } from "../coeur/modes.js";
import { displayName } from "../rendu/materiaux.js";
import { selectStructure } from "../explorer/selection.js";
import { closeOverlays } from "../explorer/couches.js";
import { startQuizFromMenu } from "./quiz-fiches.js";
import { toggleBrain } from "../modes/cerveau.js";
import { reviewCard, reviewDue, reviewIndex, reviewLabel, reviewOfTheme, reviewToday } from "./revision.js";
import { enterMastery, masteryCount, masteryWords, studyLog, topoScores } from "./progression.js";
import { leaveMotion } from "../modes/mouvement.js";

// ---- Courses (« Réviser »). The chapters are filed under the subjects of the two anatomy courses of UCLouvain (data/cours.json: ues, matieres,
// regions; outils/matieres.mjs). The first page of #quizMenu lists the subjects with their mastery, the second one is a subject: which part
// of it (#qTheme: everything mixed, a region, a chapter), on which structures (#coOnly: all, or not known yet), then its exercises; the third
// one is the report, known and not known yet. ui.js shows the page named by data-tab. A structure has one level whatever the course: what is
// known in Ostéologie is known in Dissections too. subject.now: the subject open in the menu, SUBJECT_FREE for the layers on screen.
var SUBJECT_KEY = "atlas-cours",
  REGION_FR = { t: "Tête et cou", r: "Tronc", s: "Membre supérieur", i: "Membre inférieur" },
  SUBJECT_FREE = { id: "libre", t: "Quiz libre", ch: [], ex: ["fiche", "motion"] },
  subject = { now: null, only: false, last: null };
var subjectList = () => course?.matieres || [];
// ---- Contents shown or not (#shownSet, first page of « Réviser », key atlas-contenus, all shown by default): the sections to draw, and the
// questions of past exams (timed exam, and the QCM whose `ref` says so). A choice is offered only when the atlas has the content. Hiding
// takes it out of the subjects (ex, nb, title), which all the menus read; m.full keeps what the file says. Scores are never erased.
var SHOWN_KEY = "atlas-contenus",
  shown = { coupes: true, annales: true },
  isAnnale = (q) => /annales|tutorat/i.test(q.ref);
function shownRead() {
  try {
    let kept = JSON.parse(localStorage.getItem(SHOWN_KEY)) || {};
    for (let k in shown) shown[k] = kept[k] !== false;
  } catch {}
}
function shownApply() {
  let has = { coupes: false, annales: false };
  for (let m of subjectList()) {
    let { t, ex, nb } = (m.full ||= { t: m.t, ex: m.ex, nb: m.nb });
    has.coupes ||= ex.includes("coupes");
    has.annales ||= ex.includes("stations") || !!m.annales;
    m.ex = ex.filter((x) => (x !== "coupes" || shown.coupes) && (x !== "stations" || shown.annales));
    m.nb = nb && { ...nb };
    if (nb?.coupes && !shown.coupes) delete m.nb.coupes;
    if (m.annales && !shown.annales) m.nb.qcm -= m.annales;
    m.t = nb?.coupes && !shown.coupes ? "Cas cliniques" : t;
  }
  $("#shownSet").hidden = !has.coupes && !has.annales;
  for (let row of document.querySelectorAll("#shownSet [data-c]")) {
    let k = row.dataset.c;
    row.hidden = !has[k];
    for (let b of row.querySelectorAll("button")) b.setAttribute("aria-pressed", (b.dataset.v === "1") === shown[k]);
  }
}
function wireShown() {
  for (let b of document.querySelectorAll("#shownSet button"))
    b.onclick = () => {
      shown[b.closest("[data-c]").dataset.c] = b.dataset.v === "1";
      try {
        localStorage.setItem(SHOWN_KEY, JSON.stringify(shown));
      } catch {}
      shownApply();
      subjectHome();
    };
}
// Parts of a subject: { key, g (heading), t (short name), full (title), set (name indexes) }. The first one is the whole subject.
function subjectParts(m) {
  if (m.parts) return m.parts;
  let themes = m.ch.map((t) => course.themes.find((x) => x.t === t)).filter((t) => t?.set.size),
    all = new Set(themes.flatMap((t) => [...t.set])),
    parts = [{ key: "", g: "", t: m.reg || m.par === "Par région" ? "Toutes les régions, mélangées" : "Tout, mélangé", full: m.t, set: all }];
  if (m.reg)
    for (let [r, t] of Object.entries(REGION_FR)) {
      let set = new Set([...all].filter((n) => course.regions[names[n][0]] === r));
      if (set.size) parts.push({ key: "r:" + r, g: "Par région", t, full: `${m.t} \xB7 ${t}`, set });
    }
  for (let c of themes) {
    let t = c.t.replace(/^(Ostéo|Arthro|Myo|Neuro)logie \xB7 /, "");
    t = t[0].toUpperCase() + t.slice(1);
    parts.push({ key: "c:" + c.t, g: m.par, t, full: t === c.t ? t : `${m.t} \xB7 ${t}`, set: c.set });
  }
  return (m.parts = parts);
}
// The part chosen in the menu, null for the free quiz.
function subjectPart() {
  let m = subject.now;
  if (!m || !m.ch.length) return null;
  let parts = subjectParts(m);
  return parts.find((p) => p.key === $("#qTheme").value) || parts[0];
}
// The subject an answer about the structure n counts for: the one being studied, else the first one that has it.
function subjectOf(n) {
  let has = (m) => m?.ch.length && subjectParts(m)[0].set.has(n);
  return (has(subject.now) ? subject.now : subjectList().find(has))?.id || "";
}
// How many items of a subject are at each level: its structures, or, for a subject without chapters, its sections and cases.
function subjectCount(m) {
  if (m.ch.length) return masteryCount(reviewOfTheme(subjectParts(m)[0]));
  let c = [0, 0, 0, 0];
  if (m.nb.coupes) for (let s of Object.values(topoScores())) c[Math.max(0, ...Object.values(s)) >= 80 ? 3 : 2]++;
  for (let [k, v] of Object.entries(studyLog.x)) if (k.startsWith("cas:")) c[v[0] ? 3 : 1]++;
  c[0] = Math.max(0, (m.nb.coupes || 0) + m.nb.cas - c[1] - c[2] - c[3]);
  return c;
}
var plural = (n, one, many = one + "s") => `${n} ${n > 1 ? many : one}`,
  sumOf = (c) => c.reduce((a, b) => a + b, 0),
  // « 0 % » after a first success, or « 100 % » with one left, would be wrong.
  knownShare = (c) => {
    let p = suivi.percent(c[3], sumOf(c));
    return `${p === 0 && c[3] ? "moins de 1" : p === 100 && c[3] < sumOf(c) ? 99 : p}\xA0%`;
  };
function levelBar(c) {
  let bar = createEl("span", "pbar");
  bar.setAttribute("aria-hidden", "true");
  for (let k of [3, 2, 1, 0]) {
    if (!c[k]) continue;
    let s = createEl("span", "lv" + k);
    s.style.flexGrow = c[k];
    bar.append(s);
  }
  return bar;
}
function levelRow(title, c, note, onclick) {
  let b = createEl("button", "prow"),
    head = createEl("span", "phd");
  head.append(createEl("b", "", title), createEl("span", "", knownShare(c)));
  b.append(head, levelBar(c), createEl("small", "", note));
  b.onclick = onclick;
  return b;
}
// The subjects under the name of their course; note(m, count) writes the small line.
function subjectRows(box, note) {
  box.textContent = "";
  course?.ues.forEach((u, k) => {
    let h = createEl("h3", "", `${u.an} \xB7 ${u.t}`);
    h.append(createEl("span", "code", u.code));
    box.append(h);
    for (let m of course.matieres) {
      if (m.ue !== k) continue;
      let c = subjectCount(m),
        b = levelRow(m.t, c, note(m, c), () => subjectOpen(m));
      b.dataset.cours = m.id;
      box.append(b);
    }
  });
}
// First page of the menu, filled each time it is opened.
function subjectHome() {
  if (!atlasIndex) return;
  let due = reviewDue();
  subjectRows($("#courseList"), (m, c) => {
    if (!m.ch.length) return `${m.nb.coupes ? `${plural(m.nb.coupes, "coupe")} et ` : ""}${m.nb.cas} cas, ${sumOf(c) - c[0]} faits`;
    let set = subjectParts(m)[0].set,
      d = due.filter((q) => set.has(q.n)).length;
    return `${plural(sumOf(c), "structure")}${d ? ` \xB7 ${d} à revoir` : ""}`;
  });
  let k = suivi.streak(studyLog, reviewToday()),
    week = suivi.sumDays(studyLog, reviewToday() - 6, reviewToday());
  $("#qMastery small").textContent = week.n
    ? `${k ? `${plural(k, "jour")} d'affilée \xB7 ` : ""}${plural(week.n, "réponse")} en 7 jours`
    : "Jours de travail, réussite et maîtrise par matière.";
  reviewLabel();
}
function menuPage(tab) {
  $("#progress").hidden = true;
  $("#quizMenu").hidden = false;
  $("#btnQuiz").setAttribute("aria-expanded", "true");
  $("#quizMenu").dataset.tab = tab;
  $("#quizMenu").scrollTop = 0;
}
function subjectOpen(m, key) {
  subject.now = m;
  subject.last = null;
  let sel = $("#qTheme"),
    group = null;
  sel.textContent = "";
  if (m.ch.length)
    for (let p of subjectParts(m)) {
      if (p.g && group?.label !== p.g) sel.append((group = Object.assign(createEl("optgroup"), { label: p.g })));
      (p.g ? group : sel).append(Object.assign(createEl("option", "", p.t), { value: p.key }));
    }
  if (key) sel.value = key;
  let u = course?.ues[m.ue];
  $("#coTitle").textContent = m.t;
  $("#coUe").textContent = u ? `${u.an} \xB7 ${u.t} (${u.code})` : "Sur les couches affichées à l'écran, sans cours.";
  $("#coPick").hidden = !m.ch.length;
  $("#coClock").hidden = !m.ch.length && m !== SUBJECT_FREE;
  for (let b of document.querySelectorAll("#coTiles .tile")) {
    let ex = b.dataset.ex;
    b.hidden = ex === "base" ? !m.ch.length && m !== SUBJECT_FREE : ex === "3d" ? !m.ch.length : !m.ex.includes(ex);
  }
  let timed = m.ex.includes("stations"); // the timed exam needs data/stations.json (outils/matieres.mjs)
  $("#exMode").parentElement.hidden = !timed;
  if (!timed) $("#exMode [data-m='0']").click(); // the choice made before it was hidden
  subjectFill();
  menuPage("cours");
  try {
    if (m !== SUBJECT_FREE) localStorage.setItem(SUBJECT_KEY, m.id);
  } catch {}
}
// What depends on the part chosen and on the answers given.
function subjectFill() {
  let m = subject.now,
    p = subjectPart(),
    box = $("#coStat"),
    list = $("#coParts");
  box.textContent = list.textContent = "";
  if (!m) return;
  for (let b of document.querySelectorAll("#coOnly button")) b.setAttribute("aria-pressed", (b.dataset.o === "1") === subject.only);
  if (m !== SUBJECT_FREE) {
    let c = p ? masteryCount(reviewOfTheme(p)) : subjectCount(m),
      week = suivi.sumDays(studyLog, reviewToday() - 6, reviewToday(), m.id);
    box.append(
      createEl("b", "", `${knownShare(c)} maîtrisé`),
      levelBar(c),
      createEl("small", "", masteryWords(c)),
      createEl(
        "small",
        "",
        week.n ? `En 7 jours : ${plural(week.n, "réponse")}, ${suivi.percent(week.ok, week.n)}\xA0% justes.` : "Pas encore de réponse ces 7 derniers jours.",
      ),
    );
  }
  let score = (sel, prefix, word, nb) => {
    let r = suivi.sumResults(studyLog, prefix);
    $(sel).textContent = r.done ? `${plural(Math.min(r.done, nb), "fait")} sur ${nb}, ${suivi.percent(r.right, r.total)}\xA0% justes` : word;
  };
  score("#qQcm small", "qcm:", "Vrai ou faux, chaque réponse justifiée", m.nb?.qcm);
  score("#qCases small", "cas:" + (m.cas || ""), "Un patient, une lésion", m.nb?.cas);
  let seen = Object.keys(topoScores()).length;
  $("#qTopo small").textContent = seen ? `${plural(seen, "coupe travaillée", "coupes travaillées")}` : "Nommer, compléter, dessiner";
  reviewLabel();
  if (!p) return;
  let group = "";
  for (let x of subjectParts(m)) {
    if (x.g !== group) list.append(createEl("h3", "", (group = x.g)));
    let c = masteryCount(reviewOfTheme(x));
    let b = levelRow(x.t, c, masteryWords(c), () => {
      $("#qTheme").value = x.key;
      subjectFill();
      reportOpen();
    });
    list.append(b);
  }
}
// The report of the chosen part: what is not known yet, what is known. After a session (session: { score, total, log, all }) it opens on its
// result, alone when the session went through every subject (all).
function reportOpen(session = null) {
  let p = session?.all ? null : subjectPart(),
    box = $("#rpBody");
  box.textContent = "";
  $("#rpTitle").textContent = session ? "Séance terminée" : "Rapport";
  if (session) {
    let missed = [...session.log].filter(([, ok]) => !ok).map(([n]) => n);
    box.append(createEl("p", "big", `${session.score} sur ${session.total}`));
    if (missed.length) {
      box.append(createEl("h3", "", "À retravailler"), reportList(missed));
      box.append(createEl("p", "", `${missed.length > 1 ? "Elles reviendront" : "Elle reviendra"} dans « À revoir aujourd'hui ».`));
    } else box.append(createEl("p", "", "Aucune erreur."));
  }
  if (p) {
    let by = [[], [], [], []];
    for (let q of reviewOfTheme(p)) by[leitner.levelOf(reviewCard(q.n))].push(q.n);
    let c = by.map((l) => l.length),
      seg = createEl("div", "seg2"),
      lists = createEl("div"),
      show = (known) => {
        for (let b of seg.children) b.setAttribute("aria-pressed", (b.dataset.k === "1") === known);
        lists.textContent = "";
        for (let [k, label] of known
          ? [[3, "Encore justes après 7 jours"]]
          : [
              [1, "Fragiles : dernière réponse fausse"],
              [2, "En cours : dernière réponse juste"],
              [0, "Jamais vues"],
            ]) {
          if (!by[k].length) continue;
          let d = createEl("details"),
            s = createEl("summary");
          s.append(createEl("span", "sw lv" + k), `${label} (${by[k].length})`);
          d.open = k > 0 || !c[1] && !c[2];
          d.append(s, reportList(by[k]));
          lists.append(d);
        }
        if (!lists.children.length)
          lists.append(
            createEl("p", "", known ? "Rien encore : une structure est maîtrisée quand vous la retrouvez encore après 7 jours." : "Tout est maîtrisé ici."),
          );
      };
    seg.setAttribute("role", "group");
    seg.setAttribute("aria-label", "Structures du rapport");
    for (let [k, label] of [
      [0, `Non maîtrisées (${c[0] + c[1] + c[2]})`],
      [1, `Maîtrisées (${c[3]})`],
    ]) {
      let b = createEl("button", "", label);
      b.dataset.k = k;
      b.onclick = () => show(k === 1);
      seg.append(b);
    }
    let btns = createEl("div", "endBtns"),
      go = createEl("button", "btn primary", "S'exercer sur les non maîtrisées"),
      see = createEl("button", "btn", "Voir en 3D");
    go.disabled = !(c[0] + c[1] + c[2]);
    go.onclick = () => {
      subject.only = true;
      startQuizFromMenu("name");
    };
    see.onclick = () => enterMastery({ t: p.full, set: p.set });
    btns.append(go, see);
    box.append(createEl("h3", "", p.full), levelBar(c), btns, seg, lists);
    show(false);
  }
  menuPage("rapport");
}
// Names of structures, each a button that shows it on the model when the model has it.
function reportList(ns) {
  let ul = createEl("ul", "rplist");
  for (let n of [...ns].sort((a, b) => displayName(a).localeCompare(displayName(b), "fr"))) {
    let li = createEl("li"),
      sys = reviewIndex().get(names[n][0])?.sys,
      of = structures.filter((s) => s.n === n && s.sys === sys),
      st = of.find((s) => s.side !== 2) || of[0],
      b = createEl(st ? "button" : "span", "", displayName(n));
    if (st)
      b.onclick = () => {
        closeOverlays();
        selectStructure(st, { focus: true });
      };
    li.append(b);
    ul.append(li);
  }
  return ul;
}
function wireSubjects() {
  wireShown();
  $("#coFree").onclick = () => subjectOpen(SUBJECT_FREE);
  $("#qExam").onclick = () => {
    subjectOpen(subjectList().find((m) => m.ex.includes("exam")));
    menuPage("exam");
  };
  // An activity started from the page of a subject goes back to it when it is left.
  $("#quizMenu").addEventListener("click", (e) => {
    if (e.target.closest("#coTiles .tile, #coReview, #exStart")) subject.from = subject.now;
    else if (e.target.closest("#coFree, #qReview")) subject.from = null;
  });
  $("#coBack").onclick = () => {
    subjectHome();
    menuPage("quiz");
  };
  $("#rpBack").onclick = () => (subject.now ? subjectOpen(subject.now, $("#qTheme").value) : (subjectHome(), menuPage("quiz")));
  $("#qTheme").onchange = subjectFill;
  for (let b of document.querySelectorAll("#coOnly button"))
    b.onclick = () => {
      subject.only = b.dataset.o === "1";
      subjectFill();
    };
  $("#coReport").onclick = () => reportOpen();
  $("#co3d").onclick = () => {
    let p = subjectPart();
    if (p) enterMastery({ t: p.full, set: p.set });
  };
  $("#coStudy").onclick = async () => {
    closeOverlays();
    leaveMotion();
    if (!brainSaved || brainSaved.female) await toggleBrain();
    if (brainSaved) $("#tStudy").click();
  };
  $("#btnQuiz").addEventListener("click", subjectHome);
  // ui.js, once an activity is left by « Quitter »: the result of a session of three answers or more, and what was missed.
  document.addEventListener("atlas-quitte", () => {
    let s = subject.last,
      from = subject.from;
    subject.last = subject.from = null;
    if (s && s.log.size && s.total >= 3) reportOpen(s);
    else if (from && from !== SUBJECT_FREE && from === subject.now) subjectOpen(from, $("#qTheme").value);
  });
}
// The subject of the last visit: « À revoir » takes its new structures there.
function subjectResume() {
  let id = null;
  try {
    id = localStorage.getItem(SUBJECT_KEY);
  } catch {}
  let m = subjectList().find((x) => x.id === id);
  if (m) subject.now = m;
}

export {
  SUBJECT_FREE,
  isAnnale,
  plural,
  shown,
  shownApply,
  shownRead,
  subject,
  subjectHome,
  subjectOf,
  subjectPart,
  subjectResume,
  subjectRows,
  sumOf,
  wireSubjects,
};
