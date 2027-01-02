// ---- Service worker: the atlas offline, never a mix of two versions. Registered by horsligne.js (https or localhost only).
// Code and data live in snapshots, one cache per published version. Opening the page asks the network for the whole CORE again
// (conditional requests, so little is transferred when nothing changed): if it all comes from one deployment it becomes the current
// snapshot and the page is served from it; if the network is silent the page gets the last complete snapshot. A page keeps the snapshot
// it was opened with (state.pins) until it is closed. The other data files (descriptions, reliefs…) join the snapshot when first used.
// Heavy files (models, lite, vendor, draco, data/calculs) are cached at first use under their content hash, listed in data/versions.json
// (outils/versions.mjs): a changed file has a new key, an unchanged one survives a deployment.
// GitHub Pages stamps every file of a deployment with the same Last-Modified, within seconds: sameDeploy() relies on it. Other servers
// (the local ones) carry no such mark, there a file is trusted as it comes.
const MODULES = ["src/coeur/etat.js", "src/coeur/modes.js", "src/coeur/scene.js", "src/coeur/visibilite.js", "src/etude/cas.js", "src/etude/coupes.js", "src/etude/cours.js", "src/etude/examen-chrono.js", "src/etude/examen.js", "src/etude/progression.js", "src/etude/qcm.js", "src/etude/quiz-fiches.js", "src/etude/quiz-mouvements.js", "src/etude/quiz.js", "src/etude/revision.js", "src/explorer/barre-recherche.js", "src/explorer/couches.js", "src/explorer/fiche.js", "src/explorer/groupes.js", "src/explorer/lieux.js", "src/explorer/reliefs.js", "src/explorer/selection.js", "src/explorer/toucher.js", "src/geometrie/assemblage.js", "src/geometrie/chargement.js", "src/geometrie/corrections.js", "src/geometrie/fascias.js", "src/geometrie/file-corrections.js", "src/geometrie/structures-ajoutees.js", "src/main.js", "src/modes/bassin.js", "src/modes/cerveau.js", "src/modes/coupes-cerveau.js", "src/modes/eclate.js", "src/modes/etude-snc.js", "src/modes/mouvement-calcul.js", "src/modes/mouvement-fiche.js", "src/modes/mouvement-segments.js", "src/modes/mouvement.js", "src/rendu/allegements.js", "src/rendu/boucle.js", "src/rendu/camera.js", "src/rendu/deformations.js", "src/rendu/doigts.js", "src/rendu/fascia.js", "src/rendu/fibres.js", "src/rendu/image-fixe.js", "src/rendu/image.js", "src/rendu/materiaux.js", "src/rendu/os.js", "src/rendu/prechauffe.js", "src/rendu/reglages.js", "src/rendu/resolution.js", "src/rendu/surbrillance.js", "src/rendu/vue-loin.js"]; // outils/modules.mjs
const CORE = ["./", ...MODULES, "ui.js", "ajouts.js", "leitner.js", "suivi.js", "reponses.js", "moteur.js", "moteur.wasm", "calculs.js", "ouvriers.js", "visibles.js", "entre.js", "topo.js", "recherche.js", "horsligne.js", "data/versions.json", "data/index.json",
  "data/attach.json", "data/facts.json", "data/cours.json", "data/recherche.json", "data/ajouts.json", "data/femme.json", "polices/ibm-plex-sans.woff2", "polices/ibm-plex-sans-italique.woff2"];
const VERSIONS = "data/versions.json";
const FIRST_ANSWER = 3000, WHOLE_CORE = 10000, ONE_FILE = 4000; // ms before the cached copy is used
const SCOPE = self.registration.scope;
// Cache storage is shared by every site of the same github.io account: only names starting with P are ours.
const P = "atlas3d " + new URL(SCOPE).pathname + " ", SNAP = P + "code ", HEAVY = P + "modeles", STATE = P + "etat";

const abs = (path) => new URL(path, SCOPE).href;
const relative = (url) => {
  const u = new URL(url);
  u.search = u.hash = "";
  const path = u.href.startsWith(SCOPE) ? u.href.slice(SCOPE.length) : null;
  return path === "" || path === "index.html" ? "./" : path;
};
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));
const hex = async (buf) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", buf))].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
const failure = () => new Response("", { status: 503, statusText: "Version differente ou hors ligne" });

// ---- State kept across restarts of the worker: current (snapshot id), stamps (deployment date of each snapshot), pins (page → [snapshot,
// time]), keep (qualities kept whole offline).
let stateP, writing = Promise.resolve();
const getState = () => (stateP ||= caches.open(STATE).then((c) => c.match(abs("etat"))).then((r) => (r ? r.json() : null))
  .then((s) => s || { current: null, stamps: {}, pins: {}, keep: [] }));
function saveState() {
  return (writing = writing.then(async () => (await caches.open(STATE)).put(abs("etat"), new Response(JSON.stringify(await getState())))).catch(() => {}));
}
async function pin(client, id) {
  const s = await getState(), live = new Set((await clients.matchAll({ includeUncontrolled: true })).map((c) => c.id));
  for (const [c, [, t]] of Object.entries(s.pins)) if (!live.has(c) && Date.now() - t > 2 * 86400000) delete s.pins[c];
  s.pins[client] = [id, Date.now()];
  await saveState();
}

// ---- Versions
const stampOf = (r) => (r.headers.get("server") === "GitHub.com" && Date.parse(r.headers.get("last-modified"))) || 0;
const near = (a, b) => !a || !b || Math.abs(a - b) < 20000;
const manifests = new Map();
async function manifest(id) {
  if (!manifests.has(id)) {
    const r = id && (await (await caches.open(SNAP + id)).match(abs(VERSIONS)));
    if (!r) return { files: {}, data: {} };
    manifests.set(id, await r.json());
  }
  return manifests.get(id);
}

// ---- Snapshot of the current online version. Resolves to its id; rejects if the network, the coherence or the quota fails.
// An error marked online means that the network works but no snapshot can be made (full storage, a CORE file removed from the site).
// answered() is called as soon as the network gives a first sign of life.
let building;
function build(answered = () => {}) {
  if (!building) {
    const heard = [];
    building = buildSnapshot(() => heard.forEach((f) => f())).finally(() => (building = null));
    building.heard = heard;
  }
  building.heard.push(answered);
  return building;
}
async function buildSnapshot(answered) {
  const s = await getState(), before = s.current;
  // A module added without being listed in CORE is learnt from the previous snapshot.
  const known = before ? (await (await caches.open(SNAP + before)).keys()).map((q) => relative(q.url)).filter((p) => p.endsWith(".js") && !CORE.includes(p)) : [];
  for (let attempt = 0; ; attempt++) {
    const got = (await Promise.all([...CORE, ...known].map(async (path) => {
      const r = await fetch(abs(path), { cache: "no-cache", signal: AbortSignal.timeout(60000) });
      answered();
      if (r.status === 404 && known.includes(path)) return null;
      if (!r.ok) throw Object.assign(new Error(path + " " + r.status), { online: r.status === 404 });
      return { path, r, buf: await r.arrayBuffer() };
    }))).filter(Boolean);
    const stamps = got.map((g) => stampOf(g.r));
    if (!stamps.every((t) => near(t, stamps[0]))) {
      // A deployment is under way: some files are still the old ones.
      if (attempt === 1) throw new Error("versions mélangées");
      await wait(1500);
      continue;
    }
    const stamp = stamps[0];
    const digests = await Promise.all(got.map((g) => hex(g.buf)));
    const id = await hex(new TextEncoder().encode(digests.join() + got.map((g) => g.path).join() + stamp));
    if (id !== s.current) {
      const cache = await caches.open(SNAP + id);
      try {
        await Promise.all(got.map((g) => cache.put(abs(g.path), new Response(g.buf, { headers: { "Content-Type": g.r.headers.get("content-type") || "" } }))));
      } catch (e) {
        await caches.delete(SNAP + id);
        throw Object.assign(new Error("place insuffisante"), { online: true });
      }
      s.current = id;
      s.stamps[id] = stamp;
      await saveState();
    }
    return id;
  }
}

// ---- Housekeeping after a snapshot, resumed at the next visit if it is interrupted: what the user already had (data files and models used
// before, qualities kept offline) is fetched again in the new version, then the old copies go.
let tidying;
const tidy = () => (tidying ||= tidyUp().catch(() => {}).finally(() => (tidying = null)));
async function tidyUp() {
  await wait(4000); // the page loads first
  const s = await getState(), id = s.current;
  if (!id) return;
  const man = await manifest(id), cache = await caches.open(SNAP + id);
  let complete = true;
  const again = async (path) => {
    const r = await store(path, id);
    if (r !== "ok" && r !== "absent") complete = false;
  };
  const old = (await caches.keys()).filter((k) => k.startsWith(SNAP) && k !== SNAP + id);
  for (const name of old) {
    for (const q of await (await caches.open(name)).keys()) if (!(await cache.match(q))) await again(relative(q.url));
  }
  const heavy = await caches.open(HEAVY);
  for (const q of await heavy.keys()) {
    const path = relative(q.url), f = man.files[path];
    if (f && q.url === heavyKey(path, f)) continue;
    if (f) await again(path);
    await heavy.delete(q);
  }
  for (const quality of s.keep) for (const [path] of wanted(man, quality)) await again(path);
  if (!complete || s.current !== id) return;
  const used = new Set((await clients.matchAll({ includeUncontrolled: true })).map((c) => s.pins[c.id]?.[0]));
  for (const name of old) {
    const k = name.slice(SNAP.length);
    if (used.has(k)) continue;
    await caches.delete(name);
    manifests.delete(k);
    delete s.stamps[k];
  }
  await saveState();
}

// Every file of a quality kept offline, as [path, bytes]. A layer without a light version uses the detailed one, as in app.js. The light
// quality reads the rebuilt nerves and vessels (data/snc*.json) and the female pelvis (data/bassin.json) in data/modeles.
function wanted(man, quality) {
  return [...Object.entries(man.files).map(([p, f]) => [p, f[0]]).filter(([p]) =>
    p.startsWith("data/calculs/") ? p.startsWith("data/calculs/" + quality + "/") : quality === "fluide" ? !/^(models|lite|draco)\//.test(p) : !/^(lite|data\/modeles)\//.test(p)), ...Object.entries(man.data).filter(([p]) => quality !== "fluide" || !/^data\/(snc|bassin\.)/.test(p))];
}

// ---- Heavy files
const heavyKey = (path, f) => abs(path) + "?v=" + f[1];
// The hash ignores carriage returns in scripts: git gives them Windows line ends on some machines.
const heavyHash = (path, buf) => hex(path.endsWith(".js") ? new Uint8Array(buf).filter((b) => b !== 13) : buf);
// Returns {r} to serve, with stored: "ok", "quota" (no room), "absent" (not on the server, or not as data/versions.json says), "version" (the
// server now has another version of the site) or "reseau".
async function heavyFile(path, id) {
  const f = (await manifest(id)).files[path], cache = await caches.open(HEAVY);
  const hit = f && (await cache.match(heavyKey(path, f)));
  if (hit) return { r: hit, stored: "ok" };
  let r, buf, right;
  // The browser's own cache first (the page may just have loaded the file), then the server.
  for (const mode of ["default", "no-cache"]) {
    r = await fetch(abs(path), { cache: mode });
    if (!r.ok) return { r, stored: r.status === 404 ? "absent" : "reseau" };
    buf = await r.arrayBuffer();
    if ((right = f && (await heavyHash(path, buf)) === f[1])) break;
  }
  const headers = { "Content-Type": r.headers.get("content-type") || "" };
  if (!right) return near(stampOf(r), (await getState()).stamps[id]) ? { r: new Response(buf, { headers }), stored: "absent" } : { r: failure(), stored: "version" };
  let stored = "ok";
  await cache.put(heavyKey(path, f), new Response(buf, { headers })).catch(() => (stored = "quota"));
  return { r: new Response(buf, { headers }), stored };
}

// ---- Data files outside CORE: network first, then the copy of the same snapshot. Without a snapshot (id null) the network alone.
async function lazyFile(path, id) {
  const cache = id && (await caches.open(SNAP + id));
  const online = fetch(abs(path), { cache: "no-cache" }).then(async (r) => {
    if (!id) return { r };
    if (!near(stampOf(r), (await getState()).stamps[id])) return { r: null, stored: "version" };
    let stored = r.ok ? "ok" : r.status === 404 ? "absent" : "reseau";
    if (r.ok) await cache.put(abs(path), r.clone()).catch(() => (stored = "quota"));
    return { r, stored };
  });
  const copy = id && (await cache.match(abs(path)));
  if (!copy) return online.then((o) => (o.r ? o : { ...o, r: failure() }));
  return Promise.race([online, wait(ONE_FILE)]).catch(() => null).then((o) => (o && o.r && o.r.ok ? o : { r: copy, stored: "ok" }));
}

// Puts one file in the caches, for the same answers.
async function store(path, id) {
  try {
    const man = await manifest(id);
    if (man.files[path]) return (await heavyFile(path, id)).stored;
    if (await (await caches.open(SNAP + id)).match(abs(path))) return "ok";
    return (await lazyFile(path, id)).stored;
  } catch {
    return "reseau";
  }
}

// ---- Requests
async function openPage(e) {
  const s = await getState(), before = s.current;
  let heard;
  const alive = new Promise((ok) => (heard = ok));
  const fresh = build(heard).then((id) => ({ id }), (err) => ({ id: null, online: err.online }));
  e.waitUntil(fresh.then(async ({ id }) => {
    if (id && before && id !== before) await announce();
    if (id) await tidy();
  }));
  const late = before && Promise.race([alive.then(() => 1), fresh, wait(FIRST_ANSWER)]).then((x) => (x ? wait(WHOLE_CORE) : null)).then(() => ({ id: before }));
  let { id, online } = await (late ? Promise.race([fresh, late]) : fresh);
  if (!id && (online || !before)) {
    // The page goes on without the worker's help.
    await pin(e.resultingClientId, "reseau");
    return fetch(e.request);
  }
  id ||= before;
  await pin(e.resultingClientId, id);
  return (await (await caches.open(SNAP + id)).match(abs("./"))) || fetch(e.request);
}

async function answer(e, path) {
  const s = await getState();
  // "" : a browser that does not tell which page a navigation creates.
  const [id] = s.pins[e.clientId] || s.pins[""] || [];
  if (id === "reseau") return fetch(e.request);
  // A page opened without the worker (first visit, forced reload) has the online version: the network (horsligne.js asks to
  // keep what it uses).
  if ((await manifest(id || s.current)).files[path]) return (await heavyFile(path, id || s.current)).r;
  if (!id) return fetch(e.request);
  const hit = (CORE.includes(path) || path.endsWith(".js")) && (await (await caches.open(SNAP + id)).match(abs(path)));
  return hit || (await lazyFile(path, id)).r;
}

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const path = relative(e.request.url);
  if (path === null) return;
  if (e.request.mode === "navigate") return path === "./" ? e.respondWith(openPage(e)) : undefined;
  // The tools and the documentation are not part of the atlas.
  if (/^(sw\.js|outils\/|.*\.(md|pdf)$)/.test(path)) return;
  e.respondWith(answer(e, path));
});

self.addEventListener("install", (e) => e.waitUntil(build().then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

// ---- Messages from horsligne.js. Those with a port get an answer.
async function announce() {
  const s = await getState();
  for (const c of await clients.matchAll({ includeUncontrolled: true })) {
    const p = s.pins[c.id];
    if (p && p[0] !== s.current && p[0] !== "reseau") c.postMessage("nouvelle version");
  }
}
const ACTIONS = {
  // A page tells the date of its index.html: opened without the worker but in the current version, it can be served from the snapshot.
  async page({ stamp }, client) {
    const s = await getState(), online = s.stamps[s.current];
    if (!s.pins[client.id] && online) {
      if (near(stamp, online)) await pin(client.id, s.current);
      else client.postMessage("nouvelle version");
    }
    await announce();
  },
  // The user comes back to a page left open: one request without content tells whether the site was published again since the current
  // snapshot. The old copies stay for that page: tidy() waits for its reload.
  async look() {
    const before = (await getState()).current;
    if (!before || near(stampOf(await fetch(abs("./"), { method: "HEAD", cache: "no-cache" })), (await getState()).stamps[before])) return;
    if ((await build()) !== before) await announce();
  },
  async store({ path }) {
    const s = await getState(), man = await manifest(s.current);
    return man.files[path] || path.startsWith("data/") ? store(path, s.current) : "ok";
  },
  async status({ quality }) {
    const s = await getState(), man = await manifest(s.current), cache = await caches.open(SNAP + s.current), heavy = await caches.open(HEAVY);
    const files = wanted(man, quality), missing = [];
    const have = new Set([...(await cache.keys()), ...(await heavy.keys())].map((q) => q.url));
    for (const f of files) if (!have.has(man.files[f[0]] ? heavyKey(f[0], man.files[f[0]]) : abs(f[0]))) missing.push(f);
    return { total: files.reduce((n, f) => n + f[1], 0), missing, kept: s.keep.includes(quality) };
  },
  async keep({ quality }) {
    const s = await getState();
    s.keep.includes(quality) || s.keep.push(quality);
    await saveState();
  },
  async forget() {
    const s = await getState(), cache = await caches.open(SNAP + s.current);
    s.keep = [];
    await saveState();
    await caches.delete(HEAVY);
    for (const q of await cache.keys()) if (!CORE.includes(relative(q.url)) && !q.url.endsWith(".js")) await cache.delete(q);
  },
};
self.addEventListener("message", (e) => {
  const action = ACTIONS[e.data && e.data.do];
  if (!action || !e.source) return;
  e.waitUntil(action(e.data, e.source).catch(() => null).then((r) => e.ports[0] && e.ports[0].postMessage(r)));
});
