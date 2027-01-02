// Corrections anatomiques calculées d'avance : data/calculs/<fluide|detaille>/<couche>.bin, lus par l'atlas (« Corrections computed beforehand »)
// et décodés par moteur.c (patch). L'atlas est ouvert avec ?calcul=releve, qui fait toutes les corrections dans le navigateur ; l'outil garde,
// pour chaque structure, l'écart entre le modèle assemblé et le résultat, arrondi à PAS mètre.
//   node outils/precalcul.mjs            refait les fichiers des deux qualités, puis data/versions.json (environ une minute)
//   node outils/precalcul.mjs --check    échoue si une source de la géométrie a changé depuis (smoke.mjs le vérifie aussi)
// À relancer après tout changement de calculs.js, moteur.c, moteur.js, ajouts.js, des modèles, de data/index.json, ajouts.json, trajets.json, hors-os.json,
// nerfs.json, muscles.json, vaisseaux-*.json
// ou des fonctions du site listées dans FONCTIONS et CONSTANTES. Contrôle : geometrie.mjs, avec CALCUL=1 (calculé) et sans (fichiers), puis --compare.
//
// Format : « ATC1 », longueur de l'en-tête (u32), en-tête JSON {step, used, list, source}, modèles de départ (un octet chacun, 105 par
// ensemble de `used`), puis une suite d'octets par structure de `list` : [numéro, what, sommets, indices, octets]. what : 1 écarts de position,
// 2 poids des tendons (0 à 63), 4 triangles fermés, 8 maillage entier, normales comprises. Nombres écrits par un codeur arithmétique, voir moteur.c.
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as moteur from "../moteur.js";
import { readPatches } from "../calculs.js";
import { code } from "./sources.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.join(HERE, ".."), OUT = path.join(ROOT, "data", "calculs");
const QUALITES = ["fluide", "detaille"], COUCHES = ["muscular", "nervous", "arteries", "veins", "fascia", "lymphoid"];
export const SET = 105;
const PAS = 1e-5, SETS = 9 * 9;

// ---- Ce dont dépend la géométrie.
const FICHIERS = ["calculs.js", "moteur.js", "outils/moteur.c", "ajouts.js", "data/index.json", "data/ajouts.json", "data/trajets.json", "data/hors-os.json", "data/nerfs.json", "data/tubes.json", "data/muscles.json", "data/vaisseaux-detaille.json", "data/vaisseaux-fluide.json"];
const FONCTIONS = ["bodyZone", "chunkSpec", "chunksMake", "chunkPlace", "chunkFinish", "addedMake", "addedBuild", "fasciaBuild", "buildProceduralFascias", "p3Join", "tubesAll", "p2Open", "p1Done", "p1Apo", "p4All",
  "applyPhase1AnatomicalFixes", "applyPhase2FasciaFixes", "p8All", "fixPump", "fixRun", "partRefs", "tendonRounds", "coursesLoad",
  "applyTendonWeights", "loadFixMuscles", "p1Part", "CS"];
// Et le texte de ces constantes, jusqu'à la fin de leur ligne (FIV : de leur accolade).
const CONSTANTES = [/^  FBR = .*/m, /^  FBX = .*/m, /^  FIV = \{[^}]*\}/m, /^var P1_APO = .*/m];
// « setX(v); » se lit « x = v; », et un import sans son dossier : changer une fonction de fichier ne change pas la géométrie, ni donc les fichiers à retélécharger.
const sansDossier = (t) => {
  t = t.replace(/\bimport\("[./]*\//g, 'import("./');
  for (const [, nom, x] of t.matchAll(/^function (set\w+)\(v\) \{\n  return \((\w+) = v\);/gm)) t = t.replace(new RegExp(`\\b${nom}\\((.*)\\);$`, "gm"), `${x} = $1;`);
  return t;
};
function source() {
  const texte = (f) => fs.readFileSync(path.join(ROOT, f), "utf8").replace(/\r/g, ""), site = sansDossier(code()), h = crypto.createHash("sha256");
  for (const f of FICHIERS) h.update(texte(f));
  for (const f of FONCTIONS) {
    const i = site.search(new RegExp(`^(async )?function ${f}\\(`, "m"));
    if (i < 0) throw new Error(`code du site : fonction ${f} introuvable (FONCTIONS de precalcul.mjs)`);
    h.update(site.slice(i, site.indexOf("\n}\n", i)));
  }
  for (const c of CONSTANTES) {
    const m = c.exec(site);
    if (!m) throw new Error(`code du site : ${c} introuvable (CONSTANTES de precalcul.mjs)`);
    h.update(m[0]);
  }
  for (const d of ["lite", "models"]) for (const f of fs.readdirSync(path.join(ROOT, d)).sort()) h.update(f).update(fs.readFileSync(path.join(ROOT, d, f)));
  return h.digest("hex").slice(0, 16);
}
export function precalculCheck() {
  const now = source();
  for (const q of QUALITES)
    for (const c of COUCHES) {
      const f = path.join(OUT, q, c + ".bin"), b = fs.existsSync(f) && fs.readFileSync(f);
      if (!b || JSON.parse(b.subarray(8, 8 + b.readUInt32LE(4))).source !== now) return `data/calculs/${q}/${c}.bin ne vient pas des sources présentes : lancez node outils/precalcul.mjs`;
    }
  return "";
}

// ---- Codeur, l'inverse de patch dans moteur.c. model : numéro d'un modèle ; seen compte ses 0 et ses 1.
export class Codeur {
  constructor(depart, seen) {
    this.m = depart.slice();
    this.seen = seen;
    this.low = 0;
    this.range = 0xffffffff;
    this.cache = 0;
    this.held = 1; // octets retenus tant qu'une retenue peut encore les changer, le premier (toujours 0) compris
    this.out = [];
  }
  byte() {
    if (this.low < 0xff000000 || this.low >= 0x100000000) {
      const carry = this.low >= 0x100000000 ? 1 : 0;
      if (this.held) this.out.push((this.cache + carry) & 255);
      for (let i = 1; i < this.held; i++) this.out.push((255 + carry) & 255);
      this.held = 0;
      this.cache = Math.floor(this.low / 16777216) & 255;
    }
    this.held++;
    this.low = (this.low % 16777216) * 256;
  }
  refill() {
    while (this.range < 16777216) {
      this.range *= 256;
      this.byte();
    }
  }
  bit(model, b) {
    const m = this.m, i = model * 2, p = Math.min(4095, Math.max(1, (m[i] + m[i + 1]) >> 5)), bound = (this.range >>> 12) * p;
    this.seen[i + b]++;
    if (b) {
      this.low += bound;
      this.range -= bound;
      m[i] -= m[i] >> 4;
      m[i + 1] -= m[i + 1] >> 7;
    } else {
      this.range = bound;
      m[i] += (65535 - m[i]) >> 4;
      m[i + 1] += (65535 - m[i + 1]) >> 7;
    }
    this.refill();
    return b;
  }
  plain(b) {
    this.range = this.range >>> 1;
    if (b) this.low += this.range;
    this.refill();
  }
  number(set, v, sign) {
    const a = Math.abs(v), k = 32 - Math.clz32(a), first = set * SET;
    if (k > 31) throw new Error("nombre trop grand");
    for (let i = 4, n = 1; i >= 0; i--) n = n * 2 + this.bit(first + n, (k >> i) & 1);
    if (!k) return 0;
    const m = first + 33 + Math.min(k, 23) * 3;
    if (k > 1) {
      const x = this.bit(m, (a >> (k - 2)) & 1);
      if (k > 2) this.bit(m + 1 + x, (a >> (k - 3)) & 1);
      for (let i = k - 4; i >= 0; i--) this.plain((a >> i) & 1);
    }
    if (sign) this.bit(first + 32, v < 0 ? 1 : 0);
    return k;
  }
  end() {
    for (let i = 0; i < 5; i++) this.byte();
    return Uint8Array.from(this.out.slice(1)); // sans ce premier octet
  }
}
function voisins(idx, n) {
  const L = Array.from({ length: n }, () => []);
  for (let t = 0; t < idx.length; t += 3)
    for (let e = 0; e < 3; e++) {
      const a = idx[t + e], b = idx[t + ((e + 1) % 3)];
      if (a !== b) L[Math.max(a, b)].push(Math.min(a, b));
    }
  return L;
}
function champ(c, sets, dim, L, d) {
  const before = [0, 0, 0];
  for (let v = 0; v < L.length; v++) {
    let last = before[dim - 1];
    for (let k = 0; k < dim; k++) {
      let q = 0, ctx = 8;
      if (L[v].length) {
        for (const u of L[v]) q += d[u * dim + k];
        q = Math.floor((q * 2 + L[v].length) / (L[v].length * 2));
        ctx = Math.min(7, (before[k] + last + 1) >> 1);
      }
      last = before[k] = c.number(sets + k * 9 + ctx, d[v * dim + k] - q, true);
    }
  }
}
function coder(s, depart, seen) {
  const c = new Codeur(depart, seen);
  if (s.what & 8) {
    let top = 0;
    s.idx.forEach((v, i) => {
      if (v > top) throw new Error(`${s.id} : sommets pas dans l'ordre des triangles`);
      c.number(4 * 9 + (i % 3), top - v, false);
      if (v === top) top++;
    });
  }
  const L = voisins(s.idx, s.n);
  if (s.what & 9) champ(c, 0, 3, L, s.d);
  if (s.what & 8) champ(c, 54, 3, L, s.nor);
  if (s.what & 2) champ(c, 27, 1, L, s.w);
  if (s.what & 4) {
    let b = 0;
    for (const x of s.cut) b = c.bit(5 * 9 * SET + b, x);
  }
  return c.end();
}
// Sommets renumérotés dans l'ordre où les triangles les citent  ; les autres ne servent à rien.
function ranger(pos, nor, idx) {
  const n = pos.length / 3, neuf = new Int32Array(n).fill(-1), p = [], N = [], I = [];
  const mettre = (v) => {
    if (neuf[v] < 0) (neuf[v] = p.length / 3), p.push(...pos.subarray(v * 3, v * 3 + 3)), N.push(...nor.subarray(v * 3, v * 3 + 3));
    I.push(neuf[v]);
  };
  idx.forEach(mettre);
  return { pos: Float32Array.from(p), nor: Int32Array.from(N, (v) => Math.round(v / 258)), idx: Uint32Array.from(I) };
}

// ---- Fichier d'une couche. structures : {id, i, full, avant: {pos, idx, apw}, apres: {pos, idx, apw}}.
function fichier(structures, empreinte) {
  const list = [];
  for (const { id, i, full, avant, apres } of structures) {
    if (full || avant.pos.length !== apres.pos.length) {
      const { pos, nor, idx } = ranger(apres.pos, apres.nor, apres.idx);
      list.push({ id, i, what: 8, n: pos.length / 3, idx, nor, d: Int32Array.from(pos, (v) => Math.round(v / PAS)) });
      continue;
    }
    const s = { id, i, what: 0, n: avant.pos.length / 3, idx: avant.idx };
    if (avant.pos.some((v, k) => v !== apres.pos[k])) (s.what |= 1), (s.d = Int32Array.from(avant.pos, (v, k) => Math.round((apres.pos[k] - v) / PAS)));
    if (avant.apw && avant.apw.some((v, k) => v !== apres.apw[k])) (s.what |= 2), (s.w = Int32Array.from(apres.apw, (v) => Math.round(v * 63)));
    const cut = [];
    for (let t = 0; t < s.idx.length; t += 3) {
      const [a, b, c] = apres.idx.subarray(t, t + 3), same = a === s.idx[t] && b === s.idx[t + 1] && c === s.idx[t + 2];
      if (!same && !(a === b && b === c && a === s.idx[t])) throw new Error(`${id} : triangles changés`);
      cut.push(same ? 0 : 1);
    }
    if (cut.includes(1)) (s.what |= 4), (s.cut = cut);
    if (s.what) list.push(s);
  }
  // Première passe pour compter, d'où les modèles de départ ; la seconde écrit.
  const seen = new Float64Array(SETS * SET * 2), neutre = new Uint16Array(SETS * SET * 2).fill(32768);
  list.forEach((s) => coder(s, neutre, seen));
  const used = [], octets = [], depart = neutre.slice();
  for (let k = 0; k < SETS; k++) {
    if (!seen.subarray(k * SET * 2, (k + 1) * SET * 2).some((v) => v)) continue;
    used.push(k);
    for (let m = k * SET * 2; m < (k + 1) * SET * 2; m += 2) {
      const o = Math.min(255, Math.max(0, Math.floor(((seen[m] + 0.4) / (seen[m] + seen[m + 1] + 0.8)) * 256)));
      octets.push(o);
      depart[m] = depart[m + 1] = o * 256 + 128;
    }
  }
  const flux = list.map((s) => coder(s, depart, seen));
  const entete = Buffer.from(JSON.stringify({ step: PAS, used, list: list.map((s, k) => [s.i, s.what, s.n, s.idx.length, flux[k].length]), source: empreinte }));
  const debut = Buffer.alloc(8);
  debut.write("ATC1");
  debut.writeUInt32LE(entete.length, 4);
  const b = Buffer.concat([debut, entete, Buffer.from(octets), ...flux]);
  relire(b, list, structures);
  return b;
}
// Le fichier est décodé par le code de l'atlas et comparé à ce qu'il doit donner.
function relire(b, list, structures) {
  const patches = readPatches(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)), par = new Map(structures.map((s) => [s.i, s]));
  for (const s of list) {
    const p = patches.get(s.i), entier = s.what & 8, S = par.get(s.i);
    const pos = entier ? new Float32Array(p.n * 3) : S.avant.pos.slice(), idx = entier ? new Uint32Array(p.ni) : S.avant.idx.slice(), apw = new Float32Array(p.n), nor = new Int16Array(p.n * 3);
    moteur.applyPatch(p, idx, 0, pos, apw, 0, nor);
    const juste = entier ? pos.every((v, k) => Math.abs(v - s.d[k] * PAS) < 1e-6) && idx.every((v, k) => v === s.idx[k]) && nor.every((v, k) => v === s.nor[k] * 258)
      : pos.every((v, k) => Math.abs(v - S.apres.pos[k]) < PAS * 0.51 + 3e-7) && idx.every((v, k) => v === S.apres.idx[k]) && (!(s.what & 2) || apw.every((v, k) => Math.abs(v - S.apres.apw[k]) < 0.008));
    if (!juste) throw new Error(`${s.id} : mal relu`);
  }
}

// ---- Relevé dans le navigateur.
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".wasm": "application/wasm" };
async function relever(launch, qualite) {
  let recu;
  const srv = http.createServer((req, res) => {
    if (req.method === "POST") {
      const L = [];
      req.on("data", (c) => L.push(c)).on("end", () => ((recu = Buffer.concat(L)), res.end()));
      return;
    }
    fs.readFile(path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/\/$/, "/index.html")), (e, b) =>
      e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": TYPES[path.extname(new URL(req.url, "http://x").pathname) || ".html"] || "application/octet-stream" }).end(b));
  });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
  const browser = await launch();
  try {
    const page = await browser.newPage({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" }), erreurs = [];
    page.setDefaultTimeout(180000);
    page.on("pageerror", (e) => erreurs.push(e.message));
    page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
    await page.goto(`http://127.0.0.1:${srv.address().port}/?calcul=releve#${qualite}`);
    await page.waitForFunction(() => window.atlas && atlas.SYS[0]?.state === "on");
    // Rien à voir ici : sans dessin, un rendu logiciel ne prend pas le temps des calculs.
    await page.evaluate(() => { atlas.renderer.render = () => {}; });
    const tetes = await page.evaluate(async (couches) => {
      const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
      for (const s of atlas.SYS) {
        await atlas.setSystem(s, true);
        while (atlas.p1Busy) await pause(20);
      }
      const tetes = [], blobs = [];
      for (const s of atlas.S) {
        if (!s.chunk) continue;
        const c = s.chunk, a = c.full.apw, couche = atlas.SYS[s.sys].key;
        const apres = [c.pos.slice(s.v0 * 3, s.v1 * 3), c.all.slice(s.i0, s.i1).map((v) => v - s.v0), a ? a.slice(s.v0, s.v1) : new Float32Array(0), Float32Array.from(c.full.normal.subarray(s.v0 * 3, s.v1 * 3))];
        const avant = [s.raw.pos, s.raw.idx, s.raw.apw || new Float32Array(0), new Float32Array(0)];
        if (!couches.includes(couche)) {
          if (apres.slice(0, 3).some((x, k) => x.length !== avant[k].length || x.some((v, j) => v !== avant[k][j]))) throw new Error(`${s.id} : la couche ${couche} est corrigée, à ajouter à COUCHES et à READY (src/geometrie/chargement.js)`);
          continue;
        }
        tetes.push([s.id, s.i, couche, !!(s.p2g || s.tube), avant.map((x) => x.length), apres.map((x) => x.length)]);
        blobs.push(...avant, ...apres);
      }
      await fetch("/releve", { method: "POST", body: new Blob(blobs) });
      return tetes;
    }, COUCHES);
    if (erreurs.length) throw new Error(erreurs.join("\n"));
    const buf = recu.buffer.slice(recu.byteOffset, recu.byteOffset + recu.length);
    let o = 0;
    const lire = (L) => {
      const [pos, idx, apw, nor] = [Float32Array, Uint32Array, Float32Array, Float32Array].map((T, k) => {
        const x = new T(buf, o, L[k]);
        o += L[k] * 4;
        return x;
      });
      return { pos, idx, nor, apw: apw.length ? apw : null };
    };
    return tetes.map(([id, i, couche, full, a, b]) => ({ id, i, couche, full, avant: lire(a), apres: lire(b) }));
  } finally {
    await browser.close();
    srv.close();
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    const e = precalculCheck();
    console.log(e || "data/calculs est à jour.");
    process.exit(e ? 1 : 0);
  }
  const { launch } = await import("./navigateur.mjs");
  await moteur.start(new WebAssembly.Module(fs.readFileSync(path.join(ROOT, "moteur.wasm"))));
  const empreinte = source();
  for (const q of QUALITES) {
    const S = await relever(launch, q);
    fs.mkdirSync(path.join(OUT, q), { recursive: true });
    let total = 0;
    const tailles = COUCHES.map((c) => {
      const b = fichier(S.filter((s) => s.couche === c), empreinte);
      fs.writeFileSync(path.join(OUT, q, c + ".bin"), b);
      total += b.length;
      return `${c} ${Math.round(b.length / 1024)}`;
    });
    console.log(`${q} : ${Math.round(total / 1024)} ko (${tailles.join(", ")})`);
  }
  execFileSync(process.execPath, [path.join(HERE, "versions.mjs")], { stdio: "inherit" });
}
