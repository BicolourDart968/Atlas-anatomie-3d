// Contrôle de l'examen de TP, environ 1 minute :
//   node outils/examen-test.mjs     captures dans outils/captures/examen
// Correction : une branche ou une partie prise pour une autre est fausse, une faute de frappe non. Nerfs : chaque tronc s'arrête où
// naissent ses branches, si bien qu'une épingle donne toujours le nom exact. Épingles : la pointe est sur la structure.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, ".."), OUT = path.join(HERE, "captures", "examen");
const errors = [], check = (ok, what) => ok || errors.push(what);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".wasm": "application/wasm" };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(ROOT, p), (e, b) => (e ? r.writeHead(404).end() : r.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" }).end(b)));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"] });

// [structure, réponse, attendu : "juste", "faux", ou le début du conseil]
const ANSWERS = [
  ["Anterior branch of obturator nerve.l", "Branche antérieure du nerf obturateur", "juste"],
  ["Anterior branch of obturator nerve.l", "rameau anterieur n. obturateur", "juste"],
  ["Anterior branch of obturator nerve.l", "branche antérieur du nerf obturatuer", "juste"],
  ["Anterior branch of obturator nerve.l", "branche postérieure du nerf obturateur", "Presque"],
  ["Anterior branch of obturator nerve.l", "nerf obturateur", "Incomplet"],
  ["Obturator nerve.l", "nerf obturateur", "juste"],
  ["Obturator nerve.l", "branche antérieure du nerf obturateur", "Presque"],
  ["Superficial branch of radial nerve.l", "nerf radial superficiel", "juste"],
  ["Superficial branch of radial nerve.l", "branche superficielle du radial", "juste"],
  ["Superficial branch of radial nerve.l", "branche profonde du nerf radial", "Presque"],
  ["Superficial branch of radial nerve.l", "nerf radial", "Incomplet"],
  ["Superficial branch of radial nerve.l", "branche superficielle du nerf ulnaire", "faux"],
  ["Deep branch of radial nerve.l", "branche profonde du nerf radial", "juste"],
  ["Deep fibular nerve.l", "nerf fibulaire superficiel", "Presque"],
  ["Median nerve.l", "nerf médian", "juste"],
  ["Median nerve.l", "nerf ulnaire", "faux"],
  ["Pectoralis minor muscle.l", "petit pectoral", "juste"],
  ["Pectoralis minor muscle.l", "grand pectoral", "Presque"],
  ["Sartorius muscle.l", "sartorius", "juste"],
  ["Vastus lateralis muscle.l", "nerf vaste latéral", "faux"],
  ["Superficial epigastric artery.l", "veine épigastrique superficielle", "faux"],
  ["Medial brachial cutaneous nerve.l", "nerf cutané médial", "Incomplet"],
  ["Medial brachial cutaneous nerve.l", "nerf cutané médial du bras", "juste"],
  ["Pisiform bone.l", "pisiforme", "juste"],
  ["Thoracodorsal nerve.l", "nerf thoraco-dorsal", "juste"],
];
// [tronc, branches nées de lui]. Le sciatique longe encore 33 mm la naissance de ses deux branches, à sa fourche : c'est le modèle.
const TRUNKS = [
  ["Obturator nerve", "Anterior branch of obturator nerve", "Posterior branch of obturator nerve"],
  ["Radial nerve", "Superficial branch of radial nerve", "Deep branch of radial nerve"],
  ["Ulnar nerve", "Superficial branch of ulnar nerve", "Deep branch of ulnar nerve"],
  ["Common fibular nerve", "Superficial fibular nerve", "Deep fibular nerve"],
  ["Sciatic nerve", "Tibial nerve", "Common fibular nerve"],
];

async function open(name, viewport) {
  const page = await (await browser.newContext({ viewport, serviceWorkers: "block", hasTouch: name === "telephone" })).newPage();
  page.setDefaultTimeout(40000);
  page.on("pageerror", (e) => errors.push(`${name} : ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`${name} : ${m.text()}`));
  await page.goto(`http://127.0.0.1:${server.address().port}/#fluide`);
  await page.waitForFunction(() => window.atlas && atlas.SYS && atlas.SYS.some((l) => l.key === "skeletal" && l.state === "on"));
  return page;
}
async function menu(page, region, view = "ant") {
  await page.click("#btnQuiz");
  await page.click('#ueTabs [data-ue="1"]'), await page.click('[data-cours="tp"]'); await page.click("#btnExam");
  await page.selectOption("#exRegion", region);
  await page.selectOption("#exView", view);
}
const begin = async (page) => {
  await page.click("#exStart");
  await page.waitForFunction(() => document.querySelectorAll("#pins .pin").length > 2);
  await page.waitForTimeout(1500);
};

async function run([name, viewport]) {
  const page = await open(name, viewport);
  if (name === "bureau") {
    for (const [id, text, want] of ANSWERS) {
      const got = await page.evaluate(([id, text]) => { const s = atlas.S.find((x) => x.id === id); return s ? atlas.grade(text, s) : "structure absente"; }, [id, text]);
      check(got.startsWith(want), `« ${text} » pour ${id} : ${got}, attendu ${want}`);
    }
  }
  if (name === "bureau") {
    // Aucun nom de nerf n'est accepté pour un autre.
    const mixed = await page.evaluate(() => {
      const one = new Map();
      for (const s of atlas.S) if (/^nervous$/.test(atlas.SYS[s.sys].key) && !one.has(s.n)) one.set(s.n, s);
      const all = [...one.values()], fr = (s) => atlas.names[s.n][1], out = [];
      for (const a of all) for (const b of all) if (a !== b && /nerf|branche/i.test(fr(a)) && /nerf|branche/i.test(fr(b)) && fr(a) && fr(a) !== fr(b) && atlas.grade(fr(a), b) === "juste") out.push(`${fr(a)} → ${fr(b)}`);
      return out;
    });
    check(!mixed.length, `noms acceptés pour un voisin : ${mixed.join(" ; ")}`);
  }
  await menu(page, "cuisse");
  await begin(page);
  await page.screenshot({ path: path.join(OUT, `${name}-entrainement.png`) });
  // Le point, au pixel près là où se projette la place choisie ; rien devant lui ; et les numéros ne se chevauchent pas.
  const look = () => page.evaluate(() => {
    const c = document.querySelector("#view").getBoundingClientRect(), mid = (r) => [(r.left + r.right) / 2, (r.top + r.bottom) / 2], pins = atlas.exam.pins.filter((p) => !p.el.hidden);
    const panel = document.querySelector("#exam").getBoundingClientRect(), labels = pins.map((p) => p.el.getBoundingClientRect());
    return {
      off: Math.max(...pins.map((p) => {
        const v = p.p.clone().project(atlas.camera), [x, y] = mid(p.dot.getBoundingClientRect());
        return Math.hypot(x - c.left - ((v.x + 1) / 2) * c.width, y - c.top - ((1 - v.y) / 2) * c.height);
      })),
      hidden: pins.filter((p) => p.away).map((p) => p.st.id),
      over: labels.some((a, i) => labels.some((b, k) => k > i && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)),
      under: labels.some((a) => a.left < panel.right && panel.left < a.right && a.top < panel.bottom && panel.top < a.bottom),
      out: labels.some((a) => a.left < 0 || a.top < 0 || a.right > innerWidth || a.bottom > innerHeight),
      count: pins.length,
    };
  });
  // Le vol de la caméra suit les images : en rendu logiciel il dure plus que son temps.
  const landed = (want) => page.waitForFunction((want) => { const d = atlas.camera.position.distanceTo(atlas.exam.pins[atlas.exam.cur].p), still = d === window.lastFar ? ++window.lastSame : (window.lastSame = 0); window.lastFar = d; return still > 6 && (!want || d < want); }, want, { polling: 400, timeout: 20000 }).catch(() => {});
  await landed();
  await page.waitForTimeout(600);
  const wide = await look();
  check(wide.count > 2 && wide.off < 1.5, `${name} : point à ${wide.off.toFixed(1)} px de la structure (${wide.count} épingles)`);
  check(!wide.hidden.length, `${name} : point caché par autre chose : ${wide.hidden.join(", ")}`);
  check(!wide.over && !wide.under && !wide.out, `${name} : numéros superposés, sous le panneau ou hors de l'écran (${JSON.stringify(wide)})`);
  // « Voir de près » va à l'épingle en cours, puis revient.
  const far = () => page.evaluate(() => atlas.camera.position.distanceTo(atlas.exam.pins[atlas.exam.cur].p));
  const before = await far();
  await page.click("#exNear");
  await landed(before * 0.6);
  const near = await far();
  await page.screenshot({ path: path.join(OUT, `${name}-de-pres.png`) });
  check(near < before * 0.6 && (await look()).off < 1.5, `${name} : « Voir de près » : ${before.toFixed(2)} m, puis ${near.toFixed(2)} m`);
  await page.click("#exNear");
  await page.waitForFunction((b) => Math.abs(atlas.camera.position.distanceTo(atlas.exam.pins[atlas.exam.cur].p) - b) < 0.01, before, { timeout: 20000 }).catch(() => {});
  check(Math.abs((await far()) - before) < 0.02, `${name} : « Voir la région » ne revient pas (${(await far()).toFixed(2)} m, ${before.toFixed(2)} au départ)`);
  if (name === "bureau") {
    const ends = await page.evaluate((trunks) => trunks.flatMap(([trunk, ...branches]) => ["l", "r"].map((side) => {
      const low = (id) => { const s = atlas.S.find((x) => x.id === id); let a = 9, b = -9; for (let v = s.v0; v < s.v1; v++) { const y = s.chunk.pos[v * 3 + 1]; a = Math.min(a, y); b = Math.max(b, y); } return [a, b]; };
      const end = low(`${trunk}.${side}`)[0], births = branches.map((b) => low(`${b}.${side}`)[1]);
      return [`${trunk}.${side}`, Math.max(...births) - end];
    })), TRUNKS);
    for (const [id, over] of ends) check(over < (id.startsWith("Sciatic") ? 0.035 : 0.02), `${id} se prolonge de ${(over * 1000).toFixed(0)} mm sous la naissance de ses branches`);
  }
  await page.fill("#exAns", "nerf inconnu");
  await page.click("#exEnd");
  await page.waitForTimeout(800);
  await page.screenshot({ path: path.join(OUT, `${name}-correction.png`) });
}
await Promise.all([["telephone", { width: 390, height: 844 }], ["bureau", { width: 1440, height: 900 }]].map((v) => run(v).catch((e) => errors.push(`${v[0]} : ${e.message}`))));
await browser.close();
server.close();
console.log(errors.length ? errors.join("\n") + `\n${errors.length} erreur(s)` : "Examen de TP : tout est bon.");
process.exit(errors.length ? 1 : 0);
