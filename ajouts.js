// Added structures: nerves, vessels, muscles and sheets that the 3D models lack, described by a few points in data/ajouts.json (sources,
// format and tools: outils/ajouts/LISEZMOI.md). Pure functions, no three.js and no DOM: app.js (section « Added structures ») builds the
// meshes with them when a layer loads, and the tools of outils/ (ajouts*.mjs) run the same code in Node, so what is measured is what is
// shown. The data are in millimetres, the meshes in metres; x > 0 = left of the subject, y up, z > 0 = front.

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]],
  dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
  cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]],
  len = (a) => Math.hypot(a[0], a[1], a[2]),
  unit = (a) => {
    let l = len(a) || 1;
    return [a[0] / l, a[1] / l, a[2] / l];
  },
  along = (a, d, k) => [a[0] + d[0] * k, a[1] + d[1] * k, a[2] + d[2] * k],
  // Component of a across t, unit length.
  across = (a, t) => unit(along(a, t, -dot(a, t))),
  smooth = (a, b, x) => {
    let t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
  };

// Appends the additions to the index (names, groups, structs), always at the end: the existing indices are used by the landmarks, the
// courses and the groups. Returns Map(struct index -> { a: addition, side: 0 | 1 | 2 }).
export function mergeIndex(index, file) {
  let known = new Map(index.names.map((n, k) => [n[0], k])),
    name = (en, ...more) => {
      if (!known.has(en)) known.set(en, index.names.push([en, ...more]) - 1);
      return known.get(en);
    },
    group = (en) => (known.has(en) ? index.groups.findIndex((g) => g[0] === known.get(en)) : -1),
    added = new Map();
  for (let g of file.groupes || []) if (group(g.id) < 0) index.groups.push([name(g.id, g.fr, g.la || ""), group(g.groupe)]);
  for (let a of file.ajouts) {
    let sys = index.systems.findIndex((s) => s.key === a.couche),
      n = name(a.id, a.fr, a.la || "", ...(a.alias || []));
    if (sys < 0) continue;
    for (let side of { m: [0], g: [1], d: [2] }[a.cote] || [1, 2]) {
      added.set(index.structs.length, { a, side });
      index.structs.push([a.id + ["", ".l", ".r"][side], n, side, sys, group(a.groupe)]);
      index.systems[sys].n++;
    }
  }
  return added;
}

// Shapes of one side of an addition. The right side is the mirror of the left (x -> -x), with the corrections of a.droite: points
// { "shape.point": [x, y, z, ...] } replaced one by one (what follows z is kept from the left when it is left out), or formes, all of them.
export function sideShapes(a, side) {
  if (side !== 2 || a.cote === "d") return a.formes;
  let d = a.droite || {};
  if (d.formes) return d.formes;
  let pt = (p, key) => {
    let m = p.slice();
    m[0] = -m[0];
    if (m.length > 5) m[5] = -m[5];
    let c = d.points && d.points[key];
    return c ? [...c, ...m.slice(c.length)] : m;
  };
  return a.formes.map((f, k) => {
    let o = { ...f };
    for (let t of ["tube", "fuseau"]) if (f[t]) o[t] = f[t].map((p, i) => pt(p, k + "." + i));
    if (f.nappe) o.nappe = f.nappe.map((c, j) => c.map((p, i) => pt(p, k + "." + j + "." + i)));
    return o;
  });
}

// Smooth line through the points: centripetal Catmull-Rom for x, y, z (no loop nor overshoot when the points are unevenly spaced), monotone
// cubic for what follows (radius, half-width, half-thickness: never above nor below the given values). One sample every `step` mm.
// Returns [{ p, q: [extras], s: length from the start, k: point index + fraction }].
export function line(P, step = 1) {
  P = P.filter((p, i) => !i || len(sub(p, P[i - 1])) > 1e-6);
  let n = P.length;
  if (n < 2) return P.map((p) => ({ p: p.slice(0, 3), q: p.slice(3, 5), s: 0, k: 0 }));
  let T = [0];
  for (let i = 1; i < n; i++) T.push(T[i - 1] + Math.sqrt(len(sub(P[i], P[i - 1]))));
  let m = Math.min(2, Math.min(...P.map((p) => p.length)) - 3),
    sl = (c, i) => (P[i + 1][c] - P[i][c]) / (T[i + 1] - T[i]),
    // Derivative at point i of component c.
    der = (c, i) => {
      if (!i) return sl(c, 0);
      if (i === n - 1) return sl(c, n - 2);
      let a = sl(c, i - 1),
        b = sl(c, i),
        u = T[i] - T[i - 1],
        v = T[i + 1] - T[i];
      if (c < 3) return (a * v + b * u) / (u + v);
      return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
    },
    D = P.map((_, i) => Array.from({ length: 3 + m }, (_, c) => der(c, i))),
    L = [];
  for (let i = 0; i < n - 1; i++) {
    let h = T[i + 1] - T[i],
      N = Math.max(2, Math.ceil(len(sub(P[i + 1], P[i])) / step));
    for (let j = i ? 1 : 0; j <= N; j++) {
      let t = j / N,
        t2 = t * t,
        t3 = t2 * t,
        v = D[i].map((_, c) => (2 * t3 - 3 * t2 + 1) * P[i][c] + (t3 - 2 * t2 + t) * h * D[i][c] + (3 * t2 - 2 * t3) * P[i + 1][c] + (t3 - t2) * h * D[i + 1][c]),
        p = v.slice(0, 3),
        b = L[L.length - 1];
      L.push({ p, q: v.slice(3), s: b ? b.s + len(sub(p, b.p)) : 0, k: i + t });
    }
  }
  return L;
}

// Keeps the samples a mesh needs: a ring where the line has turned, where the section has changed, or after a given length. bend: less than 1,
// more rings in the bends only.
function thin(L, lite, fin = 1, bend = 1) {
  let turn = Math.cos(((lite ? 14 : 8) * fin * bend * Math.PI) / 180),
    K = [0],
    dir = (i) => unit(sub(L[Math.min(L.length - 1, i + 1)].p, L[Math.max(0, i - 1)].p)),
    d0 = dir(0);
  for (let i = 1; i < L.length - 1; i++) {
    let a = L[K[K.length - 1]],
      b = L[i],
      d = dir(i),
      r = Math.max(...b.q);
    if (dot(d, d0) < turn || b.s - a.s > Math.max(lite ? 9 : 5, r * (lite ? 1.2 : 0.8)) * fin || b.q.some((v, c) => Math.abs(v - a.q[c]) > 0.12 * r)) {
      K.push(i);
      d0 = d;
    }
  }
  K.push(L.length - 1);
  return K;
}

// Closed solid of revolution-like rings around a line: tube (section = circle, q = [r]) or fuseau (section = ellipse, q = [half-width,
// half-thickness], the direction of the width given at some of the points and interpolated between them, then its curvature). The ends are rounded, 2 mm deep
// at most. Fibres run from ring to ring; a round section is flagged by a negative amplitude (see fibRd in app.js).
function rings(f, lite) {
  let P = f.tube || f.fuseau,
    L = line(P.map((p) => (p[3] == null ? [...p.slice(0, 3), f.r || 1] : p))),
    K = thin(L, lite, f.rond ? (lite ? 0.85 : 0.6) : 1, f.rond && lite ? 0.65 : 1),
    given = P.map((p) => (p.length > 5 ? p.slice(5, 8) : null)),
    has = given.map((g, i) => (g ? i : -1)).filter((i) => i >= 0),
    N = null,
    widthAt = (k) => {
      let a = has.filter((i) => i <= k).pop(),
        b = has.find((i) => i >= k);
      if (a == null) return given[b];
      if (b == null || a === b) return given[a];
      let u = unit(given[a]),
        v = unit(given[b]),
        t = (k - a) / (b - a),
        s = dot(u, v) < 0 ? -t : t;
      return [0, 1, 2].map((c) => u[c] * (1 - t) + v[c] * s);
    },
    // Curvature of the section across its width (1/mm), towards cross(line, width): a flat nerve hugs the artery it lies on.
    bendAt = (k) => {
      let a = Math.floor(k),
        c = (i) => P[Math.min(P.length - 1, i)][8] || 0;
      return c(a) + (c(a + 1) - c(a)) * (k - a);
    },
    F = K.map((i) => {
      let t = unit(sub(L[Math.min(L.length - 1, i + 1)].p, L[Math.max(0, i - 1)].p));
      let raw = across(has.length ? widthAt(L[i].k) : N || (Math.abs(t[0]) < 0.8 ? [1, 0, 0] : [0, 0, 1]), t);
      // A width has no sense of direction: keep the one of the previous ring, or the surface would twist by half a turn.
      N = N && dot(raw, N) < 0 ? along([0, 0, 0], raw, -1) : raw;
      let l = L[i].q[0],
        e = L[i].q[1] ?? l;
      return { p: L[i].p, t, w: N, h: cross(t, N), l, e, b: along([0, 0, 0], cross(t, raw), bendAt(L[i].k)), f: L[i].s / L[L.length - 1].s };
    }),
    big = Math.max(...F.map((r) => r.l)),
    nu = Math.round(f.rond ? (lite ? 5 + 2 * Math.sqrt(big) : 7 + 5 * Math.sqrt(big)) : lite ? 4 + 2 * Math.sqrt(big) : 5 + 3 * Math.sqrt(big)),
    A = F[0],
    B = F[F.length - 1],
    cap = (r, sg, k) => ({ ...r, p: along(r.p, r.t, sg * Math.min(r.e, r.l, 2) * k), l: r.l * k, e: r.e * k });
  F = [cap(A, -1, Math.SQRT1_2), ...F, cap(B, 1, Math.SQRT1_2)];
  let R = F.reduce((s, r) => s + Math.sqrt(r.l * r.e), 0) / F.length / 1e3,
    pos = [],
    fib = [],
    apw = [],
    idx = [],
    [ta, tb] = f.tendon || [0, 0],
    put = (p, c, s, k) => {
      pos.push(...p);
      fib.push(R, R * c, R * s, -0.2);
      apw.push(Math.max(ta ? 1 - smooth(ta * 0.5, ta * 1.5, k) : 0, tb ? smooth(1 - tb * 1.5, 1 - tb * 0.5, k) : 0));
    };
  for (let r of F)
    for (let i = 0; i < nu; i++) {
      let a = (i / nu) * 2 * Math.PI,
        c = Math.cos(a),
        s = Math.sin(a);
      put(along(along(along(r.p, r.w, r.l * c), r.h, r.e * s), r.b, (r.l * c) ** 2), c, s, r.f);
    }
  let n = F.length,
    tip = n * nu;
  put(along(A.p, A.t, -Math.min(A.e, A.l, 2)), 1, 0, 0);
  put(along(B.p, B.t, Math.min(B.e, B.l, 2)), 1, 0, 1);
  for (let i = 0; i < nu; i++) {
    let j = (i + 1) % nu;
    idx.push(tip, j, i, tip + 1, (n - 1) * nu + i, (n - 1) * nu + j);
    for (let k = 0; k < n - 1; k++) {
      let a = k * nu;
      idx.push(a + i, a + j, a + nu + i, a + j, a + nu + j, a + nu + i);
    }
  }
  return { pos, idx, nor: normals(pos, idx), fib, apw };
}

// Sheet through two or more contours (polylines, any number of points each; f.boucle: each contour is a closed loop, the sheet is a bag),
// f.ep mm thick (1 by default), closed all around. Fibres run from the first contour to the last, or along the contours (f.fibres "long").
function sheet(f, lite) {
  let M = middle(f, lite ? 7 : 4),
    { nu, nv } = M,
    loop = !!f.boucle,
    at = (j, i) => M.p[Math.min(nv - 1, Math.max(0, j)) * nu + (loop ? (i + nu) % nu : Math.min(nu - 1, Math.max(0, i)))],
    pos = [],
    nor = [],
    fib = [],
    apw = [],
    idx = [],
    [ta, tb] = f.tendon || [0, 0],
    long = f.fibres === "long";
  for (let sg of [1, -1])
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        // Where the sheet narrows to a point, the direction along the contour is that of the next row.
        let du = sub(at(j, i + 1), at(j, i - 1)),
          j2 = j + (j ? -1 : 1),
          n = unit(cross(len(du) > 1e-6 ? du : sub(at(j2, i + 1), at(j2, i - 1)), sub(at(j + 1, i), at(j - 1, i)))),
          k = long ? i / (nu - 1) : j / (nv - 1),
          u = (M.w * i) / (nu - 1) / 1e3,
          v = (M.h * j) / (nv - 1) / 1e3;
        pos.push(...along(at(j, i), n, (sg * (f.ep || 1)) / 2));
        nor.push(n[0] * sg, n[1] * sg, n[2] * sg);
        fib.push(long ? u : v, long ? v : u, 0, 0.2);
        apw.push(Math.max(ta ? 1 - smooth(ta * 0.5, ta * 1.5, k) : 0, tb ? smooth(1 - tb * 1.5, 1 - tb * 0.5, k) : 0));
      }
  let o = nu * nv,
    quad = (a, b, c, d) => idx.push(a, b, c, b, d, c),
    nx = loop ? nu : nu - 1;
  for (let j = 0; j < nv - 1; j++)
    for (let i = 0; i < nx; i++) {
      let a = j * nu + i,
        b = j * nu + ((i + 1) % nu);
      quad(a, b, a + nu, b + nu);
      quad(o + b, o + a, o + b + nu, o + a + nu);
    }
  for (let i = 0; i < nx; i++) {
    let j = (i + 1) % nu,
      e = (nv - 1) * nu;
    quad(o + i, o + j, i, j);
    quad(e + i, e + j, o + e + i, o + e + j);
  }
  if (!loop)
    for (let j = 0; j < nv - 1; j++) {
      let a = j * nu,
        b = a + nu - 1;
      quad(o + a, a, o + a + nu, a + nu);
      quad(b, o + b, b + nu, o + b + nu);
    }
  return { pos, idx, nor, fib, apw };
}
// Middle surface of a sheet: grid of nu x nv points about `step` mm apart, w wide (along the contours) and h high (mean lengths, mm).
export function middle(f, step = 4) {
  let C = f.nappe.map((c) => line(f.boucle ? [...c, c[0]] : c)),
    size = (L) => L[L.length - 1].s,
    n = (l, m) => Math.min(60, Math.max(m, Math.ceil(l / step) + 1)),
    w = C.reduce((s, L) => s + size(L), 0) / C.length,
    nu = n(w, 3) + (f.boucle ? 5 : 0),
    pick = (L, t) => {
      let s = t * size(L),
        i = L.findIndex((x) => x.s >= s - 1e-9);
      if (i <= 0) return L[i < 0 ? L.length - 1 : 0].p;
      let a = L[i - 1],
        b = L[i],
        k = (s - a.s) / (b.s - a.s || 1);
      return [0, 1, 2].map((c) => a.p[c] + (b.p[c] - a.p[c]) * k);
    },
    U = Array.from({ length: nu }, (_, i) => line(C.map((L) => pick(L, i / (f.boucle ? nu : nu - 1))))),
    h = U.reduce((s, L) => s + size(L), 0) / nu,
    nv = n(h, Math.max(2, C.length)),
    p = [];
  for (let j = 0; j < nv; j++) for (let L of U) p.push(pick(L, j / (nv - 1)));
  return { p, nu, nv, w, h };
}
function normals(pos, idx) {
  let n = new Array(pos.length).fill(0),
    v = (i) => [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
  for (let t = 0; t < idx.length; t += 3) {
    let a = v(idx[t]),
      c = cross(sub(v(idx[t + 1]), a), sub(v(idx[t + 2]), a));
    for (let k = 0; k < 3; k++) for (let j = 0; j < 3; j++) n[idx[t + k] * 3 + j] += c[j];
  }
  for (let i = 0; i < n.length; i += 3) {
    let u = unit([n[i], n[i + 1], n[i + 2]]);
    n[i] = u[0];
    n[i + 1] = u[1];
    n[i + 2] = u[2];
  }
  return n;
}

// Mesh of one side of an addition, all its shapes together: { pos (m), nor, idx, fib, apw } as typed arrays.
export function buildMesh(a, side, lite) {
  let G = sideShapes(a, side).map((f) => (f.nappe ? sheet(f, lite) : rings(f, lite))),
    idx = [],
    o = 0,
    all = (k) => Float32Array.from(G.flatMap((g) => g[k]));
  for (let g of G) {
    for (let i of g.idx) idx.push(i + o);
    o += g.pos.length / 3;
  }
  return { pos: all("pos").map((v) => v / 1e3), nor: all("nor"), idx: Uint32Array.from(idx), fib: all("fib"), apw: all("apw") };
}
