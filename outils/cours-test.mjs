// Contrôle de « Réviser » par cours, du rapport et de « Ma progression », environ 40 secondes :
//   node outils/cours-test.mjs     captures dans outils/captures/cours
// Chaque matière s'ouvre avec ses exercices ; un quiz par région ne demande que cette région ; « Non maîtrisées » écarte ce qui est maîtrisé ;
// le rapport suit les réponses ; statistiques, export, effacement et import ; un ancien fichier d'export passe toujours.
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, ".."), OUT = path.join(HERE, "captures", "cours");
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

const cours = JSON.parse(fs.readFileSync(path.join(ROOT, "data/cours.json")));
const index = JSON.parse(fs.readFileSync(path.join(ROOT, "data/index.json")));
createRequire(import.meta.url)("../ajouts.js").mergeIndex(index, JSON.parse(fs.readFileSync(path.join(ROOT, "data/ajouts.json"))));
const names = index.names;

async function run([name, viewport]) {
  const page = await (await browser.newContext({ viewport, serviceWorkers: "block", hasTouch: name === "telephone", acceptDownloads: true })).newPage();
  page.setDefaultTimeout(30000);
  page.on("pageerror", (e) => errors.push(`${name} : ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`${name} : ${m.text()}`));
  page.on("dialog", (d) => d.accept());
  const shot = (f) => page.screenshot({ path: path.join(OUT, `${name}-${f}.png`) });
  const ready = () => page.waitForFunction(() => window.atlas && atlas.SYS && atlas.SYS.some((l) => l.key === "skeletal" && l.state === "on"));
  const text = (s) => page.textContent(s);
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4) / 864e5);
  // Tout l'os du membre supérieur maîtrisé sauf quatre ; du travail hier et avant-hier.
  const upper = cours.themes.find((t) => t.t === "Ostéologie · membre supérieur").n, left = upper.slice(0, 4);
  await page.addInitScript(([s, log]) => {
    if (localStorage.getItem("essai")) return;
    localStorage.setItem("essai", "1");
    localStorage.setItem("atlas-revision", s);
    localStorage.setItem("atlas-suivi", log);
  }, [JSON.stringify({ v: 1, s: Object.fromEntries(upper.slice(4).map((n) => [n, [4, day + 9]])) }),
    JSON.stringify({ j: { [day - 1]: { os: [20, 15] }, [day - 2]: { os: [10, 5] }, [day - 9]: { myo: [10, 4] } }, x: {}, e: [[Date.now() - 864e5, "Examen", "Tout le corps", 6.5, 10]] })]);
  await page.goto(`http://127.0.0.1:${server.address().port}/#fluide`);
  await ready();
  await page.click("#btnQuiz");
  await shot("accueil");
  // Une année à la fois : sa matière s'ouvre après son onglet.
  const go = async (id) => { await page.click(`#ueTabs [data-ue="${cours.matieres.find((m) => m.id === id).ue}"]`); await page.click(`#quizMenu [data-cours="${id}"]`); };
  for (const k of [0, 1]) {
    await page.click(`#ueTabs [data-ue="${k}"]`);
    check((await page.locator("#courseList .prow, #exerciseList .opt").count()) === cours.matieres.filter((m) => m.ue === k).length, `${name} : matières manquantes en ${cours.ues[k].an}`);
  }
  await shot("accueil-bac2");
  check(/2 jours d'affilée · 30 réponses/.test(await text("#qMastery small")), `${name} : résumé « ${await text("#qMastery small")} »`);

  for (const m of cours.matieres) {
    if (!m.ch.length) continue; // une ligne qui lance son exercice, voir plus bas
    await go(m.id);
    check((await text("#coTitle")) === m.t, `${name} : ${m.t} ne s'ouvre pas`);
    const tiles = await page.locator("#coTiles .tile:visible, #coSum .tile:visible").count();
    check(tiles === m.ex.filter((x) => x !== "stations").length + (m.ch.length ? 4 : 0), `${name} : ${m.t}, ${tiles} exercices`);
    const wide = await page.evaluate(() => { const q = document.querySelector("#quizMenu"); return q.scrollWidth - q.clientWidth; });
    check(wide <= 0, `${name} : ${m.t} déborde de ${wide} px`);
    if (["vai", "neu", "topo"].includes(m.id)) await shot("matiere-" + m.id);
    if (m.reg) check((await page.locator('#qTheme option[value^="r:"]').count()) >= 2, `${name} : ${m.t} sans régions`);
    await page.click("#coBack");
  }

  // Par région, puis limité aux non maîtrisées : seules les quatre qui restent sont demandées.
  await go("os");
  await page.selectOption("#qTheme", { label: "Membre supérieur" });
  await page.click('#coOnly [data-o="1"]');
  await shot("matiere-os");
  await page.click('#coTiles [data-mode="name"]');
  await page.waitForFunction(() => atlas.quiz.on && atlas.quiz.cur);
  let wrong = "";
  for (let k = 0; k < 4; k++) {
    const n = names[await page.evaluate(() => atlas.quiz.cur[0].n)][0], total = await page.evaluate(() => atlas.quiz.total);
    check(left.includes(n), `${name} : « ${n} » demandé alors qu'il est maîtrisé`);
    const ok = await page.evaluate(() => atlas.quizLabel(atlas.quiz.cur[0].n));
    if (k) await page.click(`#quizChoices .btn:text-is("${ok}")`);
    else {
      wrong = ok;
      await page.evaluate((t) => [...document.querySelectorAll("#quizChoices .btn")].find((b) => b.textContent !== t).click(), ok);
    }
    if (k < 3) await page.waitForFunction((t) => atlas.quiz.total > t && !atlas.quiz.lock, total);
  }
  await page.click("#modeQuit");
  await page.waitForSelector("#rpBody .big", { state: "visible", timeout: 5000 }).catch(() => shot("echec"));
  check((await text("#rpBody .big")) === "3 sur 4", `${name} : séance « ${await text("#rpBody .big")} »`);
  check((await page.locator("#rpBody .rplist").first().textContent()).includes(wrong), `${name} : l'erreur manque au rapport`);
  await shot("rapport-seance");
  const know = page.locator('#rpBody .seg2 [data-k="1"]');
  check((await know.textContent()) === `Maîtrisées (${upper.length - 4})`, `${name} : ${await know.textContent()}`);
  await know.click();
  await page.locator("#rpBody .rplist").last().scrollIntoViewIfNeeded();
  await shot("rapport-maitrisees");
  await page.locator("#rpBody details .rplist button").first().click();
  await page.waitForFunction(() => !document.querySelector("#sheet").hidden && document.querySelector("#quizMenu").hidden);

  // Un quiz de vaisseaux par région ne montre que cette région.
  await page.click("#btnQuiz");
  await go("vai");
  await page.selectOption("#qTheme", "r:s");
  await page.click('#coOnly [data-o="0"]');
  await page.click('#coTiles [data-mode="find"]');
  await page.waitForFunction(() => atlas.quiz.on && atlas.quiz.cur, null, { timeout: 90000 });
  const others = (await page.evaluate(() => [...atlas.quiz.th])).filter((n) => !names[n] || cours.regions[names[n][0]] !== "s");
  check(!others.length, `${name} : hors du membre supérieur : ${others.map((n) => names[n]?.[0] || n)}`);
  await page.click("#modeQuit");
  check(!(await page.isVisible("#rpBody")) && (await page.isVisible("#coTiles")), `${name} : quitter sans réponse ne ramène pas à la matière`);

  // Séance guidée, dans la matière seulement.
  await page.click("#btnQuiz");
  await go("vis");
  await page.click("#coReview");
  await page.waitForFunction(() => atlas.review.on && atlas.review.cur, null, { timeout: 90000 });
  check(await page.evaluate(() => atlas.review.queue.length === 4), `${name} : la séance guidée n'a pas 5 nouvelles structures`);
  await page.click("#modeQuit");

  // Un QCM et un cas comptent dans leur matière.
  for (const [id, tile, pick, key] of [["neu", "#qQcm", "Toutes les questions", "qcm:"], ["cas", "#qCases", "Tous les thèmes", "cas:"]]) {
    await page.click("#btnQuiz");
    await go(id);
    if (id === "neu") await page.click(tile);
    await page.click(`#quizChoices button:has-text("${pick}")`);
    await page.waitForFunction(() => !atlas.quiz.lock, null, { timeout: 90000 });
    await page.waitForTimeout(800); // un second appui au même endroit en moins de 0,7 s est ignoré par l'atlas
    // Un cas à choix n'a pas de « Montrer la réponse » : on prend la première proposition.
    await page.click((await page.isVisible("#qReveal")) ? "#qReveal" : "#quizChoices .btn");
    const log = await page.evaluate(() => JSON.parse(localStorage.getItem("atlas-suivi")));
    check(Object.keys(log.x).filter((k) => k.startsWith(key)).length === 1 && log.j[day]?.[id]?.[0] === (id === "neu" ? 5 : 1), `${name} : ${key} non compté, ${JSON.stringify(log.j[day])}`);
    await page.click("#modeQuit");
    // Quitter les cas ramène à la première page du menu, quitter un QCM à sa matière.
    if (id === "neu") await page.click("#btnQuiz");
    const line = id === "neu" ? tile + " small" : '#exerciseList [data-cours="cas"] small';
    id === "neu" ? await go(id) : await page.click('#ueTabs [data-ue="1"]');
    check(/1 fait( sur \d+|$)/.test(await text(line)), `${name} : « ${await text(line)} »`);
    await page.keyboard.press("Escape");
  }

  // Contenus affichés : coupes puis annales cachées, gardées après rechargement, rendues. Un QCM d'annales de plus est simulé.
  const box = (k) => page.locator(`#shownSet [data-c="${k}"]`), setTo = (k, v) => box(k).locator(`[data-v="${v}"]`).click();
  const reopen = async () => { await page.reload(); await ready(); await page.click("#btnQuiz"); };
  await page.click("#btnQuiz");
  await page.click('#ueTabs [data-ue="1"]');
  const hasCoupes = cours.matieres.some((m) => m.ex.includes("coupes")), hasAnnales = cours.matieres.some((m) => m.annales || m.ex.includes("stations"));
  check((await box("coupes").isVisible()) === hasCoupes && (await box("annales").isVisible()) === hasAnnales, `${name} : réglage des contenus absents`);
  if (hasCoupes) {
    const row = '#exerciseList [data-cours="topo"]';
    await box("coupes").scrollIntoViewIfNeeded(), await shot("contenus");
    await setTo("coupes", 0);
    check((await page.locator(row).count()) === 0 && (await page.isVisible('#exerciseList [data-cours="cas"]')), `${name} : coupes pas cachées, ou cas cachés avec elles`);
    await reopen();
    check((await page.locator(row).count()) === 0, `${name} : coupes cachées oubliées au rechargement`);
    await setTo("coupes", 1);
    check(await page.isVisible(row), `${name} : coupes pas rendues`);
  }
  const fake = { ...cours, matieres: cours.matieres.map((m) => (m.id === "neu" ? { ...m, annales: (m.annales || 0) + 1, nb: { ...m.nb, qcm: m.nb.qcm + 1 } } : m.id === "tp" ? { ...m, ex: [...new Set([...m.ex, "stations"])] } : m)) };
  const qcms = JSON.parse(fs.readFileSync(path.join(ROOT, "data/qcm.json"))), total = qcms.questions.length, past = qcms.questions.filter((q) => /annales|tutorat/i.test(q.ref)).length;
  qcms.questions.push({ ...qcms.questions[0], ref: "Adapté des annales (essai)" });
  await page.route("**/data/cours.json*", (r) => r.fulfill({ json: fake }));
  await page.route("**/data/qcm.json*", (r) => r.fulfill({ json: qcms }));
  await reopen();
  for (const v of [0, 1]) {
    await setTo("annales", v);
    await page.click("#qExam");
    check((await page.isVisible("#exMode")) === !!v, `${name} : examen chronométré ${v ? "pas rendu" : "pas caché"}`);
    if (v) await page.click("#exMode [data-m='1']");
    await page.click("#examBack");
    await page.click("#coBack").catch(() => {});
    await go("neu");
    await page.click("#qQcm");
    const all = await page.textContent('#quizChoices button:has-text("Toutes les questions")');
    check(all.endsWith(`· ${v ? total + 1 : total - past}`), `${name} : « ${all} », annales ${v ? "affichées" : "cachées"}`);
    await page.click("#modeQuit");
    await page.click("#btnQuiz");
    if (await page.isVisible("#coBack")) await page.click("#coBack");
  }
  await page.unroute("**/data/cours.json*"), await page.unroute("**/data/qcm.json*");
  await page.reload(), await ready();

  // Progression : chiffres, export, effacement, import.
  await page.click("#btnQuiz");
  await page.click("#qMastery");
  await shot("progression");
  const stats = () => page.evaluate(() => [...document.querySelectorAll("#progStats b")].map((b) => b.textContent.replace(/\s/g, " ")));
  const s0 = await stats();
  check(s0[0] === "3" && s0[1] === "40" && /^(58|60) %$/.test(s0[2]) && s0[3] === String(upper.length - 4), `${name} : chiffres ${s0}`);
  check(/6,5 \/ 10/.test(await text("#progExams")), `${name} : note d'examen absente`);
  const [file] = await Promise.all([page.waitForEvent("download"), page.click("#prExport")]), saved = path.join(OUT, `${name}-export.json`);
  await file.saveAs(saved);
  await page.click("#prErase");
  check((await stats())[1] === "0", `${name} : rien d'effacé`);
  for (let k = 0; k < 2; k++) {
    await page.setInputFiles("#prFile", saved);
    await page.waitForFunction(() => document.querySelector("#progStats b").textContent !== "0");
  }
  check(String(await stats()) === String(s0), `${name} : import, ${await stats()}`);
  const old = path.join(OUT, `${name}-ancien.json`);
  fs.writeFileSync(old, JSON.stringify({ v: 1, s: { Femur: [4, day + 9] } }));
  await page.setInputFiles("#prFile", old);
  await page.waitForFunction((k) => document.querySelectorAll("#progStats b")[3].textContent === k, String(upper.length - 3));
  await page.click('#progList [data-cours="tp"]');
  check((await text("#coTitle")) === "Dissections" && !(await page.isVisible("#progress")), `${name} : la progression n'ouvre pas la matière`);
  await page.click("#co3d");
  await page.waitForFunction(() => !document.querySelector("#mastery").hidden);
}
await Promise.all([["telephone", { width: 390, height: 844 }], ["bureau", { width: 1440, height: 900 }]].map((v) => run(v).catch((e) => errors.push(`${v[0]} : ${e.message}`))));
await browser.close();
server.close();
console.log(errors.length ? errors.join("\n") + `\n${errors.length} erreur(s)` : "Cours et progression : tout est bon.");
process.exit(errors.length ? 1 : 0);
