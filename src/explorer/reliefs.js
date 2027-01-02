import { cm as computeBoundsTree, C as Vector3 } from "../../vendor/three.bundle.js";
import { $, createEl, fold, landmarksByStruct, layers, names, selected, setMarkedLandmark, structures, toast } from "../coeur/etat.js";
import { camera, controls, landmarkMarker, requestRender } from "../coeur/scene.js";
import { fitDistance, flyTo } from "../rendu/camera.js";
import { isGhosted, isPickable } from "../coeur/visibilite.js";
import { landmarkLoad, setLandmarkShown, showLandmark } from "./fiche.js";
import { focusPoint, pickStructure, raycaster } from "./toucher.js";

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
      setLandmarkShown(null);
      let f = rlfVol(o, r.nom, st, sx, m);
      rlfShow(label, f.p, true, f.n);
    };
    d.append(b);
  }
  $("#sheetBody").append(d);
}

export { rlfCap, rlfLoad, rlfOs, rlfShow, rlfVol };
