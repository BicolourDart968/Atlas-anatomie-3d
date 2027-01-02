import {
  Vt as Box3,
  Xt as BufferAttribute,
  De as BufferGeometry,
  cm as computeBoundsTree,
  Ve as DoubleSide,
  yn as FrontSide,
  xn as Group,
  ys as MathUtils,
  ge as Mesh,
  wn as MeshBasicMaterial,
  Fa as MeshPhongMaterial,
  Ee as Plane,
  uo as Raycaster,
  Se as Sphere,
  He as Texture,
  pt as Vector2,
  C as Vector3,
} from "./vendor/three.bundle.js";
import * as leitner from "./leitner.js";
import * as moteur from "./moteur.js";
import * as ouvriers from "./ouvriers.js";
import { packVertices } from "./calculs.js";
import * as suivi from "./suivi.js";
import {
  $,
  FICHE_LABELS,
  LAYER_COLORS,
  THIN_LAYERS,
  atlasIndex,
  chunks,
  course,
  createEl,
  dissecting,
  examState,
  facts,
  fadeOthers,
  fold,
  groupPath,
  isFemale,
  landmarks,
  landmarksByStruct,
  layers,
  names,
  p1Busy,
  p1Q,
  pointersDown,
  searchEntries,
  selected,
  selectedGroup,
  setAtlasIndex,
  setChunksDirty,
  setCourse,
  setDissecting,
  setFacts,
  setFadeOthers,
  setMarkedLandmark,
  setNames,
  setPointersDown,
  shuffle,
  structById,
  structsByEnglishName,
  structures,
  toast,
  undoStack,
} from "./src/coeur/etat.js";
import {
  brainKeep,
  brainSaved,
  caseKeep,
  cases,
  cut,
  exploded,
  masteryKeep,
  motion,
  quizState,
  registerMode,
  setBrainKeep,
  setBrainSaved,
  setCaseKeep,
  setCut,
  setExploded,
  setMasteryKeep,
  topo,
} from "./src/coeur/modes.js";
import {
  camera,
  cameraTween,
  canvas,
  controls,
  isLite,
  landmarkMarker,
  onResize,
  quality,
  renderer,
  requestRender,
  scene,
  setViewOffset,
} from "./src/coeur/scene.js";
import { camGo, fitDistance, flyTo, frameStructures, frameWholeBody, unionBoxes, updateViewOffset } from "./src/rendu/camera.js";
import { FX } from "./src/rendu/reglages.js";
import "./src/rendu/image.js";
import "./src/rendu/allegements.js";
import { displayName, fG, highlightMaterial, materials, structureLabel, withPlace } from "./src/rendu/materiaux.js";
import { shaderWarm, shaderWarmLayer } from "./src/rendu/prechauffe.js";
import "./src/rendu/image-fixe.js";
import "./src/rendu/resolution.js";
import "./src/rendu/doigts.js";
import { frame } from "./src/rendu/boucle.js";
import { glowSync, setHighlight } from "./src/rendu/surbrillance.js";
import { isGhosted, isPickable, isSelectedPart, isShown, markAllChunksDirty, markChunkDirty } from "./src/coeur/visibilite.js";
import { updateChunks } from "./src/rendu/vue-loin.js";
import "./src/rendu/os.js";
import { p4Move, setFAt } from "./src/geometrie/corrections.js";
import { p1Log } from "./src/geometrie/file-corrections.js";
import "./src/rendu/fascia.js";
import { p2Slider, p2Thru } from "./src/geometrie/fascias.js";
import { fibDraw, twBusy } from "./src/rendu/fibres.js";
import { glossOf, tintOf } from "./src/geometrie/assemblage.js";
import { setLayer, setOnReceived } from "./src/geometrie/chargement.js";
import { addedMerge, female, femaleMerge } from "./src/geometrie/structures-ajoutees.js";
import { MV_FRAMES, explodeU } from "./src/rendu/deformations.js";
import {
  enterMotion,
  leaveMotion,
  motionAt,
  motionFrame,
  motionIntersect,
  motionPlayIcon,
  motionPose,
  motionSeek,
  motionSelect,
  motionTap,
} from "./mouvement.js";
import { ANSWER_ADVICE, answerGrade, examRegions, finishExam, startExam, stationGrade, stationSee, wireExamMenu } from "./examens.js";
import { caseAnswer, caseButtons, caseChoice, caseFrame, caseNext, caseScreen, caseTap, casesEnd, startCases } from "./cas.js";

// ---- Hiding, undo and selection (hideStructures, showStructures, deselect, selectStructure).
var FADE_MARK = [];
function updateHiddenChip() {
  for (let k; !fadeOthers && (k = undoStack.indexOf(FADE_MARK)) >= 0;) undoStack.splice(k, 1);
  lobeSync();
  let i = structures.reduce((e, n) => e + (n.hidden && (!brainKeep || brainKeep.has(n)) ? 1 : 0), 0),
    t = $("#hiddenChip");
  t.hidden = !i || quizState.on;
  t.textContent = `Tout r\xE9afficher (${i})`;
  $("#tUndo").disabled = !undoStack.length;
  $("#aShowAround").hidden = !lastIsolation || !undoStack.includes(lastIsolation);
  $("#explode").hidden = t.hidden || examState.on || motion.on || !!cut;
  $("#cutBar").hidden = !cut || quizState.on;
  if (i !== explodeCount) {
    explodeCount = i;
    explodeSet(0);
  }
}
function hideStructures(i) {
  let t = i.filter((e) => !e.hidden && !e.veil);
  if (selected && selected.veil && i.includes(selected)) deselect(); // a veil closes with its sheet
  if (t.length) {
    for (let e of t) {
      e.hidden = true;
      markChunkDirty(e);
    }
    undoStack.push(t);
    if (selected && selected.hidden) deselect();
    if (selectedGroup) setHighlight(null, selectedGroup);
    updateHiddenChip();
    requestRender();
  }
  return t.length ? t : null;
}
function showStructures(i) {
  for (let t of i) {
    t.hidden = false;
    markChunkDirty(t);
  }
  if (selectedGroup) setHighlight(null, selectedGroup);
  updateHiddenChip();
  requestRender();
}
function showAllStructures() {
  showStructures(structures.filter((i) => i.hidden));
  undoStack.length = 0;
  updateHiddenChip();
}
function deselect() {
  placeUnfade();
  setMarkedLandmark(null);
  landmarkMarker.visible = false;
  $("#mark").hidden = true;
  setHighlight(null);
  $("#sheet").hidden = true;
  requestRender();
}
async function selectStructure(i, t = {}) {
  if (isFemale(i)) {
    if (!brainSaved?.female && !(await toggleFemale())) return;
    studyAdd(i);
  } else if (brainKeep && !brainKeep.has(i) && !studyAdd(i)) leaveBrain();
  let e = layers[i.sys];
  if (!e.on || e.state !== "on") {
    toast(`Chargement : ${e.fr}\u2026`, 6e4);
    try {
      await setLayer(e, true, true);
    } catch {
      return; // loadLayer has said it, and its message must stay
    }
    toast("");
  }
  if (i.hidden) {
    i.hidden = false;
    updateHiddenChip();
  }
  setMarkedLandmark(null);
  landmarkMarker.visible = false;
  $("#mark").hidden = true;
  setHighlight(i);
  markChunkDirty(i);
  fillSheet(i);
  if (i.sys === 0) rlfOs(i, t.hit, t.tch);
  if (t.focus) {
    if (t.hit) frameStructures(i, 1.1, t.hit);
    else frameStructures(i);
  }
}
// ---- Reliefs osseux (data/reliefs-geo.json, fait par outils/reliefs). Au clic sur un os, le relief le plus proche du point
// touché, à moins d'une demi-largeur de profil plus la tolérance (4 mm au doigt, 2 mm à la souris), s'affiche dans l'étiquette
// des repères ; une partie (fait_partie_de dans data/reliefs.json) s'ajoute au nom de son relief : « ligne âpre — lèvre médiale ».
// La fiche de l'os liste tous ses reliefs. Le côté droit est le miroir en x du côté gauche décrit dans le fichier.
// Un fichier par os (liste dans index.json). Un relief à "elements" (même relief sur plusieurs maillages) a une
// géométrie par élément ; un relief à "maillages" ne vaut que pour ceux-là ; un maillage décrit par deux os (vertèbre
// type et vertèbres thoraciques) reçoit les deux listes, et un os médian reçoit en miroir les reliefs d'un os pair.
var rlfP = null;
function rlfLoad() {
  let J = (u) =>
    fetch(u)
      .then((r) => (r.ok ? r.json() : null))
      .catch(() => null);
  return (
    rlfP ||
    (rlfP = J("data/reliefs-geo/index.json")
      .then((ix) => Promise.all(((ix || {}).os || []).map((k) => J(`data/reliefs-geo/${k}.json`))))
      .then((L) => {
        if (L.includes(null)) rlfP = null;
        let m = new Map();
        for (let o of L) {
          if (!o) continue;
          for (let r of Object.values(o.reliefs)) {
            r.el = (r.elements || [r]).map((e) => ({
              ...e,
              forme: e.forme || r.forme,
              largeur: e.largeur ?? r.largeur,
            }));
            for (let e of r.el) {
              if (e.forme === "courbe") {
                e.ech = rlfCR(e.points);
                e.en = e.normales && rlfNL(e.points, e.normales);
              }
            }
          }
          for (let z of o.maillages) {
            let R = m.get(z) || {
                reliefs: {},
              },
              mx = !/\.[lr]$/.test(z) && /\.l$/.test(o.noeud);
            for (let [k, r] of Object.entries(o.reliefs)) {
              if (!(r.maillages || o.maillages_os || o.maillages).includes(z)) continue;
              R.reliefs[k] = r;
              if (mx || r.symetrique) {
                let el = r.el.map(rlfX);
                for (let e of el) {
                  if (e.ech) {
                    e.ech = rlfCR(e.points);
                    e.en = e.normales && rlfNL(e.points, e.normales);
                  }
                }
                R.reliefs[k + "~"] = {
                  ...r,
                  el,
                  parent: r.parent && r.parent + "~",
                };
              }
            }
            m.set(z, R);
          }
        }
        return m;
      }))
  );
}
// Miroir x d'une géométrie (côté droit d'un relief d'os pair posé sur un os médian, ou d'un relief "symetrique").
var rlfX = (e) => ({
  ...e,
  points: e.points && e.points.map((p) => [-p[0], p[1], p[2]]),
  spheres: e.spheres && e.spheres.map((s) => [-s[0], s[1], s[2], s[3]]),
  normales: e.normales && e.normales.map((p) => [-p[0], p[1], p[2]]),
});
// normales des points de courbe, échantillonnées comme rlfCR (interpolation linéaire)
function rlfNL(p, q) {
  let o = [];
  if (p.length < 2) return q.flat();
  for (let i = 0; i < p.length - 1; i++) {
    let b = p[i],
      c = p[i + 1],
      n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]) / 0.001));
    for (let j = 0; j < n; j++) {
      let t = j / n;
      for (let k = 0; k < 3; k++) o.push(q[i][k] * (1 - t) + q[i + 1][k] * t);
    }
  }
  o.push(...q[q.length - 1]);
  return o;
}
// Catmull-Rom uniforme, extrémités prolongées en miroir, un échantillon par millimètre (même courbe que geo.catmull_rom).
function rlfCR(p) {
  let o = [];
  if (p.length < 2) return p.flat();
  for (let i = 0; i < p.length - 1; i++) {
    let b = p[i],
      c = p[i + 1],
      a = i ? p[i - 1] : b.map((v, k) => 2 * v - c[k]),
      d = i < p.length - 2 ? p[i + 2] : c.map((v, k) => 2 * v - b[k]),
      n = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1], c[2] - b[2]) / 0.001));
    for (let j = 0; j < n; j++) {
      let t = j / n,
        t2 = t * t,
        t3 = t2 * t;
      for (let k = 0; k < 3; k++)
        o.push(
          0.5 * (2 * b[k] + (-a[k] + c[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t2 + (-a[k] + 3 * b[k] - 3 * c[k] + d[k]) * t3),
        );
    }
  }
  o.push(...p[p.length - 1]);
  return o;
}
function rlfScore(r, p, tol, nf) {
  return Math.min(...r.el.map((e) => rlfS1(e, p, tol, nf)));
}
// nf : normale de la face touchée ; un point de relief dont la surface regarde à l'opposé (autre face d'une lame mince) ne compte pas
var rlfDos = (nf, v, j) => nf && v && nf.x * v[j] + nf.y * v[j + 1] + nf.z * v[j + 2] < -0.3;
function rlfS1(r, p, tol, nf) {
  if (r.ech) {
    let d = 1 / 0,
      e = r.ech;
    for (let j = 0; j < e.length; j += 3) {
      if (rlfDos(nf, r.en, j)) continue;
      let x = e[j] - p.x,
        y = e[j + 1] - p.y,
        z = e[j + 2] - p.z;
      d = Math.min(d, x * x + y * y + z * z);
    }
    return Math.sqrt(d) / (r.largeur / 2 + tol);
  }
  let s = 1 / 0;
  for (let [i, q] of r.spheres.entries()) {
    if (!rlfDos(nf, r.normales && r.normales[i], 0)) s = Math.min(s, Math.hypot(q[0] - p.x, q[1] - p.y, q[2] - p.z) / (q[3] + tol));
  }
  return s;
}
function rlfPick(o, p, tol, nf) {
  let top = (k) => {
      let vu = new Set([k]);
      for (let q; (q = o.reliefs[k].parent) && o.reliefs[q] && !vu.has(q);) vu.add((k = q));
      return k;
    },
    G = new Map(),
    best = null,
    sub = null;
  for (let [k, r] of Object.entries(o.reliefs)) {
    let t = top(k);
    if (!G.has(t)) G.set(t, []);
    G.get(t).push([k, r]);
  }
  for (let [t, L] of G) {
    let s = 1 / 0;
    for (let [k, r] of L) s = Math.min(s, rlfScore(r, p, k === t ? tol : tol / 2, nf));
    if (s <= 1 && (!best || s < best.s))
      best = {
        t,
        L,
        s,
      };
  }
  if (!best) return null;
  for (let [k, r] of best.L) {
    if (k === best.t) continue;
    let s = rlfScore(r, p, tol / 2, nf);
    if (s <= 1 && (!sub || s < sub.s))
      sub = {
        r,
        s,
      };
  }
  let n = o.reliefs[best.t].nom;
  return sub ? n + " — " + sub.r.nom : n;
}
// Point de vol du bouton de fiche : parmi tous les reliefs de ce nom (copie miroir « ~ » comprise), leurs
// éléments (vertèbres, côtes…) et leurs sphères, le point sur le maillage sélectionné, ou au plus près (distance
// à un échantillon de ses sommets, repère monde). Courbe : le point au 1/6 s'il est aussi sur l'os, sinon son
// point le plus proche. À une articulation (base d'une phalange contre la trochlée de la précédente), parmi les
// points à 3 mm près, le premier qui est plus près de cet os que des autres os portant ce relief. Renvoie le
// point (monde), ramené sur la surface de l'os (une sphère posée au milieu d'une tête ou d'un trou n'y est pas), la
// normale de l'os à cet endroit et le relief.
// Échantillon (~1500) des sommets d'une structure, repère monde, et distance d'un point à cet échantillon.
function rlfE(s) {
  let m = s.meshes[0],
    P = m.geometry.attributes.position,
    I = m.geometry.index.array,
    V = [],
    v = new Vector3(),
    k = Math.max(1, Math.floor(I.length / 1500));
  m.updateMatrixWorld();
  for (let i = 0; i < I.length; i += k) V.push(v.fromBufferAttribute(P, I[i]).applyMatrix4(m.matrixWorld).toArray());
  return V;
}
function rlfD(p, V) {
  let d = 1 / 0;
  for (let q of V) d = Math.min(d, (p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 + (p[2] - q[2]) ** 2);
  return Math.sqrt(d);
}
// Un relief de ce nom a-t-il un point (échantillon de courbe, ou sphère moins son rayon) à moins de 8 mm de l'os ?
// Sans aucun point, on le garde. Boîte de l'échantillon élargie de 8 mm en préfiltre.
function rlfLa(o, nom, V, sx) {
  let lo = [0, 1, 2].map((i) => Math.min(...V.map((q) => q[i])) - 0.008),
    hi = [0, 1, 2].map((i) => Math.max(...V.map((q) => q[i])) + 0.008),
    n = 0,
    ok = (p, r) => {
      n++;
      p = [p[0] * sx, p[1], p[2]];
      return p.every((x, i) => x >= lo[i] - r && x <= hi[i] + r) && rlfD(p, V) - r < 0.008;
    };
  for (let r of Object.values(o.reliefs)) {
    if (r.nom !== nom) continue;
    for (let e of r.el) {
      if (e.ech) {
        for (let j = 0; j < e.ech.length; j += 3) if (ok(e.ech.slice(j, j + 3), 0)) return true;
      } else for (let q of e.spheres || []) if (ok(q, q[3] || 0)) return true;
    }
  }
  return !n;
}
function rlfVol(o, nom, st, sx, mp) {
  let E = rlfE,
    D = rlfD,
    V = E(st),
    W = (p) => [p[0] * sx, p[1], p[2]],
    K = [],
    set = (c) => {
      let g = st.meshes[0].geometry;
      if (!g.boundsTree) computeBoundsTree.call(g);
      if (c) c.p = g.boundsTree.closestPointToPoint(new Vector3().fromArray(c.p)).point.toArray();
      return c;
    };
  for (let r of Object.values(o.reliefs)) {
    if (r.nom !== nom) continue;
    for (let e of r.el) {
      if (e.ech) {
        let n = e.ech.length / 3,
          s = Math.max(1, Math.floor(n / 24)),
          L = [];
        for (let j = 0; j < n; j += s) L.push(W(e.ech.slice(j * 3, j * 3 + 3)));
        let k = Math.floor(n / 6),
          f = W(e.ech.slice(k * 3, k * 3 + 3)),
          ds = L.map((p) => D(p, V)),
          i = ds.indexOf(Math.min(...ds)),
          d6 = D(f, V);
        K.push(
          d6 <= ds[i] + 0.002
            ? {
                d: d6,
                p: f,
                n: e.en && W(e.en.slice(k * 3, k * 3 + 3)),
                r,
              }
            : {
                d: ds[i],
                p: L[i],
                n: e.en && W(e.en.slice(i * s * 3, i * s * 3 + 3)),
                r,
              },
        );
      } else
        {
          // The spheres of a process go from its root to its tip: the middle one of those on this bone.
          let ds = e.spheres.map((q) => D(W(q), V)),
            d = Math.min(...ds),
            on = [...ds.keys()].filter((i) => ds[i] <= d + 0.006),
            i = on[on.length >> 1];
          K.push({
            d,
            p: W(e.spheres[i]),
            n: e.normales && W(e.normales[i]),
            r,
          });
        }
    }
  }
  K.sort((a, b) => a.d - b.d);
  let A = K.filter((c) => c.d <= K[0].d + 0.003);
  if (A.length > 1) {
    let O = structures
      .filter((s) => s !== st && s.meshes.length && mp.get(s.id) && Object.values(mp.get(s.id).reliefs).some((r) => r.nom === nom))
      .map(E);
    return set(A.find((c) => O.every((V) => c.d <= D(c.p, V))) || K[0]);
  }
  return set(K[0]);
}
var rlfCap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
// n : normale de l'os au point ; un relief caché fait tourner la vue vers elle.
function rlfShow(nom, p, go, n) {
  setMarkedLandmark({
    p,
  });
  landmarkMarker.visible = true;
  $("#mark").textContent = rlfCap(nom);
  $("#mark").hidden = false;
  if (go) {
    let at = new Vector3().fromArray(p),
      { dir, clear } = rlfView(at, n);
    flyTo(at, 0.05, dir);
    // The dot is drawn over what hides it: say so.
    if (!clear) toast("Caché derrière d'autres structures : touchez « Isoler » pour le voir.", 5000);
  }
  requestRender();
}
// From where to look at a point: as now if nothing hides it, else turned towards the side the bone faces there (n), halfway or fully.
function rlfView(at, n) {
  let now = camera.position.clone().sub(controls.target).normalize(),
    far = fitDistance(0.05) * 1.15,
    tries = [now],
    ms = [];
  if (n) {
    let d = new Vector3().fromArray(n).normalize();
    // Never straight from above or below, where the view has no upright.
    if (Math.hypot(d.x, d.z) < 0.4) d.add(new Vector3(now.x, 0, now.z || 0.01).normalize().multiplyScalar(0.5)).normalize();
    let half = d.clone().add(now);
    if (half.length() > 0.2) tries.push(half.normalize());
    tries.push(d);
  }
  for (let l of layers)
    if (l.on && l.state === "on") for (let m of l.meshes) if (isPickable(m.userData.st) && !isGhosted(m.userData.st)) ms.push(m);
  for (let dir of tries) {
    // focusPoint, not firstHit: no raycast tree is built for the meshes the ray enters.
    let eye = at.clone().addScaledVector(dir, far);
    raycaster.set(eye, dir.clone().negate());
    let h = focusPoint(ms);
    if (!h || h.distanceTo(eye) > far - 0.004) return { dir, clear: true };
  }
  return { dir: tries.at(-1), clear: false };
}
async function rlfOs(st, hit, tch) {
  let [m, { relief: same }] = await Promise.all([rlfLoad(), landmarkLoad()]),
    o = m.get(st.id);
  if (!o || selected !== st) return;
  let sx = /\.r$/.test(st.id) ? -1 : 1;
  if (hit) {
    let nf = pickStructure.nrm,
      n = rlfPick(
        o,
        {
          x: hit.x * sx,
          y: hit.y,
          z: hit.z,
        },
        tch ? 0.004 : 0.002,
        nf && {
          x: nf.x * sx,
          y: nf.y,
          z: nf.z,
        },
      );
    if (n) rlfShow(n, hit.toArray(), false);
  }
  let V = rlfE(st),
    L = [...new Map(Object.values(o.reliefs).map((r) => [r.nom, r])).values()].filter((r) => rlfLa(o, r.nom, V, sx));
  $("#sheetBody").append(createEl("h3", "", `Reliefs (${L.length})`));
  let d = createEl("div", "links"),
    lms = landmarksByStruct.get(st.i) || [];
  for (let r of L) {
    let b = createEl("button", "link", rlfCap(r.nom)),
      // The landmark that is this relief, for its fiche: the one of the same name first.
      all = lms.filter((l) => same[names[l.n][0]] === r.nom),
      lm = all.find((l) => names[l.n].some((x) => x && fold(x) === fold(r.nom))) || all[0];
    b.onclick = () => {
      let p = r.parent && o.reliefs[r.parent],
        label = p ? p.nom + " — " + r.nom : r.nom;
      if (lm) return void showLandmark(lm, label);
      $("#sheetBody .lmcard")?.remove();
      landmarkShown = null;
      let f = rlfVol(o, r.nom, st, sx, m);
      rlfShow(label, f.p, true, f.n);
    };
    d.append(b);
  }
  $("#sheetBody").append(d);
}

// ---- Structure sheet (fillSheet): layer chip, breadcrumbs, fiche from facts.json, landmarks, description.
// ---- Landmarks. Their positions in data/index.json are those of the labels of the source drawings, up to 7 cm off the bone.
// data/reperes.json (checked by outils/reperes.mjs) says where a landmark can be shown: « relief », the relief of data/reliefs-geo that is
// the same thing, or « point », its own position when it is on the structure. Any other shows the whole structure without a point, and
// says so. The fiche of a landmark goes on top of the sheet of its structure.
var landmarkData = null,
  landmarkShown = null;
function landmarkLoad() {
  return (landmarkData ||= fetch("data/reperes.json")
    .then((r) => (r.ok ? r.json() : Promise.reject()))
    .catch(() => ((landmarkData = null), { relief: {}, point: [] })));
}
// Where to show a landmark: {p, n}, or null when the place is not known.
async function landmarkPlace(lm) {
  let { relief, point } = await landmarkLoad(),
    en = names[lm.n][0],
    st = structures[lm.t];
  if (point.includes(en)) return { p: lm.p };
  if (!relief[en]) return null;
  let m = await rlfLoad(),
    o = m.get(st.id);
  return (o && rlfVol(o, relief[en], st, st.side === 2 ? -1 : 1, m)) || null;
}
// label: the name of the relief, when it was opened from the list of reliefs.
async function showLandmark(lm, label = displayName(lm.n)) {
  let st = structures[lm.t],
    note = landmarkCard(lm, label);
  landmarkShown = lm;
  setMarkedLandmark(null);
  landmarkMarker.visible = false;
  $("#mark").hidden = true;
  requestRender();
  let f = await landmarkPlace(lm);
  if (selected !== st || landmarkShown !== lm) return;
  if (f) return rlfShow(label, f.p, true, f.n);
  note.hidden = false;
  toast(`${rlfCap(label)} : emplacement exact non indiqué.`, 4000);
  frameStructures(st);
}
// Name, note and fiche of the landmark; returns the note, shown only when there is no point.
function landmarkCard(lm, label) {
  let st = structures[lm.t],
    layer = layers[st.sys],
    card = createEl("div", "lmcard"),
    note = createEl("p", "", `Emplacement exact non indiqué dans l'atlas. Structure montrée en entier : ${structureLabel(st)}.`),
    fiche = createEl("div", "fiche"),
    la = names[lm.n][2];
  $("#sheetBody .lmcard")?.remove();
  note.hidden = true;
  card.append(createEl("h4", "", rlfCap(label)));
  if (la) card.append(createEl("p", "la", la));
  card.append(note, fiche);
  $("#sheetBody").prepend(card);
  $("#sheet").scrollTop = 0;
  showFiche(fiche, [layer], names[lm.n][0], "h3");
  return note;
}
function structureLink(i, t) {
  let e = structsByEnglishName.get(i);
  if (!e) return createEl("span", "link", FICHE_LINKS_FR[i] || i);
  let n = e.find((r) => r.side === t) || e[0],
    s = createEl("button", "link", displayName(n.n));
  s.onclick = () =>
    selectStructure(n, {
      focus: true,
    });
  return s;
}
function fillFicheList(i, t, e) {
  for (let [n, s] of Object.entries(t)) {
    if (s == null || s === "" || (Array.isArray(s) && !s.length)) continue;
    i.append(createEl("dt", "", FICHE_LABELS[n] || n));
    let r = createEl("dd");
    if (Array.isArray(s)) {
      if (
        s.every((a) => typeof a == "string" && structsByEnglishName.has(a)) ||
        n === "nerves" ||
        n === "arteries" ||
        n === "branches" ||
        n === "articulates"
      ) {
        r.className = "links";
        for (let a of s) r.append(structureLink(String(a), e));
      } else r.textContent = s.join(" ; ");
    } else r.textContent = String(s);
    i.append(r);
  }
}
var descCache = {};
function loadDescriptions(i) {
  if (i === "femme") return Promise.resolve({}); // the female pelvis has sheets only, no Wikipedia text
  if (!descCache[i])
    descCache[i] = fetch(`data/desc/${i}.json`)
      .then((t) => (t.ok ? t.json() : Promise.reject(t.status)))
      .catch(() => (delete descCache[i], {})); // asked again at the next sheet
  return descCache[i];
}
function fillSheet(i) {
  requestRender();
  let [t, e, n] = names[i.n],
    s = layers[i.sys];
  $("#sheet").hidden = false;
  $("#sheet").scrollTop = $("#sheetBody").scrollTop = 0;
  $("#sName").textContent = structureLabel(i);
  let r = $("#sSub");
  r.textContent = "";
  if (n) r.append(createEl("i", "", n), " \xB7 ");
  r.append(e ? t : "Nom fran\xE7ais indisponible");
  sheetActions(false);
  $("#aOther").hidden = !i.side;
  let o = $("#sheetBody");
  o.textContent = "";
  let a = createEl("span", "chip"),
    c = createEl("span", "dot");
  c.style.setProperty("--c", LAYER_COLORS[s.key]);
  a.append(c, s.fr);
  o.append(a);
  if (i.grp >= 0) o.append(groupCrumbs(groupPath(i.grp)));
  neuroSheet(o, i);
  femaleSheet(o, i);
  let u = [];
  if (facts.muscles[t]) u.push(facts.muscles[t]);
  for (let d of Object.keys(facts.rel)) {
    if (facts.rel[d][t]) u.push(facts.rel[d][t]);
  }
  let box = createEl("div", "fiche"),
    factsTitle = u.length ? createEl("h3", "", "Fiche") : null;
  o.append(box);
  showFiche(box, [s], t, "h3", factsTitle);
  if (u.length) {
    let d = createEl("dl");
    for (let g of u) fillFicheList(d, g, i.side);
    o.append(factsTitle, d);
  }
  let h = landmarksByStruct.get(i.i);
  if (h) {
    o.append(createEl("h3", "", `Rep\xE8res (${h.length})`));
    let d = createEl("div", "links");
    for (let g of h) {
      let _ = createEl("button", "link", displayName(g.n));
      _.onclick = () => showLandmark(g);
      d.append(_);
    }
    o.append(d);
  }
  let f = createEl("div");
  o.append(f);
  loadDescriptions(s.desc || s.key).then((d) => {
    if (selected !== i) return;
    let g = d[t];
    if (!g) return;
    appendDescription(f, g);
  });
}

// Description text of data/desc (Wikipédia), folded: title line dropped, == headings == as h4.
function appendDescription(f, g) {
  let box = createEl("details", "wiki"),
    text = createEl("div");
  text.lang = "en";
  box.append(createEl("summary", "", "Texte Wikipédia (en anglais)"), text);
  f.append(box);
  let _ = g
    .split(
      `
`,
    )
    .map((m) => m.trim())
    .filter(Boolean);
  if (_[0] && _[0] === _[0].toUpperCase()) _.shift();
  for (let m of _) {
    let p = m.match(/^=+\s*(.+?)\s*=+$/);
    text.append(p ? createEl("h4", "", p[1]) : createEl("p", "", m));
  }
}

// ---- Fiches en français (data/fiches/<desc>.json, assembled by outils/fiches.mjs): {English name: {s, r, f, v, c}}. Loaded only
// when a sheet or a muscle card opens; a missing file or name leaves the panel as it was.
const FICHE_FR_FIELDS = [
  ["s", "Situation"],
  ["r", "Rapports"],
  ["f", "Fonction"],
  ["v", "Vascularisation et innervation"],
  ["c", "En clinique"],
];
// Nerves and arteries listed in facts.json that the atlas has no structure for.
const FICHE_LINKS_FR = {
  "Ansa cervicalis": "Anse cervicale",
  "Anterior interosseous artery": "Artère interosseuse antérieure",
  "Anterior rami of spinal nerves": "Rameaux antérieurs des nerfs spinaux",
  "Inferior gluteal nerve": "Nerf glutéal inférieur",
  "Inferior rectal artery": "Artère rectale inférieure",
  "Lingual artery": "Artère linguale",
  "Nerve to levator ani": "Nerf du muscle élévateur de l'anus",
  "Nerve to obturator internus": "Nerf du muscle obturateur interne",
  "Phrenic nerve": "Nerf phrénique",
  "Posterior auricular artery": "Artère auriculaire postérieure",
  "Posterior rami of spinal nerves": "Rameaux postérieurs des nerfs spinaux",
  "Radial recurrent artery": "Artère récurrente radiale",
  "Subcostal nerve": "Nerf subcostal",
  "Suboccipital nerve": "Nerf sous-occipital",
  "Superior laryngeal artery": "Artère laryngée supérieure",
  "Superior thyroid artery": "Artère thyroïdienne supérieure",
  "Sural arteries": "Artères surales",
};
var ficheFrCache = {};
function loadFiches(d) {
  if (!ficheFrCache[d])
    ficheFrCache[d] = fetch(`data/fiches/${d}.json`)
      .then((t) => (t.ok ? t.json() : Promise.reject(t.status)))
      .catch(() => (delete ficheFrCache[d], {}));
  return ficheFrCache[d];
}
// Fills box with the fiche of an English name, from the first desc file of the layers that has it. factsTitle, the heading of the
// facts.json table that follows, then changes so that only one block is called « Fiche ».
function showFiche(box, lays, en, heading, factsTitle) {
  Promise.all(lays.map((l) => loadFiches(l.desc || l.key))).then((all) => {
    let f = all.map((x) => x[en] || x[en.replace(/^\((.*)\)$/, "$1")]).find(Boolean);
    if (!f) return;
    box.append(createEl(heading, "", "Fiche"));
    for (let [k, label] of FICHE_FR_FIELDS) if (f[k]) box.append(createEl("h5", "", label), createEl("p", "", f[k]));
    box.append(createEl("p", "en", lays.some((l) => l.key === "female") ? "Fiche rédigée par IA, à vérifier dans un ouvrage d'anatomie en cas de doute." : "Fiche rédigée par IA d'après Wikipédia (CC BY-SA) et le cours, à vérifier en cas de doute."));
    if (factsTitle) {
      factsTitle.textContent = "En résumé";
      factsTitle.hidden = false;
    }
  });
}
// ---- Groups of the hierarchy (atlasIndex.groups) as one selection. A group stands for every structure below it, in every layer but
// the region and reference outlines. Selecting one loads the layers it needs (as selectStructure does), highlights its shown
// structures (setHighlight with a group), frames them and opens a group sheet: names, path (clickable, like the breadcrumbs of a
// structure sheet), description, count and the list of its structures, each opening its own sheet. The sheet's buttons isolate the
// group (through hideStructures, so Annuler works), fade the rest (fadeOthers, through isSelectedPart), frame it, and « Réafficher »
// brings back what the last isolation hid (lastIsolation, one batch of undoStack; also after isolating a structure). A group with no
// structure is never offered.
var groupMembersCache = null;
var lastIsolation = null;
function groupMembers(g) {
  if (!groupMembersCache) {
    let G = atlasIndex.groups;
    groupMembersCache = G.map(() => []);
    for (let st of structures) {
      if (/^(regions|reference)$/.test(layers[st.sys].key)) continue;
      for (let k = st.grp; k >= 0; k = G[k][1]) groupMembersCache[k].push(st);
    }
  }
  return groupMembersCache[g];
}
// Breadcrumbs: the closest five levels, each a button that selects its group.
function groupCrumbs(path) {
  let p = createEl("p", "crumbs");
  path.slice(-5).forEach((k, j) => {
    if (j) p.append(" \u203A ");
    let b = createEl("button", "", displayName(atlasIndex.groups[k][0]));
    b.title = "Sélectionner tout le groupe";
    b.onclick = () => selectGroup(k, { focus: true });
    p.append(b);
  });
  return p;
}
async function selectGroup(g, opts = {}) {
  let members = groupMembers(g);
  if (!members.length) return;
  await openTogether(members, { g });
  fillGroupSheet(g);
  if (opts.focus) frameGroup(members);
}
// Several structures chosen together: their layers opened, all of them lit. what goes into selectedGroup.
async function openTogether(members, what) {
  if (members.every(isFemale)) {
    if (!brainSaved?.female && !(await toggleFemale())) return;
    members.forEach(studyAdd);
  } else if (brainKeep && !members.every((s) => brainKeep.has(s) || studyAdd(s))) leaveBrain();
  let sys = new Set(members.map((s) => s.sys)),
    need = [...sys].map((k) => layers[k]).filter((l) => !l.on || l.state !== "on");
  if (need.length) {
    toast(`Chargement : ${need.map((l) => l.fr).join(", ")}\u2026`, 6e4);
    try {
      await Promise.all(need.map((l) => setLayer(l, true)));
    } catch {
      return; // loadLayer has said it, and its message must stay
    }
    toast("");
  }
  setMarkedLandmark(null);
  landmarkMarker.visible = false;
  $("#mark").hidden = true;
  setHighlight(null, { ...what, members: new Set(members), sys });
}
// ---- Places of data/recherche.json (carpal tunnel, arteries of the leg…): a text and the structures found there, on the left side. What is
// not of the place is faded, else it would hide it; placeFaded: until the sheet is closed or something else is searched.
var placeFaded = false;
function placeUnfade() {
  if (!placeFaded) return;
  placeFaded = false;
  if (!fadeOthers) return;
  setFadeOthers(false);
  $("#aFade").setAttribute("aria-pressed", false);
  markAllChunksDirty();
  updateHiddenChip();
}
async function selectPlace(p) {
  await openTogether(p.sts, { g: null, place: p });
  toast("");
  placeFaded ||= !fadeOthers;
  setFadeOthers(true);
  markAllChunksDirty();
  requestRender();
  $("#sheet").hidden = false;
  $("#sName").textContent = p.fr;
  $("#sSub").textContent = "";
  sheetActions(true);
  let o = $("#sheetBody");
  o.textContent = "";
  o.append(createEl("span", "chip", "R\xE9gion"));
  if (p.note) o.append(createEl("p", "", p.note));
  o.append(createEl("h3", "", `${p.note ? "Structures \xE0 voir" : "Structures principales"} (${p.sts.length})`));
  memberList(o, p.sts);
  placeFrame(p);
}
function placeFrame(p) {
  let all = unionBoxes(p.sts),
    box = p.frame && unionBoxes(p.frame);
  // A region: what its structures take up inside its box (the vessels go on beyond).
  if (p.box) box = new Box3(new Vector3(p.box[0], p.box[2], p.box[4]), new Vector3(p.box[1], p.box[3], p.box[5])).intersect(all);
  if (box.isEmpty()) box = all;
  let ball = box.getBoundingSphere(new Sphere());
  if (!p.relief) return flyTo(ball.center, Math.max(ball.radius, 0.03) * 1.2, new Vector3().fromArray(p.vue).normalize());
  // A hole of a bone: the point of its relief.
  let st = p.frame[0],
    now = selectedGroup;
  rlfLoad().then((m) => {
    let o = m.get(st.id),
      f = o && rlfVol(o, p.relief[1], st, st.side === 2 ? -1 : 1, m);
    if (selectedGroup !== now) return;
    if (f) rlfShow(p.fr, f.p, true, f.n);
    else frameStructures(st);
  });
}
// The structures of these English names, left side or median, without the muscle attachments; a muscle modelled by its heads gives them.
function namedStructures(list) {
  let out = [];
  for (let en of list) {
    let some = structures.filter((s) => s.side !== 2 && names[s.n][0] === en && layers[s.sys].key !== "insertions");
    if (!some.length) {
      let g = atlasIndex.groups.findIndex(([n]) => names[n][0] === en);
      if (g >= 0) some = groupMembers(g).filter((s) => s.side !== 2 && layers[s.sys].key !== "insertions");
    }
    if (!some.length) {
      let end = " of " + en.toLowerCase().replace(/ muscle$/, "");
      some = structures.filter((s) => {
        let n = names[s.n][0].toLowerCase().replace(/ muscle$/, "");
        return s.side !== 2 && layers[s.sys].key === "muscular" && n.endsWith(end) && /^(.* )?(head|part) of /.test(n);
      });
    }
    out.push(...some);
  }
  return [...new Set(out)];
}
// Seen from the side, a left+right group spans the whole chest: frame only the side facing the camera.
function frameGroup(members) {
  let d = camera.position.clone().sub(controls.target),
    near = d.x > 0 ? 1 : 2,
    one = members.filter((s) => s.side !== 3 - near);
  frameStructures(Math.abs(d.x) > Math.abs(d.z) && one.length ? one : members);
}
// The sheet's buttons for a structure or a group: no Masquer nor Autre côté for a group, Centrer becomes Cadrer.
function sheetActions(group) {
  $("#actions").hidden = false;
  $("#aHide").hidden = group;
  if (group) $("#aOther").hidden = true;
  $("#aIsolate").title = group ? "Masquer tout ce qui n'est pas dans le groupe" : "Masquer tout le reste";
  $("#aFocus").querySelector("span").textContent = group ? "Cadrer" : "Centrer";
  $("#aFocus").title = group ? "Cadrer le groupe" : "Centrer la vue sur cette structure";
  $("#aFade").setAttribute("aria-pressed", fadeOthers);
  updateHiddenChip();
}
function fillGroupSheet(g) {
  requestRender();
  let [en, fr, la] = names[atlasIndex.groups[g][0]],
    members = groupMembers(g);
  $("#sheet").hidden = false;
  $("#sheet").scrollTop = $("#sheetBody").scrollTop = 0;
  $("#sName").textContent = fr || en;
  let sub = $("#sSub");
  sub.textContent = "";
  if (la) sub.append(createEl("i", "", la), " \xB7 ");
  sub.append(fr ? en : "Nom fran\xE7ais indisponible");
  sheetActions(true);
  let o = $("#sheetBody");
  o.textContent = "";
  o.append(createEl("span", "chip", "Groupe"));
  let path = groupPath(g);
  if (path.length > 1) o.append(groupCrumbs(path.slice(0, -1)));
  let lays = [...new Set(members.map((s) => layers[s.sys]))];
  o.append(createEl("p", "gcount", `${members.length} structure${members.length > 1 ? "s" : ""} \xB7 ${lays.map((l) => l.fr).join(", ")}`));
  let box = createEl("div", "fiche"),
    desc = createEl("div");
  o.append(box, desc);
  showFiche(box, lays, en, "h3");
  Promise.all(lays.map((l) => loadDescriptions(l.desc || l.key))).then((all) => {
    let d = all.map((x) => x[en]).find(Boolean);
    if (d && selectedGroup && selectedGroup.g === g) appendDescription(desc, d);
  });
  o.append(createEl("h3", "", `Structures incluses (${members.length})`));
  memberList(o, members);
}
function memberList(o, members) {
  let list = createEl("div", "glist"),
    rows = members
      .map((st) => {
        let b = createEl("button", "gitem", structureLabel(st));
        b.append(createEl("small", "", layers[st.sys].fr));
        b.dataset.k = fold(structureLabel(st) + " " + names[st.n].join(" "));
        b.onclick = () => selectStructure(st, { focus: true });
        return b;
      })
      .sort((a, b) => a.textContent.localeCompare(b.textContent, "fr"));
  if (rows.length > 12) {
    let q = createEl("input", "gfilter");
    q.type = "search";
    q.placeholder = "Filtrer la liste\u2026";
    q.setAttribute("aria-label", "Filtrer les structures du groupe");
    q.oninput = () => {
      let w = fold(q.value.trim()).split(/\s+/).filter(Boolean);
      for (let b of rows) b.hidden = !w.every((x) => b.dataset.k.includes(x));
    };
    o.append(q);
  }
  list.append(...rows);
  o.append(list);
}

// ---- Picking: zoom focus, raycast, tap on the 3D view.
var raycaster = new Raycaster(),
  pointerNdc = new Vector2(),
  zfT = 0;
function zFocus(x, y, f) {
  let n = performance.now(),
    o = f || n - zfT > 350;
  if (((zfT = n), !o)) return;
  let ms = [];
  for (let a of layers)
    if (a.on && a.state === "on" && a.group.visible)
      for (let c of a.meshes) {
        if (isPickable(c.userData.st) && !isGhosted(c.userData.st)) ms.push(c);
      }
  if (!ms.length) return;
  camera.updateMatrixWorld();
  let r = canvas.getBoundingClientRect();
  pointerNdc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(pointerNdc, camera);
  let point = FX.pince ? focusPoint(ms) : firstHit(ms)?.point;
  if (!point) return;
  let w = camera.getWorldDirection(new Vector3()),
    d = point.clone().sub(camera.position).dot(w);
  if (d > controls.minDistance * 1.5) controls.target.copy(camera.position).addScaledVector(w, d);
}
// The first point of the meshes along the ray of raycaster, on the kept side of the clipping planes.
function firstHit(meshes) {
  let cp = renderer.clippingPlanes;
  raycaster.firstHitOnly = !cp.length;
  let h = raycaster.intersectObjects(meshes, false).find((q) => cp.every((p) => p.distanceToPoint(q.point) >= 0));
  raycaster.firstHitOnly = false;
  return h;
}
// ---- Zoom focus without trees (FX.pince). firstHit builds the raycast tree of every mesh whose box the ray enters that has none yet: half a
// second of frozen page under the second finger of a pinch, just after layers were opened. Here the meshes are taken in the order the ray
// enters their box and the search stops at the first box that begins behind the nearest hit; without a tree, their triangles are tested one by
// one (a few structures, not the whole body). The same point as firstHit, and no tree is made.
function focusPoint(meshes) {
  let ray = raycaster.ray,
    cp = renderer.clippingPlanes,
    p = new Vector3(),
    list = [];
  for (let m of meshes) {
    let box = m.geometry.boundingBox;
    if (box.containsPoint(ray.origin)) list.push([0, m]);
    else if (ray.intersectBox(box, p)) list.push([ray.origin.distanceTo(p), m]);
  }
  list.sort((a, b) => a[0] - b[0]);
  let { x: ox, y: oy, z: oz } = ray.origin,
    { x: dx, y: dy, z: dz } = ray.direction,
    best = Infinity;
  for (let [near, m] of list) {
    if (near >= best) break;
    let g = m.geometry;
    if (g.boundsTree) {
      let h = firstHit([m]);
      if (h && h.distance < best) best = h.distance;
      continue;
    }
    // Möller–Trumbore.
    let v = g.attributes.position.array,
      I = g.index.array,
      one = m.material.side === FrontSide;
    for (let k = 0; k < I.length; k += 3) {
      let a = I[k] * 3,
        b = I[k + 1] * 3,
        c = I[k + 2] * 3,
        ux = v[b] - v[a],
        uy = v[b + 1] - v[a + 1],
        uz = v[b + 2] - v[a + 2],
        wx = v[c] - v[a],
        wy = v[c + 1] - v[a + 1],
        wz = v[c + 2] - v[a + 2],
        px = dy * wz - dz * wy,
        py = dz * wx - dx * wz,
        pz = dx * wy - dy * wx,
        det = ux * px + uy * py + uz * pz;
      if (one ? det <= 0 : det === 0) continue;
      let sx = ox - v[a],
        sy = oy - v[a + 1],
        sz = oz - v[a + 2],
        s = (sx * px + sy * py + sz * pz) / det;
      if (s < 0 || s > 1) continue;
      let qx = sy * uz - sz * uy,
        qy = sz * ux - sx * uz,
        qz = sx * uy - sy * ux,
        t = (dx * qx + dy * qy + dz * qz) / det;
      if (t < 0 || s + t > 1) continue;
      let far = (wx * qx + wy * qy + wz * qz) / det;
      if (far < 0 || far >= best) continue;
      if (cp.length) {
        ray.at(far, p);
        if (!cp.every((plane) => plane.distanceToPoint(p) >= 0)) continue;
      }
      best = far;
    }
  }
  return best < Infinity ? ray.at(best, p) : null;
}
var zPtr = new Map();
canvas.addEventListener("pointerdown", (e) => {
  if (e.pointerType !== "mouse" && (zPtr.set(e.pointerId, [e.clientX, e.clientY]), zPtr.size === 2)) {
    let [a, b] = [...zPtr.values()],
      x = (a[0] + b[0]) / 2, // the fingers as they were put down
      y = (a[1] + b[1]) / 2;
    // With FX.pince, after the frame that follows, not under the finger.
    if (FX.pince) requestAnimationFrame(() => setTimeout(() => zFocus(x, y, true)));
    else zFocus(x, y, true);
  }
});
canvas.addEventListener("pointermove", (e) => {
  if (zPtr.has(e.pointerId)) zPtr.set(e.pointerId, [e.clientX, e.clientY]);
});
for (let k of ["pointerup", "pointercancel"]) canvas.addEventListener(k, (e) => zPtr.delete(e.pointerId));
function raycastAt(i, t, e) {
  let n = canvas.getBoundingClientRect();
  pointerNdc.set(((i - n.left) / n.width) * 2 - 1, -((t - n.top) / n.height) * 2 + 1);
  raycaster.setFromCamera(pointerNdc, camera);
  let s = motion.on ? motionIntersect(e) : raycaster.intersectObjects(e, false);
  if (cut) s = s.filter((q) => renderer.clippingPlanes[0].distanceToPoint(q.point) >= 0);
  return s.length
    ? s.find((r) => !isGhosted(r.object.userData.st) && !p2Thru(r.object.userData.st)) ||
        s.find((r) => !isGhosted(r.object.userData.st)) ||
        s[0]
    : null;
}
var xm = (i) => THIN_LAYERS.has(layers[i.object.userData.st.sys].key);
function pickStructure(i, t, e) {
  let c = cut && cutPick(i, t);
  if (c) return ((pickStructure.hit = c.p), (pickStructure.nrm = null), c.st);
  let n = [];
  for (let a of layers)
    if (!(!a.on || a.state !== "on"))
      for (let c of a.meshes) {
        if (isPickable(c.userData.st)) n.push(c);
      }
  let s = raycastAt(i, t, n);
  if (s && xm(s)) return ((pickStructure.hit = s.point.clone()), (pickStructure.nrm = umN(s)), s.object.userData.st);
  let r = null;
  (e ? [9, 18] : [5, 10]).forEach((a, c) => {
    for (let l = 0; l < 8; l++) {
      let u = (l / 8) * Math.PI * 2 + c * 0.39,
        h = raycastAt(i + Math.cos(u) * a, t + Math.sin(u) * a, n);
      if (!h) continue;
      let f = xm(h);
      if (s && (!f || h.distance > s.distance + 0.004)) continue;
      let d = (f ? 0 : 10) + c;
      if (!r || d < r.score)
        r = {
          score: d,
          h,
        };
    }
  });
  let o = r ? r.h : s;
  pickStructure.hit = o ? o.point.clone() : null;
  pickStructure.nrm = o ? umN(o) : null;
  return o ? o.object.userData.st : null;
}
// normale monde de la face touchée (test de face des reliefs)
var umN = (h) => (h.face ? h.face.normal.clone().transformDirection(h.object.matrixWorld) : null);
function qThru(x, y) {
  if (quizState.lock || !quizState.cur) return null;
  let n = canvas.getBoundingClientRect();
  pointerNdc.set(((x - n.left) / n.width) * 2 - 1, -((y - n.top) / n.height) * 2 + 1);
  raycaster.setFromCamera(pointerNdc, camera);
  let h = raycaster.intersectObjects(
    quizState.cur.flatMap((s) => s.meshes),
    false,
  )[0];
  return h ? h.object.userData.st : null;
}
var tapStart = null;
// A finger whose end was never announced (page left during a gesture) must not count for ever: it would hold the still image and undo the taps.
document.addEventListener("visibilitychange", () => (setPointersDown(0)));
canvas.addEventListener("pointerdown", (i) => {
  if (i.isPrimary && i.pointerType === "touch") setPointersDown(0); // the first finger of a gesture
  setPointersDown(pointersDown + 1);
  tapStart =
    pointersDown === 1
      ? {
          x: i.clientX,
          y: i.clientY,
          t: performance.now(),
        }
      : null;
  closeOverlays();
});
var onTapEnd = (i) => {
  if (((setPointersDown(Math.max(0, pointersDown - 1))), !tapStart || i.type !== "pointerup")) {
    tapStart = null;
    return;
  }
  let t = Math.hypot(i.clientX - tapStart.x, i.clientY - tapStart.y),
    e = performance.now() - tapStart.t < 500;
  if (((tapStart = null), t > 6 || !e || examState.on)) return;
  if (exploded) {
    toast("Remettez « Écarter » à 0 pour sélectionner.", 2500);
    return;
  }
  let n = pickStructure(i.clientX, i.clientY, i.pointerType !== "mouse");
  if (motion.on) {
    motionTap(n);
    return;
  }
  if (masteryKeep) {
    masteryTap(n);
    return;
  }
  if (cases.on) {
    caseTap(n, i);
    return;
  }
  if (topo.saved) {
    topo.module.touched(n && names[n.n][0]);
    return;
  }
  if (quizState.on) {
    if (quizState.mode === "find") answerFind(qThru(i.clientX, i.clientY) || n);
    return;
  }
  if (dissecting) {
    if (n) hideStructures([n]);
    return;
  }
  if (n)
    selectStructure(n, {
      focus: true,
      hit: pickStructure.hit,
      tch: i.pointerType !== "mouse",
    });
  else deselect();
};
canvas.addEventListener("pointerup", onTapEnd);
canvas.addEventListener("pointercancel", onTapEnd);

// ---- Toast, overlays and the layer list.
function closeOverlays(i) {
  for (let [t, e] of [
    ["#layers", "#btnLayers"],
    ["#quizMenu", "#btnQuiz"],
    ["#results", null],
  ]) {
    if (t !== i) {
      $(t).hidden = true;
      if (e) $(e).setAttribute("aria-expanded", "false");
    }
  }
}
function toggleOverlay(i, t) {
  let e = $(i).hidden;
  closeOverlays();
  $(i).hidden = !e;
  $(t).setAttribute("aria-expanded", e);
}
// Names short enough for a tile; the full name, the count and the size are in its title.
const LAYER_SHORT = {
  joints: "Articulations",
  insertions: "Insertions",
  fascia: "Fascias",
  lymphoid: "Lymphatique",
  nervous: "Nerfs et cerveau",
  regions: "Régions",
  reference: "Plans et axes",
};
// ---- Change of quality: the page is loaded again, and what was open comes back (layers, transparency, hidden structures, camera).
// Kept in this tab only, read once: a page that is reopened, or that a phone has stopped, starts from the skeleton as usual.
const RESUME_KEY = "atlas-reprise";
function resumeKeep() {
  studyEnter(); // a mode gives back the layers and the view it had borrowed
  let keys = (f) => layers.filter(f).map((l) => l.key);
  try {
    sessionStorage.setItem(
      RESUME_KEY,
      JSON.stringify({
        on: keys((l) => l.on),
        xray: keys((l) => l.xray),
        fascia: $("#layerList .op")?.value,
        hidden: structures.filter((s) => s.hidden).map((s) => s.id),
        target: (cameraTween ? cameraTween.toT : controls.target).toArray(),
        eye: (cameraTween ? cameraTween.toP : camera.position).toArray(),
      }),
    );
  } catch {}
}
function resumeRead() {
  try {
    let r = JSON.parse(sessionStorage.getItem(RESUME_KEY));
    sessionStorage.removeItem(RESUME_KEY);
    return r;
  } catch {
    return null;
  }
}
// Before the skeleton: what the first image must already show.
function resumeView(r) {
  for (let id of r.hidden) if (structById.has(id)) structById.get(id).hidden = true;
  for (let l of layers) if (r.xray.includes(l.key)) l.input.parentNode.querySelector(".xr").click();
  let op = $("#layerList .op");
  if (op && r.fascia) {
    op.value = r.fascia;
    op.oninput();
  }
  camGo(new Vector3().fromArray(r.target), new Vector3().fromArray(r.eye), true);
}
// After it: the other layers, together, as if they had been tapped.
async function resumeLayers(r) {
  updateHiddenChip();
  let more = layers.filter((l) => l !== layers[0] && r.on.includes(l.key));
  if (more.length) toast("Chargement de vos couches\u2026", 6e4);
  let done = await Promise.allSettled(more.map((l) => setLayer(l, true, true)));
  if (!r.on.includes(layers[0].key)) setLayer(layers[0], false);
  toast(done.some((d) => d.status === "rejected") ? "Une couche n'a pas pu \xEAtre recharg\xE9e. Touchez-la pour r\xE9essayer." : "", 4e3);
}

function buildLayerList() {
  let i = $("#layerList");
  for (let t of layers) {
    let e = createEl("div", "layer"),
      n = createEl("span", "dot");
    e.style.setProperty("--c", LAYER_COLORS[t.key]);
    let s = createEl("label", "lname", LAYER_SHORT[t.key] || t.fr),
      r = (t.bytes.reduce((c, l) => c + l, 0) / 1e6).toFixed(1).replace(".", ",");
    let o = createEl("button", "xr");
    o.innerHTML = '<svg class="ic"><use href="#i-fade"/></svg>';
    o.title = "Rendre transparent";
    o.setAttribute("aria-label", `${t.fr} : rendre transparent`);
    o.setAttribute("aria-pressed", "false");
    o.onclick = () => {
      t.xray = !t.xray;
      o.setAttribute("aria-pressed", t.xray);
      markAllChunksDirty();
    };
    let a = createEl("input");
    a.type = "checkbox";
    a.id = "layer-" + t.key;
    a.title = `${t.fr} \xB7 ${t.n} structures \xB7 ${r} Mo${t.shared ? " partag\xE9s entre art\xE8res, veines et c\u0153ur" : ""}`;
    s.htmlFor = a.id;
    a.onchange = () => {
      let v = a.checked;
      if (v) leaveBrain();
      setLayer(t, v, true).catch(() => {});
    };
    t.input = a;
    t.bar = createEl("span", "bar");
    e.append(n, s, o, a, t.bar);
    if (t.key === "fascia") p2Slider(e);
    if (t.key !== "female") i.append(e); // opened by its mode only
  }
}

// ---- Search (renderSearch).
var searchSystem = -1;
// Last results opened, on this device: "kind|English name" (indices move from one version of the data to the next).
const RECENT_KEY = "atlas-recherches",
  recentId = (a) => (a.place ? "p|" + a.place.fr : recentName(a)),
  recentName = (a) => (a.g != null ? "g" : a.lm ? "l" : layers[a.sys].key) + "|" + names[a.n][0];
function recentList() {
  try {
    let r = JSON.parse(localStorage.getItem(RECENT_KEY));
    return Array.isArray(r) ? r : [];
  } catch {
    return [];
  }
}
function recentAdd(a) {
  let id = recentId(a);
  try {
    localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...recentList().filter((x) => x !== id)].slice(0, 5)));
  } catch {}
}
// What finds the results (recherche.js) and its words (data/recherche.json), read when the search field is first used.
var searchFind = null,
  searchAsked = null;
function searchLoad() {
  let words = () => fetch("data/recherche.json").then((r) => (r.ok ? r.json() : Promise.reject()));
  return (searchAsked ||= Promise.all([import("./recherche.js"), words()])
    .then(([{ searchTool, regionPlaces }, data]) => {
      let places = data.lieux.map((l) => {
        let frame = namedStructures(l.relief ? [l.relief[0]] : l.cadre || []);
        return { ...l, frame, sts: [...new Set([...namedStructures(l.n), ...frame])] };
      });
      if (course) places.push(...regionPlaces(data, course.exam, namedStructures, (s) => layers[s.sys].key));
      for (let place of places) {
        let { fr, sts } = place;
        searchEntries.push({ place, sts, count: sts.length, sysSet: new Set(sts.map((s) => s.sys)), f: fold(fr), k: fold(fr) });
      }
      searchFind = searchTool(
        searchEntries.map((a) => {
          let p = a.place,
            kind = p ? "place" : a.g != null ? "group" : a.lm ? "landmark" : layers[a.sys].key === "insertions" ? "insertion" : "part";
          // « Canal ulnaire (loge de Guyon) » answers to both its names.
          let all = p ? [p.fr, ...p.fr.split(/ \(|\)/), ...(p.aussi || [])] : names[a.n];
          return { a, kind, names: all, fr: p ? p.fr : displayName(a.n), more: a.pk, count: a.count };
        }),
        data,
      );
    })
    .catch(() => {
      searchAsked = null;
    }));
}
// One result: a place, a group, a landmark or a structure.
function searchRow(a) {
  let [c, l, u] = a.place ? ["", a.place.fr, a.place.note ? "" : "structures principales"] : names[a.n],
    h = createEl("button", "res"),
    f = createEl("span", "", l || c),
    grp = a.g != null,
    kind = a.place
      ? "r\xE9gion"
      : grp
        ? `groupe \xB7 ${a.count} structure${a.count > 1 ? "s" : ""}`
        : (a.lm ? "rep\xE8re \xB7 " : "") + layers[a.sys].fr;
  f.append(createEl("small", "", u || (l ? c : "")));
  h.append(f, createEl("span", "tag", kind));
  h.onclick = async () => {
    recentAdd(a);
    closeOverlays();
    placeUnfade();
    searchSystem = -1;
    $("#q").blur();
    $("#q").value = "";
    if (a.place) selectPlace(a.place);
    else if (grp) selectGroup(a.g, { focus: true });
    else if (a.lm) {
      await selectStructure(structures[a.lm.t]);
      showLandmark(a.lm);
    } else await selectStructure(a.sts[0], { focus: true });
  };
  return h;
}
function renderSearch() {
  let i = $("#results"),
    t = fold($("#q").value.trim());
  i.textContent = "";
  let e = createEl("div");
  e.id = "sysFilter";
  let n = (a, c, l) => {
    let u = createEl("button", "chip");
    if (l) {
      let h = createEl("span", "dot");
      h.style.setProperty("--c", l);
      u.append(h);
    }
    u.append(a);
    u.setAttribute("aria-pressed", searchSystem === c);
    u.onclick = () => {
      searchSystem = c;
      renderSearch();
    };
    e.append(u);
  };
  let start = !t && searchSystem < 0;
  if (!start) n("Tout", -1);
  for (let a of layers) n(a.fr, a.i, LAYER_COLORS[a.key]);
  // Nothing typed yet: what was opened last, then the systems to browse.
  e.classList.toggle("browse", start);
  if (start) {
    let ids = recentList(),
      last = ids.length ? ids.map((id) => searchEntries.find((a) => recentId(a) === id)).filter(Boolean) : [];
    if (last.length) i.append(createEl("h3", "", "R\xE9cents"), ...last.map(searchRow));
    i.append(createEl("h3", "", "Parcourir par syst\xE8me"), e);
    return;
  }
  i.append(e);
  let inSystem = (a) => searchSystem < 0 || (a.sysSet ? a.sysSet.has(searchSystem) : a.sys === searchSystem),
    // Without recherche.js (first letters typed, or no network): the names that contain every word.
    res = t && searchFind ? searchFind($("#q").value) : null,
    words = t.split(/\s+/).filter(Boolean),
    first = (a) => (names[a.n] || []).some((x) => x && fold(x).startsWith(t)), // then the names that begin with the text come first
    plainFind = () => {
      let all = searchEntries.filter((a) => (t || (a.g == null && !a.place)) && words.every((w) => a.k.includes(w)));
      return t ? [...all.filter(first), ...all.filter((a) => !first(a))] : all;
    },
    found = (res ? res.found.map((x) => x.a) : plainFind()).filter(inSystem);
  if (res?.note) i.append(createEl("p", "hint", res.note));
  if (res?.instead) i.append(createEl("p", "hint", `R\xE9sultats pour \xAB\xA0${res.instead}\xA0\xBB :`));
  // The muscle attachments repeat the names of the muscles: folded under them.
  let attached = (a) => a.sts && !a.place && layers[a.sys].key === "insertions",
    under = t && searchSystem < 0 ? found.filter(attached) : [];
  if (under.length === found.length) under = [];
  let groups = 0,
    list = found.filter((a) => (!under.length || !attached(a)) && (!t || (a.g == null && !a.place) || ++groups <= 10)),
    o = t ? 80 : 1e3;
  if (!found.length && !res?.note) i.append(createEl("p", "hint", "Aucune structure ne correspond. Essayez le nom latin ou anglais."));
  i.append(...list.slice(0, o).map(searchRow));
  if (list.length > o) i.append(createEl("p", "hint", `${list.length - o} autres r\xE9sultats, pr\xE9cisez la recherche.`));
  if (under.length) {
    let d = createEl("details");
    d.append(createEl("summary", "", `Insertions musculaires (${under.length})`), ...under.slice(0, o).map(searchRow));
    i.append(d);
  }
}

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
    if (!i.value) searchSystem = -1;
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
    lastIsolation = hideStructures(structures.filter((n) => !keep.has(n) && n.meshes.length && layers[n.sys].on)) || lastIsolation;
    updateHiddenChip();
    frameStructures([...keep]);
  };
  // Out of the last isolation only: what it hid comes back, other hidden structures stay hidden.
  $("#aShowAround").onclick = () => {
    let k = undoStack.indexOf(lastIsolation);
    if (k < 0) return;
    undoStack.splice(k, 1);
    showStructures(lastIsolation.filter((s) => s.hidden));
    lastIsolation = null;
    updateHiddenChip();
  };
  $("#aFade").onclick = () => {
    placeFaded = false;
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

// ---- Cerveau (#tBrain) : seul l'encéphale reste (groupe Brain du système nerveux, sans méninges, nerfs, moelle ni organes des sens)
// et les autres couches s'éteignent. Le filtre passe par tf (brK), pas par hidden : dissection, Annuler et « tout réafficher » ne portent
// que sur ce que l'on fait dans le mode. Un second appui, un quiz ou un examen rendent l'état d'avant : couches, masquées, annulation,
// Estomper, caméra. Recentrer y recadre l'encéphale (brFr).
function frameBrain(dir) {
  let b = unionBoxes([...(brainKeep || groupMembers(atlasIndex.groups.findIndex((g) => names[g[0]][0] === "Brain")).filter((s) => s.chunk))]);
  if (b.isEmpty()) return;
  let s = b.getBoundingSphere(new Sphere());
  flyTo(s.center, s.radius * 0.9, (dir || (brainSaved?.female ? new Vector3(0.45, 0.5, 1) : new Vector3(1, 0.2, 0.5))).normalize());
}
// What « Cerveau » and « Bassin féminin » put away, and leaveBrain gives back.
function soloState() {
  return {
    lay: layers.map((r) => r.on),
    hid: new Set(structures.filter((s) => s.hidden)),
    nc: undoStack.slice(),
    ti: fadeOthers,
    t: (cameraTween ? cameraTween.toT : controls.target).clone(),
    p: (cameraTween ? cameraTween.toP : camera.position).clone(),
  };
}
async function toggleBrain() {
  if (brainSaved) {
    let other = brainSaved.female;
    leaveBrain();
    if (!other) return;
  }
  let nv = layers.find((r) => r.key === "nervous");
  if (!nv) return;
  let G = atlasIndex.groups,
    b = G.findIndex((g) => names[g[0]][0] === "Brain"),
    st = (setBrainSaved(soloState()));
  brainFull = groupMembers(b).filter((s) => s.sys === nv.i);
  setBrainKeep(new Set(brainFull));
  brainAll = new Set([...brainFull, ...groupMembers(G.findIndex((g) => names[g[0]][0] === "Meninges")).filter((s) => s.sys === nv.i)]);
  loadNeuro()
    .then((d) => d.near.n.forEach((id) => [id, otherSide(id)].forEach((k) => structById.has(k) && brainAll && brainAll.add(structById.get(k)))))
    .catch(() => {});
  $("#tBrain").setAttribute("aria-pressed", true);
  if (selected && !brainKeep.has(selected)) deselect();
  if (!(await soloShow(nv))) return;
  if (brainSaved === st) {
    toast("Encéphale seul. Touchez de nouveau « Cerveau » pour revenir.", 3500);
    frameBrain();
  }
}
// Leaves one layer on. False when it could not load, or when the mode was left meanwhile.
async function soloShow(layer) {
  let st = brainSaved;
  for (let r of layers) {
    if (r !== layer && r.on) setLayer(r, false);
  }
  undoStack.length = 0;
  markAllChunksDirty();
  updateHiddenChip();
  if (layer.state !== "on") toast(`Chargement : ${layer.fr}\u2026`, 6e4);
  let face = new Texture();
  face.colorSpace = "srgb";
  shaderWarm("cut", [materials.plain, highlightMaterial, cutMaterial(face)], { planes: [new Plane(new Vector3(0, 0, -1), 0)] });
  try {
    await setLayer(layer, true);
  } catch {
    if (brainSaved === st) leaveBrain();
    return false;
  }
  return brainSaved === st;
}
// ---- Lobes (#tLobes, in brain mode, or whenever the nervous layer is shown among the others; there, « Ouvrir le crâne » takes away what
// covers the brain: the bones of the vault with their muscles, insertions and regions, the base stays): takes away or puts back at once a whole hemisphere, or one lobe of one side, never gyrus by
// gyrus. LOBES: [key, French name, group in the index]. A sulcus between two lobes goes with either; the telencephalic white matter (a
// hemisphere-shaped shell that hides everything deep) goes with the first lobe of its side. The hippocampus, in the limbic lobe of the
// model, is deep and stays. Undoable like any hiding; the buttons read what is hidden, so dissection and « tout réafficher » keep them right.
var LOBES = [
    ["F", "Frontal", "Frontal lobe"],
    ["P", "Pariétal", "Parietal lobe"],
    ["T", "Temporal", "Temporal lobe"],
    ["O", "Occipital", "Occipital lobe"],
    ["L", "Limbique", "Limbic lobe"],
    ["I", "Insula", "Insula"],
  ],
  LOBE_ALL = LOBES.map((l) => l[0]).join(""),
  LOBE_OF = {
    Hippocampus: "",
    "Dentate gyrus": "",
    "Longitudinal striae": "",
    "White matter of telencephalon": LOBE_ALL,
    "Medial occipitotemporal gyrus (Parahippocampal*)": "L",
    "Insula (Subcentral gyrus and ant. and post. sulci*)": "P",
    "Anterior occipital sulcus*": "TO",
    "Central sulcus": "FP",
    "Circular sulcus of insula": "I",
    "Collateral sulcus": "TL",
    "Lat_Fis-post": "PT",
    "Posterior transverse collateral sulcus": "TO",
    "Parieto-occipital sulcus": "PO",
    "Subparietal sulcus": "PL",
    "Sulcus interm_prim-Jensen": "P",
  },
  lobeParts = null;
function lobeList() {
  if (lobeParts) return lobeParts;
  let group = (en) => atlasIndex.groups.findIndex((e) => names[e[0]][0] === en),
    m = new Map();
  for (let [k, , en] of [...LOBES, ["", "", "Interlobar sulci"], [LOBE_ALL, "", "Cerebral tracts"], ["", "", "Telencephalon"]])
    for (let s of groupMembers(group(en))) {
      let l = LOBE_OF[names[s.n][0]] ?? k;
      if (l && !m.has(s)) m.set(s, l);
    }
  return (lobeParts = [...m].map(([s, l]) => ({ s, l })));
}
function lobeIn(k, side) {
  return lobeList().some((p) => p.l === k && p.s.side === side && !p.s.hidden);
}
// Puts the lobes ks ("FP"…) of the given sides (1 left, 2 right) in place (on) or away.
function lobeSet(ks, sides, on) {
  let out = [];
  for (let side of sides) {
    let away = LOBES.map((l) => l[0]).filter((k) => (ks.includes(k) ? !on : !lobeIn(k, side)));
    for (let { s, l } of lobeList())
      if (s.side === side && [...l].some((k) => ks.includes(k)) && s.hidden === on && (on ? ![...l].some((k) => away.includes(k)) : true)) out.push(s);
  }
  if (on) showStructures(out);
  else hideStructures(out);
}
function lobeReady() {
  let nv = layers.find((r) => r.key === "nervous");
  return brainSaved ? !brainSaved.female : (!!nv && nv.on && nv.state === "on" && !quizState.on && !examState.on && !motion.on && !masteryKeep);
}
var skullParts = null;
function skullList() {
  if (skullParts) return skullParts;
  let group = (en) => groupMembers(atlasIndex.groups.findIndex((e) => names[e[0]][0] === en));
  return (skullParts = [
    ...structures.filter((s) => /^(Frontal|Parietal|Occipital|Temporal) bone(\.[lr])?$/.test(s.id) || /^(Temporalis muscle|Superficial layer of temporal fascia)\b/.test(names[s.n][0])),
    ...group("Bones of cranium").filter((s) => layers[s.sys].key === "insertions"),
    ...group("Epicranius muscle"),
    // groupMembers leaves the regions out: read from the structures themselves.
    ...structures.filter((s) => layers[s.sys].key === "regions" && (names[atlasIndex.groups[s.grp]?.[0]]?.[0] === "Regions of epicranium" || /^Hairs of (head|eyebrow)/.test(s.id))),
  ]);
}
function lobeSync() {
  let ready = lobeReady();
  $("#tLobes").hidden = !ready;
  let pelvis = !!brainSaved?.female;
  $("#tStudy").hidden = !brainKeep || pelvis;
  if ($("#tStudy").hidden) $("#studyMenu").hidden = true;
  $("#tPelvis").hidden = !pelvis;
  if (!pelvis) $("#pelvisMenu").hidden = true;
  $("#tBrain").hidden = pelvis; // one mode at a time in the toolbar: four buttons at most on a phone
  $("#tFemale").hidden = !!brainSaved && !pelvis;
  if (!ready) return void ($("#lobeMenu").hidden = true);
  let bones = layers.find((r) => r.key === "skeletal");
  $("#lobeSkull").hidden = !!brainKeep || !bones.on;
  $("#lobeSkull").setAttribute("aria-pressed", skullList().every((s) => s.hidden || layers[s.sys] !== bones));
  let any = false;
  for (let b of document.querySelectorAll("#lobeGrid button")) {
    let on = [...b.dataset.l].some((k) => lobeIn(k, +b.dataset.side));
    any ||= on;
    b.setAttribute("aria-pressed", on);
  }
  $("#lobeDeep").setAttribute("aria-pressed", !any);
}
function lobeMenuBuild() {
  for (let [k, fr] of [[LOBE_ALL, "Entier"], ...LOBES]) {
    $("#lobeGrid").append(createEl("span", "", fr));
    for (let [side, t, long] of [
      [1, "G", "gauche"],
      [2, "D", "droit"],
    ]) {
      let b = createEl("button", "", t);
      b.dataset.l = k;
      b.dataset.side = side;
      b.setAttribute("aria-label", k === LOBE_ALL ? `Hémisphère ${long} entier` : `${fr} ${long}`);
      b.onclick = () => lobeSet(k, [side], b.getAttribute("aria-pressed") !== "true");
      $("#lobeGrid").append(b);
    }
  }
  $("#lobeSkull").onclick = () => {
    if ($("#lobeSkull").getAttribute("aria-pressed") === "true") return showStructures(skullList());
    hideStructures(skullList());
    frameBrain();
  };
  $("#lobeDeep").onclick = () => {
    let on = $("#lobeDeep").getAttribute("aria-pressed") === "true";
    lobeSet(LOBE_ALL, [1, 2], on);
    if (on) frameBrain();
    else flyTo(new Vector3(0, 1.622, 0), 0.052, new Vector3(1, 0.35, 0.6).normalize());
  };
}
function leaveBrain() {
  // Every other mode calls this on entering: « Ma maîtrise » gives way at the same time.
  leaveMastery();
  let b = brainSaved;
  if (!b) return;
  if (!selected && !selectedGroup) deselect(); // closes the sheet of a theme or a section
  cutClose();
  setBrainSaved(setBrainKeep(brainAll = studyTheme = null));
  toast("");
  for (let id of ["#tBrain", "#tFemale"]) $(id).setAttribute("aria-pressed", false);
  for (let s of structures) {
    if (s.hidden !== b.hid.has(s)) s.hidden = !s.hidden;
  }
  undoStack.length = 0;
  undoStack.push(...b.nc);
  setFadeOthers(b.ti);
  $("#aFade").setAttribute("aria-pressed", fadeOthers);
  layers.forEach((r, j) => r.on !== b.lay[j] && setLayer(r, b.lay[j]).catch(() => {}));
  if (selected && selected.hidden) deselect();
  markAllChunksDirty();
  updateHiddenChip();
  camGo(b.t, b.p);
}

// ---- Study of the central nervous system (#tStudy, brain mode only). A theme of the course (data/neuro.json) shows its structures
// alone (brainKeep) and opens a sheet: text with clickable structures, list, quiz on the theme. The sheet of every brain structure gains
// its relations (neuroSheet): those of the course, by face, then what touches it in the atlas, by face (data/neuro-voisins.json, written
// by outils/snc/voisins.py for the left side; .l and .r are swapped for the right). « Montrer les rapports » keeps that structure and
// its neighbours only. brainAll: all that brain mode can show, deep vessels and pineal gland included, so a link to one of them adds it
// to the view (studyAdd) instead of leaving the mode.
var neuro = null,
  neuroP = null,
  brainAll = null,
  brainFull = null,
  studyTheme = null,
  studyN = 0; // the last view asked for: an earlier one still loading its layers gives up
var NEAR_FACES = { S: "En haut", I: "En bas", A: "En avant", P: "En arrière", M: "En dedans", L: "En dehors", T: "Se croise avec", D: "Située dans", C: "Contient" };
function loadNeuro() {
  let get = (f) => fetch(`data/${f}.json`).then((r) => (r.ok ? r.json() : Promise.reject(new Error(f))));
  return (neuroP ||= Promise.all([get("neuro"), get("neuro-voisins")]).then(
    ([a, near]) => {
      neuro = { ...a, near };
      studyMenuBuild();
      return neuro;
    },
    (e) => {
      neuroP = null;
      throw e;
    },
  ));
}
var otherSide = (id) => id.replace(/\.([lr])$/, (m, s) => (s === "l" ? ".r" : ".l"));
// Neighbours of a structure: [[face, [structures]]…], or null.
function neighbours(st) {
  let f = neuro.near.v[st.side === 2 ? otherSide(st.id) : st.id];
  if (!f) return null;
  return Object.keys(NEAR_FACES)
    .filter((k) => f[k])
    .map((k) => [
      k,
      f[k]
        .map((q) => {
          let id = neuro.near.n[q < 0 ? -q - 1 : q];
          return structById.get(q < 0 !== (st.side === 2) ? otherSide(id) : id);
        })
        .filter(Boolean),
    ]);
}
// Text of the course: [English name|text] becomes a link to that structure, on the given side.
function studyText(o, txt, side) {
  txt.split(/\[([^[\]|]+)\|([^\]]+)\]/).forEach((x, k, a) => {
    if (k % 3 === 0) o.append(x);
    else if (k % 3 === 1) {
      let b = structureLink(x, side);
      b.className = "inl";
      b.textContent = a[k + 1];
      o.append(b);
    }
  });
  return o;
}
function studyMembers(t) {
  return t.s.flatMap((x) =>
    x[0] === "@" ? groupMembers(atlasIndex.groups.findIndex((g) => names[g[0]][0] === x.slice(1))) : structsByEnglishName.get(x) || [],
  );
}
function studyAdd(i) {
  if (!brainAll || !brainAll.has(i)) return false;
  brainKeep.add(i);
  markAllChunksDirty();
  return true;
}
// Shows the structures of the set alone, whatever was put away before; loads the layers they need.
async function studyShow(set) {
  let n = ++studyN;
  let need = [...new Set([...set].map((s) => s.sys))].map((k) => layers[k]).filter((l) => !l.on || l.state !== "on"),
    mode = brainSaved;
  if (need.length) toast(`Chargement : ${need.map((l) => l.fr).join(", ")}…`, 6e4);
  try {
    await Promise.all(need.map((l) => setLayer(l, true)));
  } finally {
    if (need.length) toast("");
  }
  if (!mode || brainSaved !== mode || n !== studyN) return false;
  setBrainKeep(set);
  for (let s of set) s.hidden = false;
  undoStack.length = 0;
  setFadeOthers(false);
  markAllChunksDirty();
  updateHiddenChip();
  return true;
}
// t: a theme, or null for the whole brain.
async function studyOpen(t) {
  studyTheme = t;
  deselect();
  if (!(await studyShow(new Set(t ? studyMembers(t) : brainFull))) || studyTheme !== t) return;
  for (let b of document.querySelectorAll("#studyThemes button, #pelvisThemes button")) b.setAttribute("aria-pressed", (t ? t.id : "") === b.dataset.t);
  if (!t) return frameBrain();
  frameBrain(new Vector3().fromArray(t.vue));
  studySheet(t);
}
function studyHead(title, sub, chip) {
  $("#sheet").hidden = false;
  $("#sName").textContent = title;
  $("#sSub").textContent = sub;
  $("#actions").hidden = true;
  let o = $("#sheetBody");
  o.textContent = "";
  o.append(createEl("span", "chip", chip));
  requestRender();
  return o;
}
function studyList(o, title, sts) {
  o.append(createEl("h3", "", `${title} (${sts.length})`));
  let d = createEl("div", "links");
  for (let s of sts) d.append(studyLink(s, displayName(s.n)));
  o.append(d);
}
function studyLink(st, txt) {
  let b = createEl("button", "link", txt);
  b.onclick = () => selectStructure(st, { focus: true });
  return b;
}
function studySheet(t) {
  let o = brainSaved?.female ? studyHead(t.fr, "Texte rédigé par IA, à vérifier dans un ouvrage d'anatomie", "Bassin féminin") : studyHead(t.fr, `${t.cours} · synthèse corrigée`, "Étude du système nerveux central");
  for (let p of t.txt) o.append(studyText(createEl("p"), p, 1));
  let q = createEl("div", "endBtns");
  for (let [m, fr] of [
    ["find", "Quiz : localiser"],
    ["name", "Quiz : nommer"],
  ]) {
    let b = createEl("button", "btn", fr);
    b.onclick = () => startQuiz(m, true);
    q.append(b);
  }
  o.append(q);
  studyList(o, "Structures du thème", [...new Map([...brainKeep].filter((s) => s.side !== 2 && s.meshes.length).map((s) => [s.n, s])).values()]);
}
// Relations in the sheet of a structure (called by fillSheet).
// Where the shape of a rebuilt structure comes from (atlasIndex.snc.sources, written by outils/snc/generer.py).
var SNC_FROM = {
  allen: "Forme tirée de l'atlas Allen Human Reference Atlas 3D 2020 (cerveau humain annoté à la main), ajustée à ce cerveau.",
  neudorfer: "Forme tirée de l'atlas de Neudorfer et collègues, 2020 (IRM de 990 sujets), ajustée à ce cerveau.",
  cit168: "Forme tirée de l'atlas CIT168 de Pauli et collègues, 2018 (IRM de 168 sujets), ajustée à ce cerveau.",
  hcp: "Trajet et largeur tirés de l'atlas HCP1065 de Yeh, 2022 (IRM de diffusion de 1065 sujets), ajustés à ce cerveau ; les stries sont dessinées.",
  irm: "Forme tirée ou contrôlée sur l'IRM d'un cerveau entier à 7 T (Edlow et collègues, 2019), ajustée à ce cerveau.",
  cervelet: "Surface du modèle ; limite avec la substance blanche tirée de l'IRM à 7 T d'Edlow et collègues, 2019. Les plis fins de la surface sont dessinés.",
  modele: "Forme du modèle, retouchée d'après le cours.",
  cours: "Forme redessinée d'après le cours, à sa place et avec ses rapports.",
  crane: "Surface tirée de la face interne du crâne de l'atlas. Affichée seulement quand elle est choisie, pour ne pas cacher ce qu'elle enveloppe.",
  citerne: "Espace mesuré entre le cerveau et le crâne de l'atlas ; ses limites avec les citernes voisines sont schématiques. Affichée seulement quand elle est choisie.",
  moelle: "Section du modèle, conduite le long du canal vertébral avec le calibre de chaque segment (Frostell et collègues, 2016 ; Gray). Les limites des faisceaux sont celles d'un schéma.",
};
function neuroSheet(o, i) {
  if (!/^(nervous|arteries|veins|visceral)$/.test(layers[i.sys].key)) return;
  let d = createEl("div");
  o.append(d);
  loadNeuro()
    .then(() => {
      let near = neighbours(i),
        rap = near && neuro.rap[names[i.n][0]];
      if (selected !== i) return;
      let from = SNC_FROM[atlasIndex.snc.sources?.[names[i.n][0]]],
        told = () => {
          if (from) d.append(createEl("p", "en", from));
          else if (i.i >= atlasIndex.snc.structs && i.i < atlasIndex.snc.end)
            d.append(createEl("p", "en", "Absente du modèle d'origine : forme schématique reconstruite d'après le cours, à sa place et avec ses rapports."));
        };
      if (!near) return told(); // spinal cord, meninges: no table of neighbours
      let btns = createEl("div", "endBtns"),
        show = createEl("button", "btn", "Montrer les rapports en 3D");
      show.onclick = () => studyNear(i);
      btns.append(show);
      if (studyTheme) {
        let b = createEl("button", "btn", `‹ ${studyTheme.fr}`);
        b.onclick = () => (deselect(), studySheet(studyTheme));
        btns.append(b);
      }
      d.append(btns);
      told();
      if (rap) {
        let l = createEl("dl", "rap");
        for (let [k, t] of rap) l.append(createEl("dt", "", k), studyText(createEl("dd"), t, i.side));
        d.append(createEl("h3", "", "Rapports (cours)"), l);
      }
      let l = createEl("dl", "rap");
      for (let [k, sts] of near) {
        let r = createEl("dd", "links");
        r.append(...sts.map((s) => studyLink(s, displayName(s.n) + (s.side && i.side && s.side !== i.side ? " (côté opposé)" : ""))));
        l.append(createEl("dt", "", NEAR_FACES[k]), r);
      }
      d.append(createEl("h3", "", "Au contact dans l'atlas"), l);
    })
    .catch(() => {});
}
// The structure in place among its neighbours, seen through (« Estomper » makes them solid). What contains it stays out of the way.
async function studyNear(i) {
  if (!brainSaved || brainSaved.female) await toggleBrain();
  let set = new Set([i]);
  for (let [k, sts] of neighbours(i)) for (let s of sts) if (k !== "D" && names[s.n][0] !== "White matter of telencephalon") set.add(s);
  if (!(await studyShow(set))) return;
  await selectStructure(i, {});
  setFadeOthers(true);
  undoStack.push(FADE_MARK);
  $("#aFade").setAttribute("aria-pressed", true);
  markAllChunksDirty();
  updateHiddenChip();
  frameStructures(i, 2.2);
}
function studyMenuBuild() {
  for (let t of [...neuro.themes, null]) {
    let b = createEl("button", "", t ? t.fr : "Tout l'encéphale");
    b.dataset.t = t ? t.id : "";
    b.setAttribute("aria-pressed", !t);
    b.onclick = () => {
      $("#studyMenu").hidden = true;
      studyOpen(t).catch(() => {});
    };
    $("#studyThemes").append(b);
  }
  for (let c of [...neuro.coupes, null]) {
    let b = createEl("button", "", c ? c.fr : "Plan mobile");
    b.title = c ? `${c.titre} : ${c.txt}` : "Couper ce qui est affiché par un plan que l'on déplace";
    b.onclick = () => {
      $("#studyMenu").hidden = true;
      if (c) studyCut(c).catch(() => {});
      else cutOpen(2);
    };
    $("#studyCuts").append(b);
  }
}

// ---- Sections of the brain (cut, #cutBar): a clipping plane moved by a slider, frontal, horizontal or sagittal, closed by the section
// itself: each shown structure that the plane crosses is filled with its colour in a texture (cutDraw, even-odd fill of its triangles'
// intersections, the largest first), redrawn by updateChunks, so it follows hiding and selection. Ventricles are dark, as on a scan.
// cut.id keeps the structure of each pixel: a tap on the section selects it. Seen from the front, from above or from the left.
var cutMaterial = (map) => new MeshBasicMaterial({ map, side: DoubleSide, alphaTest: 0.5, toneMapped: false });
function cutOpen(a, v) {
  let box = unionBoxes([...brainKeep].filter((s) => isShown(s) && s.meshes.length));
  if (box.isEmpty()) return;
  if (cut) cutClose();
  explodeSet(0);
  let lo = box.min.getComponent(a) + 5e-4,
    hi = box.max.getComponent(a) - 5e-4,
    canvas = document.createElement("canvas"),
    map = new Texture(canvas),
    geo = new BufferGeometry();
  map.colorSpace = "srgb";
  geo.setAttribute("position", new BufferAttribute(new Float32Array(12), 3));
  geo.setAttribute("place", new BufferAttribute(new Uint16Array(16), 4)); // read by the depth pass
  geo.setAttribute("uv", new BufferAttribute(new Float32Array([0, 0, 1, 0, 1, 1, 0, 1]), 2));
  geo.setIndex([0, 1, 2, 0, 2, 3]);
  let mesh = new Mesh(geo, cutMaterial(map));
  mesh.frustumCulled = false;
  scene.add(mesh);
  setCut({ a, v: MathUtils.clamp(v ?? (a ? (lo + hi) / 2 : 0.001), lo, hi), lo, hi, canvas, map, mesh, list: [] });
  renderer.clippingPlanes = [new Plane(new Vector3().setComponent(a, -1), cut.v)];
  let r = $("#cutBar input");
  Object.assign(r, { min: lo * 1e3, max: hi * 1e3, step: 0.5, value: cut.v * 1e3 });
  for (let b of document.querySelectorAll("#cutBar [data-a]")) b.setAttribute("aria-pressed", +b.dataset.a === a);
  markAllChunksDirty();
  updateHiddenChip();
  let s = box.getBoundingSphere(new Sphere());
  flyTo(s.center.setComponent(a, cut.v), s.radius * 0.8, new Vector3(0, 0, a === 1 ? -0.02 : 0.02).setComponent(a, 1).normalize()); // from above: forehead up
}
function cutMove(v) {
  if (!cut) return;
  cut.v = v;
  renderer.clippingPlanes[0].constant = v;
  setChunksDirty(true);
  requestRender();
}
function cutClose() {
  if (!cut) return;
  scene.remove(cut.mesh);
  cut.map.dispose();
  cut.mesh.geometry.dispose();
  cut.mesh.material.dispose();
  setCut(null);
  renderer.clippingPlanes = [];
  setChunksDirty(true);
  updateHiddenChip();
  requestRender();
}
// A section of the course: whole brain, its plane, and the list of what it crosses, the largest first.
async function studyCut(c) {
  await studyOpen(null);
  if (!brainSaved) return;
  cutOpen("xyz".indexOf(c.axe), c.axe === "y" ? 1.6 + c.v / 1e3 : c.v / 1e3);
  // cadre: [height, radius] in mm, a closer view of the midline of a frontal section, too small on a phone when the whole brain is in view.
  if (c.cadre && cut) flyTo(new Vector3(0, 1.6 + c.cadre[0] / 1e3, cut.v), c.cadre[1] / 1e3, new Vector3(0, 0.02, 1).normalize());
  updateChunks();
  let o = studyHead(`${c.fr} : ${c.titre}`, "Cours 7 · synthèse corrigée", "Coupes du cerveau");
  o.append(createEl("p", "", c.txt), createEl("p", "en", "Touchez la coupe pour nommer une structure ; faites glisser le curseur pour déplacer le plan."));
  if (c.bilan != null) cutSummary(o, c.bilan);
  studyList(o, "Structures coupées", [...new Map(cut.list.map((s) => [s.n, s])).values()]);
  $("#sheet").scrollTop = 0;
}
// What the three frontal sections of neuro.bilan show or miss: {title: [[French name, English name or "@group", [seen, where] per section]…]}. A row
// is « visible » when the section crosses it; outils/coupes-qcm.mjs checks each row against the model.
function studyLinkTo(en) {
  if (en[0] !== "@") return structureLink(en, 1);
  let g = atlasIndex.groups.findIndex((x) => names[x[0]][0] === en.slice(1)),
    b = createEl("button", "", displayName(atlasIndex.groups[g][0]));
  b.onclick = () => selectGroup(g, { focus: true });
  return b;
}
var cutMark = (seen) => createEl("span", seen ? "vis" : "vis no", seen ? "✓" : "✗");
function cutSummary(o, k) {
  for (let [title, rows] of Object.entries(neuro.bilan)) {
    let list = createEl("ul", "vislist");
    for (let [fr, en, ...per] of rows) {
      let [seen, where] = per[k],
        li = createEl("li"),
        name = studyLinkTo(en),
        txt = createEl("div");
      name.className = "inl";
      txt.append(name, createEl("small", "", fold(name.textContent) === fold(fr) ? "" : ` ${fr}`), createEl("p", "", `${seen ? "Visible" : "Non visible"}. ${where}`));
      li.append(cutMark(seen), txt);
      list.append(li);
    }
    o.append(createEl("h3", "", title), list);
  }
  let d = createEl("details", "wiki"),
    t = createEl("table", "viscmp"),
    head = createEl("tr");
  head.append(createEl("th", "", "Structure"), ...neuro.coupes.filter((c) => c.bilan != null).map((c) => createEl("th", "", c.fr)));
  t.append(head);
  for (let [fr, , ...per] of Object.values(neuro.bilan).flat()) {
    let tr = createEl("tr");
    tr.append(createEl("td", "", fr));
    for (let [seen] of per) {
      let td = createEl("td");
      td.append(cutMark(seen));
      td.setAttribute("aria-label", seen ? "visible" : "non visible");
      tr.append(td);
    }
    t.append(tr);
  }
  d.append(createEl("summary", "", "Comparer les trois coupes"), t);
  o.append(d);
}
function cutDraw() {
  let { a, v, canvas } = cut,
    U = a === 0 ? 2 : 0,
    W = a === 1 ? 2 : 1,
    res = isLite ? 4000 : 7000,
    sts = [...brainKeep].filter((s) => s.chunk && isShown(s) && s.box.min.getComponent(a) < v && s.box.max.getComponent(a) > v),
    box = unionBoxes(sts),
    u0 = box.min.getComponent(U) - 1e-3,
    w0 = box.min.getComponent(W) - 1e-3,
    nu = Math.max(1, Math.ceil((box.max.getComponent(U) + 1e-3 - u0) * res)) || 1,
    nw = Math.max(1, Math.ceil((box.max.getComponent(W) + 1e-3 - w0) * res)) || 1,
    mid = -u0 * res,
    id = new Uint16Array(nu * nw),
    fills = [];
  for (let s of sts) {
    let p = s.chunk.pos,
      t = s.chunk.all,
      rows = [];
    for (let k = s.i0; k < s.i1; k += 3) {
      let up = p[t[k] * 3 + a] > v;
      if (up === p[t[k + 1] * 3 + a] > v && up === p[t[k + 2] * 3 + a] > v) continue;
      let q = [t[k] * 3, t[k + 1] * 3, t[k + 2] * 3],
        d = q.map((j) => p[j + a] - v),
        x = [];
      for (let e = 0; e < 3; e++) {
        let i = q[e],
          j = q[(e + 1) % 3],
          di = d[e],
          dj = d[(e + 1) % 3];
        if (di > 0 === dj > 0) continue;
        let f = di / (di - dj);
        x.push((p[i + U] + (p[j + U] - p[i + U]) * f - u0) * res, (p[i + W] + (p[j + W] - p[i + W]) * f - w0) * res);
      }
      let lo = Math.ceil(Math.min(x[1], x[3]) - 0.5),
        hi = Math.ceil(Math.max(x[1], x[3]) - 0.5);
      for (let r = lo; r < hi; r++) (rows[r] ||= []).push(x[0] + ((x[2] - x[0]) * (r + 0.5 - x[1])) / (x[3] - x[1]));
    }
    let spans = [],
      area = 0;
    rows.forEach((x, r) => {
      x.sort((m, n) => m - n);
      // An open mesh leaves an odd row: the midline closes a half structure that reaches it, else the crossing that fills least without it goes.
      if (x.length % 2) {
        let end = s.side === 1 ? 0 : x.length - 1;
        if (a && s.side && Math.abs(x[end] - mid) < 2e-3 * res) x.splice(s.side === 1 ? 0 : x.length, 0, mid);
        else {
          let fill = (y) => y.reduce((m, e, k) => m + (k % 2 ? e : -e), 0),
            L = x.map((_, k) => fill(x.filter((_, j) => j !== k)));
          x.splice(L.indexOf(Math.min(...L)), 1);
        }
      }
      for (let k = 0; k < x.length; k += 2) {
        let i = Math.max(0, Math.round(x[k])),
          j = Math.min(nu, Math.round(x[k + 1]));
        if (j > i) {
          spans.push(r * nu + i, r * nu + j);
          area += j - i;
        }
      }
    });
    if (area) fills.push({ s, spans, area });
  }
  // The largest first, but what bridges the third ventricle goes over it, however small the ventricle is there.
  // The cerebellar lobules go first: the branches of their white matter, inside them, cover more than one lobule and would be hidden.
  let bridge = ({ s }) => /^(Anterior commissure|Posterior commissure|Interthalamic adhesion)$/.test(names[s.n][0]),
    lobule = ({ s }) => /^(Vermis of cerebellum|Cerebellar hemisphere)$/.test(names[atlasIndex.groups[s.grp]?.[0]]?.[0]);
  fills.sort((m, n) => bridge(m) - bridge(n) || lobule(n) - lobule(m) || n.area - m.area);
  fills.forEach(({ spans }, k) => {
    for (let j = 0; j < spans.length; j += 2) id.fill(k + 1, spans[j], spans[j + 1]);
  });
  let img = new ImageData(nu, nw),
    px = img.data,
    rgb = fills.map(({ s }) => {
      if (/ventricle|^Aqueduct/i.test(names[s.n][0])) return [22, 28, 38];
      return isSelectedPart(s) ? [255, 150, 60] : tintOf(s).map((c) => 255 * Math.pow(c / 255, 1 / 2.2));
    });
  for (let r = 0; r < nw; r++)
    for (let c = 0; c < nu; c++) {
      let k = r * nu + c,
        i = id[k];
      if (!i) continue;
      let edge = id[k + 1] !== i || id[k - 1] !== i || id[k + nu] !== i || id[k - nu] !== i ? 0.6 : 1,
        o = ((nw - 1 - r) * nu + c) * 4;
      for (let j = 0; j < 3; j++) px[o + j] = rgb[i - 1][j] * edge;
      px[o + 3] = 255;
    }
  if (canvas.width !== nu || canvas.height !== nw) {
    canvas.width = nu;
    canvas.height = nw;
    cut.map.dispose();
  }
  canvas.getContext("2d").putImageData(img, 0, 0);
  cut.map.needsUpdate = true;
  let { position: g, place } = cut.mesh.geometry.attributes;
  [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ].forEach(([m, n], k) => {
    let c = [];
    c[a] = v - 5e-5;
    c[U] = u0 + (m * nu) / res;
    c[W] = w0 + (n * nw) / res;
    g.setXYZ(k, ...c);
  });
  packVertices({ place: place.array, vx: [] }, 0, 4, { pos: g.array });
  g.needsUpdate = place.needsUpdate = true;
  Object.assign(cut, { id, nu, nw, u0, w0, U, W, res, list: fills.map((f) => f.s) });
}
// The structure under a tap on the section, or null (also when the section is seen from behind).
function cutPick(x, y) {
  let n = canvas.getBoundingClientRect(),
    p = new Vector3();
  if (camera.position.getComponent(cut.a) < cut.v) return null;
  pointerNdc.set(((x - n.left) / n.width) * 2 - 1, -((y - n.top) / n.height) * 2 + 1);
  raycaster.setFromCamera(pointerNdc, camera);
  if (!raycaster.ray.intersectPlane(renderer.clippingPlanes[0], p)) return null;
  let c = Math.floor((p.getComponent(cut.U) - cut.u0) * cut.res),
    r = Math.floor((p.getComponent(cut.W) - cut.w0) * cut.res),
    i = c >= 0 && r >= 0 && c < cut.nu && r < cut.nw ? cut.id[r * cut.nu + c] : 0;
  return i ? { st: cut.list[i - 1], p } : null;
}
function wireCut() {
  wireFemale();
  $("#cutBar input").oninput = (e) => cutMove(e.target.value / 1e3);
  $("#cutX").onclick = cutClose;
  for (let b of document.querySelectorAll("#cutBar [data-a]")) b.onclick = () => cutOpen(+b.dataset.a);
}

// ---- Female pelvis (#tFemale), built like « Cerveau » and sharing its state (brainSaved.female, brainKeep, sections, theme sheets, quiz): the
// body of the atlas is that of a man, so this pelvis stands alone, with its own bones, where his is. Its layer loads on opening. A
// structure of it chosen from the search opens the mode; a structure of the other body leaves it. Themes and texts: data/femme-etude.json.
var femaleStudy = null;
// Where each shape comes from (data/femme.json, sources, written by outils/femme/generer.py).
const FEMALE_FROM = {
  hra: "Forme reconstruite sur le corps d'une femme de 59 ans (Visible Human ; Human Reference Atlas, HuBMAP), allégée. Après la ménopause, l'utérus et les ovaires sont plus petits que chez une jeune adulte.",
  atlas: "Forme prise au corps masculin de l'atlas et amenée sur les os de ce bassin : attaches et trajet sont justes, épaisseur et courbure approchées.",
  schema: "Absente de la reconstruction d'origine : forme schématique, dessinée d'après les ouvrages entre les repères de ce bassin.",
};
async function toggleFemale() {
  if (brainSaved) {
    let other = !brainSaved.female;
    leaveBrain();
    if (!other) return false;
  }
  let layer = layers.find((l) => l.key === "female");
  if (!layer) return void toast("Le bassin féminin n'a pas pu être lu. Rechargez la page.", 4000);
  let st = (setBrainSaved({ ...soloState(), female: true }));
  brainFull = layer.structs;
  setBrainKeep(new Set(brainFull));
  brainAll = new Set(brainFull);
  $("#tFemale").setAttribute("aria-pressed", true);
  if (selected && !isFemale(selected)) deselect();
  femaleMenu();
  if (!(await soloShow(layer)) || brainSaved !== st) return false;
  toast("Bassin féminin seul. Touchez de nouveau « Bassin » pour revenir.", 3500);
  frameBrain();
  return true;
}
function femaleMenu() {
  femaleStudy ||= fetch("data/femme-etude.json")
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(({ themes }) => {
      for (let t of [...themes, null]) {
        let b = createEl("button", "", t ? t.fr : "Tout le bassin");
        b.dataset.t = t ? t.id : "";
        b.onclick = () => {
          $("#pelvisMenu").hidden = true;
          studyOpen(t).catch(() => {});
        };
        $("#pelvisThemes").append(b);
      }
    })
    .catch(() => (femaleStudy = null));
}
function wireFemale() {
  let act = (fr, f) => {
    let b = createEl("button", "", fr);
    b.onclick = () => (($("#pelvisMenu").hidden = true), f());
    return b;
  };
  for (let [a, fr] of [
    [0, "Sagittale médiane"],
    [2, "Frontale"],
    [1, "Horizontale"],
  ])
    $("#pelvisCuts").append(act(fr, () => cutOpen(a)));
  $("#pelvisQuiz").append(
    act("Localiser", () => startQuiz("find", true)),
    act("Nommer", () => startQuiz("name", true)),
  );
}
function femaleSheet(o, i) {
  let from = isFemale(i) && FEMALE_FROM[female.from[names[i.n][0]]];
  if (from) o.append(createEl("p", "en", from));
}

// ---- Exploded view: in isolation, the « Écarter » slider pushes each shown structure away from the centre of the shown set, along
// the line from that centre to its own, up to 1.5 times that distance (attribute xpo, uniform xpK, #define EXPLODE while the slider is above 0, so it costs nothing
// otherwise). Taps do not select meanwhile: the meshes are hit-tested where they rest. Hiding or showing anything puts it back to 0.
var explodeCount = -1;
var explodeZero = null;
function explodeMaterials() {
  return [materials.bone, materials.muscle, materials.plain, materials.fascia, highlightMaterial].filter(Boolean);
}
function explodeSet(k) {
  k = Math.min(1, Math.max(0, k));
  if (k > 0 && !exploded) {
    let shown = structures.filter((s) => s.meshes.length && layers[s.sys].on && isShown(s));
    if (!shown.length) return;
    // Each side explodes about its own centre (a left + right group would otherwise only pull the two limbs apart).
    let all = unionBoxes(shown).getCenter(new Vector3()),
      C = [0, 1, 2].map((k) => {
        let b = unionBoxes(shown.filter((s) => s.side === k));
        return b.isEmpty() ? all : b.getCenter(new Vector3());
      }),
      c = new Vector3(),
      n = Math.max(...chunks.map((ch) => ch.pos.length / 3)),
      used = new Set();
    if (!explodeZero || explodeZero.count < n) explodeZero = new BufferAttribute(new Float32Array(n * 3), 3);
    for (let s of shown) {
      let ch = s.chunk;
      if (!used.has(ch)) {
        used.add(ch);
        if (!ch.xpoAttr) ch.xpoAttr = new BufferAttribute(new Float32Array(ch.pos.length), 3);
        ch.xpoAttr.array.fill(0);
      }
      s.box.getCenter(c).sub(C[s.side]).multiplyScalar(1.5);
      let A = ch.xpoAttr.array;
      for (let v = s.v0; v < s.v1; v++) {
        A[v * 3] = c.x;
        A[v * 3 + 1] = c.y;
        A[v * 3 + 2] = c.z;
      }
    }
    for (let ch of chunks) {
      let a = used.has(ch) ? ch.xpoAttr : explodeZero;
      if (a === ch.xpoAttr) a.needsUpdate = true;
      ch.geo.setAttribute("xpo", a);
      ch.mesh.frustumCulled = false;
    }
    glowSync();
    explodeDefine(true);
    setExploded(true);
  } else if (k === 0 && exploded) {
    for (let ch of chunks) {
      ch.geo.deleteAttribute("xpo");
      ch.mesh.frustumCulled = true;
    }
    glowSync();
    explodeDefine(false);
    setExploded(false);
  }
  explodeU.xpK.value = k;
  let r = $("#explode input");
  if (r && +r.value !== Math.round(k * 100)) r.value = Math.round(k * 100);
  requestRender();
}
function explodeDefine(on) {
  for (let m of explodeMaterials()) {
    let d = { ...(m.defines || {}) };
    if (on) d.EXPLODE = "";
    else delete d.EXPLODE;
    m.defines = d;
    m.needsUpdate = true;
  }
}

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
  quizAsk++;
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
  reviewProgress = leitner.merge(reviewProgress, p);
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
  reviewProgress = new Map();
  studyLog = suivi.emptyLog();
  try {
    for (let k of [REVIEW_KEY, LOG_KEY, TOPO_KEY]) localStorage.removeItem(k);
  } catch {}
  progressFill();
  toast("Progression effacée.");
}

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

// ---- « Coupes à dessiner » (topo.js and data/topo.json, fetched when the mode is opened ; the menu
// offers the mode only when the file is there): the sections of the examination of topographic
// anatomy, drawn in chalk. The mode has its own panel over the 3D view, which does not move meanwhile. Here: its way in and out, the link with
// the Leitner boxes, « Voir en 3D », which isolates on the model, on the right side, what the section crosses, and the same model beside the
// board (topoModel): the 3D view takes the left of the screen, or its top on a phone (class topo3d), filtered by caseKeep.
async function startTopo() {
  if (!structures.length) return toast("L'atlas se charge encore. Réessayez dans un instant.");
  studyEnter();
  deselect();
  let token = ++topo.token;
  try {
    topo.module ||= await import("./topo.js");
    if (token !== topo.token) return;
    await topo.module.open({
      box: $("#topo"),
      record: (en, right) => structsByEnglishName.has(en) && reviewRecord(structsByEnglishName.get(en)[0].n, right, "topo"),
      view3d: (c) => topoIn3d(c).catch(() => toast("La vue 3D n'a pas pu être chargée.", 4e3)),
      model: topoModel,
      light: topoLight,
    });
    if (token === topo.token) $("#tools").hidden = $("#bar").hidden = true;
  } catch {
    if (token !== topo.token) return;
    leaveTopo();
    toast("Les coupes n'ont pas pu être chargées.", 4e3);
  }
}
function leaveTopo() {
  topo.token++;
  if ($("#topo").hidden) return;
  topoModel(null);
  topo.module.close();
  $("#tools").hidden = $("#bar").hidden = false;
}
// Female sections: the organs of the drawing are not in this model, which is a man's.
const TOPO_MALE = "Modèle masculin : utérus, vagin, trompes et ovaires n'y sont pas. Ils sont dans « Bassin », le bassin féminin.";
function topoStructures(c) {
  let wanted = new Set(c.ens),
    other = c.cote === 1 ? 2 : c.cote === 0 ? 0 : 1; // the side left out: cote 1 = left half, 0 = both, none = right half
  return structures.filter((s) => (!other || s.side !== other) && wanted.has(names[s.n][0]));
}
function topoFly(c) {
  let [x, y, z] = c.p;
  flyTo(new Vector3(x, y, z), c.r || 0.15, new Vector3(c.cote ? 0.25 : -0.25, 0.15, 1).normalize());
}
// The model of section c beside the board; null takes it away and gives the explorer back. True once shown, null if another request came meanwhile.
async function topoModel(c) {
  let asked = ++topo.asked;
  document.body.classList.toggle("topo3d", !!c);
  if (!c) {
    if (!topo.saved) return null;
    setCaseKeep(null);
    studyRestore(topo.saved);
    topo.saved = null;
    $("#tools").hidden = $("#bar").hidden = true;
    return null;
  }
  topo.saved ||= studySave();
  topo.cur = c;
  let sts = topoStructures(c),
    need = new Set(sts.map((s) => s.sys));
  setCaseKeep(new Set(sts));
  setHighlight(null);
  markAllChunksDirty();
  onResize();
  topoFly(c);
  await Promise.all(layers.map((l, k) => setLayer(l, need.has(k))));
  if (asked !== topo.asked) return null;
  if (c.femme) toast(TOPO_MALE, 7e3);
  markAllChunksDirty();
  return true;
}
// Highlights on the model beside the structure chosen on the section.
function topoLight(en) {
  if (!topo.saved) return;
  let members = en ? (structsByEnglishName.get(en) || []).filter((s) => caseKeep.has(s)) : [];
  setHighlight(null, members.length ? { members: new Set(members) } : null);
}
async function topoIn3d(c) {
  leaveTopo();
  let token = topo.token,
    sts = topoStructures(c),
    need = new Set(sts.map((s) => s.sys));
  toast("Chargement de la région…");
  await Promise.all(layers.map((l, k) => setLayer(l, need.has(k))));
  if (token !== topo.token) return;
  showAllStructures();
  let keep = new Set(sts);
  hideStructures(structures.filter((s) => need.has(s.sys) && !keep.has(s)));
  topoFly(c);
  toast(c.femme ? TOPO_MALE : "Ce que la coupe traverse, seul. « Réafficher » rend le reste du corps.", c.femme ? 7e3 : 5e3);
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

function quizAskNext() {
  return ++quizAsk;
}

// What the lower layers call here (see modes in coeur/modes.js).
registerMode({ cutDraw, deselect, lobeSync, masteryMat, resumeKeep, zFocus });

export {
  clock,
  clockRun,
  closeOverlays,
  deselect,
  freshScreen,
  groupMembers,
  leaveBrain,
  plural,
  quitQuiz,
  quizAsk,
  quizAskNext,
  raycastAt,
  raycaster,
  reviewCard,
  reviewIndex,
  reviewProgress,
  reviewSave,
  reviewToday,
  showFiche,
  studyAnswer,
  studyEnter,
  studyExam,
  studyRestore,
  studyResult,
  studySave,
  subject,
  updateHiddenChip,
};
