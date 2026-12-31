// Géométrie finale de l'atlas, une fois toutes les couches chargées et corrigées : à comparer avant et après un changement de code qui
// ne doit rien déplacer (corrections anatomiques, assemblage des couches).
//   node outils/geometrie.mjs <nom> [--detaille]     écrit outils/captures/geo-<nom>.bin et .json, affiche la durée de chaque couche
//   FILS=N node outils/geometrie.mjs …               N workers (0 : tout dans la page) ; ORDRE=arteries,muscular… change l'ordre des couches
//   CALCUL=1 node outils/geometrie.mjs …             corrections calculées dans le navigateur, sans lire data/calculs
//   node outils/geometrie.mjs --compare A B          plus grand écart par attribut (positions en micromètres), structures touchées
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = path.join(ROOT, "outils", "captures");
const args = process.argv.slice(2), file = (n, x) => path.join(OUT, `geo-${n}.${x}`);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json" };
const ARRAYS = { Float32Array, Int16Array, Int8Array, Uint8Array, Uint32Array };

if (args[0] === "--compare") compare(args[1], args[2]);
else await dump(args.find((a) => !a.startsWith("--")) || "reference");

async function dump(name) {
  const { chromium } = await import("playwright");
  fs.mkdirSync(OUT, { recursive: true });
  const srv = http.createServer((req, res) => {
    if (req.method === "POST") return void req.pipe(fs.createWriteStream(file(name, "bin"), { flags: "a" })).on("finish", () => res.end());
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT)) return res.writeHead(403).end();
    fs.readFile(f, (e, b) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }).end(b)));
  });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
  fs.rmSync(file(name, "bin"), { force: true });
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"] });
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  page.setDefaultTimeout(120000);
  page.on("pageerror", (e) => { console.log("ERREUR", e.message); process.exitCode = 1; });
  page.on("console", (m) => { if (m.type() === "error") { console.log("ERREUR", m.text()); process.exitCode = 1; } });
  await page.goto(`http://127.0.0.1:${srv.address().port}/${"?" + ["tableaux", process.env.FILS && "fils=" + process.env.FILS, process.env.CALCUL && "calcul", process.env.DRACO && "draco"].filter(Boolean).join("&")}#${args.includes("--detaille") ? "detaille" : "fluide"}`);
  await page.waitForFunction(() => window.atlas && atlas.SYS[0].state === "on");
  const keys = await page.evaluate(() => atlas.SYS.map((s) => s.key));
  // Un ordre fixe, une couche à la fois : l'ordre des corrections dépend de celui des chargements.
  const order = (process.env.ORDRE || "muscular,arteries,veins,nervous,fascia,joints").split(",");
  for (const k of [...order, ...keys.filter((k) => k !== "skeletal" && !order.includes(k))]) {
    const t = performance.now();
    await page.evaluate((k) => atlas.setSystem(atlas.SYS.find((s) => s.key === k), true), k);
    await page.waitForFunction(() => !atlas.p1Busy && atlas.SYS.every((s) => s.state !== "loading"));
    console.log(k.padEnd(12), Math.round(performance.now() - t), "ms");
  }
  await page.waitForTimeout(1500); // fibres et tendons, calculés à temps perdu
  const heads = await page.evaluate(async () => {
    const list = [];
    for (const s of atlas.S) {
      if (!s.chunk) continue;
      const c = s.chunk, n = c.pos.length / 3, parts = [];
      for (const [k, a] of Object.entries({ position: c.pos, ...c.full })) parts.push([k, a.slice((s.v0 * a.length) / n, (s.v1 * a.length) / n)]);
      parts.push(["index", s.chunk.all.slice(s.i0, s.i1).map((v) => v - s.v0)]);
      list.push([s.id, parts]);
    }
    const heads = [], blobs = [];
    for (const [id, parts] of list) heads.push([id, parts.map(([k, x]) => (blobs.push(new Uint8Array(x.buffer)), [k, x.constructor.name, x.byteLength]))]);
    await fetch("/dump", { method: "POST", body: new Blob(blobs) });
    return heads;
  });
  fs.writeFileSync(file(name, "json"), JSON.stringify(heads));
  // Les sommets de la carte graphique (place, vx) : à jour après toutes les corrections, et leur écart avec les positions en mètres.
  const carte = await page.evaluate(async () => {
    const { PLACE, packVertices } = await import("./calculs.js"), r = { faux: new Set(), ecart: 0, octets: 0, sommets: 0 };
    for (const c of atlas.CHUNKS) {
      const n = c.pos.length / 3, neuf = { place: new Uint16Array(c.place.length), vx: new Uint32Array(c.vx.length) };
      packVertices(neuf, 0, n, { pos: c.pos, ...c.full });
      // L'octet de brillance (chunkFinish) : glossOf d'app.js (254 pour un nerf, 127 pour un vaisseau, 0 pour les autres). Il n'est pas dans packVertices.
      if (!c.full.apw && !c.full.bo)
        for (const s of c.structs) {
          const eclat = atlas.gloss(s) << 24;
          for (let v = s.v0; v < s.v1; v++) neuf.vx[v * 2 + 1] |= eclat;
        }
      for (const s of c.structs)
        for (const k of ["place", "vx"]) for (let v = (s.v0 * c[k].length) / n; v < (s.v1 * c[k].length) / n; v++) if (neuf[k][v] !== c[k][v]) r.faux.add(s.id);
      for (let v = 0; v < n; v++) r.ecart = Math.max(r.ecart, Math.hypot(...[0, 1, 2].map((j) => (c.place[v * 4 + j] * PLACE.size[j]) / 65535 + PLACE.min[j] - c.pos[v * 3 + j])));
      r.octets += c.place.byteLength + c.vx.byteLength;
      r.sommets += n;
    }
    return { ...r, faux: [...r.faux] };
  });
  console.log(`sommets de la carte : ${(carte.octets / carte.sommets).toFixed(1)} octets, ${(carte.octets / 1e6).toFixed(1)} Mo, à ${(carte.ecart * 1e6).toFixed(1)} µm au plus de leur place`);
  if (carte.faux.length || carte.ecart > 2e-5) {
    console.log(`ERREUR ${carte.faux.length} structures dont les sommets compacts ne sont pas à jour : ${carte.faux.slice(0, 10).join(", ")}`);
    process.exitCode = 1;
  }
  const ms = await page.evaluate(() => atlas.p1.reduce((a, x) => a + (x.ms || 0), 0));
  console.log(`${heads.length} structures, corrections ${ms} ms`);
  await browser.close();
  srv.close();
}

function compare(a, b) {
  const read = (n) => {
    const buf = fs.readFileSync(file(n, "bin")), m = new Map();
    let o = 0;
    for (const [id, parts] of JSON.parse(fs.readFileSync(file(n, "json"))))
      m.set(id, Object.fromEntries(parts.map(([k, T, n]) => { const x = new ARRAYS[T](Uint8Array.from(buf.subarray(o, o + n)).buffer); o += n; return [k, x]; })));
    return m;
  };
  const A = read(a), B = read(b), worst = {};
  // Les arbres de toucher permutent les triangles : l'index se compare sans tenir compte de leur ordre.
  const tris = (x) => { const t = []; for (let i = 0; i < x.length; i += 3) t.push(x[i] * 4294967296 + x[i + 1] * 65536 + x[i + 2]); return Float64Array.from(t).sort(); };
  for (const id of new Set([...A.keys(), ...B.keys()])) {
    const p = A.get(id), q = B.get(id);
    if (!p || !q) { console.log(`${id} : absente de ${p ? b : a}`); process.exitCode = 1; continue; }
    for (const k of new Set([...Object.keys(p), ...Object.keys(q)])) {
      const w = (worst[k] ||= { max: 0, n: 0, id: "" });
      let x = p[k], y = q[k], d = 0;
      if (!x || !y || x.length !== y.length) d = Infinity;
      else {
        if (k === "index") { x = tris(x); y = tris(y); }
        for (let i = 0; i < x.length; i++) { const e = Math.abs(x[i] - y[i]); if (e > d || e !== e) d = e; }
      }
      if (d) w.n++;
      if (d > w.max) { w.max = d; w.id = id; }
    }
  }
  for (const [k, w] of Object.entries(worst)) console.log(k.padEnd(10), w.n ? `${w.n} structures diffèrent, pire ${k === "position" ? (w.max * 1e6).toFixed(3) + " µm" : +w.max.toPrecision(3)} (${w.id})` : "identique");
}
