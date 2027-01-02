// Contrôle de ce qui protège l'étudiant, environ 40 s, carte graphique :
//   node outils/retour-test.mjs
// « Retour » ferme ce qui est ouvert, un examen commencé demande confirmation, un double appui ne répond pas à la question d'après, un nom
// manqué à l'examen passe dans « À revoir », un démarrage raté et une vue 3D perdue se disent. Captures dans outils/captures/retour.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launch } from "./navigateur.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, ".."), OUT = path.join(HERE, "captures", "retour");
const errors = [], check = (ok, what) => ok || errors.push(what);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".wasm": "application/wasm", ".woff2": "font/woff2" };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(ROOT, p), (e, b) => (e ? r.writeHead(404).end() : r.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" }).end(b)));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
fs.mkdirSync(OUT, { recursive: true });
const HOME = `http://127.0.0.1:${server.address().port}/`;
const browser = await launch();
async function tab() {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: "block" })).newPage();
  page.setDefaultTimeout(120000);
  return page;
}
const ready = (page) => page.waitForFunction(() => window.atlas?.SYS?.some((l) => l.key === "skeletal" && l.state === "on"));
const hidden = (page, q) => page.$eval(q, (e) => e.hidden);
// Pas page.goBack : il attend un chargement, et la page ne change pas.
const back = async (page) => { await page.evaluate(() => history.back()); await page.waitForTimeout(350); };

async function retour() {
  const page = await tab(), asked = [];
  page.on("dialog", (d) => { asked.push(d.message()); return d.dismiss(); });
  page.on("pageerror", (e) => errors.push(`retour : ${e.message}`));
  await page.goto("about:blank");
  await page.goto(HOME + "#fluide");
  await ready(page);
  await page.click("#btnQuiz");
  await page.click('#ueTabs [data-ue="1"]'), await page.click('[data-cours="tp"]');
  await page.click("#btnExam");
  await back(page);
  check((await page.$eval("#quizMenu", (e) => e.dataset.tab)) === "cours" && !(await hidden(page, "#quizMenu")), "Retour depuis les réglages de l'examen : la page de la matière était attendue");
  await back(page);
  await back(page);
  check(await hidden(page, "#quizMenu"), "Retour ne ferme pas le menu Réviser");
  await page.evaluate(() => atlas.select(atlas.S.find((s) => s.id === "Humerus.l")));
  await page.waitForTimeout(300);
  await back(page);
  check(await hidden(page, "#sheet"), "Retour ne ferme pas la fiche");
  await page.click("#mMotion");
  await page.waitForFunction(() => !document.querySelector("#motion").hidden);
  await page.waitForTimeout(300);
  await back(page);
  check(await hidden(page, "#motion"), "Retour ne quitte pas le mode Mouvement");

  // Examen : confirmation, réponse gardée si l'on reste, révision.
  await page.click("#btnQuiz");
  await page.click('#ueTabs [data-ue="1"]'), await page.click('[data-cours="tp"]');
  await page.click("#btnExam");
  await page.selectOption("#exRegion", "cuisse");
  await page.click("#exStart");
  await page.waitForFunction(() => document.querySelectorAll("#pins .pin").length > 2);
  await page.fill("#exAns", "nerf inconnu");
  asked.length = 0;
  await back(page);
  check(asked.length === 1 && !(await hidden(page, "#exam")), "Retour pendant l'examen : confirmation attendue, et l'examen reste");
  check((await page.inputValue("#exAns")) === "nerf inconnu", "la réponse tapée est perdue");
  await back(page);
  check(asked.length === 2, "un second Retour ne demande plus rien");
  await page.click("#exEnd");
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(OUT, "correction.png") });
  check((await page.$eval("#examRes", (e) => e.scrollTop)) === 0, "la correction ne s'ouvre pas en haut");
  const stored = () => page.evaluate(() => ({
    cards: Object.keys(JSON.parse(localStorage.getItem("atlas-revision") || '{"s":{}}').s).length,
    tp: Object.values(JSON.parse(localStorage.getItem("atlas-suivi")).j)[0].tp,
    pins: atlas.exam.pins.length,
  }));
  let s = await stored();
  check(s.cards === s.pins && s.tp[0] === s.pins && s.tp[1] === 0, `révision après l'examen : ${JSON.stringify(s)}`);
  await page.locator("#examRes .verdict").first().click();
  s = await stored();
  check(s.tp[0] === s.pins && s.tp[1] === 1, `statistiques après une correction rectifiée : ${JSON.stringify(s)}`);
  asked.length = 0;
  await page.click('#examRes button:text-is("Quitter")');
  await page.waitForTimeout(700);
  check(!asked.length && (await page.$eval("body", (e) => e.dataset.mode)) === "explore", "sortie de l'examen corrigé");

  // Rien d'ouvert : Retour quitte l'atlas, comme partout.
  await page.evaluate(() => document.querySelector("#sClose").click());
  await page.waitForTimeout(700);
  await page.evaluate(() => history.back()).catch(() => {});
  await page.waitForURL((u) => !u.href.startsWith(HOME), { timeout: 10000 }).catch(() => {});
  check(!page.url().startsWith(HOME), "Retour ne quitte plus l'atlas quand rien n'est ouvert");
}

async function doubleAppui() {
  const page = await tab();
  page.on("pageerror", (e) => errors.push(`double appui : ${e.message}`));
  await page.goto(HOME + "#fluide");
  await ready(page);
  await page.evaluate(() => atlas.startQuiz("name"));
  await page.waitForSelector("#quizChoices .btn");
  // « Passer » deux fois au même endroit : une seule question passée. Plus tard : comptée.
  const total = () => page.evaluate(() => atlas.quiz.total);
  // Sans dessin : en rendu logiciel, une image lente écarterait les deux appuis de plus que le délai d'un double appui (700 ms).
  await page.evaluate(() => { window.requestAnimationFrame = () => 0; });
  const b = await page.locator("#qSkip").boundingBox(), x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.mouse.click(x, y);
  await page.waitForTimeout(120);
  await page.mouse.click(x, y);
  check((await total()) === 1, `double appui : ${await total()} questions passées au lieu d'une`);
  await page.waitForTimeout(900);
  await page.locator("#qSkip").click();
  check((await total()) === 2, "un second appui voulu ne compte pas");
}

async function pannes() {
  const blocked = [["three", /three\.bundle\.js/], ["squelette", /skeletal\.bin/], ["index", /data\/index\.json/]];
  const said = (page) => page.waitForFunction(() => !document.querySelector("#fatal").hidden, null, { timeout: 20000 });
  await Promise.all(blocked.map(async ([name, what]) => {
    const page = await tab();
    await page.route(what, (r) => r.abort());
    await page.goto(HOME + "#fluide");
    await said(page).catch(() => errors.push(`${name} bloqué : aucun message`));
    if (name === "squelette") await page.screenshot({ path: path.join(OUT, "panne.png") });
    check((await page.$$("#fatal .btn")).length === 1, `${name} bloqué : pas de bouton « Recharger »`);
  }));
  const page = await tab();
  await page.goto(HOME + "#fluide");
  await ready(page);
  await page.evaluate(() => { window.lose = atlas.renderer.getContext().getExtension("WEBGL_lose_context"); lose.loseContext(); });
  await said(page).catch(() => errors.push("vue 3D perdue : aucun message"));
  await page.evaluate(() => lose.restoreContext());
  await page.waitForFunction(() => document.querySelector("#fatal").hidden, null, { timeout: 5000 }).catch(() => errors.push("vue 3D revenue : le message reste"));
}

await Promise.all([retour, doubleAppui, pannes].map((f) => f().catch((e) => errors.push(`${f.name} : ${e.message}`))));
await browser.close();
server.close();
console.log(errors.length ? errors.join("\n") + `\n${errors.length} erreur(s)` : "Retour, double appui, révision après l'examen, pannes : tout est bon.");
process.exit(errors.length ? 1 : 0);
