// Allège un maillage : retire des sommets un par un, en commençant par ceux qui changent le moins la surface (erreur quadrique de Garland et
// Heckbert). Un sommet retiré est fondu dans un voisin : ceux qui restent gardent leur place et leur normale, donc aucun nombre nouveau.
// Utilisé par modeles.mjs pour les couches lourdes sans version légère.
//   alleger({ pos, nor, idx }, { erreur, part }) → { garde, idx } : sommets gardés (numéros d'origine) et triangles, renumérotés.
//   erreur : distance permise à la surface d'origine, dans l'unité de pos ; part : fraction des triangles sous laquelle ne pas descendre.
export function alleger({ pos, nor, idx }, { erreur, part }) {
  const n = pos.length / 3, nt = idx.length / 3, T = Int32Array.from(idx), vivant = new Uint8Array(nt).fill(1), tour = new Uint32Array(n), Q = new Float64Array(n * 10);
  const tris = Array.from({ length: n }, () => []);
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) tris[T[t * 3 + k]].push(t);
  const p = (v, k) => pos[v * 3 + k];
  const normale = (a, b, c, o) => {
    const ux = p(b, 0) - p(a, 0), uy = p(b, 1) - p(a, 1), uz = p(b, 2) - p(a, 2), vx = p(c, 0) - p(a, 0), vy = p(c, 1) - p(a, 1), vz = p(c, 2) - p(a, 2);
    o[0] = uy * vz - uz * vy;
    o[1] = uz * vx - ux * vz;
    o[2] = ux * vy - uy * vx;
    return Math.hypot(o[0], o[1], o[2]);
  };
  // Plan (unitaire) ajouté à la quadrique d'un sommet : x² xy xz xd y² yz yd z² zd d².
  const plan = (v, x, y, z, d, w) => [x * x, x * y, x * z, x * d, y * y, y * z, y * d, z * z, z * d, d * d].forEach((q, k) => (Q[v * 10 + k] += q * w));
  const A = [0, 0, 0], B = [0, 0, 0], aretes = new Map();
  for (let t = 0; t < nt; t++) {
    const [a, b, c] = T.subarray(t * 3, t * 3 + 3), l = normale(a, b, c, A);
    if (l) {
      const [x, y, z] = A.map((q) => q / l), d = -(x * p(a, 0) + y * p(a, 1) + z * p(a, 2));
      for (const v of [a, b, c]) plan(v, x, y, z, d, l);
    }
    for (const [u, v] of [[a, b], [b, c], [c, a]]) aretes.set(u < v ? u * n + v : v * n + u, (aretes.get(u < v ? u * n + v : v * n + u) || 0) + 1);
  }
  // Un bord ouvert ne bouge pas : ses sommets restent.
  const fixe = new Uint8Array(n);
  for (const [e, k] of aretes) if (k !== 2) (fixe[Math.floor(e / n)] = 1), (fixe[e % n] = 1);
  // Erreur (carré de distance moyen) du sommet u s'il prend la place de v.
  const cout = (u, v) => {
    const [x, y, z] = [p(v, 0), p(v, 1), p(v, 2)], q = (k) => Q[u * 10 + k] + Q[v * 10 + k], w = q(0) + q(4) + q(7);
    const e = q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9);
    return Math.max(0, w ? e / w : 0);
  };
  const tas = [], plus = (x) => {
    let i = tas.push(x) - 1;
    for (let q; i && tas[(q = (i - 1) >> 1)][0] > x[0]; i = q) tas[i] = tas[q];
    tas[i] = x;
  }, moins = () => {
    const haut = tas[0], x = tas.pop();
    if (tas.length) {
      let i = 0;
      for (let k; (k = i * 2 + 1) < tas.length; i = k) {
        if (k + 1 < tas.length && tas[k + 1][0] < tas[k][0]) k++;
        if (tas[k][0] >= x[0]) break;
        tas[i] = tas[k];
      }
      tas[i] = x;
    }
    return haut;
  };
  const voisins = (u) => new Set(tris[u].flatMap((t) => (vivant[t] ? [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]] : [])).filter((v) => v !== u));
  const proposer = (u) => {
    if (fixe[u]) return;
    let best = Infinity, but = -1;
    for (const v of voisins(u)) {
      const c = cout(u, v), dot = nor[u * 3] * nor[v * 3] + nor[u * 3 + 1] * nor[v * 3 + 1] + nor[u * 3 + 2] * nor[v * 3 + 2];
      if (dot > 0.5 && c < best) (best = c), (but = v);
    }
    if (but >= 0 && best <= erreur * erreur) plus([best, u, but, tour[u], tour[but]]);
  };
  for (let u = 0; u < n; u++) proposer(u);
  let reste = nt;
  while (tas.length && reste > nt * part) {
    const [, u, v, a, b] = moins();
    if (tour[u] !== a || tour[v] !== b) {
      if (tour[u] === a && tour[u] !== 0xffffffff) proposer(u);
      continue;
    }
    const Vu = voisins(u), Vv = voisins(v), communs = [...Vu].filter((x) => Vv.has(x)).length;
    if (communs !== 2) continue; // la surface se pincerait
    let bon = true;
    for (const t of tris[u]) {
      if (!vivant[t]) continue;
      const q = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]];
      if (q.includes(v)) continue;
      const l0 = normale(...q, A), l1 = normale(...q.map((x) => (x === u ? v : x)), B);
      if (!l1 || A[0] * B[0] + A[1] * B[1] + A[2] * B[2] < 0.5 * l0 * l1) {
        bon = false;
        break;
      }
    }
    if (!bon) continue;
    for (const t of tris[u]) {
      if (!vivant[t]) continue;
      const q = T.subarray(t * 3, t * 3 + 3);
      if (q.includes(v)) (vivant[t] = 0), reste--;
      else (q[q.indexOf(u)] = v), tris[v].push(t);
    }
    tris[u] = [];
    tris[v] = tris[v].filter((t) => vivant[t]);
    for (let k = 0; k < 10; k++) Q[v * 10 + k] += Q[u * 10 + k];
    tour[u] = 0xffffffff;
    tour[v]++;
    proposer(v);
    for (const x of voisins(v)) proposer(x);
  }
  return ranger(T.filter((_, k) => vivant[(k / 3) | 0]), n);
}

// Triangles mis à la suite, chacun sur l'arête (p1 p2) du précédent, et sommets numérotés dans l'ordre où ils sont cités : ce que le codeur de
// modeles.mjs écrit en le moins d'octets. Un triangle garde son sens. garde : anciens numéros des sommets.
function ranger(idx, n) {
  const nt = idx.length / 3, arete = new Map(), pris = new Uint8Array(nt), vu = new Uint8Array(n), ordre = [], pile = [];
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) arete.set(idx[t * 3 + k] * n + idx[t * 3 + ((k + 1) % 3)], t);
  // Triangle libre de l'autre côté de l'arête a → b, et son troisième sommet.
  const face = (a, b) => {
    const t = arete.get(b * n + a);
    return t === undefined || pris[t] ? null : [t, [0, 1, 2].map((k) => idx[t * 3 + k]).find((v) => v !== a && v !== b)];
  };
  const mettre = (t, tri) => {
    pris[t] = 1;
    ordre.push(tri);
    tri.forEach((v) => (vu[v] = 1));
  };
  for (let depart = 0; depart < nt; depart++) {
    if (pris[depart]) continue;
    pile.push([depart, idx[depart * 3], idx[depart * 3 + 1], idx[depart * 3 + 2]]);
    while (pile.length) {
      const [t0, a, b, c] = pile.pop();
      if (pris[t0]) continue;
      mettre(t0, [a, b, c]);
      for (let p1 = b, p2 = c, autre = face(c, a), f; (f = face(p1, p2)); ) {
        if (autre) pile.push([autre[0], a, c, autre[1]]), (autre = null);
        const [t, x] = f, g = face(p1, x), d = face(x, p2);
        // Un côté libre des deux : le prendre. Les deux : finir l'éventail du sommet le plus entouré, garder l'autre pour plus tard.
        const droite = d && (!g || (vu[d[1]] && !vu[g[1]]));
        mettre(t, droite ? [p1, x, p2] : [p2, p1, x]);
        if (g && d) droite ? pile.push([g[0], x, p1, g[1]]) : pile.push([d[0], p2, x, d[1]]);
        if (droite) p1 = x;
        else p2 = x;
      }
    }
  }
  const neuf = new Int32Array(n).fill(-1), garde = [];
  for (const v of ordre.flat()) if (neuf[v] < 0) (neuf[v] = garde.length), garde.push(v);
  return { garde: Uint32Array.from(garde), idx: Uint32Array.from(ordre.flat(), (v) => neuf[v]) };
}
