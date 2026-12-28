// ---- Geometry work of the atlas without page nor three.js: assembly of a chunk, muscle fibres, anatomical fixes, generated fascias, tendon
// weights. app.js hands each piece to a pool of workers (ouvriers.js), which run this same file; where workers fail it runs here, in the
// page. A job only sees the arrays it is given: app.js keeps the structures, the order of the fixes and the drawing.
import * as moteur from "./moteur.js";

// The few vector operations the fibres need, computed as three.js does.
class Vector3 {
  constructor(x = 0, y = 0, z = 0) {
    this.set(x, y, z);
  }
  set(x, y, z) {
    this.x = x;
    this.y = y;
    this.z = z;
    return this;
  }
  clone() {
    return new Vector3(this.x, this.y, this.z);
  }
  copy(v) {
    return this.set(v.x, v.y, v.z);
  }
  sub(v) {
    return this.set(this.x - v.x, this.y - v.y, this.z - v.z);
  }
  multiplyScalar(k) {
    return this.set(this.x * k, this.y * k, this.z * k);
  }
  addScaledVector(v, k) {
    return this.set(this.x + v.x * k, this.y + v.y * k, this.z + v.z * k);
  }
  negate() {
    return this.set(-this.x, -this.y, -this.z);
  }
  dot(v) {
    return this.x * v.x + this.y * v.y + this.z * v.z;
  }
  lengthSq() {
    return this.dot(this);
  }
  normalize() {
    return this.multiplyScalar(1 / (Math.sqrt(this.lengthSq()) || 1));
  }
  crossVectors(a, b) {
    return this.set(a.y * b.z - a.z * b.y, a.z * b.x - a.x * b.z, a.x * b.y - a.y * b.x);
  }
  distanceToSquared(v) {
    let x = this.x - v.x,
      y = this.y - v.y,
      z = this.z - v.z;
    return x * x + y * y + z * z;
  }
  distanceTo(v) {
    return Math.sqrt(this.distanceToSquared(v));
  }
}
var smoothstep = (x, a, b) => {
  if (x <= a) return 0;
  if (x >= b) return 1;
  x = (x - a) / (b - a);
  return x * x * (3 - 2 * x);
};

// ---- Muscle fibre field (fib attribute): directions, round and flat muscles.
// Fibres set by hand where the data below gets them wrong (left side; x is mirrored on the right). Three numbers: their direction. A fourth
// one: the point they converge on. Abdominal wall (sheets wrapping the trunk, no narrow end): external oblique down and medially, internal
// oblique up and medially, transversus horizontal. Latissimus dorsi: its insertion surface in the data is the slip on the scapula, not
// the humerus.
var fDir = {
  "External abdominal oblique muscle": [-0.6, -0.75, 0.25],
  "Internal abdominal oblique muscle": [-0.6, 0.75, 0.25],
  "Transversus abdominis muscle": [-1, 0, 0.3],
  "Latissimus dorsi muscle": [0.19, 1.36, 0, 1],
  Platysma: [0.35, -1, 0.1],
};
// Fibre coordinates t of the vertices e..n of muscle id at the places i. attach: its attachment surfaces (fibAt in app.js).
function PS(i, t, e, n, id, attach) {
  let s = Math.max(1, Math.floor((n - e) / 2e3)),
    r = 0,
    o = 0,
    a = 0,
    c = 0;
  for (let d = e; d < n; d += s) {
    o += i[d * 3];
    a += i[d * 3 + 1];
    c += i[d * 3 + 2];
    r++;
  }
  o /= r;
  a /= r;
  c /= r;
  let l = [0, 0, 0, 0, 0, 0];
  for (let d = e; d < n; d += s) {
    let g = i[d * 3] - o,
      _ = i[d * 3 + 1] - a,
      m = i[d * 3 + 2] - c;
    l[0] += g * g;
    l[1] += g * _;
    l[2] += g * m;
    l[3] += _ * _;
    l[4] += _ * m;
    l[5] += m * m;
  }
  let mul = (v) => v.set(l[0] * v.x + l[1] * v.y + l[2] * v.z, l[1] * v.x + l[3] * v.y + l[4] * v.z, l[2] * v.x + l[4] * v.y + l[5] * v.z),
    u = new Vector3(/\.r$/.test(id || "") ? -0.3 : 0.3, 1, 0.2).normalize();
  for (let d = 0; d < 40; d++) {
    if ((mul(u), !u.lengthSq())) {
      u.set(0, 1, 0);
      break;
    }
    u.normalize();
  }
  let w2 = new Vector3().crossVectors(u, Math.abs(u.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0)).normalize();
  for (let d = 0; d < 40; d++) {
    mul(w2);
    w2.addScaledVector(u, -w2.dot(u));
    if (!w2.lengthSq()) break;
    w2.normalize();
  }
  // Flatness zs: thickness over width, 0.05 (sheet) to 1 (round). Sheets (zs < 0.5) keep a single across-fibre coordinate, their width in the
  // sheet's plane, so fibres run unbroken over the bumps of the surface. ponytail: fibres widen where a sheet turns away from its mean plane
  // (flank of the abdominal wall); unroll the sheet (arc length) if that shows.
  let th = new Vector3().crossVectors(u, w2);
  if (th.lengthSq() < 0.5) th.set(0, 0, 0);
  let l3 = th.lengthSq() ? mul(th.clone()).dot(th) : 0,
    l2 = w2.lengthSq() ? mul(w2.clone()).dot(w2) : 0,
    zs = l2 > 0 ? Math.min(1, Math.max(0.05, (Math.sqrt(l3 / l2) - 0.15) * 1.6)) : 1,
    fx = id && fDir[id.replace(/\.[lr]$/, "")];
  if (fx) zs = Math.min(zs, 0.3); // Fan sheets with no attachment data: fibres converge toward the narrower end. For each candidate axis in the sheet's plane compare
  // the spread of its two end slices. Sheets only: on a round muscle any crosswise direction ends in a narrow slice. On a narrow sheet
  // (width under a third of the length) the axis must stay near its length: across a strap that tapers into a tendon, one edge slice is
  // shorter than the other.
  let best = null,
    cd = [],
    q = new Vector3();
  let l1 = mul(u.clone()).dot(u);
  let axes = [];
  for (let k = 0; k < 16 && zs < 0.5; k++) {
    if (l2 < 0.12 * l1 && Math.abs(Math.sin((k * Math.PI) / 16)) > 0.4) continue;
    axes.push(
      u
        .clone()
        .multiplyScalar(Math.cos((k * Math.PI) / 16))
        .addScaledVector(w2, Math.sin((k * Math.PI) / 16)),
    );
  }
  // For each axis A: length L of the muscle along it, centre and spread of the slices at its two ends (a fifth of the length each).
  moteur.endSlices(i, e, n, s, [o, a, c], axes).forEach(({ L, centre, spread: W }, k) => {
    if (!(L > 0) || !W) return;
    let A = axes[k],
      nk = W[0] < W[1] ? 0 : 1,
      ends = centre.map((v) => new Vector3(...v));
    cd.push({
      rr: W[nk] / Math.max(W[1 - nk], 1e-9),
      A: A.clone().multiplyScalar(nk ? 1 : -1),
      end: ends[nk],
      D: Math.abs(ends[1].clone().sub(ends[0]).dot(A)),
      L,
    });
  });
  for (let z of cd) {
    if (!best || z.rr < best.rr) best = z;
  }
  // Re-aim the fibre axis; the thickness axis stays the muscle's own normal (least spread), made perpendicular to the new axis.
  let aim = (A) => {
      u = A.clone().normalize();
      if (th.lengthSq()) {
        th.addScaledVector(u, -th.dot(u));
        if (th.lengthSq() < 1e-6) th.set(0, 0, 0);
        else th.normalize();
      }
    },
    c0 = new Vector3(o, a, c),
    sx = /\.r$/.test(id) ? -1 : 1,
    ap = null,
    ax = null;
  // Where the fibres go, in order of trust: set by hand, from the attachment surfaces, from the shape alone. A surface counts if it lies on
  // the muscle (within 3 cm). A head with one surface of its own borrows the whole muscle's farthest one.
  let near = (P) => {
      for (let d = e; d < n; d += s) if (q.set(i[d * 3], i[d * 3 + 1], i[d * 3 + 2]).distanceToSquared(P.p) < 9e-4) return true;
    },
    A = fx || !id ? {} : Object.fromEntries(Object.entries(attach || {}).map(([k, v]) => [k, { p: new Vector3(...v.p), r: v.r }])),
    own = [A.o, A.e].filter((P) => P && near(P)),
    par = [A.po, A.pe].filter((P) => P && near(P)),
    pk =
      own.length > 1
        ? own
        : own.length
          ? [own[0], par.sort((x, y) => y.p.distanceTo(own[0].p) - x.p.distanceTo(own[0].p))[0]].filter(Boolean)
          : par;
  pk.sort((x, y) => x.r - y.r);
  if (fx) {
    if (fx[3])
      pk = [
        {
          p: new Vector3(fx[0] * sx, fx[1], fx[2]),
          r: 0.01,
          k: 1,
        },
      ];
    else aim(new Vector3(fx[0] * sx, fx[1], fx[2]));
  }
  // From the narrower surface N, fibres run to the other one (or to the middle of the muscle). On a sheet they fan out from N when N is
  // small next to the far end of the muscle and that end is the wide one (pectoral, lower trapezius, gluteus medius): rays from a point
  // just behind N. A strap that narrows again at the far end keeps parallel fibres, which follow its outline.
  if (pk.length) {
    let N = pk[0],
      d = (pk[1] ? pk[1].p : c0).clone().sub(N.p).normalize(),
      x0 = 1 / 0,
      x1 = -1 / 0,
      X = (k) =>
        q
          .set(i[k * 3], i[k * 3 + 1], i[k * 3 + 2])
          .sub(N.p)
          .dot(d);
    for (let k = e; k < n; k += s) {
      let x = X(k);
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
    }
    let wA = 0,
      nA = 0,
      wF = 0,
      xF = 0,
      nF = 0;
    for (let k = e; k < n; k += s) {
      let x = X(k),
        w = q.lengthSq() - x * x;
      wA += w;
      nA++;
      if (x > x1 - 0.2 * (x1 - x0)) {
        wF += w;
        xF += x;
        nF++;
      }
    }
    wA = Math.sqrt(wA / nA);
    wF = Math.sqrt(wF / nF);
    xF /= nF;
    if (zs < 0.5 && (N.k || (N.r < 0.4 * wF && wF >= wA))) {
      ax = d;
      ap = N.p.clone().addScaledVector(d, -Math.max((xF * N.r) / (wF - N.r), 0.08 * xF));
    } else if (d.lengthSq()) aim(d);
  } else if (!fx && best && best.rr < 0.4) {
    ax = best.A.clone().negate();
    ap = best.end.clone().addScaledVector(best.A, Math.max((best.D * best.rr) / (1 - best.rr), best.L * 0.12));
  }
  if (ap) {
    let L0 = q.copy(c0).sub(ap).dot(ax),
      f = th.lengthSq()
        ? th.clone().addScaledVector(ax, -th.dot(ax)).normalize()
        : new Vector3().crossVectors(ax, Math.abs(ax.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0)).normalize(),
      h = new Vector3().crossVectors(f, ax).normalize();
    for (let d = e; d < n; d++) {
      q.set(i[d * 3], i[d * 3 + 1], i[d * 3 + 2]).sub(ap);
      let al = Math.max(q.dot(ax), L0 * 0.1),
        k = L0 / al;
      t[d * 4] = al;
      t[d * 4 + 1] = q.dot(h) * k;
      t[d * 4 + 2] = 0;
    }
    return;
  }
  let f = th.lengthSq() ? th : new Vector3().crossVectors(u, Math.abs(u.y) < 0.9 ? new Vector3(0, 1, 0) : new Vector3(1, 0, 0)).normalize(),
    h = new Vector3().crossVectors(f, u).normalize();
  // Ring muscles around an opening (orbicularis oculi, sphincters): fibres circle its centre, so the across-fibre coordinate is the distance to it.
  if (/orbicularis oculi|sphincter/i.test(id)) {
    for (let d = e; d < n; d++) {
      q.set(i[d * 3], i[d * 3 + 1], i[d * 3 + 2]).sub(c0);
      t[d * 4] = 0;
      t[d * 4 + 1] = Math.hypot(q.dot(u), q.dot(h));
      t[d * 4 + 2] = 0;
    }
    return;
  }
  for (let d = e; d < n; d++) {
    let g = i[d * 3],
      _ = i[d * 3 + 1],
      m = i[d * 3 + 2];
    t[d * 4] = g * u.x + _ * u.y + m * u.z;
    t[d * 4 + 1] = g * h.x + _ * h.y + m * h.z;
    t[d * 4 + 2] = zs < 0.5 ? 0 : (g * f.x + _ * f.y + m * f.z) * zs;
  }
  // Slice coordinates: centre each slice across the fibre axis and (wide) scale its width to the muscle's mean width.
  // A fibre keeps its relative place from end to end, so fibres follow a bulging belly and converge into narrow tendons. Centre and width
  // are smooth cubic fits along the axis: piecewise values would put a kink in every fibre at each slice boundary.
  moteur.fibreSlices(t, e, n, zs < 0.5);
  if (!(zs < 0.5)) fibRd(t, e, n, zs);
}
// Round muscles: the shader keeps only the angle around the fibre axis, laid on a circle of the muscle's mean radius (stored in x; a
// negative amplitude flags it). Fibres then run unbroken over the bumps of the surface and converge where the muscle narrows.
function fibRd(t, e, n, zs) {
  let a = 0,
    b = 0;
  for (let d = e; d < n; d++) {
    a += t[d * 4 + 1] ** 2;
    b += (t[d * 4 + 2] / zs) ** 2;
  }
  a = Math.sqrt(a / (n - e));
  b = Math.sqrt(b / (n - e));
  if (!(a > 0 && b > 0)) return;
  for (let d = e; d < n; d++) {
    t[d * 4] = a * Math.SQRT2;
    t[d * 4 + 2] *= a / b / zs;
    t[d * 4 + 3] *= -1;
  }
}
// Flat-shaded structures (each triangle with its own three vertices and its face normal: external oblique, multifidus) show as facets.
// Give the vertices that share a position one normal, the area-weighted mean of their faces.
function nWeld(p, o, l, v0, v1, i0, i1) {
  for (let j = i0; j < Math.min(i1, i0 + 90); j += 3) {
    let a = l[j] * 3,
      b = l[j + 1] * 3,
      c = l[j + 2] * 3;
    for (let k = 0; k < 3; k++) if (o[a + k] !== o[b + k] || o[a + k] !== o[c + k]) return;
  }
  moteur.weldNormals(p, o, l, v0, v1, i0, i1);
}

// ---- Phase 1 anatomical fixes (thoracic wall, axilla, shoulder, arm, abdominal wall). Vessels and nerves are moved after decoding,
// against the real surfaces of the muscles they must lie on or under; the Draco data stay as they are, so models/ and lite/ match.
// Ray casts through muscle volumes. Each triangle is projected to (s, t, depth) by proj and bucketed by its (s, t) footprint; a query
// point gives the line of constant (s, t) through it, and the function returns where that line is inside the meshes: sorted
// [enter, exit] depth intervals (union of all parts). Faces are told apart by their outward normal (orientation fixed from each mesh's
// signed volume, or given as sg for a cropped part): facing toward decreasing depth = entering. dir(x, y, z, out) is the unit direction of increasing depth. open: the line
// starts at depth 0 inside the volume (a bone around the axis), so an exit met first closes an interval from 0. open = 2: an open sheet
// (a fascia), the sorted crossing depths themselves.
// Triangles and cells are flat arrays (T: 10 numbers per triangle; the triangles of cell c are list[start[c]..start[c + 1]], in the order of the
// mesh, on which the result depends to the last bit): this runs for every fix, and text keys took most of its time.
function p1Ray(parts, proj, dir, cell, open) {
  let q = [0, 0, 0],
    D = [0, 0, 0],
    n = parts.reduce((k, p) => k + (p.i1 - p.i0) / 3, 0),
    T = new Float64Array(n * 10),
    C = new Int32Array(n * 4),
    m = 0,
    S0 = 1 / 0,
    S1 = -1 / 0,
    U0 = 1 / 0,
    U1 = -1 / 0;
  for (let { pos: P, idx: I, i0, i1, sg: given } of parts) {
    let V = 0;
    if (!given)
      for (let t = i0; t < i1; t += 3) {
        let a = I[t] * 3,
          b = I[t + 1] * 3,
          c = I[t + 2] * 3;
        V +=
          P[a] * ((P[b + 1] - P[a + 1]) * (P[c + 2] - P[a + 2]) - (P[b + 2] - P[a + 2]) * (P[c + 1] - P[a + 1])) +
          P[a + 1] * ((P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2])) +
          P[a + 2] * ((P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[c] - P[a]));
      }
    let sg = given || (V < 0 ? -1 : 1);
    for (let t = i0; t < i1; t += 3) {
      let a = I[t] * 3,
        b = I[t + 1] * 3,
        c = I[t + 2] * 3,
        ux = P[b] - P[a],
        uy = P[b + 1] - P[a + 1],
        uz = P[b + 2] - P[a + 2],
        vx = P[c] - P[a],
        vy = P[c + 1] - P[a + 1],
        vz = P[c + 2] - P[a + 2],
        o = m * 10;
      dir((P[a] + P[b] + P[c]) / 3, (P[a + 1] + P[b + 1] + P[c + 1]) / 3, (P[a + 2] + P[b + 2] + P[c + 2]) / 3, D);
      for (let k = 0; k < 3; k++) {
        let v = I[t + k] * 3;
        proj(P[v], P[v + 1], P[v + 2], q);
        T[o + k * 3] = q[0];
        T[o + k * 3 + 1] = q[1];
        T[o + k * 3 + 2] = q[2];
      }
      T[o + 9] = ((uy * vz - uz * vy) * D[0] + (uz * vx - ux * vz) * D[1] + (ux * vy - uy * vx) * D[2]) * sg;
      let s0 = Math.floor(Math.min(T[o], T[o + 3], T[o + 6]) / cell),
        s1 = Math.floor(Math.max(T[o], T[o + 3], T[o + 6]) / cell),
        t0 = Math.floor(Math.min(T[o + 1], T[o + 4], T[o + 7]) / cell),
        t1 = Math.floor(Math.max(T[o + 1], T[o + 4], T[o + 7]) / cell);
      // Across the seam of an angle, or a broken triangle.
      if (!((s1 - s0 + 1) * (t1 - t0 + 1) <= 400)) continue;
      C[m * 4] = s0;
      C[m * 4 + 1] = s1;
      C[m * 4 + 2] = t0;
      C[m * 4 + 3] = t1;
      if (s0 < S0) S0 = s0;
      if (s1 > S1) S1 = s1;
      if (t0 < U0) U0 = t0;
      if (t1 > U1) U1 = t1;
      m++;
    }
  }
  if (!m) return () => [];
  let nu = U1 - U0 + 1,
    start = new Int32Array((S1 - S0 + 1) * nu + 1),
    each = (f) => {
      for (let j = 0; j < m; j++)
        for (let s = C[j * 4]; s <= C[j * 4 + 1]; s++) for (let u = C[j * 4 + 2]; u <= C[j * 4 + 3]; u++) f((s - S0) * nu + u - U0, j);
    };
  each((c) => start[c + 1]++);
  for (let c = 1; c < start.length; c++) start[c] += start[c - 1];
  let list = new Int32Array(start[start.length - 1]),
    at = start.slice();
  each((c, j) => (list[at[c]++] = j));
  return (x, y, z) => {
    proj(x, y, z, q);
    let S = q[0],
      U = q[1],
      s = Math.floor(S / cell),
      u = Math.floor(U / cell),
      h = [];
    if (!(s >= S0 && s <= S1 && u >= U0 && u <= U1)) return h;
    let c0 = (s - S0) * nu + u - U0;
    for (let i = start[c0]; i < start[c0 + 1]; i++) {
      let r = list[i] * 10,
        d = (T[r + 4] - T[r + 7]) * (T[r] - T[r + 6]) + (T[r + 6] - T[r + 3]) * (T[r + 1] - T[r + 7]);
      if (!d) continue;
      let a = ((T[r + 4] - T[r + 7]) * (S - T[r + 6]) + (T[r + 6] - T[r + 3]) * (U - T[r + 7])) / d,
        b = ((T[r + 7] - T[r + 1]) * (S - T[r + 6]) + (T[r] - T[r + 6]) * (U - T[r + 7])) / d,
        c = 1 - a - b;
      if (a >= 0 && b >= 0 && c >= 0) h.push([a * T[r + 2] + b * T[r + 5] + c * T[r + 8], T[r + 9]]);
    }
    if (h.length > 1) h.sort((u, v) => u[0] - v[0]);
    let o = [],
      k = 0,
      s0 = 0;
    if (open === 2) return h.map((v) => v[0]);
    for (let [d, f] of h) {
      if (f < 0) {
        if (!k++) s0 = d;
      } else if (k > 0) {
        if (!--k) o.push([s0, d]);
      } else if (open) o.push([0, d]);
    }
    return o;
  };
}
// Projections. Front: the pectorals face forward, depth = z (anterior). Radial: the lateral wall of the thorax, depth = distance to the
// trunk's vertical axis (x = 0, the model's plane of symmetry; z = zc), (s, t) = (arc length on a circle of radius r0, height).
var p1Front = (x, y, z, q) => ((q[0] = x), (q[1] = y), (q[2] = z), q),
  p1Rad = (zc, r0) => (x, y, z, q) => ((q[0] = Math.atan2(z - zc, Math.abs(x)) * r0), (q[1] = y), (q[2] = Math.hypot(x, z - zc)), q);
// Bounds for a vertex at depth d: allowed range [lo, hi] less the inside of the volumes `ins` (each kept clear by m). The free stretch
// nearest to d is returned; when nothing is free (two muscles that touch or overlap in the model) the middle of [lo, hi] is the
// target, so the tube lies along their contact; pf < 0 keeps it at lo instead (out of the lower muscle), pf > 0 at hi.
function p1Gap(d, ins, lo, hi, m, pf) {
  let g = [],
    a = lo;
  for (let [u, v] of ins) {
    if (v + m <= a) continue;
    if (u - m >= hi) break;
    if (u - m > a) g.push([a, u - m]);
    a = Math.max(a, v + m);
  }
  if (a < hi) g.push([a, hi]);
  let b = null,
    bd = 1 / 0;
  for (let [u, v] of g) {
    let e = d < u ? u - d : d > v ? d - v : 0;
    if (e < bd) {
      bd = e;
      b = [u, v];
    }
  }
  return b || (pf < 0 ? [lo, lo] : pf > 0 ? [hi, hi] : lo > -1 / 0 && hi < 1 / 0 ? [(lo + hi) / 2, (lo + hi) / 2] : [lo, hi]);
}
// Deep face of the outermost layer of a muscle on that line: its top interval, merged downward through gaps under 3 mm.
function p1Deep(ins) {
  let i = ins.length - 1,
    a = ins[i][0];
  for (; i > 0 && a - ins[i - 1][1] < 0.003; i--) a = ins[i - 1][0];
  return a;
}
var p1Merge = (...L) => {
  let a = [].concat(...L).sort((u, v) => u[0] - v[0]),
    o = [];
  for (let v of a) {
    if (o.length && v[0] <= o[o.length - 1][1]) o[o.length - 1][1] = Math.max(o[o.length - 1][1], v[1]);
    else o.push([v[0], v[1]]);
  }
  return o;
};
// Tube radius of a mesh: r = 2 V / A (cylinder: V = pi r^2 L, A = 2 pi r L). Vessel meshes are open at their ends, so the volume is taken
// from the mesh's own centroid, which keeps the missing end caps' share small.
function p1Radius(P, I, i0, i1) {
  let V = 0,
    A = 0,
    o = [0, 0, 0],
    n = 0;
  for (let t = i0; t < i1; t++)
    for (let k = 0; k < 3; k++) {
      o[k] += P[I[t] * 3 + k];
      n += k ? 0 : 1;
    }
  o = o.map((v) => v / n);
  for (let t = i0; t < i1; t += 3) {
    let a = I[t] * 3,
      b = I[t + 1] * 3,
      c = I[t + 2] * 3,
      ux = P[b] - P[a],
      uy = P[b + 1] - P[a + 1],
      uz = P[b + 2] - P[a + 2],
      vx = P[c] - P[a],
      vy = P[c + 1] - P[a + 1],
      vz = P[c + 2] - P[a + 2],
      nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    A += Math.hypot(nx, ny, nz) / 2;
    V += ((P[a] - o[0]) * nx + (P[a + 1] - o[1]) * ny + (P[a + 2] - o[2]) * nz) / 6;
  }
  return A > 0 ? Math.min(0.004, Math.max(2e-4, (2 * Math.abs(V)) / A)) : 0.001;
}
// Move the vertices v0..v1 of a vessel or nerve so that each one's depth (along dir) stays within the bounds [lo, hi] that
// lim(x, y, z, d, k) returns for vertex k (null where nothing constrains it). The whole cross-section moves together: each vertex takes the strongest
// push found within 2.5 radii (the far side of the tube). The push spreads with a smooth falloff over `reach` metres, so the path bends
// gently around the muscle instead of stepping at its edge, and fades to zero within 6 mm of the anchors (the parent vessel the structure must
// stay attached to). Passes with a shrinking falloff: the wide one bends the path, the narrow ones take back what it overshot.
// Returns how many vertices still miss their bounds by more than half a radius.
// The passes themselves are compiled (spreadPush): a vertex with no push within reach does not move, and once a pass has nothing to push the
// next ones, which would start from the same place, are not run.
function p1Push(P, v0, v1, lim, dir, depth, r, reach, anchors) {
  let n = v1 - v0,
    D = [0, 0, 0],
    aw = new Float32Array(n).fill(1);
  if (anchors && anchors.length)
    moteur.nearestSquared(P, v0, v1, anchors).forEach((d2, k) => {
      let f = Math.min(1, Math.sqrt(d2) / P1_FADE);
      aw[k] = f * f * (3 - 2 * f);
    });
  // Push that vertex k needs where it stands (want, free: nothing constrains it), measured again only once it has moved.
  let free = new Uint8Array(n),
    want = new Float64Array(n),
    moved = new Uint8Array(n).fill(1),
    need = (k) => {
      let i = (v0 + k) * 3,
        d = depth(P[i], P[i + 1], P[i + 2]),
        b = lim(P[i], P[i + 1], P[i + 2], d, k);
      free[k] = b ? 0 : 1;
      if (!b) return 0;
      let [lo, hi] = b;
      return lo > hi ? (lo + hi) / 2 - d : d < lo ? lo - d : d > hi ? hi - d : 0;
    },
    measure = () => {
      for (let k = 0; k < n; k++) if (moved[k]) want[k] = need(k);
      moved.fill(0);
    },
    rc = Math.max(2.5 * r, 0.0015);
  for (let R of [reach, reach / 2, reach / 4, rc, rc]) {
    let s = new Float32Array(n),
      any = false;
    measure();
    for (let k = 0; k < n; k++) if ((s[k] = want[k])) any = true;
    if (!any) break;
    // Strongest push within the cross-section (back and out kept apart, then summed: a tube squeezed between two sheets takes both), then its falloff.
    moteur.spreadPush(P, v0, n, s, aw, rc, R);
    for (let k = 0; k < n; k++) {
      if (!s[k]) continue;
      moved[k] = 1;
      let i = (v0 + k) * 3;
      dir(P[i], P[i + 1], P[i + 2], D);
      P[i] += D[0] * s[k];
      P[i + 1] += D[1] * s[k];
      P[i + 2] += D[2] * s[k];
    }
  }
  let bad = 0,
    tot = 0,
    mx = 0;
  measure();
  for (let k = 0; k < n; k++) {
    let e = Math.abs(want[k]);
    if (free[k]) continue;
    tot++;
    if (e > Math.max(0.5 * r, 3e-4)) bad++;
    mx = Math.max(mx, e);
  }
  return {
    tot,
    bad,
    max: mx,
  };
}
// The fixes. Each: target structure (id), or several moved as one (ids: a nerve plexus, so its parts stay joined), the muscles it is
// placed against (refs), the parents it stays attached to (anchors, used when loaded), and run(T, R, A) with T the target part, R / A
// the ref / anchor parts by name. A part: {pos, idx, v0, v1, i0, i1}; a group target also has who[k], the index in ids of vertex k.
var P1_PM = [
    "Sternocostal head of pectoralis major muscle",
    "Clavicular head of pectoralis major muscle",
    "(Abdominal part of pectoralis major muscle)",
  ],
  P1_ZF = (x, y, z, o) => ((o[0] = 0), (o[1] = 0), (o[2] = 1), o),
  P1_Z = (x, y, z) => z,
  P1_M = 3e-4,
  P1_C = 0.004,
  P1_FADE = 0.006,
  P1_SA = "Serratus anterior muscle",
  P1_SS = "Subscapularis muscle",
  P1_TM = "Teres major muscle",
  P1_LD = "Latissimus dorsi muscle",
  P1_pm = "Pectoralis minor muscle",
  P1_IC = ["Innermost intercostal muscles", "Internal intercostal muscles", "External intercostal muscles"],
  P1_BI = ["Long head of biceps brachii", "Short head of biceps brachii"],
  P1_DE = ["Clavicular part of deltoid muscle", "Acromial part of deltoid muscle"],
  P1_BR = "Brachialis muscle",
  P1_CB = "Coracobrachialis muscle",
  P1_HU = "Humerus",
  P1_PX = [
    "Roots of brachial plexus",
    "Superior trunk of brachial plexus",
    "Middle trunk of brachial plexus",
    "Inferior trunk of brachial plexus",
    "Anterior division of superior trunk of brachial plexus",
    "Anterior division of middle trunk of brachial plexus",
    "Anterior division of inferior trunk of brachial plexus",
    "Posterior division of superior trunk of brachial plexus",
    "Posterior division of middle trunk of brachial plexus",
    "Posterior division of inferior trunk of brachial plexus",
  ],
  P1_SN = ["Superior subscapular nerve", "Inferior subscapular nerve"];
// Ray structures are built once per muscle set and projection, shared by every fix that uses them, and dropped when the queue is done.
// A part is named by its structure and the number of times it moved (key).
var p1RC = new Map();
function p1C(key, L, proj, dir, open) {
  let k = key + (open ? "o" + open : "") + "|" + L.map((p) => p.key).join(","),
    r = p1RC.get(k);
  if (!r) p1RC.set(k, (r = p1Ray(L, proj, dir, P1_C, open)));
  return r;
}
var p1Top = (I) => (I.length ? I[I.length - 1][1] : -1 / 0);
// Pectoral region: rays front to back (depth = z).
var p1Pec = (R) => [
  p1C(
    "front",
    P1_PM.map((k) => R[k]),
    p1Front,
    P1_ZF,
  ),
  p1C("front", [R[P1_pm]], p1Front, P1_ZF),
];
// Thoracic lateral wall: radial depth around the trunk axis, centred on the serratus anterior (z centre of its bounding box, mean radius).
function p1Wall(sa) {
  let z0 = 1 / 0,
    z1 = -1 / 0,
    r = 0,
    n = 0,
    P = sa.pos;
  for (let i = sa.v0; i < sa.v1; i++) {
    z0 = Math.min(z0, P[i * 3 + 2]);
    z1 = Math.max(z1, P[i * 3 + 2]);
  }
  let zc = (z0 + z1) / 2;
  for (let i = sa.v0; i < sa.v1; i++) {
    r += Math.hypot(P[i * 3], P[i * 3 + 2] - zc);
    n++;
  }
  let dir = (x, y, z, o) => {
      let L = Math.hypot(x, z - zc) || 1;
      o[0] = x / L;
      o[1] = 0;
      o[2] = (z - zc) / L;
      return o;
    },
    proj = p1Rad(zc, r / n),
    key = "wall" + sa.key;
  return {
    proj,
    dir,
    depth: (x, y, z) => Math.hypot(x, z - zc),
    ray: (L) => p1C(key, L, proj, dir),
  };
}
// Arm: radial depth from the shaft axis of the humerus (its principal axis through its centroid); (s, t) = (arc length around the axis,
// measured from the front so the seam is behind the bone, position along it).
function p1Hum(h) {
  let P = h.pos,
    c = [0, 0, 0],
    n = h.v1 - h.v0;
  for (let i = h.v0; i < h.v1; i++) for (let k = 0; k < 3; k++) c[k] += P[i * 3 + k] / n;
  let M = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let i = h.v0; i < h.v1; i++) {
    let d = [0, 1, 2].map((k) => P[i * 3 + k] - c[k]);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) M[a * 3 + b] += d[a] * d[b];
  }
  let a = [0, 1, 0];
  for (let it = 0; it < 50; it++) {
    let v = [0, 1, 2].map((r) => M[r * 3] * a[0] + M[r * 3 + 1] * a[1] + M[r * 3 + 2] * a[2]),
      L = Math.hypot(...v);
    a = v.map((x) => x / L);
  }
  let e1 = [-a[2] * a[0], -a[2] * a[1], 1 - a[2] * a[2]],
    L1 = Math.hypot(...e1);
  e1 = e1.map((x) => x / L1);
  let e2 = [a[1] * e1[2] - a[2] * e1[1], a[2] * e1[0] - a[0] * e1[2], a[0] * e1[1] - a[1] * e1[0]],
    r0 = 0.015,
    loc = (x, y, z) => {
      let d = [x - c[0], y - c[1], z - c[2]],
        t = d[0] * a[0] + d[1] * a[1] + d[2] * a[2],
        u = [d[0] - t * a[0], d[1] - t * a[1], d[2] - t * a[2]];
      return [t, u];
    },
    key = "hum" + h.key,
    proj = (x, y, z, q) => {
      let [t, u] = loc(x, y, z);
      q[0] = Math.atan2(u[0] * e2[0] + u[1] * e2[1] + u[2] * e2[2], u[0] * e1[0] + u[1] * e1[1] + u[2] * e1[2]) * r0;
      q[1] = t;
      q[2] = Math.hypot(...u);
      return q;
    },
    dir = (x, y, z, o) => {
      let u = loc(x, y, z)[1],
        L = Math.hypot(...u) || 1;
      o[0] = u[0] / L;
      o[1] = u[1] / L;
      o[2] = u[2] / L;
      return o;
    };
  return {
    proj,
    dir,
    depth: (x, y, z) => Math.hypot(...loc(x, y, z)[1]),
    ray: (L, open) => p1C(key, L, proj, dir, open),
  };
}
// On the outer face of serratus anterior (deepest point `off` radii off it, or off the intercostal muscles where the serratus is absent),
// clear of the muscles `ob` they run under or beside. Where no serratus or intercostal lies on the ray but an obstacle does, the nearest
// free place outside it.
function p1OnWall(T, R, A, ob, an, off, ic) {
  let W = p1Wall(R[P1_SA]),
    sa = W.ray([R[P1_SA]]),
    o = ob.length && W.ray(ob.map((k) => R[k])),
    w = ic && W.ray(P1_IC.map((k) => R[k]));
  return p1Push(
    T.pos,
    T.v0,
    T.v1,
    (x, y, z, d) => {
      let c = sa(x, y, z),
        t = Math.max(p1Top(c), w ? p1Top(w(x, y, z)) : -1 / 0),
        O = o ? o(x, y, z) : [];
      return t > -1 / 0 ? p1Gap(d, O, t + off * T.r, 1 / 0, P1_M) : O.length ? p1Gap(d, O, -1 / 0, 1 / 0, P1_M) : null;
    },
    W.dir,
    W.depth,
    T.r,
    0.012,
    an.map((k) => A[k]).filter(Boolean),
  );
}
export var p1Fix = [
  // 1A-1. Lateral pectoral nerve (course: « nerf pectoral supérieur »): under the deep face of pectoralis major, on pectoralis minor.
  // 1B. Pectoral branches of the thoraco-acromial artery: same interpectoral plane, still joined to their trunk. Where the two muscles touch
  // they stay on pectoralis minor (course: the branch supplies pectoralis minor, then « traverse le grand pectoral »).
  ...[
    ["Lateral pectoral nerve", []],
    ["Pectoral branches of thoraco-acromial artery", ["Thoraco-acromial artery"]],
  ].map(([id, an]) => ({
    id,
    refs: [...P1_PM, P1_pm],
    anchors: an,
    run(T, R, A) {
      let [PM, pm] = p1Pec(R);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let a = PM(x, y, z),
            b = pm(x, y, z);
          if (!a.length && !b.length) return null;
          return p1Gap(
            d,
            p1Merge(a, b),
            b.length ? p1Top(b) + P1_M : -1 / 0,
            a.length ? p1Deep(a) - P1_M : 1 / 0,
            P1_M,
            an.length ? -1 : 0,
          );
        },
        P1_ZF,
        P1_Z,
        T.r,
        0.012,
        an.map((k) => A[k]).filter(Boolean),
      );
    },
  })),
  // 1A-3. Medial pectoral nerve: behind pectoralis minor, through it (back to front) halfway down its stretch over the muscle, then between
  // it and the deep face of pectoralis major. The nerve runs downward, so "proximal" is above the middle height yp of that stretch.
  {
    id: "Medial pectoral nerve",
    refs: [...P1_PM, P1_pm],
    run(T, R) {
      let [PM, pm] = p1Pec(R),
        y0 = 1 / 0,
        y1 = -1 / 0,
        P = T.pos;
      for (let i = T.v0; i < T.v1; i++) {
        if (pm(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).length) {
          y0 = Math.min(y0, P[i * 3 + 1]);
          y1 = Math.max(y1, P[i * 3 + 1]);
        }
      }
      let yp = (y0 + y1) / 2;
      return p1Push(
        P,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let a = PM(x, y, z),
            b = pm(x, y, z),
            hi = a.length ? p1Deep(a) - P1_M : 1 / 0;
          if (!a.length && !b.length) return null;
          return b.length
            ? y > yp
              ? p1Gap(d, p1Merge(a, b), -1 / 0, b[0][0] - P1_M, P1_M)
              : p1Gap(d, p1Merge(a, b), p1Top(b) + P1_M, hi, P1_M)
            : p1Gap(d, a, -1 / 0, hi, P1_M);
        },
        P1_ZF,
        P1_Z,
        T.r,
        0.008,
      );
    },
  },
  // 1A-4/5. Lateral thoracic vein and artery, thoracodorsal vein: centre 1.5 radii out from the serratus anterior (the artery also off the
  // intercostal muscles below the serratus), clear of the pectorals near the axilla.
  // 1B. Thoracodorsal artery, subscapular vein: same outer face, in the posterior axillary space (clear of subscapularis, teres major and
  // latissimus dorsi), next to the thoracodorsal nerve and vein.
  ...[
    ["Lateral thoracic vein", ["Axillary vein"], [P1_pm]],
    ["Thoracodorsal vein", ["Subscapular vein", "Axillary vein"], [P1_pm, ...P1_PM]],
    ["Lateral thoracic artery", ["Axillary artery"], [P1_pm], 1],
    ["Thoracodorsal artery", ["Subscapular artery"], [P1_SS, P1_TM, P1_LD]],
    ["Subscapular vein", ["Axillary vein"], [P1_SS, P1_TM, P1_LD]],
  ].map(([id, an, ob, ic]) => ({
    id,
    refs: [P1_SA, ...ob, ...(ic ? P1_IC : [])],
    anchors: an,
    run(T, R, A) {
      return p1OnWall(T, R, A, ob, an, 0.5, ic);
    },
  })),
  // 1A-6. Long thoracic nerve: pressed on the outer face of serratus anterior (deepest point 0.1 to 2.4 radii off it), outside latissimus
  // dorsi. Thoracodorsal nerve: outside serratus anterior and under the deep face of latissimus dorsi.
  {
    id: "Long thoracic nerve",
    refs: [P1_SA, P1_LD],
    run(T, R) {
      let W = p1Wall(R[P1_SA]),
        sa = W.ray([R[P1_SA]]),
        ld = W.ray([R[P1_LD]]);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let c = sa(x, y, z);
          if (!c.length) return null;
          let t = p1Top(c);
          return p1Gap(d, ld(x, y, z), t + 0.1 * T.r, t + 2.4 * T.r, P1_M);
        },
        W.dir,
        W.depth,
        T.r,
        0.012,
      );
    },
  },
  {
    id: "Thoracodorsal nerve",
    refs: [P1_SA, P1_LD],
    run(T, R) {
      let W = p1Wall(R[P1_SA]),
        sa = W.ray([R[P1_SA]]),
        ld = W.ray([R[P1_LD]]);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let c = sa(x, y, z),
            l = ld(x, y, z);
          if (!c.length && !l.length) return null;
          return p1Gap(d, p1Merge(c, l), c.length ? p1Top(c) + 0.3 * T.r : -1 / 0, l.length ? l[0][0] - P1_M : 1 / 0, P1_M);
        },
        W.dir,
        W.depth,
        T.r,
        0.012,
      );
    },
  },
  // 1B. Brachial plexus in the neck: trunks and divisions out of the omohyoid, which crosses them (course: superior trunk above its tendon,
  // inferior trunk against the clavicle), to the nearest free side. Roots, trunks and divisions move as one so they stay joined.
  {
    ids: P1_PX,
    refs: ["Omohyoid muscle"],
    run(T, R) {
      let o = p1C("front", [R["Omohyoid muscle"]], p1Front, P1_ZF);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let I = o(x, y, z);
          return I.length ? p1Gap(d, I, -1 / 0, 1 / 0, P1_M) : null;
        },
        P1_ZF,
        P1_Z,
        T.r,
        0.012,
      );
    },
  },
  // 1B. Posterior cord, divisions and subscapular nerves in the axilla: out of the serratus anterior. The subscapular nerves lie on the
  // front of subscapularis (course: « à la face antérieure de la scapula »), between it and the serratus (the two overlap a few mm in the
  // model: the nerves then sit on the serratus, in the subscapularis' front layer); the plexus parts in the axilla.
  // Moved as one, attached to the nerves that leave them (axillary, radial, thoracodorsal).
  {
    ids: [...P1_PX.slice(1), "Posterior cord of brachial plexus", ...P1_SN],
    refs: [P1_SA, P1_SS, P1_TM],
    anchors: ["Axillary nerve", "Radial nerve"],
    run(T, R, A) {
      let W = p1Wall(R[P1_SA]),
        sa = W.ray([R[P1_SA]]),
        ss = W.ray([R[P1_SS], R[P1_TM]]),
        nS = T.ids.length - 2;
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d, k) => {
          let c = sa(x, y, z);
          if (!c.length) return null;
          let s = ss(x, y, z),
            O = p1Merge(c, s);
          return T.who[k] >= nS
            ? p1Gap(d, O, p1Top(c) + 0.3 * T.r, s.length ? s[0][0] - P1_M : 1 / 0, P1_M, -1)
            : p1Gap(d, O, p1Top(c) + 0.5 * T.r, 1 / 0, P1_M);
        },
        W.dir,
        W.depth,
        T.r,
        0.012,
        this.anchors.map((k) => A[k]).filter(Boolean),
      );
    },
  },
  // 1B. Anterior circumflex humeral artery and vein: deep to the deltoid, on the front of the surgical neck, under the tendons of
  // coracobrachialis and the short head of biceps (course: « passe au-devant de l'humérus, en dessous des tendons du coraco-brachial et
  // du chef court du biceps »). Where the deltoid covers them.
  ...[
    ["Anterior circumflex humeral artery", "Axillary artery"],
    ["Anterior circumflex humeral vein", "Axillary vein"],
  ].map(([id, an]) => ({
    id,
    refs: [P1_HU, ...P1_DE, P1_CB, ...P1_BI],
    anchors: [an],
    run(T, R, A) {
      let H = p1Hum(R[P1_HU]),
        de = H.ray(P1_DE.map((k) => R[k])),
        hu = H.ray([R[P1_HU]], 1),
        tn = H.ray([R[P1_CB], ...P1_BI.map((k) => R[k])]);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let D = de(x, y, z);
          if (!D.length) return null;
          let b = hu(x, y, z);
          return p1Gap(d, p1Merge(D, b, tn(x, y, z)), b.length ? p1Top(b) + 0.5 * T.r : -1 / 0, D[0][0] - P1_M, P1_M);
        },
        H.dir,
        H.depth,
        T.r,
        0.01,
        [A[an]].filter(Boolean),
      );
    },
  })),
  // 1B. Musculocutaneous nerve: after piercing coracobrachialis (left as it is), between biceps in front and brachialis behind (course:
  // « chemine entre le muscle brachial et le muscle biceps brachial »).
  {
    id: "Musculocutaneous nerve",
    refs: [P1_HU, ...P1_BI, P1_BR],
    run(T, R) {
      let H = p1Hum(R[P1_HU]),
        bi = H.ray(P1_BI.map((k) => R[k])),
        br = H.ray([R[P1_BR]]);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let B = bi(x, y, z),
            b = br(x, y, z);
          if (!B.length && !b.length) return null;
          return p1Gap(d, p1Merge(B, b), b.length ? p1Top(b) + P1_M : -1 / 0, B.length ? B[0][0] - P1_M : 1 / 0, P1_M);
        },
        H.dir,
        H.depth,
        T.r,
        0.012,
      );
    },
  },
  // 1C. Median and ulnar nerves in the arm: with the brachial artery in the medial bicipital groove, medial to coracobrachialis and the
  // biceps (only the musculocutaneous nerve pierces coracobrachialis). In the model both nerves run 1.5 to 2 cm lateral to the artery,
  // inside the medial edge of the two muscles. Their stretch along the muscles is brought against the artery (centres 4.5 mm apart):
  // the median nerve in front of it, on its lateral side above and crossing to its medial side toward the elbow, as it already does;
  // the ulnar nerve behind and medial to it, down to mid-arm where it leaves for the posterior compartment. Each cross-section moves as
  // one, so the tube keeps its shape; the shift fades over 2.5 to 4 cm at both ends, where the model's own course is kept.
  // P1_BA: centre line of the model's left brachial artery (x mirrored on the right), so the nerves do not wait for the artery layer.
  ...[
    ["Median nerve", 1.2, 1.17, 0.3, 0.95, 1],
    ["Ulnar nerve", 1.25, 1.21, -0.6, -0.8, 0],
  ].map(([id, ya, yb, dx, dz, cross]) => ({
    id,
    refs: [],
    run(T) {
      let P = T.pos,
        sg = P[T.v0 * 3] < 0 ? -1 : 1,
        B = new Map(),
        st = (a, b, v) => {
          let t = Math.min(1, Math.max(0, (v - a) / (b - a)));
          return t * t * (3 - 2 * t);
        },
        at = (L, y) => {
          let i = 1;
          for (; i < L.length - 1 && L[i][1] > y; i++);
          let a = L[i - 1],
            b = L[i],
            t = Math.min(1, Math.max(0, (a[1] - y) / (a[1] - b[1])));
          return [a[0] + (b[0] - a[0]) * t, a[2] + (b[2] - a[2]) * t];
        };
      for (let i = T.v0; i < T.v1; i++) {
        let y = P[i * 3 + 1];
        if (y < yb - 0.01 || y > 1.39) continue;
        let k = Math.round(y * 100),
          b = B.get(k);
        if (!b) B.set(k, (b = [0, 0, 0, 0]));
        b[0] += P[i * 3];
        b[1] += y;
        b[2] += P[i * 3 + 2];
        b[3]++;
      }
      let C = [...B.values()].map((b) => [b[0] / b[3], b[1] / b[3], b[2] / b[3]]).sort((a, b) => b[1] - a[1]),
        tot = 0,
        mx = 0;
      if (C.length < 2)
        return {
          tot: 0,
          bad: 0,
          max: 0,
        };
      for (let i = T.v0; i < T.v1; i++) {
        let y = P[i * 3 + 1],
          w = st(1.372, 1.347, y) * st(yb, ya, y);
        if (!w) continue;
        let [ax, az] = at(P1_BA, y),
          [nx, nz] = at(C, y);
        ax *= sg;
        let l = cross ? Math.min(1, Math.max(-1, ((nx - ax) * sg) / 0.008)) : 1,
          ux = sg * dx * l,
          L = Math.hypot(ux, dz),
          ex = (ax + (ux / L) * 0.0045 - nx) * w,
          ez = (az + (dz / L) * 0.0045 - nz) * w;
        P[i * 3] += ex;
        P[i * 3 + 2] += ez;
        tot++;
        mx = Math.max(mx, Math.hypot(ex, ez));
      }
      return {
        tot,
        bad: 0,
        max: mx,
      };
    },
  })),
];
var P1_BA = [
  [0.136, 1.366, -0.012],
  [0.138, 1.36, -0.012],
  [0.142, 1.35, -0.012],
  [0.146, 1.34, -0.013],
  [0.149, 1.33, -0.015],
  [0.151, 1.32, -0.017],
  [0.155, 1.31, -0.019],
  [0.159, 1.3, -0.02],
  [0.163, 1.29, -0.021],
  [0.167, 1.28, -0.023],
  [0.169, 1.27, -0.024],
  [0.171, 1.261, -0.024],
  [0.173, 1.25, -0.025],
  [0.174, 1.24, -0.025],
  [0.176, 1.23, -0.025],
  [0.177, 1.22, -0.025],
  [0.179, 1.209, -0.024],
  [0.181, 1.2, -0.024],
  [0.183, 1.19, -0.023],
  [0.186, 1.18, -0.022],
  [0.19, 1.17, -0.019],
  [0.194, 1.16, -0.016],
];
// 3. Missing stretches of nerves, built from the neighbouring structures and merged into the loaded structure (same name, selection,
// sheet). Musculocutaneous nerve: the model's nerve starts under the biceps, 8 cm below the plexus, and never meets coracobrachialis.
// Its first part is added: from the lateral cord (the model has no separate cord: the first stretch of the median nerve stands for it),
// obliquely down and out through coracobrachialis (course: « perfore le muscle coraco-brachial »), to the loaded nerve, which then runs
// between biceps and brachialis. It enters the deep medial face of the muscle about 4 cm below the tip of the coracoid process.
// A tube along a Catmull-Rom curve through C[1]..C[n-2] (C[0] and C[n-1] only shape the ends), radius r, 8 sides, normals outward.
function p3Tube(C, r) {
  let L = [],
    cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let s = 1; s < C.length - 2; s++)
    for (let k = 0; k < (s === C.length - 3 ? 11 : 10); k++)
      L.push([0, 1, 2].map((j) => cr(C[s - 1][j], C[s][j], C[s + 1][j], C[s + 2][j], k / 10)));
  let N = null,
    F = L.map((p, i) => {
      let a = L[Math.max(0, i - 1)],
        b = L[Math.min(L.length - 1, i + 1)],
        T = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
        l = Math.hypot(...T) || 1;
      T = T.map((v) => v / l);
      N = N || [1, 0, 0];
      let d = N[0] * T[0] + N[1] * T[1] + N[2] * T[2];
      N = N.map((v, j) => v - d * T[j]);
      l = Math.hypot(...N) || 1;
      N = N.map((v) => v / l);
      return [p, N, [T[1] * N[2] - T[2] * N[1], T[2] * N[0] - T[0] * N[2], T[0] * N[1] - T[1] * N[0]]];
    });
  return p2Grid(9, L.length, (u, v) => {
    let [p, n, b] = F[Math.round(v * (L.length - 1))],
      c = Math.cos(u * 2 * Math.PI) * r,
      s = Math.sin(u * 2 * Math.PI) * r;
    return [p[0] + n[0] * c + b[0] * s, p[1] + n[1] * c + b[1] * s, p[2] + n[2] * c + b[2] * s];
  });
}
// Centre of the vertices of part p within h of height y (null if none).
function p3Mid(p, y, h) {
  let c = [0, 0, 0],
    n = 0,
    P = p.pos;
  for (let i = p.v0; i < p.v1; i++)
    if (Math.abs(P[i * 3 + 1] - y) < h) {
      c[0] += P[i * 3];
      c[1] += P[i * 3 + 1];
      c[2] += P[i * 3 + 2];
      n++;
    }
  return n ? c.map((v) => v / n) : null;
}
export var p3Gen = [
  {
    id: "Musculocutaneous nerve",
    refs: [P1_CB, "Median nerve", P1_HU, ...P1_BI, P1_BR],
    gen(T, R) {
      let y1 = -1 / 0;
      for (let i = T.v0; i < T.v1; i++) y1 = Math.max(y1, T.pos[i * 3 + 1]);
      let cb = R[P1_CB],
        me = R["Median nerve"],
        C = [
          p3Mid(me, y1 + 0.075, 0.004),
          p3Mid(me, y1 + 0.062, 0.004),
          p3Mid(cb, y1 + 0.028, 0.004),
          p3Mid(cb, y1 + 0.012, 0.004),
          p3Mid(T, y1 - 0.002, 0.003),
          p3Mid(T, y1 - 0.014, 0.004),
        ];
      return C.every(Boolean) ? p3Tube(C, p1Radius(T.pos, T.idx, T.i0, T.i1)) : null;
    },
  },
  // Brachial veins: the model's mesh is one flattened ribbon, 1.5 to 2 cm lateral to and behind the artery, with a 3 cm sideways hook
  // at mid-arm that no move can straighten. It is replaced (rep) by the two brachial veins of the course (« deux veines satellites de
  // l'artère brachiale »), 3 mm across, against the artery: both begin at the union of the radial and ulnar veins at the elbow, the
  // medial one on the medial side of the artery, the lateral one on its anterolateral side. In the lower third of the arm the lateral one
  // crosses in front of the artery and ends in the medial one; the medial one ends in the basilic vein where the basilic comes alongside
  // the artery, behind the median nerve, which crosses to the front of the artery there. Above, the model has no room for them: the biceps
  // lies against the front and lateral side of the artery, the median nerve in front of it, the basilic vein medial to it, the ulnar nerve
  // behind; the basilic vein carries the blood on to the axillary vein. Points (left side, x mirrored on the right) placed on the model as
  // corrected (data/trajets.json applied), clear of the muscles, the nerves, the basilic vein and the artery.
  {
    id: "Brachial veins",
    refs: [],
    gen(T) {
      let sg = T.pos[T.v0 * 3] < 0 ? -1 : 1,
        t = (C) =>
          p3Tube(
            C.map((p) => [p[0] * sg, p[1], p[2]]),
            0.0015,
          ),
        a = t(P3_BV[0]),
        b = t(P3_BV[1]),
        pos = new Float32Array(a.pos.length + b.pos.length),
        idx = new Uint32Array(a.idx.length + b.idx.length);
      pos.set(a.pos);
      pos.set(b.pos, a.pos.length);
      idx.set(a.idx);
      for (let k = 0; k < b.idx.length; k++) idx[a.idx.length + k] = b.idx[k] + a.pos.length / 3;
      return {
        pos,
        idx,
        rep: 1,
      };
    },
  },
  // Saphenous nerve: the loaded nerve is cut above the ankle. Its last part is added: in front of the medial malleolus beside the great
  // saphenous vein, to the medial border of the foot (points on the left side, x mirrored; the first one is the loaded end).
  {
    id: "Saphenous nerve",
    refs: [],
    gen(T) {
      let sg = T.pos[T.v0 * 3] < 0 ? -1 : 1,
        y = 1 / 0;
      for (let i = T.v0; i < T.v1; i++) y = Math.min(y, T.pos[i * 3 + 1]);
      let a = p3Mid(T, y + 0.002, 0.004);
      return p3Tube([[a[0], a[1] + 0.02, a[2]], a, ...P3_SA.map((p) => [p[0] * sg, p[1], p[2]])], 0.001);
    },
  },
];
var P3_SA = [
  [0.0655, 0.097, -0.01],
  [0.063, 0.087, -0.004],
  [0.063, 0.08, 0.004],
  [0.0645, 0.074, 0.014],
  [0.066, 0.069, 0.024],
  [0.067, 0.064, 0.034],
  [0.068, 0.059, 0.044],
];
var P3_BV = [
  [
    [0.232, 1.064, -0.016],
    [0.23, 1.074, -0.0148],
    [0.2305, 1.078, -0.01],
    [0.2268, 1.081, -0.0062],
    [0.2205, 1.087, -0.0075],
    [0.2185, 1.094, -0.009],
    [0.2182, 1.1, -0.0097],
    [0.2161, 1.11, -0.0106],
    [0.2125, 1.12, -0.0111],
    [0.2065, 1.13, -0.0102],
    [0.1992, 1.14, -0.0096],
    [0.1918, 1.15, -0.0125],
    [0.1867, 1.16, -0.0174],
    [0.1822, 1.17, -0.0225],
    [0.1805, 1.177, -0.0245],
    [0.1774, 1.185, -0.027],
  ],
  [
    [0.232, 1.064, -0.016],
    [0.23, 1.074, -0.0148],
    [0.2318, 1.083, -0.0105],
    [0.2312, 1.092, -0.0062],
    [0.2262, 1.1, -0.0047],
    [0.2226, 1.11, -0.0068],
    [0.218, 1.12, -0.0065],
    [0.2107, 1.13, -0.0052],
    [0.2025, 1.14, -0.0044],
    [0.1949, 1.15, -0.0065],
    [0.1885, 1.155, -0.0104],
    [0.1867, 1.16, -0.0174],
    [0.1845, 1.166, -0.02],
  ],
];

// ---- Phase 2: fascias (see app.js), against the real muscle surfaces.
// Limb and trunk frames. p2Axis: principal axis of some bones through their centroid; radial depth from it (s = arc around it measured
// from the front, t = along it) or, for septa, circumferential depth (arc length around the axis at the point's own radius).
function p2Axis(L, circ) {
  let c = [0, 0, 0],
    n = 0;
  for (let p of L) for (let i = p.v0; i < p.v1; i++, n++) for (let k = 0; k < 3; k++) c[k] += p.pos[i * 3 + k];
  c = c.map((v) => v / n);
  let M = [0, 0, 0, 0, 0, 0, 0, 0, 0];
  for (let p of L)
    for (let i = p.v0; i < p.v1; i++) {
      let d = [0, 1, 2].map((k) => p.pos[i * 3 + k] - c[k]);
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) M[a * 3 + b] += d[a] * d[b];
    }
  let a = [0, 1, 0];
  for (let it = 0; it < 50; it++) {
    let v = [0, 1, 2].map((r) => M[r * 3] * a[0] + M[r * 3 + 1] * a[1] + M[r * 3 + 2] * a[2]),
      l = Math.hypot(...v);
    a = v.map((x) => x / l);
  }
  let e1 = [-a[2] * a[0], -a[2] * a[1], 1 - a[2] * a[2]],
    l1 = Math.hypot(...e1);
  e1 = e1.map((x) => x / l1);
  let e2 = [a[1] * e1[2] - a[2] * e1[1], a[2] * e1[0] - a[0] * e1[2], a[0] * e1[1] - a[1] * e1[0]],
    loc = (x, y, z) => {
      let d = [x - c[0], y - c[1], z - c[2]],
        t = d[0] * a[0] + d[1] * a[1] + d[2] * a[2],
        u = [d[0] - t * a[0], d[1] - t * a[1], d[2] - t * a[2]];
      return [t, u, Math.hypot(...u), Math.atan2(u[0] * e2[0] + u[1] * e2[1] + u[2] * e2[2], u[0] * e1[0] + u[1] * e1[1] + u[2] * e1[2])];
    },
    key = (circ ? "axc" : "axr") + L.map((p) => p.key).join(","),
    proj,
    dir,
    depth;
  if (circ) {
    proj = (x, y, z, q) => {
      let [t, , r, f] = loc(x, y, z);
      q[0] = r;
      q[1] = t;
      q[2] = f * r;
      return q;
    };
    depth = (x, y, z) => {
      let [, , r, f] = loc(x, y, z);
      return f * r;
    };
    dir = (x, y, z, o) => {
      let [, u, r] = loc(x, y, z),
        w = [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]];
      r = r || 1;
      o[0] = w[0] / r;
      o[1] = w[1] / r;
      o[2] = w[2] / r;
      return o;
    };
  } else {
    proj = (x, y, z, q) => {
      let [t, , r, f] = loc(x, y, z);
      q[0] = f * 0.015;
      q[1] = t;
      q[2] = r;
      return q;
    };
    depth = (x, y, z) => loc(x, y, z)[2];
    dir = (x, y, z, o) => {
      let [, u, r] = loc(x, y, z);
      r = r || 1;
      o[0] = u[0] / r;
      o[1] = u[1] / r;
      o[2] = u[2] / r;
      return o;
    };
  }
  return {
    proj,
    dir,
    depth,
    ray: (L2, open) => p1C(key, L2, proj, dir, open),
  };
}
// Trunk: radial depth from the vertical axis at the abdominal wall's centre (x = 0, z = centre of transversus abdominis on both sides).
function p2Trunk(L) {
  let z0 = 1 / 0,
    z1 = -1 / 0,
    r = 0,
    n = 0;
  for (let p of L)
    for (let i = p.v0; i < p.v1; i++) {
      z0 = Math.min(z0, p.pos[i * 3 + 2]);
      z1 = Math.max(z1, p.pos[i * 3 + 2]);
    }
  let zc = (z0 + z1) / 2;
  for (let p of L)
    for (let i = p.v0; i < p.v1; i++) {
      r += Math.hypot(p.pos[i * 3], p.pos[i * 3 + 2] - zc);
      n++;
    }
  let proj = p1Rad(zc, r / n),
    dir = (x, y, z, o) => {
      let l = Math.hypot(x, z - zc) || 1;
      o[0] = x / l;
      o[1] = 0;
      o[2] = (z - zc) / l;
      return o;
    };
  return {
    proj,
    dir,
    depth: (x, y, z) => Math.hypot(x, z - zc),
    ray: (L2, open) => p1C("trunk" + zc.toFixed(4), L2, proj, dir, open),
  };
}
var P2_PM = P1_PM,
  P2_FR = [p1Front, P1_ZF, P1_Z],
  p2Flat = (R) => [].concat(...Object.values(R)).filter(Boolean),
  P2_BACK = [
    "Iliocostalis lumborum muscle",
    "Iliocostalis thoracis muscle",
    "Longissimus thoracis muscle",
    "Spinalis thoracis muscle",
    "Multifidus lumborum muscle",
    "Multifidus thoracis muscle",
    "Quadratus lumborum muscle",
    "Psoas major",
    P1_LD,
    "Serratus posterior inferior muscle",
    "Transversus abdominis muscle",
    "Internal abdominal oblique muscle",
  ],
  P2_THIGH = [
    "Vastus medialis muscle",
    "Vastus lateralis muscle",
    "Vastus intermedius muscle",
    "Rectus femoris muscle",
    "Sartorius muscle",
    "Gracilis muscle",
    "Adductor longus",
    "Adductor brevis",
    "Adductor magnus",
    "Long head of biceps femoris",
    "Short head of biceps femoris",
    "Semimembranosus muscle",
    "Semitendinosus muscle",
  ],
  P2_LEG = [
    "Tibialis anterior muscle",
    "Extensor digitorum longus",
    "Extensor hallucis longus",
    "Fibularis longus muscle",
    "Fibularis brevis muscle",
    "Soleus muscle",
    "Medial head of gastrocnemius",
    "Lateral head of gastrocnemius",
    "Tibialis posterior muscle",
    "Flexor digitorum longus",
    "Flexor hallucis longus",
    "Popliteus muscle",
  ],
  P2_POP = [
    "Medial head of gastrocnemius",
    "Lateral head of gastrocnemius",
    "Semimembranosus muscle",
    "Semitendinosus muscle",
    "Long head of biceps femoris",
    "Short head of biceps femoris",
    "Plantaris muscle",
    "Popliteus muscle",
  ],
  P2_DEL = [...P1_DE, "Scapular spinal part of deltoid muscle"],
  P2_VEINS = ["Cephalic vein", "Basilic vein", "Median antebrachial vein", "Median cubital vein"];
// Triangles of sheet T to open where the tubes L pass: centroid inside one of them (front-to-back or side rays) or within g of its surface.
function p2Cut(T, L, g) {
  let R = [
      p1Ray(L, p1Front, P1_ZF, P1_C),
      p1Ray(
        L,
        (x, y, z, q) => ((q[0] = y), (q[1] = z), (q[2] = x), q),
        (x, y, z, o) => ((o[0] = 1), (o[1] = 0), (o[2] = 0), o),
        P1_C,
      ),
    ],
    o = [],
    P = T.pos,
    I = T.idx;
  for (let t = T.i0; t < T.i1; t += 3) {
    let c = [0, 1, 2].map((k) => (P[I[t] * 3 + k] + P[I[t + 1] * 3 + k] + P[I[t + 2] * 3 + k]) / 3);
    if (R[0](...c).some(([u, w]) => c[2] > u - g && c[2] < w + g) || R[1](...c).some(([u, w]) => c[0] > u - g && c[0] < w + g)) o.push(t);
  }
  return o;
}
// Sheet out of the volumes L along the axis (x, y or z) nearest each vertex's normal, to the nearest free side: one pass per axis.
var P2_AX = [
  [(x, y, z, q) => ((q[0] = y), (q[1] = z), (q[2] = x), q), (x, y, z, o) => ((o[0] = 1), (o[1] = 0), (o[2] = 0), o), (x, y, z) => x, "ax0"],
  [(x, y, z, q) => ((q[0] = z), (q[1] = x), (q[2] = y), q), (x, y, z, o) => ((o[0] = 0), (o[1] = 1), (o[2] = 0), o), (x, y, z) => y, "ax1"],
  [p1Front, P1_ZF, P1_Z, "front"],
];
// Obstacles cropped to the box of the sheet (+5 cm, so the muscles crossing its rays stay whole): only their triangles there, with the orientation of the whole mesh.
function p2Crop(L, T) {
  let m = [1 / 0, 1 / 0, 1 / 0],
    M = [-1 / 0, -1 / 0, -1 / 0];
  for (let i = T.v0; i < T.v1; i++)
    for (let k = 0; k < 3; k++) {
      m[k] = Math.min(m[k], T.pos[i * 3 + k] - 0.05);
      M[k] = Math.max(M[k], T.pos[i * 3 + k] + 0.05);
    }
  return L.map((p) => {
    let P = p.pos,
      I = p.idx,
      V = 0,
      o = [];
    for (let t = p.i0; t < p.i1; t += 3) {
      let a = I[t] * 3,
        b = I[t + 1] * 3,
        c = I[t + 2] * 3;
      V +=
        P[a] * ((P[b + 1] - P[a + 1]) * (P[c + 2] - P[a + 2]) - (P[b + 2] - P[a + 2]) * (P[c + 1] - P[a + 1])) +
        P[a + 1] * ((P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2])) +
        P[a + 2] * ((P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[c] - P[a]));
      let ok = 0;
      for (let k = 0; k < 3; k++) {
        let lo = Math.min(P[a + k], P[b + k], P[c + k]),
          hi = Math.max(P[a + k], P[b + k], P[c + k]);
        if (hi >= m[k] && lo <= M[k]) ok++;
      }
      if (ok === 3) o.push(I[t], I[t + 1], I[t + 2]);
    }
    return {
      pos: P,
      idx: Uint32Array.from(o),
      v0: p.v0,
      v1: p.v1,
      i0: 0,
      i1: o.length,
      sg: V < 0 ? -1 : 1,
    };
  }).filter((p) => p.i1);
}
function p2Out3(T, L) {
  L = p2Crop(L, T);
  let N = p2Normals(T),
    w = new Uint8Array(T.v1 - T.v0),
    r = {
      tot: 0,
      bad: 0,
      max: 0,
    };
  for (let k = 0; k < w.length; k++) {
    let a = Math.abs(N[k * 3]),
      b = Math.abs(N[k * 3 + 1]),
      c = Math.abs(N[k * 3 + 2]);
    w[k] = a >= b && a >= c ? 0 : b >= c ? 1 : 2;
  }
  P2_AX.forEach(([pr, dr, dp, key], j) => {
    let I = p1Ray(L, pr, dr, P1_C),
      q = [0, 0, 0],
      s = p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d, k) => {
          if (w[k] !== j) return null;
          let a = I(x, y, z);
          return a.length ? p1Gap(d, a, -1 / 0, 1 / 0, P1_M) : null;
        },
        dr,
        dp,
        T.r,
        0.008,
      );
    r.tot += s.tot;
    r.bad += s.bad;
    r.max = Math.max(r.max, s.max);
  });
  return r;
}
// Sheet out of the volumes on its ray, to the nearest free side.
var p2Out = (T, ray, F) =>
  p1Push(
    T.pos,
    T.v0,
    T.v1,
    (x, y, z, d) => {
      let I = ray(x, y, z);
      return I.length ? p1Gap(d, I, -1 / 0, 1 / 0, P1_M) : null;
    },
    F.dir,
    F.depth,
    T.r,
    0.01,
  );
// Tube T off sheet S (circumferential rays around the bones' axis), to the side where part G lies (its compartment), 1.5 radii clear.
function p2OffSheet(T, S, bones, G, an) {
  let A = p2Axis(bones, 1),
    h = A.ray([S], 2),
    c = [0, 0, 0],
    n = 0;
  for (let i = G.v0; i < G.v1; i++, n++) for (let k = 0; k < 3; k++) c[k] += G.pos[i * 3 + k];
  c = c.map((v) => v / n);
  let ag = A.depth(...c) / Math.max(1e-6, A.proj(...c, [0, 0, 0])[0]);
  return p1Push(
    T.pos,
    T.v0,
    T.v1,
    (x, y, z, d) => {
      let H = h(x, y, z);
      if (!H.length) return null;
      let q = A.proj(x, y, z, [0, 0, 0]),
        s = ag * q[0] > d ? 1 : -1;
      return s > 0 ? [H[H.length - 1] + 1.5 * T.r, 1 / 0] : [-1 / 0, H[0] - 1.5 * T.r];
    },
    A.dir,
    A.depth,
    T.r,
    0.015,
    an,
  );
}
// Fixes: same form as phase 1 (r: fixed half-thickness for a sheet; refs ending in * take both sides, for a midline fascia).
export var p2Fix = [
  // 1. Clavipectoral fascia: out of pectoralis major and minor, subclavius and the clavicle (front-to-back rays).
  // Its lower part (clavi-pectoro-axillary) reaches the axilla: out of the muscles there too.
  {
    id: "Clavipectoral fascia",
    r: 4e-4,
    refs: [
      ...P2_PM,
      P1_pm,
      "Subclavius muscle",
      "Clavicle",
      P1_LD,
      P1_TM,
      P1_SA,
      P1_CB,
      "Short head of biceps brachii",
      "Medial head of triceps brachii",
      ...P1_IC,
    ],
    run(T, R) {
      return p2Out3(T, p2Flat(R));
    },
  },
  // 2. Pectoral fascia: strictly on the front of pectoralis major. Above the muscle (infraclavicular part) the pectoral nerves are kept
  // under it: they reach the muscle through the clavipectoral fascia, not through this one.
  {
    id: "Pectoral fascia",
    r: 4e-4,
    refs: P2_PM,
    run(T, R) {
      let I = p1C(
        "front",
        P2_PM.map((k) => R[k]),
        p1Front,
        P1_ZF,
      );
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let a = I(x, y, z);
          return a.length ? [p1Top(a) + P1_M, 1 / 0] : null;
        },
        P1_ZF,
        P1_Z,
        T.r,
        0.01,
      );
    },
  },
  ...["Lateral pectoral nerve", "Medial pectoral nerve"].map((id) => ({
    id,
    refs: [...P2_PM, "Pectoral fascia"],
    run(T, R) {
      let I = p1C(
          "front",
          P2_PM.map((k) => R[k]),
          p1Front,
          P1_ZF,
        ),
        h = p1C("front", [R["Pectoral fascia"]], p1Front, P1_ZF, 2);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          if (I(x, y, z).length) return null;
          let H = h(x, y, z);
          return H.length ? [-1 / 0, H[0] - 1.5 * T.r] : null;
        },
        P1_ZF,
        P1_Z,
        T.r,
        0.008,
      );
    },
  })),
  // 4. Thoracolumbar fascia, three layers: out of the back muscles (erector spinae, quadratus lumborum, psoas, latissimus dorsi...).
  ...["Anterior", "Middle", "Posterior"].map((l) => ({
    id: l + " layer of thoracolumbar fascia",
    r: 4e-4,
    refs: P2_BACK,
    run(T, R) {
      return p2Out(T, p1C("front", p2Flat(R), p1Front, P1_ZF), {
        dir: P1_ZF,
        depth: P1_Z,
      });
    },
  })),
  // 5. Transversalis fascia: on the deep face of the first muscle met from the inside (transversus, rectus, quadratus lumborum, psoas,
  // iliacus), 1.6 to 2.4 mm in, which leaves room for the posterior layer of the rectus sheath.
  {
    id: "Transversalis fascia",
    r: 4e-4,
    refs: ["Transversus abdominis muscle*", "Rectus abdominis muscle*", "Quadratus lumborum muscle*", "Psoas major*", "Iliacus muscle*"],
    run(T, R) {
      let L = p2Flat(R),
        W = p2Trunk(R["Transversus abdominis muscle*"]),
        I = W.ray(L);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let a = I(x, y, z);
          return a.length ? [a[0][0] - 0.0024, a[0][0] - 0.0016] : null;
        },
        W.dir,
        W.depth,
        T.r,
        0.012,
      );
    },
  },
  // 6. Intermuscular septa of the thigh: out of the muscles around the femur (circumferential rays); the medial one also off the femoral vessels.
  // 7. Superficial fibular nerve off the anterior septum of the leg, to the side of fibularis longus (lateral compartment), before the
  // septa move so they then clear it.
  ...[["Superficial fibular nerve", "Anterior intermuscular septum of leg", ["Tibia", "Fibula"], "Fibularis longus muscle", []]].map(
    ([id, sp, bo, g, an]) => ({
      id,
      refs: [sp, ...bo, g],
      anchors: an,
      run(T, R, A) {
        return p2OffSheet(
          T,
          R[sp],
          bo.map((k) => R[k]),
          R[g],
          an.map((k) => A[k]).filter(Boolean),
        );
      },
    }),
  ),
  // The femoral vessels run across the medial septum's surface in the model: the septum is opened where they pass (cut: its triangles
  // inside the vessels' lumen, about an eighth of it).
  ...[
    ["Medial femoral intermuscular septum", ["Femoral artery", "Femoral vein"]],
    ["Lateral femoral intermuscular septum", []],
  ].map(([id, ex]) => ({
    id,
    r: 4e-4,
    refs: [...P2_THIGH, "Gluteus maximus muscle", ...ex],
    run(T, R) {
      return p2Out3(
        T,
        [...P2_THIGH, "Gluteus maximus muscle"].map((k) => R[k]),
      );
    },
    cut: ex.length
      ? (T, R) =>
          p2Cut(
            T,
            ex.map((k) => R[k]),
            0,
          )
      : null,
  })),
  // 7. Septa of the leg: anterior and posterior around the tibia and fibula (circumferential), transverse radial; the anterior one also
  // off the superficial fibular nerve.
  ...[
    ["Anterior intermuscular septum of leg", 1, ["Superficial fibular nerve"]],
    ["Posterior intermuscular septum of leg", 1, []],
    ["Transverse intermuscular septum of leg", 0, []],
  ].map(([id, circ, ex]) => ({
    id,
    r: 4e-4,
    refs: [...P2_LEG, "Plantaris muscle", ...ex],
    run(T, R) {
      return p2Out3(
        T,
        [...P2_LEG, "Plantaris muscle", ...ex].map((k) => R[k]),
      );
    },
  })),
  // 7. Superficial fibular nerve: deep to the crural fascia, then through it in the lower third of the leg (course: it becomes
  // subcutaneous in the lower part of the leg).
  {
    id: "Superficial fibular nerve",
    refs: ["Tibia", "Fibula", "Crural fascia"],
    run(T, R) {
      let A = p2Axis([R.Tibia, R.Fibula]),
        h = A.ray([R["Crural fascia"]], 2),
        y0 = 1 / 0,
        y1 = -1 / 0;
      for (let i = R.Tibia.v0; i < R.Tibia.v1; i++) {
        y0 = Math.min(y0, R.Tibia.pos[i * 3 + 1]);
        y1 = Math.max(y1, R.Tibia.pos[i * 3 + 1]);
      }
      let yl = y0 + (y1 - y0) / 3;
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let H = h(x, y, z);
          if (!H.length) return null;
          return y > yl ? [-1 / 0, H[0] - 1.5 * T.r] : [H[H.length - 1] + 1.5 * T.r, 1 / 0];
        },
        A.dir,
        A.depth,
        T.r,
        0.012,
      );
    },
  },
  // 8. Popliteal fascia: on the muscles bordering the popliteal fossa (back-to-front rays), left spanning the fossa where they are farther than 8 mm.
  {
    id: "Popliteal fascia",
    r: 4e-4,
    refs: P2_POP,
    run(T, R) {
      let pr = (x, y, z, q) => ((q[0] = x), (q[1] = y), (q[2] = -z), q),
        dr = (x, y, z, o) => ((o[0] = 0), (o[1] = 0), (o[2] = -1), o),
        I = p1C(
          "back",
          P2_POP.map((k) => R[k]),
          pr,
          dr,
        );
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let a = I(x, y, z);
          if (!a.length) return null;
          let t = p1Top(a);
          return d - t > 0.008 ? null : [t + P1_M, t + 0.0015];
        },
        dr,
        (x, y, z) => -z,
        T.r,
        0.01,
      );
    },
  },
  // 9. Deltoid fascia on the outer face of the deltoid (radial from the humerus); superficial temporal fascia on the outer face of temporalis.
  {
    id: "Deltoid fascia",
    r: 4e-4,
    refs: P2_DEL,
    run(T, R) {
      return p2Out3(
        T,
        P2_DEL.map((k) => R[k]),
      );
    },
  },
  {
    id: "Superficial layer of temporal fascia",
    r: 4e-4,
    refs: ["Temporalis muscle", "Temporoparietalis muscle"],
    run(T, R) {
      let pr = (x, y, z, q) => ((q[0] = y), (q[1] = z), (q[2] = Math.abs(x)), q),
        dr = (x, y, z, o) => ((o[0] = Math.sign(x) || 1), (o[1] = 0), (o[2] = 0), o);
      return p2Out3(T, [R["Temporalis muscle"], R["Temporoparietalis muscle"]]);
    },
  },
  // 8. Small saphenous vein: superficial to the crural fascia in the calf, through the popliteal fascia halfway up it, deep to it above,
  // to the popliteal vein (back-to-front rays; kept attached to the popliteal vein).
  {
    id: "Small saphenous vein",
    refs: ["Popliteal fascia", "Crural fascia"],
    anchors: ["Popliteal vein"],
    run(T, R, A) {
      let pr = (x, y, z, q) => ((q[0] = x), (q[1] = y), (q[2] = -z), q),
        dr = (x, y, z, o) => ((o[0] = 0), (o[1] = 0), (o[2] = -1), o),
        pf = R["Popliteal fascia"],
        h = p1C("back", [pf, R["Crural fascia"]], pr, dr, 2),
        y0 = 1 / 0,
        y1 = -1 / 0;
      for (let i = pf.v0; i < pf.v1; i++) {
        y0 = Math.min(y0, pf.pos[i * 3 + 1]);
        y1 = Math.max(y1, pf.pos[i * 3 + 1]);
      }
      let yp = (y0 + y1) / 2;
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let H = h(x, y, z);
          if (!H.length) return null;
          return y < yp ? [H[H.length - 1] + 1.5 * T.r, 1 / 0] : [-1 / 0, H[0] - 1.5 * T.r];
        },
        dr,
        (x, y, z) => -z,
        T.r,
        0.012,
        [A["Popliteal vein"]].filter(Boolean),
      );
    },
  },
  // 3. Superficial veins of the forearm: over the antebrachial fascia, centre 1.5 radii out (radial from the radius and ulna).
  ...P2_VEINS.map((id) => ({
    id,
    refs: ["Radius", "Ulna", "Antebrachial fascia"],
    run(T, R) {
      let A = p2Axis([R.Radius, R.Ulna]),
        h = A.ray([R["Antebrachial fascia"]], 2);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let H = h(x, y, z);
          return H.length ? [H[H.length - 1] + 1.5 * T.r, 1 / 0] : null;
        },
        A.dir,
        A.depth,
        T.r,
        0.012,
      );
    },
  })),
];
// Procedural fascias (course: data/ syntheses). Each generator takes the loaded parts it is built on and returns {pos, idx} in world space
// (hiatus: also cut, the fascia lata triangles to open). Built from the real surfaces; no fixed coordinates.
// Vertex normals of a part (area-weighted, outward from its signed volume).
function p2Normals(p) {
  let P = p.pos,
    I = p.idx,
    N = new Float32Array((p.v1 - p.v0) * 3),
    V = 0;
  for (let t = p.i0; t < p.i1; t += 3) {
    let a = I[t] * 3,
      b = I[t + 1] * 3,
      c = I[t + 2] * 3;
    V +=
      P[a] * ((P[b + 1] - P[a + 1]) * (P[c + 2] - P[a + 2]) - (P[b + 2] - P[a + 2]) * (P[c + 1] - P[a + 1])) +
      P[a + 1] * ((P[b + 2] - P[a + 2]) * (P[c] - P[a]) - (P[b] - P[a]) * (P[c + 2] - P[a + 2])) +
      P[a + 2] * ((P[b] - P[a]) * (P[c + 1] - P[a + 1]) - (P[b + 1] - P[a + 1]) * (P[c] - P[a]));
  }
  let sg = V < 0 ? -1 : 1;
  for (let t = p.i0; t < p.i1; t += 3) {
    let a = I[t],
      b = I[t + 1],
      c = I[t + 2],
      ux = P[b * 3] - P[a * 3],
      uy = P[b * 3 + 1] - P[a * 3 + 1],
      uz = P[b * 3 + 2] - P[a * 3 + 2],
      vx = P[c * 3] - P[a * 3],
      vy = P[c * 3 + 1] - P[a * 3 + 1],
      vz = P[c * 3 + 2] - P[a * 3 + 2],
      n = [(uy * vz - uz * vy) * sg, (uz * vx - ux * vz) * sg, (ux * vy - uy * vx) * sg];
    for (let v of [a, b, c]) for (let k = 0; k < 3; k++) N[(v - p.v0) * 3 + k] += n[k];
  }
  for (let i = 0; i < N.length; i += 3) {
    let l = Math.hypot(N[i], N[i + 1], N[i + 2]) || 1;
    N[i] /= l;
    N[i + 1] /= l;
    N[i + 2] /= l;
  }
  return N;
}
// Grid of (nu x nv) points f(u, v) -> [x, y, z] as a triangle mesh; skip(i, j) leaves a cell out (a hole).
function p2Grid(nu, nv, f, skip) {
  let pos = new Float32Array(nu * nv * 3),
    idx = [];
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) pos.set(f(i / (nu - 1), j / (nv - 1)), (j * nu + i) * 3);
  for (let j = 0; j < nv - 1; j++)
    for (let i = 0; i < nu - 1; i++) {
      if (skip && skip(i, j, pos)) continue;
      let a = j * nu + i;
      idx.push(a, a + 1, a + nu, a + 1, a + nu + 1, a + nu);
    }
  return {
    pos,
    idx: new Uint32Array(idx),
  };
}
// Rectus sheath: the rectus abdominis surface offset outward, front layer whole (1.2 mm off), back layer (0.8 mm off) only above the
// arcuate line, at a quarter of the muscle's height from its lower end: below it only the transversalis fascia lies behind the muscle.
// The model's internal oblique already wraps the rectus (its aponeurosis forms the sheath), so the sheet is then kept out of the broad
// muscles, which leaves no coplanar faces for z-fighting.
function p2RectusSheath(R) {
  let p = R["Rectus abdominis muscle"],
    N = p2Normals(p),
    P = p.pos,
    I = p.idx,
    y0 = 1 / 0,
    y1 = -1 / 0;
  for (let i = p.v0; i < p.v1; i++) {
    y0 = Math.min(y0, P[i * 3 + 1]);
    y1 = Math.max(y1, P[i * 3 + 1]);
  }
  let ya = y0 + (y1 - y0) / 4,
    pos = [],
    idx = [];
  for (let [front, off] of [
    [1, 0.0012],
    [0, 8e-4],
  ]) {
    let map = new Map();
    for (let t = p.i0; t < p.i1; t += 3) {
      let v = [I[t], I[t + 1], I[t + 2]],
        nz = v.reduce((s, k) => s + N[(k - p.v0) * 3 + 2], 0) / 3,
        cy = v.reduce((s, k) => s + P[k * 3 + 1], 0) / 3;
      if (front ? nz < -0.25 : nz >= -0.25 || cy < ya) continue;
      for (let k of v) {
        if (!map.has(k)) {
          map.set(k, pos.length / 3);
          pos.push(...[0, 1, 2].map((c) => P[k * 3 + c] + N[(k - p.v0) * 3 + c] * off));
        }
      }
      idx.push(...v.map((k) => map.get(k)));
    }
  }
  let g = {
    pos: new Float32Array(pos),
    idx: new Uint32Array(idx),
    arc: ya,
  };
  return p2Clear(
    g,
    ["Internal abdominal oblique muscle", "Transversus abdominis muscle", "External abdominal oblique muscle"].map((k) => R[k]),
  );
}
// Axillary fascia: the floor of the axilla, a concave sheet (domed up into the axilla) between the lower border of pectoralis major in
// front, latissimus dorsi and teres major behind, the serratus anterior medially and the arm muscles laterally, at the height of the
// anterior axillary fold; then kept out of the muscles (vertical rays).
function p2Axillary(R) {
  let pm = P1_PM.map((k) => R[k]),
    ld = [R[P1_LD], R[P1_TM]],
    sa = [R[P1_SA]],
    arm = [R[P1_CB], R["Short head of biceps brachii"], R["Long head of triceps brachii"]],
    each = (L, f) => {
      for (let p of L)
        for (let i = p.v0; i < p.v1; i++) f(Math.abs(p.pos[i * 3]), p.pos[i * 3 + 1], p.pos[i * 3 + 2], Math.sign(p.pos[i * 3]));
    };
  let sx = 1;
  each(sa, (x, y, z, s) => {
    sx = s;
  });
  let yF = 1 / 0;
  each(pm, (x, y) => {
    if (x > 0.12 && x < 0.17) yF = Math.min(yF, y);
  });
  // lateral wall (serratus) and arm, within 3 cm under the fold
  let xm = 0,
    xa = 1 / 0,
    zA = 1 / 0,
    zP = -1 / 0;
  each(sa, (x, y, z) => {
    if (y < yF + 0.01 && y > yF - 0.03) xm = Math.max(xm, x);
  });
  each(arm, (x, y, z) => {
    if (y < yF + 0.01 && y > yF - 0.04 && x > xm) xa = Math.min(xa, x);
  });
  // front and back edges: the nearest pectoralis major and latissimus dorsi / teres major points over that span, the window widened
  // (1 cm steps) until both are found.
  for (let e = 0; e < 6 && !(zA < 1 / 0 && zP > -1 / 0); e++) {
    let g = 0.01 * e;
    if (!(zA < 1 / 0))
      each(pm, (x, y, z) => {
        if (x > xm - g && x < xa + g && y < yF + 0.03 + g) zA = Math.min(zA, z);
      });
    if (!(zP > -1 / 0))
      each(ld, (x, y, z) => {
        if (x > xm - 0.01 - g && x < xa + g && y < yF + 0.03 + g) zP = Math.max(zP, z);
      });
  }
  if (![xm, xa, zA, zP, yF].every(Number.isFinite) || !(xa > xm && zA > zP)) return null;
  // at the level of the anterior axillary fold (the posterior muscles go much lower down the trunk, so their low point is not the fold),
  // domed 30 % of the span up into the axilla; then kept out of the muscles
  let w = Math.min(xa - xm, zA - zP),
    g = p2Grid(14, 10, (u, v) => [
      sx * (xm + (xa - xm) * u),
      yF + 0.3 * w * Math.sin(Math.PI * u) * Math.sin(Math.PI * v),
      zP + (zA - zP) * v,
    ]);
  return p2Clear(g, [...pm, ...ld, ...sa, ...arm]);
}
// Keep a generated sheet out of the volumes L (3-axis exit, as for the loaded fascias).
function p2Clear(g, L) {
  let T = {
    pos: g.pos,
    idx: g.idx,
    v0: 0,
    v1: g.pos.length / 3,
    i0: 0,
    i1: g.idx.length,
    r: 4e-4,
  };
  p2Out3(T, L.filter(Boolean));
  return g;
}
// Saphenous opening and cribriform fascia: where the great saphenous vein turns deep to join the femoral vein, an oval opening
// (3.5 x 2 cm, long axis vertical) is cut in the fascia lata and filled by a thin membrane 0.5 mm deeper, holed where the great
// saphenous vein and the anterior cutaneous branches of the femoral nerve pass.
function p2Hiatus(R) {
  let G = R["Great saphenous vein"],
    V = R["Femoral vein"],
    FL = R["Fascia lata"],
    J = null,
    bd = 1 / 0;
  for (let i = G.v0; i < G.v1; i++)
    for (let j = V.v0; j < V.v1; j += 2) {
      let d = (G.pos[i * 3] - V.pos[j * 3]) ** 2 + (G.pos[i * 3 + 1] - V.pos[j * 3 + 1]) ** 2 + (G.pos[i * 3 + 2] - V.pos[j * 3 + 2]) ** 2;
      if (d < bd) {
        bd = d;
        J = [G.pos[i * 3], G.pos[i * 3 + 1], G.pos[i * 3 + 2]];
      }
    }
  // centre: the fascia lata vertex nearest the junction; frame: x and y in the sheet (it faces forward there)
  let C = null;
  bd = 1 / 0;
  for (let i = FL.v0; i < FL.v1; i++) {
    let d = (FL.pos[i * 3] - J[0]) ** 2 + (FL.pos[i * 3 + 1] - J[1]) ** 2 + (FL.pos[i * 3 + 2] - J[2]) ** 2;
    if (d < bd) {
      bd = d;
      C = [FL.pos[i * 3], FL.pos[i * 3 + 1], FL.pos[i * 3 + 2]];
    }
  }
  if (bd > 0.03 ** 2) return null;
  // only the front of the sheet near the opening (the fascia lata wraps the whole thigh: its back face has the same x, y)
  let ea = 0.0175,
    eb = 0.01,
    inE = (x, y, s, z) => Math.abs(z - C[2]) < 0.015 && ((y - C[1]) / (ea * s)) ** 2 + ((x - C[0]) / (eb * s)) ** 2 < 1,
    cut = [];
  for (let t = FL.i0; t < FL.i1; t += 3) {
    let cx = 0,
      cy = 0,
      cz = 0;
    for (let k = 0; k < 3; k++) {
      cx += FL.pos[FL.idx[t + k] * 3] / 3;
      cy += FL.pos[FL.idx[t + k] * 3 + 1] / 3;
      cz += FL.pos[FL.idx[t + k] * 3 + 2] / 3;
    }
    if (inE(cx, cy, 1, cz)) cut.push(t);
  }
  // membrane: z from the nearest fascia lata vertex outside the opening, 0.5 mm deeper; holes around the passing vessels and nerves
  let rim = [];
  for (let i = FL.v0; i < FL.v1; i++) {
    let x = FL.pos[i * 3],
      y = FL.pos[i * 3 + 1],
      z = FL.pos[i * 3 + 2];
    if (!inE(x, y, 1, z) && inE(x, y, 1.6, z)) rim.push([x, y, z]);
  }
  if (rim.length < 6) return null;
  let zAt = (x, y) => {
    let s = 0,
      w = 0;
    for (let r of rim) {
      let d = 1 / ((r[0] - x) ** 2 + (r[1] - y) ** 2 + 1e-8);
      s += d * r[2];
      w += d;
    }
    return s / w - 5e-4;
  };
  let pass = [G, R["Anterior cutaneous branches of femoral nerve"]].filter(Boolean),
    hole = (x, y, z) =>
      pass.some((p) => {
        for (let i = p.v0; i < p.v1; i += 2)
          if ((p.pos[i * 3] - x) ** 2 + (p.pos[i * 3 + 1] - y) ** 2 + (p.pos[i * 3 + 2] - z) ** 2 < 0.003 ** 2) return true;
      }),
    n = 16;
  let g = p2Grid(
    n,
    n,
    (u, v) => {
      let a = u * 2 - 1,
        b = v * 2 - 1,
        r = Math.max(Math.abs(a), Math.abs(b)),
        s = r ? Math.hypot(a, b) / r : 1,
        x = C[0] + (a / s) * eb * 1.02,
        y = C[1] + (b / s) * ea * 1.02;
      return [x, y, zAt(x, y)];
    },
    (i, j, P) => {
      let k = (j * n + i) * 3;
      return hole(P[k], P[k + 1], P[k + 2]);
    },
  );
  return {
    ...g,
    cut,
    centre: C,
  };
}
// Vastoadductor membrane: roof of the adductor canal, between vastus medialis and the adductors (longus, magnus), in front of the femoral
// vessels and deep to sartorius. Each slice through the canal (where sartorius lies over the femoral artery) gives a curve from the
// vastus point nearest the artery to the adductor point nearest it, as an arc around the artery on the sartorius side, never nearer
// than its radius + 4 mm.
function p2Vasto(R) {
  let VM = R["Vastus medialis muscle"],
    AD = [R["Adductor longus"], R["Adductor magnus"]],
    SAR = R["Sartorius muscle"],
    FA = R["Femoral artery"],
    slice = (L, y) => {
      let o = [];
      for (let p of L)
        for (let i = p.v0; i < p.v1; i++) {
          if (Math.abs(p.pos[i * 3 + 1] - y) < 0.004) o.push([p.pos[i * 3], p.pos[i * 3 + 1], p.pos[i * 3 + 2]]);
        }
      return o;
    },
    cen = (a) => [0, 1, 2].map((k) => a.reduce((s, p) => s + p[k], 0) / a.length);
  let rows = [];
  for (let y = 0.5; y < 0.95; y += 0.01) {
    let fa = slice([FA], y),
      sr = slice([SAR], y),
      vm = slice([VM], y),
      ad = slice(AD, y);
    if (fa.length < 3 || sr.length < 3 || vm.length < 3 || ad.length < 3) continue;
    let F = cen(fa),
      S = cen(sr);
    if (Math.hypot(F[0] - S[0], F[2] - S[2]) > 0.025) continue;
    let near = (a) => a.reduce((b, p) => (Math.hypot(p[0] - F[0], p[2] - F[2]) < Math.hypot(b[0] - F[0], b[2] - F[2]) ? p : b)),
      A = near(vm),
      B = near(ad),
      d = [S[0] - F[0], S[2] - F[2]],
      l = Math.hypot(...d) || 1,
      rf = Math.sqrt(fa.reduce((s, p) => s + (p[0] - F[0]) ** 2 + (p[2] - F[2]) ** 2, 0) / fa.length),
      an = (p) => Math.atan2(p[2] - F[2], p[0] - F[0]),
      tA = an(A),
      tB = an(B),
      tS = Math.atan2(d[1], d[0]),
      w = (t) => (((t - tA) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI),
      dB = w(tB);
    // sweep from A to B the way that passes the sartorius side
    let sw = w(tS) < dB ? dB : dB - 2 * Math.PI;
    rows.push([F, tA, sw, Math.hypot(A[0] - F[0], A[2] - F[2]), Math.hypot(B[0] - F[0], B[2] - F[2]), rf + 0.004, y]);
  }
  if (rows.length < 4) return null;
  let nv = rows.length,
    g = {
      ...p2Grid(17, nv, (u, v) => {
        let [F, t0, sw, rA, rB, rm, y] = rows[Math.round(v * (nv - 1))],
          t = t0 + sw * u,
          r = Math.max(rA + (rB - rA) * u, u > 0.1 && u < 0.9 ? rm : 0);
        return [F[0] + r * Math.cos(t), y, F[2] + r * Math.sin(t)];
      }),
      span: [rows[0][6], rows[nv - 1][6]],
    };
  p2Clear(g, [VM, ...AD, SAR, FA, R["Femoral vein"]]);
  // refused (null: the membrane stays documented, not drawn) if it still cuts through the femoral artery: no artefact patch
  return p2Cut(
    {
      pos: g.pos,
      idx: g.idx,
      i0: 0,
      i1: g.idx.length,
    },
    [FA],
    0,
  ).length >
    (0.01 * g.idx.length) / 3
    ? null
    : g;
}
export var p2Gen = [
  {
    id: "Axillary fascia",
    refs: [...P1_PM, P1_LD, P1_TM, P1_SA, P1_CB, "Short head of biceps brachii", "Long head of triceps brachii"],
    gen: p2Axillary,
  },
  {
    id: "Rectus sheath",
    refs: [
      "Rectus abdominis muscle",
      "Internal abdominal oblique muscle",
      "Transversus abdominis muscle",
      "External abdominal oblique muscle",
    ],
    gen: p2RectusSheath,
  },
  {
    id: "Cribriform fascia",
    cuts: "Fascia lata",
    refs: ["Fascia lata", "Great saphenous vein", "Femoral vein"],
    opt: ["Anterior cutaneous branches of femoral nerve"],
    gen: p2Hiatus,
  },
  {
    id: "Vastoadductor membrane",
    refs: ["Vastus medialis muscle", "Adductor longus", "Adductor magnus", "Sartorius muscle", "Femoral artery"],
    opt: ["Femoral vein"],
    gen: p2Vasto,
  },
];

// Axis of a long bone (principal axis of its vertices, when it is over 2.6 times longer than wide) and, per vertex, how much it belongs
// to the shaft: 1 in the middle, 0 at the ends. Other bones keep zeros, and so do the ribs, too curved for one axis.
function boneAxis(pos, out, v0, v1) {
  let n = v1 - v0,
    m = [0, 0, 0],
    C = [0, 0, 0, 0, 0, 0, 0, 0, 0],
    each = (f) => {
      for (let k = v0; k < v1; k++) f(pos[k * 3] - m[0], pos[k * 3 + 1] - m[1], pos[k * 3 + 2] - m[2], k);
    },
    c = [0, 0, 0];
  each((x, y, z) => ((c[0] += x / n), (c[1] += y / n), (c[2] += z / n)));
  m = c;
  each((...p) => {
    for (let i = 0; i < 9; i++) C[i] += (p[(i / 3) | 0] * p[i % 3]) / n;
  });
  let mul = (u) => [0, 3, 6].map((i) => C[i] * u[0] + C[i + 1] * u[1] + C[i + 2] * u[2]),
    d = [0.3, 0.9, 0.31],
    l = 0;
  for (let k = 0; k < 40; k++) {
    d = mul(d);
    l = Math.hypot(...d);
    d = d.map((x) => x / l);
  }
  // l: variance along the axis; the rest is shared by the two others
  if (l < 6.8 * ((C[0] + C[4] + C[8] - l) / 2)) return;
  let half = 0;
  each((x, y, z) => (half = Math.max(half, Math.abs(x * d[0] + y * d[1] + z * d[2]))));
  each((x, y, z, k) => {
    let t = Math.abs(x * d[0] + y * d[1] + z * d[2]) / half;
    out.set([...d.map((q) => Math.round(q * 127)), Math.round(127 * (1 - smoothstep(t, 0.5, 0.85)))], k * 4);
  });
}

// ---- Model files of the light quality (data/modeles, written by outils/modeles.mjs, which describes the format): the structures (nodes: id,
// mesh, place: translation, rotation, scale) and their meshes, each in parts still packed, opened by moteur.openMesh.
export function readModel(buffer) {
  let head = new DataView(buffer),
    size = head.getUint32(4, true),
    { used, materials, nodes, meshes } = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, size))),
    at = 8 + size,
    sets = new Uint16Array(54 * 105 * 2).fill(32768);
  if (head.getUint32(0, true) !== 0x314d5441) throw new Error("modèle illisible");
  for (let k of used) for (let i = 0; i < 105; i++) sets.fill(head.getUint8(at++) * 256 + 128, (k * 105 + i) * 2, (k * 105 + i) * 2 + 2);
  at += -at & 3;
  let numbers = (n) => new Float32Array(buffer, (at += n * 4) - n * 4, n).slice(),
    places = nodes.map(() => numbers(10)),
    floats = meshes.map((parts) => parts.map(() => numbers(14))),
    out = {
      materials,
      nodes: nodes.map(([id, mesh, exact], i) => ({ id, mesh, place: exact || places[i] })),
      meshes: meshes.map((parts, i) =>
        parts.map(([material, what, n, ni, length], j) => {
          let f = floats[i][j],
            bytes = new Uint8Array(buffer, at, length).slice(); // its own copy: a worker is sent these bytes, not the file
          at += length;
          return { material, box: f.slice(8), packed: { what, n, ni, bytes, sets, floats: f.slice(0, 8) } };
        }),
      ),
    };
  if (at !== buffer.byteLength) throw new Error("modèle incomplet");
  return out;
}

// ---- Assembly of a chunk (chunkSpec in app.js says what comes in): the structures one after the other in the same arrays. A generator, which
// stops after each structure: the page, when it has to do it itself, stays responsive. at (of a structure): the number of its first vertex in
// the chunk, when it is not its place here (chunksMake in app.js); its triangles count from there. A mesh that serves both sides is opened once.
export function* assemble({ muscle, bone, structs, keep }) {
  let n = 0,
    s = 0;
  for (let v of structs)
    for (let x of v.parts) {
      n += x.packed ? x.packed.n : x.position.length / 3;
      s += x.packed ? x.packed.ni : x.index.length;
    }
  let pos = new Float32Array(n * 3),
    normal = new Int16Array(n * 3),
    color = new Uint8Array(n * 3),
    fib = muscle ? new Float32Array(n * 4) : null,
    apw = muscle ? new Float32Array(n) : null,
    bo = bone ? new Uint8Array(n * 3) : null,
    ba = bone && new Int8Array(n * 4),
    index = new Uint32Array(s),
    ranges = [],
    boxes = [],
    opened = new Map(),
    open = (packed) => opened.get(packed) || opened.set(packed, moteur.openMesh(packed)).get(packed),
    u = 0,
    h = 0;
  for (let { id, attach, parts, patch } of structs) {
    let v0 = u,
      i0 = h;
    for (let part of parts) {
      let { matrix, normalMatrix, flip, color: L, cartilage } = part,
        { position, normal: N, index: I, relief } = part.packed ? open(part.packed) : part;
      let count = position.length / 3;
      moteur.placeVertices(position, N, matrix, normalMatrix, pos, normal, u);
      for (let k = u * 3, end = (u + count) * 3; k < end; k += 3) {
        color[k] = L.r;
        color[k + 1] = L.g;
        color[k + 2] = L.b;
      }
      if (bone)
        for (let d = 0; d < count; d++) {
          let k = (u + d) * 3;
          if (part.packed) (bo[k] = relief ? relief[d * 2] : 0), (bo[k + 1] = relief ? relief[d * 2 + 1] : 0);
          else if (relief) for (let e = 0; e < 2; e++) bo[k + e] = (relief.array[d * relief.size + e] / relief.unit) * 255;
          bo[k + 2] = cartilage;
        }
      if (muscle) {
        for (let k = u * 4 + 3, end = (u + count) * 4; k < end; k += 4) fib[k] = L.amp;
        apw.fill(L.fb, u, u + count);
      }
      for (let d = 0; d < I.length; d += 3) {
        index[h++] = I[d] + u;
        index[h++] = I[d + (flip ? 2 : 1)] + u;
        index[h++] = I[d + (flip ? 1 : 2)] + u;
      }
      u += count;
    }
    ranges.push([v0, u, i0, h]);
    nWeld(pos, normal, index, v0, u, i0, h);
    if (bone && !/\b(ribs?|cartilage|sternum|nasal|canine|incisor|premolar|molar)\b/i.test(id)) boneAxis(pos, ba, v0, u);
    if (muscle) {
      // The fibrous parts lie 0.4 mm proud of the flesh.
      for (let k = v0; k < u; k++) if (apw[k]) for (let j = 0; j < 3; j++) pos[k * 3 + j] += (normal[k * 3 + j] / 32767) * 4e-4;
      PS(pos, fib, v0, u, id, attach);
      if (/^(gluteus maximus|.*deltoid) muscle/i.test(id)) for (let k = v0; k < u; k++) fib[k * 4 + 3] *= 2;
    }
    boxes.push(patch ? patched(patch, id, pos, index, apw, v0, u, i0, h) : null);
    yield;
  }
  let place = new Uint16Array(n * 4),
    vx = new Uint32Array(n * (muscle || bone ? 3 : 2)),
    full = { normal, color, ...(muscle && { fib, apw }), ...(bone && { bo, ba }) };
  packVertices({ place, vx }, 0, n, { pos, ...full });
  structs.forEach(({ at }, k) => {
    let [v0, , i0, i1] = ranges[k],
      by = (at ?? v0) - v0;
    for (let j = i0; by && j < i1; j++) index[j] += by;
  });
  return { pos, place, vx, full: keep ? full : null, index, ranges, boxes };
}

// ---- Compact vertices: what the graphics card reads, apart from pos (Float32, metres), which every computation keeps using. 16 bytes per
// vertex, 20 for the bones and the muscles, instead of 21, 28 and 41, all of it aligned on 4 bytes:
// - place, Uint16 x 4: x, y, z in the box PLACE, the same for the whole atlas, so that two structures that touch still do (at most 7 µm off
//   in x and z, 15 in y); w: for a bone, hollow and roughness (bo.x, bo.y), a byte each; for a muscle, the third number of its fibres;
// - vx, Uint32 x 2 or 3. First word: the normal, octahedral, 2 x 14 bits (0.01 degree), and for a muscle fib.w x 5 in the 4 bits left (-2 to
//   2). Second: the colour, and in its last byte the cartilage of a bone (bo.z) or the tendon weight of a muscle (apw). Third: the axis of a
//   bone (ba), or the fibres of a muscle.
// Fibres: on a sheet (fib.w >= 0) the shader does not read fib.z, so it is not kept; fib.x has 32 bits (word 3, low half, then place.w), fib.y
// 16. On a round muscle (fib.w < 0) fib.x is a radius (place.w), and y and z are kept relative to it. The shaders open this in withPlace (app.js).
export const PLACE = { min: [-0.45, -0.1, -0.45], size: [0.9, 1.9, 0.9] };
// Writes the vertices v0..v1 of a chunk; src: the arrays given, among pos, normal, color, fib, apw, bo, ba, are read from vertex `at` on.
export function packVertices({ place, vx }, v0, v1, { pos, normal, color, fib, apw, bo, ba }, at = v0) {
  let words = (vx.length / place.length) * 4,
    n = v1 - v0,
    fit = (x, top) => (x > 0 ? (x < top ? Math.floor(x + 0.5) : top) : 0),
    snorm = (x) => Math.floor(Math.max(-1, Math.min(1, x)) * 32767 + 0.5);
  if (pos) {
    let [x0, y0, z0] = PLACE.min,
      [kx, ky, kz] = PLACE.size.map((s) => 65535 / s);
    for (let i = 0, o = v0 * 4, k = at * 3; i < n; i++, o += 4, k += 3) {
      place[o] = fit((pos[k] - x0) * kx, 65535);
      place[o + 1] = fit((pos[k + 1] - y0) * ky, 65535);
      place[o + 2] = fit((pos[k + 2] - z0) * kz, 65535);
    }
  }
  if (normal)
    for (let i = 0, o = v0 * words, k = at * 3; i < n; i++, o += words, k += 3) {
      let x = normal[k],
        y = normal[k + 1],
        z = normal[k + 2],
        l = 8191 / (Math.abs(x) + Math.abs(y) + Math.abs(z) || 1);
      x *= l;
      y *= l;
      if (z < 0) {
        let t = 8191 - Math.abs(x) - Math.abs(y);
        x += x < 0 ? -t : t;
        y += y < 0 ? -t : t;
      }
      vx[o] = (vx[o] & 0xf0000000) | ((Math.floor(y + 0.5) & 0x3fff) << 14) | (Math.floor(x + 0.5) & 0x3fff);
    }
  if (color)
    for (let i = 0, o = v0 * words + 1, k = at * 3; i < n; i++, o += words, k += 3)
      vx[o] = (vx[o] & 0xff000000) | color[k] | (color[k + 1] << 8) | (color[k + 2] << 16);
  if (apw) for (let i = 0, o = v0 * words + 1; i < n; i++, o += words) vx[o] = (vx[o] & 0xffffff) | (fit(apw[at + i] * 255, 255) << 24);
  if (bo)
    for (let i = 0; i < n; i++) {
      let k = (at + i) * 3,
        o = (v0 + i) * words + 1;
      place[(v0 + i) * 4 + 3] = bo[k] | (bo[k + 1] << 8);
      vx[o] = (vx[o] & 0xffffff) | (bo[k + 2] << 24);
    }
  if (ba)
    for (let i = 0, o = v0 * words + 2, k = at * 4; i < n; i++, o += words, k += 4)
      vx[o] = (ba[k] & 255) | ((ba[k + 1] & 255) << 8) | ((ba[k + 2] & 255) << 16) | (ba[k + 3] << 24);
  if (fib)
    for (let i = 0; i < n; i++) {
      let k = (at + i) * 4,
        o = (v0 + i) * words,
        w = Math.round(fib[k + 3] * 5),
        a,
        b;
      if (w < 0) {
        let r = fib[k];
        place[(v0 + i) * 4 + 3] = fit(r * 131070, 65535);
        a = r > 0 ? snorm(fib[k + 1] / (r * 8)) : 0;
        b = r > 0 ? snorm(fib[k + 2] / (r * 8)) : 0;
      } else {
        let x = Math.floor(fib[k] * 268435456 + 0.5);
        place[(v0 + i) * 4 + 3] = x & 65535;
        a = x >> 16;
        b = snorm(fib[k + 1] * 2);
      }
      vx[o] = (vx[o] & 0xfffffff) | (w << 28);
      vx[o + 2] = (a & 65535) | (b << 16);
    }
}
// The normals of packed vertices, as whole numbers (Int16, 32767 for 1): what is left of them when chunk.full is not kept.
function unpackNormals(vx, n) {
  let normal = new Int16Array(n * 3),
    words = vx.length / n;
  for (let i = 0, o = 0; i < n; i++, o += words) {
    let x = ((vx[o] << 18) >> 18) / 8191,
      y = ((vx[o] << 4) >> 18) / 8191,
      z = 1 - Math.abs(x) - Math.abs(y),
      t = Math.max(-z, 0);
    x += x < 0 ? t : -t;
    y += y < 0 ? t : -t;
    let l = 32767 / Math.hypot(x, y, z);
    normal[i * 3] = Math.round(x * l);
    normal[i * 3 + 1] = Math.round(y * l);
    normal[i * 3 + 2] = Math.round(z * l);
  }
  return normal;
}

// ---- Triangles for the view from afar (Far view in app.js, job "far"): some of the vertices, fewer triangles. Space is cut in cubes; the vertices of a
// structure in one cube, on one side of it (normals within a right angle), are drawn at the place of a single one of them, the nearest
// to their mean, and the triangles left without surface go. No new vertex: colours, fibres and movements work unchanged.
// The cube is FAR_CELL, less for what is thin (a vessel would lose its roundness): thickness from volume / area, r / 2 for a tube.
// Loop: far in moteur.c. normal, or vx (packVertices).
// The layers of vessels and nerves have a cube of 3 mm: almost everything in them is thinner than that, so they have as few triangles,
// and are drawn so from twice as near. Below 1.5 mm (a pixel, from as far as the cubes serve) a cube saves nothing that shows.
export const FAR_CELL = 0.006,
  FAR_THIN = { arteries: 0.003, veins: 0.003, nervous: 0.003, lymphoid: 0.003 };
export function* farIndex({ pos, normal, vx, index, ranges, size: large = FAR_CELL, least = large === FAR_CELL ? 0.001 : 0.0015 }) {
  let nor = normal || unpackNormals(vx, pos.length / 3),
    far = new Uint32Array(index.length),
    farRanges = [],
    f = 0;
  for (let [v0, v1, i0, i1] of ranges) {
    let part = moteur.farTriangles(pos, nor, index, v0, v1, i0, i1, large, least);
    far.set(part, f);
    farRanges.push([f, (f += part.length)]);
    yield;
  }
  return yield* farOrder(far, farRanges, pos.length / 3);
}
// The list made quick to draw. A graphics chip keeps the last few vertices it has transformed: the triangles of a structure are put in an
// order that uses them again (Sander, Nehab, Barczak 2007: turn around a vertex, then go on from one still kept), and a triangle that came out
// twice is drawn once. The vertices used, a third to a sixth of the chunk, are numbered in the order they are met (verts: their numbers in the chunk):
// app.js copies them side by side, so that the chip does not fetch the others with them. Under 65,536 of them the list takes half the place.
const FAR_KEPT = 16;
function* farOrder(far, farRanges, n) {
  let most = farRanges.reduce((m, [a, b]) => Math.max(m, b - a), 0),
    local = new Int32Array(n).fill(-1), // number of a vertex in its structure
    ids = new Int32Array(most),
    tri = new Int32Array(most),
    start = new Int32Array(most + 1), // triangles around each vertex: around[start[v] .. start[v + 1]]
    fill = new Int32Array(most),
    around = new Int32Array(most),
    done = new Uint8Array(most / 3),
    left = new Int32Array(most), // triangles still to draw around each vertex
    seen = new Int32Array(most), // when it was last transformed
    place = new Int32Array(most), // its number in verts
    stack = new Int32Array(most),
    index = new Uint32Array(far.length),
    verts = new Uint32Array(n),
    ranges = [],
    count = 0,
    w = 0;
  for (let [f0, f1] of farRanges) {
    let size = f1 - f0,
      m = 0,
      w0 = w;
    for (let k = 0; k < size; k++) {
      let v = far[f0 + k];
      if (local[v] < 0) ids[(local[v] = m++)] = v;
      tri[k] = local[v];
    }
    for (let v = 0; v < m; v++) local[ids[v]] = -1;
    start.fill(0, 0, m + 1);
    for (let k = 0; k < size; k++) start[tri[k] + 1]++;
    for (let v = 0; v < m; v++) fill[v] = start[v + 1] += start[v];
    for (let k = size - 1; k >= 0; k--) around[--fill[tri[k]]] = (k / 3) | 0; // in growing order
    done.fill(0, 0, size / 3);
    left.fill(0, 0, m);
    for (let t = 0; t < size / 3; t++) {
      let a = tri[t * 3],
        b = tri[t * 3 + 1],
        c = tri[t * 3 + 2];
      for (let k = start[a]; around[k] < t; k++) {
        let u = around[k] * 3,
          j = tri[u] === a ? 0 : tri[u + 1] === a ? 1 : 2;
        if (tri[u + ((j + 1) % 3)] === b && tri[u + ((j + 2) % 3)] === c) {
          done[t] = 1;
          break;
        }
      }
      if (!done[t]) left[a]++, left[b]++, left[c]++;
    }
    seen.fill(0, 0, m);
    place.fill(-1, 0, m);
    let now = FAR_KEPT + 1,
      top = 0,
      cursor = 0,
      v = m ? 0 : -1;
    while (v >= 0) {
      let from = w;
      for (let k = start[v]; k < start[v + 1]; k++) {
        let t = around[k];
        if (done[t]) continue;
        done[t] = 1;
        for (let j = t * 3; j < t * 3 + 3; j++) {
          let q = tri[j];
          if (place[q] < 0) verts[(place[q] = count++)] = ids[q];
          index[w++] = place[q];
          stack[top++] = q;
          left[q]--;
          if (now - seen[q] > FAR_KEPT) seen[q] = now++;
        }
      }
      // Next: the vertex just used that is the oldest still kept once its own triangles are drawn; else the last one with some left.
      let best = -1,
        age = -1;
      for (let k = top - (w - from); k < top; k++) {
        let q = stack[k];
        if (!left[q]) continue;
        let a = now - seen[q];
        if (a + 2 * left[q] > FAR_KEPT) a = 0;
        if (a > age) (age = a), (best = q);
      }
      while (best < 0 && top) if (left[stack[--top]]) best = stack[top];
      while (best < 0 && cursor < m) if (left[cursor++]) best = cursor - 1;
      v = best;
    }
    ranges.push([w0, w]);
    yield;
  }
  return { index: (count < 65536 ? Uint16Array : Uint32Array).from(index.subarray(0, w)), ranges, verts: verts.slice(0, count) };
}

// ---- Corrections computed beforehand: data/calculs/<quality>/<layer>.bin, written by outils/precalcul.mjs (format there). The structures
// of a file by number, each with what moteur.applyPatch needs.
export function readPatches(buffer) {
  let head = new DataView(buffer),
    size = head.getUint32(4, true),
    { step, used, list } = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 8, size))),
    at = 8 + size,
    sets = new Uint16Array(9 * 9 * 105 * 2).fill(32768);
  if (head.getUint32(0, true) !== 0x31435441) throw new Error("fichier de calculs illisible");
  for (let k of used) for (let i = 0; i < 105; i++) sets.fill(head.getUint8(at++) * 256 + 128, (k * 105 + i) * 2, (k * 105 + i) * 2 + 2);
  let patches = new Map();
  for (let [i, what, n, ni, length] of list) {
    patches.set(i, { what, n, ni, step, sets, bytes: new Uint8Array(buffer, at, length).slice() }); // its own copy: a worker is sent these bytes, not the file
    at += length;
  }
  if (at !== buffer.byteLength) throw new Error("fichier de calculs incomplet");
  return patches;
}
// Applied to a structure just put together. Returns its box, or null if it did not move.
function patched(patch, id, pos, index, apw, v0, v1, i0, i1) {
  if (patch.n !== v1 - v0 || patch.ni !== i1 - i0) {
    console.error(`${id} : corrections d'un autre modèle, lancez node outils/precalcul.mjs`);
    return null;
  }
  moteur.applyPatch(patch, index, i0, pos, apw, v0);
  if (!(patch.what & 1)) return null;
  let box = [1 / 0, 1 / 0, 1 / 0, -1 / 0, -1 / 0, -1 / 0];
  for (let k = v0 * 3; k < v1 * 3; k++) {
    let j = k % 3;
    if (pos[k] < box[j]) box[j] = pos[k];
    if (pos[k] > box[j + 3]) box[j + 3] = pos[k];
  }
  return box;
}

// ---- Fibre textures of the muscles ("fibres" job), drawn once on off-screen canvases: albedo (a) and a normal map (n: height in the blue
// channel, z rebuilt in the shader) for flesh (1024), the same for fibrous tissue (ta, tn: 512), and the fascicles (f). All filaments run
// along v and wrap in both directions, so they tile without seams. Gives back the pixels.
function* fibres() {
  let sd = 12345,
    R = () => {
      sd = (sd + 1831565813) | 0;
      let t = Math.imul(sd ^ (sd >>> 15), 1 | sd);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    cv = (n) => {
      let c = typeof OffscreenCanvas === "undefined" ? document.createElement("canvas") : new OffscreenCanvas(n, n);
      c.width = c.height = n;
      return c.getContext("2d", {
        willReadFrequently: true,
      });
    },
    ln = (g, n, x, w, a, al, st) => {
      let k = 1 + ((R() * 3) | 0),
        ph = R() * 6.3;
      g.globalAlpha = al;
      g.strokeStyle = st;
      g.lineWidth = w;
      for (let o of [-n, 0, n]) {
        g.beginPath();
        for (let y = 0; y <= n; y += n / 16) {
          let X = x + o + a * Math.sin((k * 6.2832 * y) / n + ph);
          if (y) g.lineTo(X, y);
          else g.moveTo(X, y);
        }
        g.stroke();
      }
    },
    rg = (a, b) => a + R() * (b - a),
    gray = (v) => `rgb(${v},${v},${v})`,
    mk = function* (n, base, fil, groove, peri, nf, np, pa) {
      let A = cv(n),
        H = cv(n),
        W = n / 1024;
      A.fillStyle = base;
      A.fillRect(0, 0, n, n);
      H.fillStyle = gray(128);
      H.fillRect(0, 0, n, n);
      for (let i = 0; i < nf; i++) {
        if (i % 16 === 15) yield;
        let x = ((i + R() * 0.8) * n) / nf,
          w = rg(1, 4) * W,
          f = fil[(R() * fil.length) | 0],
          a = rg(0.3, 1.2) * W;
        ln(A, n, x, w, a, rg(0.55, 0.9), f);
        ln(H, n, x, w, a, 0.9, gray((150 + R() * 80) | 0));
        if (R() < 0.7) {
          ln(A, n, x + w * 0.6, Math.max(0.8, W), a, rg(0.5, 0.85), groove);
          ln(H, n, x + w * 0.6, Math.max(0.8, W), a, 0.9, gray(40));
        }
      }
      for (let i = 0; i < np; i++) {
        let x = ((i + rg(0.1, 0.9)) * n) / np + rg(-8, 8),
          w = rg(1, 2) * W,
          a = rg(0.3, 1) * W;
        ln(A, n, x, w, a, rg(pa[0], pa[1]), peri[(R() * peri.length) | 0]);
        ln(H, n, x, w, a, 0.6, gray(70));
      }
      {
        let N = cv(128),
          z = N.getImageData(0, 0, 128, 128),
          p = z.data;
        for (let i = 0; i < p.length; i += 4) {
          p[i] = p[i + 1] = p[i + 2] = R() * 255;
          p[i + 3] = 255;
        }
        N.putImageData(z, 0, 0);
        A.globalAlpha = 0.05;
        A.globalCompositeOperation = "overlay";
        A.fillStyle = A.createPattern(N.canvas, "repeat");
        A.fillRect(0, 0, n, n);
        A.globalCompositeOperation = "source-over";
        A.globalAlpha = 1;
      }
      let hd = H.getImageData(0, 0, n, n).data,
        h = new Uint8Array(n * n);
      for (let i = 0; i < n * n; i++) h[i] = hd[i * 4];
      let o = H.createImageData(n, n),
        q = o.data;
      for (let y = 0; y < n; y++) {
        if (y % 64 === 63) yield;
        let u = ((y + n - 1) % n) * n,
          m = y * n,
          w = ((y + 1) % n) * n;
        for (let x = 0; x < n; x++) {
          let l = (x + n - 1) % n,
            r = (x + 1) % n,
            dx = h[u + r] + 2 * h[m + r] + h[w + r] - h[u + l] - 2 * h[m + l] - h[w + l],
            dy = h[w + l] + 2 * h[w + x] + h[w + r] - h[u + l] - 2 * h[u + x] - h[u + r],
            nx = -dx / 340,
            ny = dy / 340,
            s = 0.5 / Math.sqrt(nx * nx + ny * ny + 1),
            i = (m + x) * 4;
          q[i] = (nx * s + 0.5) * 255;
          q[i + 1] = (ny * s + 0.5) * 255;
          q[i + 2] = h[m + x];
          q[i + 3] = 255;
        }
      }
      return [A.getImageData(0, 0, n, n).data, q];
    },
    // Fascicles: the bundles of fibres that give a muscle its corded surface. The fibre textures above are flat streaks; without bundles a
    // broad muscle (pectoralis major, gluteus maximus) reads as a painted shell. 18 bundles across the tile (8 cm: 0.6 to 8 mm wide, 4.4 mm
    // on average), rounded tops and narrow V grooves. Along the tile (16 cm) the borders wander and each groove fades out and back, so
    // bundles merge and split. R = slope across the fibres (normal x), G = tone of the bundle, B = height.
    fas = (n) => {
      let g = cv(n),
        o = g.createImageData(n, n),
        q = o.data,
        N = 18,
        h = new Float32Array(n),
        tn = [],
        jt = [],
        ph = [],
        b = new Float32Array(N + 1),
        d = new Float32Array(N + 1);
      for (let i = 0; i < N; i++) {
        tn.push(R());
        jt.push(rg(-0.22, 0.22));
        ph.push([R() * 6.3, R() * 6.3, R() * 6.3, 1 + ((R() * 3) | 0), 1 + ((R() * 3) | 0)]);
      }
      for (let y = 0; y < n; y++) {
        let a = (6.2832 * y) / n;
        for (let i = 0; i < N; i++) {
          let p = ph[i];
          b[i] = ((i + jt[i] + 0.15 * Math.sin(p[3] * a + p[0]) + 0.06 * Math.sin(4 * a + p[1])) * n) / N;
          d[i] = Math.min(1, Math.max(0, 0.7 + 0.65 * Math.sin(p[4] * a + p[2])));
        }
        b[N] = b[0] + n;
        d[N] = d[0];
        for (let x = 0; x < n; x++) {
          let X = x < b[0] ? x + n : x,
            i = 0;
          while (i < N - 1 && b[i + 1] <= X) i++;
          let l = 0.22 * (b[i + 1] - b[i]) + 0.5,
            eL = Math.exp(-(X - b[i]) / l),
            eR = Math.exp(-(b[i + 1] - X) / l),
            t = tn[i];
          h[x] = 1 - Math.max(d[i] * eL, d[i + 1] * eR);
          t += (tn[(i + N - 1) % N] - t) * 0.5 * eL * (1 - d[i]) + (tn[(i + 1) % N] - t) * 0.5 * eR * (1 - d[i + 1]);
          q[(y * n + x) * 4 + 1] = t * 255;
        }
        for (let x = 0; x < n; x++) {
          let k = (y * n + x) * 4,
            sl = (h[(x + 1) % n] - h[(x + n - 1) % n]) * 0.5;
          q[k] = Math.max(0, Math.min(255, (0.5 - sl * 2.5) * 255));
          q[k + 2] = h[x] * 255;
          q[k + 3] = 255;
        }
      }
      return q;
    };
  let m = yield* mk(1024, "#b4483f", ["#a33b33", "#c0574d", "#b4483f"], "#7b2620", ["#dfa59b", "#ebd0c8", "#e6bcb2"], 340, 26, [0.25, 0.45]),
    e = yield* mk(512, "#e3ddd4", ["#cbc3b7", "#efeae2", "#e3ddd4"], "#cbc3b7", ["#efeae2", "#d6cec3"], 230, 10, [0.4, 0.65]);
  yield;
  return { a: m[0], n: m[1], ta: e[0], tn: e[1], f: fas(512) };
}

// ---- Jobs, by name: what they are given (g), and the arrays they give back. shared: what several jobs read, sent once to each worker and
// kept there (a part, under its key: the vertices and triangles of a structure as they stood, until forget; the tendon grid, until the next).
var shared = new Map(),
  flesh = new Map();
var part = ({ key, pos, idx, base }) => {
  for (let k = 0; k < idx.length; k++) idx[k] -= base;
  return { key, pos, idx, v0: 0, v1: pos.length / 3, i0: 0, i1: idx.length };
};
export function share({ key, kind, data }) {
  if (kind === "grid") moteur.tendonGrid(data.P, data.C, data.V, data.D);
  else shared.set(key, part({ key, ...data }));
}
export function forget() {
  shared.clear();
  p1RC.clear();
}
var partsOf = (names) =>
  Object.fromEntries(Object.entries(names).map(([k, v]) => [k, Array.isArray(v) ? v.map((x) => shared.get(x)) : shared.get(v)]));
export var jobs = {
  fibres,
  assemble,
  far: farIndex,
  // Fix n of a list on its targets: one as it is, a group gathered into one array (who[k] = which of ids) and scattered back.
  fix({ list, n, ids, targets, refs, anchors }) {
    let F = (list === 1 ? p1Fix : p2Fix)[n],
      Ts = targets.map(part),
      T = Ts[0],
      R = partsOf(refs),
      r = 0,
      o = 0;
    if (Ts.length > 1) {
      let count = Ts.reduce((s, t) => s + t.v1, 0);
      T = { pos: new Float32Array(count * 3), v0: 0, v1: count, who: new Uint8Array(count), ids };
    }
    Ts.forEach((t, j) => {
      r += p1Radius(t.pos, t.idx, 0, t.i1) / Ts.length;
      if (T === t) return;
      T.pos.set(t.pos, o * 3);
      T.who.fill(j, o, (o += t.v1));
    });
    T.r = F.r || r;
    let res = F.run(T, R, partsOf(anchors));
    o = 0;
    let pos = Ts.map((t) => (T === t ? t.pos : T.pos.slice(o * 3, (o += t.v1) * 3)));
    return { res, pos, cut: F.cut ? F.cut(T, R) : null };
  },
  // Generator n of a list: the mesh {pos, idx} it makes, or null.
  generate({ list, n, target, refs }) {
    return list === 3 ? p3Gen[n].gen(part(target), partsOf(refs)) : p2Gen[n].gen(partsOf(refs));
  },
  // Displacements of data/trajets.json then data/hors-os.json, on several structures.
  follow({ list }) {
    return list.map(({ pos, moves, sg }) => {
      for (let nodes of moves) moteur.followNodes(pos, 0, pos.length / 3, nodes, sg);
      return pos;
    });
  },
  // Tendon weights, first round. The result stays here for the second (blend), which must run in the same place.
  flesh({ id, chunk, v0, pos, fb }) {
    flesh.set(id, { ...moteur.fleshWeights(pos, fb, chunk, v0), pos, fb });
  },
  distances: () => moteur.tendonDistances(),
  blend({ id, dist, normal, index, v0, apw }) {
    let F = flesh.get(id);
    flesh.delete(id);
    moteur.blendWeights(F, F.fb, dist, F.pos, normal, index, apw, v0);
    return apw;
  },
};

// ---- Worker side: one job at a time, in the order they come; every array of the result goes back without a copy.
var buffersOf = (x, out = new Set()) => {
  if (ArrayBuffer.isView(x)) out.add(x.buffer);
  else if (x && typeof x === "object") for (let v of Object.values(x)) buffersOf(v, out);
  return out;
};
export function serve() {
  let failed = (e) => self.postMessage({ failed: String(e) });
  self.onmessageerror = () => failed("message illisible");
  let ready = new Promise((ok) => {
    self.onmessage = async ({ data }) => {
      if (data.module) return ok(moteur.start(data.module).then(() => self.postMessage({ ready: true }), failed));
      await ready;
      if (data.forget) return forget();
      let t = performance.now();
      try {
        data.shared.forEach(share);
        let out = jobs[data.kind](data.msg);
        if (out && out.next) {
          let step;
          while (!(step = out.next()).done);
          out = step.value;
        }
        self.postMessage({ id: data.id, out, ms: performance.now() - t }, [...buffersOf(out)]);
      } catch (e) {
        self.postMessage({ id: data.id, error: String((e && e.stack) || e) });
      }
    };
  });
}
