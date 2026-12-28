// ---- Measurement on a real phone (?mesure in the URL, see outils/mesure.mjs). Loaded by index.html in that mode only, before app.js.
// It runs by itself in two page loads: the first measures everything; the second (?mesure=suite) starts at 9 Mb/s.
// ?mesure=demarrage only starts the atlas, four times (20 seconds); ?mesure=pres only turns close views, with and without the fine fibres (1 minute). The results are sent after each step, so a tab that crashes leaves
// what came before, and the step it died in.
// Frames are timed in two ways:
// - turn(): the camera turns as under a finger, the intervals between frames are kept. That is what is seen, but never faster than the
//   screen refreshes, so two fast settings look equal;
// - cost(): frames drawn one after the other, each waited for (readPixels of one pixel). No cap, but processor and graphics chip no
//   longer overlap: for comparing settings with each other, not for a frame rate.
(function () {
  "use strict";
  const KEY = "atlas-mesure", mode = new URLSearchParams(location.search).get("mesure"), second = mode === "suite", boots = mode === "demarrage", near = mode === "pres", STEPS = boots ? 4 : near ? 6 : 25;
  // &leger: one frame per setting in cost(), to try the page on a PC. Frames in a row hang the driver of an Intel Iris Xe (lost context, frozen PC).
  const LIGHT = /[?&]leger(&|$)/.test(location.search);
  const raf = () => new Promise(requestAnimationFrame), sleep = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const r1 = (x) => Math.round(x * 10) / 10, sum = (a) => a.reduce((x, y) => x + y, 0);
  const quant = (a, q) => (a.length ? r1([...a].sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * q))]) : null);

  // ---- The run, kept across the two loads. part: 1 first load, 2 about to load again, 3 second load.
  let run = null, broken = false, sent = null, hidden = 0;
  try { run = JSON.parse(sessionStorage.getItem(KEY)); } catch {}
  if (boots) {
    if (!run?.tours || run.fini) run = null;
  } else if (run?.tours || near !== !!run?.pres) run = null;
  if (boots && run) run.numero = run.tours.length;
  else if (run && !run.fini && (second ? run.part === 3 : run.part === 1)) broken = true;
  else if (second && run?.part === 2) run.part = 3;
  else run = { id: new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 19).replace("T", "-").replace(/:/g, ""), part: second ? 3 : 1, numero: 0, etape: "démarrage", mesures: {}, couches: {}, erreurs: [], contextesPerdus: [], ...(boots ? { tours: [] } : near ? { pres: {} } : {}) };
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
    if (!panel.firstChild) panel.innerHTML = '<b></b><div style="height:6px;background:#263240;border-radius:3px;margin:8px 0"><i style="display:block;height:6px;border-radius:3px;background:#5fb3a1"></i></div><small>Environ 2 minutes. Touchez l\'écran de temps en temps pour qu\'il ne s\'éteigne pas, et restez sur cette page.</small>';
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
    location.replace(location.pathname + "?mesure=suite" + (LIGHT ? "&leger" : "") + location.hash);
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

  // ---- Summary: [label, value] lines, shown here and by « node outils/mesure.mjs --lire ».
  function summary() {
    const a = run.appareil || {}, M = run.mesures, L = [], put = (n, v) => v != null && L.push([n, v]);
    const sec = (ms) => (ms / 1000).toFixed(2).replace(".", ",") + " s", num = (x) => String(x).replace(".", ",");
    const show = (r) => r && `${num(r.parSeconde)} images/s · p90 ${num(r.p90)} ms · ${r.lentes} % lentes · niveau ${r.niveau}`;
    const boot = (d) => d && `${sec(d.squelette)} · blocage ${d.blocage} ms`;
    put("Puce graphique", a.puce);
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
    history.replaceState(null, "", location.pathname + "?mesure" + (boots ? "=demarrage" : near ? "=pres" : "") + (LIGHT ? "&leger" : "") + location.hash);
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
      try { await (boots ? starts() : near ? (await step("démarrage", startup, true), await step("appareil", device), await closeUp()) : second ? then() : first()); } catch (e) { run.erreurs.push(`${run.etape} : ${e.message}`); }
    }
    await finish();
  });
})();
