import {
  $,
  FICHE_LABELS,
  LAYER_COLORS,
  createEl,
  facts,
  groupPath,
  landmarksByStruct,
  layers,
  names,
  selected,
  setMarkedLandmark,
  structsByEnglishName,
  structures,
  toast,
} from "../coeur/etat.js";
import { modes } from "../coeur/modes.js";
import { landmarkMarker, requestRender } from "../coeur/scene.js";
import { frameStructures } from "../rendu/camera.js";
import { displayName, structureLabel } from "../rendu/materiaux.js";
import { selectStructure } from "./selection.js";
import { rlfCap, rlfLoad, rlfShow, rlfVol } from "./reliefs.js";
import { groupCrumbs } from "./groupes.js";
import { sheetActions } from "./lieux.js";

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
  modes.neuroSheet(o, i);
  modes.femaleSheet(o, i);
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

// What other files change here (an import is read-only).
function setLandmarkShown(v) {
  return (landmarkShown = v);
}

export {
  appendDescription,
  fillSheet,
  landmarkLoad,
  landmarkPlace,
  loadDescriptions,
  setLandmarkShown,
  showFiche,
  showLandmark,
  structureLink,
};
