// Contrôle de la recherche, environ 1 minute, carte graphique :
//   node outils/recherche-test.mjs     captures dans outils/captures/recherche
// Chaque recherche trouve sa structure parmi ses premiers résultats ; les organes absents sont dits absents ; data/recherche.json ne cite que
// des structures qui existent ; une région s'ouvre, montre son contenu et le cadre.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, ".."), OUT = path.join(HERE, "captures", "recherche");
const errors = [], check = (ok, what) => ok || errors.push(what);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".wasm": "application/wasm" };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(ROOT, p), (e, b) => (e ? r.writeHead(404).end() : r.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" }).end(b)));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
fs.mkdirSync(OUT, { recursive: true });

// Recherches | nom affiché attendu, premier résultat (ou, après « ~ », parmi les cinq premiers).
const LIST = `
femur, FÉMUR, os de la cuisse, humérsu>Humérus, humerus>Humérus | Fémur
omoplate, scapula | Scapula
péroné, perone, fibula | Fibula
cubitus, ulna | Ulna
rotule, patella, kneecap, rotlue | Patella
astragale, talus | Talus
calcanéum, os du talon | Calcaneus
os iliaque, os coxae | Os coxal
bicepts, biceps brachial | Muscle biceps brachial
deltoide, muscle deltoïde | Muscle deltoïde
grand pectoral | Muscle grand pectoral
m. grand fessier, grand fessier | Muscle grand fessier
ECOM, SCM, sterno-cléido-mastoïdien, sternocleidomastoidien | Muscle sternocléidomastoïdien
couturier, sartorius | Muscle sartorius
droit interne | Muscle gracile
long péronier latéral | Muscle long fibulaire
jambier antérieur | Muscle tibial antérieur
long supinateur | Muscle brachioradial
releveur de l'anus | Muscle élévateur de l'anus
jumeaux, triceps sural | ~Chef médial du gastrocnémien
quadriceps | ~Muscle droit fémoral
ischio-jambiers, loge postérieure de la cuisse | Compartiment postérieur de la cuisse
loge antérieure de la jambe | Compartiment antérieur de la jambe
loge péronière | Compartiment latéral de la jambe
LCA, ligament croisé antérieur | Ligament croisé antérieur
LCP | Ligament croisé postérieur
coxo-fémorale, hanche, articulation coxo-fémorale | Articulation coxofémorale
nerf crural | Nerf fémoral
grand sciatique, nerf sciatique | Nerf sciatique
sciatique poplité externe, SPE | Nerf fibulaire commun
pneumogastrique, nerf X, nerf vague | Nerf vague (X)
nerf VI | Nerf abducens (VI)
V3 | Nerf mandibulaire
n. médian | Nerf médian
a. fémorale | Artère fémorale
artère humérale | Artère brachiale
VCI | ~Veine cave inférieure (partie abdominale)
polygone de Willis | Cercle artériel du cerveau
trompe d'Eustache, trompe d’Eustache, tube auditif | Trompe auditive
conduit déférent, canal déférent | Canal déférent
cholédoque | Canal biliaire
cristallin | Cristallin
amygdale palatine | Tonsille palatine
pomme d'Adam | ~Proéminence laryngée
tubercule de Gerdy | Tubercule du tractus iliotibial
plexus lombaire | Plexus lombal
plexus sacré | Plexus sacral
D12, T12 | Vertèbre T12
L4 | Vertèbre L4
côte 5, 5e côte | Cinquième côte
5e métacarpien | Cinquième métacarpien
foie | Foie
rate | Rate
rein | Rein
atlas | Atlas (C1)
épaule | Épaule
artères de la jambe | Artères de la jambe
veines du bras | Veines du bras
nerfs de la main | Nerfs de la main
canal carpien | Canal carpien
canal de Guyon, loge de Guyon | Canal ulnaire (loge de Guyon)
tabatière anatomique | Tabatière anatomique
fosse axillaire, creux axillaire | Fosse axillaire (creux axillaire)
fosse cubitale | Fosse cubitale (pli du coude)
canal des adducteurs, hiatus de l'adducteur | Canal des adducteurs
canal inguinal, anneau inguinal profond | Canal inguinal
anneau fémoral | Anneau fémoral et lacune vasculaire
foramen infrapiriforme | Foramen infrapiriforme
foramen suprapiriforme | Foramen suprapiriforme
fosse ischio-anale, canal pudendal | Fosse ischio-anale et canal pudendal
espace axillaire latéral | Quadrilatère huméro-tricipital (espace axillaire latéral)
triangle omotricipital | Triangle omo-tricipital (espace axillaire médial)
foramen jugulaire | Foramen jugulaire
fissure orbitaire supérieure | Fissure orbitaire supérieure
sinus maxillaire | Sinus maxillaire
creux poplité | Creux poplité (fosse poplitée)
utérus, matrice | Utérus
utér, utérsu | ~Utérus
ovaire | Ovaire
vagin | Vagin
trompe utérine, trompe de Fallope | Trompes et ovaires (annexes)
vulve, clitoris | Vagin et vulve
ligament large | Ligament large de l'utérus
endomètre | Cavité utérine
col de l'utérus | Col de l'utérus
cul-de-sac de Douglas | Cul-de-sac recto-utérin (de Douglas)
bassin féminin, femme | Bassin féminin`
  .trim()
  .split("\n")
  .flatMap((l) => {
    const [asked, name] = l.split(" | ");
    return asked.split(", ").map((q) => (q.includes(">") ? q.split(">") : [q, name]));
  });
const FEMALE = ["glande mammaire", "sein"];
const NOTHING = ["zzzzz", "<script>alert(1)</script>", "(", "*", "\\", "😀", "...", "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"];

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true })).newPage();
page.setDefaultTimeout(60000);
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
await page.goto(`http://127.0.0.1:${server.address().port}/#fluide`);
await page.waitForFunction(() => window.atlas && atlas.SYS && atlas.SYS[0]?.state === "on");

// ---- Les mots de data/recherche.json, et les listes de recherches.
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data/recherche.json")));
const got = await page.evaluate(async ({ data, queries }) => {
  const s = atlas.search, before = performance.now();
  await s.load();
  const ready = performance.now() - before, have = new Set(s.entries.filter((e) => !e.place).map((e) => atlas.names[e.n][0]));
  const title = (x) => (x.a.place ? x.a.place.fr : atlas.names[x.a.n][1] || atlas.names[x.a.n][0]);
  let slow = 0;
  const run = (q) => { const t = performance.now(), r = s.find(q); slow = Math.max(slow, performance.now() - t); return { names: r.found.slice(0, 5).map(title), n: r.found.length, note: r.note, instead: r.instead }; };
  return {
    ready, unknown: Object.keys(data.mots).filter((e) => !have.has(e)),
    missing: data.lieux.flatMap((l) => [...l.n, ...(l.cadre || []), ...(l.relief ? [l.relief[0]] : [])].filter((e) => !s.names([e]).length).map((e) => `${l.fr} : ${e}`)),
    places: s.entries.filter((e) => e.place).map((e) => ({ fr: e.place.fr, n: e.count, relief: !!e.place.relief })),
    answers: queries.map(run), slow,
  };
}, { data, queries: [...LIST.map(([q]) => q), ...FEMALE, ...NOTHING] });
for (const e of got.unknown) check(false, `data/recherche.json, mots : « ${e} » n'est le nom de rien`);
for (const e of got.missing) check(false, `data/recherche.json, lieux : ${e}, structure inconnue`);
let good = 0;
LIST.forEach(([q, name], k) => {
  const r = got.answers[k], ok = name[0] === "~" ? r.names.includes(name.slice(1)) : r.names[0] === name;
  if (ok) good++;
  check(ok, `« ${q} » : ${r.names.slice(0, 3).join(" ; ") || "rien"} au lieu de ${name}`);
});
FEMALE.forEach((q, k) => check(/corps masculin/.test(got.answers[LIST.length + k].note), `« ${q} » : ne dit pas que l'organe est absent`));
NOTHING.forEach((q, k) => check(got.answers[LIST.length + FEMALE.length + k].n === 0, `« ${q} » trouve quelque chose`));
console.log(`${good} recherches sur ${LIST.length} trouvent leur structure ; ${FEMALE.length} organes absents ; ${got.places.length} régions ; prête en ${got.ready.toFixed(0)} ms, au plus ${got.slow.toFixed(0)} ms par recherche`);

// ---- Comme un étudiant : taper, toucher, regarder.
const shot = async (name) => { await page.waitForTimeout(2200); await page.screenshot({ path: path.join(OUT, `${name}.png`) }); };
const type = async (q) => { await page.click("#q"); await page.fill("#q", q); };
for (const [k, q] of ["deltoïde", "humérsu", "sein"].entries()) {
  await type(q);
  await shot(`${k + 1}-${["liste", "faute", "absent"][k]}`);
}
let shown = 0;
for (const p of got.places) {
  await type(p.fr);
  await page.locator("#results .res").first().click();
  try {
    await page.waitForFunction((fr) => document.querySelector("#sName").textContent === fr && !document.querySelector("#sheet").hidden, p.fr);
    if (p.relief) await page.waitForFunction(() => !document.querySelector("#mark").hidden);
    check((await page.locator("#sheetBody .gitem").count()) === p.n, `${p.fr} : la liste n'a pas ${p.n} structures`);
    // Le centre de l'image tombe sur la région : pas de cadrage à côté.
    if (!p.relief) {
      const near = await page.waitForFunction((fr) => {
        const e = atlas.search.entries.find((x) => x.place?.fr === fr), c = atlas.controls.target;
        return Math.min(...e.sts.filter((s) => s.box).map((s) => s.box.distanceToPoint(c))) < 0.02;
      }, p.fr, { timeout: 5000 }).catch(() => null);
      check(near, `${p.fr} : cadré à plus de 2 cm de son contenu`);
    }
    shown++;
  } catch { check(false, `${p.fr} : ne s'ouvre pas`); }
  if (["Canal carpien", "Artères de la jambe", "Creux poplité (fosse poplitée)", "Canal des adducteurs", "Fissure orbitaire supérieure", "Fosse ischio-anale et canal pudendal", "Tabatière anatomique"].includes(p.fr)) await shot("lieu-" + p.fr.normalize("NFD").replace(/[^a-z ]/gi, "").replace(/ /g, "-").toLowerCase());
}
console.log(`${shown} régions ouvertes sur ${got.places.length}`);
await browser.close();
server.close();
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("Recherche : tout est juste.");
