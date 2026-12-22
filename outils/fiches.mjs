// Assemble les fiches françaises rédigées par lots.
//   node outils/fiches.mjs <D>     D contient lots/<lot>.json (entrées) et fiches/<lot>.json (sorties, certaines peuvent manquer)
// Lots ordinaires : écrit data/fiches/<desc>.json, un par fichier de data/desc (reconstruits en entier à chaque fois).
// Lots facts-N : remplace les valeurs correspondantes de data/facts.json (mêmes clés, même format).
// Affiche les noms sans fiche et les doutes à relire. Aucun doute n'est écrit dans data/.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "data");
const D = process.argv[2];
if (!D || !fs.existsSync(path.join(D, "lots"))) {
  console.error("usage : node outils/fiches.mjs <dossier contenant lots/ et fiches/>");
  process.exit(1);
}
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const write = (f, o) => fs.writeFileSync(f, JSON.stringify(o)); // same compact format as the other data files

const index = read(path.join(DATA, "index.json"));
const descs = Object.fromEntries(
  fs.readdirSync(path.join(DATA, "desc")).map((f) => [f.slice(0, -5), read(path.join(DATA, "desc", f))]),
);

// The desc files the atlas reads for a name: those of the layers holding the structure or the members of the group.
const appFiles = new Map();
const addFile = (name, sys) => {
  const s = index.systems[sys];
  if (!appFiles.has(name)) appFiles.set(name, new Set());
  appFiles.get(name).add(s.desc || s.key);
};
for (const [, n, , sys, grp] of index.structs) {
  addFile(index.names[n][0], sys);
  if (/^(regions|reference)$/.test(index.systems[sys].key)) continue;
  for (let g = grp; g >= 0; g = index.groups[g][1]) addFile(index.names[index.groups[g][0]][0], sys);
}

const lots = fs.readdirSync(path.join(D, "lots")).filter((f) => f.endsWith(".json")).sort();
const absent = [], unreadable = [], missing = [], doubts = [], problems = [];
function output(lot) {
  const f = path.join(D, "fiches", lot);
  if (!fs.existsSync(f)) return absent.push(lot), null;
  try {
    return read(f);
  } catch (e) {
    return unreadable.push(`${lot} : ${e.message}`), null;
  }
}

// ---- Sheets
const sheets = Object.fromEntries(Object.keys(descs).map((k) => [k, {}]));
let written = 0, expected = 0, lotsRead = 0;
for (const lot of lots.filter((f) => !f.startsWith("facts"))) {
  const out = output(lot);
  if (out) lotsRead++;
  for (const x of read(path.join(D, "lots", lot))) {
    expected++;
    const o = out?.[x.en];
    if (o?.doute) doubts.push(`${lot} · ${x.en} : ${[].concat(o.doute).join(" ; ")}`);
    const sheet = {};
    for (const k of ["s", "r", "f", "v", "c"]) if (typeof o?.[k] === "string" && o[k].trim()) sheet[k] = o[k].trim();
    if (!sheet.s) {
      missing.push(`${lot} · ${x.en}`);
      if (!Object.keys(sheet).length) continue;
    }
    const files = new Set(Object.keys(descs).filter((k) => descs[k][x.en] != null));
    if (!files.size) files.add(x.desc);
    for (const k of appFiles.get(x.en) || []) files.add(k);
    let kept = false;
    for (const k of files) if (sheets[k]) (sheets[k][x.en] = sheet), (kept = true);
    if (kept) written++;
    else problems.push(`${lot} · ${x.en} : aucun fichier de desc (« ${x.desc} »)`);
  }
}
if (lotsRead) {
  fs.mkdirSync(path.join(DATA, "fiches"), { recursive: true });
  for (const [k, o] of Object.entries(sheets)) write(path.join(DATA, "fiches", k + ".json"), o);
}

// ---- facts.json
const factsFile = path.join(DATA, "facts.json"), facts = read(factsFile);
const structureNames = new Set(index.structs.map((s) => index.names[s[1]][0]));
const LINKS = ["nerves", "arteries", "branches", "articulates"];
let applied = 0, expectedFacts = 0;
for (const lot of lots.filter((f) => f.startsWith("facts"))) {
  const src = read(path.join(D, "lots", lot));
  expectedFacts += src.length;
  const out = output(lot);
  if (!out) continue;
  const byKey = new Map(out.map((e) => [e[0] + "|" + e[1], e[2]]));
  for (const [section, name] of src) {
    const target = section === "muscles" ? facts.muscles[name] : facts.rel[section.slice(4)]?.[name];
    const fr = byKey.get(section + "|" + name);
    if (!target) problems.push(`${lot} · ${section} ${name} : absent de facts.json`);
    else if (!fr) missing.push(`${lot} · ${section} ${name}`);
    else {
      for (const [k, v] of Object.entries(target)) {
        const t = fr[k];
        // Link lists (names of structures) are keys of the atlas: never translated.
        if (v == null || v === "" || LINKS.includes(k)) continue;
        if (Array.isArray(v) && v.every((a) => structureNames.has(a))) continue;
        if (t == null || t === "" || typeof t !== typeof v || Array.isArray(t) !== Array.isArray(v))
          problems.push(`${lot} · ${name}.${k} : valeur absente ou d'un autre type, anglais conservé`);
        else target[k] = t;
      }
      applied++;
    }
  }
}
if (applied) write(factsFile, facts);

const list = (title, a) => a.length && console.log(`\n${title} (${a.length})\n  ${a.join("\n  ")}`);
list("Lots absents", absent);
list("Lots illisibles", unreadable);
list("Noms sans fiche dans un lot présent ou absent", missing.filter((m) => !absent.includes(m.split(" · ")[0])));
list("Doutes à relire", doubts);
list("Problèmes", problems);
console.log(`\nFiches : ${written} / ${expected} (${lotsRead} lots lus). facts.json : ${applied} / ${expectedFacts} entrées.`);
if (lotsRead) for (const k in sheets) console.log(`  data/fiches/${k}.json : ${Object.keys(sheets[k]).length} noms`);
else console.log("Aucun lot de fiches : data/fiches/ n'est pas touché.");
