// Contrôle du mode « Coupes muettes » (muettes.js, data/muettes.json), une demi-minute :
//   node outils/muettes-test.mjs     captures dans outils/captures/muettes-test
// Fichier : chaque épingle est bien dans la structure qu'elle désigne ; chaque affirmation porte sur des structures connues. Navigateur : les
// réponses justes sont comptées justes, les fausses fausses, dans les quatre exercices ; les points vont dans la neuroanatomie ; la sortie.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launch, serve } from "./topo/serveur.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), DATA = path.join(HERE, "..", "data"), OUT = path.join(HERE, "captures", "muettes-test");
const errors = [], check = (ok, what) => ok || errors.push(what), d = JSON.parse(fs.readFileSync(path.join(DATA, "muettes.json"), "utf8"));
for (const [t, vrai, sur] of d.faits) {
  for (const k of [...vrai, ...(sur || [])]) check(d.cibles[k], `« ${t} » : ${k} inconnu`);
  if (sur) for (const k of vrai) check(sur.includes(k), `« ${t} » : ${k} absent de la liste des questions`);
}
fs.mkdirSync(OUT, { recursive: true });
const server = await serve(), browser = await launch(), page = await (await browser.newContext({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2, serviceWorkers: "block" })).newPage();
page.setDefaultTimeout(30000);
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
const shot = (n) => page.screenshot({ path: path.join(OUT, n + ".png") }), foot = (t) => page.click(`#tpFoot button:has-text("${t}")`), title = () => page.textContent("#tpTitle");
await page.goto(server.url + "#fluide");
await page.waitForFunction(() => window.atlas?.SYS[0]?.state === "on");
const open = async (how, n) => {
  await page.evaluate(() => document.querySelector("#qMuettes").click());
  await page.waitForSelector(".tpCard");
  await page.evaluate(async () => (window.M = (await import("./muettes.js")).state));
  await page.click(`.tpHow button:has-text("${how}")`);
  if (n === undefined) return;
  await page.click(`.tpCard >> nth=${n}`);
  await page.waitForFunction(() => M().board.coupe);
};
const points = () => page.evaluate(() => Object.values(JSON.parse(localStorage.getItem("atlas-suivi") || "{}").j || {}).reduce((s, j) => [s[0] + (j.neu?.[0] || 0), s[1] + (j.neu?.[1] || 0)], [0, 0]));
// Every pin lies in its structure, in both views.
await open("Observer");
await page.waitForTimeout(1500);
await shot("menu");
const mal = await page.evaluate(async () => {
  const { data } = M(), out = [];
  for (const c of data.coupes) {
    const b = await createImageBitmap(await (await fetch(`data/muettes/${c.id}.png`)).blob()), g = new OffscreenCanvas(b.width, b.height).getContext("2d");
    g.drawImage(b, 0, 0);
    for (const [k, x, y] of c.epingles) if (c.labels[g.getImageData(x, y, 1, 1).data[0] - 1]?.[2] !== k) out.push(`${c.id} : épingle « ${k} » à côté`);
  }
  return out;
});
errors.push(...mal);
// Name: the right answer, then a wrong one, then the rest unknown.
await open("Nommer", 3);
const bonne = () => page.evaluate(() => M().data.cibles[M().board.show.pins[0].key][0]);
await shot("nommer");
await page.click(`.tpChoices button:text-is("${await bonne()}")`);
check((await title()) === "Juste", "Nommer : la bonne réponse est refusée");
await shot("nommer-juste");
await foot("Suivante");
await page.waitForSelector(".tpChoices");
const b2 = await bonne();
await page.evaluate((b) => [...document.querySelectorAll(".tpChoices button")].find((x) => x.textContent !== b).click(), b2);
check((await title()) === "Non", "Nommer : une mauvaise réponse est acceptée");
check((await points()).join() === "2,1", `points comptés : ${await points()} au lieu de 2,1`);
// Show: a touch on the structure asked for.
await open("Montrer", 2);
const voulu = (await title()).replace("Touchez : ", "");
const [x, y] = await page.evaluate((fr) => { const { board: b, data } = M(), p = b.coupe.pins.find((q) => data.cibles[q.key][0] === fr), f = b.fit(), r = b.canvas.getBoundingClientRect(); return [r.x + f.x + p.x * f.s, r.y + f.y + p.y * f.s]; }, voulu);
await page.touchscreen.tap(x, y);
check((await title()) === "Juste", `Montrer : ${voulu} touché, mais refusé`);
await shot("montrer-juste");
// Exam on one section: the view told by the sides, then the absent structure, then statements.
await open("Examen", 2);
await shot("examen-vue");
const gauche = await page.textContent("#tpLeft");
await page.click(`.tpChoices button:text-is("${gauche === "Droite" ? "Vue antérieure" : "Vue postérieure"}")`);
check((await title()) === "Juste", "Examen : la vue est mal jugée");
await foot("Suivante");
await page.waitForSelector(".tpChoices");
await shot("examen-absente");
const absente = await page.evaluate(() => { const { data, board } = M(), la = new Set(board.coupe.c.labels.map((l) => l[2].split(".")[0])); return [...document.querySelectorAll(".tpChoices button")].filter((b) => !la.has(Object.keys(data.cibles).find((k) => data.cibles[k][0] === b.textContent).split(".")[0])).map((b) => b.textContent); });
check(absente.length === 1, `Examen : ${absente.length} structures absentes parmi les choix`);
await page.click(`.tpChoices button:text-is("${absente[0]}")`);
check((await title()) === "Juste", "Examen : la structure absente est mal jugée");
await foot("Suivante");
await page.waitForSelector(".qcmp");
for (let k = 0; k < 5; k++) await page.click(`.qcmp >> nth=${k} >> button >> nth=0`);
await shot("examen-vrai-faux");
await foot("Corriger");
await shot("examen-corrige");
check(/ sur 5$/.test(await title()), "Examen : vrai ou faux sans note");
await page.evaluate(() => document.querySelector("#tpQuit").click());
check(await page.evaluate(() => document.querySelector("#topo").hidden), "la sortie ne ferme pas le mode");
// « Voir en 3D » on the sloping section.
await open("Observer", 9);
await shot("observer");
await foot("Voir en 3D");
await page.waitForFunction(() => !document.querySelector("#sheet").hidden && !document.querySelector("#cutBar").hidden, null, { timeout: 60000 });
await page.waitForTimeout(2500);
await shot("en-3d");
await browser.close();
server.close();
console.log(errors.length ? errors.join("\n") : "Coupes muettes : tout est bon.");
process.exit(errors.length ? 1 : 0);
