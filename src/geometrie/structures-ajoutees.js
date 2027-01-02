import { Xt as BufferAttribute, De as BufferGeometry, Mt as Color, ge as Mesh, C as Vector3 } from "../../vendor/three.bundle.js";
import {
  LAYER_COLORS,
  SLICE,
  atlasIndex,
  facts,
  femaleFile,
  groupPath,
  setChunksDirty,
  structsByEnglishName,
  yieldMain,
} from "../coeur/etat.js";
import { isLite } from "../coeur/scene.js";
import { chunkWrite, materials } from "../rendu/materiaux.js";
import { bodyZone } from "../rendu/vue-loin.js";
import { chunksMake, tintOf } from "./assemblage.js";
import { RECORD, ZONES, patchOf, zoneCount } from "./chargement.js";

// ---- Added structures (data/ajouts.json, made by outils/ajouts.mjs): nerves, vessels, muscles, sheets that the models lack, described by
// a few points. addedMerge appends them to the index before the structures are created (existing indices do not move), so the layers, the
// search, the sheet, the groups and the quizzes take them as any other structure; their geometry (ajouts.js) is only made when their
// layer loads, merged by body zone like the models. Nothing is loaded when the file is missing or empty. They are placed against the
// final geometry (phase 1 fixes and data/trajets.json applied), so no fix moves them. ?ajouts=cou,tronc in the URL reads the sources
// outils/ajouts/cou.json and tronc.json instead of the assembled file, ?ajouts= reads none.
var added = null,
  addedFile = (() => {
    let q = new URLSearchParams(location.search).get("ajouts"),
      urls = q == null ? ["data/ajouts.json"] : q.split(",").flatMap((r) => (/^[\w-]+$/.test(r) ? `outils/ajouts/${r}.json` : []));
    return Promise.all(urls.map((u) => fetch(u).then((r) => (r.ok ? r.json() : null)))).catch((e) => (console.error("Ajouts", e), []));
  })();

// ---- The female pelvis: a layer of its own (key « female »), put at the end of the index, after everything else, so that no number moves. data/femme.json
// (names, groups, structures) is read at the start, for the search; the shapes only when the mode opens (section « Female pelvis »).
var female = { names: Infinity, from: {} }; // names: index of its first name; from: {English name: where its shape comes from}
async function femaleMerge() {
  let f = await femaleFile;
  if (!f) return;
  let { names: N, groups: G, systems, structs, files } = atlasIndex,
    n = N.length,
    g = G.length,
    sys = systems.length;
  N.push(...f.names);
  G.push(...f.groups.map(([k, up]) => [k + n, up < 0 ? -1 : up + g]));
  structs.push(...f.structs.map(([id, k, side, grp]) => [id, k + n, side, sys, grp + g, files.length]));
  systems.push({ key: "female", fr: "Bassin féminin", desc: "femme", files: [files.length], bytes: [f.bytes], shared: false, n: f.structs.length });
  files.push("../data/bassin.glb");
  female = { names: n, from: f.sources };
}
async function addedMerge() {
  atlasIndex.snc.end = atlasIndex.structs.length; // the rebuilt CNS structures stop here
  let F = (await addedFile).filter(Boolean),
    file = { groupes: F.flatMap((f) => f.groupes || []), ajouts: F.flatMap((f) => f.ajouts) };
  if (!file.ajouts.length) return;
  try {
    let { mergeIndex, buildMesh } = await import("../../ajouts.js");
    added = { buildMesh, list: mergeIndex(atlasIndex, file) };
    facts.rel.ajouts = {};
    for (let a of file.ajouts) if (a.fiche) facts.rel.ajouts[a.id] = a.fiche;
  } catch (e) {
    console.error("Ajouts", e);
  }
}
// Their meshes are made while the files of the layer are on their way and in the workers; the rest, which needs the colours of the other
// structures of the layer, comes last (addedBuild), in the workers too.
function addedMake(layer) {
  return (layer.addedP ||= (async () => {
    let list = [],
      t = performance.now();
    for (let st of added ? layer.structs : []) {
      let x = added.list.get(st.i);
      if (!x) continue;
      if (performance.now() - t > SLICE) {
        await yieldMain();
        t = performance.now();
      }
      try {
        list.push({ st, a: x.a, m: added.buildMesh(x.a, x.side, isLite) });
      } catch (e) {
        console.error("Ajout " + st.id, e);
      }
    }
    return list;
  })());
}
async function addedBuild(layer) {
  let zones = new Map(),
    list = (await addedMake(layer)).filter(({ st }) => !st.chunk);
  layer.addedP = null;
  for (let { st, a, m } of list) {
    let g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(m.pos, 3));
    g.setAttribute("normal", new BufferAttribute(m.nor, 3));
    g.setIndex(new BufferAttribute(m.idx, 1));
    g.computeBoundingBox();
    st.box = g.boundingBox;
    let zone = bodyZone(st.box.getCenter(new Vector3()));
    if (!zones.has(zone)) zones.set(zone, Object.assign([], { zone }));
    zones.get(zone).push({ st, parts: [new Mesh(g, { name: a.id, color: addedColor(a, layer) })] });
  }
  if (!list.length) return;
  for (let L of zones.values()) zoneCount(L, 1);
  await chunksMake([...zones.values()], ZONES.map(() => -1));
  // The fibres and tendons of an added muscle are known: they replace what the assembly guessed from the shape.
  for (let { st, m } of list) {
    if (st.chunk.mat !== materials.muscle) continue;
    let own = patchOf(st, 2) ? { fib: m.fib } : { fib: m.fib, apw: m.apw },
      { full } = st.chunk;
    chunkWrite(st.chunk, st.v0, st.v1, own, 0);
    if (full) for (let k of Object.keys(own)) full[k].set(own[k], st.v0 * (k === "fib" ? 4 : 1));
    if (RECORD) st.raw.apw = Float32Array.from(m.apw);
  }
  setChunksDirty(true);
}
// Colour: a.couleur, else that of the structure a.comme, else of the nearest relative in the hierarchy (same layer).
function addedColor(a, layer) {
  if (a.couleur) return new Color(a.couleur);
  let path = (st) => (st.grp < 0 ? [] : groupPath(st.grp)),
    mine = path(structsByEnglishName.get(a.id)[0]),
    best = null,
    score = -1;
  for (let st of a.comme ? structsByEnglishName.get(a.comme) || [] : layer.structs) {
    if (!st.chunk || added.list.has(st.i)) continue;
    let p = path(st),
      k = 0;
    while (k < p.length && p[k] === mine[k]) k++;
    if (k > score) {
      score = k;
      best = st;
    }
  }
  if (!best) return new Color(LAYER_COLORS[layer.key]);
  return new Color().setRGB(...tintOf(best).map((x) => x / 255));
}

export { addedBuild, addedMake, addedMerge, female, femaleMerge };
