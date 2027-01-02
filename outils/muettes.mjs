// ---- « Coupes muettes »: writes data/muettes/<id>.png and data/muettes.json from the sections of the atlas itself (cutDraw of app.js, quality
// Détaillée) at the planes of outils/muettes/source.mjs.
//   node outils/muettes.mjs            all of them, 1 min ; to run again after a change of the brain, of cutDraw or of source.mjs
//   node outils/muettes.mjs --check    says whether they still come from these files (no browser)
// A PNG holds in each pixel (8-bit grey) the number of its label, 0 outside. data/muettes.json: {empreinte, cibles: {key: [French name, English name or ""]}, faits,
// coupes: [{id, fr, court, axe, an, sans, mm: pixels per mm, labels: [[name, tone, key]…], epingles: [[key, x, y, radius in px]…]}]}. x goes to the left of the
// subject on frontal and horizontal sections (seen from the front, from above), to the front on the sagittal one; y down.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";
import { CIBLES, COUPES, FAITS, PARTIES, TONS } from "./muettes/source.mjs";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), ".."), OUT = path.join(ROOT, "data/muettes.json"), DIR = path.join(ROOT, "data/muettes");
const read = (f) => fs.readFileSync(path.join(ROOT, f));
const app = read("app.js").toString(), empreinte = crypto.createHash("md5").update(read("data/snc.json")).update(read("outils/muettes/source.mjs")).update(read("outils/muettes.mjs"))
  .update(app.slice(app.indexOf("function cutDraw()"), app.indexOf("function cutPick("))).digest("hex").slice(0, 12);
if (process.argv.includes("--check")) {
  const ok = fs.existsSync(OUT) && JSON.parse(fs.readFileSync(OUT)).empreinte === empreinte;
  if (!ok) console.log("data/muettes.json n'est pas à jour : lancez node outils/muettes.mjs");
  process.exit(ok ? 0 : 1);
}

// ---- Label of each structure: [name, tone, target], [null] when it is not drawn
const X = JSON.parse(read("data/index.json")), nom = (i) => X.names[i][0];
const groupes = (g) => (g < 0 ? [] : [nom(X.groups[g][0]), ...groupes(X.groups[g][1])]);
const label = new Map();
for (const [, n, , , g] of X.structs) {
  const en = nom(n), G = groupes(g), est = (q) => (q[0] === "@" ? G.includes(q.slice(1)) : q === en);
  const c = Object.entries(CIBLES).find(([, [, noms]]) => noms.includes(en)) || Object.entries(CIBLES).find(([, [, noms]]) => noms.some(est));
  const ton = TONS.find(([, noms]) => noms.some(est));
  label.set(en, c ? [c[1][0], c[1][2], c[0]] : ton ? [/matter|@/.test(en) || G.includes("Cerebral tracts") ? "Substance blanche" : X.names[n][1], ton[0], ""] : [X.names[n][1] || en, "gris", ""]);
}
for (const [, [fr, noms]] of Object.entries(CIBLES)) for (const q of noms) if (q[0] !== "@" && !label.has(q)) throw Error(`${fr} : ${q} n'est pas un nom de l'atlas`);

// ---- 8-bit grey PNG, each row filtered by the one above
const CRC = Array.from({ length: 256 }, (_, n) => { for (let k = 0; k < 8; k++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1; return n >>> 0; });
const chunk = (type, d) => { const b = Buffer.concat([Buffer.from(type), d]), o = Buffer.alloc(b.length + 8); let c = ~0; for (const v of b) c = CRC[(c ^ v) & 255] ^ (c >>> 8); o.writeUInt32BE(d.length, 0); b.copy(o, 4); o.writeUInt32BE(~c >>> 0, b.length + 4); return o; };
function png(w, h, px) {
  const r = Buffer.alloc((w + 1) * h), I = Buffer.alloc(13);
  for (let y = 0; y < h; y++) { r[y * (w + 1)] = y ? 2 : 0; for (let x = 0; x < w; x++) r[y * (w + 1) + 1 + x] = px[y * w + x] - (y ? px[(y - 1) * w + x] : 0); }
  I.writeUInt32BE(w, 0); I.writeUInt32BE(h, 4); I[8] = 8;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk("IHDR", I), chunk("IDAT", zlib.deflateSync(r, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}
// Centre and radius (px) of the largest disc inside the pixels where f(pixel) holds, on a chamfer distance.
function disque(w, h, f) {
  const d = new Float32Array(w * h);
  for (const s of [1, -1])
    for (let j = s > 0 ? 0 : h - 1; j >= 0 && j < h; j += s)
      for (let i = s > 0 ? 0 : w - 1; i >= 0 && i < w; i += s) {
        const k = j * w + i, at = (a, b) => (i + a < 0 || j + b < 0 || i + a >= w || j + b >= h ? 0 : d[k + b * w + a]);
        const m = f(k) ? Math.min(at(-s, 0) + 1, at(0, -s) + 1, at(-s, -s) + 1.41, at(s, -s) + 1.41) : 0;
        d[k] = s > 0 ? m : Math.min(d[k], m);
      }
  let b = 0;
  for (let k = 1; k < d.length; k++) if (d[k] > d[b]) b = k;
  return [b % w, (b / w) | 0, d[b]];
}

// ---- Sections, drawn by the page
const { launch, serve } = await import("./topo/serveur.mjs");
const s = await serve(), b = await launch(), page = await (await b.newContext({ viewport: { width: 500, height: 400 }, serviceWorkers: "block" })).newPage();
page.setDefaultTimeout(120000);
await page.route("**/app.js*", async (r) => { // a way in to functions that the site does not export
  const x = await r.fetch();
  r.fulfill({ response: x, body: (await x.text()) + `
;window.__coupe = (a, v, pente, sans) => {
  for (let s of brainKeep) s.hidden = sans.includes(names[s.n][0]);
  cutOpen(a, v, pente);
  updateChunks();
  let t = "";
  for (let k = 0; k < cut.id.length; k += 8192) t += String.fromCharCode(...cut.id.subarray(k, k + 8192));
  return { t, nu: cut.nu, nw: cut.nw, u0: cut.u0, w0: cut.w0, res: cut.res, list: cut.list.map((s) => names[s.n][0]) };
};` });
});
await page.goto(s.url + "#detaille");
await page.waitForFunction(() => window.atlas?.SYS[0]?.state === "on");
await page.click("#tBrain");
await page.waitForFunction(() => atlas.SYS.find((s) => s.key === "nervous").state === "on");
await page.waitForTimeout(2500);
const noms = [...label.keys()], sous = noms.filter((n) => label.get(n)[1] === null), faisceaux = noms.filter((n) => X.structs.some((q) => nom(q[1]) === n && groupes(q[4]).includes("Cerebral tracts")) && !label.get(n)[2]);
const coupes = [];
fs.mkdirSync(DIR, { recursive: true });
for (const c of COUPES) {
  const a = "xyz".indexOf(c.axe), y = (v) => (a === 1 ? 1.6 : 0) + v / 1e3, prend = (v, sans) => page.evaluate(([...q]) => __coupe(...q), [a, y(v), c.pente || 0, sans]);
  const P = await prend(c.v, [...sous, ...faisceaux]), Q = await prend(c.fond ?? c.v, sous), { nu: w, nw: h, res } = P, px = new Uint8Array(w * h), labels = [], num = new Map();
  const dx = Math.round((P.u0 - Q.u0) * res), dy = Math.round((P.w0 - Q.w0) * res);
  for (let r = 0; r < h; r++) for (let i = 0; i < w; i++) {
    let k = P.t.charCodeAt(r * w + i), en = k ? P.list[k - 1] : "";
    if (!en) { // what the hidden bundles covered is white matter; behind the median plane, the cortex of the medial face
      const u = i + dx, v = r + dy, q = u >= 0 && v >= 0 && u < Q.nu && v < Q.nw ? Q.t.charCodeAt(v * Q.nu + u) : 0;
      if (!q) continue;
      en = Q.list[q - 1];
      if (c.fond ? label.get(en)[1] !== "gris" : !faisceaux.includes(en)) continue;
    }
    let [fr, ton, cle] = label.get(en);
    const m = [0, 0, 0];
    m[a] = c.v; m[a === 0 ? 2 : 0] = (P.u0 + i / res) * 1e3; m[a === 1 ? 2 : 1] = (P.w0 + r / res) * 1e3 - (a === 1 ? 0 : 1600);
    if (a === 1) m[1] += (c.pente || 0) * m[2];
    const part = PARTIES.find(([, de, , ou]) => de === cle && ou(...m, c.axe));
    if (part) [cle, , fr] = [cle + "." + part[0], 0, part[2]];
    const id = [fr, ton, cle].join("|");
    if (!num.has(id)) num.set(id, labels.push([fr, ton, cle]));
    px[(h - 1 - r) * w + i] = num.get(id);
  }
  const epingles = [], mid = a ? Math.round(-P.u0 * res) : w;
  for (const cle of new Set(labels.map((l) => l[2]).filter(Boolean))) {
    const on = new Set(labels.flatMap((l, k) => (l[2] === cle ? [k + 1] : [])));
    if (c.sans?.includes(cle)) continue;
    // The internal capsule is asked where it is between the nuclei, not where it opens into the corona radiata.
    const entre = (k) => {
      const d = k % w < mid ? 1 : -1, r = (k / w) | 0, voit = (s, l) => { for (let x = (k % w) + s, n = 0; x >= 0 && x < w && n < 90; x += s, n++) { const q = px[r * w + x]; if (q && l.includes(labels[q - 1][2])) return true; } return false; };
      return voit(d, ["caude", "thalamus"]) && voit(-d, ["putamen", "pallidum"]);
    };
    for (const cote of a ? [0, 1] : [0]) { const [x, yy, r] = disque(w, h, (k) => on.has(px[k]) && (k % w < mid ? 0 : 1) === cote && (cle !== "capsule" || entre(k))); if (r >= 0.8 * res / 1e3) epingles.push([cle, x, yy, +r.toFixed(1)]); }
  }
  fs.writeFileSync(path.join(DIR, c.id + ".png"), png(w, h, px));
  const { id, fr, court, axe, an, sans } = c;
  coupes.push({ id, fr, court, axe, v: c.v, ...(c.pente && { pente: c.pente }), ...(an && { an }), ...(sans && { sans }), mm: res / 1e3, labels, epingles });
  console.log(`${id.padEnd(14)} ${w} × ${h}, ${labels.length} noms, ${(fs.statSync(path.join(DIR, c.id + ".png")).size / 1e3).toFixed(0)} ko ; ${[...new Set(epingles.map((e) => e[0]))].join(" ")}`);
}
await b.close(); s.close();
const cibles = Object.fromEntries([...Object.entries(CIBLES).map(([k, [fr, en]]) => [k, [fr, en[0][0] === "@" ? "" : en[0]]]), ...PARTIES.map(([k, de, fr]) => [de + "." + k, [fr, CIBLES[de][1][0]]])]);
fs.writeFileSync(OUT, JSON.stringify({ empreinte, cibles, faits: FAITS, coupes }) + "\n");
