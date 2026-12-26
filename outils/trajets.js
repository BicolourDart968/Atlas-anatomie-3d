// Correcteur de trajets : replace les nerfs, artères et veines pour que les rapports de rapports-liste.js tiennent, et produit
// data/trajets.json (sans effet tant que node outils/precalcul.mjs n'a pas refait data/calculs ; ?calcul dans l'URL pour voir avant). Outil de développement, à lancer dans la console de l'atlas ouvert avec ?brut
// (sans les trajets déjà enregistrés) en qualité détaillée, soit http://localhost:8765/?brut#detaille :
//   let r = await import('./outils/rapports.js'), t = await import('./outils/trajets.js'); await r.couches();
//   let x = await t.trajets(); console.table(x.bilan); console.log(x.journal)      // 2 à 3 minutes ; window.TPROG donne l'avancement
//   x = await t.trajets()                              // à relancer tant que x.ok progresse : chaque appel repart de l'état atteint
//   t.telecharger()                                    // puis ranger trajets.json dans data/
// Pour retoucher sans tout refaire : await t.reprendre() repart de data/trajets.json, puis
//   await t.trajets({ filtre: /^(Sciatic nerve|Pudendal nerve) / }) ne retravaille que ces structures (finir par un trajets() complet).
// Principe : chaque structure est réduite à sa ligne centrale (nœuds tous les 4 à 8 mm le long du tube, embranchements compris).
// Chaque rapport tire les nœuds de sa fenêtre vers une position qui le satisfait, sans les faire glisser le long du trajet ; le
// déplacement est lissé, borné à 3 cm, et s'éteint en quelques centimètres hors des zones corrigées. Les extrémités restent
// attachées à leur tronc, les branches suivent. Un déplacement qui fait perdre un rapport sans en gagner davantage est refusé
// (x.journal le dit). Le maillage suit ses nœuds (app.js, p4Move).
import { A, squelette as sq0, mesh, near, inside, hits, out, lm, forget, st, ax, sub, dot, len, surAxe, cote, charge, rapports } from './rapports.js';

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k], unit = a => { let l = len(a) || 1; return mul(a, 1 / l) };
const VASC = /^(nervous|arteries|veins)$/, sysOf = s => A.SYS[s.sys].key;
let SK = new Map(), ORIG = new Map(), MOVED = new Set(), JOUR = [];

function squelette(id) { SK.has(id) || SK.set(id, sq0(id).map(n => ({ ...n, d: [0, 0, 0] }))); return SK.get(id) }
const cur = N => add(N.p, N.d);
// Applique le champ d'une structure à son maillage (depuis sa position d'origine), des deux côtés si l'autre est chargé.
function applique(id) { let nodes = SK.get(id), N = new Float32Array(nodes.length * 6); nodes.forEach((n, i) => N.set([...n.p, ...n.d], i * 6));
  for (let sd of ['l', 'r']) { let s = A.S.find(x => x.id === id + '.' + sd); if (!s || !s.chunk) { if (sd === 'l') { s = A.S.find(x => x.id === id); if (!s || !s.chunk) continue } else continue }
    let k = s.id; ORIG.has(k) || ORIG.set(k, s.chunk.pos.slice(s.v0 * 3, s.v1 * 3)); s.chunk.pos.set(ORIG.get(k), s.v0 * 3); A.p4(s, N, sd === 'r' && s.id.endsWith('.r') ? -1 : 1) }
  forget(id) }

// Cible d'un nœud pour un rapport (null = rien à faire). p position courante, r rayon du tube, dirs = muscles que d'autres rapports
// du nœud demandent de quitter d'un côté précis (« hors » les laisse à ces rapports).
function cible(c, p, r, dirs) { let m = r + .0006, a = c.a;
  if (c.t === 'hors') { let s = [0, 0, 0], k = 0; for (let q of mesh(a[0]).parts) { if (dirs.has(q.id)) continue; let M = { parts: [q] }, n = near(M, p); if (n.d > m + .03) continue; let ins = inside(M, p);
      if (ins) { s = add(s, add(n.q, mul(unit(sub(n.q, p)), m))); k++ } else if (n.d < m) { s = add(s, add(n.q, mul(unit(sub(p, n.q)), m))); k++ } } return k ? mul(s, 1 / k) : null }
  if (c.t === 'sous' || c.t === 'sur') { let M = mesh(a[0]), u = mul(out(a[1], p), c.t === 'sous' ? 1 : -1), R = a[3] || .08;
    if (inside(M, p)) { let h = hits(M, p, mul(u, -1)); return h.length ? add(p, mul(u, -(Math.min(...h) + m))) : null }
    let h = hits(M, p, u).filter(t => t <= R); if (h.length) { let t = Math.min(...h); return t < m ? add(p, mul(u, t - m)) : null }
    let n = near(M, p); return n.d < .015 ? add(n.q, mul(u, -m)) : null }
  if (c.t === 'entre') { let Am = mesh(a[0]), B = mesh(a[1]), ia = inside(Am, p), ib = inside(B, p), na = near(Am, p), nb = near(B, p);
    if (ia && ib) return null;
    if (ia || ib) { let M = ia ? Am : B, o = ia ? nb : na, u = unit(sub(o.q, p)), h = hits(M, p, u); if (!h.length) { let n = ia ? na : nb; return add(n.q, mul(unit(sub(n.q, p)), m)) } return add(p, mul(u, Math.min(Math.min(...h) + m, Math.max(o.d, Math.min(...h))))) }
    // À côté des deux muscles plutôt qu'entre eux : va vers leur interstice (couple de points les plus proches, par projections alternées).
    let qa = na.q, qb = nb.q; if (dot(sub(qa, p), sub(qb, p)) >= .5 * na.d * nb.d) for (let k = 0; k < 3; k++) { qb = near(B, qa).q; qa = near(Am, qb).q }
    let mid = mul(add(qa, qb), .5); return len(sub(mid, p)) < .0005 ? null : mid }
  if (c.t === 'longe') { let n = near(mesh(a[0]), p), d = a[1] || .01; return n.d <= d * .85 ? null : add(n.q, mul(unit(sub(p, n.q)), Math.max(d * .7, m))) }
  if (c.t === 'cote') { let n = near(mesh(a[0]), p), R = a[2] || .03, k = ax(a[1]), e = sub(p, n.q), l = len(e); if (n.d > R * 1.3) return null; let along = dot(e, k); if (along > .15 * l && l > 0) return null;
    let v = add(sub(e, mul(k, along)), mul(k, Math.max(l, m) * .8)); return add(n.q, mul(unit(v), Math.max(l, m))) }
  if (c.t === 'dans') { let M = mesh(a[0]); if (inside(M, p)) return null; let n = near(M, p); return add(n.q, mul(unit(sub(n.q, p)), r + .001)) }
  if (c.t === 'repere') { let q = lm(a[0]), d = a[1] || .015, e = sub(p, q), l = len(e); let t = a[2] ? add(q, mul(unit(add(unit(e), mul(ax(a[2]), 1.5))), Math.min(l, d * .6))) : l > d * .7 ? add(q, mul(unit(e), d * .6)) : null; return t }
  if (c.t === 'milieu') { let A0 = lm(a[0]), u = sub(lm(a[1]), A0); if (a[4]) u = mul(ax(a[4]), dot(u, ax(a[4]))); let f = dot(sub(p, A0), u) / dot(u, u), f0 = a[2] ?? .3, f1 = a[3] ?? .7, g = Math.min(Math.max(f, f0 + .06), f1 - .06); return g === f ? null : add(p, mul(u, g - f)) }
  if (c.t === 'rejoint') { if (a[2]) return surAxe(a[0], p); let n = near(mesh(a[0]), p); return n.d <= (a[1] || .004) * .5 ? p : n.q }
  return null }

// Nœuds sur lesquels un rapport agit.
function actifs(rel, nodes) { let c = rel.chk, a = c.a, w = typeof rel.w === 'function' ? rel.w() : null, I = nodes.map((_, i) => i).filter(i => !w || w(nodes[i].p)), dist = (M, i) => near(mesh(M), cur(nodes[i])).d;
  if (c.t === 'milieu') { let A0 = lm(a[0]), u = sub(lm(a[1]), A0), l2 = dot(u, u); return I.filter(i => { let p = cur(nodes[i]), f = dot(sub(p, A0), u) / l2; return f > -.6 && f < 1.6 && len(sub(p, add(A0, mul(u, f)))) < .03 }) }
  if (c.t === 'repere' || c.t === 'rejoint') { let best = -1, bd = 1e9, q = c.t === 'repere' ? lm(a[0]) : null; for (let i of I) { let d = q ? len(sub(cur(nodes[i]), q)) : dist(a[0], i); d < bd && (bd = d, best = i) }
    if (best < 0) return []; if (c.t === 'rejoint') { let e = -1, ed = 1e9; for (let i of I) if (nodes[i].nb.length <= 1) { let d = dist(a[0], i); d < ed && (ed = d, e = i) } return [e >= 0 && ed <= bd + .015 ? e : best] } return [best, ...nodes[best].nb] }
  if (w) return I;
  if (c.t === 'entre') { let R = (a[2] || .02) * 1.5; return I.filter(i => dist(a[0], i) <= R && dist(a[1], i) <= R) }
  if (c.t === 'longe') { let R = Math.max((a[1] || .01) * 3, .02); return (a[2] || .7) >= .65 ? I : I.filter(i => dist(a[0], i) <= R) }
  if (c.t === 'cote') return I.filter(i => dist(a[0], i) <= (a[2] || .03));
  if (c.t === 'sous' || c.t === 'sur') return I.filter(i => dist(a[0], i) <= .015);
  if (c.t === 'dans') return I.filter(i => dist(a[0], i) <= .008);
  return I }

// Pas de pli : deux nœuds voisins ne s'écartent pas de plus de la moitié de leur distance (les nœuds de fix ne bougent pas).
function sansPli(nodes, fix) { for (let k = 0; k < 80; k++) { let bad = 0; for (let i = 0; i < nodes.length; i++) for (let j of nodes[i].nb) { if (j < i) continue; let e = sub(nodes[i].d, nodes[j].d), l = len(e), L = .5 * len(sub(nodes[i].p, nodes[j].p)); if (l <= L + 1e-5) continue; bad++;
    let c = mul(e, (1 - L / l) / 2); fix.has(i) || (nodes[i].d = sub(nodes[i].d, c)); fix.has(j) || (nodes[j].d = add(nodes[j].d, c)) } if (!bad) break } }
// Part de la structure qu'un rapport demande (son seuil), selon son type.
const part = c => c.t === 'entre' ? c.a[3] ?? .6 : c.t === 'sous' || c.t === 'sur' ? c.a[2] ?? .6 : c.t === 'longe' ? c.a[2] ?? .7 : c.t === 'cote' ? c.a[3] ?? .7 : c.t === 'dans' ? c.a[1] ?? .05 : c.t === 'repere' || c.t === 'milieu' ? 0 : 1;
// Replace une structure : chaque rapport tire les nœuds de sa fenêtre. Un rapport qui ne demande qu'une part de la structure
// (seuil < 60 %) n'agit que s'il ne tient pas, et sur les nœuds les plus faciles à amener ; ses autres nœuds gardent leur place.
// Les nœuds sans rapport suivent leurs voisins, avec extinction.
function resout(id, rels, o, pins) { let nodes = squelette(id), n = nodes.length, act = rels.map(r => { try { return actifs(r, nodes) } catch (e) { JOUR.push(id + ' : ' + e.message); return [] } });
  let faux = rels.map(r => { if (r.chk.t === 'rejoint' || part(r.chk) >= .6) return true; try { return r.chk(id, typeof r.w === 'function' ? r.w() : undefined).ok === false } catch (e) { return false } });
  let per = nodes.map(() => []), fix = new Set(); rels.forEach((r, k) => act[k].forEach(i => { r.chk.t === 'rejoint' && fix.add(i) }));
  let pres = new Set(fix), fq = [...fix].map(i => [i, 0]); for (let h = 0; h < fq.length; h++) { let [u, k] = fq[h]; if (k < 6) for (let v of nodes[u].nb) pres.has(v) || (pres.add(v), fq.push([v, k + 1])) }
  let pin = new Map(pins.filter(a => !pres.has(a.i)).map(a => [a.i, SK.get(a.to)[a.j]])); for (let i of pin.keys()) fix.add(i); // nœud -> nœud de l'autre structure, dont il prend le déplacement
  let dirs = nodes.map(() => new Set()); rels.forEach((r, k) => { let c = r.chk; if (!faux[k]) return; if (c.t === 'sous' || c.t === 'sur' || c.t === 'entre' || c.t === 'dans') for (let i of act[k]) for (let x of [].concat(c.a[0], c.t === 'entre' ? c.a[1] : [])) dirs[i].add(x) });
  rels.forEach((r, k) => { if (!faux[k]) return; let c = r.chk, L = act[k], f = part(c);
    if (f < .6 && L.length > 3 && c.t !== 'repere' && c.t !== 'milieu') { let cost = L.map(i => { let p = cur(nodes[i]), t; try { t = cible(c, p, nodes[i].r, dirs[i]) } catch (e) { t = null } return [i, t ? len(sub(t, p)) : 0] }).sort((a, b) => a[1] - b[1]); L = cost.slice(0, Math.ceil((f + .2) * L.length)).map(x => x[0]) }
    for (let i of L) per[i].push(c) });
  if (!per.some(L => L.length) && !pin.size) return { mx: 0, finir() { } };
  // Près d'une attache (rejoint), les autres rapports montent en puissance sur 5 nœuds : pas de coude au départ d'une branche.
  let hop = new Float32Array(n).fill(99), q = [...fix]; q.forEach(i => hop[i] = 0); for (let h = 0; h < q.length; h++) for (let j of nodes[q[h]].nb) hop[j] > hop[q[h]] + 1 && (hop[j] = hop[q[h]] + 1, q.push(j));
  // Tangente de la ligne en chaque nœud : glisser le long de la structure ne change pas son trajet, on ne garde que l'écart latéral.
  // Le lissage porte sur le changement de ce passage (inc), pas sur le déplacement déjà acquis (D0) : en reprise, les corrections
  // d'avant restent en place là où rien de nouveau ne tire.
  let D0 = nodes.map(N => N.d.slice()), inc = i => sub(nodes[i].d, D0[i]), mis = (i, e) => { nodes[i].d = add(D0[i], e) };
  let tan = nodes.map(N => N.nb.length === 2 ? unit(sub(nodes[N.nb[1]].p, nodes[N.nb[0]].p)) : null), lat = i => { let t = tan[i]; if (t && !fix.has(i)) { let e = inc(i); mis(i, sub(e, mul(t, dot(e, t)))) } };
  let libre = i => !per[i].length, moy = i => { let a = [0, 0, 0], L = nodes[i].nb; for (let j of L) a = add(a, inc(j)); return mul(a, 1 / L.length) };
  for (let it = 0; it < (o.iter || 30); it++) {
    for (let [i, M] of pin) nodes[i].d = M.d.slice();
    for (let i = 0; i < n; i++) { if (!per[i].length || pin.has(i)) continue; let N = nodes[i], p = cur(N), s = [0, 0, 0], k = 0, pt = null;
      // « hors » pèse moins que les rapports de position : là où deux muscles se touchent, le côté demandé l'emporte.
      for (let c of per[i]) { let t; try { t = cible(c, p, N.r, dirs[i]) } catch (e) { t = null } if (!t) continue; if (c.t === 'rejoint') pt = t; let w = c.t === 'hors' ? .35 : c.t === 'cote' ? 2 : 1; s = add(s, mul(sub(t, p), w)); k += w }
      if (pt) N.d = sub(pt, N.p); else if (k) { N.d = add(N.d, mul(s, .6 / k * Math.min(1, hop[i] / 5))); lat(i); let l = len(N.d), mxd = o.max || .03; l > mxd && (N.d = mul(N.d, mxd / l)) } }
    // Lissage : nœuds corrigés légèrement, nœuds libres entraînés par leurs voisins avec extinction (3 cm).
    for (let sw = 0; sw < 12; sw++) for (let i = 0; i < n; i++) { if (!nodes[i].nb.length || fix.has(i)) continue; let a = moy(i); mis(i, libre(i) ? mul(a, .991) : add(mul(inc(i), .8), mul(a, .2))) } }
  for (let sw = 0; sw < 150; sw++) for (let i = 0; i < n; i++) { if (!libre(i) || fix.has(i) || !nodes[i].nb.length) continue; mis(i, mul(moy(i), .991)) }
  let plis = () => sansPli(nodes, fix);
  plis(); let mx = 0; for (let N of nodes) mx = Math.max(mx, len(N.d));
  // Finition proposée à l'appelant : « hors » seul, à plein effet, sur les nœuds encore enfoncés sous la surface d'un muscle (là où deux
  // muscles se recouvrent, la ligne centrale restait 1 à 3 mm sous l'un d'eux). Ici le nœud peut glisser le long du trajet (une
  // extrémité prise dans le bord d'un muscle en sort par là). doux : sans toucher aux muscles qu'un autre rapport du nœud concerne.
  let finir = doux => { for (let it = 0; it < 6; it++) { for (let i = 0; i < n; i++) { if (fix.has(i)) continue; let N = nodes[i], p = cur(N); for (let c of per[i]) { if (c.t !== 'hors') continue; let t; try { t = cible(c, p, N.r, doux ? dirs[i] : new Set()) } catch (e) { t = null }
      if (t) { N.d = add(N.d, mul(sub(t, p), .8)); let l = len(N.d), mxd = o.max || .03; l > mxd && (N.d = mul(N.d, mxd / l)); p = cur(N) } } }
      // Un coup de lissage entre deux poussées : sans lui, des nœuds voisins poussés chacun de son côté dessinent des zigzags.
      for (let i = 0; i < n; i++) nodes[i].nb.length && !fix.has(i) && mis(i, add(mul(inc(i), .7), mul(moy(i), .3))) } plis() };
  return { mx, finir } }

// Attaches : extrémité d'une structure (nœud à un seul voisin) au contact d'une autre du même système (nerf, artère ou veine).
function attaches(ids) { let cell = new Map(), key = p => Math.floor(p[0] / .01) + ',' + Math.floor(p[1] / .01) + ',' + Math.floor(p[2] / .01), L = [];
  for (let id of ids) squelette(id).forEach((N, i) => { let k = key(N.p); cell.has(k) || cell.set(k, []); cell.get(k).push([id, i]) });
  for (let id of ids) squelette(id).forEach((N, i) => { if (N.nb.length > 1) return; let best = null, bd = 1e9, c = N.p.map(v => Math.floor(v / .01));
    for (let x = -1; x <= 1; x++) for (let y = -1; y <= 1; y++) for (let z = -1; z <= 1; z++) for (let [jd, j] of cell.get((c[0] + x) + ',' + (c[1] + y) + ',' + (c[2] + z)) || []) { if (jd === id || sysOf(st(jd)) !== sysOf(st(id))) continue; let M = SK.get(jd)[j], d = len(sub(M.p, N.p)) - M.r - N.r; d < bd && (bd = d, best = [jd, j]) }
    best && bd < .003 && L.push({ id, i, to: best[0], j: best[1] }) });
  return L }
// Fait suivre l'extrémité i de la structure id : ajoute la correction e en i, éteinte en 4 cm le long de la structure.
function suit(id, i, e) { let nodes = SK.get(id), g = new Map([[i, 0]]), q = [i]; for (let h = 0; h < q.length; h++) { let u = q[h]; if (g.get(u) >= 10) continue; for (let v of nodes[u].nb) g.has(v) || (g.set(v, g.get(u) + 1), q.push(v)) }
  for (let [u, k] of g) { let t = 1 - k / 10, w = t * t * (3 - 2 * t); nodes[u].d = add(nodes[u].d, mul(e, w)) } }

export async function trajets(o = {}) {
  cote('l'); let REL = await charge(), avant = await rapports({ filtre: o.filtre }), by = new Map();
  let tout = new Set(); for (let r of REL) { tout.add(r.id); if (o.filtre && !o.filtre.test(r.id + ' ' + r.txt)) continue; by.has(r.id) || by.set(r.id, []); by.get(r.id).push(r) }
  let rang = id => { let s = st(id); return s ? ['arteries', 'nervous', 'veins'].indexOf(sysOf(s)) : 9 }, liste = [...tout].filter(id => { let s = st(id); return s && s.chunk && VASC.test(sysOf(s)) }).sort((a, b) => rang(a) - rang(b)), ordre = liste.filter(id => by.has(id));
  let tous = A.S.filter(s => s.chunk && VASC.test(sysOf(s)) && !s.id.endsWith('.r') && s.box && s.box.max.y < 1.48).map(s => s.id.replace(/\.l$/, ''));
  let att = attaches(tous), moved = MOVED;
  // Attaches. Entre deux structures, le tronc est celle qui est la plus proche de l'axe du corps (moelle, cœur), la branche l'autre.
  // Une extrémité de structure de la liste reste accrochée à une structure de la liste déjà replacée, ou à son tronc hors liste (qui
  // ne bouge pas). Une branche hors liste suit la structure à laquelle son extrémité s'attache, de proche en proche.
  let rg = new Map(liste.map((id, k) => [id, k])), PX = new Map(), prox = id => { if (!PX.has(id)) { let s = 0, N = SK.get(id); for (let n of N) s += Math.hypot(n.p[0], n.p[1] - Math.min(1.45, Math.max(.9, n.p[1])), n.p[2] + .02); PX.set(id, s / N.length) } return PX.get(id) };
  for (let pass = 0; pass < (o.passes || 3); pass++) for (let [ki, id] of ordre.entries()) { let k = rg.get(id); window.TPROG = 'passe ' + (pass + 1) + ' : ' + (ki + 1) + '/' + ordre.length + ' ' + id; await new Promise(r => setTimeout(r));
        let oks = () => by.get(id).map(r => { try { return !!r.chk(id, typeof r.w === 'function' ? r.w() : undefined).ok } catch (e) { return false } }), nb = L => L.filter(Boolean).length, sauve = () => squelette(id).map(N => N.d.slice()), remet = D => { squelette(id).forEach((N, i) => N.d = D[i]); applique(id) };
    let o0 = oks(), d0 = sauve(), R = resout(id, by.get(id), o, att.filter(a => a.id === id && (rg.has(a.to) ? rg.get(a.to) < k : prox(a.to) < prox(id)))); if (R.mx > 2e-4 || moved.has(id)) { applique(id); moved.add(id) }
    // Refusé : moins de rapports tenus, ou autant mais l'un de ceux qui tenaient est perdu (pas d'échange d'un rapport contre un autre,
    // sauf pour rattacher une branche à son tronc : la continuité passe d'abord, le rapport perdu se regagne au passage suivant).
    let o1 = oks(), perdus = o0.map((v, i) => v && !o1[i] ? by.get(id)[i].txt.slice(0, 40) : 0).filter(Boolean), rattache = o1.some((v, i) => v && !o0[i] && by.get(id)[i].chk.t === 'rejoint'); if (nb(o1) < nb(o0) || (perdus.length && nb(o1) === nb(o0) && !rattache)) { remet(d0); o1 = o0; JOUR.push('passe ' + (pass + 1) + ' : ' + id + ' reprend sa place (perdrait : ' + perdus.join(' ; ') + ')') }
    if (moved.has(id) || o1.some(v => !v)) for (let doux of [0, 1]) { let d1 = sauve(); R.finir(doux); applique(id); moved.add(id); let o2 = oks(); if (o1.some((v, i) => v && !o2[i])) remet(d1); else { o1 = o2; break } }
    nb(o1) !== nb(o0) && JOUR.push('passe ' + (pass + 1) + ' : ' + id + ' ' + nb(o0) + ' -> ' + nb(o1) + ' sur ' + o0.length);
    let q = [id], seen = new Set(q); for (let h = 0; h < q.length && h < 200; h++) for (let a of att) { if (a.to !== q[h] || by.has(a.id) || prox(a.id) <= prox(a.to)) continue;
      let e = sub(SK.get(a.to)[a.j].d, SK.get(a.id)[a.i].d); if (len(e) < 2e-4) continue; suit(a.id, a.i, e); applique(a.id); moved.add(a.id); seen.has(a.id) || (seen.add(a.id), q.push(a.id)) } }
  for (let id of moved) if (!tout.has(id)) { sansPli(SK.get(id), new Set(att.filter(a => a.id === id).map(a => a.i))); applique(id) }
  let apres = await rapports({ filtre: o.filtre });
  let bilan = avant.map((r, i) => ({ structure: r.structure, rapport: r.rapport, avant: r.ok, apres: apres[i].ok, mesure: apres[i].mesure, mesureAvant: r.mesure }));
  return { bilan, ok: [avant.filter(r => r.ok).length, apres.filter(r => r.ok).length, apres.length], deplacees: moved.size, journal: JOUR };
}
// Repart des trajets déjà enregistrés (page ouverte avec ?brut) : chaque nœud reprend le déplacement de data/trajets.json, comme le
// fait app.js pour les sommets. Ensuite trajets({ filtre: /^(Sciatic nerve|Pudendal nerve) / }) ne retravaille que ces structures.
export async function reprendre() { cote('l'); await charge(); let j = await (await fetch('data/trajets.json', { cache: 'reload' })).json();
  for (let id in j) { if (!st(id) || !st(id).chunk) continue; let S = j[id].map(v => v / 1e4), n = S.length / 6;
    for (let N of squelette(id)) { let a = 0, b = -1, da = 1e9, db = 1e9; for (let k = 0; k < n; k++) { let d = (S[k * 6] - N.p[0]) ** 2 + (S[k * 6 + 1] - N.p[1]) ** 2 + (S[k * 6 + 2] - N.p[2]) ** 2; d < da ? (b = a, db = da, a = k, da = d) : d < db && (b = k, db = d) }
      let wa = 1 / (da + 1e-8), wb = b < 0 ? 0 : 1 / (db + 1e-8); b < 0 && (b = a); N.d = [3, 4, 5].map(c => (wa * S[a * 6 + c] + wb * S[b * 6 + c]) / (wa + wb)) }
    applique(id); MOVED.add(id) } return MOVED.size }
// data/trajets.json : { nom: [x, y, z, dx, dy, dz, ...] } en dixièmes de millimètre, côté gauche ; nœuds déplacés de plus de 0,2 mm
// et leurs voisins (les autres valent zéro : un nœud fixe tous les 2 cm suffit à tenir le reste en place).
export function donnees() { let j = {}; for (let id of MOVED) { let nodes = SK.get(id); let keep = new Set(); nodes.forEach((N, i) => { if (len(N.d) > 2e-4) { keep.add(i); N.nb.forEach(k => keep.add(k)) } else i % 5 === 0 && keep.add(i) });
    let L = []; for (let i of [...keep].sort((a, b) => a - b)) { let N = nodes[i], d = len(N.d) > 2e-4 ? N.d : [0, 0, 0]; L.push(...N.p.map(v => Math.round(v * 1e4)), ...d.map(v => Math.round(v * 1e4))) } L.some((v, i) => i % 6 > 2 && v) && (j[id] = L) }
  return j }
export function telecharger() { let a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(donnees())], { type: 'application/json' })); a.download = 'trajets.json'; a.click() }
export { squelette, SK, ORIG, attaches, applique };
