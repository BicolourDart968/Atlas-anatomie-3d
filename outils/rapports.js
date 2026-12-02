// Contrôle des rapports anatomiques sur la géométrie chargée dans l'atlas.
// Source des rapports : dossier de TP d'A. Renard (data/), corrigé par la synthèse du cours quand Renard se trompe (noté « corr. »).
// Usage, dans la console de l'atlas en qualité détaillée (#detaille) :
//   let r = await import('./outils/rapports.js'); await r.couches(); console.table(await r.rapports())      // rapports({cote:'r'}) pour la droite
// Chaque rapport est mesuré sur la ligne centrale de la structure (un point tous les 4 à 8 mm) : ok = le rapport tient sur la part attendue.
// Coordonnées monde en mètres : x > 0 = gauche, y = haut, z > 0 = avant.
const A = window.atlas;
let SD = 'l', LM = null, MC = new Map();
const AX = { ant: [0, 0, 1], post: [0, 0, -1], sup: [0, 1, 0], inf: [0, -1, 0], lat: [1, 0, 0], med: [-1, 0, 0] };
const ax = k => { let a = AX[k]; return SD === 'r' && (k === 'lat' || k === 'med') ? [-a[0], 0, 0] : a };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len = a => Math.hypot(a[0], a[1], a[2]);
const st = id => A.S.find(s => s.id === id + '.' + SD) || A.S.find(s => s.id === id + ' muscle.' + SD) || A.S.find(s => s.id === id);

// Maillage d'une ou plusieurs structures : parts = un maillage par structure (P positions, T triangles locaux, boîte).
function one(id) { let s = st(id); if (!s || !s.chunk) throw new Error('structure absente ou non chargée : ' + id); let c = s.chunk, n = s.v1 - s.v0;
  let P = new Float32Array(c.pos.subarray(s.v0 * 3, s.v1 * 3)), T = new Uint32Array(s.i1 - s.i0); for (let t = 0; t < T.length; t++) T[t] = c.all[s.i0 + t] - s.v0;
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { lo[i % 3] = Math.min(lo[i % 3], P[i]); hi[i % 3] = Math.max(hi[i % 3], P[i]) }
  let B = new Float32Array(T.length * 2); for (let t = 0; t < T.length; t += 3) for (let k = 0; k < 3; k++) { let a = P[T[t] * 3 + k], b = P[T[t + 1] * 3 + k], c = P[T[t + 2] * 3 + k]; B[t * 2 + k] = Math.min(a, b, c); B[t * 2 + 3 + k] = Math.max(a, b, c) }
  return { id, P, T, B, lo, hi, n } }
function mesh(ids) {
  ids = [].concat(ids); let key = SD + ids.join('+'); if (MC.has(key)) return MC.get(key);
  let parts = ids.map(id => { let k = SD + '=' + id; MC.has(k) || MC.set(k, one(id)); return MC.get(k) }), lo = [0, 1, 2].map(k => Math.min(...parts.map(p => p.lo[k]))), hi = [0, 1, 2].map(k => Math.max(...parts.map(p => p.hi[k])));
  let m = { parts, lo, hi, ids }; MC.set(key, m); return m;
}
// Oublie les maillages en cache d'une structure (après l'avoir déplacée).
function forget(id) { for (let k of [...MC.keys()]) (k === SD + '=' + id || k === SD + '~' + id || k.slice(1).split('+').includes(id)) && MC.delete(k) }
const ptp = (m, i) => [m.P[i * 3], m.P[i * 3 + 1], m.P[i * 3 + 2]];
// Tous les sommets d'un maillage (toutes parts).
function verts(m) { let L = []; for (let q of m.parts) for (let i = 0; i < q.n; i++) L.push(ptp(q, i)); return L }
// Rayon p + t d (t > 0) : distances des intersections avec le maillage (Möller-Trumbore).
function tri(P, T, t, p, d, out) { let a = T[t] * 3, b = T[t + 1] * 3, c = T[t + 2] * 3;
  let e1x = P[b] - P[a], e1y = P[b + 1] - P[a + 1], e1z = P[b + 2] - P[a + 2], e2x = P[c] - P[a], e2y = P[c + 1] - P[a + 1], e2z = P[c + 2] - P[a + 2];
  let hx = d[1] * e2z - d[2] * e2y, hy = d[2] * e2x - d[0] * e2z, hz = d[0] * e2y - d[1] * e2x, det = e1x * hx + e1y * hy + e1z * hz; if (Math.abs(det) < 1e-14) return;
  let f = 1 / det, sx = p[0] - P[a], sy = p[1] - P[a + 1], sz = p[2] - P[a + 2], u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) return;
  let qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = f * (d[0] * qx + d[1] * qy + d[2] * qz); if (v < 0 || u + v > 1) return;
  let w = f * (e2x * qx + e2y * qy + e2z * qz); w > 1e-6 && out.push(w) }
// Directions usuelles (axes et les 3 directions du test de parité) : triangles rangés dans une grille 2D perpendiculaire (cases de
// 4 mm), un rayon ne teste que ceux de sa case. Autres directions : tous les triangles.
const GK = d => { let k = d.map(v => Math.round(v * 1e3)); return (k[0] < 0 || (!k[0] && (k[1] < 0 || (!k[1] && k[2] < 0))) ? k.map(v => -v) : k).join() }, GC = .004, GD = new Set();
function grille(m, d) { m.G || (m.G = new Map()); let k = GK(d), g = m.G.get(k); if (g) return g;
  let s = k.split(',').map(v => v / 1e3), a = Math.abs(s[0]) < .7 ? [1, 0, 0] : [0, 1, 0], u = [s[1] * a[2] - s[2] * a[1], s[2] * a[0] - s[0] * a[2], s[0] * a[1] - s[1] * a[0]], l = Math.hypot(...u); u = u.map(v => v / l);
  let v = [s[1] * u[2] - s[2] * u[1], s[2] * u[0] - s[0] * u[2], s[0] * u[1] - s[1] * u[0]], C = new Map(), P = m.P, T = m.T;
  for (let t = 0; t < T.length; t += 3) { let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (let j = 0; j < 3; j++) { let i = T[t + j] * 3, pu = P[i] * u[0] + P[i + 1] * u[1] + P[i + 2] * u[2], pv = P[i] * v[0] + P[i + 1] * v[1] + P[i + 2] * v[2]; u0 = Math.min(u0, pu); u1 = Math.max(u1, pu); v0 = Math.min(v0, pv); v1 = Math.max(v1, pv) }
    for (let x = Math.floor(u0 / GC); x <= Math.floor(u1 / GC); x++) for (let y = Math.floor(v0 / GC); y <= Math.floor(v1 / GC); y++) { let c = x * 100003 + y, L = C.get(c); L || C.set(c, L = []); L.push(t) } }
  g = { u, v, C }; m.G.set(k, g); return g }
function hits1(m, p, d, out) { let P = m.P, T = m.T;
  if (GD.has(GK(d))) { let g = grille(m, d), L = g.C.get(Math.floor(dot(p, g.u) / GC) * 100003 + Math.floor(dot(p, g.v) / GC)); if (L) for (let t of L) tri(P, T, t, p, d, out); return out }
  for (let t = 0; t < T.length; t += 3) tri(P, T, t, p, d, out);
  return out }
function hits(m, p, d) { let out = []; for (let q of m.parts) hits1(q, p, d, out); return out }
// Point dans un maillage fermé : parité sur 3 directions, à la majorité (certains maillages ne sont pas tout à fait fermés).
// Plusieurs structures : dans l'une d'elles (elles peuvent se chevaucher).
const DIRS = [[.9129, .3651, .1826], [-.2673, .5345, .8018], [.3015, -.9045, .3015]];
for (let d of [...DIRS, ...Object.values(AX)]) GD.add(GK(d));
function inside1(m, p) { for (let k = 0; k < 3; k++) if (p[k] < m.lo[k] || p[k] > m.hi[k]) return false; let n = 0; for (let d of DIRS) n += hits1(m, p, d, []).length & 1; return n >= 2 }
function inside(m, p) { return m.parts.some(q => inside1(q, p)) }
// Point du maillage le plus proche de p (sur les triangles) : { d, q }.
function near(m, p) { let best = 1e9, bq = null;
  for (let M of m.parts) { let bd = 0; for (let k = 0; k < 3; k++) { let e = Math.max(M.lo[k] - p[k], p[k] - M.hi[k], 0); bd += e * e } if (bd > best * best) continue; let P = M.P, T = M.T, B = M.B, b2 = best * best;
  for (let t = 0; t < T.length; t += 3) { let o = t * 2, ex = Math.max(B[o] - p[0], p[0] - B[o + 3], 0), ey = Math.max(B[o + 1] - p[1], p[1] - B[o + 4], 0), ez = Math.max(B[o + 2] - p[2], p[2] - B[o + 5], 0); if (ex * ex + ey * ey + ez * ez >= b2) continue;
    let a = ptp(M, T[t]), b = ptp(M, T[t + 1]), c = ptp(M, T[t + 2]);
    let ab = sub(b, a), ac = sub(c, a), ap = sub(p, a), d1 = dot(ab, ap), d2 = dot(ac, ap), q;
    if (d1 <= 0 && d2 <= 0) q = a; else { let bp = sub(p, b), d3 = dot(ab, bp), d4 = dot(ac, bp);
      if (d3 >= 0 && d4 <= d3) q = b; else { let vc = d1 * d4 - d3 * d2;
        if (vc <= 0 && d1 >= 0 && d3 <= 0) { let v = d1 / (d1 - d3); q = [a[0] + v * ab[0], a[1] + v * ab[1], a[2] + v * ab[2]] } else { let cp = sub(p, c), d5 = dot(ab, cp), d6 = dot(ac, cp);
          if (d6 >= 0 && d5 <= d6) q = c; else { let vb = d5 * d2 - d1 * d6;
            if (vb <= 0 && d2 >= 0 && d6 <= 0) { let w = d2 / (d2 - d6); q = [a[0] + w * ac[0], a[1] + w * ac[1], a[2] + w * ac[2]] } else { let va = d3 * d6 - d5 * d4;
              if (va <= 0 && d4 - d3 >= 0 && d5 - d6 >= 0) { let w = (d4 - d3) / (d4 - d3 + d5 - d6); q = [b[0] + w * (c[0] - b[0]), b[1] + w * (c[1] - b[1]), b[2] + w * (c[2] - b[2])] }
              else { let dn = 1 / (va + vb + vc), v = vb * dn, w = vc * dn; q = [a[0] + ab[0] * v + ac[0] * w, a[1] + ab[1] * v + ac[1] * w, a[2] + ab[2] * v + ac[2] * w] } } } } } }
    let d = len(sub(p, q)); d < best && (best = d, bq = q, b2 = d * d) } }
  return { d: best, q: bq } }
const H = .004;
// Ligne centrale : distance géodésique depuis une extrémité, tranches de 4 mm, une composante connexe de tranche = un nœud.
function squelette(id) {
  let m = mesh(id).parts[0], P = m.P, n = m.n, w = new Int32Array(n), map = new Map(), nw = 0;
  for (let i = 0; i < n; i++) { let k = Math.round(P[i * 3] * 2e4) + ',' + Math.round(P[i * 3 + 1] * 2e4) + ',' + Math.round(P[i * 3 + 2] * 2e4); map.has(k) || map.set(k, nw++); w[i] = map.get(k) }
  let pos = new Float64Array(nw * 3); for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) pos[w[i] * 3 + k] = P[i * 3 + k];
  let adj = Array.from({ length: nw }, () => new Set()); for (let t = 0; t < m.T.length; t += 3) { let a = w[m.T[t]], b = w[m.T[t + 1]], c = w[m.T[t + 2]]; a !== b && (adj[a].add(b), adj[b].add(a)); b !== c && (adj[b].add(c), adj[c].add(b)); a !== c && (adj[a].add(c), adj[c].add(a)) }
  let D = (a, b) => Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1], pos[a * 3 + 2] - pos[b * 3 + 2]);
  let geo = src => { let g = new Float64Array(nw).fill(1e9), q = [src]; g[src] = 0; for (let h = 0; h < q.length; h++) { let u = q[h]; for (let v of adj[u]) { let d = g[u] + D(u, v); d < g[v] - 1e-9 && (g[v] = d, q.push(v)) } } return g };
  // Tranche assez épaisse pour que les sommets d'un même anneau y soient reliés entre eux (maillages grossiers).
  let el = 0, ne = 0; for (let u = 0; u < nw; u++) for (let v of adj[u]) { el += D(u, v); ne++ } let Hs = Math.max(H, 2.5 * el / (ne || 1));
  let comp = new Int32Array(nw).fill(-1), nodes = [], vn = new Int32Array(nw).fill(-1);
  for (let s = 0; s < nw; s++) { if (comp[s] >= 0) continue; let g = geo(s), far = s, C = []; for (let i = 0; i < nw; i++) g[i] < 1e9 && (comp[i] = s, C.push(i), g[i] > g[far] && (far = i)); g = geo(far);
    let bin = new Map(); for (let i of C) { let b = Math.floor(g[i] / Hs); bin.has(b) || bin.set(b, []); bin.get(b).push(i) }
    for (let [b, L] of bin) { let S = new Set(L), seen = new Set(); for (let i of L) { if (seen.has(i)) continue; let q = [i], c = [0, 0, 0]; seen.add(i); for (let h = 0; h < q.length; h++) { let u = q[h]; vn[u] = nodes.length; for (let k = 0; k < 3; k++) c[k] += pos[u * 3 + k]; for (let v of adj[u]) S.has(v) && !seen.has(v) && (seen.add(v), q.push(v)) }
      c = c.map(v => v / q.length); let r = 0; for (let u of q) r += Math.hypot(pos[u * 3] - c[0], pos[u * 3 + 1] - c[1], pos[u * 3 + 2] - c[2]) / q.length; nodes.push({ p: c, r, nb: new Set(), d: [0, 0, 0] }) } } }
  for (let u = 0; u < nw; u++) for (let v of adj[u]) vn[u] !== vn[v] && nodes[vn[u]].nb.add(vn[v]);
  for (let N of nodes) N.nb = [...N.nb];
  return nodes;
}
// Axe long d'un os : droite par les centres de ses deux extrémités (10 % haut et bas le long de son plus grand côté).
function axis(bone) { let m = mesh(bone), k = [0, 1, 2].sort((a, b) => (m.hi[b] - m.lo[b]) - (m.hi[a] - m.lo[a]))[0], L = m.hi[k] - m.lo[k], e = [[0, 0, 0, 0], [0, 0, 0, 0]];
  for (let p of verts(m)) { let f = (p[k] - m.lo[k]) / L, j = f < .1 ? 0 : f > .9 ? 1 : -1; if (j < 0) continue; for (let c = 0; c < 3; c++) e[j][c] += p[c]; e[j][3]++ }
  let a = e[0].slice(0, 3).map(v => v / e[0][3]), b = e[1].slice(0, 3).map(v => v / e[1][3]), u = sub(b, a), l = len(u); return { a, u: u.map(v => v / l), l } }
// Direction « vers la surface » en p : nom d'axe, ou { os } = radiale depuis l'axe long de l'os.
function out(dir, p) { if (typeof dir === 'string') return ax(dir); let X = axis(dir.os), r = sub(p, X.a), t = dot(r, X.u), v = [r[0] - t * X.u[0], r[1] - t * X.u[1], r[2] - t * X.u[2]], l = len(v) || 1; return v.map(c => c / l) }
// Repère osseux (data/index.json), du bon côté. Les coordonnées de l'index sont celles de l'étiquette, à 1 - 4 cm de l'os :
// le repère est le point de sa structure le plus proche de l'étiquette.
// { m, k } : point extrême de la structure m dans la direction k (ex. bas du tibia = pointe de la malléole médiale).
function lm(name) { if (typeof name === 'object') { let a = ax(name.k), b = null, bv = -1e9; for (let p of verts(mesh(name.m))) { let v = dot(p, a); v > bv && (bv = v, b = p) } return b }
  let k = SD + '!' + name; if (MC.has(k)) return MC.get(k); let c = LM.filter(l => l.n === name && (SD === 'l' ? l.p[0] >= 0 : l.p[0] <= 0)); if (!c.length) throw new Error('repère absent : ' + name);
  let p = c[0].p; try { p = near(mesh(c[0].s.replace(/\.[lr]$/, '')), p).q } catch (e) { } MC.set(k, p); return p }

// Fenêtres : fonctions p -> booléen.
const W = {
  // Entre les fractions f0 et f1 de la longueur d'un os, depuis son extrémité proximale (le long de son plus grand côté).
  os(bone, f0, f1) { let m = mesh(bone), k = [0, 1, 2].sort((a, b) => (m.hi[b] - m.lo[b]) - (m.hi[a] - m.lo[a]))[0], L = m.hi[k] - m.lo[k]; return p => { let f = (m.hi[k] - p[k]) / L; return f >= f0 && f <= f1 } },
  pres(ids, d) { let m = mesh(ids); return p => near(m, p).d <= d },
  rep(name, d) { let q = lm(name); return p => len(sub(p, q)) <= d },
  // À la hauteur de la structure (entre son bas et son haut, marge m en dedans).
  niv(ids, m = .003) { let M = mesh(ids); return p => p[1] >= M.lo[1] + m && p[1] <= M.hi[1] - m },
  et(...f) { return p => f.every(g => g(p)) }
};
// Points de mesure d'une structure : les nœuds de sa ligne centrale (le tube lui-même frôle les muscles voisins, qui se touchent
// sans espace dans le modèle), dans une fenêtre.
function axe(id) { let k = SD + '~' + id; MC.has(k) || MC.set(k, squelette(id).map(n => n.p)); return MC.get(k) }
function pts(id, w) { let L = axe(id); return w ? L.filter(w) : L }
// Dans un muscle : à plus de 1 mm sous sa surface (deux muscles voisins se recouvrent souvent d'autant).
const TOL = .001, dedans = (m, p) => m.parts.some(q => inside1(q, p) && near({ parts: [q] }, p).d > TOL);
const pc = v => Math.round(v * 100) + ' %', mm = v => (v * 1000).toFixed(1) + ' mm';

// Contrôles : (id structure, fenêtre) -> { ok, mes }.
const C = {
  // Part des points à l'intérieur du muscle : « traverse » si >= min.
  dans: (M, min = .05) => (id, w) => { let m = mesh(M), P = pts(id, w), f = P.filter(p => inside(m, p)).length / (P.length || 1); return { ok: P.length > 0 && f >= min, mes: pc(f) + ' dans (n=' + P.length + ')' } },
  hors: (M, max = .08) => (id, w) => { let m = mesh(M), P = pts(id, w), f = P.filter(p => dedans(m, p)).length / (P.length || 1); return { ok: P.length > 0 && f <= max, mes: pc(f) + ' dans (n=' + P.length + ')' } },
  // Entre A et B : hors des deux, les deux à moins de R, et de part et d'autre (les deux plus proches points vus sous un angle > 60° : dans
  // l'interstice ou au fond du sillon entre les deux muscles, et non posé à plat sur eux ; ou au contact).
  entre: (Aa, B, R = .02, min = .6) => (id, w) => { let a = mesh(Aa), b = mesh(B), P = pts(id, w), ok = 0, ia = 0, ib = 0, far = 0, da = 0, db = 0;
    for (let p of P) { let na = near(a, p), nb = near(b, p); da += na.d; db += nb.d; if (dedans(a, p)) { ia++; continue } if (dedans(b, p)) { ib++; continue } if (na.d > R || nb.d > R) { far++; continue }
      let u = sub(na.q, p), v = sub(nb.q, p); (na.d < TOL || nb.d < TOL || dot(u, v) < .5 * len(u) * len(v)) && ok++ }
    let n = P.length || 1; return { ok: P.length >= 4 && ok / n >= min, mes: pc(ok / n) + ' entre, ' + pc(ia / n) + ' dans A, ' + pc(ib / n) + ' dans B, ' + pc(far / n) + ' loin (dA ' + mm(da / n) + ', dB ' + mm(db / n) + ', n=' + P.length + ')' } },
  // Sous M (M le recouvre) : un rayon vers la surface rencontre M, le point étant hors de M. « sur » = l'inverse (rayon vers la profondeur).
  sous: (M, dir, min = .6, R = .08) => (id, w) => cover(id, w, M, dir, 1, min, R),
  sur: (M, dir, min = .6, R = .08) => (id, w) => cover(id, w, M, dir, -1, min, R),
  // Ne passe pas sur M (ex. « sort sous le piriforme » = ne passe ni au-dessus de lui, ni à travers) : au plus max des points posés
  // dessus. sauf : direction dans laquelle M peut recouvrir le point sans qu'il compte (un point en avant d'un muscle oblique a ce
  // muscle sous lui sans passer « au-dessus » de lui).
  pasSur: (M, dir, max = .1, R = .04, sauf) => (id, w) => { let m = mesh(M), P = pts(id, w), d = out(dir, [0, 0, 0]).map(v => -v), e = sauf && ax(sauf), k = 0;
    for (let p of P) { if (inside(m, p)) continue; hits(m, p, d).some(t => t <= R) && !(e && hits(m, p, e).some(t => t <= R)) && k++ }
    return { ok: P.length > 0 && k / P.length <= max, mes: pc(k / (P.length || 1)) + ' posés dessus (n=' + P.length + ')' } },
  // Longe Y : part des points à moins de d de Y.
  longe: (Y, d = .01, min = .7) => (id, w) => { let m = mesh(Y), P = pts(id, w), s = 0, k = 0; for (let p of P) { let n = near(m, p); s += n.d; n.d <= d && k++ } let n = P.length || 1; return { ok: P.length > 0 && k / n >= min, mes: pc(k / n) + ' à moins de ' + mm(d) + ' (moy. ' + mm(s / n) + ', n=' + P.length + ')' } },
  // Du côté k de Y (ant, post, lat, med, sup, inf) : sur les points à moins de R de Y, part dont l'écart au plus proche point de Y va vers k.
  cote: (Y, k, R = .03, min = .7) => (id, w) => { let m = mesh(Y), P = pts(id, w), a = ax(k), g = 0, n = 0, s = 0; for (let p of P) { let q = near(m, p); if (q.d > R) continue; n++; let e = dot(sub(p, q.q), a); s += e; e > 0 && g++ } return { ok: n >= 2 && g / n >= min, mes: pc(g / (n || 1)) + ' côté ' + k + ' (écart moy. ' + mm(s / (n || 1)) + ', n=' + n + ')' } },
  // Rejoint Y : plus petite distance entre les deux structures. bout : une extrémité de la structure doit arriver à moins de d de la ligne
  // centrale de Y (abouchement franc, pas deux tubes qui se frôlent côte à côte).
  rejoint: (Y, d = .004, bout) => (id, w) => { if (bout) { let b = Math.min(...squelette(id).filter(n => n.nb.length === 1).map(n => len(sub(n.p, surAxe(Y, n.p))))); return { ok: b <= d, mes: 'extrémité à ' + mm(b) + ' de l’axe' } } let m = mesh(Y), P = pts(id, w), b = 1e9; for (let p of P) b = Math.min(b, near(m, p).d); return { ok: b <= d, mes: 'écart ' + mm(b) } },
  // Passe à moins de d du repère, et (option) du côté k de lui au plus près.
  repere: (name, d = .015, k) => (id, w) => { let q = lm(name), P = pts(id, w), b = 1e9, bp = null; for (let p of P) { let l = len(sub(p, q)); l < b && (b = l, bp = p) } let side = !k || (bp && dot(sub(bp, q), ax(k)) > 0); return { ok: b <= d && side, mes: 'à ' + mm(b) + (k ? (side ? ', côté ' + k : ', pas côté ' + k) : '') } },
  // Position entre deux repères (0 = au premier, 1 = au second) au point de la structure le plus proche de leur segment : attendu
  // dans [f0, f1]. k (ex. 'lat') : position mesurée le long de cet axe seulement (vue de face).
  milieu: (n1, n2, f0 = .3, f1 = .7, k) => (id, w) => { let a = lm(n1), b = lm(n2), u = sub(b, a), l2 = dot(u, u), P = pts(id, w), best = 1e9, bf = 0, e = k ? ax(k) : null;
    for (let p of P) { let f = Math.min(1, Math.max(0, dot(sub(p, a), u) / l2)), q = [a[0] + u[0] * f, a[1] + u[1] * f, a[2] + u[2] * f], d = len(sub(p, q)); d < best && (best = d, bf = e ? dot(sub(p, a), e) / dot(u, e) : dot(sub(p, a), u) / l2) }
    return { ok: best < .05 && bf >= f0 && bf <= f1, mes: 'position ' + bf.toFixed(2) + ' (à ' + mm(best) + ' du segment)' } }
};
// Point de la ligne centrale de Y (segments entre nœuds voisins) le plus proche de p.
function surAxe(Y, p) { let N = squelette(Y), best = null, bd = 1e9;
  for (let a of N) for (let j of a.nb) { let u = sub(N[j].p, a.p), f = Math.min(1, Math.max(0, dot(sub(p, a.p), u) / (dot(u, u) || 1))), q = a.p.map((v, c) => v + u[c] * f), d = len(sub(p, q)); d < bd && (bd = d, best = q) }
  return best }
function cover(id, w, M, dir, sg, min, R) { let m = mesh(M), P = pts(id, w), ok = 0, ins = 0; for (let p of P) { if (dedans(m, p)) { ins++; continue } let d = out(dir, p).map(v => v * sg), q = inside(m, p) ? p.map((v, k) => v - d[k] * 2 * TOL) : p, h = hits(m, q, d); h.some(t => t <= R) && ok++ }
  let n = P.length || 1; return { ok: P.length >= 3 && ok / n >= min, mes: pc(ok / n) + (sg > 0 ? ' recouverts' : ' posés dessus') + ', ' + pc(ins / n) + ' dedans (n=' + P.length + ')' } }

// Chaque contrôle porte son type et ses arguments (t, a) : le correcteur de trajets (trajets.js) les relit.
for (let k of Object.keys(C)) { let f = C[k]; C[k] = (...a) => Object.assign(f(...a), { t: k, a }) }
let REL = [];
// R(structure, source, énoncé, contrôle, fenêtre)
const R = (id, src, txt, chk, w) => REL.push({ id, src, txt, chk, w });
export { A, W, C, R, REL, surAxe, squelette, dedans, mesh, pts, verts, near, inside, hits, axis, out, lm, forget, st, ax, sub, dot, len };
export const cote = s => { SD = s }, charge = async () => { if (!LM) { let j = await (await fetch('data/index.json')).json(); LM = j.landmarks.map(l => ({ n: j.names[l[0]][0], s: j.structs[l[1]][0], p: [l[2], l[3], l[4]] })) } if (!REL.length) (await import('./rapports-liste.js')).default(R, C, W); return REL };

// Charge les couches nécessaires et attend la fin des recalages de app.js (file vide et journal atlas.p1 stable pendant 2 s).
export async function couches() { for (let k of ['skeletal', 'muscular', 'nervous', 'arteries', 'veins', 'joints', 'fascia']) await A.setSystem(A.SYS.find(s => s.key === k), true);
  for (let n = -1, t = 0; t < 4; ) { await new Promise(r => setTimeout(r, 500)); !A.p1Busy && A.p1.length === n ? t++ : (t = 0, n = A.p1.length) } }
export async function rapports(o = {}) {
  SD = o.cote || 'l'; MC = new Map(); await charge();
  let res = [];
  for (let r of REL) { if (o.filtre && !o.filtre.test(r.id + ' ' + r.txt)) continue; let x;
    try { x = r.chk(r.id, typeof r.w === 'function' ? r.w() : undefined) } catch (e) { x = { ok: null, mes: String(e.message || e) } }
    res.push({ structure: r.id, source: r.src, rapport: r.txt, ok: x.ok, mesure: x.mes }) }
  return res;
}
window.rapports = rapports;
