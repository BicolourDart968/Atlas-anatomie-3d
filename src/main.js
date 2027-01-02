import { xn as Group, uo as Raycaster } from "../vendor/three.bundle.js";
import * as moteur from "../moteur.js";
import * as ouvriers from "../ouvriers.js";
import {
  $,
  atlasIndex,
  chunks,
  dissecting,
  examState,
  fadeOthers,
  fold,
  groupPath,
  landmarks,
  landmarksByStruct,
  layers,
  names,
  p1Busy,
  p1Q,
  searchEntries,
  selected,
  selectedGroup,
  setAtlasIndex,
  setDissecting,
  setFacts,
  setFadeOthers,
  setNames,
  structById,
  structsByEnglishName,
  structures,
  toast,
  undoStack,
} from "./coeur/etat.js";
import { brainSaved, cases, masteryKeep, motion, quizState, topo } from "./coeur/modes.js";
import { camera, controls, onResize, quality, renderer, requestRender, scene } from "./coeur/scene.js";
import { frameStructures, frameWholeBody } from "./rendu/camera.js";
import { FX } from "./rendu/reglages.js";
import "./rendu/image.js";
import "./rendu/allegements.js";
import { displayName } from "./rendu/materiaux.js";
import { shaderWarmLayer } from "./rendu/prechauffe.js";
import "./rendu/image-fixe.js";
import "./rendu/resolution.js";
import "./rendu/doigts.js";
import { frame } from "./rendu/boucle.js";
import "./rendu/surbrillance.js";
import { markAllChunksDirty } from "./coeur/visibilite.js";
import "./rendu/vue-loin.js";
import "./rendu/os.js";
import { p4Move, setFAt } from "./geometrie/corrections.js";
import { p1Log } from "./geometrie/file-corrections.js";
import "./rendu/fascia.js";
import "./geometrie/fascias.js";
import { fibDraw, twBusy } from "./rendu/fibres.js";
import { glossOf, tintOf } from "./geometrie/assemblage.js";
import { setLayer, setOnReceived } from "./geometrie/chargement.js";
import { addedMerge, femaleMerge } from "./geometrie/structures-ajoutees.js";
import {
  FADE_MARK,
  deselect,
  hideStructures,
  selectStructure,
  showAllStructures,
  showStructures,
  updateHiddenChip,
} from "./explorer/selection.js";
import "./explorer/reliefs.js";
import { landmarkPlace, showLandmark } from "./explorer/fiche.js";
import { groupMembers, lastIsolation, setLastIsolation } from "./explorer/groupes.js";
import { frameGroup, namedStructures, placeFrame, setPlaceFaded } from "./explorer/lieux.js";
import { pickStructure } from "./explorer/toucher.js";
import { buildLayerList, closeOverlays, resumeKeep, resumeLayers, resumeRead, resumeView, toggleOverlay } from "./explorer/couches.js";
import { renderSearch, searchFind, searchLoad, setSearchSystem } from "./explorer/barre-recherche.js";
import { clockButtons, nextQuestion, quitQuiz, revealAnswer, startQuiz } from "./etude/quiz.js";
import { initCourse, startQuizFromMenu } from "./etude/quiz-fiches.js";
import { frameBrain, lobeMenuBuild, toggleBrain } from "./modes/cerveau.js";
import "./modes/etude-snc.js";
import { wireCut } from "./modes/coupes-cerveau.js";
import { toggleFemale } from "./modes/bassin.js";
import { MV_FRAMES } from "./rendu/deformations.js";
import { explodeSet } from "./modes/eclate.js";
import { review, startReview } from "./etude/revision.js";
import { subject, subjectHome, subjectPart, subjectResume, wireSubjects } from "./etude/cours.js";
import { frameMastery, leaveMastery, progressErase, progressExport, progressFill, progressImport } from "./etude/progression.js";
import { qcm, startQcm } from "./etude/qcm.js";
import { leaveTopo, startTopo, topoFly } from "./etude/coupes.js";
import { enterMotion, leaveMotion, motionFrame, motionPlayIcon, motionSeek, motionSelect } from "./modes/mouvement.js";
import "./modes/mouvement-calcul.js";
import "./modes/mouvement-fiche.js";
import { motionAt, motionPose } from "./modes/mouvement-segments.js";
import "./etude/quiz-mouvements.js";
import { ANSWER_ADVICE, answerGrade, finishExam, startExam, wireExamMenu } from "./etude/examen.js";
import { stationGrade, stationSee } from "./etude/examen-chrono.js";
import { caseFrame, startCases } from "./etude/cas.js";

// ---- Wiring of the buttons of index.html.
function wireUi() {
  $("#btnLayers").onclick = () => {
    toggleOverlay("#layers", "#btnLayers");
    // A layer is likely to be asked for next: the workers (stopped when they rest) and its shaders are made ready while the list is read.
    if (!$("#layers").hidden && layers[0]?.state === "on" && layers.some((l) => l.state === "off"))
      setTimeout(() => {
        ouvriers.warm(1 / 0);
        for (let k of ["muscular", "arteries"]) shaderWarmLayer(k);
      }, 100);
  };
  $("#btnQuiz").onclick = () => toggleOverlay("#quizMenu", "#btnQuiz");
  let i = $("#q"),
    t = () => {
      closeOverlays("#results");
      $("#results").hidden = false;
      renderSearch();
      if (!searchFind) searchLoad().then(() => searchFind && !$("#results").hidden && renderSearch());
    };
  i.addEventListener("focus", () => {
    // A system chosen in an earlier search must not filter this one unseen.
    if (!i.value) setSearchSystem(-1);
    t();
  });
  i.addEventListener("input", t);
  i.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeOverlays();
      i.blur();
    }
  });
  $("#tDissect").onclick = () => {
    setDissecting(!dissecting);
    $("#tDissect").setAttribute("aria-pressed", dissecting);
    if (dissecting) {
      deselect();
      toast("Dissection : touchez une structure pour la retirer.");
    }
  };
  $("#tBrain").onclick = toggleBrain;
  $("#tFemale").onclick = toggleFemale;
  lobeMenuBuild();
  wireCut();
  $("#tUndo").onclick = () => {
    let e = undoStack.pop();
    if (e === FADE_MARK) {
      setFadeOthers(false);
      $("#aFade").setAttribute("aria-pressed", false);
      markAllChunksDirty();
      updateHiddenChip();
    } else if (e) showStructures(e);
  };
  $("#tReset").onclick = () => (topo.saved ? topoFly(topo.cur) : motion.on ? motionFrame() : brainSaved ? frameBrain() : masteryKeep ? frameMastery() : cases.on ? caseFrame() : examState.on ? examState.frame() : frameWholeBody());
  $("#mMotion").onclick = () => (motion.on ? leaveMotion() : enterMotion());
  $("#mvQuit").onclick = leaveMotion;
  $("#hiddenChip").onclick = showAllStructures;
  $("#sClose").onclick = deselect;
  $("#sToggle").onclick = () => {
    let e = $("#sheet").classList.toggle("mini");
    requestRender();
    $("#sToggle").setAttribute("aria-expanded", !e);
    $("#sToggle").setAttribute("aria-label", e ? "D\xE9plier la fiche" : "R\xE9duire la fiche");
  };
  $("#aHide").onclick = () => selected && hideStructures([selected]);
  $("#explode input").oninput = (e) => explodeSet(e.target.value / 100);
  $("#aIsolate").onclick = () => {
    if (!selected && !selectedGroup) return;
    let keep = selected ? new Set([selected]) : selectedGroup.members;
    setLastIsolation(hideStructures(structures.filter((n) => !keep.has(n) && n.meshes.length && layers[n.sys].on)) || lastIsolation);
    updateHiddenChip();
    frameStructures([...keep]);
  };
  // Out of the last isolation only: what it hid comes back, other hidden structures stay hidden.
  $("#aShowAround").onclick = () => {
    let k = undoStack.indexOf(lastIsolation);
    if (k < 0) return;
    undoStack.splice(k, 1);
    showStructures(lastIsolation.filter((s) => s.hidden));
    setLastIsolation(null);
    updateHiddenChip();
  };
  $("#aFade").onclick = () => {
    setPlaceFaded(false);
    setFadeOthers(!fadeOthers);
    if (fadeOthers) undoStack.push(FADE_MARK);
    $("#aFade").setAttribute("aria-pressed", fadeOthers);
    markAllChunksDirty();
    updateHiddenChip();
  };
  $("#aFocus").onclick = () =>
    selected
      ? frameStructures(selected)
      : selectedGroup && (selectedGroup.place ? placeFrame(selectedGroup.place) : frameGroup([...selectedGroup.members]));
  $("#aOther").onclick = () => {
    if (!selected) return;
    let e = structures.find((n) => n.n === selected.n && n.sys === selected.sys && n.side && n.side !== selected.side);
    if (e)
      selectStructure(e, {
        focus: true,
      });
  };
  for (let e of document.querySelectorAll("#quality button")) {
    e.setAttribute("aria-pressed", e.dataset.q === quality);
    e.onclick = () => {
      if (e.dataset.q !== quality) {
        resumeKeep();
        try {
          localStorage.setItem("atlas-qualite", e.dataset.q);
        } catch {}
        history.replaceState(history.state, "", "#" + e.dataset.q); // no entry to come back to
        location.reload();
      }
    };
  }
  for (let e of document.querySelectorAll("#quizMenu .opt[data-mode]")) e.onclick = () => startQuizFromMenu(e.dataset.mode);
  clockButtons();
  $("#qReview").onclick = () => startReview();
  $("#coReview").onclick = () => startReview(subjectPart()?.set);
  $("#qCases").onclick = () => startCases(subject.now?.cas);
  $("#qQcm").onclick = startQcm;
  $("#qTopo").onclick = startTopo;
  $("#tpQuit").onclick = leaveTopo;
  $("#qMastery").onclick = progressFill;
  $("#maQuit").onclick = leaveMastery;
  $("#prExport").onclick = progressExport;
  $("#prImport").onclick = () => $("#prFile").click();
  $("#prFile").onchange = (e) => {
    let file = e.target.files[0];
    if (file) progressImport(file);
    // So that choosing the same file again is a change.
    e.target.value = "";
  };
  $("#prErase").onclick = progressErase;
  wireSubjects();
  $("#qQuit").onclick = quitQuiz;
  $("#qSkip").onclick = () => {
    if (!quizState.lock && !qcm.on) quizState.total++; // a QCM left out does not count
    nextQuestion();
  };
  $("#qReveal").onclick = () => {
    if (!quizState.lock) revealAnswer();
  };
}

// ---- Startup: data files, structures, landmarks, search entries, window.atlas, skeleton.
async function main() {
  wireUi();
  wireExamMenu();
  onResize();
  frameWholeBody(true);
  requestAnimationFrame(frame);
  shaderWarmLayer("skeletal");
  let [i, , t, kc] = await Promise.all([
    fetch("data/index.json").then((n) => n.json()),
    fetch("data/attach.json")
      .then((n) => n.json())
      .then((n) => {
        setFAt(n);
      })
      .catch(() => {}),
    fetch("data/facts.json").then((n) => n.json()),
    fetch("data/cours.json")
      .then((n) => n.json())
      .catch(() => null),
    moteur.start(),
  ]);
  setAtlasIndex(i);
  setFacts(t);
  await addedMerge();
  await femaleMerge();
  setNames(i.names);
  initCourse(kc);
  i.systems.forEach((n, s) => {
    let r = new Group();
    r.visible = false;
    scene.add(r);
    layers.push({
      ...n,
      i: s,
      group: r,
      meshes: [],
      structs: [],
      state: "off",
      on: false,
      xray: false,
    });
  });
  let veils = new Set(i.snc?.veils);
  i.structs.forEach(([n, s, r, o, a], c) => {
    let l = {
      i: c,
      id: n,
      n: s,
      side: r,
      sys: o,
      grp: a,
      meshes: [],
      node: null,
      hidden: false,
      veil: veils.has(n),
    };
    structures.push(l);
    layers[o].structs.push(l);
    structById.set(n, l);
    let u = names[s][0];
    if (!structsByEnglishName.has(u)) structsByEnglishName.set(u, []);
    structsByEnglishName.get(u).push(l);
  });
  for (let [n, s, r, o, a] of i.landmarks) {
    let c = {
      n,
      t: s,
      p: [r, o, a],
    };
    landmarks.push(c);
    // « Fémur » as a landmark of the femur: the structure itself, offered nowhere.
    if (n === structures[s].n) continue;
    if (!landmarksByStruct.has(s)) landmarksByStruct.set(s, []);
    landmarksByStruct.get(s).push(c);
  }
  let e = new Map();
  for (let n of structures) {
    // By the displayed name: two arteries of the brain have another English name on each side.
    let s = displayName(n.n) + "|" + n.sys;
    if (e.has(s)) e.get(s).sts.push(n);
    else {
      let r = {
        n: n.n,
        sys: n.sys,
        sts: [n],
      };
      e.set(s, r);
      searchEntries.push(r);
    }
  }
  // One entry for the two sides, as for the structures.
  let seen = new Set();
  for (let n of landmarks) {
    let s = structures[n.t],
      k = n.n + "|" + s.n;
    if (n.n === s.n || seen.has(k)) continue;
    seen.add(k);
    searchEntries.push({
      n: n.n,
      sys: s.sys,
      lm: n,
    });
  }
  atlasIndex.groups.forEach(([n], g) => {
    let m = groupMembers(g);
    if (m.length)
      searchEntries.push({
        n,
        g,
        count: m.length,
        sysSet: new Set(m.map((s) => s.sys)),
        pk: fold(
          groupPath(g)
            .slice(0, -1)
            .map((k) => names[atlasIndex.groups[k][0]].join(" "))
            .join(" "),
        ),
      });
  });
  for (let n of searchEntries) {
    n.f = fold(displayName(n.n));
    n.k = fold(names[n.n].join(" ") + " ") + (n.pk || "");
  }
  searchEntries.sort((n, s) => n.f.localeCompare(s.f));
  buildLayerList();
  subjectResume();
  subjectHome();
  window.atlas = {
    QUALITY: quality,
    renderer: renderer,
    CHUNKS: chunks,
    gloss: glossOf,
    S: structures,
    SYS: layers,
    select: selectStructure,
    search: { load: searchLoad, find: (text) => searchFind(text), entries: searchEntries, names: namedStructures },
    landmarks: { all: landmarks, place: landmarkPlace, show: showLandmark },
    setSystem: (l, on) => setLayer(l, on, true),
    startQuiz: startQuiz,
    quiz: quizState,
    quizLabel: displayName,
    review: review,
    cases: cases,
    startExam: startExam,
    finishExam: finishExam,
    names: names,
    Raycaster: Raycaster,
    stationSee: stationSee,
    stationGrade: (text, s) => stationGrade(text, s) === "juste",
    exam: examState,
    // Has something been written in the exam that is running?
    examTyped: () => examState.on && !examState.done && (examState.list || examState.pins).some((s) => s.ans.trim() || (s.ans2 || "").trim()),
    grade: (text, st) => ((g) => ANSWER_ADVICE[g] || g)(answerGrade(text, st)),
    camera: camera,
    controls: controls,
    pick: pickStructure,
    tint: tintOf,
    p1: p1Log,
    ouvriers: ouvriers.state,
    get p1Busy() {
      return p1Busy || !!p1Q.length || twBusy;
    },
    p4: p4Move,
    fx: FX,
    motion: {
      get ready() {
        return motion.ready;
      },
      get state() {
        return motion;
      },
      enter: enterMotion,
      leave: leaveMotion,
      select: motionSelect,
      // For outils/mouvements.mjs: frames of a movement at an angle, and the point p in them.
      pose: (deg) => motionPose(motion.b, deg, new Float32Array(MV_FRAMES * 12)),
      at: motionAt,
      // Stops playback, as dragging the slider does.
      seek: (t) => {
        motion.playing = false;
        motionPlayIcon();
        motionSeek(t);
      },
    },
  };
  toast("Chargement du squelette\u2026", 6e4);
  let resume = resumeRead();
  if (resume) resumeView(resume);
  setOnReceived((part) => toast(`Chargement du squelette\u2026 ${Math.round(part * 100)}\xA0%`, 6e4));
  try {
    let ready = setLayer(layers[0], true);
    setOnReceived(null); // read by loadModelFile, already called
    await ready;
    fibDraw();
    if (resume) return void (await resumeLayers(resume));
    toast("Touchez une structure pour voir son nom.", 3500);
  } catch {
    toast("");
    atlasFatal("Le squelette n'a pas pu être chargé. Vérifiez la connexion, puis rechargez la page.");
  }
}
main().catch((i) => {
  console.error(i);
  atlasFatal("Les données de l'atlas n'ont pas pu être chargées. Vérifiez la connexion, puis rechargez la page.");
});
