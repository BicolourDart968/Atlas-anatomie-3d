// Test des gestes au doigt : ce que smoke.mjs ne voit pas (moins d'une minute, vraie carte graphique conseillée).
//   node outils/gestes.mjs             vérifie ; échoue si une suite d'images n'est pas celle attendue
//   node outils/gestes.mjs --sans      mêmes gestes avec atlas.fx.colle, net, vol et appr à false : montre l'ancien comportement, sans juger
// De vrais événements tactiles (CDP) ; à chaque image dessinée on note sa sorte (mouvement ou fixe), ses triangles et la caméra.
// Attendu : que des images de mouvement, allégées dès la première, aucune image fixe sous un doigt, puis une seule image fixe.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), OFF = process.argv.includes("--sans");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".wasm": "application/wasm", ".css": "text/css", ".png": "image/png" };
const errors = [], sleep = (ms) => new Promise((ok) => setTimeout(ok, ms)), r2 = (x) => Math.round(x * 100) / 100;
const check = (ok, text) => { console.log(`  ${ok ? "ok  " : OFF ? "    " : "NON "} ${text}`); if (!ok) errors.push(text); };

// ---- Adaptive resolution, without a browser: the real rsScene and rsStep, on a phone whose frames take ms[level].
function learning() {
  const app = fs.readFileSync(path.join(ROOT, "app.js"), "utf8"), cut = (name) => app.match(new RegExp(`^function ${name}\\([\\s\\S]*?^}`, "m"))[0];
  const run = (appr, ms, frames) => {
    const c = vm.createContext({ FX: { appr }, isTouch: true, one: true, RSL: [1, 0.85, 0.72, 0.6], rsl: 1, rsF: [], rsP: 0, rsG: 0, rsW: 4, rsX: 0, rsD: 1, rsPin: null, rsSeen: new Map(), rsKey: null, rsFar: false,
      Eo: 0, p1Busy: false, p1Q: [], layers: [{ on: true, state: "on" }], fadeActive: () => false, controls: {}, camera: { position: { distanceTo: () => 3 } } });
    vm.runInContext(cut("rsScene") + cut("rsStep"), c);
    for (let g = 1; g <= 60; g++) {
      if (!appr) c.rsF.length = 0;
      for (let k = 0; k < frames; k++) { c.Eo = k; if (appr) c.rsScene(); if (k) c.rsStep(ms[c.rsl]); }
      if (c.rsl === 3) return g;
    }
    return null;
  };
  console.log("résolution, 23 ms à 85 %, 20 à 72 %, 18 à 60 %, gestes de 25 images");
  const before = run(false, [27, 23, 20, 18], 25), after = run(true, [27, 23, 20, 18], 25);
  check(before === null && after !== null && after <= 8, `niveau 60 % atteint en ${after} gestes (sans appr : ${before ?? "jamais, en 60"})`);
}

// ---- In the page: one entry per refresh, with the triangles drawn, the kind of image and the camera it shows (read at its first draw: a
// movement of the finger that comes later moves the camera at once, but is only seen in the next image).
function record() {
  let tris = 0, shown = null;
  const P = WebGL2RenderingContext.prototype, draw = P.drawElements, log = (window.gestes = []);
  P.drawElements = function (mode, n, ...a) { if (!tris) shown = camera() || shown; tris += n / 3; return draw.call(this, mode, n, ...a); };
  let finger = null, down = 0;
  addEventListener("pointerdown", (e) => { down++; finger = [e.clientX, e.clientY]; }, true);
  let moved = 0;
  addEventListener("pointermove", (e) => { finger = [e.clientX, e.clientY]; moved = e.timeStamp; (window.gestesDoigt ||= []).push([moved, e.clientX]); }, true);
  for (const k of ["pointerup", "pointercancel"]) addEventListener(k, (e) => { down--; window.gestesPause = e.timeStamp - moved; }, true);
  const camera = () => {
    if (!window.atlas?.camera) return null;
    const c = atlas.camera.position, t = atlas.controls.target, x = c.x - t.x, y = c.y - t.y, z = c.z - t.z;
    return { az: Math.atan2(x, z), r: Math.hypot(x, y, z), c: c.toArray(), t: t.toArray() };
  };
  let past = null;
  (function look(now) {
    requestAnimationFrame(look); // before the atlas's own: what is read here is the frame before
    if (shown) {
      if (past) log.push({ ...past, ...shown, tris: Math.round(tris), mot: atlas.fx.st[1] });
      past = { at: now, down, x: finger?.[0] };
    }
    tris = 0;
  })(0);
}

learning();
const srv = http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) return res.writeHead(403).end();
  fs.readFile(f, (e, b) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }).end(b)));
});
await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
const browser = await chromium.launch({ args: ["--use-gl=angle", "--ignore-gpu-blocklist"] });
try {
  const H = 844, ctx = await browser.newContext({ viewport: { width: 390, height: H }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  await ctx.addInitScript(record);
  const page = await ctx.newPage(), cdp = await ctx.newCDPSession(page);
  page.on("pageerror", (e) => check(false, `erreur : ${e.message}`));
  await page.goto(`http://127.0.0.1:${srv.address().port}/#fluide`);
  await page.waitForFunction(() => window.atlas && atlas.SYS[0]?.state === "on", null, { timeout: 60000 });
  await page.evaluate(() => atlas.setSystem(atlas.SYS.find((s) => s.key === "muscular"), true));
  await page.waitForFunction(() => atlas.SYS.every((s) => s.state !== "loading") && !atlas.p1Busy && atlas.CHUNKS.every((c) => c.views[1]), null, { timeout: 60000 });
  if (OFF) await page.evaluate(() => Object.assign(atlas.fx, { colle: false, net: false, vol: false, appr: false }));
  await sleep(1500);
  const h = await page.evaluate(() => document.querySelector("#view").clientHeight), rad = (px) => (2 * Math.PI * px) / h;

  // ---- Touches. points: [[x, y], …] ; move() goes from one place to another in ms, at a steady speed to the last event (a little past the end).
  const touch = (type, points) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: points.map(([x, y], id) => ({ x, y, id })) });
  const move = async (from, to, ms) => {
    const t0 = performance.now();
    for (let k = 0; k < 1; ) {
      k = (performance.now() - t0) / ms;
      await touch("touchMove", from.map((p, i) => [p[0] + (to[i][0] - p[0]) * k, p[1] + (to[i][1] - p[1]) * k]));
      await sleep(12);
    }
  };
  const gesture = async (name, work, wait = 2000) => {
    console.log(name);
    await page.evaluate(() => { window.gestes.length = 0; window.gestesDoigt = []; });
    await work();
    await sleep(wait);
    const all = await page.evaluate(() => window.gestes.slice()), drawn = all.filter((f) => f.tris > 1000);
    const text = drawn.map((f) => (f.mot ? "m" : "F")).join("").replace(/m+/g, (m) => `m×${m.length} `).replace(/F/g, "FIXE ");
    console.log(`       ${text}| triangles : ${drawn[0]?.tris} au départ, ${drawn.filter((f) => f.mot).at(-1)?.tris} en mouvement, ${drawn.at(-1)?.tris} à la fin`);
    return { all, drawn };
  };
  const full = await page.evaluate(() => atlas.CHUNKS.reduce((n, c) => n + (c.mesh.visible && !c.empty ? c.all.length / 3 : 0), 0));
  const sequence = ({ drawn }) => {
    const motion = drawn.filter((f) => f.mot);
    check(motion.length > 3 && motion.every((f) => f.tris < full * 0.7), "images de mouvement toutes allégées, la première aussi");
    check(!drawn.some((f) => !f.mot && f.down), "aucune image fixe sous un doigt");
    check(drawn.filter((f) => !f.mot).length === 1 && !drawn.at(-1).mot, "une seule image fixe, la dernière");
  };
  const turned = (a, b) => Math.atan2(Math.sin(b.az - a.az), Math.cos(b.az - a.az)), mid = (a) => [...a].sort((x, y) => x - y)[a.length >> 1];

  // A busy PC can hold the release back; the atlas then takes the finger for one that slows down, as it should. That gesture is made again.
  let g, pause, trail;
  for (let k = 0; k < 6 && !(pause <= 40); k++) {
    g = await gesture("doigt qui glisse et lâche", async () => {
      await touch("touchStart", [[120, 400]]);
      await move([[120, 400]], [[280, 400]], 400);
      await touch("touchEnd", []);
    });
    pause = await page.evaluate(() => window.gestesPause);
    trail = await page.evaluate(() => window.gestesDoigt.slice(-5));
    console.log(`       lâché ${Math.round(pause)} ms après le dernier mouvement`);
  }
  sequence(g);
  {
    const held = g.all.filter((f) => f.down && f.x !== undefined), first = held[0], late = held.filter((f) => f.x > 150 && f.x < 280).map((f) => Math.abs(rad(f.x - 120) + turned(first, f)) / rad(160 / 400));
    check(mid(late) < 5, `retard sur le doigt : ${r2(mid(late))} ms`);
    // The glide dies away as exp(-t / elan) from the image that showed the last movement: its first speed, found from two later images.
    const free = g.all.filter((f) => !f.down && f.at > held.at(-1).at), t0 = held.find((f) => f.x === held.at(-1).x).at, E = 90, left = (f) => Math.exp(-(f.at - t0) / E);
    const finger = rad((trail.at(-1)[1] - trail[0][1]) / (trail.at(-1)[0] - trail[0][0]));
    const w = Math.abs(turned(free[0], free[4])) / (E * (left(free[0]) - left(free[4]))) / finger, far = Math.abs(turned(held.at(-1), free.at(-1))) / finger;
    check(w > 0.8 && w < 1.2, `vitesse au lâcher : ${r2(w)} fois celle du doigt ; élan : ${Math.round(far)} ms de cette vitesse`);
  }

  g = await gesture("doigt posé qui s'arrête 1,2 s, puis part", async () => {
    await touch("touchStart", [[280, 400]]);
    await move([[280, 400]], [[160, 420]], 250);
    await sleep(600);
    await page.evaluate(() => dispatchEvent(new Event("resize")));
    await page.evaluate(() => atlas.controls.dispatchEvent({ type: "change" })); // an image asked for under the finger
    await sleep(600);
    await touch("touchEnd", []);
  });
  sequence(g);
  {
    const up = g.all.findIndex((f, i) => i && !f.down && g.all[i - 1].down);
    check(Math.abs(turned(g.all[up - 1], g.all.at(-1))) < 1e-3, "pas d'élan après un arrêt");
  }

  g = await gesture("quatre gestes courts, 300 ms entre eux", async () => {
    for (let k = 0; k < 4; k++) {
      await touch("touchStart", [[140, 420]]);
      await move([[140, 420]], [[230, 420]], 200);
      await touch("touchEnd", []);
      if (k < 3) await sleep(300);
    }
  });
  sequence(g);

  g = await gesture("pincement et déplacement", async () => {
    await touch("touchStart", [[170, 380], [220, 440]]);
    await move([[170, 380], [220, 440]], [[130, 380], [280, 500]], 300);
    await touch("touchEnd", [[130, 380]]);
    await sleep(30);
    await touch("touchEnd", []);
  });
  check(!g.drawn.some((f) => !f.mot && f.down) && g.drawn.filter((f) => !f.mot).length === 1, "aucune image fixe sous un doigt, une seule à la fin");
  {
    const held = g.all.filter((f) => f.down === 2), last = held.at(-1), k = Math.log(held[0].r / last.r) / 1.5, want = Math.log(Math.hypot(150, 120) / Math.hypot(50, 60));
    check(k / want > 0.85 && k / want < 1.15, `rapprochement pendant le geste : ${r2(k / want)} fois l'écart des doigts`);
    check(g.all.at(-1).r < last.r * 0.98, `le zoom continue sur son élan (${r2(g.all.at(-1).r / last.r)})`);
  }

  // The page is held 400 ms in the first frame of the flight, as a phone is by the sheet and the highlight.
  await page.evaluate(() => {
    const go = atlas.controls._panOffset.set; // camGo resets it: the flight starts
    let once = true;
    atlas.controls._panOffset.set = function (...a) {
      if (once && !atlas.controls.enabled === false && a.every((x) => x === 0) && window.vol) {
        once = false;
        requestAnimationFrame(() => { const t = performance.now(); while (performance.now() - t < 400); });
      }
      return go.apply(this, a);
    };
    window.vol = false;
  });
  g = await gesture("toucher tremblé, puis vol", async () => {
    await touch("touchStart", [[195, 300]]);
    await touch("touchMove", [[198, 301]]);
    await sleep(60);
    await page.evaluate(() => { window.vol = true; });
    await touch("touchEnd", []);
  }, 3500);
  {
    const p = g.all.slice(g.all.findLastIndex((f) => f.down)), a = p[0].c, d = (x, y) => Math.hypot(...x.map((v, i) => v - y[i])), whole = d(a, p.at(-1).c);
    const step = Math.max(...p.slice(1).map((f, i) => d(f.c, p[i].c) / whole)), hole = Math.max(...p.slice(1).map((f, i) => f.at - p[i].at));
    check(whole > 0.05 && hole > 350 && step < 0.12, `blocage de ${Math.round(hole)} ms au départ : plus grand pas ${Math.round(step * 100)} % du trajet`);
    check(!g.drawn.some((f, i) => !f.mot && i < g.drawn.length - 1), "aucune image fixe avant la fin du vol");
  }
  await page.screenshot({ path: path.join(ROOT, "outils", "captures", `gestes${OFF ? "-sans" : ""}.png`) });

  // The mouse keeps its damping.
  await page.mouse.move(150, 300);
  await page.mouse.down();
  await page.mouse.move(200, 300, { steps: 6 });
  const k = await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => requestAnimationFrame(() => ok(atlas.controls.dampingFactor)))));
  await page.mouse.up();
  console.log("souris");
  check(k > 0.05 && k < 0.4, `amortissement gardé (${r2(k)})`);
} finally {
  await browser.close();
  srv.close();
}
console.log(errors.length ? `${errors.length} écart(s)` : "OK");
if (errors.length && !OFF) process.exitCode = 1;
