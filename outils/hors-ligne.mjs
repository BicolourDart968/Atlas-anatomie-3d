// Test du mode hors ligne (sw.js, horsligne.js) : node outils/hors-ligne.mjs   (quelques minutes, mêmes prérequis que smoke.mjs)
// Sert l'atlas sous un sous-chemin avec les en-têtes de GitHub Pages (même Last-Modified pour toute une mise en ligne, ETag, 304). Le
// serveur sait simuler une mise en ligne (fichiers remplacés en mémoire, rien n'est écrit dans le dépôt), une panne et un silence.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = path.join(ROOT, "outils", "captures", "hors-ligne");
fs.mkdirSync(OUT, { recursive: true });
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const site = { files: new Map(), stamp: Date.parse("2026-01-01T10:00:00Z"), own: new Map(), mode: "ok", hits: {} };
const read = (p) => site.files.get(p) ?? fs.readFileSync(path.join(ROOT, p), "utf8");
// Une mise en ligne : tous les fichiers changent de date, ceux de `changes` changent de contenu.
const deploy = (changes) => { site.stamp += 3600e3; site.own.clear(); for (const [p, f] of Object.entries(changes)) site.files.set(p, f(read(p))); };

const srv = http.createServer((req, res) => {
  if (site.mode === "panne") return req.socket.destroy();
  if (site.mode === "silence") return;
  const url = decodeURIComponent(new URL(req.url, "http://x").pathname);
  const p = url.replace(/^\/Atlas\//, "") || "index.html", f = path.join(ROOT, p);
  if (!url.startsWith("/Atlas/") || !f.startsWith(ROOT) || !(site.files.has(p) || fs.existsSync(f))) return res.writeHead(404).end();
  site.hits[p] = (site.hits[p] || 0) + 1;
  const body = site.files.has(p) ? Buffer.from(site.files.get(p)) : fs.readFileSync(f), stamp = site.own.get(p) ?? site.stamp;
  const head = { Server: "GitHub.com", "Last-Modified": new Date(stamp).toUTCString(), ETag: `"${stamp / 1000}-${body.length}"`, "Cache-Control": "max-age=600", "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" };
  if (req.headers["if-none-match"] === head.ETag) return res.writeHead(304, head).end();
  res.writeHead(200, head).end(body);
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${srv.address().port}/Atlas/`;

let failed = 0;
const check = (what, ok, detail = "") => { failed += !ok; console.log(`${ok ? "ok   " : "ÉCHEC"} ${what}${ok ? "" : " " + JSON.stringify(detail)}`); };
const until = async (f, ms = 60000) => { for (const end = Date.now() + ms; Date.now() < end; await new Promise((ok) => setTimeout(ok, 300))) if (await f()) return true; return false; };

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
async function open() {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  const page = await ctx.newPage();
  page.setDefaultTimeout(180000);
  page.on("dialog", (d) => d.accept());
  return { ctx, page };
}
const shown = (page) => page.waitForFunction(() => window.atlas?.SYS[0]?.state === "on");
const reload = async (page) => { const t = Date.now(); await page.reload({ waitUntil: "commit" }); const ms = Date.now() - t; await shown(page); return ms; };
const cached = (page) => page.evaluate(async () => {
  const out = [];
  for (const k of await caches.keys()) for (const q of await (await caches.open(k)).keys()) out.push(k.split(" ")[2] + " " + q.url.split("/Atlas/").pop());
  return out;
});
const snapshots = (page) => page.evaluate(async () => (await caches.keys()).filter((k) => k.includes(" code ")).length);
const status = (page, p) => page.evaluate((p) => fetch(p).then((r) => r.status, () => 0), p);
const settled = (page) => page.waitForFunction(() => !document.querySelector("#offline").hidden);
const humerus = async (page) => {
  await page.evaluate(() => atlas.select(atlas.S.find((s) => s.id === "Humerus.l"), { focus: true }));
  return page.textContent("#sName");
};

try {
  const { ctx, page } = await open();
  // ---- Première visite, puis panne de réseau.
  await page.goto(base + "#fluide");
  await shown(page);
  await settled(page);
  await humerus(page);
  check("première visite : le squelette déjà vu est gardé", await until(async () => (await cached(page)).some((f) => f.startsWith("modeles data/modeles/skeletal.bin"))), await cached(page));
  check("première visite : les textes déjà lus aussi", await until(async () => (await cached(page)).some((f) => f.endsWith("data/desc/skeletal.json"))));
  check("première visite : aucune autre couche téléchargée", !(await cached(page)).some((f) => /(muscular|nervous|models)/.test(f)), await cached(page));
  const cdp = await ctx.newCDPSession(page);
  const { errors } = await cdp.send("Page.getAppManifest"), { installabilityErrors } = await cdp.send("Page.getInstallabilityErrors");
  // Les fenêtres privées de Playwright ne permettent jamais l'installation : seule erreur admise.
  check("manifeste valide, installable", !errors.length && installabilityErrors.every((e) => e.errorId === "in-incognito"), { errors, installabilityErrors });

  // ---- « Ajouter à l'écran d'accueil » : une fenêtre privée ne propose jamais l'installation, l'événement du navigateur est donc imité.
  const words = () => page.textContent("#installState"), press = () => page.click("#installGo"); // un vrai toucher : le bouton doit se voir
  await page.click('[data-pop="settings"]');
  await press();
  check("icône : sans proposition du navigateur, le chemin par son menu", /menu du navigateur/.test(await words()), await words());
  const propose = (outcome) => page.evaluate((outcome) => {
    const e = new Event("beforeinstallprompt", { cancelable: true });
    e.prompt = async () => { window.asked = (window.asked || 0) + 1; if (!outcome) throw new Error("refus"); };
    e.userChoice = outcome ? Promise.resolve({ outcome }) : new Promise(() => {});
    dispatchEvent(e);
    return e.defaultPrevented;
  }, outcome);
  check("icône : la proposition du navigateur est gardée pour le bouton", await propose("accepted"));
  await press();
  check("icône : le bouton la lance", (await page.evaluate(() => window.asked)) === 1 && await until(async () => /Ajout en cours/.test(await words()), 3000), await words());
  await propose(null);
  await press();
  check("icône : refusée par le navigateur, le chemin par son menu", await until(async () => /menu du navigateur/.test(await words()), 3000), await words());
  await page.evaluate(() => dispatchEvent(new Event("appinstalled")));
  check("icône : ajoutée, le bouton s'en va", /C'est fait/.test(await words()) && await page.evaluate(() => document.querySelector("#installGo").hidden));
  await page.click("#settings [data-close]");

  site.mode = "panne";
  await reload(page);
  check("hors ligne : l'atlas s'ouvre et une structure se sélectionne", /humérus/i.test(await humerus(page)));
  check("hors ligne : le texte déjà lu est là", (await status(page, "data/desc/skeletal.json")) === 200);
  await page.fill("#q", "biceps");
  check("hors ligne : la recherche répond", /biceps/i.test(await page.textContent("#results")));
  await page.screenshot({ path: path.join(OUT, "hors-ligne.png") });

  // ---- Mise en ligne : tout de suite la nouvelle version, sans retélécharger les modèles inchangés.
  site.mode = "ok";
  const modelHits = site.hits["data/modeles/skeletal.bin"];
  deploy({ "index.html": (s) => s.replace("<title>", '<title data-v="2">'), "app.js": (s) => s + "\nwindow.v = 2;", "data/facts.json": (s) => s.replace("{", '{"v":2,'), "data/desc/skeletal.json": (s) => s.replace("{", '{"v":2,') });
  await reload(page);
  const versions = () => page.evaluate(async () => [document.querySelector("title").dataset.v, String(window.v), String((await (await fetch("data/facts.json")).json()).v), String((await (await fetch("data/desc/skeletal.json")).json()).v)].join());
  check("mise en ligne : page, code et données nouveaux au premier rechargement", (await versions()) === "2,2,2,2", await versions());
  check("mise en ligne : modèle inchangé non retéléchargé", site.hits["data/modeles/skeletal.bin"] === modelHits, [modelHits, site.hits["data/modeles/skeletal.bin"]]);
  check("mise en ligne : l'ancien cache est supprimé", await until(async () => (await snapshots(page)) === 1));
  site.mode = "panne";
  await reload(page);
  check("puis hors ligne : la nouvelle version, entière", (await versions()) === "2,2,2,2", await versions());

  // ---- Un modèle change.
  site.mode = "ok";
  const { createHash } = await import("node:crypto");
  const model = fs.readFileSync(path.join(ROOT, "data/modeles/skeletal.bin"));
  model[model.indexOf('"source":"') + 10] ^= 1; // le reste doit rester lisible
  deploy({ "data/modeles/skeletal.bin": () => model, "data/versions.json": (s) => { const v = JSON.parse(s); v.files["data/modeles/skeletal.bin"] = [model.length, createHash("sha256").update(model).digest("hex").slice(0, 16)]; return JSON.stringify(v); } });
  await reload(page);
  const hash = async (b) => createHash("sha256").update(Buffer.from(b)).digest("hex"), served = await page.evaluate(async () => [...new Uint8Array(await (await fetch("data/modeles/skeletal.bin")).arrayBuffer())]);
  check("modèle modifié : le nouveau est servi", (await hash(served)) === (await hash(model)), served.length);
  check("modèle modifié : l'ancien est supprimé", await until(async () => (await cached(page)).filter((f) => f.includes("data/modeles/skeletal.bin")).length === 1), await cached(page));

  // ---- Serveur muet : la copie après un court délai. Mise en ligne à moitié faite : l'ancienne version, entière.
  await until(async () => (await snapshots(page)) === 1);
  site.mode = "silence";
  const ms = await reload(page);
  check(`réseau muet : la copie en ${ms} ms`, ms < 6000);
  site.mode = "ok";
  srv.closeAllConnections(); // les requêtes sans réponse occupent les six connexions du navigateur : la suite échouait selon le moment
  deploy({ "app.js": (s) => s + "\nwindow.v = 3;", "index.html": (s) => s.replace('data-v="2"', 'data-v="3"') });
  site.own.set("data/facts.json", site.stamp - 3600e3);
  await reload(page);
  check("mise en ligne à moitié faite : pas de mélange", (await versions()).startsWith("2,2,2"), await versions());
  const refused = await status(page, "data/desc/muscular.json");
  check("page ancienne : un fichier de la nouvelle version est refusé", refused === 503, refused);
  // Un autre onglet reçoit la nouvelle version : celui-ci est prévenu.
  site.own.clear();
  const tab = await ctx.newPage();
  await tab.goto(base + "#fluide");
  await tab.waitForFunction(() => window.v === 3, null, { timeout: 180000 });
  check("nouvelle version : l'onglet resté ouvert est prévenu", await until(() => page.isVisible("#newVersion")));
  await page.screenshot({ path: path.join(OUT, "nouvelle-version.png") });
  await tab.close();

  // ---- « Garder l'atlas hors ligne »
  await page.click("#newVersion .btn");
  await page.waitForFunction(() => window.v === 3);
  await shown(page);
  await settled(page);

  // ---- Fenêtre restée ouverte : au retour, elle cherche une nouvelle version (deux fois par minute au plus).
  const back = () => page.evaluate(() => dispatchEvent(new Event("focus"))), code = site.hits["app.js"], pages = site.hits["index.html"];
  check("retour sans mise en ligne : une seule requête, pas de bandeau", await until(async () => (await back(), site.hits["index.html"] > pages), 45000) && (await page.waitForTimeout(2000), site.hits["index.html"] === pages + 1 && site.hits["app.js"] === code && !(await page.isVisible("#newVersion"))), [pages, site.hits["index.html"], code, site.hits["app.js"]]);
  deploy({ "app.js": (s) => s + "\nwindow.retour = 1;" });
  check("retour après une mise en ligne : le bandeau s'affiche", await until(async () => (await back(), page.isVisible("#newVersion")), 60000));
  check("la page ouverte garde sa version jusqu'au rechargement", !(await page.evaluate(() => fetch("app.js").then((r) => r.text()))).includes("window.retour"));
  await page.click("#newVersion .btn");
  await page.waitForFunction(() => window.retour === 1);
  await shown(page);
  await settled(page);
  await page.click('[data-pop="settings"]');
  await page.waitForFunction(() => /Mo\)/.test(document.querySelector("#offlineGo").textContent));
  console.log("      bouton :", await page.textContent("#offlineGo"));
  await page.locator("#offline").scrollIntoViewIfNeeded();
  await page.screenshot({ path: path.join(OUT, "reglages.png") });
  await page.click("#offlineGo");
  await page.waitForFunction(() => document.querySelector("#offlineBar").value > 0.4);
  await page.screenshot({ path: path.join(OUT, "progression.png") });
  check("garder : terminé", await until(async () => /est gardé/.test(await page.textContent("#offlineState")), 180000), await page.textContent("#offlineState"));
  await page.screenshot({ path: path.join(OUT, "garde.png") });
  check("garder : la qualité Détaillée n'est pas téléchargée", !(await cached(page)).some((f) => f.includes("models/skeletal.json")));
  site.mode = "panne";
  await reload(page);
  await page.evaluate(() => Promise.all(["muscular", "regions", "nervous"].map((k) => atlas.setSystem(atlas.SYS.find((s) => s.key === k), true))));
  check("garder : des couches jamais ouvertes s'affichent hors ligne", await page.evaluate(() => ["muscular", "regions", "nervous"].every((k) => atlas.SYS.find((s) => s.key === k).state === "on")));
  check("garder : les textes aussi", (await status(page, "data/desc/muscular.json")) === 200 && (await status(page, "data/mouvements.json")) === 200);
  await page.click("#btnQuiz");
  await page.click('#ueTabs [data-ue="1"]');
  await page.click('[data-cours="cas"]');
  await page.click("#quizChoices button >> nth=0");
  check("garder : un cas clinique se joue hors ligne", await until(() => page.evaluate(() => atlas.cases.targets.length > 0 && !atlas.quiz.lock)), await page.textContent("#quizPrompt"));
  await page.click("#modeQuit");
  site.mode = "ok";
  await reload(page);
  await settled(page);
  await page.click('[data-pop="settings"]');
  await page.click("#offlineForget");
  check("supprimer : les modèles sont effacés", await until(async () => !(await cached(page)).some((f) => f.startsWith("modeles"))), await cached(page));
  await ctx.close();

  // ---- Stockage plein.
  const full = await open();
  await full.page.goto(base + "#fluide");
  await shown(full.page);
  await settled(full.page);
  const quota = await full.ctx.newCDPSession(full.page);
  const { usage } = await quota.send("Storage.getUsageAndQuota", { origin: new URL(base).origin });
  await quota.send("Storage.overrideQuotaForOrigin", { origin: new URL(base).origin, quotaSize: Math.round(usage + 3e6) });
  await full.page.click('[data-pop="settings"]');
  await full.page.click("#offlineGo");
  check("stockage plein : dit clairement, reprise proposée", await until(async () => /Plus assez de place/.test(await full.page.textContent("#offlineState"))), await full.page.textContent("#offlineState"));
  await full.page.screenshot({ path: path.join(OUT, "plein.png") });
  await quota.send("Storage.overrideQuotaForOrigin", { origin: new URL(base).origin, quotaSize: 1000 });
  deploy({ "app.js": (s) => s + "\nwindow.v = 4;" });
  await reload(full.page);
  check("stockage plein : la nouvelle version arrive quand même", (await full.page.evaluate(() => window.v)) === 4);
  await full.ctx.close();
} catch (e) {
  failed++;
  console.error(e);
}
await browser.close();
srv.closeAllConnections();
srv.close();
console.log(failed ? `${failed} échec(s)` : `Tout est bon. Captures : ${OUT}`);
process.exitCode = failed ? 1 : 0;
