// ---- Measurement on a real phone (?mesure in the URL, see outils/mesure.mjs). Loaded by index.html in that mode only, before app.js.
// It runs by itself in two page loads: the first measures everything; the second (?mesure=suite) starts at 9 Mb/s.
// ?mesure=demarrage only starts the atlas, four times (20 seconds); ?mesure=pres only turns close views, with and without the fine fibres (1 minute). The results are sent after each step, so a tab that crashes leaves
// what came before, and the step it died in.
// ?mesure=gestes (about 2 minutes) plays short gestures with real pointer events on the canvas, then asks for 40 seconds with the finger.
// ?mesure=essais (about 5 minutes) compares each FX switch off and on (see the two blocks « Gestures » and « Switches » below).
// ?mesure=distance (about 3 minutes) turns and zooms from the whole body to close up, then looks for what holds the slowest distance back.
// Frames are timed in two ways:
// - turn(): the camera turns as under a finger, the intervals between frames are kept. That is what is seen, but never faster than the
//   screen refreshes, so two fast settings look equal;
// - cost(): frames drawn one after the other, each waited for (readPixels of one pixel). No cap, but processor and graphics chip no
//   longer overlap: for comparing settings with each other, not for a frame rate.
(function () {
  "use strict";
  const KEY = "atlas-mesure", mode = new URLSearchParams(location.search).get("mesure"), second = mode === "suite", boots = mode === "demarrage", near = mode === "pres", played = mode === "gestes", tried = mode === "essais", ranged = mode === "distance";
  const PART = boots ? "tours" : near ? "pres" : played ? "gestes" : tried ? "essais" : ranged ? "distance" : null; // the key of the run that each short mode fills
  const kindOf = (r) => ["tours", "pres", "gestes", "essais", "distance"].find((k) => r?.[k]) || null;
  let STEPS = boots ? 4 : near ? 6 : played ? 7 : tried ? 40 : ranged ? 12 : 25; // essais: counted again once the switches are known
  // &leger: one frame per setting in cost(), one pair per switch in ?mesure=essais (too few to conclude), to try the page on a PC. Frames in a row hang the driver of an Intel Iris Xe (lost context, frozen PC).
  const LIGHT = /[?&]leger(&|$)/.test(location.search);
  const ESSAI = (/[?&](essai=[^&]*)/.exec(location.search) || [])[1]; // ?essai=a,b (see index.html): kept across the reloads
  const ONLY = (/[?&](seulement=[^&]*)/.exec(location.search) || [])[1]; // ?mesure=essais&seulement=vus,envers: these switches only
  const KEPT = [LIGHT && "leger", ESSAI, ONLY].filter(Boolean).map((x) => "&" + x).join("");
  const raf = () => new Promise(requestAnimationFrame), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const r1 = (x) => Math.round(x * 10) / 10, r2 = (x) => Math.round(x * 100) / 100, sum = (a) => a.reduce((x, y) => x + y, 0);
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
    try { run.resume = summary(); } catch {} // read by --lire even if the run stops here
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
    if (!panel.firstChild) panel.innerHTML = '<b></b><div style="height:6px;background:#263240;border-radius:3px;margin:8px 0"><i style="display:block;height:6px;border-radius:3px;background:#5fb3a1"></i></div><small>Environ ' + (tried ? 5 : ranged ? 3 : 2) + ' minutes. Touchez l\'écran de temps en temps pour qu\'il ne s\'éteigne pas, et restez sur cette page.</small>';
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
      for (const far of c.views.slice(1)) // the copies for the views from afar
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

  // ---- Distances. The body fills the screen somewhere between the view from afar and the close view: each has its own savings (fewer triangles, hidden
  // structures left out), and neither may serve there. Distances are fractions of the one that shows the whole body. Everything as the atlas does by
  // itself, then the slowest distance again with one thing changed at a time.
  const NEARER = [1, 0.75, 0.6, 0.47, 0.35, 0.22], CHANGES = {
    telQuel: ["tel quel"], demiPixels: ["moitié moins de points en largeur et hauteur", { ratio: 0.5 }], loin: ["triangles de la vue de loin", { far: true }], sansOmbres: ["sans ombres", { ao: false }],
    sansFibres: ["sans les fibres fines", { fine: false }], sansCaches: ["structures cachées dessinées", { vus: false }],
  };
  async function rangedRun() {
    const R = run.distance, all = Math.max(1.08 / Math.tan((atlas.camera.fov * Math.PI) / 360), 0.56 / (Math.tan((atlas.camera.fov * Math.PI) / 360) * atlas.camera.aspect));
    const at = (f) => view([0, 0.9 + 0.3 * Math.min(1, (1 - f) / 0.5), 0], all * f);
    const state = () => ({ ...(atlas.fx.vusEtat || {}) });
    // Triangles of the scene in each image (the shadows and the copy to the canvas have two): the median says what a movement draws.
    const rd = atlas.renderer, was = rd.render;
    let counts = [];
    rd.render = function (...a) { was.apply(this, a); if (this.info.render.triangles > 1000) counts.push(this.info.render.triangles); };
    const spin = async (ms, skip) => {
      await idle(); // what the movement before left to the chip must not count here, nor pile up
      const a = state(), r = await ((counts = []), turn(ms, skip)), b = state();
      return Object.assign(r, { tris: quant(counts, 0.5), loin: atlas.CHUNKS.filter((c) => c.mesh.visible && c.far).length, zones: atlas.CHUNKS.filter((c) => c.mesh.visible).length, limitees: (b.limited || 0) - (a.limited || 0), entieres: (b.whole || 0) - (a.whole || 0), vus: b.ms ?? null });
    };
    // Two fingers that open then close: the distance goes from the whole body to close up and back, with a slow turn.
    const zoom = (ms) => new Promise((ok) => {
      const cam = atlas.camera, t = atlas.controls.target, D = [];
      let t0, last;
      watch();
      const tick = (now) => {
        if (t0 === undefined) t0 = now;
        else D.push([r1(now - last), r2(cam.position.distanceTo(t))]);
        last = now;
        const k = (now - t0) / ms;
        if (k < 1) {
          const f = Math.exp(Math.log(0.25) * (0.5 - 0.5 * Math.cos(k * 2 * Math.PI)));
          t.set(0, 0.9 + 0.3 * Math.min(1, (1 - f) / 0.5), 0);
          cam.position.set(Math.sin(k) * all * f, t.y, Math.cos(k) * all * f);
          return requestAnimationFrame(tick);
        }
        const d = D.map((x) => x[0]);
        ok({ parSeconde: r1((1000 * d.length) / sum(d)), p90: quant(d, 0.9), max: quant(d, 1), ouMax: D.reduce((a, b) => (b[0] > a[0] ? b : a))[1], ...frozen(), images: D });
      };
      requestAnimationFrame(tick);
    });
    async function scene(key, label) {
      const S = (R[key] = { distances: [], zoom: [], causes: {} });
      await step(`${label} : rotation, du corps entier à de près`, async () => {
        S.distances.length = 0;
        for (const f of NEARER) {
          at(f);
          await sleep(500);
          S.distances.push({ part: f, metres: r2(all * f), ...(await spin(LIGHT ? 1200 : 2800, LIGHT ? 400 : 900)) });
        }
      });
      await step(`${label} : zoom`, async () => { S.zoom = [];
        for (let k = 0; k < 2; k++) {
          await idle();
          await sleep(500);
          S.zoom.push(await zoom(3500));
        }
        await idle();
      });
      const worst = S.distances.reduce((a, b) => (b.parSeconde < a.parSeconde ? b : a), { parSeconde: 1e9 });
      await step(`${label} : ce qui freine`, async () => {
        S.pire = worst.part;
        const names = Object.keys(CHANGES).filter((n) => n !== "sansCaches" || atlas.fx.vus);
        for (const n of names) S.causes[n] = { tours: [], cout: [], page: [] };
        // There and back: a phone that warms up slows every change alike. The time without the cap of the screen is taken on one frame, after a rest.
        for (const n of LIGHT ? names : [...names, ...[...names].reverse()]) {
          const { ratio, ...fx } = CHANGES[n][1] || {}, r = atlas.renderer, ratio0 = r.getPixelRatio(), old = Object.fromEntries(Object.keys(fx).map((k) => [k, atlas.fx[k]]));
          at(worst.part);
          atlas.fx.pin = 0;
          Object.assign(atlas.fx, fx);
          if (ratio) r.setPixelRatio(ratio0 * ratio);
          try {
            await sleep(250);
            const v = await spin(1900, 600);
            S.causes[n].tours.push(v.parSeconde);
            S.causes[n].tris = v.tris;
            await idle(); // the chip may be many images behind: frames drawn on top of that hang the driver of an Intel chip
            await sleep(150);
            atlas.fx.mot = true;
            const c = cost(1);
            await idle();
            S.causes[n].cout.push(r1(c.total[0]));
            S.causes[n].page.push(r1(c.page[0]));
          } finally {
            Object.assign(atlas.fx, old, { mot: null, pin: null });
            if (ratio) r.setPixelRatio(ratio0);
          }
        }
      });
    }
    // The layers one after the other, turned where the body fills the screen: what each one adds. Then the two full scenes.
    R.ajouts = [];
    const add = (key, label) => step(`${label}, en plein écran`, async () => {
      if (key) { whole(); await open(key); await far(); await sleep(600); }
      at(0.6);
      await sleep(500);
      const v = await spin(LIGHT ? 1200 : 2800, LIGHT ? 400 : 900);
      R.ajouts.push({ label, ...v });
    }, true);
    await add(null, "squelette");
    await add("muscular", "+ muscles");
    await scene("muscles", "os et muscles");
    await add("nervous", "+ nerfs et cerveau");
    await add("veins", "+ veines");
    await scene("beaucoup", "os, muscles, nerfs et veines");
    rd.render = was;
  }
  function summaryRange(put, num) {
    for (const a of run.distance?.ajouts || []) put(`En plein écran, ${a.label}`, `${num(a.parSeconde)} images/s · p90 ${num(a.p90)} ms · netteté ${Math.round(a.echelle * 100)} % · ${num(r2(a.tris / 1e6))} M triangles`);
    for (const [k, n] of [["muscles", "Os et muscles"], ["beaucoup", "Os, muscles, nerfs et veines"]]) {
      const S = run.distance?.[k];
      if (!S) continue;
      for (const d of S.distances) put(`${n}, à ${num(d.metres)} m (${Math.round(d.part * 100)} %)`, `${num(d.parSeconde)} images/s · p90 ${num(d.p90)} ms · pire ${num(d.max)} · netteté ${Math.round(d.echelle * 100)} % · ${num(r2(d.tris / 1e6))} M triangles · ${d.loin}/${d.zones} zones simplifiées · cachées retirées ${d.limitees} images sur ${d.limitees + d.entieres}`);
      S.zoom.forEach((z, i) => put(`${n}, zoom ${i + 1}`, `${num(z.parSeconde)} images/s · p90 ${num(z.p90)} ms · plus long trou ${num(z.max)} ms à ${num(z.ouMax)} m`));
      for (const [c, v] of Object.entries(S.causes)) if (v.tours.length) put(`${n}, à ${Math.round(S.pire * 100)} %, ${CHANGES[c][0]}`, `${v.tours.map(num).join(" et ")} images/s · une image seule ${v.cout.map(num).join(" et ")} ms (dont page ${v.page.map(num).join(" et ")}) · ${num(r2(v.tris / 1e6))} M triangles`);
    }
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
    const log = rec;
    if (log) log.pending++;
    g.flush();
    const look = () => {
      const lost = g.isContextLost();
      if (!lost && g.getSyncParameter(sync, g.SYNC_STATUS) === g.SIGNALED) s.done = performance.now();
      else if (!lost && performance.now() - t0 < 3000) return setTimeout(look, 1);
      if (!lost) g.deleteSync(sync);
      s.over = true;
      if (log) log.pending--;
    };
    look();
  }
  // The chip has done all that was asked. A PC can be a second late on a page that shows 60 images per second; more work on top makes its driver drop the context.
  async function idle() {
    const s = {};
    chipDone(s);
    for (const t0 = performance.now(); !s.over && performance.now() - t0 < 3000; ) await sleep(5);
  }
  function record() {
    const r = atlas.renderer, render = r.render, top = scene(), log = { ticks: [], draws: [], shown: [], gestures: [], wait: null, pending: 0, on: true };
    r.render = function (what) {
      const out = render.apply(this, arguments), t = performance.now(), mot = atlas.fx.st[1];
      if (what === top) log.draws.push({ t, mot, niveau: atlas.fx.st[0], echelle: atlas.fx.st[3], tri: r.info.render.triangles, p: atlas.camera.position.clone(), az: atlas.controls.getAzimuthalAngle() });
      if (what === top && !mot) log.still?.();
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
  // now: the finger lands at once, not after the next refresh (see stillAsked): it comes back on what is being drawn.
  async function touch(ms, at, kind = "glisse", now = false) {
    if (!now) await between();
    let last = at(0);
    const ids = last.map(() => ++finger), g = { kind, back: now, down: performance.now() };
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
  const swipe = async (dir, now) => {
    const { w, x, y } = spot(), g = await touch(300, (k) => [[x + dir * w * 0.3 * (k - 0.5), y]], "glisse", now);
    return Object.assign(g, { speed: (2 * Math.PI * w * 0.3) / canvas().clientHeight / 300 }); // of the finger, in rad of turn per ms (OrbitControls)
  };
  // One long drag to and fro, a crossing of SWING ms for each value: every crossing shows the same views. put(value) is called as it starts.
  // Gives the time each one started, and the end of the drag.
  const SWING = 700;
  async function swing(values, put) {
    const { w, x, y } = spot(), marks = [];
    const g = await touch(values.length * SWING, (k) => {
      const at = k * values.length, n = Math.min(values.length - 1, Math.floor(at)), part = n % 2 ? 1 - (at - n) : at - n;
      if (n >= marks.length) put(values[n]), marks.push(performance.now());
      return [[x + w * 0.25 * Math.cos(Math.PI * part), y]];
    }, "traine");
    return [...marks, g.up];
  }
  // Moves, rests without lifting, moves again.
  const rest = (ms = 3000, dir = 1) => {
    const { w, x, y } = spot();
    return touch(ms, (k) => [[x + dir * w * 0.2 * (k < 0.1 ? k / 0.1 : k < 0.9 ? 1 : 1 + (k - 0.9) / 0.1), y]], "pose"); // 2.4 s still: longer than the inertia
  };
  const pinch = (out) => {
    const { w, x, y } = spot();
    return touch(500, (k) => {
      const d = w * (out ? 0.1 + 0.2 * k : 0.3 - 0.2 * k);
      return [[x - d, y], [x + d, y]];
    }, "pince");
  };
  // A tap on the middle of the chest (or beside it: dx, dy, shares of the width), the flight and its still frame; then the sheet is closed and the view put back.
  async function tap(back, wait = 1800, dx = 0, dy = 0) {
    const { w, x, y } = spot();
    await touch(60, () => [[x + dx * w, y + dy * w]], "toucher");
    const g = rec.gestures.at(-1);
    await sleep(wait);
    g.name = document.querySelector("#sName").textContent;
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
  // The figures of a recording. from: the first gesture whose images count in the rate.
  function analyse(log, from = 0) {
    const G = log.gestures, D = log.draws, T = log.ticks, period = run.appareil?.periode || 16.7;
    const first = [], taps = [], back = [], behind = [], sentAt = [], held = [], after = [], whole = [], stillGap = [], open = [], rest = [], done = [], jump = [], gaps = [];
    let worst = 0;
    const longest = (a, b) => Math.max(0, ...T.slice(1).map((t, k) => (t > a && T[k] < b ? t - T[k] : 0)));
    G.forEach((g, n) => {
      const next = G[n + 1]?.down ?? Infinity;
      if (g.seen) sentAt.push(g.seen.t - g.move);
      if (g.seen?.done) (g.kind === "toucher" ? taps : first).push(g.seen.done - g.move);
      if (g.seen?.done && g.back) back.push(g.seen.done - g.down);
      held.push(D.filter((x) => !x.mot && x.t > g.down + 5 && x.t < g.up).length);
      // the still frame: the first one after the last moving one (a tap draws the selection before the flight)
      const win = g.kind === "toucher" ? g.until : next, moved = D.filter((x) => x.mot && x.t > g.up && x.t < win).at(-1)?.t ?? g.up;
      const still = D.find((x) => !x.mot && x.t > moved && x.t < win);
      const ready = log.shown.find((x) => !x.mot && x.t > moved && x.t < win); // with fx.coupe, only the last slice reaches the screen
      if (ready?.done && !G[n + 1]?.back) whole.push(ready.done - g.up);
      const end = (g.kind === "traine" ? g.up : moved) + 5;
      if (n >= from) gaps.push(...moves(log, g.move + (g.kind === "traine" ? 300 : 0), end));
      worst = Math.max(worst, longest(g.down, end));
      if (still) after.push(still.t - g.up), stillGap.push(longest(still.t - 1, Math.min(still.t + 300, next)));
      const moving = D.filter((x) => x.mot && x.t >= g.move && x.t < (g.kind === "toucher" ? g.until : g.up));
      if (moving.length > 1) open.push(moving[0].tri), rest.push(moving.at(-1).tri);
      if (g.kind === "toucher" && g.end) {
        const way = g.pos.distanceTo(g.end), moved = D.find((x) => x.t > g.up && x.p.distanceTo(g.pos) > 1e-5);
        if (way > 0.01 && moved) jump.push((100 * moved.p.distanceTo(g.pos)) / way);
      } else if (g.kind !== "pince") {
        // How long ago the finger was where the body is, once under way.
        if (g.speed) for (const x of D) if (x.t > g.down + 150 && x.t < g.up) behind.push(x.t - g.down - Math.abs(Math.atan2(Math.sin(x.az - g.az), Math.cos(x.az - g.az))) / g.speed);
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
      retour: quant(back, 0.5), // a finger that comes back on a still image being drawn: from the finger down to its first image
      msImage: gaps.length ? r2(sum(gaps) / gaps.length) : null, parSeconde: gaps.length ? r1((1000 * gaps.length) / sum(gaps)) : null, ecartMax: r1(worst), p90: quant(gaps, 0.9), lentes: gaps.length ? Math.round((100 * gaps.filter((x) => x > period * 1.5).length) / gaps.length) : null,
      fixeSousLeDoigt: sum(held),
      fixeApres: quant(after, 0.5), fixeFinie: quant(whole, 0.5), fixeTrou: quant(stillGap, 0.5),
      trisPremiere: quant(open, 0.5), trisDernieres: quant(rest, 0.5),
      retard: quant(behind, 0.5), // of the body behind the finger, during a swipe
      suivi: quant(done, 0.5), saut: quant(jump, 0.5), vols: jump.length, touches: G.map((g) => g.name).filter(Boolean),
      intervalles: gaps,
    };
  }
  async function session(work, { tail = 900, from } = {}) {
    const log = record();
    watch();
    try {
      await work();
      await sleep(tail); // the still frame of the last gesture
      for (const t0 = performance.now(); log.pending && performance.now() - t0 < 1500; ) await sleep(10);
    } finally {
      log.stop();
    }
    return Object.assign(analyse(log, from), frozen());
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
    for (const t0 = performance.now(); !atlas.controls.enabled && performance.now() - t0 < 2000; ) await raf(); // a flight would take the view away
    place();
    await atRest();
  };
  // The same for a run that begins where the one before ended, on its still image (stillDone).
  const again = async () => {
    atlas.fx.pin = 0;
    atlas.fx.pin = null;
    await sleep(200);
  };
  // The view stands still and its still image is on the screen, whole (fx.pret: see fx.coupe).
  async function atRest() {
    for (let k = 0; k < 3; k++) await raf();
    for (const t0 = performance.now(); (atlas.fx.st[1] || atlas.fx.pret === false) && performance.now() - t0 < 4000; ) await raf();
    await sleep(200); // over 120 ms: sooner, app.js takes the next image for one that follows (Eo)
  }
  // Just after a gesture: waits until the page has sent the still image (its first slice, with fx.coupe). The inertia comes first: about 2 s.
  // What follows runs right after that frame, while the graphics chip draws it: swipe(dir, true) puts the finger back on it.
  const stillAsked = () => new Promise((ok) => {
    const late = setTimeout(ok, 5000);
    rec.still = () => (clearTimeout(late), (rec.still = null), ok());
  });
  // The same, until that image is finished.
  async function stillDone() {
    const n = rec.shown.length;
    for (const t0 = performance.now(); performance.now() - t0 < 5000 && !rec.shown.slice(n).some((s) => !s.mot && s.done); ) await sleep(20);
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
    await part("reprises", async () => { for (const k of times(5)) await swipe(side(k), k > 0), await stillAsked(); });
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
    await step("à vous : usage libre", async () => (whole(), (R.libre = await free(LIGHT ? 9 : 40))), true);
  }

  // ---- Switches: each FX switch without and with it, in the scenes (at) and under the gestures (play) where it acts. Pairs in the order without
  // with, with without, so that a phone that warms up slows both alike. A switch absent from atlas.fx is left out. Every switch is put back.
  // state: the property of atlas.fx where the switch tells what it does; it changes once it is ready.
  const SWITCHES = {
    colle: { play: "release", at: ["muscles"], pairs: 3 },
    net: { play: "rest", at: ["beaucoup"], place: () => whole(), pairs: 3 }, // from afar: the light first image is the far view
    appr: { play: "series", at: ["beaucoup"], place: () => whole(), pairs: 3 },
    coupe: { play: "back", at: ["beaucoup"], pairs: 3 },
    vol: { play: "taps", at: ["beaucoup"], place: () => view([0, 1.15, 0], 1.1), pairs: 4 }, // the trunk and the arms: enough muscles to choose from
    envers: { play: "crossings", at: ["beaucoup", "masques"], pairs: 8 }, // bones and muscles have no back faces
    lect: { play: "crossings", at: ["muscles"], pairs: 8 },
    fine: { play: "crossings", at: ["muscles"], pairs: 8 },
    demi: { play: "crossings", at: ["muscles", "beaucoup"], pairs: 8 },
    vusLoin: { play: "crossings", at: ["beaucoup"], pairs: 8, state: "vusEtat" },
    lisse: { play: "crossings", at: ["muscles", "beaucoup"], pairs: 8 },
    voile: { play: "crossings", at: ["estompe"], pairs: 8 }, // nothing is transparent elsewhere
    vus: { play: "drags", at: ["beaucoup", "masques"], pairs: 3, state: "vusEtat" },
    entre: { play: "drags", at: ["beaucoup"], pairs: 3, pin: 1, state: "entreS", free: true }, // free: its images cannot be priced one by one
  };
  const order = (pairs) => [...Array(LIGHT ? 1 : pairs).keys()].flatMap((k) => (k % 2 ? ["avec", "sans"] : ["sans", "avec"]));
  // Images in motion between two moments of a long drag. msImage: time per image shown; dessins: draws of the scene, fewer with fx.entre.
  function stretch(log, a, b) {
    const T = log.ticks.filter((t) => t >= a && t <= b), gaps = moves(log, a, b), D = log.draws.filter((d) => d.mot && d.t >= T[0] && d.t <= T.at(-1));
    const ms = T.at(-1) - T[0];
    return { msImage: gaps.length ? r2(ms / gaps.length) : null, dessins: r1((1000 * D.length) / ms), p90: quant(gaps, 0.9), ecartMax: quant(gaps, 1), tris: quant(D.map((d) => d.tri), 0.5), echelle: D.length ? [D[0].echelle, D.at(-1).echelle] : null, intervalles: gaps };
  }
  const SETTLE = 250; // ms left out after a change of value
  // The time of an image in motion without the cap of the screen: drawn, waited for (cost), seen from an angle. The first image and the pause let a
  // switch that works aside answer for that view, and the driver breathe.
  async function price(place, angle) {
    const cam = atlas.camera, t = atlas.controls.target;
    try {
      atlas.fx.pin = 0;
      atlas.fx.mot = true;
      place();
      cam.position.sub(t).applyAxisAngle({ x: 0, y: 1, z: 0 }, angle).add(t);
      atlas.controls.update();
      await raf();
      await idle();
      atlas.fx.draw();
      await idle();
      await sleep(120);
      return { cout: quant(cost(LIGHT ? 1 : 2).total, 0.5) };
    } finally {
      atlas.fx.mot = null;
    }
  }
  // What is paid once (a program, a file, a worker, targets of another size, the raycast tree and the light of a structure) is paid here, with
  // each value, before anything is counted.
  async function warm({ s, put, place }) {
    const log = record();
    try {
      for (const v of ["avec", "sans"]) {
        put(v);
        if (v === "avec" || s.play === "drags" || s.play === "crossings" || s.play === "taps") await fresh(place);
        if (s.play === "drags" && v === "avec") await sleep(1500);
        if (s.play === "taps") await tap(place, 1300, 0, v === "avec" ? 0 : 0.12);
        else if (s.play === "drags" || s.play === "crossings") atlas.fx.pin = s.pin ?? 0, await swing([v], () => {});
        else await swipe(v === "avec" ? 1 : -1), await stillDone();
      }
    } finally {
      log.stop();
    }
  }
  // put(v) sets the switch; got.sans and got.avec receive one entry per run, the two of a pair at the same place.
  const PLAYS = {
    // Drags of four crossings, which end where they began; the value changes at each crossing.
    async crossings({ s, put, place, got }) {
      await fresh(place);
      atlas.fx.pin = 0;
      const values = order(s.pairs);
      for (let n = 0; n < values.length; n += 4) {
        const four = values.slice(n, n + 4), log = record();
        let marks;
        await idle();
        try { marks = await swing(four, put); } finally { log.stop(); }
        four.forEach((v, k) => got[v].push(stretch(log, marks[k] + SETTLE, marks[k + 1])));
      }
      got.cout = { sans: [], avec: [] };
      for (const [k, v] of order(6).entries()) put(v), got.cout[v].push(await price(place, ((k >> 1) - 2.5) / 5));
    },
    // For a switch that needs time to start: one drag for each value, once it is ready.
    async drags({ s, put, place, got }) {
      const figures = () => Object.fromEntries(Object.entries(atlas.fx[s.state] ?? {}).filter(([, x]) => typeof x === "number")), state = () => JSON.stringify(figures());
      for (const v of order(s.pairs)) {
        put(v);
        const was = state();
        await fresh(place);
        atlas.fx.pin = s.pin ?? 0;
        if (v === "avec") for (const t0 = performance.now(); performance.now() - t0 < (s.state in atlas.fx ? 3000 : 1500) && (!(s.state in atlas.fx) || state() === was); ) await sleep(50);
        await sleep(100);
        const log = record(), before = figures();
        let marks;
        try { marks = await swing([v, v, v], () => {}); } finally { log.stop(); }
        got[v].push({ ...stretch(log, marks[0] + SETTLE, marks.at(-1)), etat: [before, figures()] });
        if (s.free) continue;
        const two = [await price(place, -0.3), await price(place, 0.3)];
        (got.cout ??= { sans: [], avec: [] })[v].push({ cout: r1((two[0].cout + two[1].cout) / 2) });
      }
    },
    // A swipe from a still image, until the next one.
    async release({ s, put, got }) {
      for (const [k, v] of order(s.pairs).entries()) put(v), await again(), got[v].push(await session(async () => { await swipe(k % 2 ? -1 : 1); await stillDone(); }, { tail: 50 }));
    },
    // From a still image: the finger moves, rests, moves, leaves; then the still image.
    async rest({ s, put, got }) {
      for (const [k, v] of order(s.pairs).entries()) put(v), await again(), got[v].push(await session(async () => { await rest(atlas.fx.colle ? 2200 : 3000, k % 2 ? -1 : 1); await stillDone(); }, { tail: 50 }));
    },
    // A swipe, the finger back on the still image as it is drawn, then the next still image to its end.
    async back({ s, put, got }) {
      for (const v of order(s.pairs)) put(v), await again(), got[v].push(await session(async () => { await swipe(1); await stillAsked(); await swipe(-1, true); await stillDone(); }, { tail: 50 }));
    },
    // The first flight to a structure is the one that stumbles, so each tap takes a new one: the left and the right one of the same muscle make a pair.
    async taps({ s, put, place, got }) {
      const values = order(s.pairs), spots = [], seen = new Set();
      await fresh(place);
      const { w, x, y } = spot();
      for (let k = 0; k < 80 && spots.length < values.length / 2; k++) {
        const dx = 0.06 + ((k * 3) % 8) * 0.05, dy = Math.floor(k / 8) * 0.08 - 0.4, [a, b] = [-dx, dx].map((d) => atlas.pick(x + d * w, y + dy * w, true));
        if (!a || !b || a.n !== b.n || a === b || seen.has(a.n)) continue;
        seen.add(a.n);
        spots.push([dx, dy]);
        k = (Math.floor(k / 8) + 1) * 8 - 1; // the next one lower down
      }
      for (let k = 0; k < values.length && spots[k >> 1]; k++) {
        const [dx, dy] = spots[k >> 1], v = values[k];
        put(v), await fresh(place), got[v].push(await session(() => tap(place, 1400, k % 2 ? dx : -dx, dy), { tail: 0 }));
      }
    },
    // Short swipes in a row, at the resolution the atlas chooses, forgotten before each series; only the last three count in the rate.
    async series({ s, put, place, got }) {
      for (const v of order(s.pairs)) put(v), await fresh(place), got[v].push(await session(async () => { for (let k = 0; k < 6; k++) await swipe(k % 2 ? -1 : 1), await sleep(200); }, { tail: 0, from: 3 }));
    },
  };
  async function trial(name) {
    const s = SWITCHES[name], got = { sans: [], avec: [] }, had = atlas.fx[name];
    try {
      const what = { s, got, place: s.place || close, put: (v) => { atlas.fx[name] = v === "avec"; } };
      await warm(what);
      await PLAYS[s.play](what);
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
    const only = ONLY && decodeURIComponent(ONLY.slice(10)).split(",");
    const R = run.essais, names = Object.keys(SWITCHES).filter((n) => isSwitch(n) && (!only || only.includes(n)));
    R.presents = names;
    R.absents = Object.keys(SWITCHES).filter((n) => !isSwitch(n));
    const here = (key) => names.filter((n) => SWITCHES[n].at.includes(key));
    const more = here("beaucoup").length + here("masques").length + here("estompe").length > 0;
    STEPS = (more ? 5 : 3) + sum(names.map((n) => SWITCHES[n].at.length));
    const all = async (key, label) => {
      for (const n of here(key)) await step(`essai ${n} : ${label}`, async () => ((R[key] ??= {})[n] = await trial(n)));
    };
    await step("ouverture des muscles", () => open("muscular"), true);
    await all("muscles", "os et muscles");
    if (!more) return;
    whole();
    await step("ouverture des autres couches", async () => { for (const k of OTHERS) await open(k); }, true);
    await all("beaucoup", "sept couches");
    if (here("masques").length) try {
      await step("muscles superficiels masqués", async () => (R.nbMasques = await peel()), true);
      await all("masques", "sept couches, muscles superficiels masqués");
    } finally {
      document.querySelector("#hiddenChip").click();
    }
    // The transparent veil only shows with something faded: « Estomper », around one structure.
    if (!here("estompe").length) return;
    const st = atlas.S.find((x) => atlas.SYS[x.sys].key === "skeletal" && /^sternum|body of sternum/i.test(x.id)) || atlas.S[0];
    await atlas.select(st, {});
    document.querySelector("#aFade").click();
    try {
      await all("estompe", "sept couches estompées");
    } finally {
      document.querySelector("#aFade").click();
      document.querySelector("#sClose").click();
    }
  }

  // ---- Summary of these two runs.
  function summaryGestures(put, num) {
    const P = { pausesCourtes: "gestes courts, pauses de 0,2 s", pausesLongues: "gestes courts, pauses de 2,2 s", reprises: "reprise à l'arrivée de l'image fixe", doigtPose: "doigt posé", pincement: "pincement", toucherVol: "toucher puis vol" };
    const ms = (x) => (x == null ? "?" : num(Math.round(x)) + " ms");
    const line = (r) => r && [r.premiere != null && `1re image ${ms(r.premiere)} (pire ${ms(r.premierePire)})`, r.retour != null && `du doigt reposé à son image ${ms(r.retour)}`, r.reponse != null && `réponse à un toucher ${ms(r.reponse)} (pire ${ms(r.reponsePire)})`].filter(Boolean).join(" · ") + ` · ${r.parSeconde == null ? "?" : num(r.parSeconde)} images/s · netteté ${r.echelle ? r.echelle.map((x) => Math.round(x * 100)).join(" à ") : "?"} % · plus long trou ${ms(r.ecartMax)} · p90 ${ms(r.p90)} · ${r.lentes} % lentes · images fixes sous le doigt ${r.fixeSousLeDoigt}` + (r.fixeApres == null ? "" : ` · image fixe commencée ${ms(r.fixeApres)} après, finie ${ms(r.fixeFinie)} (trou ${ms(r.fixeTrou)})`) + (r.saut == null ? "" : ` · départ du vol : saut de ${Math.round(r.saut)} %`) + (r.tache ? ` · tâche longue ${ms(r.tache)}` : "");
    for (const [k, n] of [["muscles", "Os et muscles, entier"], ["beaucoup", "Sept couches, de près"]]) {
      const g = run.gestes?.[k];
      if (!g) continue;
      for (const [p, label] of Object.entries(P)) put(`${n} : ${label}`, line(g[p]));
      put(`${n} : part du mouvement faite au lâcher`, g.pausesLongues?.suivi != null && Math.round(g.pausesLongues.suivi) + " %");
      put(`${n} : retard du corps sur le doigt`, g.pausesLongues?.retard != null && ms(g.pausesLongues.retard));
      put(`${n} : 1re image d'un geste / dernière`, g.pausesLongues?.trisPremiere && `${Math.round(g.pausesLongues.trisPremiere / 1000)} / ${Math.round(g.pausesLongues.trisDernieres / 1000)} milliers de triangles`);
      put(`${n} : image fixe, dessinée et attendue`, g.imageFixe != null && ms(g.imageFixe));
    }
    const f = run.gestes?.libre;
    put("Usage libre", f && `${f.gestes} gestes dont ${f.touchers} touchers et ${f.pinces} pincements · ${line(f)} · blocage ${ms(f.blocage)}`);
  }
  // What each figure is: name, unit, which way is better (0: said, not judged), and the least that can be told apart (the timer of chipDone: 4 ms).
  const FIGURES = {
    msImage: ["temps par image affichée", "ms", -1, 0.1], cout: ["coût d'une image, sans plafond", "ms", -1, 0.1], dessins: ["dessins de la scène par seconde", "", 0, 0], p90: ["une image sur dix plus longue que", "ms", 0, 0],
    premiere: ["1re image", "ms", -1, 4], retour: ["du doigt reposé à son image", "ms", -1, 4], fixeApres: ["image fixe commencée après", "ms", -1, 4], fixeFinie: ["image fixe finie après", "ms", -1, 4],
    fixeSousLeDoigt: ["images fixes sous le doigt", "", -1, 0], retard: ["retard du corps sur le doigt", "ms", -1, 2], suivi: ["mouvement fait au lâcher", "%", 0, 1], saut: ["saut au départ du vol", "%", -1, 0.5], ecartMax: ["plus long trou", "ms", -1, 1],
    trisPremiere: ["triangles de la 1re image", "", -1, 0], nettete: ["netteté finale", "%", 0, 0], reponse: ["réponse au toucher", "ms", 0, 0],
  };
  const SHOWN = { crossings: ["msImage", "cout", "p90"], drags: ["msImage", "cout", "p90", "dessins"], release: ["retard", "premiere", "suivi"], rest: ["fixeSousLeDoigt", "premiere", "trisPremiere", "fixeApres"], back: ["retour", "fixeFinie"], taps: ["saut", "ecartMax", "reponse"], series: ["msImage", "nettete"] };
  const T95 = [12.71, 4.3, 3.18, 2.78, 2.57, 2.45, 2.36, 2.31, 2.26]; // Student, two sides, 1 to 9 degrees of freedom
  // The mean difference sans - avec over the pairs, and its margin at 95 %. A pair with a stall of over 250 ms in a long drag is left out, and said.
  function compare(sans, avec, key) {
    const of = (r) => (key === "nettete" ? r.echelle && 100 * r.echelle.at(-1) : r[key]), all = sans.map((r, k) => [r, avec[k]]).filter(([a, b]) => a && b && of(a) != null && of(b) != null);
    const kept = all.filter((p) => !(key === "msImage" && p.some((r) => r.ecartMax > 250))), d = kept.map(([a, b]) => of(a) - of(b)), n = d.length;
    const mean = n ? sum(d) / n : null, sd = n > 1 ? Math.sqrt(sum(d.map((x) => (x - mean) ** 2)) / (n - 1)) : null;
    return { sans: kept.map((p) => of(p[0])), avec: kept.map((p) => of(p[1])), n, out: all.length - n, mean, margin: n > 2 ? Math.max(FIGURES[key][3], (T95[n - 2] * sd) / Math.sqrt(n)) : null };
  }
  function verdict(got, key, num) {
    const [, unit, better] = FIGURES[key], c = compare(got.sans, got.avec, key), u = unit && " " + unit, fine = (x) => num(Math.abs(x) >= 100 ? Math.round(x) : r1(x));
    const side = (a) => `${fine(sum(a) / a.length)}${u} (${fine(Math.min(...a))} à ${fine(Math.max(...a))})`;
    if (!c.n) return "?";
    const gain = c.mean * -better, sure = c.margin != null && Math.abs(c.mean) > c.margin, period = run.appareil?.periode || 16.7;
    return `sans ${side(c.sans)} · avec ${side(c.avec)}` + (!better ? "" : c.margin == null ? " · trop peu de paires pour conclure" : ` · ${sure ? (gain > 0 ? "GAIN" : "PERTE") : "écart non prouvé"} ${fine(Math.abs(c.mean))} ± ${fine(c.margin)}${u}`)
      + (key === "msImage" && sum(c.sans) / c.n < period * 1.05 ? " · déjà au rythme de l'écran : voir le coût" : "") + (c.out ? ` · ${c.out} paire(s) écartée(s), bloquées` : "");
  }
  function summaryTrials(put, num) {
    const E = run.essais;
    if (!E?.presents) return;
    put("Réglages essayés", (E.presents.join(", ") || "aucun") + (ONLY ? " (choisis par &seulement)" : ""));
    put("Réglages absents", E.absents.join(", ") || "aucun");
    put("Muscles superficiels masqués", E.nbMasques);
    put("Lecture", "moyenne (du plus petit au plus grand) ; GAIN ou PERTE seulement si l'écart dépasse le bruit, à 95 % : sur vingt lignes, une peut encore être un hasard");
    for (const [k, n] of [["muscles", "Os et muscles"], ["beaucoup", "Sept couches"], ["masques", "Sept couches masquées"], ["estompe", "Estompées"]])
      for (const [name, got] of Object.entries(E[k] || {})) {
        for (const f of SHOWN[SWITCHES[name].play]) if (f !== "cout" || got.cout) put(`${n}, ${name} : ${FIGURES[f][0]}`, verdict(f === "cout" ? got.cout : got, f, num));
        // What the switch says it did (vus: images limited or whole; entre: images of the geometry, images shown): without it, a gain of zero could be a switch that never started.
        const did = {};
        for (const r of got.avec) for (const [x, was] of Object.entries(r.etat?.[0] || {})) if (Number.isInteger(was) && r.etat[1][x] > was && Number.isInteger(r.etat[1][x])) did[x] = (did[x] || 0) + r.etat[1][x] - was;
        if (SWITCHES[name].state) put(`${n}, ${name} : ce qu'il a fait`, Object.entries(did).map(([x, v]) => `${x} ${v}`).join(" · ") || "rien de compté");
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
    summaryRange(put, num);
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
    history.replaceState(null, "", location.pathname + "?mesure" + (boots ? "=demarrage" : near ? "=pres" : played || tried || ranged ? "=" + mode : "") + KEPT + location.hash);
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
      try { await (boots ? starts() : near || played || tried || ranged ? (await step("démarrage", startup, true), await step("appareil", device), await (near ? closeUp() : played ? playedRun() : ranged ? rangedRun() : triedRun())) : second ? then() : first()); } catch (e) { run.erreurs.push(`${run.etape} : ${e.message}`); }
    }
    await finish();
  });
})();
