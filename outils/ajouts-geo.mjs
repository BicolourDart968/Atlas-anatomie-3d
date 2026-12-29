// Géométrie de l'atlas hors du navigateur, pour poser les ajouts (outils/ajouts/LISEZMOI.md).
// La géométrie finale (recalages d'app.js et data/trajets.json appliqués, sans aucun ajout) est relevée une fois avec Playwright, environ
// une minute par qualité, et gardée dans outils/captures/geo-<qualité>-<clé>.bin ; les questions se posent ensuite dans Node, en une seconde.
// Le relevé se refait seul quand app.js, calculs.js, moteur.js, moteur.wasm, index.json ou trajets.json changent. Coordonnées en millimètres : x > 0 = gauche du sujet,
// y = haut, z > 0 = avant.
//   node outils/ajouts-geo.mjs cherche <mots>              structures et groupes dont le nom (anglais, français, latin) contient ces mots
//   node outils/ajouts-geo.mjs structure "<id>"            boîte, centre, sections de 10 en 10 mm ; ligne centrale d'un nerf ou vaisseau
//   node outils/ajouts-geo.mjs proche x,y,z [--n 12]       structures les plus proches d'un point : distance, direction, point touché
//   node outils/ajouts-geo.mjs distance "<id>" "<id>"      plus courte distance entre deux structures, et où
//   node outils/ajouts-geo.mjs reperes <mots>              repères de l'index, ramenés sur leur structure
//   node outils/ajouts-geo.mjs coupe y=1400 [--cadre a0,a1,b0,b1] [--image f.png]    ce que coupe un plan x=, y= ou z= (en liste, et en
//                                                          image légendée) ; y=1400,1390,1380 --image f donne f-1400.png, f-1390.png…
// Options : --fluide (qualité Fluide), --ajouts cou,tronc (avec ces régions, « tout » = toutes), --cote r (nom sans côté : le droit).
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { mergeIndex, buildMesh } from "../ajouts.js";

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const CAPTURES = path.join(ROOT, "outils", "captures");
const SOURCES = path.join(ROOT, "outils", "ajouts");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".json": "application/json", ".wasm": "application/wasm" };
const lire = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));

// ---- Options de ligne de commande : { _: mots, nom: valeur }.
export function options(argv, avecValeur) {
  const o = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const k = argv[i].startsWith("--") && argv[i].slice(2);
    if (!k) o._.push(argv[i]);
    else o[k] = avecValeur.includes(k) ? argv[++i] : true;
  }
  return o;
}

// ---- Sources des régions : « cou,tronc », ou « tout ». Rend { groupes, ajouts }, chaque ajout portant sa région. Une source illisible
// arrête tout, ou est ignorée (souple).
export function regions(noms, souple) {
  if (!noms) return { groupes: [], ajouts: [] };
  const L = noms === "tout" ? fs.readdirSync(SOURCES).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)) : noms.split(",");
  const F = L.flatMap((r) => {
    try {
      return [[r, JSON.parse(fs.readFileSync(path.join(SOURCES, r + ".json"), "utf8"))]];
    } catch (e) {
      console.error(`outils/ajouts/${r}.json : ${e.message}`);
      if (souple) return [];
      process.exit(1);
    }
  });
  return { groupes: F.flatMap(([, f]) => f.groupes || []), ajouts: F.flatMap(([region, f]) => f.ajouts.map((a) => ({ region, ...a }))) };
}

// ---- Serveur du dépôt et navigateur (WebGL logiciel, comme smoke.mjs). recu : appelé avec le corps d'un POST sur /releve.
export async function navigateur(recu) {
  const srv = http.createServer((req, res) => {
    if (req.method === "POST" && recu) {
      const b = [];
      req.on("data", (c) => b.push(c)).on("end", () => (recu(Buffer.concat(b)), res.end()));
      return;
    }
    const f = path.join(ROOT, decodeURIComponent(new URL(req.url, "http://x").pathname).replace(/\/$/, "/index.html"));
    if (!f.startsWith(ROOT)) return res.writeHead(403).end();
    fs.readFile(f, (e, b) => (e ? res.writeHead(404).end() : res.writeHead(200, { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" }).end(b)));
  });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  return { browser, base: `http://127.0.0.1:${srv.address().port}/`, fin: async () => (await browser.close(), srv.close()) };
}
// Ouvre l'atlas (requete : « ?ajouts=… ») et charge des couches, sans rien dessiner : atlas.renderer.render = atlas.dessin pour dessiner.
export async function atlas(browser, base, requete, qualite, couches, viewport = { width: 300, height: 300 }) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, reducedMotion: "reduce" });
  page.setDefaultTimeout(600000);
  // Les recalages d'app.js attendent chacun un moment libre : sans dessin à protéger, ils s'enchaînent.
  await page.addInitScript(() => (window.requestIdleCallback = (f) => setTimeout(() => f({ didTimeout: false, timeRemaining: () => 50 }), 0)));
  page.on("console", (m) => m.type() === "error" && console.error("console : " + m.text()));
  page.on("pageerror", (e) => console.error("page : " + e.message));
  await page.goto(`${base}${requete}#${qualite}`);
  await page.waitForFunction(() => window.atlas && ((atlas.dessin ||= atlas.renderer.render), (atlas.renderer.render = () => {}), atlas.SYS[0].state === "on"));
  await page.evaluate(async (K) => {
    await Promise.all(K.map((k) => atlas.setSystem(atlas.SYS.find((s) => s.key === k), true)));
    // Les recalages sont finis quand leur file est vide et que leur journal ne bouge plus pendant 2 s.
    for (let n = -1, t = 0; t < 4; ) {
      await new Promise((r) => setTimeout(r, 500));
      if (!atlas.p1Busy && atlas.p1.length === n) t++;
      else (t = 0), (n = atlas.p1.length);
    }
  }, couches);
  return page;
}

// ---- Relevé : [longueur de l'en-tête][en-tête JSON][positions Float32][indices Uint32], une plage par structure (indices comptés depuis
// son premier sommet). T = [i, 1er sommet, sommets, 1er indice, indices, rouge, vert, bleu, boîte xmin, ymin, zmin, xmax, ymax, zmax].
const COUCHES = ["skeletal", "joints", "muscular", "fascia", "arteries", "veins", "heart", "lymphoid", "nervous", "visceral"];
async function relever(qualite, fichier) {
  console.error(`Relevé de la géométrie (${qualite}), environ une minute…`);
  let corps;
  const { browser, base, fin } = await navigateur((b) => (corps = b));
  try {
    const page = await atlas(browser, base, "?ajouts=", qualite, COUCHES);
    await page.evaluate(async () => {
      const L = atlas.S.filter((s) => s.chunk), T = [];
      let nv = 0, ni = 0;
      for (const s of L) {
        const k = s.v0 * 3, P = s.chunk.pos, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
        for (let i = k; i < s.v1 * 3; i++) (lo[i % 3] = Math.min(lo[i % 3], P[i])), (hi[i % 3] = Math.max(hi[i % 3], P[i]));
        T.push([s.i, nv, s.v1 - s.v0, ni, s.i1 - s.i0, ...atlas.tint(s), ...lo, ...hi]);
        nv += s.v1 - s.v0;
        ni += s.i1 - s.i0;
      }
      const pos = new Float32Array(nv * 3), idx = new Uint32Array(ni);
      L.forEach((s, j) => {
        pos.set(s.chunk.pos.subarray(s.v0 * 3, s.v1 * 3), T[j][1] * 3);
        for (let t = s.i0, o = T[j][3]; t < s.i1; t++) idx[o++] = s.chunk.all[t] - s.v0;
      });
      let tete = JSON.stringify({ nv, ni, T });
      tete += " ".repeat((4 - (tete.length % 4)) % 4);
      await fetch("releve", { method: "POST", body: new Blob([Uint32Array.of(tete.length), tete, pos, idx]) });
    });
  } finally {
    await fin();
  }
  fs.mkdirSync(CAPTURES, { recursive: true });
  // Écrit à côté puis renommé : un autre agent ne lit jamais un fichier à moitié écrit.
  const tmp = fichier + "." + process.pid;
  fs.writeFileSync(tmp, corps);
  try {
    fs.renameSync(tmp, fichier);
  } catch (e) {
    // Windows refuse de remplacer un fichier ouvert : un autre agent vient d'écrire le même.
    fs.unlinkSync(tmp);
    if (!fs.existsSync(fichier)) throw e;
  }
  // Les relevés périmés, sauf ceux qu'une commande lit encore.
  for (const f of fs.readdirSync(CAPTURES)) if (f.startsWith(`geo-${qualite}-`) && f.endsWith(".bin") && f !== path.basename(fichier)) try { fs.unlinkSync(path.join(CAPTURES, f)); } catch {}
}

// ---- charger(qualite, { groupes, ajouts }) : { idx (index avec ajouts), S (structures), ajoutes, G (fonctions de rapports.js) }.
// Une structure a la même forme que dans app.js : { i, id, n, side, sys, grp, chunk: { pos, all }, v0, v1, i0, i1 }, plus cle (couche), fr.
export async function charger(qualite = "detaille", source = regions()) {
  // La section des ajouts d'app.js ne change pas la géométrie d'origine : la retoucher ne périme pas le relevé.
  const texte = (f) => fs.readFileSync(path.join(ROOT, f), "utf8").replace(/\r/g, "").replace(/\/\/ ---- Added structures[^]*?(?=\n\/\/ ---- )/, "");
  const cle = createHash("sha1").update(["app.js", "calculs.js", "moteur.js", "moteur.wasm", "data/index.json", "data/trajets.json", "data/hors-os.json", "data/nerfs.json", "data/tubes.json", "data/muscles.json", "data/vaisseaux-detaille.json", "data/vaisseaux-fluide.json"].map(texte).join()).digest("hex");
  const fichier = path.join(CAPTURES, `geo-${qualite}-${cle.slice(0, 8)}.bin`);
  if (!fs.existsSync(fichier)) await relever(qualite, fichier);
  const ouvrir = () => {
    const fd = fs.openSync(fichier, "r"), bloc = (o, n) => ((b) => (fs.readSync(fd, b, 0, n, o), b))(new Uint8Array(n));
    const n = new Uint32Array(bloc(0, 4).buffer)[0], h = JSON.parse(new TextDecoder().decode(bloc(4, n)));
    return { ...h, bloc, o: 4 + n };
  };
  const h = ouvrir();
  const idx = lire("data/index.json"), ajoutes = mergeIndex(idx, source);
  const S = idx.structs.map(([id, n, side, sys, grp], i) => ({ i, id, n, side, sys, grp, cle: idx.systems[sys].key, fr: idx.names[n][1] || idx.names[n][0] }));
  // Chaque structure n'est lue dans le fichier que si on s'en sert (200 Mo en tout).
  for (const [i, v0, v1, i0, i1, r, g, b, ...B] of h.T) {
    let pos, all;
    const chunk = {
      get pos() { return (pos ||= new Float32Array(h.bloc(h.o + v0 * 12, v1 * 12).buffer)); },
      get all() { return (all ||= new Uint32Array(h.bloc(h.o + h.nv * 12 + i0 * 4, i1 * 4).buffer)); },
    };
    Object.assign(S[i], { chunk, v0: 0, v1, i0: 0, i1, couleur: [r, g, b], boite: { lo: B.slice(0, 3), hi: B.slice(3) } });
  }
  for (const [i, { a, side }] of ajoutes) {
    const m = buildMesh(a, side, qualite === "fluide");
    Object.assign(S[i], { chunk: { pos: m.pos, all: m.idx }, v0: 0, v1: m.pos.length / 3, i0: 0, i1: m.idx.length, ajout: a });
    S[i].boite = boite(S[i]);
  }
  // rapports.js lit window.atlas et des noms sans côté ; ici on lui passe toujours l'identifiant complet.
  globalThis.window = { atlas: { S } };
  // Un paramètre d'import différent par qualité : chaque géométrie a son propre cache de maillages.
  const G = await import("./rapports.js?" + qualite);
  return { idx, S, ajoutes, G, parId: new Map(S.map((s) => [s.id, s])) };
}
function boite(s) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], P = s.chunk.pos;
  for (let i = s.v0 * 3; i < s.v1 * 3; i++) (lo[i % 3] = Math.min(lo[i % 3], P[i])), (hi[i % 3] = Math.max(hi[i % 3], P[i]));
  return { lo, hi };
}
// Structure par identifiant : « Nom.l », ou « Nom » + côté demandé, ou « Nom » médian ; « Nom muscle » accepté sans « muscle ».
export function trouver(X, id, cote = "l") {
  const s = [id, `${id}.${cote}`, `${id} muscle.${cote}`, `${id} muscle`].map((k) => X.parId.get(k)).find(Boolean);
  if (!s) throw new Error(`structure inconnue : « ${id} » (node outils/ajouts-geo.mjs cherche …)`);
  if (!s.chunk) throw new Error(`structure sans géométrie : « ${s.id} »`);
  return s;
}
export const mm = (v) => Math.round(v * 1e4) / 10, pmm = (p) => p.map(mm).join(", ");
const DIR = [[1, "gauche", "droite"], [1, "haut", "bas"], [1, "avant", "arrière"]];
// Direction d'un vecteur en mots, de la plus forte composante à la plus faible (celles d'au moins 40 %).
export function vers(v) {
  const l = Math.hypot(...v) || 1;
  return v.map((c, k) => [Math.abs(c) / l, DIR[k][c > 0 ? 1 : 2]]).filter((x) => x[0] >= 0.4).sort((a, b) => b[0] - a[0]).map((x) => x[1]).join("-");
}
// Structures à moins de R (m) du point p, triées : { s, d, q (point touché), dans }.
export function autour(X, p, R = 0.03, couches) {
  const L = [];
  for (const s of X.S) {
    if (!s.chunk || (couches && !couches.includes(s.cle)) || p.some((c, k) => c < s.boite.lo[k] - R || c > s.boite.hi[k] + R)) continue;
    const m = X.G.mesh(s.id), { d, q } = X.G.near(m, p);
    if (d <= R) L.push({ s, d, q, dans: X.G.inside(m, p) });
  }
  return L.sort((a, b) => a.dans !== b.dans ? b.dans - a.dans : a.d - b.d);
}

// ---- Coupe par un plan : pour chaque structure, les boucles de son contour, [a, b] en mm (a, b = les deux axes restants).
const PLAN = { x: [2, 1], y: [0, 2], z: [0, 1] }, AXES = "xyz";
function coupe(X, axe, v, cadre) {
  const k = AXES.indexOf(axe), [ka, kb] = PLAN[axe], R = [];
  for (const s of X.S) {
    if (!s.chunk || v < s.boite.lo[k] || v > s.boite.hi[k]) continue;
    if (cadre && [ka, kb].some((c, j) => s.boite.lo[c] * 1e3 > cadre[j * 2 + 1] || s.boite.hi[c] * 1e3 < cadre[j * 2])) continue;
    const P = s.chunk.pos, T = s.chunk.all, seg = new Map(), cle = (p) => Math.round(p[0] * 1e3) + "," + Math.round(p[1] * 1e3);
    for (let t = s.i0; t < s.i1; t += 3) {
      const pts = [];
      for (let e = 0; e < 3; e++) {
        let a = T[t + e] * 3, b = T[t + ((e + 1) % 3)] * 3;
        // Toujours dans le même sens : les deux triangles d'une arête donnent alors exactement le même point.
        if ([0, 1, 2].map((c) => P[a + c] - P[b + c]).find((x) => x) > 0) [a, b] = [b, a];
        const da = P[a + k] - v, db = P[b + k] - v;
        if (da < 0 === db < 0) continue;
        const f = da / (da - db);
        pts.push([(P[a + ka] + (P[b + ka] - P[a + ka]) * f) * 1e3, (P[a + kb] + (P[b + kb] - P[a + kb]) * f) * 1e3]);
      }
      if (pts.length === 2) for (const [p, q] of [pts, [pts[1], pts[0]]]) (seg.get(cle(p)) || seg.set(cle(p), []).get(cle(p))).push([p, q]);
    }
    // Segments mis bout à bout, en commençant par les bouts libres (nappes ouvertes).
    const vu = new Set();
    for (const [c0, L] of [...seg].sort((x, y) => x[1].length - y[1].length)) {
      if (vu.has(c0)) continue;
      const B = [L[0][0]];
      vu.add(c0);
      let c = c0;
      for (let n; (n = seg.get(c)?.find((x) => !vu.has(cle(x[1])))); ) B.push(n[1]), vu.add((c = cle(n[1])));
      if (B.length < 3) continue;
      const [d0, d1] = [B[0], B.at(-1)], ouvert = !seg.get(c)?.some((x) => cle(x[1]) === c0) && Math.hypot(d0[0] - d1[0], d0[1] - d1[1]) > 5;
      const a = B.map((p) => p[0]), b = B.map((p) => p[1]), bb = [Math.min(...a), Math.max(...a), Math.min(...b), Math.max(...b)];
      if (cadre && (bb[0] > cadre[1] || bb[1] < cadre[0] || bb[2] > cadre[3] || bb[3] < cadre[2])) continue;
      R.push({ s, B, bb, ouvert, c: [(bb[0] + bb[1]) / 2, (bb[2] + bb[3]) / 2] });
    }
  }
  return R;
}
const TEINTES = { skeletal: "#e9dfc7", joints: "#9fc5d6", muscular: "#d98a80", fascia: "none", arteries: "#d9413d", veins: "#3f6fd8", heart: "#c0606a", lymphoid: "#7fbf7a", nervous: "#e6c84f", visceral: "#c9a8dc" };
const ORDRE = ["fascia", "visceral", "heart", "muscular", "skeletal", "joints", "lymphoid", "veins", "arteries", "nervous"];
let dessinateur = null;
async function image(R, axe, cadre, fichier) {
  const [a0, a1, b0, b1] = cadre, k = Math.min(1100 / (a1 - a0), 1000 / (b1 - b0)), X = (a) => ((a - a0) * k).toFixed(1), Y = (b) => ((b1 - b) * k).toFixed(1);
  const pas = Math.max(5, Math.ceil((a1 - a0) / 100) * 5), noms = PLAN[axe].map((i) => AXES[i]), g = [], t = [];
  for (let a = Math.ceil(a0 / pas) * pas; a <= a1; a += pas) g.push(`<path d="M${X(a)} 0V2000"/><text x="${X(a)}" y="12">${noms[0]} ${a}</text>`);
  for (let b = Math.ceil(b0 / pas) * pas; b <= b1; b += pas) g.push(`<path d="M0 ${Y(b)}H2000"/><text x="2" y="${Y(b)}">${noms[1]} ${b}</text>`);
  const f = [...R].sort((p, q) => ORDRE.indexOf(p.s.cle) - ORDRE.indexOf(q.s.cle) || (q.bb[1] - q.bb[0]) - (p.bb[1] - p.bb[0]) || 0).map(({ s, B, bb, c, ouvert }) => {
    if (c[0] > a0 && c[0] < a1 && c[1] > b0 && c[1] < b1 && s.cle !== "fascia" && bb[1] - bb[0] > 0.6) t.push(`<text x="${X(c[0])}" y="${Y(c[1])}">${s.id.replace(/ muscle|&/g, "").slice(0, 34)}</text>`);
    return `<path d="M${B.map((p) => X(p[0]) + " " + Y(p[1])).join("L")}${ouvert ? "" : "Z"}" fill="${ouvert ? "none" : s.ajout ? "#00c853" : TEINTES[s.cle] || "#ccc"}" fill-opacity=".75" stroke="#222" stroke-width="${s.ajout ? 2 : 0.7}"/>`;
  });
  const L = Math.round((a1 - a0) * k), H = Math.round((b1 - b0) * k);
  const html = `<body style="margin:0;background:#fff"><svg width="${L}" height="${H}" font-family="sans-serif">${f.join("")}<g stroke="#0002" font-size="10" fill="#0008">${g.join("").replace(/<text/g, '<text stroke="none"')}</g><g font-size="11" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="3">${t.join("")}</g></svg>`;
  const p = await (dessinateur ||= await (await import("playwright")).chromium.launch()).newPage({ viewport: { width: L, height: H } });
  await p.setContent(html);
  await p.screenshot({ path: fichier });
  await p.close();
  console.log("image : " + path.resolve(fichier));
}

// ---- Commandes.
const COMMANDES = {
  cherche(X, o) {
    const plier = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase(), mots = plier(o._.join(" ")).split(/\s+/);
    const ok = (n) => ((t) => mots.every((m) => t.includes(m)))(plier(X.idx.names[n].join(" ")));
    const chemin = (g) => (g < 0 ? "" : (chemin(X.idx.groups[g][1]) + " > ").replace(/^ > /, "") + X.idx.names[X.idx.groups[g][0]][0]);
    for (const s of X.S) if (ok(s.n) && s.side !== 2) console.log(`${s.id}  |  ${s.fr}  |  ${s.cle}  |  ${chemin(s.grp)}  |  ${s.boite ? `x ${mm(s.boite.lo[0])}..${mm(s.boite.hi[0])}, y ${mm(s.boite.lo[1])}..${mm(s.boite.hi[1])}, z ${mm(s.boite.lo[2])}..${mm(s.boite.hi[2])}` : "sans géométrie"}`);
    X.idx.groups.forEach(([n], g) => ok(n) && console.log(`GROUPE ${X.idx.names[n][0]}  |  ${X.idx.names[n][1]}  |  ${chemin(g)}  |  ${X.S.filter((s) => s.grp === g).length} structures directes`));
  },
  structure(X, o) {
    const s = trouver(X, o._.join(" "), o.cote), { lo, hi } = s.boite, k = [0, 1, 2].sort((a, b) => hi[b] - lo[b] - (hi[a] - lo[a]))[0], P = s.chunk.pos;
    console.log(`${s.id}  |  ${s.fr}  |  ${s.cle}  |  ${s.v1 - s.v0} sommets${s.couleur ? "  |  couleur " + s.couleur.join(",") : ""}`);
    console.log(`boîte : x ${mm(lo[0])}..${mm(hi[0])}, y ${mm(lo[1])}..${mm(hi[1])}, z ${mm(lo[2])}..${mm(hi[2])}`);
    if (/nervous|arteries|veins/.test(s.cle) || s.ajout) {
      console.log("ligne centrale (n° : x, y, z ; rayon ; voisins) :");
      X.G.squelette(s.id).forEach((n, i) => console.log(`  ${i} : ${pmm(n.p)} ; r ${mm(n.r)} ; ${n.nb.join(" ")}`));
      return;
    }
    const pas = +(o.pas || 10) / 1e3, B = new Map();
    for (let i = s.v0; i < s.v1; i++) {
      const p = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], j = Math.floor((p[k] - lo[k]) / pas), b = B.get(j) || B.set(j, { n: 0, c: [0, 0, 0], lo: [1e9, 1e9, 1e9], hi: [-1e9, -1e9, -1e9] }).get(j);
      b.n++;
      p.forEach((v, c) => ((b.c[c] += v), (b.lo[c] = Math.min(b.lo[c], v)), (b.hi[c] = Math.max(b.hi[c], v))));
    }
    console.log(`sections le long de ${AXES[k]} (centre ; étendue sur les deux autres axes) :`);
    for (const [, b] of [...B].sort((x, y) => x[0] - y[0])) console.log(`  ${pmm(b.c.map((v) => v / b.n))} ; ${[0, 1, 2].filter((c) => c !== k).map((c) => `${AXES[c]} ${mm(b.lo[c])}..${mm(b.hi[c])}`).join(", ")}`);
  },
  proche(X, o) {
    const p = o._[0].split(",").map((v) => v / 1e3);
    for (const { s, d, q, dans } of autour(X, p, +(o.rayon || 40) / 1e3).slice(0, +(o.n || 12))) console.log(`${dans ? "DEDANS " : ""}${mm(d)} mm vers ${vers(q.map((v, k) => v - p[k]))}  |  ${s.id}  |  ${s.cle}  |  ${pmm(q)}`);
  },
  distance(X, o) {
    const [a, b] = o._.map((id) => trouver(X, id, o.cote)), m = X.G.mesh(b.id);
    let best = { d: 1e9 };
    for (const p of X.G.verts(X.G.mesh(a.id))) if (p.every((v, k) => v > b.boite.lo[k] - best.d && v < b.boite.hi[k] + best.d)) ((n) => n.d < best.d && (best = { ...n, p }))(X.G.near(m, p));
    console.log(`${mm(best.d)} mm entre ${a.id} (${pmm(best.p)}) et ${b.id} (${pmm(best.q)}), vers ${vers(best.q.map((v, k) => v - best.p[k]))}`);
  },
  reperes(X, o) {
    const re = new RegExp(o._.join(" "), "i");
    for (const [n, t, ...p] of X.idx.landmarks) if (X.idx.names[n].some((x) => re.test(x))) console.log(`${X.idx.names[n][0]}  |  ${X.idx.names[n][1]}  |  sur ${X.S[t].id} : ${X.S[t].chunk ? pmm(X.G.near(X.G.mesh(X.S[t].id), p).q) : "sans géométrie"}  (étiquette ${pmm(p)})`);
  },
  async coupe(X, o) {
    const [axe, valeurs] = o._[0].split("=");
    if (valeurs.includes(",")) {
      for (const v of valeurs.split(",")) await COMMANDES.coupe(X, { ...o, _: [`${axe}=${v}`], image: o.image && o.image.replace(/(\.png)?$/, `-${v}.png`), muet: 1 });
      return;
    }
    const v = +valeurs, cadre = o.cadre && o.cadre.split(",").map(Number), R = coupe(X, axe, v / 1e3, cadre), [a, b] = PLAN[axe].map((i) => AXES[i]);
    console.log(`plan ${axe} = ${v} mm ; centre (${a}, ${b}), étendue`);
    if (o.muet && o.image);
    else if (R.length < 400) for (const { s, bb, c } of R.sort((p, q) => p.c[0] - q.c[0])) console.log(`  ${c.map((v) => v.toFixed(1)).join(", ")} ; ${(bb[1] - bb[0]).toFixed(1)} × ${(bb[3] - bb[2]).toFixed(1)}  |  ${s.id}  |  ${s.cle}`);
    else console.log(`  ${R.length} contours : préciser --cadre`);
    if (o.image) await image(R, axe, cadre || [Math.min(...R.map((r) => r.bb[0])), Math.max(...R.map((r) => r.bb[1])), Math.min(...R.map((r) => r.bb[2])), Math.max(...R.map((r) => r.bb[3]))], o.image);
  },
};
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const o = options(process.argv.slice(2), ["n", "rayon", "cadre", "image", "ajouts", "cote", "pas"]), cmd = COMMANDES[o._.shift()];
  if (!cmd) console.log(fs.readFileSync(fileURLToPath(import.meta.url), "utf8").split("\nimport")[0].replace(/^\/\/ ?/gm, ""));
  else
    try {
      await cmd(await charger(o.fluide ? "fluide" : "detaille", regions(o.ajouts)), o);
    } catch (e) {
      console.error(e.message);
      process.exitCode = 1;
    } finally {
      await dessinateur?.close();
    }
}
