import { Xt as BufferAttribute, Ve as DoubleSide, Fa as MeshPhongMaterial } from "../../vendor/three.bundle.js";
import * as leitner from "../../leitner.js";
import * as suivi from "../../suivi.js";
import { $, chunks, createEl, examState, layers, structures, toast } from "../coeur/etat.js";
import { masteryKeep, registerMode, setMasteryKeep } from "../coeur/modes.js";
import { camera, requestRender, setViewOffset } from "../coeur/scene.js";
import { frameStructures } from "../rendu/camera.js";
import { fG, structureLabel, withPlace } from "../rendu/materiaux.js";
import { setHighlight } from "../rendu/surbrillance.js";
import { markAllChunksDirty } from "../coeur/visibilite.js";
import { setLayer } from "../geometrie/chargement.js";
import {
  REVIEW_KEY,
  reviewCard,
  reviewIndex,
  reviewOfTheme,
  reviewProgress,
  reviewSave,
  reviewToday,
  setReviewProgress,
  studyEnter,
  studyRestore,
  studySave,
} from "./revision.js";
import { plural, subjectRows, sumOf } from "./cours.js";

// ---- Study log (suivi.js, localStorage key atlas-suivi): what was done, by day and by subject, the last result of each case and QCM, the marks
// of the exams. studyAnswer is called once per question by every exercise. « Ma progression » (#progress) sums it up.
var LOG_KEY = "atlas-suivi",
  TOPO_KEY = "atlas-topo",
  studyLog = suivi.emptyLog();
function logLoad() {
  try {
    studyLog = suivi.cleanLog(JSON.parse(localStorage.getItem(LOG_KEY)), leitner.dayNumber());
  } catch {}
}
function logSave() {
  try {
    localStorage.setItem(LOG_KEY, JSON.stringify(studyLog));
  } catch {}
}
function studyAnswer(id, right, total = 1) {
  suivi.addAnswer(studyLog, reviewToday(), id, right, total);
  logSave();
}
function studyResult(key, right, total) {
  suivi.addResult(studyLog, key, right, total, reviewToday());
  logSave();
}
function studyExam(kind, zone, mark, outOf) {
  suivi.addExam(studyLog, examState.time, kind, zone, mark, outOf);
  logSave();
}
// Best score of each section, by exercise (kept by topo.js).
function topoScores() {
  try {
    let s = JSON.parse(localStorage.getItem(TOPO_KEY));
    return s && typeof s === "object" && !Array.isArray(s) ? s : {};
  } catch {
    return {};
  }
}
logLoad();
addEventListener("storage", (e) => (e.key === LOG_KEY || e.key === null) && logLoad());
// Fills #progress (ui.js opens it).
function progressFill() {
  let today = reviewToday(),
    week = suivi.sumDays(studyLog, today - 6, today),
    prev = suivi.sumDays(studyLog, today - 13, today - 7),
    days = suivi.streak(studyLog, today),
    known = [...reviewProgress].filter(([en, c]) => leitner.levelOf(c) === 3 && reviewIndex().has(en)).length,
    box = $("#progStats");
  box.textContent = "";
  for (let [value, label] of [
    [days, days > 1 ? "jours d'affilée" : "jour d'affilée"],
    [week.n, week.n > 1 ? "réponses en 7 jours" : "réponse en 7 jours"],
    [week.n ? `${suivi.percent(week.ok, week.n)}\xA0%` : "–", prev.n ? `justes (${suivi.percent(prev.ok, prev.n)}\xA0% les 7 jours d'avant)` : "de réponses justes"],
    [known, known > 1 ? "structures maîtrisées" : "structure maîtrisée"],
  ]) {
    let d = createEl("div");
    d.append(createEl("b", "", String(value)), createEl("small", "", label));
    box.append(d);
  }
  subjectRows($("#progList"), (m, c) => {
    let r = suivi.sumDays(studyLog, today - 29, today, m.id);
    return r.n ? `30 jours : ${plural(r.n, "réponse")}, ${suivi.percent(r.ok, r.n)}\xA0% justes` : sumOf(c) > c[0] ? "Aucune réponse ici ces 30 derniers jours" : "Pas encore commencé";
  });
  let ex = $("#progExams");
  ex.textContent = "";
  if (studyLog.e.length) ex.append(createEl("h3", "", "Derniers examens de TP"));
  for (let [time, kind, zone, mark, outOf] of studyLog.e.slice(-5).reverse()) {
    let row = createEl("div", "exrow");
    row.append(
      createEl("span", "", `${new Date(time).toLocaleDateString("fr-BE", { day: "numeric", month: "short" })} \xB7 ${kind} \xB7 ${zone}`),
      createEl("b", "", `${String(mark).replace(".", ",")} / ${outOf}`),
    );
    ex.append(row);
  }
  $("#prExport").disabled = $("#prErase").disabled = !reviewProgress.size && !Object.keys(studyLog.j).length && !Object.keys(topoScores()).length;
}
// ---- « Ma maîtrise »: a chapter or a region seen in 3D with each structure painted by its level. Levels are told
// apart by a pattern as well as a colour, the same in the legend (index.html, .lv0 to .lv3) and on the model: plain grey never asked,
// orange stripes fragile, yellow dots in progress, green grid known; a touch gives the level in words. In the mode the chunks are drawn
// with one plain material (masteryMat) that reads the level from the attribute lvl (one byte per vertex, deleted on leaving) and only the
// structures of the chapter are shown (masteryKeep, a filter of isShown).
var MASTERY_LEVELS = ["Jamais vu", "Fragile", "En cours", "Maîtrisé"];
var masterySaved = null,
  masteryMaterial = null;
function masteryMat() {
  if (masteryMaterial) return masteryMaterial;
  let m = (masteryMaterial = new MeshPhongMaterial({ side: DoubleSide, shininess: 20, specular: 0x222222 }));
  m.onBeforeCompile = (t) => {
    // The pattern is laid on the screen (its step is a fraction of the height of the view), so that it stays readable at any zoom.
    t.vertexShader = t.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float lvl;\nvarying float vLvl;\nvarying vec4 vPat;")
      .replace(
        "#include <project_vertex>",
        "#include <project_vertex>\nvLvl = lvl;\nvPat = vec4(gl_Position.x * projectionMatrix[1][1] / projectionMatrix[0][0], gl_Position.yzw);",
      );
    t.fragmentShader = t.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vLvl;\nvarying vec4 vPat;")
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
{
  vec2 p = vPat.xy / vPat.w * 45.0;
  if (vLvl < 0.5) diffuseColor.rgb = ${fG("#7d8894")};
  else if (vLvl < 1.5) diffuseColor.rgb = fract((p.x + p.y) * 0.6) < 0.45 ? ${fG("#5a1608")} : ${fG("#f26b3a")};
  else if (vLvl < 2.5) diffuseColor.rgb = length(fract(p * 0.8) - 0.5) < 0.27 ? ${fG("#4a3300")} : ${fG("#f2c14e")};
  else diffuseColor.rgb = min(fract(p.x * 0.7), fract(p.y * 0.7)) < 0.2 ? ${fG("#e9fff2")} : ${fG("#3aa874")};
}`,
      );
  };
  m.customProgramCacheKey = () => "maitrise1";
  withPlace(m);
  return m;
}
// How many of these structures are at each level.
function masteryCount(items) {
  let c = [0, 0, 0, 0];
  for (let q of items) c[leitner.levelOf(reviewCard(q.n))]++;
  return c;
}
var masteryWords = (c) =>
  [`${c[3]} maîtrisé${c[3] > 1 ? "s" : ""}`, `${c[2]} en cours`, `${c[1]} fragile${c[1] > 1 ? "s" : ""}`, `${c[0]} jamais vu${c[0] > 1 ? "s" : ""}`].join(" \xB7 ");
async function enterMastery(t) {
  $("#progress").hidden = true;
  studyEnter();
  let saved = (masterySaved = studySave()),
    items = reviewOfTheme(t),
    sys = new Set(items.map((q) => q.sys)),
    need = layers.filter((r) => sys.has(r.i));
  setMasteryKeep(new Set());
  $("#maTitle").textContent = t.t;
  $("#maLegend").textContent = "";
  $("#maInfo").textContent = `Chargement : ${need.map((r) => r.fr).join(", ")}\u2026`;
  $("#mastery").hidden = false;
  setViewOffset(-1);
  try {
    await Promise.all(layers.map((r) => setLayer(r, sys.has(r.i))));
  } catch {
    if (masterySaved === saved) leaveMastery();
    return;
  }
  if (masterySaved !== saved) return;
  let ns = new Set(items.map((q) => q.n));
  setMasteryKeep(new Set(structures.filter((s) => ns.has(s.n) && sys.has(s.sys) && s.meshes.length)));
  for (let c of chunks) {
    if (!sys.has(c.sys)) continue;
    let a = new Uint8Array(c.pos.length / 3);
    for (let s of c.structs) a.fill(leitner.levelOf(reviewCard(s.n)), s.v0, s.v1);
    c.geo.setAttribute("lvl", new BufferAttribute(a, 1));
  }
  masteryCount(items).forEach((k, l) => {
    let s = createEl("span", "malv");
    s.append(createEl("span", "sw lv" + l), `${MASTERY_LEVELS[l]} \xB7 ${k}`);
    $("#maLegend").append(s);
  });
  $("#maInfo").textContent = "Touchez une structure pour lire son nom et son niveau.";
  setViewOffset(-1);
  markAllChunksDirty();
  frameMastery();
}
function frameMastery() {
  // The fit is on a sphere: closer on a portrait screen, where a limb or a whole body fills the height and not the width.
  frameStructures([...masteryKeep], camera.aspect < 1 ? 0.8 : 1);
}
function masteryTap(st) {
  setHighlight(st);
  let p = $("#maInfo"),
    c = st && reviewCard(st.n);
  p.textContent = st ? "" : "Touchez une structure pour lire son nom et son niveau.";
  if (st) {
    let wait = c && c[1] - reviewToday();
    p.append(
      createEl("b", "", structureLabel(st)),
      ` ${MASTERY_LEVELS[leitner.levelOf(c)]}` + (c ? (wait > 0 ? `, à revoir dans ${wait} jour${wait > 1 ? "s" : ""}` : ", à revoir aujourd'hui") : ""),
    );
  }
  setViewOffset(-1);
  requestRender();
}
function leaveMastery() {
  let s = masterySaved;
  if (!s) return;
  masterySaved = setMasteryKeep(null);
  for (let c of chunks) c.geo.deleteAttribute("lvl");
  $("#mastery").hidden = true;
  studyRestore(s);
}

// ---- Export, import and erase the progress (#progress). It exists nowhere but in this browser: the exported file is the only copy, and
// the way to another device. An import is merged (leitner.merge): for each structure the most recent card stays, nothing is lost.
function progressExport() {
  let a = createEl("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify({ ...JSON.parse(leitner.serialize(reviewProgress)), suivi: studyLog, coupes: topoScores() })], { type: "application/json" }));
  a.download = `atlas-progression-${new Date().toLocaleDateString("sv")}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1e4);
}
async function progressImport(file) {
  let text = await file.text().catch(() => ""),
    p = leitner.parse(text, reviewToday()),
    more = p ? JSON.parse(text) : {},
    log = suivi.cleanLog(more.suivi, reviewToday()),
    done = Object.keys(log.j).length || Object.keys(log.x).length || log.e.length;
  for (let en of p ? [...p.keys()] : []) reviewIndex().has(en) || p.delete(en);
  if (!p || (!p.size && !done)) {
    toast("Ce fichier ne contient pas de progression de l'atlas.", 4e3);
    return;
  }
  leaveMastery();
  toast(`Progression importée (${p.size} structure${p.size > 1 ? "s" : ""}) et fusionnée avec celle de cet appareil.`, 4e3);
  setReviewProgress(leitner.merge(reviewProgress, p));
  studyLog = suivi.mergeLogs(studyLog, log);
  logSave();
  topoMerge(more.coupes);
  reviewSave.warned = false;
  reviewSave();
  progressFill();
}
// The best score of each section, from an exported file.
function topoMerge(from) {
  let mine = topoScores();
  if (!from || typeof from !== "object") return;
  for (let [id, by] of Object.entries(from))
    for (let what of ["nommer", "completer", "dessiner"])
      if (by?.[what] >= 0 && by[what] <= 100) (mine[id] ||= {})[what] = Math.max(by[what], mine[id][what] ?? 0);
  try {
    localStorage.setItem(TOPO_KEY, JSON.stringify(mine));
  } catch {}
}
function progressErase() {
  if (!confirm("Effacer toute votre progression (niveaux, statistiques, notes) sur cet appareil ? C'est définitif : exportez-la d'abord si vous voulez la garder.")) return;
  leaveMastery();
  setReviewProgress(new Map());
  studyLog = suivi.emptyLog();
  try {
    for (let k of [REVIEW_KEY, LOG_KEY, TOPO_KEY]) localStorage.removeItem(k);
  } catch {}
  progressFill();
  toast("Progression effacée.");
}

// What the lower layers call here (see modes in coeur/modes.js).
registerMode({ leaveMastery, masteryMat, masteryTap });

export {
  enterMastery,
  frameMastery,
  leaveMastery,
  masteryCount,
  masteryWords,
  progressErase,
  progressExport,
  progressFill,
  progressImport,
  studyAnswer,
  studyExam,
  studyLog,
  studyResult,
  topoScores,
};
