// Contrôle du mode « Coupes à dessiner » (topo.js, data/topo.json), environ une minute, carte graphique :
//   node outils/topo-test.mjs [telephone|bureau]     captures dans outils/captures/topo-test
// Fichier : à jour avec ses sources, noms connus de l'atlas, aucun nom double dans une coupe, chaque structure touchable là où elle est montrée.
// Navigateur : les quatre entrées (observer, nommer, compléter, dessiner) avec des réponses justes et fausses, « À revoir », la 3D, la sortie.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { mergeIndex } from "../ajouts.js";
import { launch, serve } from "./topo/serveur.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), DATA = path.join(HERE, "..", "data"), OUT = path.join(HERE, "captures", "topo-test");
if (!fs.existsSync(path.join(DATA, "topo.json"))) { console.log("Pas de data/topo.json : le mode « Coupes à dessiner » n'est pas proposé, rien à contrôler."); process.exit(0); }
const { checkTopo } = await import("./topo.mjs");
const errors = [], check = (ok, what) => ok || errors.push(what), read = (f) => JSON.parse(fs.readFileSync(path.join(DATA, f), "utf8"));

// ---- Fichier
const stale = checkTopo(), index = read("index.json");
check(!stale, stale);
mergeIndex(index, read("ajouts.json"));
const names = new Set(index.structs.map((s) => index.names[s[1]][0])), coupes = read("topo.json").coupes;
for (const c of coupes) {
  const seen = new Set();
  for (const i of c.items) {
    check(i.fr && i.r && i.d.length, `${c.id} : ${i.s || i.en} sans nom, dessin ou rapport`);
    if (i.q !== 0) check(!seen.has(i.fr), `${c.id} : ${i.fr} deux fois`), seen.add(i.fr), check(!i.en || names.has(i.en), `${c.id} : ${i.en} n'est pas une structure, « À revoir » l'ignorerait`);
  }
}

// ---- Navigateur
fs.mkdirSync(OUT, { recursive: true });
const server = await serve(), browser = await launch();
async function run([name, viewport]) {
  const page = await (await browser.newContext({ viewport, hasTouch: name === "telephone", isMobile: name === "telephone", deviceScaleFactor: name === "telephone" ? 2 : 1, serviceWorkers: "block" })).newPage();
  page.setDefaultTimeout(120000);
  page.on("pageerror", (e) => errors.push(`${name} : ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`${name} : ${m.text()}`));
  const shot = (n) => page.screenshot({ path: path.join(OUT, `${name}-${n}.png`) }), foot = (t) => page.click(`#tpFoot button:has-text("${t}")`), title = () => page.textContent("#tpTitle");
  await page.goto(server.url + "#fluide");
  await page.waitForFunction(() => window.atlas?.SYS[0]?.state === "on");
  const open = async () => { await page.evaluate(() => document.querySelector("#qTopo").click()); await page.waitForSelector(".tpCard"); await page.evaluate(async () => (window.T = (await import("./topo.js")).state)); };
  const how = (t) => page.click(`.tpHow button:text-is("${t}")`), section = (id) => page.locator(".tpCard").nth(coupes.findIndex((c) => c.id === id)).click();
  // Touche le tableau au point (x, y) de la coupe, par un vrai événement.
  const tap = async (x, y) => {
    const p = await page.evaluate(([x, y]) => { const b = T().board, f = b.fit(), r = b.canvas.getBoundingClientRect(); return [r.x + f.x + x * f.s, r.y + f.y + y * f.s]; }, [x, y]);
    await (name === "telephone" ? page.touchscreen.tap(...p) : page.mouse.click(...p));
  };
  const at = (i) => i.c;
  await open();
  check(await page.evaluate(() => document.body.dataset.mode === "quiz" && document.querySelector("#modeName").textContent === "Coupes à dessiner"), `${name} : barre du mode`);
  await shot("menu");

  // Observer : chaque structure répond là où elle est dessinée.
  await how("Observer");
  await section("bras");
  await shot("observer");
  const miss = await page.evaluate(() => {
    const b = T().board, out = [];
    for (const c of T().coupes) {
      b.set(c);
      for (const i of c.items) { if (i.k === "w" || i.q === 0) continue; const h = b.hit(...i.c); h !== i && out.push(`${c.id} ${i.s || i.fr} → ${h && (h.s || h.fr)}`); }
    }
    b.set(T().coupes.find((c) => c.id === "bras"));
    return out;
  });
  check(!miss.length, `${name} : touche une autre structure : ${miss.join(", ")}`);
  check(!/undefined|null|NaN/.test(await page.textContent("#topo")), `${name} : texte vide dans le panneau`);
  await foot("Autre coupe");

  // Nommer : juste, puis une fausse réponse, jusqu'au score.
  await how("Nommer");
  await section("avantbras2");
  const C = coupes.find((c) => c.id === "avantbras2");
  let good = 0, total = 0;
  for (; !(await page.isVisible('#tpFoot button:text-is("Recommencer")')); total++) {
    const t = await title(), wrong = total === 2 || total === 3;
    if (t.startsWith("Touchez")) {
      if (total === 1) await shot("toucher");
      const i = C.items.find((i) => i.q !== 0 && t === `Touchez : ${i.fr}`);
      await tap(...at(wrong ? C.items.find((x) => x.k === "o" && x !== i) : i));
    } else {
      if (total === 0) await shot("nommer");
      const fr = await page.evaluate(() => [...T().board.show.marks.keys()][0].fr);
      check((await page.locator(".tpChoices button").count()) === 4, `${name} : quatre propositions`);
      await page.locator(".tpChoices button").filter(wrong ? { hasNotText: fr } : { hasText: fr }).first().click();
    }
    const ok = (await title()) === "Juste";
    check(ok === !wrong, `${name} : « ${t} » jugé ${ok ? "juste" : "faux"}`);
    good += ok;
    if (total === 3) await shot("nommer-faux");
    await page.click("#tpFoot .btn.primary");
    if (total > 20) break;
  }
  check((await title()) === `${good} sur ${total}`, `${name} : score ${await title()}, attendu ${good} sur ${total}`);
  const cards = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem("atlas-revision") || "{}").cards || JSON.parse(localStorage.getItem("atlas-revision") || "{}")).length);
  check(cards > 0, `${name} : rien dans « À revoir »`);
  await foot("Autre coupe");

  // Compléter : tout à sa place sauf la première.
  await how("Compléter");
  await section("cuisse");
  const gone = await page.evaluate(() => [...T().board.show.hide].map((i) => ({ fr: i.fr, c: i.c })));
  for (const [k, i] of gone.entries()) {
    check((await title()) === `Où passe : ${i.fr} ?`, `${name} : demande ${await title()}`);
    const p = at(i);
    await tap(p[0] + (k ? 0 : p[0] < 900 ? 380 : -380), p[1]);
    if (k === 2) await shot("completer");
  }
  await foot("Corriger");
  check((await title()) === `${gone.length - 1} sur ${gone.length}`, `${name} : compléter, ${await title()}`);
  await shot("corrige");
  await foot("Autre coupe");

  // Peu de vaisseaux ou de muscles, ou la droite à droite : au moins cinq structures, toutes justes à leur place, et une faute expliquée.
  for (const id of ["globe", "mesencephale", "parotide", "frontal"]) {
    await section(id);
    const all = await page.evaluate(() => [...T().board.show.hide].map((i) => ({ fr: i.fr, c: i.c })));
    check(all.length >= 5, `${name}, ${id} : ${all.length} structures à placer`);
    for (const [k, i] of all.entries()) { const p = at(i); await tap(k ? p[0] : 30, k ? p[1] : 30); }
    await foot("Corriger");
    check((await title()) === `${all.length - 1} sur ${all.length}`, `${name}, ${id} : compléter, ${await title()}`);
    check(/Posé .*trop /.test(await page.textContent("#topo .tpAnswer.bad")), `${name}, ${id} : faute sans explication`);
    await foot("Autre coupe");
  }

  // Dessiner : un trait, la comparaison, le score.
  await how("Dessiner");
  await section("genou");
  const box = await page.locator("#tpBoard").boundingBox();
  await page.mouse.move(box.x + 100, box.y + 140);
  await page.mouse.down();
  for (let k = 0; k < 20; k++) await page.mouse.move(box.x + 100 + k * 8, box.y + 140 + Math.sin(k / 3) * 30);
  await page.mouse.up();
  check((await page.evaluate(() => T().board.strokes.length)) === 1, `${name} : le trait n'est pas gardé`);
  await shot("dessiner");
  await foot("Corriger");
  await page.locator(".tpTicks input").first().check();
  // Le dessin et le corrigé séparés, côte à côte ou l'un au-dessus de l'autre selon l'écran : le dessin seul d'un côté, l'étape de l'autre, le même cadrage.
  const tall = name === "telephone", halves = () => page.evaluate(() => { const { board: b, twin: t } = T(); return { two: !!t.coupe, w: t.canvas.clientWidth === b.canvas.clientWidth, h: t.canvas.clientHeight === b.canvas.clientHeight, left: b.show.upto, right: t.show.upto, mine: b.strokes.length, same: b.zoom.s === t.zoom.s }; });
  check((await page.evaluate(() => document.querySelector("#topo").classList.contains("tpStacked"))) === tall, `${name} : sens de la séparation`);
  // « Étape suivante » ne bouge pas d'une étape à l'autre : appuyée deux fois au même endroit, elle avance de deux.
  const next = async () => { const b = await page.locator("#tpFoot .btn.primary").boundingBox(); return [b.x, b.y, b.width].map(Math.round).join(); }, where = await next();
  const b0 = await page.locator("#tpFoot .btn.primary").boundingBox();
  await page.waitForTimeout(750);
  await page.mouse.dblclick(b0.x + b0.width / 2, b0.y + b0.height / 2);
  check((await halves()).right === 3, `${name} : deux appuis, étape ${(await halves()).right} au lieu de 3`);
  check((await next()) === where, `${name} : « Étape suivante » a bougé : ${where} puis ${await next()}`);
  await foot("Étape suivante");
  await page.mouse.move(box.x + 100, box.y + 100), await page.mouse.wheel(0, -200), await page.waitForTimeout(200);
  const h = await halves();
  check(h.two && h.w && h.h && h.left === 0 && h.right === 4 && h.mine === 1 && h.same, `${name}, dessin et corrigé séparés : ${JSON.stringify(h)}`);
  await shot("separes");
  await page.click('#tpSplit [data-v="over"]');
  check(!(await halves()).two && (await halves()).left === 4, `${name} : dessin et corrigé superposés`);
  await page.click('#tpSplit [data-v="beside"]');
  await shot("etape");
  while (await page.isVisible('#tpFoot button:text-is("Étape suivante")')) { await foot("Étape suivante"); check((await next()) === where, `${name} : « Étape suivante » a bougé`); }
  await foot("Terminer");
  check(/^1 sur \d+$/.test(await title()), `${name} : dessiner, ${await title()}`);
  await shot("dessiner-fin");
  await page.waitForTimeout(750); // un second appui au même endroit en moins de 0,7 s est ignoré par l'atlas

  // Le modèle à côté du tableau, filtré, puis rendu ; une structure touchée sur la coupe s'y allume.
  await foot("Autre coupe");
  await how("Observer");
  await section("genou");
  await page.click("#tpModel");
  await page.waitForFunction(() => document.querySelector("#tpModel").textContent === "Modèle 3D à côté" && document.body.classList.contains("topo3d"));
  await page.waitForTimeout(1800);
  const [v, b] = [await page.locator("#view").boundingBox(), await page.locator("#topo").boundingBox()];
  check(name === "bureau" ? Math.abs(v.x + v.width - b.x) < 2 : Math.abs(v.y + v.height - b.y) < 2, `${name} : le modèle et le tableau se recouvrent`);
  await page.click('.tpList button:has-text("Fémur")');
  await page.waitForTimeout(400);
  await shot("modele");
  await (name === "telephone" ? page.touchscreen.tap(v.x + v.width / 2, v.y + v.height / 2) : page.mouse.click(v.x + v.width / 2, v.y + v.height / 2));
  await page.waitForTimeout(300);
  check((await title()) && (await page.isHidden("#sheet")), `${name} : toucher le modèle ouvre une fiche`);
  await page.click("#tpModel");
  check(await page.evaluate(() => !document.body.classList.contains("topo3d") && document.querySelector("#tools").hidden), `${name} : le modèle reste après l'avoir fermé`);

  // La 3D, puis le retour et la sortie.
  await foot("Voir en 3D");
  await page.waitForFunction(() => document.querySelector("#toast").textContent.startsWith("Ce que la coupe"));
  await page.waitForTimeout(1500);
  check(await page.evaluate(() => document.body.dataset.mode === "explore" && !document.querySelector("#bar").hidden), `${name} : la 3D n'est pas en exploration`);
  await shot("3d");
  await open();
  await page.click("#modeQuit");
  check(await page.evaluate(() => document.querySelector("#topo").hidden && document.body.dataset.mode === "explore" && !document.querySelector("#tools").hidden), `${name} : sortie`);
}
const ways = [["telephone", { width: 390, height: 844 }], ["bureau", { width: 1440, height: 900 }]].filter(([n]) => !process.argv[2] || n === process.argv[2]);
await Promise.all(ways.map((w) => run(w).catch((e) => errors.push(`${w[0]} : ${e.message.split("\n").slice(0, 3).join(" ")}`))));
await browser.close();
server.close();
console.log(errors.length ? errors.join("\n") : `Coupes à dessiner : ${coupes.length} coupes, rien à signaler.`);
process.exit(errors.length ? 1 : 0);
