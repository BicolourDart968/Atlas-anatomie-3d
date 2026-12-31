// Contrôle du chrono de « Nommer », environ 30 secondes :
//   node outils/chrono-test.mjs     captures dans outils/captures/chrono
// Réglage gardé après rechargement ; temps écoulé = réponse fausse, bonne réponse montrée, question suivante ; une réponse, « Passer » et
// « Quitter » arrêtent le chrono ; ni « Localiser » ni le réglage « Sans » n'en ont un.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, ".."), OUT = path.join(HERE, "captures", "chrono");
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
  const running = () => page.isVisible("#quizClock");
  const start = async (mode) => {
    if (!(await page.isVisible("#quizMenu"))) await page.click("#btnQuiz");
    if (await page.isVisible("#coFree")) await page.click("#coFree");
    await page.click(`#quizMenu [data-mode="${mode}"]`);
    await page.waitForSelector("#quiz", { state: "visible" });
  };
  await page.goto(`http://127.0.0.1:${server.address().port}/#fluide`);
  await ready();

  await start("name");
  check(!(await running()), `${name} : chrono présent sans réglage`);
  await page.click("#modeQuit");

  await page.click("#btnQuiz");
  await page.click("#coFree");
  await page.click('#qClock [data-s="5"]');
  await page.locator("#qClock").scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(OUT, `${name}-reglage.png`) });
  await page.reload();
  await ready();
  check((await page.getAttribute('#qClock [data-s="5"]', "aria-pressed")) === "true", `${name} : réglage perdu au rechargement`);

  await start("find");
  check(!(await running()), `${name} : chrono dans Localiser`);
  await page.click("#modeQuit");

  // Temps écoulé.
  await start("name");
  const t0 = Date.now();
  check(await running(), `${name} : pas de chrono dans Nommer`);
  await page.waitForTimeout(2000);
  const top = () => page.evaluate(() => document.querySelector("#quizPrompt").offsetTop), withBar = await top();
  await page.screenshot({ path: path.join(OUT, `${name}-question.png`) });
  await page.waitForFunction(() => atlas.quiz.lock);
  const took = Date.now() - t0;
  check((await top()) === withBar, `${name} : le panneau bouge quand le chrono disparaît`);
  check(took > 4300 && took < 9000, `${name} : 5 s annoncées, ${took} ms`);
  const after = await page.evaluate(() => ({ s: atlas.quiz.score, t: atlas.quiz.total, ok: document.querySelectorAll("#quizChoices .ok").length, bad: document.querySelectorAll("#quizChoices .bad").length }));
  check(after.s === 0 && after.t === 1 && after.ok === 1 && after.bad === 0, `${name} : temps écoulé, ${JSON.stringify(after)}`);
  await page.screenshot({ path: path.join(OUT, `${name}-ecoule.png`) });
  await page.waitForFunction(() => !atlas.quiz.lock);
  check(await running(), `${name} : pas de chrono à la question suivante`);

  // « Passer » : le temps repart de zéro, et la question passée ne compte qu'une fois.
  await page.waitForTimeout(2500);
  await page.click("#qSkip");
  await page.waitForTimeout(3200);
  check(await page.evaluate(() => !atlas.quiz.lock && atlas.quiz.total === 2), `${name} : le temps ne repart pas après « Passer »`);

  // Une réponse arrête le chrono.
  await page.click("#quizChoices .btn");
  await page.waitForTimeout(300);
  check(!(await running()) && (await page.evaluate(() => atlas.quiz.total)) === 3, `${name} : le chrono continue après une réponse`);
  await page.click("#modeQuit");
  await page.waitForTimeout(6000);
  check(await page.evaluate(() => !atlas.quiz.on && atlas.quiz.total === 3), `${name} : le chrono continue après « Quitter »`);
}
await Promise.all([["telephone", { width: 390, height: 844 }], ["bureau", { width: 1440, height: 900 }]].map((v) => run(v).catch((e) => errors.push(`${v[0]} : ${e.message}`))));
await browser.close();
server.close();
console.log(errors.length ? errors.join("\n") + `\n${errors.length} erreur(s)` : "Chrono : tout est bon.");
process.exit(errors.length ? 1 : 0);
