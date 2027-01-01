// Contrôle du bassin féminin, environ 40 secondes :
//   node outils/femme-test.mjs     captures dans outils/captures/femme, à regarder
// Ouverture, chaque thème, chaque coupe, quiz « Nommer » et « Localiser » limités au bassin, fiche (origine de la forme), recherche qui ouvre le
// mode, sortie par le bouton, par une structure du reste et par « Cerveau » ; rien de chargé avant l'ouverture, rien dans les quiz du reste.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, ".."), OUT = path.join(HERE, "captures", "femme");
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

async function run([name, viewport]) {
  const page = await (await browser.newContext({ viewport, serviceWorkers: "block", hasTouch: name === "telephone" })).newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", (e) => errors.push(`${name} : ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`${name} : ${m.text()}`));
  const ready = () => page.waitForFunction(() => window.atlas && atlas.SYS && atlas.SYS.some((l) => l.key === "skeletal" && l.state === "on"));
  const pressed = () => page.evaluate(() => document.querySelector("#tFemale").getAttribute("aria-pressed") === "true");
  const shot = async (n) => (await page.waitForTimeout(1200), page.screenshot({ path: path.join(OUT, `${name}-${n}.png`) }));
  const select = (id) => page.evaluate((x) => atlas.select(atlas.S.find((s) => s.id === x), { focus: true }), id);
  const loaded = () => page.waitForFunction(() => atlas.SYS.find((l) => l.key === "female").state === "on");
  await page.goto(`http://127.0.0.1:${server.address().port}/${name === "telephone" ? "#fluide" : "#detaille"}`);
  await ready();
  await page.waitForTimeout(1500);
  check(await page.evaluate(() => atlas.SYS.find((l) => l.key === "female").state === "off"), `${name} : couche chargée avant l'ouverture`);
  const bare = await page.evaluate(async () => {
    const [f, s, t] = await Promise.all(["data/femme.json", "data/fiches/femme.json", "data/femme-etude.json"].map((x) => fetch(x).then((r) => r.json())));
    const known = new Set(f.names.map((n) => n[0]));
    return { sheets: f.structs.map((x) => f.names[x[1]][0]).filter((n) => !s[n]?.s), from: f.structs.filter((x) => !f.sources[f.names[x[1]][0]]).length, unknown: Object.keys(s).filter((n) => !known.has(n)), themes: t.themes.length };
  });
  check(!bare.sheets.length && !bare.from && !bare.unknown.length, `${name} : fiches ou origines manquantes ${JSON.stringify(bare)}`);

  await page.click("#tFemale");
  await loaded();
  await page.waitForTimeout(1500);
  await shot("1-mode");
  for (let k = 0; k < bare.themes; k++) {
    await page.click("#tPelvis");
    await page.locator("#pelvisThemes button").nth(k).click();
    await page.waitForSelector("#sheet", { state: "visible" });
    await page.click("#sClose");
    await shot(`2-theme${k + 1}`);
  }
  await page.click("#tPelvis");
  await page.locator("#pelvisThemes button").nth(bare.themes).click();
  for (let k = 0; k < 3; k++) {
    await page.click("#tPelvis");
    await page.locator("#pelvisCuts button").nth(k).click();
    await page.waitForSelector("#cutBar", { state: "visible" });
    await shot(`3-coupe${k + 1}`);
    await page.click("#cutX");
  }
  await select("Ovary.l");
  await page.waitForFunction(() => /59 ans/.test(document.querySelector("#sheet").textContent) && /ovocytes/.test(document.querySelector("#sheet").textContent));
  await shot("4-ovaire");
  await page.evaluate(() => document.querySelector("#sClose").click());

  for (const k of [0, 1]) {
    await page.click("#tPelvis");
    await page.locator("#pelvisQuiz button").nth(k).click();
    await page.waitForSelector("#quiz", { state: "visible" });
    check(await page.evaluate(() => atlas.SYS[atlas.quiz.cur[0].sys].key === "female"), `${name} : question hors du bassin`);
    if (k) {
      await page.locator("#quizChoices .btn").first().click();
      check((await page.evaluate(() => atlas.quiz.total)) === 1, `${name} : réponse non comptée`);
    }
    await page.click("#modeQuit");
    await page.waitForTimeout(400);
    check(await pressed(), `${name} : le quiz du bassin ferme le mode`);
  }
  await page.click("#tFemale");
  await page.waitForTimeout(400);
  check(!(await pressed()) && (await page.evaluate(() => atlas.SYS.filter((l) => l.on).map((l) => l.key).join() === "skeletal")), `${name} : la sortie ne rend pas les couches`);

  await page.fill("#q", "utérus");
  await page.locator("#results .res").first().click();
  await page.waitForTimeout(1500);
  check(await pressed(), `${name} : « utérus » n'ouvre pas le mode`);
  await shot("5-uterus");
  await select("Femur.l");
  await page.waitForTimeout(800);
  check(!(await pressed()), `${name} : une structure du reste ne quitte pas le mode`);
  await page.evaluate(() => document.querySelector("#sClose").click());
  await page.click("#tFemale");
  await page.waitForTimeout(600);
  await page.evaluate(() => atlas.startQuiz("name"));
  await page.waitForTimeout(800);
  check(!(await pressed()) && (await page.evaluate(() => atlas.SYS[atlas.quiz.cur[0].sys].key !== "female")), `${name} : le quiz ordinaire interroge sur le bassin féminin`);
}
await Promise.all([["telephone", { width: 390, height: 844 }], ["bureau", { width: 1440, height: 900 }]].map((v) => run(v).catch((e) => errors.push(`${v[0]} : ${e.message}`))));
await browser.close();
server.close();
console.log(errors.length ? errors.join("\n") + `\n${errors.length} erreur(s)` : "Bassin féminin : tout est bon.");
process.exit(errors.length ? 1 : 0);
