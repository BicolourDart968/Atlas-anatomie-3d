// Contrôle de l'examen de TP chronométré et de data/stations.json, environ 1 minute (carte graphique) :
//   node outils/examen-chrono-test.mjs     captures dans outils/captures/examen
// Fichier : chaque station a sa question, sa réponse et ses groupes ; chaque nom accepté l'est vraiment ; la question ne donne pas le nom.
// Navigateur : dix stations, une épingle à la fois, passage automatique à la fin du temps, correction, points, puis retour à l'entraînement.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launch, sansDessin } from "./navigateur.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, ".."), OUT = path.join(HERE, "captures", "examen");
const errors = [], check = (ok, what) => ok || errors.push(what);
if (!fs.existsSync(path.join(ROOT, "data", "stations.json"))) { console.log("Pas de data/stations.json : l'examen chronométré n'est pas proposé, rien à contrôler."); process.exit(0); }
const bank = JSON.parse(fs.readFileSync(path.join(ROOT, "data", "stations.json"), "utf8"));
for (const s of bank) {
  check(/^[sit]$/.test(s.z) && s.q && s.a && /^[1-5]*a?$/.test(s.g) && s.g, `station incomplète : ${s.q}`);
  check(!s.s || (s.p?.length === 3 && s.d?.length === 3), `station sans épingle : ${s.s}`);
}
for (const z of "sit") {
  const l = bank.filter((s) => s.z === z);
  check(new Set(l.filter((s) => s.s).map((s) => s.s)).size >= 8 && l.filter((s) => !s.s).length >= 2, `trop peu de stations : ${z}`);
}
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".wasm": "application/wasm" };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(ROOT, p), (e, b) => (e ? r.writeHead(404).end() : r.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" }).end(b)));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
fs.mkdirSync(OUT, { recursive: true });
const browser = await launch();

async function run([name, viewport]) {
  const page = await (await browser.newContext({ viewport, serviceWorkers: "block", hasTouch: name === "telephone", reducedMotion: "reduce" })).newPage();
  page.setDefaultTimeout(120000);
  page.on("pageerror", (e) => errors.push(`${name} : ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`${name} : ${m.text()}`));
  const shot = (what) => page.screenshot({ path: path.join(OUT, `${name}-chrono-${what}.png`) }), text = (s) => page.textContent(s);
  await page.goto(`http://127.0.0.1:${server.address().port}/#fluide`);
  await page.waitForFunction(() => window.atlas?.SYS?.some((l) => l.key === "skeletal" && l.state === "on"));
  await sansDessin(page);
  await page.click("#btnQuiz");
  await page.click('#ueTabs [data-ue="1"]'), await page.click('[data-cours="tp"]'); await page.click("#btnExam");
  check(await page.isVisible("#exRegion") && !(await page.isVisible("#exZone")), `${name} : l'entraînement doit être le réglage de départ`);
  await page.click('#exMode [data-m="1"]');
  check(await page.isVisible("#exZone") && !(await page.isVisible("#exRegion")), `${name} : réglages du mode Examen`);
  await shot("menu");
  // Temps avancé à la main : t0 s'ajoute à performance.now.
  await page.evaluate(() => { const now = performance.now.bind(performance); window.skip = 0; performance.now = () => now() + window.skip; });
  await page.click("#exStart");
  await page.waitForFunction(() => atlas.exam.timed && !document.querySelector("#exam").hidden);
  if (name === "bureau") {
    const bad = await page.evaluate((bank) => {
      const fold = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), out = [];
      for (const s of bank) {
        if (!s.s) continue;
        const st = atlas.S.find((x) => x.id === s.s);
        if (!st) { out.push(`${s.s} absent`); continue; }
        const list = s.repere ? s.noms : [atlas.names[st.n][1], ...(s.noms || [])];
        for (const n of list) {
          if (!atlas.stationGrade(n, { ...s, st })) out.push(`« ${n} » refusé`);
          if (fold(s.q).includes(fold(n))) out.push(`la question donne le nom : ${s.q}`);
        }
        if (atlas.stationGrade("nerf inconnu", { ...s, st })) out.push(`réponse fausse acceptée : ${s.s}`);
      }
      return out;
    }, bank);
    check(!bad.length, bad.join("\n"));
  }
  const list = await page.evaluate(() => atlas.exam.list.map((s) => ({ s: s.s, nom: s.s && (s.repere ? s.noms[0] : atlas.names[s.st.n][1]) })));
  check(list.length === 10 && list.filter((s) => s.s).length === 8 && new Set(list.map((s) => s.s)).size === 9, `${name} : tirage ${JSON.stringify(list)}`);
  let good = 0;
  for (let i = 0; i < 10; i++) {
    await page.waitForFunction((i) => atlas.exam.cur === i, i);
    const s = list[i];
    check((await page.locator("#pins .pin").count()) === (s.s ? 1 : 0), `${name} : station ${i + 1}, nombre d'épingles`);
    check((await page.isVisible("#exAns")) === !!s.s && (await page.inputValue("#exAns2")) === "", `${name} : station ${i + 1}, champs`);
    // Station 1 : toute la banque vient d'être contrôlée pendant que le chrono tourne, ce qui peut dépasser 10 s en rendu logiciel.
    check(new RegExp(`Station ${i + 1} sur 10 · (2:00|1:${i ? 5 : "\\d"}\\d)`).test(await text("#examCount")), `${name} : compteur « ${await text("#examCount")} »`);
    if (i === 0) check(!(await page.isVisible("#exPrev")) && !(await page.isVisible("#exHint")), `${name} : retour en arrière ou aide visible`);
    if (s.s && i < 6) (await page.fill("#exAns", s.nom), good++);
    if (i < 5) await page.fill("#exAns2", "une réponse");
    if (i === 1) (await page.waitForTimeout(700), await shot("station"));
    // Une station sur deux se termine par la fin du temps.
    if (i % 2) await page.evaluate(() => (window.skip += 125000));
    else await page.click("#exNext");
  }
  await page.waitForSelector("#examRes .station");
  await page.waitForTimeout(700);
  await shot("correction");
  const wait = `Note provisoire : ${String(good / 2).replace(".", ",")} / 10 · 5 à juger`;
  check((await text("#examCount")) === wait, `${name} : « ${await text("#examCount")} », attendu « ${wait} »`);
  let sum = good / 2;
  for (let i = 0; i < 5; i++) {
    await page.locator("#examRes .station").nth(i).locator(".marks button").first().click();
    sum += list[i].s ? 0.5 : 1;
  }
  check((await text("#examCount")) === `Note : ${String(sum).replace(".", ",")} / 10`, `${name} : note finale « ${await text("#examCount")} », attendu ${sum}`);
  await page.locator("#examRes .station").nth(list.findIndex((s) => s.s)).locator(".what").click();
  check((await page.locator("#pins .pin").count()) === 1, `${name} : revoir une station`);
  // La sortie rend le panneau à l'entraînement.
  const marks = await page.evaluate(() => JSON.parse(localStorage.getItem("atlas-suivi")).e);
  check(marks.length === 1 && marks[0][3] === sum && marks[0][4] === 10, `${name} : note gardée ${JSON.stringify(marks)}, attendu une seule, ${sum}`);
  await page.click('#examRes button:text-is("Quitter")');
  await page.click("#btnQuiz");
  await page.click('#ueTabs [data-ue="1"]'), await page.click('[data-cours="tp"]'); await page.click("#btnExam");
  await page.click('#exMode [data-m="0"]');
  await page.click("#exStart");
  await page.waitForFunction(() => document.querySelectorAll("#pins .pin").length > 2);
  check(await page.isVisible("#exPrev") && await page.isVisible("#exEnd") && !(await page.isVisible("#exAns2")) && !(await page.isVisible("#examClock")), `${name} : panneau d'entraînement après un examen`);
  await page.click("#exEnd");
  check(/^Note : \d+ \/ \d+$/.test(await text("#examCount")), `${name} : correction de l'entraînement`);
}
await Promise.all([["telephone", { width: 390, height: 844 }], ["bureau", { width: 1440, height: 900 }]].map((v) => run(v).catch((e) => errors.push(`${v[0]} : ${e.message}`))));
await browser.close();
server.close();
console.log(errors.length ? errors.join("\n") + `\n${errors.length} erreur(s)` : `Examen chronométré : tout est bon (${bank.length} stations).`);
process.exit(errors.length ? 1 : 0);
