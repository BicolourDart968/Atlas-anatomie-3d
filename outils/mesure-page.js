// ---- Measurement on a real phone (?mesure in the URL, see outils/mesure.mjs). Loaded by index.html in that mode only, before app.js.
// It runs by itself in two page loads: the first measures everything; the second (?mesure=suite) starts at 9 Mb/s.
// ?mesure=demarrage only starts the atlas, four times (20 seconds); ?mesure=pres only turns close views, with and without the fine fibres (1 minute). The results are sent after each step, so a tab that crashes leaves
// what came before, and the step it died in.
// ?mesure=gestes (about 2 minutes) plays short gestures with real pointer events on the canvas, then asks for 40 seconds with the finger.
// ?mesure=essais (about 7 minutes) compares each FX switch off and on (see the two blocks « Gestures » and « Switches » below).
// Frames are timed in two ways:
// - turn(): the camera turns as under a finger, the intervals between frames are kept. That is what is seen, but never faster than the
//   screen refreshes, so two fast settings look equal;
// - cost(): frames drawn one after the other, each waited for (readPixels of one pixel). No cap, but processor and graphics chip no
//   longer overlap: for comparing settings with each other, not for a frame rate.
(function () {
  "use strict";
  const KEY = "atlas-mesure", mode = new URLSearchParams(location.search).get("mesure"), second = mode === "suite", boots = mode === "demarrage", near = mode === "pres", played = mode === "gestes", tried = mode === "essais";
  const PART = boots ? "tours" : near ? "pres" : played ? "gestes" : tried ? "essais" : null; // the key of the run that each short mode fills
  const kindOf = (r) => ["tours", "pres", "gestes", "essais"].find((k) => r?.[k]) || null;
  let STEPS = boots ? 4 : near ? 6 : played ? 7 : tried ? 40 : 25; // essais: counted again once the switches are known
  // &leger: one frame per setting in cost(), to try the page on a PC. Frames in a row hang the driver of an Intel Iris Xe (lost context, frozen PC).
  const LIGHT = /[?&]leger(&|$)/.test(location.search);
  const ESSAI = (/[?&](essai=[^&]*)/.exec(location.search) || [])[1]; // ?essai=a,b (see index.html): kept across the reloads
  const KEPT = (LIGHT ? "&leger" : "") + (ESSAI ? "&" + ESSAI : "");
  const raf = () => new Promise(requestAnimationFrame), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const r1 = (x) => Math.round(x * 10) / 10, sum = (a) => a.reduce((x, y) => x + y, 0);
  const quant = (a, q) => (a.length ? r1([...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * q))]) : null);

  const isSwitch = (n) => typeof atlas.fx[n] === "boolean"; // a name this version of the atlas does not have is neither lit (index.html) nor tried

  // ---- The run, kept across the two loads. part: 1 first load, 2 about to load again, 3 second load.
  let run = null, broken = false, sent = null, hidden = 0;
  try { run = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
  if (boots) {
    if (!run?.tours || run.fini) run = null;
  } else if (kindOf(run) !== PART) run = null;
  if (boots && run) run.numero = run.tours.length;
  else if (run && !run.fini && (second ? run.part === 3 : run.part === 1)) broken = true;
  else if (second && run?.part === 2) run.part = 3;
  else run = { id: new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 19).replace("T", "-").replace(/:/g, ""), part: second ? 3 : 1, numero: 0, etape: "démarrage", mesures: {}, couches: {}, erreurs: [], contextesPerdus: [], ...(PART ? { [PART]: boots ? [] : {} } : {}) };
  const keep = () => { try { sessionStorage.setItem(KEY, JSON.stringify(run)); } catch {} };
  keep();
  const send = async () => {
    keep();
    try { sent = (await fetch("resultats", { method: "POST", body: JSON.stringify(run) })).ok; } catch { sent = false; }
  };
  const flow = (mbps) => fetch("debit", { method: "POST", body: String(mbps) }).then((r) => r.ok, () => false);

  addEventListener("error", (e) => run.erreurs.push(`${run.etape} : ${e.message}`));
  addEventListener("unhandledrejection", (e) => run.erreurs.push(`${run.etape} : ${e.reason?.message || e.reason}`));
  addEventListener("webglcontextlost", () => (run.contextesPerdus.push(run.etape), keep()), true);
  document.addEventListener("visibilitychange", () => (document.hidden ? hidden++ : awake()));
  const awake = () => navigator.wakeLock?.request("screen").catch(() => {});

  // ---- Freezes: the longest time without a frame since watch() was called. Long tasks tell the page's own share, where the browser has them.
  let gap = 0, gapLast = 0, tasks = [];
  (function look(now) { if (gapLast) gap = Math.max(gap, now - gapLast); gapLast = now; requestAnimationFrame(look); })(0);
  try { new PerformanceObserver((l) => tasks.push(...l.getEntries().map((e) => e.duration))).observe({ type: "longtask", buffered: true }); } catch { tasks = null; }
  const watch = () => { gap = 0; if (tasks) tasks.length = 0; };
  const frozen = () => ({ blocage: Math.round(gap), ...(tasks ? { tache: Math.round(Math.max(0, ...tasks)) } : {}) });

  // ---- Panel: small, still, over the bottom bar. The page takes no touch, but one keeps the screen lit.
  const panel = document.createElement("div");
  panel.style.cssText = "position:fixed;left:0;right:0;bottom:0;z-index:99;background:#151c24;color:#e8edf2;font:15px/1.4 system-ui,sans-serif;padding:12px 16px calc(12px + env(safe-area-inset-bottom));border-top:1px solid #3a4754;pointer-events:auto;box-sizing:border-box";
  const say = (text) => {
    if (!panel.firstChild) panel.innerHTML = '<b></b><div style="height:6px;background:#263240;border-radius:3px;margin:8px 0"><i style="display:block;height:6px;border-radius:3px;background:#5fb3a1"></i></div><small>Environ ' + (tried ? 10 : 2) + ' minutes. Touchez l\'écran de temps en temps pour qu\'il ne s\'éteigne pas, et restez sur cette page.</small>';
    panel.querySelector("b").textContent = text;
    panel.querySelector("i").style.width = Math.min(100, (run.numero / STEPS) * 100) + "%";
  };

  // ---- A step. Redone once if the page went out of sight meanwhile (an opening cannot be: it is marked instead).
  async function step(name, work, once) {
    run.etape = name;
    run.numero++;
    say(`Mesure en cours : ${name}`);
    keep();
    for (let k = 0; k < 2; k++) {
      while (document.hidden) await sleep(300);
      await sleep(250);
      const h = hidden;
      try {
        const r = await work();
        if (r && hidden !== h) r.masquee = true;
      } catch (e) {
        run.erreurs.push(`${name} : ${e.message}`);
      }
      if (hidden === h || once) break;
    }
    await send();
  }

  // ---- Scenes
  const gl = () => atlas.renderer.getContext(), layer = (k) => atlas.SYS.find((s) => s.key === k);
  const view = (target, dist) => {
    atlas.controls.target.set(...target);
    atlas.camera.position.set(target[0], target[1], target[2] + dist);
    atlas.controls.update();
  };
  const whole = () => { const t = Math.tan((atlas.camera.fov * Math.PI) / 360); view([0, 0.9, 0], Math.max(1.08 / t, 0.56 / (t * atlas.camera.aspect))); };
  const close = () => view([0, 1.3, 0], 0.55); // the chest: the screen is full, and the circle stays outside the body
  const drawn = () => {
    let triangles = 0, octets = 0;
    for (const c of atlas.CHUNKS) {
      for (const a of [...Object.values(c.geo.attributes), c.geo.index]) octets += a?.array?.byteLength || 0;
      const far = c.views[1]; // the copy for the view from afar
      if (far) for (const a of [...Object.values(far.geo.attributes), far.attr]) octets += a.count * a.itemSize * (a.kind || far.all.constructor).BYTES_PER_ELEMENT;
      if (c.mesh.visible && c.mesh.parent?.visible) triangles += Math.min(c.mesh.geometry.drawRange.count, c.mesh.geometry.index.count) / 3;
    }
    return { triangles: Math.round(triangles), octets, ...(performance.memory ? { tasJs: performance.memory.usedJSHeapSize } : {}) };
  };

  // Turns ms milliseconds. The figures leave out the first `skip`; the raw intervals are kept.
  const turn = (ms, skip = 500) => new Promise((ok) => {
    const cam = atlas.camera, t = atlas.controls.target, from = cam.position.clone().sub(t), all = [];
    let t0, last;
    const tick = (now) => {
      if (t0 === undefined) t0 = last = now;
      else all.push(r1(now - last));
      last = now;
      if (now - t0 < ms) {
        cam.position.copy(t).add(from.clone().applyAxisAngle({ x: 0, y: 1, z: 0 }, ((now - t0) / 1000) * 1.2));
        return requestAnimationFrame(tick);
      }
      const st = atlas.fx.st;
      cam.position.copy(t).add(from);
      let at = 0;
      const d = all.filter((x) => (at += x) > skip), p = run.appareil?.periode || 16.7;
      ok({ parSeconde: r1((1000 * d.length) / sum(d)), mediane: quant(d, 0.5), p90: quant(d, 0.9), max: quant(d, 1), lentes: Math.round((100 * d.filter((x) => x > p * 1.5).length) / d.length), niveau: st[0], sansOmbres: st[2], echelle: st[3], intervalles: all });
    };
    requestAnimationFrame(tick);
  });
  const pixel = new Uint8Array(4);
  function cost(n = LIGHT ? 1 : 5) {
    const g = gl(), total = [], page = [];
    if (g.isContextLost()) throw new Error("contexte WebGL perdu");
    for (let k = 0; k <= n; k++) {
      const a = performance.now();
      atlas.fx.draw();
      const b = performance.now();
      g.readPixels(0, 0, 1, 1, g.RGBA, g.UNSIGNED_BYTE, pixel);
      if (k) total.push(performance.now() - a), page.push(b - a);
    }
    return { total, page };
  }

  // ---- Settings, one change each from "sansOmbres" (from "complet" for the first). loin: the triangles of the far view everywhere.
  const SETS = { complet: {}, sansOmbres: { ao: false }, ratio1: { ao: false, ratio: 1 }, ratioDemi: { ao: false, ratio: 0.5 }, loin: { ao: false, far: true }, loinOmbres: { far: true } };
  function set({ ao = true, ratio = 0, far = false }) {
    const r = atlas.renderer, old = r.getPixelRatio();
    atlas.fx.pin = 0;
    atlas.fx.ao = ao;
    atlas.fx.far = far;
    atlas.fx.mot = true; // a frame in motion is not drawn as a still one
    if (ratio) r.setPixelRatio(ratio);
    return () => {
      atlas.fx.ao = true;
      if (ratio) r.setPixelRatio(old);
      atlas.fx.pin = atlas.fx.far = atlas.fx.mot = null;
    };
  }
  // Three rounds, there and back, so that a phone that warms up slows every setting alike.
  async function costs(names) {
    const got = Object.fromEntries(names.map((n) => [n, { total: [], page: [] }]));
    for (let k = 0; k < (LIGHT ? 1 : 3); k++)
      for (const n of k % 2 ? [...names].reverse() : names) {
        const undo = set(SETS[n]);
        const c = cost();
        undo();
        got[n].total.push(...c.total);
        got[n].page.push(...c.page);
        await raf();
      }
    return Object.fromEntries(names.map((n) => [n, { total: quant(got[n].total, 0.5), moyenne: r1(sum(got[n].total) / got[n].total.length), page: r1(sum(got[n].page) / got[n].page.length) }]));
  }
  async function turns(names, ms) {
    const got = {};
    for (const n of names) {
      const undo = set(SETS[n]);
      try { got[n] = await turn(ms); } finally { undo(); }
    }
    return got;
  }

  // ---- Loading
  const quiet = async (max = 20000) => {
    const end = performance.now() + max;
    while (performance.now() < end && (atlas.p1Busy || atlas.SYS.some((s) => s.state === "loading"))) await raf();
  };
  // The lists for the view from afar come from the workers after the layers: what is measured before them has all its triangles.
  const far = async (max = 15000) => {
    const end = performance.now() + max;
    while (performance.now() < end && matchMedia("(pointer: coarse)").matches && atlas.CHUNKS.some((c) => !c.views[1])) await raf();
  };
  async function open(key) {
    const l = layer(key), t0 = performance.now(), r = {};
    watch();
    // premiere: the first region on the screen; vue: the whole layer.
    const look = async () => {
      while (l.state !== "off" && !atlas.CHUNKS.some((c) => c.sys === l.i && c.mesh.visible && c.mesh.parent.visible)) await raf();
      await raf();
      r.premiere = Math.round(performance.now() - t0);
    };
    const open = atlas.setSystem(l, true), first = look();
    await open;
    await raf(); await raf();
    r.vue = Math.round(performance.now() - t0);
    await first;
    await quiet();
    r.finie = Math.round(performance.now() - t0);
    await far();
    r.loin = Math.round(performance.now() - t0);
    await sleep(400);
    return Object.assign(r, frozen(), drawn());
  }
  async function startup() {
    const seen = {};
    while (!window.atlas) {
      if (!document.querySelector("#fatal").hidden || performance.now() > 90000) throw new Error("l'atlas n'a pas démarré");
      await raf();
    }
    seen.code = Math.round(performance.now());
    while (atlas.SYS[0].state !== "on") {
      if (atlas.SYS[0].failed) throw new Error("le squelette n'a pas pu être chargé");
      await raf();
    }
    await raf(); await raf();
    seen.squelette = Math.round(performance.now());
    await quiet();
    seen.fini = Math.round(performance.now());
    await far();
    await sleep(1200);
    const files = performance.getEntriesByType("resource").filter((e) => e.name.startsWith(location.origin) && !/mesure-page|resultats|debit/.test(e.name));
    return Object.assign(seen, frozen(), {
      premierAffichage: Math.round(performance.getEntriesByName("first-contentful-paint")[0]?.startTime || 0),
      reperes: Object.fromEntries([["code", seen.code], ...performance.getEntriesByType("mark").filter((m) => m.name.startsWith("atlas ")).map((m) => [m.name.slice(6), Math.round(m.startTime)])]),
      octetsRecus: sum(files.map((e) => e.encodedBodySize)),
      fichiers: files.map((e) => [e.name.slice(location.origin.length + 1).replace(/[?#].*/, ""), Math.round(e.startTime), Math.round(e.responseEnd), e.encodedBodySize]),
    });
  }
  async function device() {
    const g = gl(), x = g.getExtension("WEBGL_debug_renderer_info"), d = [];
    let last = await raf();
    for (let k = 0; k < 80; k++) { const n = await raf(); d.push(n - last); last = n; }
    run.appareil = {
      navigateur: navigator.userAgent, ecran: [screen.width, screen.height], page: [innerWidth, innerHeight], ratio: devicePixelRatio,
      dessin: [g.drawingBufferWidth, g.drawingBufferHeight], coeurs: navigator.hardwareConcurrency, memoire: navigator.deviceMemory ?? null,
      puce: x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER), lissage: g.getParameter(g.SAMPLES), periode: quant(d, 0.5),
      chronoPuce: !!g.getExtension("EXT_disjoint_timer_query_webgl2"), tactile: matchMedia("(pointer: coarse)").matches, qualite: atlas.QUALITY,
      extensions: g.getSupportedExtensions(), ...qualities(), essai: ESSAI ? ESSAI.slice(6) : null,
      essaiInconnus: ESSAI ? decodeURIComponent(ESSAI.slice(6)).split(",").filter((n) => !isSwitch(n)) : [],
      contexteSur: isSecureContext, serviceWorker: !!navigator.serviceWorker?.controller, reseau: navigator.connection?.effectiveType ?? null, ouvriers: atlas.ouvriers?.workers ?? null,
    };
    return run.appareil;
  }

  // ---- The two loads
  async function first() {
    const M = run.mesures;
    await step("démarrage", async () => (run.demarrage = await startup()), true);
    await step("appareil", device);
    M.squelette = {};
    await step("squelette, corps entier", async () => (whole(), (M.squelette.entier = await turn(3500))));
    await step("squelette, de près", async () => (close(), (M.squelette.pres = await turn(3500))));
    await step("squelette, coût d'une image", async () => (whole(), (M.squelette.cout = await costs(["complet", "sansOmbres"]))));
    await step("ouverture des muscles", async () => (run.couches.muscular = await open("muscular")), true);
    M.muscles = {};
    await step("os et muscles, corps entier", async () => (whole(), (M.muscles.entier = await turn(5500, 2500))));
    await step("os et muscles, de près", async () => (close(), (M.muscles.pres = await turn(5500, 2500))));
    await step("réglages un par un, corps entier", async () => (whole(), (M.muscles.reglages = await turns(Object.keys(SETS), 2200))));
    await step("coût d'une image, corps entier", async () => (M.muscles.cout = await costs(Object.keys(SETS))));
    await step("réglages un par un, de près", async () => (close(), (M.muscles.reglagesPres = await turns(["complet", "sansOmbres", "ratio1"], 2200))));
    await step("coût d'une image, de près", async () => (M.muscles.coutPres = await costs(Object.keys(SETS))));
    whole();
    for (const k of ["arteries", "veins", "nervous", "visceral", "joints"]) await step("ouverture : " + layer(k).fr.toLowerCase(), async () => (run.couches[k] = await open(k)), true);
    M.beaucoup = {};
    await step("sept couches, corps entier", async () => (whole(), (M.beaucoup.entier = await turn(5500, 2500))));
    await step("sept couches, de près", async () => (close(), (M.beaucoup.pres = await turn(5500, 2500))));
    await step("sept couches, coût d'une image", async () => (whole(), (M.beaucoup.cout = await costs(["complet", "sansOmbres", "loin", "loinOmbres"]))));
    for (const k of ["insertions", "fascia"]) await step("ouverture : " + layer(k).fr.toLowerCase(), async () => (run.couches[k] = await open(k)), true);
    M.tout = {};
    await step("neuf couches, corps entier", async () => (whole(), (M.tout.entier = await turn(4000, 1500))));
    // The same scene and setting as earlier: a higher cost means a phone that has warmed up.
    await step("échauffement", async () => {
      for (const l of atlas.SYS) if (l.on && !/^(skeletal|muscular)$/.test(l.key)) await atlas.setSystem(l, false);
      return (M.muscles.coutFin = await costs(["complet", "sansOmbres"]));
    });
    run.part = 2;
    await flow(9);
    await send();
    location.replace(location.pathname + "?mesure=suite" + KEPT + location.hash);
    await sleep(1e9);
  }
  async function then() {
    await step("démarrage à 9 Mb/s", async () => (run.demarrage4g = await startup()), true);
    await step("muscles à 9 Mb/s", async () => (run.couches4g = { muscular: await open("muscular") }), true);
    await flow(0);
  }

  // ---- Close views with (avec) and without (sans) the fine fibres in motion, at full resolution, in the order avec sans sans avec, twice; then as the
  // atlas does by itself.
  async function closeUp() {
    const old = atlas.fx.fine, both = async () => {
      const got = { avec: [], sans: [] };
      try {
        atlas.fx.pin = 0;
        for (const n of ["avec", "sans", "sans", "avec", "avec", "sans", "sans", "avec"]) {
          atlas.fx.fine = n === "avec";
          got[n].push((await turn(2300, 700)).parSeconde);
        }
      } finally {
        atlas.fx.fine = old;
        atlas.fx.pin = null;
      }
      return Object.assign(got, { seul: await turn(5000, 2500) });
    };
    await step("ouverture des muscles", () => open("muscular"), true);
    await step("os et muscles, de près", async () => (close(), (run.pres.muscles = await both())));
    whole();
    await step("ouverture des autres couches", async () => { for (const k of ["arteries", "veins", "nervous", "visceral", "joints"]) await open(k); }, true);
    await step("sept couches, de près", async () => (close(), (run.pres.beaucoup = await both())));
  }

  async function starts() {
    await step(`démarrage ${run.tours.length + 1} sur 4`, async () => { run.tours.push(await startup()); }, true);
    if (run.tours.length === 4) return device();
    keep();
    location.reload();
    await sleep(1e9);
  }

  // ---- Quality: what this address has kept, and what the atlas would take without the #fluide of the address (same rule as index.html).
  function qualities() {
    let gardee = null;
    try { gardee = localStorage.getItem("atlas-qualite"); } catch {}
    const auto = matchMedia("(pointer: coarse)").matches || Math.min(innerWidth, innerHeight) < 700 || (navigator.deviceMemory && navigator.deviceMemory <= 4) ? "fluide" : "detaille";
    return { qualiteGardee: gardee, qualiteSansDiese: gardee === "fluide" || gardee === "detaille" ? gardee : auto };
  }

  // ---- Gestures: real pointer events on the canvas, so that the controls, the damping, the adaptive resolution and the still frame run as
  // under a finger. While recording are kept: every screen refresh (ticks), every draw of the scene (draws), and every image sent to the
  // screen (shown: t, and tick, the refresh it belongs to).
  // done, for the images that count (the first one of a gesture, the still ones): when the graphics chip has finished it. A fence is asked for
  // once the page has sent the whole image, and looked at by a timer, so to within 4 ms, and nothing waits for it.
  const canvas = () => document.querySelector("#view");
  const scene = () => { let o = atlas.CHUNKS[0].mesh; while (o.parent) o = o.parent; return o; }; // shaderWarm draws another one, empty
  let rec = null, finger = 100;
  function chipDone(s) {
    const g = gl(), sync = g.fenceSync(g.SYNC_GPU_COMMANDS_COMPLETE, 0), t0 = performance.now();
    if (!sync) return;
    g.flush();
    const look = () => {
      if (g.isContextLost()) return;
      if (g.getSyncParameter(sync, g.SYNC_STATUS) === g.SIGNALED) s.done = performance.now();
      else if (performance.now() - t0 < 2000) return setTimeout(look, 1);
      g.deleteSync(sync);
    };
    look();
  }
  function record() {
    const r = atlas.renderer, render = r.render, top = scene(), log = { ticks: [], draws: [], shown: [], gestures: [], wait: null, on: true };
    r.render = function (what) {
      const out = render.apply(this, arguments), t = performance.now(), mot = atlas.fx.st[1];
      if (what === top) log.draws.push({ t, mot, niveau: atlas.fx.st[0], echelle: atlas.fx.st[3], tri: r.info.render.triangles, p: atlas.camera.position.clone(), az: atlas.controls.getAzimuthalAngle() });
      if (r.getRenderTarget() === null) {
        let s = log.shown.at(-1);
        if (s?.tick === log.ticks.length) Object.assign(s, { t, mot }); // the same image, in several passes
        else {
          log.shown.push((s = { t, mot, tick: log.ticks.length }));
          if (log.wait || !mot) queueMicrotask(() => chipDone(s));
          if (log.wait) log.wait.seen = s;
          log.wait = null;
        }
      }
      return out;
    };
    (function tick() {
      if (!log.on) return;
      log.ticks.push(performance.now());
      requestAnimationFrame(tick);
    })();
    // A synthetic pointer cannot be captured: OrbitControls would throw.
    canvas().setPointerCapture = canvas().releasePointerCapture = () => {};
    log.stop = () => {
      log.on = false;
      r.render = render;
      delete canvas().setPointerCapture;
      delete canvas().releasePointerCapture;
    };
    return (rec = log);
  }
  // Events come between two frames, as those of a real finger.
  const between = async () => (await raf(), await sleep(0));
  const point = (type, id, [x, y], first) =>
    canvas().dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: "touch", isPrimary: first, clientX: x, clientY: y, button: type === "pointermove" ? -1 : 0, buttons: type === "pointerup" ? 0 : 1, bubbles: true, cancelable: true }));
  // at(k), k from 0 to 1: the place of each finger. A finger that does not move sends nothing.
  async function touch(ms, at, kind = "glisse") {
    await between();
    let last = at(0);
    const ids = last.map(() => ++finger), g = { kind, down: performance.now() };
    const az = atlas.controls.getAzimuthalAngle(), pos = atlas.camera.position.clone();
    ids.forEach((id, n) => point("pointerdown", id, last[n], n === 0));
    try {
      for (let k = 0; k < 1; ) {
        await between();
        k = Math.min(1, (performance.now() - g.down) / ms);
        const next = at(k);
        next.forEach((xy, n) => {
          if (xy[0] === last[n][0] && xy[1] === last[n][1]) return;
          if (g.move == null) (g.move = performance.now()), (rec.wait = g);
          point("pointermove", ids[n], xy, n === 0);
        });
        last = next;
      }
    } finally {
      ids.forEach((id, n) => point("pointerup", id, last[n], n === 0));
      g.up = performance.now();
      if (g.move == null) (g.move = g.up), (rec.wait = g); // a tap: the image answers the finger lifted
      Object.assign(g, { az, pos, azUp: atlas.controls.getAzimuthalAngle() });
      rec.gestures.push(g);
    }
    return g;
  }
  const spot = () => {
    const b = canvas().getBoundingClientRect();
    return { w: b.width, x: b.left + b.width / 2, y: b.top + b.height * 0.4 };
  };
  const swipe = (dir, ms = 300) => {
    const { w, x, y } = spot();
    return touch(ms, (k) => [[x + dir * w * 0.3 * (k - 0.5), y]]);
  };
  const drag = (ms) => {
    const { w, x, y } = spot();
    return touch(ms, (k) => [[x + w * 0.3 * Math.sin(k * 2 * Math.PI), y]], "traine");
  };
  // Moves, rests without lifting, moves again.
  const rest = () => {
    const { w, x, y } = spot();
    return touch(3000, (k) => [[x + w * 0.2 * (k < 0.1 ? k / 0.1 : k < 0.9 ? 1 : 1 + (k - 0.9) / 0.1), y]], "pose"); // 2.4 s still: longer than the inertia
  };
  const pinch = (out) => {
    const { w, x, y } = spot();
    return touch(500, (k) => {
      const d = w * (out ? 0.1 + 0.2 * k : 0.3 - 0.2 * k);
      return [[x - d, y], [x + d, y]];
    }, "pince");
  };
  // A tap on the middle of the chest, the flight and its still frame; then the sheet is closed and the view put back.
  async function tap(back, wait = 1800) {
    const { x, y } = spot();
    await touch(60, () => [[x, y]], "toucher");
    const g = rec.gestures.at(-1);
    await sleep(wait);
    g.end = atlas.camera.position.clone();
    g.until = performance.now();
    document.querySelector("#sClose").click();
    await sleep(250);
    back();
  }

  // The intervals between refreshes, from a to b, in which an image in motion was shown: the images of the movement itself. The refreshes that
  // wait for the still image come at 60 Hz whatever the setting.
  function moves(log, a, b) {
    const T = log.ticks, has = new Set(log.shown.filter((s) => s.mot).map((s) => s.tick));
    return T.flatMap((t, k) => (k && T[k - 1] >= a && t <= b && has.has(k) ? [r1(t - T[k - 1])] : []));
  }
  // The figures of a recording.
  function analyse(log) {
    const G = log.gestures, D = log.draws, T = log.ticks, period = run.appareil?.periode || 16.7;
    const first = [], taps = [], sentAt = [], held = [], after = [], whole = [], stillGap = [], open = [], rest = [], done = [], jump = [], gaps = [];
    let worst = 0;
    const longest = (a, b) => Math.max(0, ...T.slice(1).map((t, k) => (t > a && T[k] < b ? t - T[k] : 0)));
    G.forEach((g, n) => {
      const next = G[n + 1]?.down ?? Infinity;
      if (g.seen) (g.kind === "toucher" ? taps : first).push((g.seen.done ?? g.seen.t) - g.move), sentAt.push(g.seen.t - g.move);
      held.push(D.filter((x) => !x.mot && x.t > g.down + 5 && x.t < g.up).length);
      // the still frame: the first one after the last moving one (a tap draws the selection before the flight)
      const win = g.kind === "toucher" ? g.until : next, moved = D.filter((x) => x.mot && x.t > g.up && x.t < win).at(-1)?.t ?? g.up;
      const still = D.find((x) => !x.mot && x.t > moved && x.t < win);
      const ready = log.shown.find((x) => !x.mot && x.t > moved && x.t < win); // with fx.coupe, only the last slice reaches the screen
      if (ready) whole.push((ready.done ?? ready.t) - g.up);
      const end = (g.kind === "traine" ? g.up : moved) + 5;
      gaps.push(...moves(log, g.move + (g.kind === "traine" ? 300 : 0), end));
      worst = Math.max(worst, longest(g.down, end));
      if (still) after.push(still.t - g.up), stillGap.push(longest(still.t - 1, Math.min(still.t + 300, next)));
      const moving = D.filter((x) => x.mot && x.t >= g.move && x.t < (g.kind === "toucher" ? g.until : g.up));
      if (moving.length > 1) open.push(moving[0].tri), rest.push(moving.at(-1).tri);
      if (g.kind === "toucher" && g.end) {
        const way = g.pos.distanceTo(g.end), moved = D.find((x) => x.t > g.up && x.p.distanceTo(g.pos) > 1e-5);
        if (way > 0.01 && moved) jump.push((100 * moved.p.distanceTo(g.pos)) / way);
      } else if (g.kind !== "pince") {
        // the share of the turn made when the finger leaves: all of it without damping
        const end = D.filter((x) => x.t > g.up && x.t < next).at(-1), turn = (a) => Math.atan2(Math.sin(a - g.az), Math.cos(a - g.az));
        if (end && Math.abs(turn(end.az)) > 0.02) done.push((100 * turn(g.azUp)) / turn(end.az));
      }
    });
    const inMotion = D.filter((x) => x.mot), ends = (f) => (inMotion.length ? [inMotion[0][f], inMotion.at(-1)[f]] : null);
    return {
      gestes: G.length, touchers: G.filter((g) => g.kind === "toucher").length, pinces: G.filter((g) => g.kind === "pince").length,
      reponse: quant(taps, 0.5), reponsePire: quant(taps, 1), // of a tap: from the finger lifted to the first image, the structure lit
      niveau: ends("niveau"), echelle: ends("echelle"), // adaptive resolution, first and last image in motion
      premiere: quant(first, 0.5), premierePire: quant(first, 1), premiereEnvoyee: quant(sentAt, 0.5), // finished by the graphics chip; sent by the page
      parSeconde: gaps.length ? r1((1000 * gaps.length) / sum(gaps)) : null, ecartMax: r1(worst), p90: quant(gaps, 0.9), lentes: gaps.length ? Math.round((100 * gaps.filter((x) => x > period * 1.5).length) / gaps.length) : null,
      fixeSousLeDoigt: sum(held),
      fixeApres: quant(after, 0.5), fixeFinie: quant(whole, 0.5), fixeTrou: quant(stillGap, 0.5),
      trisPremiere: quant(open, 0.5), trisDernieres: quant(rest, 0.5),
      suivi: quant(done, 0.5), saut: quant(jump, 0.5), vols: jump.length,
      intervalles: gaps,
    };
  }
  async function session(work) {
    const log = record();
    watch();
    try {
      await work();
      await sleep(900); // the still frame of the last gesture
    } finally {
      log.stop();
    }
    return Object.assign(analyse(log), frozen());
  }
  // A still frame drawn and waited for, with all its triangles: the true cost of what follows a gesture.
  async function stillCost() {
    const all = [];
    atlas.fx.pin = 0;
    atlas.fx.far = false;
    atlas.fx.mot = false;
    try {
      for (let k = 0; k < (LIGHT ? 1 : 5); k++) {
        all.push(...cost(1).total);
        await sleep(100);
      }
    } finally {
      atlas.fx.pin = atlas.fx.far = atlas.fx.mot = null;
    }
    return quant(all, 0.5);
  }
  const fresh = async (place) => {
    atlas.fx.pin = 0;
    atlas.fx.pin = null; // the adaptive resolution starts again
    place();
    await sleep(1200);
  };
  // Waits for the still frame of the gesture just ended to be asked for (the inertia first: about 2 s), so that the finger comes back on it.
  async function stillAsked(g) {
    for (const t0 = performance.now(); performance.now() - t0 < 5000 && !rec.draws.some((d) => !d.mot && d.t > g.up); ) await raf();
  }
  async function gestures(place) {
    const R = {}, times = (n) => [...Array(LIGHT ? Math.min(n, 2) : n).keys()], side = (k) => (k % 2 ? -1 : 1);
    const part = async (name, work) => {
      await fresh(place);
      R[name] = await session(work);
    };
    await part("pausesCourtes", async () => { for (const k of times(6)) await swipe(side(k)), await sleep(200); });
    await part("pausesLongues", async () => { for (const k of times(4)) await swipe(side(k)), await sleep(2200); });
    // the finger comes back as the still frame starts
    await part("reprises", async () => { for (const k of times(5)) await stillAsked(await swipe(side(k))); });
    await part("doigtPose", async () => { for (const k of times(2)) await rest(), await sleep(700); });
    await part("pincement", async () => { for (const k of times(4)) await pinch(k % 2 === 0), await sleep(900); });
    await part("toucherVol", async () => { for (const k of times(3)) await tap(place, k ? 1800 : 2200); });
    await fresh(place);
    R.imageFixe = await stillCost();
    return R;
  }

  // Forty seconds of real use: the same figures, from the finger.
  async function free(seconds) {
    const log = record();
    delete canvas().setPointerCapture; // real fingers are captured as usual
    delete canvas().releasePointerCapture;
    // A gesture goes from the first finger down to the last one up; two fingers at any moment make it a pinch. A tap is what app.js takes for one.
    const live = new Map();
    let g = null;
    const watched = (e) => {
      if (!e.isTrusted || e.target !== canvas()) return;
      const t = performance.now(), az = atlas.controls.getAzimuthalAngle(), id = e.pointerId;
      if (e.type === "pointerdown") {
        if (e.isPrimary) live.clear(); // a finger whose end was never announced
        if (!live.size) g = { kind: "glisse", down: t, az, pos: atlas.camera.position.clone(), far: 0 };
        else g.kind = "pince";
        live.set(id, [e.clientX, e.clientY]);
      }
      if (!live.has(id)) return;
      const [x, y] = live.get(id);
      g.far = Math.max(g.far, Math.hypot(e.clientX - x, e.clientY - y));
      if (e.type === "pointermove" && g.move == null && g.far > 6) (g.move = t), (log.wait = g);
      if (e.type === "pointerup" || e.type === "pointercancel") {
        live.delete(id);
        if (live.size) return;
        if (g.kind === "glisse" && g.far <= 6 && t - g.down < 500) g.kind = "toucher";
        if (g.move == null) (g.move = t), (log.wait = g);
        log.gestures.push(Object.assign(g, { up: t, azUp: az }));
      }
    };
    const kinds = ["pointerdown", "pointermove", "pointerup", "pointercancel"];
    for (const k of kinds) addEventListener(k, watched, { capture: true, passive: true });
    const style = panel.style.cssText, html = panel.innerHTML;
    panel.style.cssText += ";top:0;bottom:auto;pointer-events:none;opacity:.85";
    document.body.style.pointerEvents = "";
    watch();
    try {
      for (let s = seconds; s > 0; s--) {
        panel.innerHTML = `<b>À vous : tournez, zoomez, touchez comme d'habitude (${s} s)</b>`;
        await sleep(1000);
      }
    } finally {
      log.stop();
      for (const k of kinds) removeEventListener(k, watched, { capture: true });
      document.body.style.pointerEvents = "none";
      panel.style.cssText = style;
      panel.innerHTML = html;
    }
    // The flight of a tap, if nothing cut it short: up to the still image that follows.
    log.gestures.forEach((g, n) => {
      if (g.kind !== "toucher") return;
      g.until = Math.min(log.gestures[n + 1]?.down ?? Infinity, g.up + 3000);
      const D = log.draws.filter((d) => d.t > g.up && d.t < g.until), from = D.findIndex((d) => d.mot);
      if (from >= 0 && D.slice(from).some((d) => !d.mot)) g.end = D.at(-1).p;
    });
    return Object.assign(analyse(log), frozen());
  }

  const OTHERS = ["arteries", "veins", "nervous", "visceral", "joints"];
  async function playedRun() {
    const R = run.gestes;
    await step("ouverture des muscles", () => open("muscular"), true);
    await step("gestes : os et muscles, corps entier", async () => (R.muscles = await gestures(whole)));
    whole();
    await step("ouverture des autres couches", async () => { for (const k of OTHERS) await open(k); }, true);
    await step("gestes : sept couches, de près", async () => (R.beaucoup = await gestures(close)));
    await step("à vous : usage libre", async () => (whole(), (R.libre = await free(LIGHT ? 4 : 40))), true);
  }

  // ---- Switches: each FX switch off and on, in the order off on on off, so that a phone that warms up slows both alike. Those that change
  // the picture in motion are measured under a long drag at full resolution, those that change the gestures under the gestures they are for,
  // at the resolution the atlas chooses. A switch absent from atlas.fx is left out. Every switch is put back.
  const SWITCHES = {
    envers: { pin: 0 }, lect: { pin: 0 }, voile: { pin: 0 }, vus: { pin: 0 }, entre: {},
    colle: { play: "swipes" }, net: { play: "swipes" }, appr: { play: "swipes", n: 6 }, coupe: { play: "swipes" }, vol: { play: "taps" },
  };
  async function trial(name, place) {
    const s = SWITCHES[name], got = { sans: [], avec: [] }, had = atlas.fx[name];
    try {
      for (const v of LIGHT ? ["sans", "avec"] : ["sans", "avec", "avec", "sans"]) {
        atlas.fx[name] = v === "avec";
        await fresh(place);
        if (s.pin === 0) atlas.fx.pin = 0;
        got[v].push(
          await session(async () => {
            if (s.play === "swipes") for (let k = 0; k < (s.n || 3); k++) await swipe(k % 2 ? -1 : 1), await sleep([200, 700, 600][k % 3]);
            else if (s.play === "taps") for (let k = 0; k < 2; k++) await tap(place);
            else await drag(LIGHT ? 800 : 2000);
          })
        );
      }
    } finally {
      atlas.fx[name] = had;
      atlas.fx.pin = null;
    }
    return got;
  }
  // The muscles of the outer layer of the trunk and neck, hidden one by one through the « Masquer » button, as in a dissection.
  async function peel() {
    const out = atlas.S.filter((s) => atlas.SYS[s.sys].key === "muscular" && /pectoralis major|deltoid muscle|latissimus dorsi|trapezius muscle|external abdominal oblique|rectus abdominis|serratus anterior|sternocleidomastoid|platysma/i.test(s.id) && !/bursa|sheath|fascia/i.test(s.id));
    for (const s of out) {
      await atlas.select(s, {});
      document.querySelector("#aHide").click();
      await raf();
    }
    await sleep(600);
    return out.filter((s) => s.hidden).length;
  }
  async function triedRun() {
    const R = run.essais, names = Object.keys(SWITCHES).filter(isSwitch);
    R.presents = names;
    R.absents = Object.keys(SWITCHES).filter((n) => !isSwitch(n));
    STEPS = 5 + names.length * 3 + (names.includes("voile") ? 1 : 0);
    const scene = async (key, label) => {
      for (const n of names) await step(`essai ${n} : ${label}`, async () => ((R[key] ??= {})[n] = await trial(n, close)));
    };
    await step("ouverture des muscles", () => open("muscular"), true);
    await scene("muscles", "os et muscles, de près");
    whole();
    await step("ouverture des autres couches", async () => { for (const k of OTHERS) await open(k); }, true);
    await scene("beaucoup", "sept couches, de près");
    try {
      await step("muscles superficiels masqués", async () => (R.nbMasques = await peel()), true);
      await scene("masques", "sept couches, muscles superficiels masqués");
    } finally {
      document.querySelector("#hiddenChip").click();
    }
    // The transparent veil only shows with something faded: « Estomper », around one structure.
    if (names.includes("voile"))
      await step("essai voile : sept couches estompées", async () => {
        const s = atlas.S.find((x) => atlas.SYS[x.sys].key === "skeletal" && /^sternum|body of sternum/i.test(x.id)) || atlas.S[0];
        await atlas.select(s, {});
        document.querySelector("#aFade").click();
        try {
          (R.estompe ??= {}).voile = await trial("voile", close);
        } finally {
          document.querySelector("#aFade").click();
          document.querySelector("#sClose").click();
        }
      });
  }

  // ---- Summary of these two runs.
  function summaryGestures(put, num) {
    const P = { pausesCourtes: "gestes courts, pauses de 0,2 s", pausesLongues: "gestes courts, pauses de 2,2 s", reprises: "reprise à l'arrivée de l'image fixe", doigtPose: "doigt posé", pincement: "pincement", toucherVol: "toucher puis vol" };
    const ms = (x) => (x == null ? "?" : num(Math.round(x)) + " ms");
    const line = (r) => r && [r.premiere != null && `1re image ${ms(r.premiere)} (pire ${ms(r.premierePire)})`, r.reponse != null && `réponse à un toucher ${ms(r.reponse)} (pire ${ms(r.reponsePire)})`].filter(Boolean).join(" · ") + ` · ${r.parSeconde == null ? "?" : num(r.parSeconde)} images/s · netteté ${r.echelle ? r.echelle.map((x) => Math.round(x * 100)).join(" à ") : "?"} % · plus long trou ${ms(r.ecartMax)} · p90 ${ms(r.p90)} · ${r.lentes} % lentes · images fixes sous le doigt ${r.fixeSousLeDoigt}` + (r.fixeApres == null ? "" : ` · image fixe commencée ${ms(r.fixeApres)} après, finie ${ms(r.fixeFinie)} (trou ${ms(r.fixeTrou)})`) + (r.saut == null ? "" : ` · départ du vol : saut de ${Math.round(r.saut)} %`) + (r.tache ? ` · tâche longue ${ms(r.tache)}` : "");
    for (const [k, n] of [["muscles", "Os et muscles, entier"], ["beaucoup", "Sept couches, de près"]]) {
      const g = run.gestes?.[k];
      if (!g) continue;
      for (const [p, label] of Object.entries(P)) put(`${n} : ${label}`, line(g[p]));
      put(`${n} : part du mouvement faite au lâcher`, g.pausesLongues?.suivi != null && Math.round(g.pausesLongues.suivi) + " %");
      put(`${n} : 1re image d'un geste / dernière`, g.pausesLongues?.trisPremiere && `${Math.round(g.pausesLongues.trisPremiere / 1000)} / ${Math.round(g.pausesLongues.trisDernieres / 1000)} milliers de triangles`);
      put(`${n} : image fixe, dessinée et attendue`, g.imageFixe != null && ms(g.imageFixe));
    }
    const f = run.gestes?.libre;
    put("Usage libre", f && `${f.gestes} gestes dont ${f.touchers} touchers et ${f.pinces} pincements · ${line(f)} · blocage ${ms(f.blocage)}`);
  }
  function summaryTrials(put, num) {
    const E = run.essais;
    if (!E?.presents) return;
    put("Réglages essayés", E.presents.join(", ") || "aucun");
    put("Réglages absents", E.absents.join(", ") || "aucun");
    put("Muscles superficiels masqués", E.nbMasques);
    const mean = (runs, f) => {
      const a = runs.map((r) => r[f]).filter((x) => x != null);
      return a.length ? num(r1(sum(a) / a.length)) : "?";
    };
    const rate = (runs) => mean(runs, "parSeconde");
    for (const [k, n] of [["muscles", "Os et muscles"], ["beaucoup", "Sept couches"], ["masques", "Sept couches masquées"], ["estompe", "Estompées"]])
      for (const [name, got] of Object.entries(E[k] || {}))
        for (const v of ["sans", "avec"]) {
          const a = got[v], play = SWITCHES[name].play;
          put(`${n}, ${name}, ${v}`, !play ? `${rate(a)} images/s · p90 ${mean(a, "p90")} ms · ${mean(a, "lentes")} % lentes`
            : play === "taps" ? `saut au départ ${mean(a, "saut")} % · plus long trou ${mean(a, "ecartMax")} ms · p90 ${mean(a, "p90")} ms`
            : `1re image ${mean(a, "premiere")} ms · plus long trou ${mean(a, "ecartMax")} ms · p90 ${mean(a, "p90")} ms · au lâcher ${mean(a, "suivi")} % · images fixes sous le doigt ${mean(a, "fixeSousLeDoigt")}`);
        }
  }

  // ---- Summary: [label, value] lines, shown here and by « node outils/mesure.mjs --lire ».
  function summary() {
    const a = run.appareil || {}, M = run.mesures, L = [], put = (n, v) => v != null && L.push([n, v]);
    const sec = (ms) => (ms / 1000).toFixed(2).replace(".", ",") + " s", num = (x) => String(x).replace(".", ",");
    const show = (r) => r && `${num(r.parSeconde)} images/s · p90 ${num(r.p90)} ms · ${r.lentes} % lentes · niveau ${r.niveau}`;
    const boot = (d) => d && `${sec(d.squelette)} · blocage ${d.blocage} ms`;
    put("Puce graphique", a.puce);
    put("Qualité", a.qualite && `${a.qualite} · gardée à cette adresse : ${a.qualiteGardee || "aucune"} · sans le #fluide : ${a.qualiteSansDiese}`);
    put("Réglages forcés (?essai)", a.essai && decodeURIComponent(a.essai) + (a.essaiInconnus?.length ? ` · inconnus ici, ignorés : ${a.essaiInconnus.join(", ")}` : ""));
    put("Extensions WebGL", a.extensions && `${a.extensions.length} (liste dans le relevé)`);
    put("Écran", a.dessin && `${a.dessin.join(" × ")} points · ratio ${num(a.ratio)} · ${Math.round(1000 / a.periode)} Hz`);
    put("Cœurs, mémoire", a.coeurs && `${a.coeurs} cœurs · ${a.memoire ? a.memoire + " Go" : "mémoire inconnue"}`);
    (run.tours || []).forEach((d, k) => put(`Démarrage ${k + 1}`, `${sec(d.squelette)} · ` + Object.entries(d.reperes).map(([n, t]) => `${n} ${sec(t)}`).join(" · ")));
    put("Squelette visible (Wi-Fi)", boot(run.demarrage));
    put("Squelette visible (9 Mb/s)", boot(run.demarrage4g));
    for (const [k, c] of Object.entries(run.couches)) put("Ouverture " + (window.atlas ? layer(k).fr.toLowerCase() : k), (c.premiere ? `première région ${sec(c.premiere)} · tout ` : "") + `${sec(c.vue)} · blocage ${c.blocage} ms`);
    put("Ouverture muscles (9 Mb/s)", run.couches4g && (run.couches4g.muscular.premiere ? `première région ${sec(run.couches4g.muscular.premiere)} · tout ` : "") + `${sec(run.couches4g.muscular.vue)} · blocage ${run.couches4g.muscular.blocage} ms`);
    for (const [k, n] of [["squelette", "Squelette"], ["muscles", "Os et muscles"], ["beaucoup", "Sept couches"], ["tout", "Neuf couches"]]) {
      put(n + ", corps entier", show(M[k]?.entier));
      put(n + ", de près", show(M[k]?.pres));
    }
    for (const [k, n] of [["muscles", "Os et muscles"], ["beaucoup", "Sept couches"]]) {
      const p = run.pres?.[k];
      if (!p) continue;
      for (const v of ["avec", "sans"]) put(`${n}, de près, ${v} fibres fines`, `${num(r1(sum(p[v]) / p[v].length))} images/s (${p[v].map(num).join(" ; ")})`);
      put(`${n}, de près, réglage automatique`, show(p.seul));
    }
    const NAMES = { complet: "complet", sansOmbres: "sans ombres", ratio1: "sans ombres, ratio 1", ratioDemi: "sans ombres, ratio 0,5", loin: "simplifié, sans ombres", loinOmbres: "simplifié" };
    const costsOf = (c, where) => { for (const [k, v] of Object.entries(c || {})) put(`Coût ${where}, ${NAMES[k]}`, `${num(v.total)} ms (dont page ${num(v.page)})`); };
    costsOf(M.muscles?.cout, "entier");
    costsOf(M.muscles?.coutPres, "de près");
    costsOf(M.beaucoup?.cout, "sept couches");
    costsOf(M.muscles?.coutFin, "entier en fin de mesure");
    for (const [k, n] of [["cout", "Limite, corps entier"], ["coutPres", "Limite, de près"]]) {
      const c = M.muscles?.[k];
      if (!c?.ratioDemi) continue;
      const left = c.ratioDemi.total / c.sansOmbres.total; // what stays with 16 times fewer pixels than ratio 2
      put(n, (left > 0.7 ? "les triangles" : left < 0.4 ? "les pixels" : "triangles et pixels") + ` (${Math.round(left * 100)} % du temps reste avec très peu de pixels)`);
    }
    summaryGestures(put, num);
    summaryTrials(put, num);
    const w = Object.values(run.couches).at(-1);
    put("Géométrie en mémoire", w?.octets && Math.round(w.octets / 1e6) + " Mo");
    put("Contextes WebGL perdus", run.contextesPerdus.length ? run.contextesPerdus.join(", ") : "aucun");
    put("Interrompu pendant", run.interruption);
    put("Erreurs", run.erreurs.length ? run.erreurs.join(" | ") : "aucune");
    return L;
  }
  async function finish() {
    run.fini = true;
    run.etape = "fini";
    run.resume = summary();
    await send();
    history.replaceState(null, "", location.pathname + "?mesure" + (boots ? "=demarrage" : near ? "=pres" : played || tried ? "=" + mode : "") + KEPT + location.hash);
    panel.style.top = "0";
    panel.style.overflow = "auto";
    panel.innerHTML = '<h2 style="font-size:20px;margin:8px 0"></h2><p></p><p><button data-a="copy">Copier les résultats</button> <button data-a="again">Recommencer</button></p><table style="border-collapse:collapse;width:100%;font-size:14px"></table>';
    panel.querySelector("h2").textContent = run.interruption ? "Mesure interrompue" : "Mesure terminée";
    panel.querySelector("p").textContent = sent ? "Les résultats sont arrivés sur le PC. Vous pouvez fermer cette page." : "Les résultats n'ont pas pu être envoyés au PC : touchez « Copier les résultats » et collez-les dans la conversation.";
    for (const b of panel.querySelectorAll("button")) b.style.cssText = "font:inherit;padding:12px 16px;margin:0 6px 6px 0;border:1px solid #3a4754;border-radius:8px;background:#1d2731;color:inherit";
    for (const [k, v] of run.resume) {
      const tr = panel.querySelector("table").insertRow();
      for (const x of [k, v]) { const c = tr.insertCell(); c.textContent = x; c.style.cssText = "padding:6px 8px 6px 0;border-top:1px solid #263240;vertical-align:top;width:50%;overflow-wrap:anywhere"; }
    }
    panel.onclick = async (e) => {
      const a = e.target.dataset?.a;
      if (a === "again") {
        sessionStorage.removeItem(KEY);
        location.reload();
      } else if (a === "copy") {
        const text = JSON.stringify(run);
        let ok = await (navigator.clipboard?.writeText(text).then(() => true, () => false) ?? false);
        if (!ok) { // no clipboard interface on plain http
          const t = document.createElement("textarea");
          t.value = text;
          t.style.cssText = "position:fixed;top:0;opacity:0";
          panel.append(t);
          t.select();
          ok = document.execCommand("copy");
          t.remove();
        }
        e.target.textContent = ok ? "Copié" : "La copie a échoué";
      }
    };
  }

  addEventListener("DOMContentLoaded", async () => {
    document.body.append(panel);
    document.body.style.pointerEvents = "none";
    awake();
    say("Mesure en cours : démarrage");
    if (broken) {
      run.interruption = run.etape;
      flow(0);
    } else {
      try { await (boots ? starts() : near || played || tried ? (await step("démarrage", startup, true), await step("appareil", device), await (near ? closeUp() : played ? playedRun() : triedRun())) : second ? then() : first()); } catch (e) { run.erreurs.push(`${run.etape} : ${e.message}`); }
    }
    await finish();
  });
})();
