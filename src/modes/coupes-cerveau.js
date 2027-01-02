import {
  Xt as BufferAttribute,
  De as BufferGeometry,
  Ve as DoubleSide,
  ys as MathUtils,
  ge as Mesh,
  wn as MeshBasicMaterial,
  Ee as Plane,
  Se as Sphere,
  He as Texture,
  C as Vector3,
} from "../../vendor/three.bundle.js";
import { packVertices } from "../../calculs.js";
import { $, atlasIndex, createEl, fold, names, setChunksDirty } from "../coeur/etat.js";
import { brainKeep, brainSaved, cut, registerMode, setCut } from "../coeur/modes.js";
import { camera, canvas, isLite, renderer, requestRender, scene } from "../coeur/scene.js";
import { flyTo, unionBoxes } from "../rendu/camera.js";
import { displayName } from "../rendu/materiaux.js";
import { isSelectedPart, isShown, markAllChunksDirty } from "../coeur/visibilite.js";
import { updateChunks } from "../rendu/vue-loin.js";
import { tintOf } from "../geometrie/assemblage.js";
import { updateHiddenChip } from "../explorer/selection.js";
import { structureLink } from "../explorer/fiche.js";
import { selectGroup } from "../explorer/groupes.js";
import { pointerNdc, raycaster } from "../explorer/toucher.js";
import { neuro, studyHead, studyList, studyOpen } from "./etude-snc.js";
import { wireFemale } from "./bassin.js";
import { explodeSet } from "./eclate.js";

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

// What the lower layers call here (see modes in coeur/modes.js).
registerMode({ cutDraw, cutPick });

export { cutClose, cutMaterial, cutOpen, studyCut, wireCut };
