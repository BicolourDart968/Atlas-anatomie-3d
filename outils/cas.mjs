// Valide les cas cliniques et les assemble en data/cas.json, lu par le quiz « Cas cliniques ».
//   node outils/cas.mjs <dossier>     tous les <dossier>/*.json (une liste de cas par fichier)
// Un cas : {id, theme, titre, enonce, question, cible: [noms anglais de data/index.json], cote: "l" | "r" | null,
// montre: [noms anglais], explication, sources: [textes]} et, pour une question à choix, choix (4 textes) et bon (indice).
// Sans choix, la réponse est un toucher sur une des structures de cible. Au moindre défaut, rien n'est écrit.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dir = process.argv[2];
if (!dir) {
  console.error("Usage : node outils/cas.mjs <dossier des fichiers de cas>");
  process.exit(2);
}

// English name → the sides it exists on (0 median, 1 left, 2 right).
const index = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "index.json"), "utf8"));
const sides = new Map();
for (const [, n, side] of index.structs) {
  const en = index.names[n][0];
  if (!sides.has(en)) sides.set(en, new Set());
  sides.get(en).add(side);
}

const FIELDS = ["id", "theme", "titre", "enonce", "question", "cible", "cote", "choix", "bon", "montre", "explication", "sources"];
const text = (v) => typeof v === "string" && v.trim() !== "";
const list = (v) => Array.isArray(v) && v.length > 0 && v.every(text);
const errors = [], warnings = [], cases = [], ids = new Set();

const files = fs.readdirSync(dir).filter((f) => f.endsWith(".json")).sort();
for (const file of files) {
  let data;
  try {
    data = JSON.parse(fs.readFileSync(path.join(dir, file), "utf8"));
    if (!Array.isArray(data)) throw new Error("ce n'est pas une liste");
  } catch (e) {
    errors.push(`${file} : ${e.message}`);
    continue;
  }
  data.forEach((c, i) => {
    const bad = (msg) => errors.push(`${file} ${c?.id || "#" + i} : ${msg}`);
    if (!c || typeof c !== "object") return bad("pas un objet");
    for (const k of Object.keys(c)) if (!FIELDS.includes(k)) bad(`champ inconnu « ${k} »`);
    for (const k of ["id", "theme", "titre", "enonce", "question", "explication"]) if (!text(c[k])) bad(`« ${k} » vide ou absent`);
    if (ids.has(c.id)) bad("identifiant en double");
    ids.add(c.id);
    if (!list(c.sources)) bad("« sources » doit être une liste de textes non vide");
    if (![null, "l", "r"].includes(c.cote)) bad("« cote » doit valoir \"l\", \"r\" ou null");
    const want = c.cote === "l" ? 1 : c.cote === "r" ? 2 : 0;
    for (const k of ["cible", "montre"]) {
      if (!list(c[k])) {
        bad(`« ${k} » doit être une liste de noms non vide`);
        continue;
      }
      for (const en of c[k]) {
        const s = sides.get(en);
        if (!s) bad(`${k} : « ${en} » n'est le nom d'aucune structure`);
        else if (want && !s.has(want) && !s.has(0)) (k === "cible" ? bad : (m) => warnings.push(`${file} ${c.id} : ${m}`))(`${k} : « ${en} » n'existe pas du côté « ${c.cote} »`);
      }
    }
    if (c.choix != null) {
      if (!list(c.choix) || c.choix.length !== 4 || new Set(c.choix).size !== 4) bad("« choix » doit contenir 4 textes différents");
      if (!Number.isInteger(c.bon) || c.bon < 0 || c.bon > 3) bad("« bon » doit être l'indice (0 à 3) du bon choix");
    } else if (c.bon != null) bad("« bon » sans « choix »");
    if (text(c.enonce)) {
      const n = c.enonce.split(/[.!?…]+(?=\s|$)/).filter((s) => s.trim()).length;
      if (n < 2 || n > 4) warnings.push(`${file} ${c.id} : énoncé de ${n} phrase(s), 2 à 4 attendues`);
    }
    // Fixed field order; choix and bon only when the question has choices.
    cases.push(Object.fromEntries(FIELDS.filter((k) => c.choix != null || (k !== "choix" && k !== "bon")).map((k) => [k, c[k]])));
  });
}
if (!cases.length && !errors.length) errors.push(`aucun cas dans ${dir}`);

for (const w of warnings) console.warn("attention : " + w);
if (errors.length) {
  console.error(errors.join("\n") + `\n${errors.length} erreur(s), data/cas.json n'est pas écrit.`);
  process.exit(1);
}
const out = path.join(ROOT, "data", "cas.json");
fs.writeFileSync(out, "[\n" + cases.map((c) => JSON.stringify(c)).join(",\n") + "\n]\n");
const themes = {};
for (const c of cases) {
  const t = (themes[c.theme] ||= { toucher: 0, choix: 0 });
  t[c.choix ? "choix" : "toucher"]++;
}
console.log(`${cases.length} cas (${files.length} fichiers) → ${path.relative(ROOT, out)}`, JSON.stringify(themes));
