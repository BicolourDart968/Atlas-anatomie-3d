// Écrit data/topo.json, les coupes du mode « Coupes à dessiner », d'après outils/topo/coupes/*.mjs :
// Sans data/topo.json, l'atlas ne propose pas ce mode.
// Après un retour des coupes : node outils/topo.mjs, node outils/matieres.mjs, node outils/versions.mjs.
//   node outils/topo.mjs           --check : le fichier correspond-il aux sources ? (appelé par outils/topo-test.mjs)
// Ce sont des schémas composés à la main, dans la disposition et avec les couleurs et les sigles du cours (synthèse corrigée, cours 44 à 50) : une coupe
// du modèle 3D n'a ni les fascias, ni les bourses, ni les branches que le cours demande de dessiner, et ne passe qu'à un seul niveau.
//
// Une coupe : {id, num, page, zone, titre, sous, bords, cote, femme (1 : organes absents du modèle masculin), note, items}. Un élément : [genre, sigle, nom, nom anglais dans l'atlas ou "", couleur ou "",
// dessin, [x, y, corps] du sigle ou null, rapport, 0 si jamais demandé]. Unités : environ 1500 pour la largeur du tableau, y vers le bas.
//   bords : ce qui est en haut puis à droite du dessin (puis à gauche, si ce n'est pas l'inverse : deux hémisphères) ; cote, pour « Voir en 3D » : 1 moitié gauche, 0 les deux, absent moitié droite
//   genres : o os, l ligament ou capsule, k cartilage, y bourse ou synoviale, p peau, f fascia ou septum, m muscle ou tendon, a artère, v veine,
//            n nerf, g nœud lymphatique, s veine superficielle, c nerf cutané, w voie d'abord
//   dessin : morceaux séparés par « ; », chacun précédé au besoin de « @couleur » :
//            A points          surface fermée ; un « ! » après un point en fait un angle
//            E points          craie estompée au doigt, sans contour : fond d'une cavité (noir ou gris)
//            AAlargeur points  trait fermé, sans remplissage ; Llargeur points : trait ouvert ; Tlargeur : trait en tirets
//            O x,y rx ry angle  section de vaisseau ou de nerf ; S : la même, veine satellite sans nom ; D : plein
//            Hnombre,largeur points | points   fibres tendues d'un trait à l'autre
//            Q x,y rx ry angle   ovale plein sans attirer la légende (D et O l'attirent) ; QQlargeur : son contour seul
//            Fnombre,largeur points | points   faisceau : traits qui courent côte à côte, du premier au second
//            Hnombre,largeur,longueur points   hachures en travers d'un trait
//            W points          flèche
// Sortie : {recettes, coupes: [{…, x, y, w, h, items: [{k, s, fr, en, r, e, q, l, c, d: [[type, couleur, largeur, points ou ellipse]…]}]}]}.
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), DATA = path.join(HERE, "..", "data"), OUT = path.join(DATA, "topo.json"), DIR = path.join(HERE, "topo", "coupes");
const ORDER = ["temporale", "voute", "orbitaire", "frontal", "charcot", "occipital", "flechsig", "bulbe", "pont", "vieussens", "mesinf", "mesencephale", "posterieure", "parotide", "infratemporale", "massif", "olfactif", "paupiere", "limbe", "globe", "orbite", "plancher", "bouche", "orale", "joue", "langue", "cou1", "paquet", "cou5", "cou7", "supraclaviculaire", "thorax", "sein", "mediastin", "thorax3", "thorax6", "thorax7", "canal", "abdomen", "bourse", "winslow", "t11", "t12", "l1", "l2", "l4", "l5", "reingauche", "reindroit", "pelvisf", "pelvism", "canalanal", "rectum", "prostate", "sagittalm", "perineem", "scrotum", "sagittalf", "uterus", "aisselle", "epaule", "bras", "coude", "avantbras1", "avantbras2", "poignet", "paume", "doigt", "hanche", "cuisse", "genou"];
const files = ORDER.map((id) => path.join(DIR, id + ".mjs")).filter((f) => fs.existsSync(f)), PLANS = path.join(HERE, "topo", "plans.json");
const hash = crypto.createHash("sha256");
for (const f of [...files, PLANS, fileURLToPath(import.meta.url)]) hash.update(fs.readFileSync(f, "utf8").replace(/\r/g, ""));
const key = hash.digest("hex").slice(0, 12);

export function checkTopo() {
  const t = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, "utf8")) : {};
  return t.recettes === key ? "" : "data/topo.json ne correspond plus à outils/topo : lancez node outils/topo.mjs";
}

const STEP = { o: 1, k: 1, l: 1, y: 1, p: 2, f: 2, m: 3, a: 4, v: 4, g: 4, n: 5, s: 6, c: 6, w: 7 };
const COLOR = { o: "os", k: "cartilage", l: "lig", y: "jaune", p: "peau", f: "fascia", m: "brun", a: "rouge2", v: "bleu", n: "vert", g: "noeud", s: "ciel", c: "jaune", w: "jaune" };

// Courbe de Catmull-Rom par les points donnés, coupée aux angles, en points assez serrés pour être tracée telle quelle.
function curve(text, closed) {
  const p = text.trim().split(/\s+/).map((t) => { const m = /^(-?[\d.]+),(-?[\d.]+)(!?)$/.exec(t); if (!m) throw new Error(`point illisible : « ${t} »`); return [+m[1], +m[2], !!m[3]]; }), n = p.length, out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const b = p[i], c = p[(i + 1) % n], a = b[2] || (!closed && !i) ? b : p[(i - 1 + n) % n], d = c[2] || (!closed && i === n - 2) ? c : p[(i + 2) % n], len = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.max(1, Math.round(len / 14));
    // Tangentes limitées par la longueur du côté : pas de boucle entre points inégaux.
    const tan = (u, v) => { const x = (v[0] - u[0]) / 2, y = (v[1] - u[1]) / 2, l = Math.hypot(x, y) || 1, s = Math.min(1, len / l); return [x * s, y * s]; }, m0 = tan(a, c), m1 = tan(b, d);
    for (let j = 0; j < k; j++) {
      const t = j / k, t2 = t * t, t3 = t2 * t, f = [2 * t3 - 3 * t2 + 1, t3 - 2 * t2 + t, -2 * t3 + 3 * t2, t3 - t2];
      out.push(f[0] * b[0] + f[1] * m0[0] + f[2] * c[0] + f[3] * m1[0], f[0] * b[1] + f[1] * m0[1] + f[2] * c[1] + f[3] * m1[1]);
    }
  }
  if (!closed) out.push(p[n - 1][0], p[n - 1][1]);
  return out.map(Math.round);
}
const along = (d, t) => { const n = d.length / 2 - 1, x = t * n, i = Math.min(n - 1, Math.floor(x)), f = x - i; return [d[i * 2] + (d[i * 2 + 2] - d[i * 2]) * f, d[i * 2 + 1] + (d[i * 2 + 3] - d[i * 2 + 1]) * f]; };
function draw(text, k, color) {
  return text.split(";").flatMap((part) => {
    let [, own, type, num, rest] = /^\s*(?:@(\w+)\s+)?(AA|QQ|[AELTOSDHFWQ])([\d.,]*)\s+(.*)$/s.exec(part) || [];
    if (!type) throw new Error(`dessin illisible : « ${part} »`);
    const c = own || (type === "S" ? "bleu" : color || COLOR[k]);
    if ("OSD".includes(type)) { const [xy, rx, ry, a = 0] = rest.trim().split(/\s+/), [x, y] = xy.split(","); return [[type, c, 0, [+x, +y, +rx, +ry, Math.round((a * Math.PI) / 1.8) / 100]]]; }
    if (type === "H") {
      const [n, w = 4, long = 0] = num.split(",").map(Number), [p, q] = rest.split("|").map((t) => curve(t, false));
      if (!q !== long > 0) throw new Error("hachures : deux traits, ou un trait et une longueur");
      if (!q) return [[type, c, w, Array.from({ length: n }, (_, i) => { const t = i / (n - 1), [x, y] = along(p, t), [x0, y0] = along(p, Math.max(0, t - 0.02)), [x1, y1] = along(p, Math.min(1, t + 0.02)), g = long / 2 / (Math.hypot(x1 - x0, y1 - y0) || 1); return [x + (y1 - y0) * g, y - (x1 - x0) * g, x - (y1 - y0) * g, y + (x1 - x0) * g].map(Math.round); })]];
      return [[type, c, w, Array.from({ length: n }, (_, i) => [...along(p, i / (n - 1)), ...along(q, i / (n - 1))].map(Math.round))]];
    }
    if (type[0] === "Q") {
      const [x, y, rx, ry = rx, a = 0] = rest.trim().split(/[\s,]+/).map(Number), r = (a * Math.PI) / 180;
      return [[type === "Q" ? "A" : "AA", c, +num || (type === "Q" ? 0 : 7), Array.from({ length: 20 }, (_, i) => { const u = (i * Math.PI) / 10, p = rx * Math.cos(u), q = ry * Math.sin(u); return [x + p * Math.cos(r) - q * Math.sin(r), y + p * Math.sin(r) + q * Math.cos(r)].map(Math.round); }).flat()]];
    }
    if (type === "F") {
      const [n, w = 8] = num.split(",").map(Number), [p, q] = rest.split("|").map((t) => curve(t, false));
      return Array.from({ length: n }, (_, i) => ["L", c, w, Array.from({ length: 21 }, (_, j) => { const [a, b] = along(p, j / 20), [x, y] = along(q, j / 20), f = i / (n - 1); return [a + (x - a) * f, b + (y - b) * f].map(Math.round); }).flat()]);
    }
    return [[type, c, +num || (k === "p" ? 15 : k === "o" ? 9 : 10), curve(rest, type[0] === "A" || type === "E")]];
  });
}
const inside = (d, x, y) => { let o = false; for (let i = 0, j = d.length - 2; i < d.length; j = i, i += 2) if (d[i + 1] > y !== d[j + 1] > y && x < ((d[j] - d[i]) * (y - d[i + 1])) / (d[j + 1] - d[i + 1]) + d[i]) o = !o; return o; };
// Les points d'un trait ; ceux d'un ovale sont sur son bord.
const nodes = ([t, , , d]) => (t === "H" ? d.flatMap((l) => [0, 0.25, 0.5, 0.75, 1].flatMap((k) => [l[0] + (l[2] - l[0]) * k, l[1] + (l[3] - l[1]) * k])) : "OSD".includes(t) ? Array.from({ length: 13 }, (_, k) => (k === 12 ? d.slice(0, 2) : [d[0] + Math.cos(k / 2) * d[2], d[1] + Math.sin(k / 2) * d[3]])).flat() : d);
// Les mêmes, avec un point au moins tous les 12 le long d'un trait.
const points = (x) => { const d = nodes(x); if ("HOSD".includes(x[0])) return d; const p = d.slice(0, 2); for (let k = 2; k < d.length; k += 2) { const n = Math.ceil(Math.hypot(d[k] - d[k - 2], d[k + 1] - d[k - 1]) / 12) || 1; for (let j = 1; j <= n; j++) p.push(d[k - 2] + ((d[k] - d[k - 2]) * j) / n, d[k - 1] + ((d[k + 1] - d[k - 1]) * j) / n); } return p; };
// Les surfaces d'une structure : ses aplats, à défaut son estompe (comme `prepare` de topo.js).
const surfaces = (i) => (i.d.some((x) => "OD".includes(x[0])) ? [] : i.d.filter((x) => x[0] === (i.d.some((x) => x[0] === "A") ? "A" : "E")).map((x) => x[3]));
// Où montrer et toucher une structure : son symbole ; sinon le point de sa surface ou de son trait le plus loin des autres traits.
function spot(i, items) {
  const o = i.d.find((x) => "OD".includes(x[0]));
  if (o) return o[3].slice(0, 2);
  const others = items.filter((x) => x !== i && x.k !== "w").flatMap((x) => x.d.flatMap(points)), gap = (list, x, y) => { let m = 1e9; for (let k = 0; k < list.length; k += 2) m = Math.min(m, Math.hypot(list[k] - x, list[k + 1] - y)); return m; };
  const over = items.slice(items.indexOf(i) + 1).filter((x) => x.k !== "w").flatMap(surfaces), free = (x, y) => !over.some((d) => inside(d, x, y));
  const fills = i.d.some((x) => "ALTH".includes(x[0][0]) && x[0] !== "A") && !i.d.some((x) => x[0] === "A") ? [] : surfaces(i), tries = [];
  for (const d of fills) {
    const X = d.filter((_, k) => !(k % 2)), Y = d.filter((_, k) => k % 2);
    for (let x = Math.min(...X); x < Math.max(...X); x += 6) for (let y = Math.min(...Y); y < Math.max(...Y); y += 6) inside(d, x, y) && free(x, y) && tries.push([Math.min(gap(d, x, y), gap(others, x, y)), x, y]);
  }
  // À défaut de trait : une flèche, puis un fond de cavité.
  const lines = [(t) => !"SAEW".includes(t), (t) => t === "W", (t) => t === "E"].map((ok) => i.d.filter((x) => x[0] === "AA" || ok(x[0]))).find((x) => x.length) || [];
  if (!tries.length) for (const x of lines) { const p = points(x); for (let k = 0; k < p.length; k += 2) tries.push([gap(others, p[k], p[k + 1]), p[k], p[k + 1]]); }
  return tries.sort((a, b) => b[0] - a[0])[0].slice(1);
}

async function build() {
  const { mergeIndex } = await import("../ajouts.js"), index = JSON.parse(fs.readFileSync(path.join(DATA, "index.json"), "utf8")), plans = JSON.parse(fs.readFileSync(PLANS, "utf8")), errors = [];
  mergeIndex(index, JSON.parse(fs.readFileSync(path.join(DATA, "ajouts.json"), "utf8")));
  const real = new Set(index.structs.map((s) => index.names[s[1]][0])), coupes = [];
  for (const f of files) {
    const C = (await import(pathToFileURL(f))).default, items = C.items.map(([k, s, fr, en, color, text, l, r, q]) => {
      const where = `${C.id} ${s || fr}`;
      if (en && !real.has(en)) { const w = en.toLowerCase().split(" ").filter((x) => x.length > 4); errors.push(`${where} : « ${en} » n'est pas une structure (${[...real].filter((x) => w.filter((y) => x.toLowerCase().includes(y)).length >= Math.min(2, w.length)).slice(0, 6).join(" | ")})`); }
      if (!STEP[k] || !r) errors.push(`${where} : genre ou rapport manquant`);
      let d = [];
      try { d = draw(text, k, color); } catch (e) { errors.push(`${where} : ${e.message}`); }
      return { k, s, fr, en: en || undefined, r, e: STEP[k], q: q === 0 || k === "w" ? 0 : undefined, l: l ? [l[0], l[1], l[2] || 44] : undefined, col: color || COLOR[k], d };
    });
    for (const en of plans[C.id]?.ens || [""]) if (!real.has(en)) errors.push(en ? `${C.id}, plans.json : « ${en} » n'est pas une structure` : `${C.id} : rien dans plans.json`);
    if (errors.length) continue;
    for (const i of items) i.c = spot(i, items).map(Math.round);
    const xs = [], ys = [], put = (x, y, m = 0) => (xs.push(x - m, x + m), ys.push(y - m, y + m));
    for (const i of items) {
      if (i.l) { const w = i.s.length * i.l[2] * 0.31; put(i.l[0] - w, i.l[1], 22), put(i.l[0] + w, i.l[1], 22); }
      for (const [t, , w, p] of i.d) if (t === "A" || t === "AA" || t === "L" || t === "W") for (let j = 0; j < p.length; j += 2) put(p[j], p[j + 1], w / 2 + 6);
    }
    const x = Math.min(...xs), y = Math.min(...ys), { p, r, ens } = plans[C.id];
    coupes.push({ id: C.id, num: C.num, zone: C.zone, titre: C.titre, sous: C.sous, bords: C.bords || ["Antérieur", "Médial"], note: C.note, cote: C.cote, femme: C.femme, p, r, ens: [...new Set([...ens, ...items.map((i) => i.en).filter(Boolean)])], x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y, items });
  }
  if (errors.length) return console.log(errors.join("\n")), (process.exitCode = 1);
  fs.writeFileSync(OUT, JSON.stringify({ recettes: key, coupes }) + "\n");
  console.log(`data/topo.json : ${coupes.length} coupes, ${coupes.map((c) => `${c.id} ${c.items.length}`).join(", ")} éléments, ${Math.round(fs.statSync(OUT).size / 1024)} Ko`);
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) { const e = checkTopo(); console.log(e || "data/topo.json est à jour."); process.exitCode = e ? 1 : 0; } else await build();
}
