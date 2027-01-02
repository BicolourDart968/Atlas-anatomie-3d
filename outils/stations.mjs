// Écrit data/stations.json, les stations de l'examen chronométré, depuis outils/stations/source.mjs (environ 1 minute, carte graphique) :
//   node outils/stations.mjs            écrit le fichier, puis relancer node outils/versions.mjs
//   node outils/stations.mjs --voir     en plus, une image par station dans outils/captures/stations
// Pour chaque épingle : le point p sur la structure (côté gauche), la direction de vue d, et les structures à écarter (ote) pour la
// voir, comme à la dissection. Calculé une fois ici, le téléphone n'a rien à chercher.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { AVEC, Q, SANS, VUES } from "./stations/source.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = path.join(ROOT, "outils", "captures", "stations");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".wasm": "application/wasm" };
const server = http.createServer((q, r) => {
  let p = decodeURIComponent(new URL(q.url, "http://x").pathname);
  if (p.endsWith("/")) p += "index.html";
  fs.readFile(path.join(ROOT, p), (e, b) => (e ? r.writeHead(404).end() : r.writeHead(200, { "Content-Type": TYPES[path.extname(p)] || "application/octet-stream" }).end(b)));
});
await new Promise((ok) => server.listen(0, "127.0.0.1", ok));

const wanted = [...new Set(AVEC.map((x) => x[1]))].map((key) => {
  const [os, relief] = key.split("/");
  if (!relief) return { key, id: `${key}.l`, alt: key, ...VUES[key] };
  const file = JSON.parse(fs.readFileSync(path.join(ROOT, "data/reliefs-geo", `${os}.json`), "utf8")), r = file.reliefs[relief];
  if (!r) throw new Error(`relief inconnu : ${key}`);
  const pts = r.points || r.spheres, n = pts.length >> 1;
  return { key, id: (r.maillages || [file.noeud]).find((m) => m.endsWith(".l")), at: pts[n].slice(0, 3), normal: r.normales?.[Math.min(n, r.normales.length - 1)], ...VUES[key] };
});

const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=d3d11", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 700, height: 700 } });
page.setDefaultTimeout(90000);
page.on("pageerror", (e) => console.error(e.message));
await page.goto(`http://127.0.0.1:${server.address().port}/#fluide`);
await page.waitForFunction(() => window.atlas?.SYS?.some((l) => l.key === "skeletal" && l.state === "on"));
await page.evaluate(async () => {
  for (const k of ["joints", "muscular", "arteries", "veins", "nervous"]) await atlas.setSystem(atlas.SYS.find((l) => l.key === k), true);
});
await page.waitForFunction(() => ["joints", "muscular", "arteries", "veins", "nervous"].every((k) => atlas.SYS.find((l) => l.key === k).state === "on") && !atlas.p1Busy);

const found = await page.evaluate((wanted) => {
  const V = atlas.camera.position.constructor, R = new atlas.Raycaster(), used = ["skeletal", "joints", "muscular", "arteries", "veins", "nervous"];
  const all = atlas.S.filter((s) => s.meshes.length && !s.veil && used.includes(atlas.SYS[s.sys].key) && !/bursa|sheath/i.test(s.id));
  const cost = (s) => ({ skeletal: 6, joints: 0.5, muscular: 1, arteries: 0.4, veins: 0.2, nervous: 0.4 })[atlas.SYS[s.sys].key];
  const at = (s, v) => new V(s.chunk.pos[v * 3], s.chunk.pos[v * 3 + 1], s.chunk.pos[v * 3 + 2]);
  const DIRS = [[0, 0, 1], [0, 0, -1], [1, 0, 0], [-1, 0, 0], [1, 0, 1], [1, 0, -1], [-1, 0, 1], [-1, 0, -1], [0, 1, 0.6], [0, -1, 0.35]].map((d) => new V(...d).normalize());
  for (const s of all) if (!s.box) s.meshes[0].geometry.computeBoundingBox(), (s.box = s.meshes[0].geometry.boundingBox.clone());
  for (const s of all) for (const m of s.meshes) m.userData.owner = s;
  const out = {};
  for (const w of wanted) {
    const st = all.find((s) => s.id === w.id) || all.find((s) => s.id === w.alt);
    if (!st) { out[w.key] = null; continue; }
    let pts;
    if (w.at) {
      const c = new V(...w.at);
      let best = 1, b = null;
      for (let v = st.v0; v < st.v1; v++) { const p = at(st, v), d = p.distanceTo(c); if (d < best) (best = d), (b = p); }
      pts = [b];
    } else {
      // Loin des bouts : une épingle à la naissance d'un nerf ou à l'attache d'un muscle désignerait aussi le voisin.
      const vs = [];
      for (let k = 0; k < 400; k++) vs.push(at(st, st.v0 + Math.floor(((k + 0.5) / 400) * (st.v1 - st.v0))));
      const span = ["x", "y", "z"].map((a) => [a, Math.min(...vs.map((p) => p[a])), Math.max(...vs.map((p) => p[a]))]).sort((a, b) => b[2] - b[1] - (a[2] - a[1]))[0];
      const mid = vs.filter((p) => { const t = (p[span[0]] - span[1]) / (span[2] - span[1]); return t > (w.de ?? 0.2) && t < (w.a ?? 0.8); });
      pts = mid.filter((_, k) => k % Math.max(1, Math.floor(mid.length / 24)) === 0);
    }
    const thin = !w.at && !["muscular", "joints"].includes(atlas.SYS[st.sys].key);
    // Ce que rencontre un rayon venu de la vue d jusqu'à la structure ; own : le point touché sur elle.
    const cast = (p, d) => {
      R.set(p.clone().addScaledVector(d, 0.6), d.clone().negate());
      const block = [];
      for (const h of R.intersectObjects(all.filter((s) => R.ray.intersectsBox(s.box)).flatMap((s) => s.meshes), false)) {
        if (h.object.userData.owner === st) return { own: h.point, block };
        if (h.distance > 0.6 - 0.001) break;
        block.push(h.object.userData.owner);
      }
      return { own: null, block };
    };
    let first = [];
    for (const d of w.d ? [new V(...w.d).normalize()] : DIRS) {
      const turn = w.normal && !w.d ? d.dot(new V(...w.normal)) : 1;
      if (turn < 0) continue;
      const here = pts.map((p) => {
        const { own, block } = cast(p, d);
        // Un relief : le rayon doit arriver sur lui, pas sur l'autre face du même os.
        const off = w.at && (!own || own.distanceTo(p) > 0.005) ? 50 : 0;
        return { d, q: off ? p : own || p, block, base: off + Math.abs(d.y) * 0.8 + (d.x && d.z ? 0.1 : 0) + (1 - turn) * 4 };
      });
      for (const c of here) c.sum = c.base + [...new Set(c.block)].reduce((a, s) => a + cost(s), 0);
      first.push(...here.sort((a, b) => a.sum - b.sum).slice(0, 4));
    }
    // Les meilleurs départagés sur l'entourage du point : une surface dégagée, loin du bord, sans os devant.
    let best = null;
    const verts = Array.from({ length: 1500 }, (_, k) => at(st, st.v0 + Math.floor(((k + 0.5) / 1500) * (st.v1 - st.v0))));
    for (const c of first.sort((a, b) => a.sum - b.sum).slice(0, 16)) {
      const block = new Set(c.block);
      let miss = 0;
      if (thin || w.at) {
        const near = verts.filter((p) => p.distanceTo(c.q) < (w.at ? 0.007 : 0.022));
        for (let k = 0; k < 14 && near.length; k++) for (const s of cast(near[Math.floor((k / 14) * near.length)], c.d).block) block.add(s);
      } else {
        const u = new V(0, 1, 0).cross(c.d).normalize(), v = c.d.clone().cross(u);
        for (let k = 0; k < 16; k++) {
          const r = k % 2 ? 0.012 : 0.005, a = (k / 16) * 2 * Math.PI;
          const { own, block: b } = cast(c.q.clone().addScaledVector(u, r * Math.cos(a)).addScaledVector(v, r * Math.sin(a)).addScaledVector(c.d, -0.02), c.d);
          if (own) b.forEach((s) => block.add(s));
          else miss++;
        }
      }
      const sum = c.base + [...block].reduce((a, s) => a + cost(s), 0) + miss * 0.35;
      if (!best || sum < best.sum) best = { ...c, block, sum };
    }
    best.block = [...best.block].filter((s) => atlas.SYS[s.sys].key !== "skeletal");
    const r4 = (v) => [v.x, v.y, v.z].map((x) => +x.toFixed(4));
    out[w.key] = { id: st.id, sys: atlas.SYS[st.sys].key, p: r4(best.q), d: r4(best.d), ote: [...best.block].map((s) => s.id).sort(), sum: +best.sum.toFixed(1) };
  }
  return out;
}, wanted);

const bad = Object.entries(found).filter(([, v]) => !v).map(([k]) => k);
if (bad.length) console.error(`Sans maillage dans l'atlas : ${bad.join(", ")}`);
const stations = AVEC.filter((x) => found[x[1]]).map(([z, key, q, a, g, noms]) => {
  const { id, p, d, ote } = found[key];
  return { z, s: id, ...(noms && { noms }), ...(key.includes("/") && { repere: true }), q: Q[q] || q, a, g, p, d, ...(ote.length && { ote }) };
});
stations.push(...SANS.map(([z, q, a, g]) => ({ z, q, a, g })));
fs.writeFileSync(path.join(ROOT, "data", "stations.json"), `[\n${stations.map((s) => JSON.stringify(s)).join(",\n")}\n]\n`);
console.log(`${stations.length} stations, dont ${SANS.length} sans épingle.`);
for (const [k, v] of Object.entries(found)) if (v && v.sum > 9) console.log(`à regarder : ${k}, écartés : ${v.ote.join(", ")}`);
if (process.argv.some((a) => a.startsWith("--voir"))) {
  fs.mkdirSync(OUT, { recursive: true });
  // Un examen dont la liste est remplacée par une station par structure, montrée comme à la correction (structure en évidence).
  await page.close();
  // --voir=psoas : seulement les structures dont le nom contient ce mot.
  const only = (process.argv.find((a) => a.startsWith("--voir=")) || "").slice(7).toLowerCase();
  const view = await browser.newPage({ viewport: { width: 1000, height: 640 }, reducedMotion: "reduce" });
  view.setDefaultTimeout(90000);
  await view.goto(`http://127.0.0.1:${server.address().port}/#fluide`);
  await view.waitForFunction(() => window.atlas?.SYS?.some((l) => l.key === "skeletal" && l.state === "on"));
  await view.click("#btnQuiz");
  await view.click('#ueTabs [data-ue="1"]'), await view.click('[data-cours="tp"]'); await view.click("#btnExam");
  await view.click('#exMode [data-m="1"]');
  await view.click("#exStart");
  await view.waitForFunction(() => atlas.exam.timed && atlas.exam.list);
  const shown = await view.evaluate((all) => {
    const used = new Set(), E = atlas.exam;
    E.done = true;
    E.list = all.filter((s) => s.s && !used.has(s.s + s.p) && used.add(s.s + s.p)).map((s) => ({ ...s, st: E.byId.get(s.s) }));
    document.querySelector("#exam").hidden = true;
    return E.list.map((s) => (s.repere ? s.noms[0] : s.s));
  }, stations);
  for (let i = 0; i < shown.length; i++) {
    if (!only.split(",").some((w) => shown[i].toLowerCase().includes(w))) continue;
    await view.evaluate((i) => atlas.stationSee(i), i);
    await view.waitForTimeout(420);
    await view.screenshot({ path: path.join(OUT, `${String(i).padStart(3, "0")} ${shown[i].replace(/[^\p{L}\d. -]/gu, "")}.jpg`), type: "jpeg", quality: 70, clip: { x: 250, y: 90, width: 500, height: 460 } });
  }
}
await browser.close();
server.close();
if (bad.length) process.exit(1);
