// Contrôle des coupes frontales commentées (data/neuro.json, « bilan ») et des QCM d'annales (data/qcm.json), moins d'une minute :
//   node outils/coupes-qcm.mjs     captures dans outils/captures/coupes-qcm
// Coupes : chaque ligne « visible » doit être traversée par le plan dans le modèle, chaque ligne « non visible » ne doit pas l'être, dans les
// deux qualités. QCM : format, puis une question répondue juste, une fausse, une montrée, et le lien vers la coupe.
//
// Format de data/qcm.json, à compléter à la main : {themes: {clé: titre}, questions: [{theme, enonce, ref, p, coupe, note}]}
//   p : cinq propositions [texte, true ou false, justification] ; ref : d'où vient la question (année, numéro), affichée à la correction ;
//   coupe (facultatif) : 0 genou, 1 Monro, 2 postérieure ; note (facultatif) : remarque affichée à la correction.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, ".."), OUT = path.join(HERE, "captures", "coupes-qcm");
const errors = [], check = (ok, what) => ok || errors.push(what);
const read = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, "data", f), "utf8"));

// ---- Fichiers
const neuro = read("neuro.json"), qcm = read("qcm.json"), names = new Set(read("index.json").names.map((n) => n[0]));
const plans = neuro.coupes.filter((c) => c.bilan != null);
for (const [fr, en, ...per] of Object.values(neuro.bilan).flat()) {
  check(names.has(en.replace("@", "")), `bilan : ${en} n'existe pas`);
  check(per.length === plans.length && per.every(([v, t]) => typeof v === "boolean" && t), `bilan : ligne « ${fr} » incomplète`);
}
for (const q of qcm.questions) {
  check(qcm.themes[q.theme] && q.enonce && q.ref, `QCM « ${q.enonce} » : thème, énoncé ou référence manquant`);
  check(q.p.length === 5 && q.p.every(([t, v, why]) => t && typeof v === "boolean" && why), `QCM « ${q.enonce} » : il faut cinq propositions justifiées`);
  check(q.coupe == null || plans.some((c) => c.bilan === q.coupe), `QCM « ${q.enonce} » : coupe inconnue`);
}

// ---- Navigateur
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".wasm": "application/wasm" };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(ROOT, p), (e, b) => (e ? r.writeHead(404).end() : r.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" }).end(b)));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"] });

async function run([name, viewport, quality]) {
  const page = await (await browser.newContext({ viewport, serviceWorkers: "block", hasTouch: name === "telephone" })).newPage();
  page.setDefaultTimeout(40000);
  page.on("pageerror", (e) => errors.push(`${name} : ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`${name} : ${m.text()}`));
  const shot = async (n) => (await page.waitForTimeout(900), page.screenshot({ path: path.join(OUT, `${name}-${n}.png`) }));
  const unfold = () => page.evaluate(() => document.querySelector("#sheet").classList.contains("mini") && document.querySelector("#sToggle").click());
  const cutOpened = (c) => page.waitForFunction((t) => document.querySelector("#sName").textContent.startsWith(t) && !document.querySelector("#cutBar").hidden, `${c.fr} : `);
  // Les lignes du bilan, et la liste des structures que le plan traverse vraiment.
  const compare = async (c) => {
    const { rows, crossed } = await page.evaluate(() => ({
      rows: [...document.querySelectorAll("#sheetBody .vislist li")].map((l) => [l.querySelector(".inl, button").textContent, !l.querySelector(".vis").classList.contains("no")]),
      crossed: [...document.querySelectorAll("#sheetBody .links .link")].map((b) => b.textContent),
    }));
    check(rows.length === Object.values(neuro.bilan).flat().length, `${name} ${c.fr} : ${rows.length} lignes`);
    for (const [label, seen] of rows) {
      const has = label === "Capsule interne" ? crossed.some((x) => /capsule interne$/.test(x)) : crossed.includes(label);
      check(has === seen, `${name} ${c.fr} : ${label} annoncé ${seen ? "visible" : "non visible"}, le modèle dit le contraire`);
    }
  };
  await page.goto(`http://127.0.0.1:${server.address().port}/#${quality}`);
  await page.waitForFunction(() => window.atlas?.SYS[0]?.state === "on");
  await page.click("#tBrain");
  await page.waitForFunction(() => atlas.SYS.find((s) => s.key === "nervous").state === "on" && document.querySelector("#studyCuts button"));
  for (const c of plans) {
    await page.click("#tStudy");
    await page.click(`#studyCuts button:text-is("${c.fr}")`);
    await cutOpened(c);
    await shot(`coupe-${c.bilan}`);
    await compare(c);
    await unfold();
    await shot(`coupe-${c.bilan}-fiche`);
  }
  await page.click("#sheetBody details summary");
  await page.locator(".viscmp").scrollIntoViewIfNeeded();
  await shot("tableau");
  await page.click("#tBrain");

  // QCM : tout juste, tout faux, réponse montrée.
  await page.click("#btnQuiz");
  await page.click('#ueTabs [data-ue="1"]'), await page.click('[data-cours="neu"]');
  await page.click("#qQcm");
  await page.click('#quizChoices button:has-text("Toutes les questions")');
  await page.waitForSelector(".qcmp");
  await shot("qcm-question");
  const answer = async (right) => {
    const text = await page.textContent("#quizPrompt"), q = qcm.questions.find((x) => x.enonce === text);
    check(await page.isDisabled('#quizChoices button:text-is("Corriger")'), `${name} : « Corriger » actif avant les réponses`);
    for (const [k, [, v]] of q.p.entries()) await page.click(`.qcmp >> nth=${k} >> button:text-is("${v === right ? "Vrai" : "Faux"}")`);
    await page.click('#quizChoices button:text-is("Corriger")');
    check((await page.locator(`.qcmp.${right ? "ok" : "bad"}`).count()) === 5, `${name} : correction de « ${text} »`);
    for (const [, , why] of q.p) check((await page.textContent("#quizChoices")).includes(why), `${name} : justification absente (${why})`);
  };
  await answer(true);
  await shot("qcm-juste");
  await page.click("#qSkip");
  await answer(false);
  await page.click("#qSkip");
  await page.waitForTimeout(750); // two quick taps at the same place are one: see « Double taps » in app.js
  await page.click("#qReveal");
  check((await page.textContent("#quizScore")) === "5 / 15", `${name} : score ${await page.textContent("#quizScore")}, attendu 5 / 15`);
  await page.click("#qSkip");
  // Passer les questions jusqu'à une question liée à une coupe, puis l'ouvrir.
  const current = () => qcm.questions.find((x) => x.enonce === text)?.coupe, next = async () => (text = await page.textContent("#quizPrompt"));
  let text = "";
  for (await next(); current() == null; await next()) { await page.waitForTimeout(750); await page.click("#qSkip"); }
  const linked = plans[current()];
  await page.waitForTimeout(750);
  await page.click("#qReveal");
  await page.click('#quizChoices button:has-text("Voir la coupe")');
  await cutOpened(linked);
  check(await page.isHidden("#quiz"), `${name} : le quiz reste ouvert sur la coupe`);
  await shot("qcm-vers-coupe");
  await page.click("#tBrain");

  // Noms : français affiché, latin accepté par la recherche, noyau lenticulaire en trois parties.
  for (const [ask, want] of [["noyau caudé", "Noyau caudé"], ["nucleus caudatus", "Noyau caudé"], ["commissura anterior", "Commissure antérieure"], ["globe pâle interne", "Globe pâle interne"], ["noyau lenticulaire", "Noyau lenticulaire"]]) {
    await page.fill("#q", ask);
    const first = await page.textContent("#results .res >> nth=0");
    check(first.startsWith(want), `${name} : « ${ask} » donne ${first}`);
  }
  await page.click("#results .res >> nth=0");
  await page.waitForFunction(() => document.querySelectorAll("#sheetBody .gitem").length > 0);
  const parts = new Set(await page.$$eval("#sheetBody .gitem", (l) => l.map((b) => b.firstChild.textContent.replace(/ \((gauche|droite)\)/, ""))));
  check([...parts].sort().join() === "Globe pâle externe,Globe pâle interne,Putamen", `${name} : noyau lenticulaire = ${[...parts]}`);
  await page.click("#aIsolate");
  await shot("lenticulaire");
  await page.close();
}
await Promise.all([["telephone", { width: 390, height: 844 }, "fluide"], ["bureau", { width: 1440, height: 900 }, "detaille"]].map((r) => run(r).catch((e) => errors.push(`${r[0]} : ${e.message}`))));
await browser.close();
server.close();
console.log(errors.length ? errors.join("\n") + `\n${errors.length} erreur(s)` : `Coupes et QCM : tout est bon (${qcm.questions.length} questions).`);
process.exit(errors.length ? 1 : 0);
