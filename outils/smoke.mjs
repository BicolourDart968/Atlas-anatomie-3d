// Test de non-régression de l'atlas (Playwright, Chromium headless, WebGL logiciel).
//   cd outils && npm i && npx playwright install chromium   (une fois)
//   node outils/smoke.mjs [dossier]           captures dans outils/captures/<dossier> (défaut : date-heure)
//   node outils/smoke.mjs --compare A B       compare deux séries de captures (pixels différents, en %)
// Sert le dépôt sur un port libre, ouvre l'atlas en 390x844 (téléphone, qualité Fluide) et 1440x900 (Fluide, puis Détaillée
// avec --detaille), sélectionne une structure, cherche, lance chaque quiz, un examen, le mode Cerveau et le mode Mouvement s'il
// existe, mesure le temps d'image en rotation et échoue si la console a une erreur.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { launch } from "./navigateur.mjs";
import { checkVersions } from "./versions.mjs";
import { moteurCheck } from "./moteur.mjs";
import { precalculCheck } from "./precalcul.mjs";
import { modelesCheck } from "./modeles.mjs";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "outils", "captures");
const args = process.argv.slice(2), COURT = args.includes("--court");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".wasm": "application/wasm", ".css": "text/css", ".png": "image/png" };

function serve() {
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT)) return res.writeHead(403).end();
    fs.readFile(f, (e, b) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }).end(b)));
  });
  return new Promise((ok) => srv.listen(0, "127.0.0.1", () => ok(srv)));
}

async function compare(a, b) {
  const da = path.join(OUT, a), db = path.join(OUT, b);
  const browser = await launch({ logiciel: true });
  const page = await browser.newPage();
  let worst = 0;
  for (const f of fs.readdirSync(da).filter((f) => f.endsWith(".png"))) {
    if (!fs.existsSync(path.join(db, f))) { console.log(`${f}: absente de ${b}`); continue; }
    const u = (d) => "data:image/png;base64," + fs.readFileSync(path.join(d, f)).toString("base64");
    const pct = await page.evaluate(async ([x, y]) => {
      const load = (s) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.src = s; });
      const [A, B] = await Promise.all([load(x), load(y)]);
      if (A.width !== B.width || A.height !== B.height) return 100;
      const px = (img) => { const c = new OffscreenCanvas(img.width, img.height), g = c.getContext("2d"); g.drawImage(img, 0, 0); return g.getImageData(0, 0, img.width, img.height).data; };
      const p = px(A), q = px(B);
      let n = 0;
      for (let k = 0; k < p.length; k += 4) if (Math.abs(p[k] - q[k]) + Math.abs(p[k + 1] - q[k + 1]) + Math.abs(p[k + 2] - q[k + 2]) > 30) n++;
      return (100 * n) / (p.length / 4);
    }, [u(da), u(db)]);
    worst = Math.max(worst, pct);
    console.log(`${pct.toFixed(2).padStart(6)} %  ${f}`);
  }
  await browser.close();
  console.log(`pire écart : ${worst.toFixed(2)} % des pixels`);
}

async function run(dir) {
  const out = path.join(OUT, dir);
  fs.mkdirSync(out, { recursive: true });
  const srv = await serve();
  const base = `http://127.0.0.1:${srv.address().port}/`;
  const browser = await launch({ logiciel: true });
  // Sans service worker (hors-ligne.mjs le teste), mais avec la liste d'empreintes dont il dépend.
  const errors = [checkVersions(), moteurCheck(), modelesCheck(), precalculCheck()].filter(Boolean), frames = {};
  const runs = [["tel", { width: 390, height: 844 }, "fluide", true], ["bureau", { width: 1440, height: 900 }, "fluide", false]];
  if (args.includes("--detaille")) runs.push(["bureau-detaille", { width: 1440, height: 900 }, "detaille", false]);
  // --court : la passe téléphone avec un seul mouvement et sans temps d'image : celle de la CI et du travail en local.
  // --tel : seulement la passe téléphone (plus rapide, pour itérer) ; --bureau : tout sauf elle (les deux peuvent tourner en même temps).
  for (const [name, viewport, quality, mobile] of args.includes("--tel") || COURT ? runs.slice(0, 1) : args.includes("--bureau") ? runs.slice(1) : runs) {
    const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, isMobile: mobile, hasTouch: mobile, reducedMotion: "reduce", serviceWorkers: "block" });
    // Toujours partir de la même vue : pas de qualité ni de panneau mémorisés d'une passe à l'autre.
    // Hasard rejouable (questions de quiz, épingles d'examen) : les captures de deux passes sont comparables.
    await ctx.addInitScript(() => {
      try { localStorage.clear(); localStorage.setItem("atlasHint2", "1") } catch {}
      let seed = 12345;
      Math.random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
    });
    const page = await ctx.newPage();
    page.setDefaultTimeout(120000);
    page.on("console", (m) => m.type() === "error" && errors.push(`${name}: ${m.text()}`));
    page.on("pageerror", (e) => errors.push(`${name}: ${e.message}`));
    page.on("dialog", (d) => d.accept());
    const shot = async (step) => { await idle(page); await page.screenshot({ path: path.join(out, `${name}-${step}.png`), timeout: 180000 }); console.log(`  ${name}-${step}`); };
    console.log(name);
    await page.goto(`${base}#${quality}`);
    await page.waitForFunction(() => window.atlas && atlas.SYS[0] && atlas.SYS[0].state === "on", null, { timeout: 180000 });
    await shot("1-accueil");
    if (!COURT) frames[name] = await frameTime(page);

    // Sélection : l'humérus gauche, cadré.
    await page.evaluate(() => atlas.select(atlas.S.find((s) => s.id === "Humerus.l") || atlas.S.find((s) => s.sys === 0), { focus: true }));
    await shot("2-selection");
    await page.evaluate(() => document.querySelector("#sClose").click());

    // Recherche.
    await page.fill("#q", "biceps");
    await shot("3-recherche");

    // Groupes : la recherche les propose avant les structures ; un groupe s'ouvre, s'isole, se réaffiche.
    const results = async (q) => {
      await page.fill("#q", q);
      return page.$$eval("#results .res", (r) => r.map((b) => b.textContent.replace(/\s+/g, " ").trim()));
    };
    const oeil = await results("œil");
    for (const want of ["oeil", "bulbe oculaire"]) if (!oeil.some((r) => r.toLowerCase().replace(/œ/g, "oe").startsWith(want))) errors.push(`${name}: « œil » ne propose pas ${want} (${oeil.slice(0, 4).join(" | ")})`);
    const bras = await results("compartiment antérieur du bras");
    if (!/groupe ·/.test(bras[0] || "")) errors.push(`${name}: « compartiment antérieur du bras » ne propose pas le groupe en premier (${bras[0]})`);
    await shot("3-recherche-groupe");
    await page.click("#results .res >> nth=0");
    await page.waitForFunction(() => !document.querySelector("#sheet").hidden && document.querySelectorAll("#sheetBody .gitem").length > 0, null, { timeout: 180000 });
    await shot("3-groupe");
    // Sur téléphone la fiche est repliée : la déplier (sur bureau elle l'est déjà).
    const fold = await page.isVisible("#sToggle");
    if (fold) await page.click("#sToggle");
    await shot("3-groupe-fiche");
    if (fold) await page.click("#sToggle");
    await page.click("#aIsolate");
    await shot("3-groupe-isole");
    // Vue éclatée : le curseur « Écarter » à 100 %, puis remis à 0 par le réaffichage.
    await page.$eval("#explode input", (e) => { e.value = 100; e.dispatchEvent(new Event("input")); });
    await shot("3-groupe-eclate");
    await page.click("#aShowAround");
    if (await page.$eval("#explode input", (e) => e.value) !== "0") errors.push(`${name}: « Écarter » n'est pas revenu à 0 au réaffichage`);
    await page.evaluate(() => document.querySelector("#sClose").click());
    await page.fill("#q", "");
    await page.keyboard.press("Escape");

    // Les trois quiz, sur les couches affichées.
    for (const mode of ["find", "name", "fiche"]) {
      await page.click("#btnQuiz");
      await page.click('[data-cours="libre"]');
      await page.click(`#quizMenu .opt[data-mode="${mode}"]`);
      await page.waitForFunction(() => !document.querySelector("#quiz").hidden, null, { timeout: 120000 });
      await shot(`4-quiz-${mode}`);
      await page.click("#modeQuit");
    }

    // Quiz Mouvements, s'il existe : une question « touchez » (montrer la réponse), puis une question « quel mouvement » (un choix).
    if (await page.$('#quizMenu .opt[data-mode="motion"]')) {
      await page.click("#btnQuiz");
      await page.click('[data-cours="myo"]');
      await page.click('#quizMenu .opt[data-mode="motion"]');
      await page.waitForFunction(() => document.querySelector("#mvMain .mvprompt") && atlas.motion.ready, null, { timeout: 180000 });
      await shot("4-quiz-mouvements");
      await page.click('#mvMain button:text-is("Montrer")');
      await shot("4-quiz-mouvements-reponse");
      await page.click('#mvMain button:text-is("Suivante")');
      await page.waitForFunction(() => document.querySelector("#mvMain .mvchoices button") && atlas.motion.ready, null, { timeout: 180000 });
      await page.click("#mvMain .mvchoices button >> nth=0");
      await shot("4-quiz-mouvements-choix");
      await page.click("#mExplore");
      await page.waitForFunction(() => document.body.dataset.mode !== "motion");
      await idle(page);
    }

    // Examen de dissection : première région, puis correction et sortie.
    await page.click("#btnQuiz");
    await page.click('#ueTabs [data-ue="1"]');
    await page.click('[data-cours="tp"]');
    await page.click("#btnExam");
    await page.click("#exStart");
    await page.waitForFunction(() => !document.querySelector("#exam").hidden && document.querySelectorAll("#pins .pin").length > 0, null, { timeout: 180000 });
    await shot("5-examen");
    await page.click("#exEnd");
    await shot("6-examen-correction");
    await page.click("#examRes button:text-is(\"Quitter\")");
    await page.waitForFunction(() => document.querySelector("#exam").hidden);

    // Neuroanatomie.
    await page.click("#tBrain");
    await page.waitForFunction(() => document.querySelector("#tBrain").getAttribute("aria-pressed") === "true" && atlas.SYS.find((s) => s.key === "nervous").state === "on", null, { timeout: 180000 });
    await shot("7-cerveau");
    await page.click("#tLobes");
    await page.click("#lobeDeep");
    await shot("7-cerveau-sans-cortex");
    if ((await page.$eval("#lobeDeep", (e) => e.getAttribute("aria-pressed"))) !== "true") errors.push(`${name}: « Limen cérébri seul » n'a pas tout retiré`);
    await page.click("#lobeDeep");
    await page.click('#lobeGrid [data-l="F"][data-side="1"]');
    await shot("7-cerveau-sans-lobe-frontal");
    if (await page.evaluate(() => { const a = window.atlas, s = (i) => a.S.find((x) => x.id === i); return !s("Superior frontal gyrus.l").hidden || s("Superior frontal gyrus.r").hidden || s("Cuneus.l").hidden; })) errors.push(`${name}: « Lobes » n'a pas retiré le seul lobe frontal gauche`);
    await page.click('#lobeGrid [data-l="F"][data-side="1"]');

    // Étude du système nerveux central : un thème, la fiche d'une structure avec ses rapports, ses voisines, puis une coupe du cours.
    await page.click("#tStudy");
    await page.click('#studyThemes [data-t="noyaux"]');
    await page.waitForFunction(() => document.querySelector("#sName").textContent === "Noyaux gris et capsules");
    await shot("7-etude-theme");
    const deplier = () => page.evaluate(() => { if (document.querySelector("#sheet").classList.contains("mini")) document.querySelector("#sToggle").click(); }); // téléphone : fiche repliée
    await deplier();
    await page.click('#sheetBody .link:text-is("Putamen")');
    await page.waitForSelector('#sheetBody button:text-is("Montrer les rapports en 3D")', { state: "attached" });
    await deplier();
    await page.click('#sheetBody button:text-is("Montrer les rapports en 3D")');
    await page.waitForFunction(() => document.querySelector("#aFade").getAttribute("aria-pressed") === "true", null, { timeout: 180000 });
    await shot("7-etude-rapports");
    await page.click("#tStudy");
    await page.click('#studyCuts button:text-is("CF3")');
    await page.waitForFunction(() => !document.querySelector("#cutBar").hidden, null, { timeout: 180000 });
    await shot("7-etude-coupe");
    if (!(await page.$('#sheetBody .link:text-is("Thalamus")'))) errors.push(`${name}: la coupe CF3 ne traverse pas le thalamus`);
    await page.click("#tBrain");
    await shot("8-retour");
    // Les muscles ont leur couleur : une texture absente les rend noirs sans aucune erreur console. Le corps entier en montre 4 % (bureau) à 10 % (téléphone).
    const rouge = await page.evaluate(() => {
      window.atlas.fx.draw();
      const g = window.atlas.renderer.getContext(), w = g.drawingBufferWidth, h = g.drawingBufferHeight, d = new Uint8Array(w * h * 4);
      g.readPixels(0, 0, w, h, g.RGBA, g.UNSIGNED_BYTE, d);
      let n = 0;
      for (let k = 0; k < d.length; k += 4) if (d[k] > 90 && d[k] > 1.6 * d[k + 1]) n++;
      return (100 * n) / (w * h);
    });
    if (rouge < 2) errors.push(`${name}: muscles sans leur couleur (${rouge.toFixed(1)} % de pixels rouges)`);
    // Lobes avec le corps entier : crâne ouvert, un lobe retiré, puis tout remis.
    await page.evaluate(() => window.atlas.setSystem(window.atlas.SYS.find((s) => s.key === "nervous"), true));
    await page.click("#tLobes");
    await page.click("#lobeSkull");
    await page.click('#lobeGrid [data-l="F"][data-side="1"]');
    await shot("8-lobes-corps-entier");
    if (await page.evaluate(() => { const s = (i) => window.atlas.S.find((x) => x.id === i).hidden; return !s("Superior frontal gyrus.l") || s("Superior frontal gyrus.r") || !s("Frontal bone") || s("Sphenoid bone"); })) errors.push(`${name}: « Lobes » avec le corps entier n'a pas retiré la voûte et le lobe frontal gauche`);
    await page.click('#lobeGrid [data-l="F"][data-side="1"]');
    await page.click("#lobeSkull");
    await page.click("#tLobes");
    await page.evaluate(() => window.atlas.setSystem(window.atlas.SYS.find((s) => s.key === "nervous"), false));

    // Mode Mouvement, s'il existe : chaque mouvement à la fin de sa chronologie, la carte d'un muscle, le temps d'image en lecture.
    if (await page.$("#mMotion")) {
      await page.click("#mMotion");
      await page.waitForFunction(() => document.body.dataset.mode === "motion" && window.atlas.motion && atlas.motion.ready, null, { timeout: 180000 });
      for (const id of COURT ? ["coude-flexion"] : await page.evaluate(() => atlas.motion.state.defs.map((d) => d.id))) {
        await page.evaluate((id) => atlas.motion.select(id), id);
        await page.waitForFunction(() => atlas.motion.ready, null, { timeout: 180000 });
        await page.evaluate(() => atlas.motion.seek(1)); // la fin, où un défaut se voit le plus
        await shot(`9-${id}`);
      }
      await page.evaluate(() => atlas.motion.select("coude-flexion"));
      await page.waitForFunction(() => atlas.motion.ready, null, { timeout: 180000 });
      if (!COURT) frames[`${name}-mouvement`] = await frameTime(page);
      await page.click("#mvMain .mvrow >> nth=0");
      await shot("9-carte-muscle");
      await page.click("#mvMain button:text-is(\"Retour au mouvement\")");
      await page.click("#mExplore");
      await shot("10-mouvement-sortie");
    }
    await ctx.close();
  }
  await browser.close();
  srv.close();
  fs.writeFileSync(path.join(out, "temps-image.json"), JSON.stringify(frames, null, 1));
  console.log("temps d'image (ms, médiane / 90e centile, rotation continue) :", JSON.stringify(frames));
  if (errors.length) { console.log("ERREURS CONSOLE :\n" + errors.join("\n")); process.exitCode = 1; }
  else console.log(`OK, aucune erreur console. Captures : ${out}`);
}

// Attend que l'atlas ait fini de charger et de bouger (animation de caméra, couches en chargement), puis deux images.
async function idle(page) {
  await page.waitForFunction(() => atlas.SYS.every((s) => s.state !== "loading") && !atlas.p1Busy, null, { timeout: 180000 });
  await page.waitForTimeout(1500); // plus court : des captures prises avant la fin d'un vol ou de l'image fixe, donc plus comparables
  await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(ok))));
}

// Temps entre deux images pendant une rotation continue de la caméra autour de la cible (le rendu ne se fait qu'au mouvement).
async function frameTime(page) {
  return page.evaluate(() => new Promise((ok) => {
    const cam = atlas.camera, t = atlas.controls.target, d = [];
    let last = 0, k = 0;
    const step = (now) => {
      last && d.push(now - last);
      last = now;
      const v = cam.position.clone().sub(t);
      v.applyAxisAngle({ x: 0, y: 1, z: 0, isVector3: true }, 0.02);
      cam.position.copy(t).add(v);
      if (++k < 90) return requestAnimationFrame(step);
      d.sort((a, b) => a - b);
      ok({ median: +d[d.length >> 1].toFixed(1), p90: +d[Math.floor(d.length * 0.9)].toFixed(1) });
    };
    requestAnimationFrame(step);
  }));
}

if (args[0] === "--compare") await compare(args[1], args[2]);
else await run(args.find((a) => !a.startsWith("--")) || new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-"));
