// Contrôle des repères et des reliefs montrés par un point, dans les deux qualités (environ 1 minute, carte graphique) :
//   node outils/reperes.mjs            échoue si un point est à plus de 5 mm de sa structure ; captures dans outils/captures/reperes
//   node outils/reperes.mjs --liste    liste aussi les repères sans point
// data/reperes.json est écrit à la main. « relief » : nom anglais du repère → nom du relief de data/reliefs-geo qui est la même chose, sur
// le même os. « point » : repères dont la position de data/index.json est juste, à moins de 5 mm de leur structure et de 15 % de sa taille.
// Tout autre repère montre sa structure sans point : un point faux est pire que pas de point.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, ".."), OUT = path.join(HERE, "captures", "reperes");
const errors = [], check = (ok, what) => ok || errors.push(what);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".wasm": "application/wasm" };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(ROOT, p), (e, b) => (e ? r.writeHead(404).end() : r.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" }).end(b)));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
fs.mkdirSync(OUT, { recursive: true });
const data = JSON.parse(fs.readFileSync(path.join(ROOT, "data/reperes.json"))), index = JSON.parse(fs.readFileSync(path.join(ROOT, "data/index.json")));
const known = new Set(index.landmarks.map(([n]) => index.names[n][0]));
for (const en of [...Object.keys(data.relief), ...data.point]) check(known.has(en), `${en} : aucun repère de ce nom`);
for (const en of data.point) check(!data.relief[en], `${en} : relief et point à la fois`);

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"] });
for (const quality of ["fluide", "detaille"]) {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block", hasTouch: true })).newPage();
  page.setDefaultTimeout(90000);
  page.on("pageerror", (e) => errors.push(`${quality} : ${e.message}`));
  page.on("console", (m) => m.type() === "error" && errors.push(`${quality} : ${m.text()}`));
  await page.goto(`http://127.0.0.1:${server.address().port}/#${quality}`);
  await page.waitForFunction(() => window.atlas && atlas.SYS && atlas.SYS[0]?.state === "on");
  // Every layer with landmarks, then each point against every triangle of its structure.
  const all = await page.evaluate(async () => {
    const out = [], L = atlas.landmarks.all;
    for (const k of new Set(L.map((l) => atlas.S[l.t].sys))) await atlas.setSystem(atlas.SYS[k], true);
    while (atlas.p1Busy || atlas.SYS.some((l) => l.on && l.state !== "on")) await new Promise((r) => setTimeout(r, 100));
    const far = (st, p) => {
      const g = st.meshes[0].geometry, P = g.attributes.position.array, I = g.index.array;
      const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], at = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]];
      const seg = (a, b) => { const u = sub(b, a), t = Math.max(0, Math.min(1, dot(sub(p, a), u) / (dot(u, u) || 1))); return Math.hypot(...sub(p, a.map((v, k) => v + u[k] * t))); };
      let best = Infinity;
      for (let i = 0; i < I.length; i += 3) {
        const a = at(I[i]), b = at(I[i + 1]), c = at(I[i + 2]), u = sub(b, a), v = sub(c, a), w = sub(p, a);
        const uu = dot(u, u), vv = dot(v, v), uv = dot(u, v), wu = dot(w, u), wv = dot(w, v), d = uu * vv - uv * uv, s = (vv * wu - uv * wv) / d, t = (uu * wv - uv * wu) / d;
        best = Math.min(best, d > 0 && s >= 0 && t >= 0 && s + t <= 1 ? Math.hypot(...w.map((x, k) => x - s * u[k] - t * v[k])) : Math.min(seg(a, b), seg(b, c), seg(c, a)));
      }
      return best * 1000;
    };
    for (const l of L) {
      const st = atlas.S[l.t], own = l.n === st.n, f = own ? null : await atlas.landmarks.place(l);
      out.push({ en: atlas.names[l.n][0], fr: atlas.names[l.n][1], st: st.id, sys: atlas.SYS[st.sys].key, own, d: f && far(st, f.p), was: far(st, l.p) });
    }
    return out;
  });
  const shown = all.filter((l) => l.d != null), bones = all.filter((l) => l.sys === "skeletal"), over = (list, k, mm) => list.filter((l) => l[k] > mm).length;
  for (const l of shown) check(l.d <= 5, `${quality} : ${l.fr || l.en} (${l.st}) à ${l.d.toFixed(1)} mm`);
  for (const l of all) check(!data.relief[l.en] || l.own || l.d != null, `${quality} : ${l.en} (${l.st}), relief « ${data.relief[l.en]} » introuvable`);
  console.log(`${quality} : ${all.length} repères (${bones.length} du squelette), ${shown.length} avec un point (${shown.filter((l) => l.sys === "skeletal").length} du squelette), ${all.filter((l) => l.own).length} qui sont la structure entière, ${all.filter((l) => !l.own && l.d == null).length} sans point`);
  console.log(`  point à plus de 5 mm de sa structure : ${over(all, "was", 5)} positions d'étiquette, ${over(shown, "d", 5)} points montrés (le plus loin : ${Math.max(...shown.map((l) => l.d)).toFixed(1)} mm)`);
  if (process.argv.includes("--liste") && quality === "fluide") console.log([...new Set(all.filter((l) => !l.own && l.d == null).map((l) => `  ${l.st.replace(/\.[lr]$/, "")} : ${l.fr || l.en}`))].join("\n"));
  if (quality === "fluide") {
    // As a student does: type, touch the result.
    await page.goto("about:blank");
    await page.goto(`http://127.0.0.1:${server.address().port}/#fluide`);
    await page.waitForFunction(() => window.atlas && atlas.SYS && atlas.SYS[0]?.state === "on");
    for (const [k, [text, point]] of [["petit trochanter", true], ["processus coracoïde", true], ["foramen rond", true], ["canal du nerf hypoglosse", true], ["canal optique", true], ["fosse subscapulaire", true], ["olécrane", true], ["surface poplitée", true], ["corps du fémur", false]].entries()) {
      await page.click("#q");
      await page.fill("#q", text);
      await page.locator("#results .res", { hasText: "repère" }).first().click();
      await page.waitForTimeout(2500);
      check((await page.locator("#mark").isVisible()) === point, `« ${text} » : ${point ? "pas de point" : "un point"}`);
      check(await page.evaluate(() => document.querySelectorAll(".lmcard .fiche p").length > 1), `« ${text} » : pas de fiche`);
      await page.screenshot({ path: path.join(OUT, `${k + 1}-${text.normalize("NFD").replace(/[^a-z ]/g, "").replace(/ /g, "-")}.png`) });
      if (k === 0 || k === 8) {
        await page.click("#sToggle");
        await page.waitForTimeout(600);
        await page.screenshot({ path: path.join(OUT, `${k + 1}-fiche.png`) });
        await page.click("#sToggle");
      }
    }
  }
  await page.close();
}
await browser.close();
server.close();
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log("Repères : tout est juste.");
