// Contrôle de la correction des noms écrits (reponses.js), sans navigateur, quelques secondes :
//   node outils/reponses.test.mjs     --voir : liste aussi les noms raccourcis refusés
import fs from "node:fs";
import { mergeIndex } from "../ajouts.js";
import { grader } from "../reponses.js";
const read = (f) => JSON.parse(fs.readFileSync(new URL("../data/" + f, import.meta.url), "utf8"));
const index = read("index.json"), cours = read("cours.json");
mergeIndex(index, read("ajouts.json"));
const names = index.names.map((l) => [...l, ...(cours.alias[l[0]] || [])]);
const g = grader(names), of = (en) => names.findIndex((l) => l[0] === en);
let bad = 0;
const check = (ok, what) => { if (!ok) { bad++; console.log("FAUX  " + what); } };
// Voisinage, dans la page : les structures dont la boîte est à moins de 10 cm. Ici : par région, à la main.
const UP = /brach|arm|hand|wrist|palm|carp|radi|uln|scap|delt|humer|elbow|pollic|digit|medial cutaneous|lateral cutaneous nerve of|biceps|triceps|pector|axill/i,
  LOW = /thigh|leg|foot|femor|tibi|fibul|sural|plant|tars|halluc|glute|knee|obtur|pirif|gracil|adduct|toe|digit|sartor|vast/i;
const near = (zone) => (n) => !zone || (zone === "s" ? UP.test(names[n][0]) && !/foot|toe|leg|plant|femor/i.test(names[n][0]) : LOW.test(names[n][0]) && !/hand|arm|palm/i.test(names[n][0]));
const T = [
  // [structure, type, zone, réponse, attendu]
  ["Anterior branch of obturator nerve", "nerf", "i", "rameau anterieur n. obturateur", "juste"],
  ["Anterior branch of obturator nerve", "nerf", "i", "branche antérieur du nerf obturatuer", "juste"],
  ["Anterior branch of obturator nerve", "nerf", "i", "branche postérieure du nerf obturateur", "voisin"],
  ["Anterior branch of obturator nerve", "nerf", "i", "nerf obturateur", "incomplet"],
  ["Obturator nerve", "nerf", "i", "branche antérieure du nerf obturateur", "voisin"],
  ["Superficial branch of radial nerve", "nerf", "s", "nerf radial superficiel", "juste"],
  ["Superficial branch of radial nerve", "nerf", "s", "branche superficielle du nerf ulnaire", "faux"],
  ["Median nerve", "nerf", "s", "nerf ulnaire", "faux"],
  ["Median nerve", "nerf", "s", "n. médian", "juste"],
  ["Median nerve", "nerf", "s", "artère médiane", "faux"],
  ["Sciatic nerve", "nerf", "i", "sciatique", "juste"],
  ["Ulnar nerve", "nerf", "s", "ulnaire", "incomplet"],
  ["Ulnar nerve", "nerf", "s", "nerf ulnaire droit", "juste"],
  ["Pectoralis minor muscle", "muscle", "s", "petit pectoral", "juste"],
  ["Pectoralis minor muscle", "muscle", "s", "m. petit pectoral", "juste"],
  ["Pectoralis minor muscle", "muscle", "s", "grand pectoral", "voisin"],
  ["Pectoralis minor muscle", "muscle", "s", "pectoral", "incomplet"],
  ["Sartorius muscle", "muscle", "i", "sartorius", "juste"],
  ["Sartorius muscle", "muscle", "i", "sartorious", "juste"],
  ["Vastus lateralis muscle", "muscle", "i", "nerf vaste latéral", "faux"],
  ["Vastus lateralis muscle", "muscle", "i", "vaste médial", "voisin"],
  ["Rectus femoris muscle", "muscle", "i", "droit fémoral", "juste"],
  ["Rectus femoris muscle", "muscle", "i", "fémoral", "incomplet"],
  ["Rectus abdominis muscle", "muscle", "", "abdomen", "faux|incomplet"],
  ["Medial brachial cutaneous nerve", "nerf", "s", "nerf cutané médial", "incomplet"],
  ["Medial brachial cutaneous nerve", "nerf", "s", "nerf cutané médial du bras", "juste"],
  ["Medial brachial cutaneous nerve", "nerf", "s", "nerf cutané médial de l'avant-bras", "faux|incomplet|voisin"],
  ["Superficial epigastric artery", "artere", "", "nerf épigastrique superficielle", "faux"],
  ["Superficial epigastric artery", "artere", "", "veine épigastrique superficielle", "faux"],
  ["Superficial epigastric artery", "artere", "", "a. épigastrique superf.", "juste"],
  ["Anterior circumflex humeral artery", "artere", "s", "veine circonflexe antérieure de l'humérus", "faux"],
  ["Pisiform bone", "os", "s", "pisiforme", "juste"],
  ["Thoracodorsal nerve", "nerf", "s", "nerf thoraco-dorsal", "juste"],
  ["Thoracodorsal nerve", "nerf", "s", "nerf thoracodorsal", "juste"],
  ["Posterior interosseous nerve of forearm", "nerf", "s", "nerf interosseux postérieur", "juste"],
  ["Anterior interosseous nerve of forearm", "nerf", "s", "nerf interosseux antérieur", "juste"],
  ["Flexor retinaculum of wrist", "", "s", "rétinaculum des fléchisseurs", "juste"],
  ["Flexor retinaculum of ankle", "", "i", "rétinaculum des fléchisseurs du poignet", "faux|incomplet|voisin"],
  ["Palmar aponeurosis", "", "s", "aponévrose palmaire", "juste|incomplet"],
  ["Dorsal interossei muscles of hand", "muscle", "s", "interosseux dorsaux", "juste"],
  ["Lumbrical muscles of hand", "muscle", "s", "lombricaux", "juste"],
  ["Long head of biceps brachii", "muscle", "s", "longue portion du biceps", "juste"],
  ["Long head of biceps brachii", "muscle", "s", "chef court du biceps brachial", "voisin"],
  ["Scaphoid bone", "os", "s", "scaphoïde", "juste"],
  ["Hamate bone", "os", "s", "hamatum", "juste"],
];
for (const [en, kind, zone, text, want] of T) {
  const n = of(en);
  if (n < 0) { check(false, `${en} : absent de l'index`); continue; }
  const got = g.grade(text, names[n], { kind, near: near(zone), own: [n] });
  check(want.split("|").includes(got), `« ${text} » pour ${en} (${names[n][1]}) : ${got}, attendu ${want}`);
}
// Chaque nom affiché est juste pour lui-même.
const t0 = performance.now(); let own = 0;
names.forEach((l, n) => { const s = l[1] || l[0]; if (g.grade(s, l, { own: [n] }) !== "juste") { own++; if (own < 15) console.log("  son propre nom refusé :", s, g.grade(s, l, { own: [n] })); } });
check(!own, `${own} noms refusés pour leur propre structure`);
// Un mot du type changé (artère, veine, nerf, muscle) n'est jamais juste.
const KIND = ["artère", "veine", "nerf", "muscle"]; let swaps = 0;
names.forEach((l, n) => { const s = l[1] || "", k = KIND.find((x) => s.toLowerCase().startsWith(x)); if (k) for (const x of KIND) if (x !== k) { const r = s.replace(/^\S+/, x); if (!l.includes(r) && g.grade(r, l, { own: [n], kind: k.normalize("NFD").replace(/[\u0300-\u036f]/g, "") }) === "juste") { swaps++; if (swaps < 12) console.log("  type changé accepté :", r, "pour", s); } } });
check(!swaps, `${swaps} types changés acceptés`);
// Un mot remplacé par un autre mot d'anatomie n'est jamais juste.
const PAIRS = [["cuisse", "jambe"], ["avant-bras", "bras"], ["main", "pied"], ["carpe", "tarse"], ["pouce", "hallux"], ["fléchisseur", "extenseur"], ["tibial", "fibulaire"], ["ulnaire", "radial"], ["quatrième", "cinquième"], ["radial", "ulnaire"], ["tarse", "carpe"], ["jambe", "cuisse"], ["extenseur", "fléchisseur"]]; let others = 0;
names.forEach((l, n) => { const s = l[1] || ""; for (const [a, b] of PAIRS) { const re = new RegExp(`(^|[ '])${a}(?=$| )`, "i"); if (re.test(s)) { const r = s.replace(re, `$1${b}`); if (!l.includes(r) && g.grade(r, l, { own: [n] }) === "juste") { others++; if (others < 12) console.log("  autre mot accepté :", r, "pour", s); } } } });
check(!others, `${others} autres mots acceptés`);
// Une faute de frappe dans un long mot reste juste.
let slips = 0, tried = 0;
names.forEach((l, n) => { const s = l[1] || "", w = s.split(/[ '-]/).filter((x) => x.length >= 8)[0]; if (!w) return; tried++; const r = s.replace(w, w.slice(0, 4) + w[5] + w[4] + w.slice(6)); if (g.grade(r, l, { own: [n] }) !== "juste") slips++; });
console.log(`fautes de frappe refusées : ${slips} sur ${tried} ; ${Math.round(performance.now() - t0)} ms`);
check(slips < tried * 0.03, "trop de fautes de frappe refusées");
console.log(bad ? `${bad} erreur(s)` : `Réponses écrites : tout est bon (${T.length} cas, ${names.length} noms).`);
process.exit(bad ? 1 : 0);
