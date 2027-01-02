// Mouvements : contrôle d'un fichier de région, recalage d'un axe, assemblage de data/mouvements.json. Voir mouvements/LISEZMOI.md.
//   node outils/mouvements.mjs <région> [id…]               contrôle outils/mouvements/<région>.json (« base » = les mouvements d'origine)
//        --sans-captures  --profil                         sans images ; une seconde rangée d'images, vue tournée de 90°
//   node outils/mouvements.mjs <région> --recaler id[:n]    cherche l'axe du segment n (1 par défaut) par congruence
//   node outils/mouvements.mjs --assembler                  écrit data/mouvements.json (mouvements d'origine, puis chaque région)
//   (--assembler --check : échoue si le fichier n'est pas à jour, sans écrire)
// Le contrôle n'écrit que dans outils/captures/mouvements-<région>/ : on peut en lancer plusieurs à la fois, un par région.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "outils", "mouvements"), DATA = path.join(ROOT, "data", "mouvements.json");
const args = process.argv.slice(2), flag = (n) => args.includes(n);
const read = (f) => JSON.parse(fs.readFileSync(f, "utf8"));
const regions = () => fs.readdirSync(DIR).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5)).sort();
const region = (r) => read(path.join(DIR, r + ".json"));

// ---- Assemblage. Un mouvement venu d'une région tient sur une ligne de data/mouvements.json et porte "src" ; les autres lignes ne bougent pas.
const isAssembled = (l) => l.startsWith('  {"src":');
function assembled(names) {
  const lines = fs.readFileSync(DATA, "utf8").split(/\r?\n/).filter((l) => !isAssembled(l) && !l.startsWith(' "listesRegions":'));
  const end = lines.findIndex((l, i) => l === " ]," && lines.slice(0, i).includes(' "mouvements": ['));
  lines[end - 1] = lines[end - 1].replace(/,$/, "");
  const defs = names.flatMap((r) => region(r).mouvements.map((m) => JSON.stringify({ src: r, ...m })));
  const lists = Object.assign({}, ...names.map((r) => region(r).listes || {}));
  if (defs.length) lines[end - 1] += ",";
  lines.splice(end, 0, ...defs.map((d, i) => "  " + d + (i < defs.length - 1 ? "," : "")));
  if (Object.keys(lists).length) lines.splice(lines.indexOf(' "mouvements": ['), 0, ' "listesRegions": ' + JSON.stringify(lists) + ",");
  const text = lines.join("\n");
  JSON.parse(text);
  return text;
}

// ---- Contrôle sur les fichiers seuls : noms, zone, champs.
const index = read(path.join(ROOT, "data", "index.json"));
const attach = read(path.join(ROOT, "data", "attach.json"));
const ids = new Set(index.structs.map((s) => s[0])), nameOf = (n) => index.names[n][0];
const groups = new Set(index.groups.map((g) => nameOf(g[0]))), marks = new Set(index.landmarks.map((l) => nameOf(l[0])));
function staticErrors(mv, base, lists) {
  const flesh = (id) => ids.has(id) || lists[id] || groups.has(id) || err.push(`chair inconnue : ${id}`);
  const err = [], bone = (id) => ids.has(id) || lists[id] || groups.has(id) || err.push(`os inconnu : ${id}`);
  const point = (p) => Array.isArray(p) ? p.length === 3 || err.push(`point à trois nombres attendu : ${JSON.stringify(p)}`) : marks.has(p) || err.push(`repère inconnu : ${p}`);
  const axis = (a) => a && a.centre ? point(a.centre) && point(a.direction) : a && a.de ? (point(a.de), point(a.a)) : err.push("axe absent : {de, a} ou {centre, direction}");
  for (const k of ["id", "zone", "fr", "articulation", "amplitude", "phases", "region", "moteurs", "synergistes", "antagonistes"]) if (!mv[k]) err.push(`champ absent : ${k}`);
  if (err.length) return err;
  if (!base.zones.includes(mv.zone)) err.push(`zone inconnue : ${mv.zone} (${base.zones.join(", ")})`);
  if (Math.abs(mv.phases.reduce((s, p) => s + p[1], 0) - 1) > 1e-6) err.push("la somme des phases doit faire 1");
  if (mv.segments) mv.segments.forEach((s, i) => { s.os.forEach(bone); axis(s.axe); if ((s.parent ?? i) > i) err.push(`segment ${i + 1} : le parent doit venir avant lui`); if (s.torsion && !s.axe.de) err.push(`segment ${i + 1} : torsion demande un axe {de, a}`); (s.chair || []).forEach(flesh); });
  else { mv.os.forEach(bone); axis(mv.axe); }
  (mv.fixes || []).forEach(flesh);
  for (const g of mv.region) if (!groups.has(g)) err.push(`groupe inconnu dans region : ${g}`);
  const all = [...mv.moteurs, ...mv.synergistes, ...mv.antagonistes, ...(mv.aussi || []), ...(mv.discute || [])];
  for (const m of all) if (!ids.has(m)) err.push(`muscle inconnu : ${m}`);
  for (const m of new Set(all)) if (all.filter((x) => x === m).length > 1) err.push(`muscle dans deux rôles : ${m}`);
  for (const m of mv.tendus || []) if (!ids.has(m) || !attach[m]) err.push(`tendus : muscle inconnu ou absent d'attach.json ${m}`);
  if (!mv.moteurs.length) err.push("aucun moteur : le quiz l'ignorera");
  for (const f of ["terminaisons", "origines"]) for (const [m, e] of Object.entries(mv[f] || {})) {
    if (!ids.has(m)) err.push(`${f} : muscle inconnu ${m}`);
    if (e.os) ids.has(e.os) || err.push(`${f} : os inconnu ${e.os}`); else point(e);
  }
  return err;
}

// ---- Fonctions exécutées dans la page : distances signées entre os (BVH des maillages), congruence, pénétration, muscles.
function inPage() {
  const st = () => atlas.motion.state.b, V = (a) => atlas.camera.position.clone().fromArray(a);
  const M4 = () => atlas.camera.matrixWorld.clone();
  const L = (window.lab = {});
  // Matrice d'une pose (cadre f de F).
  L.mat = (F, f) => M4().set(...F.subarray(f * 12, f * 12 + 12), 0, 0, 0, 1);
  const lastFrame = (s) => (s ? s.first + s.steps - 1 : 0);
  L.verts = (s) => { const o = [], P = s.chunk.pos; for (let v = s.v0; v < s.v1; v++) o.push(V([P[v * 3], P[v * 3 + 1], P[v * 3 + 2]])); return o; };
  // Un point est dans l'os si deux demi-droites sur trois (vers +x, +y, +z) en traversent la surface un nombre impair de fois.
  L.inside = (s, p) => {
    const P = s.chunk.pos, ix = s.chunk.all, c = [p.x, p.y, p.z];
    return [0, 1, 2].filter((a) => {
      const u = (a + 1) % 3, v = (a + 2) % 3;
      let odd = false;
      for (let i = s.i0; i < s.i1; i += 3) {
        const [A, B, C] = [ix[i] * 3, ix[i + 1] * 3, ix[i + 2] * 3], du = P[A + u] - c[u], dv = P[A + v] - c[v];
        const bu = P[B + u] - P[A + u], bv = P[B + v] - P[A + v], cu = P[C + u] - P[A + u], cv = P[C + v] - P[A + v], det = bu * cv - bv * cu;
        const m = (-du * cv + dv * cu) / det, n = (-bu * dv + bv * du) / det;
        if (m >= 0 && n >= 0 && m + n <= 1 && P[A + a] + m * (P[B + a] - P[A + a]) + n * (P[C + a] - P[A + a]) > c[a]) odd = !odd;
      }
      return odd;
    }).length > 1;
  };
  // Distance signée d'un point (repère de repos de l'os) à la surface : négative dedans. Le signe vient de la face la plus proche ;
  // au-delà de 1,5 mm il est vérifié avec inside (surfaces ouvertes ou emboîtées, comme l'acétabulum).
  const A = V([0, 0, 0]), B = A.clone(), C = A.clone(), T = {};
  L.signed = (s, p, max = Infinity) => {
    const g = s.meshes[0].geometry, r = g.boundsTree.closestPointToPoint(p, T, 0, max);
    if (!r || r.distance > max) return max;
    const ix = g.index.array, P = s.chunk.pos, i = r.faceIndex * 3;
    A.fromArray(P, ix[i] * 3); B.fromArray(P, ix[i + 1] * 3).sub(A); C.fromArray(P, ix[i + 2] * 3).sub(A);
    B.cross(C).normalize();
    const c = A.copy(p).sub(r.point).dot(B);
    return c < -0.5 * r.distance && (r.distance < 0.0015 || L.inside(s, p)) ? -r.distance : r.distance;
  };
  L.nearest = (list, p) => { let d = Infinity; for (const s of list) if (s.box.distanceToPoint(p) < Math.abs(d)) { const e = L.signed(s, p, Math.abs(d)); if (Math.abs(e) < Math.abs(d)) d = e; } return d; };
  // Os d'un segment (0 : le squelette fixe voisin des os mobiles).
  L.bones = (i) => {
    const b = st(), moving = new Set(b.segs.slice(1).flatMap((s) => [...s.bones]));
    if (i) return b.segs[i].bones.size ? [...b.segs[i].bones] : L.bones(b.segs[i].parent); // sans os : ceux du segment qui le porte
    const all = [...b.keep].filter((s) => atlas.SYS[s.sys].key === "skeletal" && !moving.has(s));
    return all.filter((s) => [...moving].some((m) => m.box.clone().expandByScalar(0.03).intersectsBox(s.box)));
  };
  // Surfaces en regard d'une articulation au repos : sommets à moins de 5 cm de l'axe (pas les dents pour la mandibule), et à moins de
  // 3 mm de plus que l'écart minimal, 400 au plus par côté.
  L.facing = (child, parent, ax) => {
    const side = (from, to) => {
      const c = [];
      for (const s of from) if (to.some((t) => t.box.clone().expandByScalar(0.012).intersectsBox(s.box)))
        for (const p of L.verts(s)) {
          if (p.clone().sub(ax.o).cross(ax.d).length() > 0.05) continue;
          const d = L.nearest(to, p); if (Math.abs(d) < 0.012) c.push([p, d]);
        }
      const min = Math.min(...c.map((x) => x[1])), out = c.filter((x) => x[1] < min + 0.003);
      return out.filter((x, i) => i % Math.ceil(out.length / 400) === 0);
    };
    return [side(child, parent), side(parent, child)];
  };
  // Congruence : variation moyenne de l'écart (mm) entre les surfaces en regard, à 1/3, 2/3 et la fin du mouvement. La surface creuse
  // garde son écart, la bosse sort de la sienne : on garde le côté où la variation est la plus petite. mats : poses de l'os mobile
  // par rapport à celui qui le porte.
  L.score = (facing, child, parent, mats) => {
    const one = (pts, to, mats) => { let s = 0; for (const M of mats) for (const [p, d0] of pts) s += Math.abs(L.nearest(to, p.clone().applyMatrix4(M)) - d0); return pts.length ? (1000 * s) / pts.length / mats.length : Infinity; };
    return Math.min(one(facing[0], parent, mats), one(facing[1], child, mats.map((x) => x.clone().invert())));
  };
  L.turns = (o, d, deg) => [1 / 3, 2 / 3, 1].map((k) => {
    const R = M4().makeRotationAxis(d, (deg * k * Math.PI) / 180), t = o.clone().sub(o.clone().applyMatrix4(R));
    return R.setPosition(t);
  });
  L.segAngle = (s) => { const [a, z] = st().mv.amplitude, e = Math.abs(a) > Math.abs(z) ? a : z; return Math.sign(e) * s.k * Math.max(0, Math.abs(e) - s.start); };
  L.congruence = () => st().segs.slice(1).flatMap((s, i) => {
    if (!s.bones.size) return [];
    const b = st(), [a, z] = b.mv.amplitude, end = Math.abs(a) > Math.abs(z) ? a : z, child = L.bones(i + 1), parent = L.bones(s.parent), f = L.facing(child, parent, s.ax);
    if (!f[0].length && !f[1].length) return []; // rien en regard (le sternum entre ses cartilages, qui bougent aussi)
    const mats = [1 / 3, 2 / 3, 1].map((k) => { const F = atlas.motion.pose(end * k); return L.mat(F, lastFrame(b.segs[s.parent])).invert().multiply(L.mat(F, lastFrame(s))); });
    return { seg: i + 1, deg: Math.round(L.segAngle(s)), pts: f.map((x) => x.length), ecart: +L.score(f, child, parent, mats).toFixed(2) };
  });
  // Coût du recalage (mm) : variation de l'écart des deux côtés (au plus 4 mm pour un point qui s'éloigne : il a quitté l'articulation),
  // plus la moitié de la pénétration la plus profonde.
  L.cost = (facing, child, parent, o, d, deg) => {
    let sum = 0, deep = 0;
    for (const M of L.turns(o, d, deg)) [[facing[0], child, parent, M], [facing[1], parent, child, M.clone().invert()]].forEach(([pts, from, to, M]) => {
      let s = 0;
      for (const [p, d0] of pts) { const e = 1000 * (L.nearest(to, p.clone().applyMatrix4(M)) - d0); s += e < 0 ? -e : Math.min(e, 4); }
      sum += s / Math.max(1, pts.length) / 6;
      for (const f of from) for (const t of to) if (f.box.clone().applyMatrix4(M).intersectsBox(t.box)) for (const p of L.verts(f)) if (t.box.containsPoint(p.applyMatrix4(M))) deep = Math.max(deep, -1000 * L.signed(t, p));
    });
    return sum + deep / 2;
  };
  // Descente par pas : le centre dans le plan perpendiculaire à l'axe, puis la direction si on le demande.
  L.fit = (i, tilt) => {
    const s = st().segs[i], child = L.bones(i), parent = L.bones(s.parent), f = L.facing(child, parent, s.ax), deg = L.segAngle(s);
    let o = s.ax.o.clone(), d = s.ax.d.clone(), cost = (o, d) => L.cost(f, child, parent, o, d, deg) + 15 * o.distanceTo(s.ax.o), best = cost(o, d), first = best;
    for (let step = 0.004; step > 0.0002; step /= 2)
      for (let moved = true, n = 0; moved && n < 12; n++) {
        moved = false;
        const u = V([d.y, d.z, d.x]).cross(d).normalize(), w = u.clone().cross(d);
        const tries = [u, w].flatMap((q) => [1, -1].map((k) => [o.clone().addScaledVector(q, k * step), d]));
        if (tilt) tries.push(...[u, w].flatMap((q) => [1, -1].map((k) => [o, d.clone().addScaledVector(q, k * step * 12).normalize()])));
        for (const [o2, d2] of tries) { const c = cost(o2, d2); if (c < best - 0.01) [best, o, d, moved] = [c, o2, d2, true]; }
      }
    const on = (p) => o.clone().addScaledVector(d, p.clone().sub(o).dot(d)), r = (v) => v.toArray().map((x) => +x.toFixed(4));
    return { cout: [+first.toFixed(2), +best.toFixed(2)], ecart: [s.ax, { o, d }].map((x) => +L.score(f, child, parent, L.turns(x.o, x.d, deg)).toFixed(2)), centre: r(o), direction: r(d), deplacement: +(1000 * o.distanceTo(s.ax.o)).toFixed(1), ...(s.ends && { de: r(on(s.ends[0])), a: r(on(s.ends[1])) }) };
  };
  // Pénétration la plus profonde (mm) entre os de segments différents, dans une pose.
  L.penetration = (F) => {
    const b = st(), mats = b.segs.map((s) => L.mat(F, lastFrame(s))), sets = b.segs.map((s, i) => (s && !s.bones.size ? [] : L.bones(i))), all = [];
    sets.forEach((l, i) => l.forEach((s) => all.push({ s, i, box: s.box.clone().applyMatrix4(mats[i]) })));
    let worst = { mm: 0 };
    for (const a of all) for (const c of all) {
      if (a.i === c.i || !a.box.intersectsBox(c.box)) continue;
      const M = mats[c.i].clone().invert().multiply(mats[a.i]);
      for (const p of L.verts(a.s)) {
        p.applyMatrix4(M);
        if (!c.s.box.containsPoint(p)) continue;
        const mm = -1000 * L.signed(c.s, p);
        if (mm > worst.mm) worst = { mm, os: `${a.s.id} dans ${c.s.id}` };
      }
    }
    return { mm: +worst.mm.toFixed(1), os: worst.os };
  };
  // Déchirure : arêtes des muscles déformés, longueur en pose / au repos. Compte celles qui triplent et dépassent 8 mm.
  L.tears = (F) => {
    const b = st(), out = [], p = A.clone(), q = A.clone(), a = A.clone(), c = A.clone();
    for (const s of b.keep) {
      if (atlas.SYS[s.sys].key !== "muscular") continue;
      const W = b.weights.get(s.chunk), P = s.chunk.pos, ix = s.chunk.all, at = (v, o) => atlas.motion.at(F, p.fromArray(P, v * 3), W[v * 4 + 2], W[v * 4 + 3], W[v * 4] / 255, o);
      let n = 0, bad = 0, max = 0;
      for (let i = s.i0; i < s.i1; i++) {
        const u = ix[i], v = ix[(i - s.i0) % 3 === 2 ? i - 2 : i + 1], L0 = p.fromArray(P, u * 3).distanceTo(q.fromArray(P, v * 3)), L1 = at(u, a).distanceTo(at(v, c));
        n++;
        if (L1 > 0.008 && L1 > 3 * L0) { bad++; max = Math.max(max, L1); }
      }
      if (bad) out.push({ muscle: s.id, pct: +((100 * bad) / n).toFixed(2), mm: +(1000 * max).toFixed(0) });
    }
    return out.sort((x, y) => y.pct - x.pct).slice(0, 6);
  };
  L.muscles = () => {
    const b = st(), end = Math.round(48 * b.mv.phases[0][1]);
    return b.muscles.map((m) => {
      const k = Math.min(...m.path.map((q) => q.w * q.b + (1 - q.w) * q.a)), at = (q) => (q.w > 0.5 ? q.b : q.a);
      let jump = 0;
      m.path.forEach((q, i) => i && (jump = Math.max(jump, q.p.distanceTo(m.path[i - 1].p))));
      return { id: m.st.id, role: m.role, pct: +(100 * (m.curve[end] / m.L0 - 1)).toFixed(1), cm: +(100 * m.L0).toFixed(1), points: m.path.length, saut: m.path.length > 2 || !b.mv.segments ? 0 : 1, cadres: [at(m.path[0]), at(m.path[m.path.length - 1])] };
    });
  };
  // Planche d'images : une colonne par moment (début, moitié, fin de l'amplitude), une rangée par direction de caméra. La première
  // direction est celle de l'atlas (vue, ou le côté de l'axe) ; --profil ajoute la même tournée de 90°.
  L.sheet = (rows, W = 390, H = 560) => {
    const g = atlas.renderer, b = st(), c = atlas.camera.clone(), scene = atlas.SYS[0].group.parent, cv = document.createElement("canvas"), x = cv.getContext("2d");
    const d = b.ax.d, dir = b.mv.vue ? V(b.mv.vue) : Math.abs(d.y) > 0.7 ? V([0, 0.15, 1]) : d.clone().multiplyScalar(d.x < 0 ? -1 : 1).add(V([0, 0.15, 0.45]));
    [cv.width, cv.height] = [3 * W, rows * H];
    g.setPixelRatio(1);
    g.setSize(W, H, false);
    c.aspect = W / H;
    c.clearViewOffset();
    for (let r = 0; r < rows; r++, dir.applyAxisAngle(V([0, 1, 0]), Math.PI / 2)) {
      c.position.copy(dir).normalize().multiplyScalar((1.2 * b.radius) / Math.tan((c.fov * Math.PI) / 360) / c.aspect).add(b.ax.o);
      c.up.set(0, 1, 0);
      c.lookAt(b.ax.o);
      c.updateMatrixWorld();
      [0, 0.5, 1].forEach((k, i) => {
        atlas.motion.seek(k * b.mv.phases[0][1]);
        g.setRenderTarget(null);
        g.render(scene, c);
        x.drawImage(g.domElement, i * W, r * H);
      });
    }
    return cv.toDataURL("image/jpeg", 0.88).split(",")[1];
  };
  // Arbres de recherche (BVH) des os du mouvement. L'atlas les calcule quand la page est au repos : le premier donne la classe, les
  // autres sont faits tout de suite.
  L.ready = () => {
    const g = st().segs.flatMap((s, i) => L.bones(i).map((x) => x.meshes[0].geometry)), done = g.find((x) => x.boundsTree);
    if (done) for (const x of g) x.boundsTree ||= new done.boundsTree.constructor(x);
    return !!done;
  };
}

// ---- Navigateur : sert le dépôt, avec data/mouvements.json assemblé en mémoire pour la seule région contrôlée.
async function open(text) {
  const { connect, launchServer } = await import("./navigateur.mjs");
  const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".css": "text/css", ".png": "image/png" };
  const srv = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(ROOT, p), head = { "Content-Type": TYPES[path.extname(f)] || "application/octet-stream" };
    if (p === "/data/mouvements.json") return res.writeHead(200, head).end(text);
    if (!f.startsWith(ROOT)) return res.writeHead(403).end();
    fs.readFile(f, (e, b) => (e ? res.writeHead(404).end() : res.writeHead(200, head).end(b)));
  });
  await new Promise((ok) => srv.listen(0, "127.0.0.1", ok));
  // Fenêtre minuscule : le rendu logiciel de l'atlas prendrait tout le temps des calculs. Les images ont leur propre taille.
  const server = await launchServer({ logiciel: true });
  const ctx = await (await connect(server.wsEndpoint())).newContext({ viewport: { width: 100, height: 200 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  await ctx.addInitScript(() => { try { localStorage.clear(); localStorage.setItem("atlasHint2", "1"); } catch {} });
  const page = await ctx.newPage(), errors = [];
  page.setDefaultTimeout(180000);
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto(`http://127.0.0.1:${srv.address().port}/#fluide`);
  await page.waitForFunction(() => window.atlas && atlas.SYS[0] && atlas.SYS[0].state === "on");
  await page.evaluate(inPage);
  // kill : une fermeture normale attend la fin des calculs de fond de la page (dix secondes ou plus).
  const close = async () => { await server.kill(); srv.closeAllConnections(); srv.close(); };
  return { page, errors, close };
}
// Un mouvement prêt à mesurer : en pause au début, arbres de recherche des os calculés. La boucle de rendu est suspendue entre-temps.
async function select(page, id) {
  await page.evaluate(() => { if (window.heldFrame) { const f = heldFrame; window.requestAnimationFrame = lab.raf; window.heldFrame = null; requestAnimationFrame(f); } else lab.raf = window.requestAnimationFrame; });
  await page.evaluate((id) => (atlas.motion.state.on ? atlas.motion.select(id, { paused: true }) : atlas.motion.enter({ id })), id);
  await page.waitForFunction((id) => atlas.motion.ready && atlas.motion.state.mv.id === id, id);
  await page.evaluate(() => atlas.motion.seek(0));
  await page.waitForFunction(() => lab.ready());
  await page.evaluate(() => new Promise((ok) => requestAnimationFrame(() => {
    window.requestAnimationFrame = (f) => ((window.heldFrame = f), 0);
    ok();
  })));
}

// ---- Commandes.
const base = read(DATA), name = args.find((a) => !a.startsWith("--"));
if (flag("--assembler")) {
  const names = regions(), seen = new Map(base.mouvements.filter((m) => !m.src).map((m) => [m.id, "base"]));
  let bad = 0;
  for (const r of names) for (const m of region(r).mouvements) {
    const err = staticErrors(m, base, { ...base.listes, ...(region(r).listes || {}) });
    if (seen.has(m.id)) err.push(`identifiant déjà pris par ${seen.get(m.id)}`);
    seen.set(m.id, r);
    for (const e of err) bad++, console.log(`${r} / ${m.id} : ${e}`);
  }
  if (bad) process.exit(1);
  const avant = fs.readFileSync(DATA, "utf8"), crlf = avant.includes("\r\n");
  if (flag("--check")) {
    const juste = avant.replace(/\r/g, "") === assembled(names);
    console.log(juste ? "data/mouvements.json est à jour." : "data/mouvements.json ne correspond plus à outils/mouvements : lancez node outils/mouvements.mjs --assembler");
    process.exit(juste ? 0 : 1);
  }
  fs.writeFileSync(DATA, crlf ? assembled(names).replace(/\n/g, "\r\n") : assembled(names));
  console.log(`data/mouvements.json : ${read(DATA).mouvements.length} mouvements (${names.join(", ")})`);
} else if (!name || (name !== "base" && !regions().includes(name))) {
  console.log(`usage : node outils/mouvements.mjs <région> | --assembler    régions : base, ${regions().join(", ")}`);
  process.exitCode = 1;
} else {
  const t0 = Date.now(), text = name === "base" ? assembled([]) : assembled([name]), data = JSON.parse(text);
  let defs = data.mouvements.filter((m) => (name === "base" ? !m.src : m.src === name)), problems = 0;
  const wanted = flag("--recaler") ? args[args.indexOf("--recaler") + 1].split(":") : args.filter((a) => !a.startsWith("--") && a !== name);
  if (wanted.length) defs = defs.filter((m) => wanted.includes(m.id));
  const flagIt = (s) => (problems++, "  !! " + s);
  const lists = { ...data.listes, ...data.listesRegions };
  for (const m of defs) for (const e of staticErrors(m, data, lists)) console.log(flagIt(`${m.id} : ${e}`));
  if (problems) process.exit(1);
  const { page, errors, close } = await open(text);
  if (flag("--temps")) console.log("page ouverte", Date.now() - t0);
  try {
    if (flag("--recaler")) {
      await select(page, defs[0].id);
      const i = +(wanted[1] || 1);
      for (const tilt of [false, true]) console.log(tilt ? "centre et direction" : "centre seul", JSON.stringify(await page.evaluate(([i, tilt]) => lab.fit(i, tilt), [i, tilt])));
    } else {
      const out = path.join(ROOT, "outils", "captures", "mouvements-" + name);
      fs.mkdirSync(out, { recursive: true });
      for (const m of defs) {
        await select(page, m.id);
        if (flag("--temps")) console.log("prêt", Date.now() - t0);
        const r = await page.evaluate(() => {
          const b = atlas.motion.state.b, [a, z] = b.mv.amplitude, at = (k) => atlas.motion.pose(a + (z - a) * k);
          return { congruence: lab.congruence(), pen: [0, 0.5, 1].map((k) => lab.penetration(at(k))), tears: lab.tears(at(1)), muscles: lab.muscles(), keep: b.keep.size, frames: b.segs.slice(1).reduce((n, s) => n + s.steps, 1) };
        });
        if (flag("--temps")) console.log("mesuré", Date.now() - t0);
        console.log(`\n${m.id} : ${m.fr}, ${m.amplitude.join(" → ")}${m.unite || "°"} (${r.frames} cadres)`);
        for (const c of r.congruence) console.log(`  segment ${c.seg}, ${c.deg}° : écart moyen ${c.ecart} mm sur ${c.pts.join(" + ")} sommets en regard` + (c.ecart > 2.5 ? "\n" + flagIt("axe à recaler (plus de 2,5 mm)") : ""));
        console.log(`  pénétration entre os : début ${r.pen[0].mm}, moitié ${r.pen[1].mm}, fin ${r.pen[2].mm} mm${r.pen[2].os ? ` (${r.pen[2].os})` : ""}`);
        for (const [k, w] of [[1, "à la moitié"], [2, "à la fin"]]) if (r.pen[k].mm > r.pen[0].mm + 1.5) console.log(flagIt(`${r.pen[k].os} ${w} (${r.pen[k].mm} mm)`));
        for (const x of r.muscles) {
          const good = x.role === "antagoniste" ? x.pct > 0.5 : x.pct < -0.5;
          console.log(`  ${x.role.padEnd(11)} ${String(x.pct).padStart(6)} %  ${x.id} (${x.cm} cm, cadres ${x.cadres.join(" → ")})`);
          if (!good) console.log(flagIt(`${x.id} : ${x.role} qui ne ${x.role === "antagoniste" ? "s'allonge" : "raccourcit"} pas`));
          if (x.saut && !(m.droits || []).includes(x.id)) console.log("              (maillage en plusieurs morceaux : longueur mesurée en ligne droite)");
        }
        for (const x of r.tears) console.log(`  étirement : ${x.muscle}, ${x.pct} % des arêtes triplent, ${x.mm} mm au plus` + (x.pct > 2 && !/bursa|sheath|retinacul/i.test(x.muscle) ? "\n" + flagIt("muscle étiré : à regarder sur l'image") : ""));
        if (!flag("--sans-captures")) fs.writeFileSync(path.join(out, m.id + ".jpg"), Buffer.from(await page.evaluate((rows) => lab.sheet(rows), flag("--profil") ? 2 : 1), "base64"));
        if (flag("--temps")) console.log("image", Date.now() - t0);
      }
      if (!flag("--sans-captures")) console.log(`\nimages : ${out}`);
    }
    for (const e of errors) console.log(flagIt("console : " + e));
  } finally {
    await close();
  }
  console.log(`${problems ? problems + " point(s) à revoir" : "rien à signaler"}, ${Math.round((Date.now() - t0) / 1000)} s`);
  process.exitCode = problems ? 1 : 0;
}
