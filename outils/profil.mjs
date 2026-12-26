// Profil de performance de l'atlas : où passe le temps, phase par phase (chargement de chaque couche, rotation, sélection, recherche,
// cerveau, mouvement, quiz). Le profileur de Chrome échantillonne tous les fils (principal et décodeurs Draco) ; sur la carte
// graphique du PC, contrairement à smoke.mjs.
//   node outils/profil.mjs [nom] [--detaille] [--cpu 4]     écrit outils/captures/profil-<nom>.json et .html (flame graph)
//   node outils/profil.mjs [nom] --couches [--cpu 4]        chaque couche seule dans une page neuve : ce que coûte un premier clic
// --cpu N ralentit N fois le fil principal (pas les workers) : ordre de grandeur d'un téléphone moyen avec 4.
// Ne comparer que deux passes faites sur la même machine, avec les mêmes options.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { writePage } from "./profil-page.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, ".."), OUT = path.join(HERE, "captures");
const args = process.argv.slice(2);
const cpu = args.includes("--cpu") ? +args[args.indexOf("--cpu") + 1] : 1;
const full = args.includes("--detaille"), alone = args.includes("--couches");
const name = args.find((a, k) => !a.startsWith("--") && args[k - 1] !== "--cpu") || "atlas";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".wasm": "application/wasm", ".png": "image/png" };
const CATS = ["devtools.timeline", "disabled-by-default-devtools.timeline", "v8", "disabled-by-default-v8.cpu_profiler", "__metadata"];

const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) return res.writeHead(403).end();
  fs.readFile(f, (e, b) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }).end(b)));
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${srv.address().port}/`;
const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const ctx = await browser.newContext(
  full ? { viewport: { width: 1440, height: 900 }, serviceWorkers: "block" }
    : { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, serviceWorkers: "block" });
await ctx.addInitScript(() => {
  try { localStorage.clear(); localStorage.setItem("atlasHint2", "1"); } catch {}
  addEventListener("webglcontextlost", () => console.error("contexte WebGL perdu"), true);
  let seed = 12345;
  Math.random = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
});
const page = await ctx.newPage();
page.setDefaultTimeout(240000);
const errors = [];
page.on("console", (m) => m.type() === "error" && errors.push(`${phases.at(-1)?.label || "début"} → ${m.text()}`));
page.on("pageerror", (e) => errors.push(e.message));
const cdp = await ctx.newCDPSession(page);
if (cpu > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: cpu });

const settled = () => page.waitForFunction(() => window.atlas && atlas.SYS[0]?.state === "on" && atlas.SYS.every((s) => s.state !== "loading") && !atlas.p1Busy);
const phases = [];

// One trace per phase. `ready` resolves when the user sees the result; the trace runs on until the deferred work is over.
async function phase(label, action, { after = 700, idle = true } = {}) {
  await browser.startTracing(page, { categories: CATS });
  const t0 = performance.now();
  await action();
  const ready = performance.now() - t0;
  if (idle) await settled();
  const done = performance.now() - t0;
  await page.waitForTimeout(after);
  const r = digest(JSON.parse((await browser.stopTracing()).toString()).traceEvents);
  phases.push({ label, ready, done, ...r });
  console.log(`${label.padEnd(34)} prêt ${ready.toFixed(0).padStart(6)} ms  fini ${done.toFixed(0).padStart(6)}  fil principal ${r.busy.toFixed(0).padStart(6)}  plus longue tâche ${r.longest.toFixed(0).padStart(5)}  workers ${r.workerBusy.toFixed(0).padStart(6)}`);
}

// Trace events -> call trees (µs) of the page's main thread and of the workers, busy time, longest task, native work by name.
function digest(ev) {
  const threads = new Map();
  for (const e of ev) if (e.name === "thread_name") threads.set(e.pid + ":" + e.tid, e.args.name);
  const profs = new Map();
  for (const e of ev) if (e.name === "Profile") profs.set(e.pid + ":" + e.id, { tid: e.pid + ":" + e.tid, t: e.args.data.startTime, nodes: new Map(), total: 0 });
  const chunks = ev.filter((e) => e.name === "ProfileChunk").sort((a, b) => a.ts - b.ts);
  const pageUrl = (p) => [...p.nodes.values()].some((n) => /\/app\.js/.test(n.url));
  for (const e of chunks) {
    const p = profs.get(e.pid + ":" + e.id), d = e.args.data;
    if (!p) continue;
    for (const n of d.cpuProfile?.nodes || [])
      p.nodes.set(n.id, { parent: n.parent, name: n.callFrame.functionName, url: n.callFrame.url || "", line: n.callFrame.lineNumber, col: n.callFrame.columnNumber, self: 0 });
    // timeDeltas[k] is the time before sample k: it belongs to the sample before it.
    (d.cpuProfile?.samples || []).forEach((s, k) => {
      const dt = d.timeDeltas[k];
      if (p.last != null && dt > 0) p.nodes.get(p.last).self += dt;
      p.last = s;
    });
  }
  const tree = (list) => {
    const root = { n: "(tout)", v: 0, s: 0, c: new Map() };
    for (const p of list)
      for (const n of p.nodes.values()) {
        if (!n.self || n.name === "(idle)" || n.name === "(root)") continue;
        const stack = [];
        for (let x = n; x && x.name !== "(root)"; x = p.nodes.get(x.parent)) stack.push(x);
        let at = root;
        at.v += n.self;
        for (const x of stack.reverse()) {
          const f = x.url.replace(/^.*\/(?=[^/]+$)/, "").replace(/^[0-9a-f-]{36}$/, "worker");
          const key = (x.name || "(anonyme)") + (f ? ` ${f}:${x.line + 1}${/three\.bundle|worker/.test(f) ? ":" + (x.col + 1) : ""}` : "");
          if (!at.c.has(key)) at.c.set(key, { n: key, v: 0, s: 0, c: new Map() });
          at = at.c.get(key);
          at.v += n.self;
        }
        at.s += n.self;
      }
    const out = (x) => ({ n: x.n, v: Math.round(x.v), s: Math.round(x.s), c: [...x.c.values()].map(out).sort((a, b) => b.v - a.v) });
    return out(root);
  };
  const all = [...profs.values()], mains = all.filter((p) => threads.get(p.tid) === "CrRendererMain" && pageUrl(p));
  const workers = all.filter((p) => /Worker/i.test(threads.get(p.tid) || ""));
  const tid = mains[0]?.tid, onMain = ev.filter((e) => e.ph === "X" && e.pid + ":" + e.tid === tid);
  const tasks = onMain.filter((e) => /RunTask$/.test(e.name)).map((e) => e.dur / 1000);
  const native = {};
  for (const e of onMain) if (/^(Layout|UpdateLayoutTree|Paint|PrePaint|Layerize|Commit|ParseHTML|MajorGC|MinorGC|V8\.GC_.*|v8\.compile|HitTest)$/.test(e.name)) native[e.name] = (native[e.name] || 0) + e.dur / 1000;
  return {
    busy: tasks.reduce((a, b) => a + b, 0),
    longest: Math.max(0, ...tasks),
    long: tasks.filter((d) => d > 50).length,
    blocking: tasks.reduce((a, d) => a + Math.max(0, d - 50), 0),
    native, main: tree(mains), workers: tree(workers), workerBusy: tree(workers).v / 1000,
  };
}

// 90 images d'orbite, une par image d'écran.
const orbit = () => page.evaluate(() => new Promise((ok) => {
  const cam = atlas.camera, t = atlas.controls.target;
  let k = 0;
  const step = () => {
    const v = cam.position.clone().sub(t);
    v.applyAxisAngle({ x: 0, y: 1, z: 0, isVector3: true }, 0.02);
    cam.position.copy(t).add(v);
    ++k < 90 ? requestAnimationFrame(step) : ok();
  };
  requestAnimationFrame(step);
}));

// Temps de la carte graphique, passe par passe, pour une image immobile puis en mouvement (médiane de 9).
const gpu = (label) => page.evaluate(async (label) => {
  const r = atlas.renderer, gl = r.getContext(), X = gl.getExtension("EXT_disjoint_timer_query_webgl2");
  const res = { label, timer: !!X, chunks: atlas.CHUNKS.filter((c) => c.mesh.visible && c.mesh.parent.visible).length };
  const layers = {};
  for (const c of atlas.CHUNKS) if (c.mesh.visible && c.mesh.parent.visible) {
    const k = atlas.SYS[c.sys].key, n = Math.min(c.mesh.geometry.drawRange.count, c.mesh.geometry.index.count) / 3;
    layers[k] = (layers[k] || 0) + n;
  }
  res.layers = layers;
  const orig = r.render, med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  const raf = () => new Promise(requestAnimationFrame);
  for (const mot of [false, true]) {
    atlas.fx.mot = mot;
    const passes = [], cpu = [];
    let tris = 0, calls = 0;
    for (let k = 0; k < 12; k++) {
      const qs = [];
      tris = calls = 0;
      r.render = function (s, c) {
        const q = X && gl.createQuery();
        if (q) gl.beginQuery(X.TIME_ELAPSED_EXT, q);
        orig.call(r, s, c);
        if (q) { gl.endQuery(X.TIME_ELAPSED_EXT); qs.push(q); }
        tris += r.info.render.triangles; calls += r.info.render.calls;
      };
      const t = performance.now();
      atlas.fx.draw();
      cpu.push(performance.now() - t);
      r.render = orig;
      for (let w = 0; w < 15 && qs.some((q) => !gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)); w++) await raf();
      if (k > 2 && qs.every((q) => gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE))) qs.forEach((q, i) => (passes[i] ||= []).push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6));
    }
    res[mot ? "mouvement" : "fixe"] = { passes: passes.map((p) => +med(p).toFixed(2)), cpu: +med(cpu).toFixed(2), tris: Math.round(tris), calls };
  }
  atlas.fx.mot = null;
  return res;
}, label);

const layer = (key) => page.evaluate((k) => atlas.setSystem(atlas.SYS.find((s) => s.key === k), true), key);
const sel = (id) => page.evaluate((id) => atlas.select(atlas.S.find((s) => s.id === id), { focus: true }), id);
const gpus = [];

const open = async () => {
  await page.goto(`${base}?${phases.length}#${full ? "detaille" : "fluide"}`);
  await page.waitForFunction(() => window.atlas && atlas.SYS[0].state === "on");
};

if (alone) {
  // Les fascias ne sont corrigées qu'au chargement de la couche suivante : les articulations, légères, le déclenchent.
  for (const [k, ...more] of [["muscular"], ["arteries"], ["nervous"], ["fascia", "joints"]]) {
    await open();
    await settled();
    await page.waitForTimeout(800);
    await phase([k, ...more].join(" puis "), async () => { for (const x of [k, ...more]) await layer(x); });
  }
} else {
await phase("Démarrage (squelette)", open, { after: 1500 });
await phase("Rotation, squelette seul", orbit);
gpus.push(await gpu("squelette seul"));
const layerKeys = await page.evaluate(() => atlas.SYS.map((s) => s.key));
await phase("Couche muscular", () => layer("muscular"), { after: 1500 });
await phase("Rotation, os et muscles", orbit);
gpus.push(await gpu("os et muscles"));
for (const k of ["arteries", "veins", "nervous", "fascia", ...layerKeys.filter((k) => !/^(skeletal|muscular|arteries|veins|nervous|fascia)$/.test(k))]) await phase(`Couche ${k}${k === "joints" ? " + correction des fascias" : ""}`, () => layer(k)); // les fascias attendent la couche suivante
await phase("Rotation, toutes couches", orbit);
gpus.push(await gpu("toutes couches"));
await phase("Sélection et cadrage", async () => { await sel("Humerus.l"); await page.waitForTimeout(900); });
await phase("Masquer 5 structures", () => page.evaluate(async () => { for (let k = 0; k < 5; k++) { document.querySelector("#aHide").click(); await new Promise(requestAnimationFrame); await new Promise(requestAnimationFrame); atlas.select(atlas.S.filter((s) => s.sys === 0)[k * 9 + 3]); } }));
await phase("Toucher la vue (raycast)", () => page.evaluate(async () => {
  document.querySelector("#sClose").click();
  const c = document.querySelector("#view");
  for (let k = 0; k < 8; k++) {
    atlas.pick(...(atlas.pick.length >= 2 ? [c.clientWidth * (0.35 + 0.04 * k), c.clientHeight * (0.25 + 0.06 * k)] : [{ clientX: c.clientWidth / 2, clientY: c.clientHeight / 2 }]));
    await new Promise(requestAnimationFrame);
  }
}));
await phase("Recherche (« biceps brachial »)", async () => {
  await page.evaluate(async () => { const q = document.querySelector("#q"); q.focus(); for (let k = 1; k <= 16; k++) { q.value = "biceps brachial".slice(0, k); q.dispatchEvent(new Event("input", { bubbles: true })); await new Promise(requestAnimationFrame); } q.value = ""; q.dispatchEvent(new Event("input", { bubbles: true })); });
});
await page.keyboard.press("Escape");
await phase("Mode Cerveau", () => page.evaluate(() => document.querySelector("#tBrain").click()), { after: 1500 });
await phase("Coupe du cerveau (curseur)", async () => {
  await page.evaluate(() => { document.querySelector("#tStudy").click(); });
  await page.waitForSelector("#studyCuts button", { state: "attached" });
  await page.evaluate(async () => {
    [...document.querySelectorAll("#studyCuts button")].find((b) => b.textContent === "CF3").click();
    while (document.querySelector("#cutBar").hidden) await new Promise(requestAnimationFrame);
    const e = document.querySelector("#cutBar input[type=range]"), a = +e.min, b = +e.max;
    for (let k = 0; k < 40; k++) { e.value = a + ((b - a) * (k + 5)) / 50; e.dispatchEvent(new Event("input", { bubbles: true })); await new Promise(requestAnimationFrame); }
  });
});
await page.evaluate(() => document.querySelector("#tBrain").click());
await settled();
await phase("Mode Mouvement (entrée)", async () => { await page.evaluate(() => document.querySelector("#mMotion").click()); await page.waitForFunction(() => atlas.motion.ready); });
const defs = await page.evaluate(() => atlas.motion.state.defs.map((d) => d.id));
await phase("Mouvement : 6 changements", async () => {
  for (let k = 0; k < 6; k++) { await page.evaluate((id) => atlas.motion.select(id), defs[Math.floor((k * defs.length) / 6)]); await page.waitForFunction(() => atlas.motion.ready); }
});
await phase("Mouvement : lecture 3 s", () => page.waitForTimeout(3000));
await page.evaluate(() => atlas.motion.seek(0.5));
gpus.push(await gpu("mode Mouvement"));
await page.evaluate(() => document.querySelector("#mExplore").click());
await settled();
await phase("Quiz Localiser", async () => { await page.evaluate(() => { document.querySelector("#btnQuiz").click(); document.querySelector('#quizMenu .opt[data-mode="find"]').click(); }); await page.waitForFunction(() => !document.querySelector("#quiz").hidden); });
}

const fixes = await page.evaluate(() => atlas.p1.filter((x) => x.ms).map((x) => [x.id, x.ms]).sort((a, b) => b[1] - a[1]));
const mem = await page.evaluate(() => {
  let geo = 0; const seen = new Set();
  for (const c of atlas.CHUNKS) for (const a of [...Object.values(c.geo.attributes), c.allAttr, c.drawAttr]) if (a && !seen.has(a.array)) { seen.add(a.array); geo += a.array.byteLength; }
  return { tas: performance.memory?.usedJSHeapSize, geometrie: geo };
});
const card = await page.evaluate(() => { const gl = atlas.renderer.getContext(), x = gl.getExtension("WEBGL_debug_renderer_info"); return x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : "?"; });
await browser.close();
srv.close();
const report = { name, quality: full ? "Détaillée" : "Fluide", cpu, card, mem, gpus, fixes, phases, errors };
fs.mkdirSync(OUT, { recursive: true });
fs.writeFileSync(path.join(OUT, `profil-${name}.json`), JSON.stringify(report));
writePage([report], path.join(OUT, `profil-${name}.html`));
console.log(JSON.stringify({ card, mem, gpus }, null, 1));
if (errors.length) console.log("ERREURS CONSOLE :\n" + errors.join("\n"));
