import { $, LAYER_COLORS, course, createEl, fold, layers, names, searchEntries, structures } from "../coeur/etat.js";
import { displayName } from "../rendu/materiaux.js";
import { selectStructure } from "./selection.js";
import { showLandmark } from "./fiche.js";
import { selectGroup } from "./groupes.js";
import { namedStructures, placeUnfade, selectPlace } from "./lieux.js";
import { closeOverlays } from "./couches.js";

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
  return (searchAsked ||= Promise.all([import("../../recherche.js"), words()])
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

// What other files change here (an import is read-only).
function setSearchSystem(v) {
  return (searchSystem = v);
}

export { renderSearch, searchFind, searchLoad, setSearchSystem };
