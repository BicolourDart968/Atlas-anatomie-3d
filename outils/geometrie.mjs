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
  await page.goto(`http://127.0.0.1:${srv.address().port}/${"?" + [process.env.FILS && "fils=" + process.env.FILS, process.env.CALCUL && "calcul", process.env.DRACO && "draco"].filter(Boolean).join("&")}#${args.includes("--detaille") ? "detaille" : "fluide"}`);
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
      const a = s.chunk.geo.attributes, parts = [];
      for (const k of Object.keys(a)) parts.push([k, a[k].array.slice(s.v0 * a[k].itemSize, s.v1 * a[k].itemSize)]);
      parts.push(["index", s.chunk.all.slice(s.i0, s.i1).map((v) => v - s.v0)]);
      list.push([s.id, parts]);
    }
    const heads = [], blobs = [];
    for (const [id, parts] of list) heads.push([id, parts.map(([k, x]) => (blobs.push(new Uint8Array(x.buffer)), [k, x.constructor.name, x.byteLength]))]);
    await fetch("/dump", { method: "POST", body: new Blob(blobs) });
    return heads;
  });
  fs.writeFileSync(file(name, "json"), JSON.stringify(heads));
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
