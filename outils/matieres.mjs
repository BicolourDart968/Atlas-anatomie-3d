// Range les chapitres de data/cours.json par matière des deux cours d'anatomie de l'UCLouvain, et chaque structure des systèmes qui n'ont pas
// de chapitre par région (nerfs, vaisseaux, viscères) dans une région du corps. Écrit les clés « ues », « matieres » et « regions » du fichier.
//   node outils/matieres.mjs          écrit
//   node outils/matieres.mjs --voir   écrit, et liste les structures par région, à relire
//   node outils/matieres.mjs --check  échoue si le fichier n'est pas à jour
// Cours officiels : https://uclouvain.be/cours-2026-wmds1103 et https://uclouvain.be/cours-2026-wmds1258.
// À relancer après outils/themes.cjs, un chapitre, un cas, une coupe ou un QCM ajouté ; puis node outils/versions.mjs.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const data = path.join(path.dirname(fileURLToPath(import.meta.url)), "../data"), read = (f) => fs.readFileSync(path.join(data, f), "utf8");
// Coupes à dessiner et stations de l'examen chronométré : leur entrée du menu n'est là que si leur fichier l'est.
const has = (f) => fs.existsSync(path.join(data, f)), COUPES = has("topo.json"), STATIONS = has("stations.json");
const before = read("cours.json"), cours = JSON.parse(before), cases = JSON.parse(read("cas.json")), count = { cas: (m) => cases.filter((c) => !m.cas || c.theme === m.cas).length, coupes: () => JSON.parse(read("topo.json")).coupes.length, qcm: () => JSON.parse(read("qcm.json")).questions.length };
// QCM repris d'annales (leur « ref » le dit) : le réglage « Questions d'annales » du menu les cache.
const ANNALES = JSON.parse(read("qcm.json")).questions.filter((q) => /annales|tutorat/i.test(q.ref)).length;

const UES = [
  { code: "WMDS1103", an: "Bac 1", t: "Anatomie générale et fonctionnelle" },
  { code: "WMDS1258", an: "Bac 2", t: "Anatomie topologique et clinique" },
];
// ch : début du titre des chapitres. par : ce que sont ces chapitres (régions, parties du système, leçons). reg : aussi rangée par région.
// ex : exercices en plus de Localiser et Nommer. nb : nombre d'exercices, qui font la maîtrise quand la matière n'a pas de chapitre.
const MATIERES = [
  { id: "os", ue: 0, t: "Ostéologie", ch: ["Ostéologie"], par: "Par région", ex: [] },
  { id: "art", ue: 0, t: "Arthrologie", ch: ["Arthrologie"], par: "Par région", ex: [] },
  { id: "myo", ue: 0, t: "Myologie", ch: ["Myologie"], par: "Par région", ex: ["fiche", "motion"] },
  { id: "ner", ue: 0, t: "Système nerveux", ch: ["Neurologie"], par: "Par partie du système", reg: 1, ex: [] },
  { id: "vai", ue: 0, t: "Cœur et vaisseaux", ch: ["Cœur", "Artères", "Veines", "Lymphatique"], par: "Par partie du système", reg: 1, ex: [] },
  { id: "vis", ue: 0, t: "Viscères", ch: ["Appareil"], par: "Par appareil", reg: 1, ex: [] },
  { id: "neu", ue: 1, t: "Neuroanatomie", ch: ["Cours "], par: "Par leçon", ex: ["study", ...(has("muettes.json") ? ["muettes"] : []), "qcm", "cas"], cas: "tete-cou-neuro", nb: ["qcm", "cas"], ...(ANNALES && { annales: ANNALES }) },
  { id: "tp", ue: 1, t: "Dissections", ch: ["Membre pelvien", "Membre thoracique", "Examen de surface"], par: "Par abord", ex: ["fiche", "exam", ...(STATIONS ? ["stations"] : [])] },
  ...(COUPES ? [{ id: "topo", ue: 1, t: "Coupes à dessiner", ch: [], par: "", ex: ["coupes"], nb: ["coupes"] }] : []),
  { id: "cas", ue: 1, t: "Cas cliniques", ch: [], par: "", ex: ["cas"], nb: ["cas"] },
];

// Région d'une structure : la première règle qui va ; sinon celle qui termine la liste de son chapitre. t tête et cou, r tronc, s et i membres.
const LOWER = /tibial|femoral|dorsalis pedis|fibular|plantar|poplit|saphenous|sural|clunial|gluteal|obturator|sciatic|of foot|piriformis|quadratus femoris|inguinal nodes|superficial circumflex iliac/i;
const REGIONS = {
  "Neurologie · système nerveux central": [["r", /spinal|cauda equina|central canal/i], ["t"]],
  "Neurologie · nerfs spinaux et plexus": [
    ["r", /genit|spinal|cauda equina|intercostal|iliohypo|ilio-ing|perineal|pudendal|phrenic/i],
    ["t", /auricular|occipital|supraclavicular|transverse cervical/i], ["i", LOWER], ["s"]],
  "Neurologie · nerfs crâniens et système autonome": [["r", /sympathetic|splanchnic|coeliac/i], ["t"]],
  "Cœur": [["r"]],
  "Artères": [
    ["i", LOWER],
    ["t", /carotid|cerebral|communicating|basilar|vertebral|cervical|pharyngeal|facial|temporal|thyroid|lingual|maxillary|meningeal|occipital|ophthalmic|auricular/i],
    ["s", /axillary|humeral|circumflex scapular|interosseous|palmar|metacarpal|pollicis|brachial|radial|ulnar|subscapular|suprascapular|acromial|thoracodorsal|lateral thoracic|subclavian/i], ["r"]],
  "Veines": [
    ["i", LOWER], ["t", /jugular|facial|(cavernous|sagittal|sigmoid|straight|transverse) sinus/i],
    ["r", /brachiocephalic/i], ["s", /axillary|basilic|brachial|cephalic|of hand|cubital|radial|ulnar|subclavian/i], ["r"]],
  "Lymphatique": [
    ["i", LOWER], ["s", /axillary|brachial nodes|cubital/i],
    ["t", /cervical|jugulodigastric|mastoid|occipital|tonsil|submandibular|submental|supraclavicular/i], ["r"]],
  "Appareil respiratoire": [["t", /arytenoid|cricoid|epiglottis|pharynx|nasal|thyroid|ligament/i], ["r"]],
  "Appareil digestif": [["t", /gingiva|pharynx|parotid|palat|sublingual|submandibular|tongue/i], ["r"]],
  "Appareil urogénital": [["r"]],
};

const fail = (m) => { console.error(m); process.exit(1); }, titles = cours.themes.map((t) => t.t);
if (new Set(titles).size !== titles.length) fail("Deux chapitres ont le même titre.");
const taken = new Set(), regions = {};
cours.ues = UES;
cours.matieres = MATIERES.map(({ ch, nb, ...m }) => {
  const list = titles.filter((t) => ch.some((c) => t.startsWith(c)));
  for (const t of list) taken.has(t) ? fail(`Chapitre dans deux matières : ${t}`) : taken.add(t);
  for (const t of m.reg ? list : []) {
    const rules = REGIONS[t] || fail(`Pas de règle de région pour : ${t}`);
    // Une structure de deux chapitres garde la région du premier.
    for (const n of cours.themes[titles.indexOf(t)].n) regions[n] ||= rules.find(([, re]) => !re || re.test(n))[0];
  }
  return { ...m, ch: list, ...(nb && { nb: Object.fromEntries(nb.map((k) => [k, count[k](m)])) }) };
});
for (const t of titles) taken.has(t) || fail(`Chapitre sans matière : ${t}`);
cours.regions = regions;
const after = JSON.stringify(cours);
if (process.argv.includes("--check")) {
  if (after !== before.trim()) fail("data/cours.json n'est pas à jour : node outils/matieres.mjs");
  console.log("Matières : à jour.");
} else {
  fs.writeFileSync(path.join(data, "cours.json"), after);
  for (const m of cours.matieres) console.log(m.id.padEnd(5), m.t, "·", m.ch.length, "chapitres");
  if (process.argv.includes("--voir"))
    for (const t of Object.keys(REGIONS)) for (const r of "trsi") {
      const l = cours.themes[titles.indexOf(t)].n.filter((n) => regions[n] === r);
      if (l.length) console.log(`\n${t} [${r}] ${l.join("; ")}`);
    }
}
