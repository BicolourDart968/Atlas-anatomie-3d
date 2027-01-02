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

// Normals of a vessel moved after decoding: those of the model still point as before the move, and the light would jump from one vessel to the
// next. From the winding of the triangles (outward), not from the old normals, which may be more than 90 degrees off.
export function renormal(pos, normal, index, v0, v1, i0, i1) {
  let N = new Float64Array((v1 - v0) * 3);
  for (let j = i0; j < i1; j += 3) {
    let a = index[j] * 3,
      b = index[j + 1] * 3,
      c = index[j + 2] * 3,
      ux = pos[b] - pos[a],
      uy = pos[b + 1] - pos[a + 1],
      uz = pos[b + 2] - pos[a + 2],
      vx = pos[c] - pos[a],
      vy = pos[c + 1] - pos[a + 1],
      vz = pos[c + 2] - pos[a + 2],
      n = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
    for (let k of [a, b, c]) for (let d = 0; d < 3; d++) N[k - v0 * 3 + d] += n[d];
  }
  for (let k = 0; k < N.length; k += 3) {
    let h = Math.hypot(N[k], N[k + 1], N[k + 2]);
    if (h) for (let d = 0; d < 3; d++) normal[v0 * 3 + k + d] = (N[k + d] / h) * 32767;
  }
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
  // 1A-6. Thoracodorsal nerve: outside serratus anterior and under the deep face of latissimus dorsi. (The long thoracic nerve is drawn anew,
  // on the serratus: see P3_NERFS.)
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
  // 1B. Subscapular nerves in the axilla: out of the serratus anterior, on the front of subscapularis (course: « à la face antérieure de la
  // scapula »), between it and the serratus (the two overlap a few mm in the model: the nerves then sit on the serratus, in the subscapularis'
  // front layer). The nerves drawn anew (P3_NERFS) are already on their course: no fix here must push them.
  {
    ids: P1_SN,
    refs: [P1_SA, P1_SS, P1_TM],
    anchors: ["Axillary nerve", "Radial nerve"],
    run(T, R, A) {
      let W = p1Wall(R[P1_SA]),
        sa = W.ray([R[P1_SA]]),
        ss = W.ray([R[P1_SS], R[P1_TM]]);
      return p1Push(
        T.pos,
        T.v0,
        T.v1,
        (x, y, z, d) => {
          let c = sa(x, y, z);
          if (!c.length) return null;
          let s = ss(x, y, z);
          return p1Gap(d, p1Merge(c, s), p1Top(c) + 0.3 * T.r, s.length ? s[0][0] - P1_M : 1 / 0, P1_M, -1);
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
// step: distance between two rings (m); without it, 10 rings from one point to the next.
function p3Tube(C, r, step) {
  let L = [],
    cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
  for (let s = 1; s < C.length - 2; s++)
    for (
      let k = 0, m = step ? Math.max(2, Math.ceil(Math.hypot(...[0, 1, 2].map((j) => C[s + 1][j] - C[s][j])) / step)) : 10;
      k < (s === C.length - 3 ? m + 1 : m);
      k++
    )
      L.push([0, 1, 2, 3].map((j) => (j < 3 || C[s][3] ? cr(C[s - 1][j], C[s][j], C[s + 1][j], C[s + 2][j], k / m) : r)));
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
  return p2Grid(r > 0.003 ? 14 : 9, L.length, (u, v) => {
    let [p, n, b] = F[Math.round(v * (L.length - 1))],
      c = Math.cos(u * 2 * Math.PI) * p[3],
      s = Math.sin(u * 2 * Math.PI) * p[3];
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
// Each nerve: a list of tubes [radius, points]; the first and last points only give the direction of the ends. A fourth number is the radius there.
var P3_NERFS = {
  "Musculocutaneous nerve": {
    l: [[0.00130, [[0.1235, 1.3924, -0.0137, 0.00180], [0.1271, 1.3878, -0.0128, 0.00180], [0.1308, 1.3832, -0.0119, 0.00180], [0.1345, 1.3785, -0.0120, 0.00165], [0.1383, 1.3738, -0.0122, 0.00150], [0.1420, 1.3691, -0.0125, 0.00145], [0.1455, 1.3643, -0.0127, 0.00140], [0.1488, 1.3593, -0.0130, 0.00135], [0.1516, 1.3540, -0.0133, 0.00130], [0.1539, 1.3485, -0.0137, 0.00130], [0.1558, 1.3429, -0.0142, 0.00130], [0.1576, 1.3371, -0.0146, 0.00130], [0.1593, 1.3314, -0.0151, 0.00130], [0.1610, 1.3257, -0.0155, 0.00130], [0.1628, 1.3200, -0.0160, 0.00130], [0.1646, 1.3143, -0.0166, 0.00130], [0.1667, 1.3088, -0.0173, 0.00130], [0.1692, 1.3034, -0.0181, 0.00130], [0.1721, 1.2982, -0.0190, 0.00130], [0.1753, 1.2933, -0.0199, 0.00130], [0.1789, 1.2885, -0.0209, 0.00130], [0.1826, 1.2840, -0.0216, 0.00130], [0.1868, 1.2797, -0.0219, 0.00130], [0.1914, 1.2759, -0.0216, 0.00130], [0.1964, 1.2726, -0.0208, 0.00130], [0.2010, 1.2691, -0.0201, 0.00130], [0.2044, 1.2642, -0.0200, 0.00130], [0.2056, 1.2584, -0.0198, 0.00130], [0.2053, 1.2524, -0.0197, 0.00130], [0.2050, 1.2465, -0.0205, 0.00130], [0.2059, 1.2407, -0.0215, 0.00130], [0.2068, 1.2348, -0.0223, 0.00130], [0.2068, 1.2289, -0.0231, 0.00130], [0.2063, 1.2230, -0.0239, 0.00130], [0.2062, 1.2171, -0.0245, 0.00130], [0.2071, 1.2112, -0.0252, 0.00130], [0.2087, 1.2055, -0.0260, 0.00130], [0.2111, 1.2001, -0.0270, 0.00130], [0.2133, 1.1946, -0.0280, 0.00130], [0.2141, 1.1887, -0.0284, 0.00130], [0.2139, 1.1828, -0.0285, 0.00130], [0.2135, 1.1768, -0.0284, 0.00130], [0.2134, 1.1708, -0.0282, 0.00130], [0.2137, 1.1648, -0.0278, 0.00130], [0.2142, 1.1589, -0.0272, 0.00130], [0.2148, 1.1531, -0.0260, 0.00130], [0.2153, 1.1474, -0.0241, 0.00130], [0.2156, 1.1418, -0.0220, 0.00130], [0.2161, 1.1361, -0.0205, 0.00130], [0.2171, 1.1302, -0.0196, 0.00130], [0.2184, 1.1244, -0.0187, 0.00130], [0.2199, 1.1187, -0.0182, 0.00130], [0.2211, 1.1128, -0.0181, 0.00130], [0.2221, 1.1069, -0.0181, 0.00130], [0.2229, 1.1010, -0.0181, 0.00130], [0.2230, 1.0950, -0.0176, 0.00130], [0.2231, 1.0890, -0.0171, 0.00130]]]],
    r: [[0.00130, [[0.1235, 1.3924, -0.0137, 0.00180], [0.1271, 1.3878, -0.0128, 0.00180], [0.1308, 1.3832, -0.0119, 0.00180], [0.1345, 1.3785, -0.0120, 0.00165], [0.1383, 1.3738, -0.0122, 0.00150], [0.1420, 1.3691, -0.0125, 0.00145], [0.1455, 1.3643, -0.0127, 0.00140], [0.1488, 1.3593, -0.0130, 0.00135], [0.1516, 1.3540, -0.0133, 0.00130], [0.1539, 1.3485, -0.0137, 0.00130], [0.1559, 1.3429, -0.0142, 0.00130], [0.1576, 1.3372, -0.0146, 0.00130], [0.1594, 1.3315, -0.0150, 0.00130], [0.1612, 1.3257, -0.0154, 0.00130], [0.1629, 1.3200, -0.0159, 0.00130], [0.1648, 1.3144, -0.0165, 0.00130], [0.1669, 1.3088, -0.0171, 0.00130], [0.1694, 1.3034, -0.0180, 0.00130], [0.1722, 1.2983, -0.0189, 0.00130], [0.1755, 1.2933, -0.0199, 0.00130], [0.1790, 1.2886, -0.0209, 0.00130], [0.1828, 1.2840, -0.0217, 0.00130], [0.1869, 1.2797, -0.0221, 0.00130], [0.1915, 1.2759, -0.0217, 0.00130], [0.1965, 1.2727, -0.0209, 0.00130], [0.2011, 1.2690, -0.0201, 0.00130], [0.2041, 1.2640, -0.0200, 0.00130], [0.2045, 1.2580, -0.0199, 0.00130], [0.2042, 1.2521, -0.0197, 0.00130], [0.2047, 1.2462, -0.0205, 0.00130], [0.2059, 1.2404, -0.0215, 0.00130], [0.2067, 1.2345, -0.0224, 0.00130], [0.2063, 1.2286, -0.0232, 0.00130], [0.2057, 1.2227, -0.0240, 0.00130], [0.2059, 1.2168, -0.0246, 0.00130], [0.2066, 1.2109, -0.0253, 0.00130], [0.2075, 1.2050, -0.0259, 0.00130], [0.2090, 1.1993, -0.0268, 0.00130], [0.2112, 1.1938, -0.0277, 0.00130], [0.2129, 1.1881, -0.0282, 0.00130], [0.2134, 1.1821, -0.0284, 0.00130], [0.2133, 1.1762, -0.0284, 0.00130], [0.2133, 1.1702, -0.0282, 0.00130], [0.2136, 1.1642, -0.0278, 0.00130], [0.2142, 1.1583, -0.0271, 0.00130], [0.2146, 1.1525, -0.0257, 0.00130], [0.2147, 1.1469, -0.0235, 0.00130], [0.2146, 1.1412, -0.0216, 0.00130], [0.2153, 1.1354, -0.0207, 0.00130], [0.2166, 1.1296, -0.0197, 0.00130], [0.2179, 1.1239, -0.0186, 0.00130], [0.2189, 1.1180, -0.0181, 0.00130], [0.2205, 1.1122, -0.0181, 0.00130], [0.2221, 1.1064, -0.0180, 0.00130], [0.2232, 1.1005, -0.0181, 0.00130], [0.2239, 1.0948, -0.0166, 0.00130], [0.2246, 1.0891, -0.0151, 0.00130]]]],
  },
  "Roots of brachial plexus": {
    // C5, C6, C7, C8, T1 : devant le scalène moyen, T1 au-dessus de la première côte
    l: [[0.00170, [[0.0140, 1.5007, -0.0159], [0.0175, 1.4980, -0.0129], [0.0186, 1.4942, -0.0100], [0.0194, 1.4893, -0.0090], [0.0221, 1.4850, -0.0092], [0.0251, 1.4808, -0.0089], [0.0277, 1.4765, -0.0080], [0.0304, 1.4727, -0.0060], [0.0340, 1.4703, -0.0032], [0.0379, 1.4677, -0.0015], [0.0411, 1.4640, -0.0028], [0.0441, 1.4605, -0.0050], [0.0475, 1.4573, -0.0071], [0.0514, 1.4543, -0.0086], [0.0549, 1.4516, -0.0095]]],
    [0.00170, [[0.0251, 1.4729, -0.0226], [0.0263, 1.4710, -0.0189], [0.0275, 1.4691, -0.0152], [0.0288, 1.4670, -0.0117], [0.0304, 1.4648, -0.0084], [0.0325, 1.4623, -0.0055], [0.0353, 1.4599, -0.0034], [0.0389, 1.4577, -0.0027], [0.0429, 1.4564, -0.0036], [0.0466, 1.4557, -0.0057], [0.0500, 1.4553, -0.0083], [0.0534, 1.4549, -0.0109]]],
    [0.00190, [[0.0161, 1.4538, -0.0257], [0.0195, 1.4520, -0.0239], [0.0238, 1.4523, -0.0220], [0.0271, 1.4518, -0.0187], [0.0297, 1.4507, -0.0148], [0.0321, 1.4496, -0.0108], [0.0345, 1.4487, -0.0067], [0.0373, 1.4478, -0.0030], [0.0413, 1.4468, -0.0007], [0.0455, 1.4454, -0.0020], [0.0483, 1.4437, -0.0055], [0.0505, 1.4418, -0.0093], [0.0528, 1.4398, -0.0130], [0.0557, 1.4375, -0.0161], [0.0590, 1.4353, -0.0182]]],
    [0.00180, [[0.0143, 1.4474, -0.0291], [0.0180, 1.4460, -0.0270], [0.0219, 1.4448, -0.0242], [0.0253, 1.4438, -0.0209], [0.0285, 1.4427, -0.0173], [0.0313, 1.4416, -0.0135], [0.0340, 1.4405, -0.0096], [0.0366, 1.4393, -0.0057], [0.0397, 1.4382, -0.0020], [0.0439, 1.4370, 0.0000], [0.0481, 1.4356, -0.0016], [0.0511, 1.4341, -0.0052], [0.0541, 1.4326, -0.0087], [0.0579, 1.4307, -0.0111], [0.0618, 1.4287, -0.0120]]],
    [0.00170, [[0.0101, 1.4327, -0.0369], [0.0140, 1.4340, -0.0350], [0.0185, 1.4352, -0.0328], [0.0222, 1.4382, -0.0312], [0.0239, 1.4426, -0.0299], [0.0264, 1.4431, -0.0255], [0.0288, 1.4420, -0.0211], [0.0310, 1.4407, -0.0167], [0.0333, 1.4395, -0.0123], [0.0358, 1.4384, -0.0079], [0.0387, 1.4374, -0.0038], [0.0426, 1.4366, -0.0006], [0.0474, 1.4357, -0.0014], [0.0502, 1.4343, -0.0054], [0.0520, 1.4322, -0.0097], [0.0561, 1.4310, -0.0109]]]],
    r: [[0.00170, [[0.0140, 1.5008, -0.0158], [0.0174, 1.4980, -0.0129], [0.0186, 1.4943, -0.0100], [0.0195, 1.4893, -0.0096], [0.0223, 1.4851, -0.0094], [0.0252, 1.4809, -0.0090], [0.0278, 1.4765, -0.0080], [0.0305, 1.4727, -0.0060], [0.0340, 1.4703, -0.0031], [0.0379, 1.4676, -0.0015], [0.0411, 1.4639, -0.0027], [0.0441, 1.4604, -0.0049], [0.0476, 1.4573, -0.0071], [0.0514, 1.4543, -0.0086], [0.0549, 1.4516, -0.0095]]],
    [0.00170, [[0.0251, 1.4727, -0.0226], [0.0263, 1.4710, -0.0189], [0.0275, 1.4693, -0.0152], [0.0287, 1.4676, -0.0115], [0.0303, 1.4658, -0.0080], [0.0325, 1.4638, -0.0049], [0.0356, 1.4617, -0.0030], [0.0393, 1.4596, -0.0031], [0.0429, 1.4578, -0.0044], [0.0465, 1.4564, -0.0062], [0.0500, 1.4553, -0.0083], [0.0535, 1.4542, -0.0104]]],
    [0.00190, [[0.0160, 1.4539, -0.0256], [0.0195, 1.4520, -0.0239], [0.0237, 1.4525, -0.0219], [0.0270, 1.4519, -0.0185], [0.0297, 1.4508, -0.0147], [0.0320, 1.4496, -0.0107], [0.0345, 1.4486, -0.0066], [0.0373, 1.4477, -0.0029], [0.0413, 1.4467, -0.0006], [0.0455, 1.4452, -0.0019], [0.0483, 1.4435, -0.0054], [0.0505, 1.4417, -0.0093], [0.0528, 1.4397, -0.0130], [0.0557, 1.4375, -0.0161], [0.0590, 1.4353, -0.0182]]],
    [0.00180, [[0.0142, 1.4474, -0.0290], [0.0180, 1.4460, -0.0270], [0.0219, 1.4448, -0.0243], [0.0253, 1.4438, -0.0210], [0.0284, 1.4427, -0.0174], [0.0313, 1.4416, -0.0136], [0.0339, 1.4405, -0.0097], [0.0366, 1.4394, -0.0057], [0.0396, 1.4383, -0.0021], [0.0439, 1.4372, -0.0001], [0.0481, 1.4358, -0.0018], [0.0512, 1.4343, -0.0052], [0.0542, 1.4326, -0.0087], [0.0579, 1.4307, -0.0111], [0.0618, 1.4287, -0.0120]]],
    [0.00170, [[0.0101, 1.4327, -0.0369], [0.0140, 1.4340, -0.0350], [0.0184, 1.4352, -0.0328], [0.0219, 1.4383, -0.0311], [0.0234, 1.4427, -0.0294], [0.0260, 1.4430, -0.0251], [0.0285, 1.4419, -0.0208], [0.0309, 1.4406, -0.0165], [0.0333, 1.4394, -0.0121], [0.0358, 1.4384, -0.0078], [0.0387, 1.4376, -0.0037], [0.0427, 1.4368, -0.0007], [0.0474, 1.4358, -0.0015], [0.0502, 1.4343, -0.0054], [0.0520, 1.4322, -0.0097], [0.0561, 1.4310, -0.0109]]]],
  },
  "Superior trunk of brachial plexus": [[0.00230, [[0.0460, 1.4585, -0.0073, 0.00170], [0.0514, 1.4543, -0.0086, 0.00170], [0.0592, 1.4481, -0.0105, 0.00200], [0.0647, 1.4432, -0.0119, 0.00230], [0.0712, 1.4364, -0.0138, 0.00230], [0.0773, 1.4293, -0.0153, 0.00230], [0.0825, 1.4220, -0.0164, 0.00200], [0.0870, 1.4166, -0.0166, 0.00170], [0.0910, 1.4120, -0.0166, 0.00170]]]],
  "Middle trunk of brachial plexus": [[0.00200, [[0.0480, 1.4416, -0.0095, 0.00180], [0.0525, 1.4397, -0.0134, 0.00180], [0.0557, 1.4375, -0.0161, 0.00190], [0.0601, 1.4345, -0.0189, 0.00200], [0.0651, 1.4312, -0.0213, 0.00200], [0.0706, 1.4278, -0.0227, 0.00200], [0.0760, 1.4248, -0.0234, 0.00200], [0.0820, 1.4206, -0.0220, 0.00180], [0.0865, 1.4172, -0.0214, 0.00160], [0.0910, 1.4136, -0.0210, 0.00160]]]],
  "Inferior trunk of brachial plexus": [[0.00230, [[0.0460, 1.4335, -0.0083, 0.00170], [0.0500, 1.4327, -0.0091, 0.00170], [0.0579, 1.4307, -0.0111, 0.00200], [0.0661, 1.4263, -0.0130, 0.00230], [0.0718, 1.4228, -0.0135, 0.00230], [0.0784, 1.4197, -0.0133, 0.00230], [0.0840, 1.4170, -0.0121, 0.00195], [0.0880, 1.4144, -0.0124, 0.00160], [0.0920, 1.4108, -0.0128, 0.00160]]]],
  "Anterior division of superior trunk of brachial plexus": [[0.00160, [[0.0800, 1.4250, -0.0160], [0.0840, 1.4202, -0.0164], [0.0882, 1.4161, -0.0153], [0.0926, 1.4120, -0.0151], [0.0972, 1.4091, -0.0143], [0.1020, 1.4057, -0.0140], [0.1060, 1.4028, -0.0143], [0.1105, 1.3999, -0.0134], [0.1150, 1.3970, -0.0124]]]],
  "Posterior division of superior trunk of brachial plexus": [[0.00160, [[0.0800, 1.4250, -0.0160], [0.0840, 1.4202, -0.0166], [0.0888, 1.4166, -0.0176], [0.0934, 1.4129, -0.0190], [0.0972, 1.4092, -0.0206], [0.1006, 1.4052, -0.0218], [0.1036, 1.4006, -0.0226], [0.1070, 1.3968, -0.0220], [0.1110, 1.3925, -0.0208]]]],
  "Anterior division of middle trunk of brachial plexus": [[0.00160, [[0.0800, 1.4220, -0.0222], [0.0838, 1.4192, -0.0217], [0.0876, 1.4140, -0.0193], [0.0911, 1.4105, -0.0189], [0.0958, 1.4072, -0.0179], [0.1006, 1.4042, -0.0168], [0.1054, 1.4020, -0.0152], [0.1105, 1.3996, -0.0135], [0.1150, 1.3970, -0.0124]]]],
  "Posterior division of middle trunk of brachial plexus": [[0.00160, [[0.0800, 1.4224, -0.0223], [0.0838, 1.4196, -0.0219], [0.0893, 1.4174, -0.0221], [0.0930, 1.4131, -0.0236], [0.0959, 1.4094, -0.0242], [0.0988, 1.4058, -0.0242], [0.1018, 1.4024, -0.0236], [0.1055, 1.3984, -0.0224], [0.1095, 1.3940, -0.0213]]]],
  "Anterior division of inferior trunk of brachial plexus": [[0.00160, [[0.0810, 1.4188, -0.0124], [0.0850, 1.4164, -0.0121], [0.0886, 1.4128, -0.0116], [0.0916, 1.4093, -0.0113], [0.0946, 1.4062, -0.0110], [0.0978, 1.4033, -0.0106], [0.1010, 1.4000, -0.0096], [0.1045, 1.3968, -0.0084], [0.1080, 1.3933, -0.0074]]]],
  "Posterior division of inferior trunk of brachial plexus": [[0.00160, [[0.0810, 1.4188, -0.0124], [0.0850, 1.4162, -0.0124], [0.0877, 1.4118, -0.0140], [0.0904, 1.4076, -0.0160], [0.0940, 1.4039, -0.0180], [0.0984, 1.4008, -0.0199], [0.1030, 1.3982, -0.0215], [0.1080, 1.3954, -0.0218], [0.1130, 1.3904, -0.0203]]]],
  "Posterior cord of brachial plexus": [[0.00235, [[0.0990, 1.4055, -0.0236, 0.00160], [0.1021, 1.4020, -0.0233, 0.00160], [0.1068, 1.3969, -0.0221, 0.00198], [0.1119, 1.3914, -0.0206, 0.00235], [0.1162, 1.3862, -0.0193, 0.00235], [0.1206, 1.3821, -0.0189, 0.00235], [0.1259, 1.3762, -0.0193, 0.00235]]]],
  "Sciatic nerve": [
    // tronc : racine L5, puis tronc lombo-sacré, puis nerf ; il s'épaissit à mesure que les racines le rejoignent
    [0.00450, [[0.0269, 0.9835, -0.0366, 0.00250], [0.0290, 0.9760, -0.0320, 0.00250], [0.0311, 0.9685, -0.0273, 0.00250], [0.0334, 0.9609, -0.0230, 0.00258], [0.0357, 0.9529, -0.0193, 0.00263], [0.0380, 0.9445, -0.0169, 0.00267], [0.0399, 0.9359, -0.0162, 0.00272], [0.0414, 0.9272, -0.0171, 0.00277], [0.0426, 0.9186, -0.0192, 0.00281], [0.0437, 0.9102, -0.0224, 0.00287], [0.0445, 0.9020, -0.0266, 0.00297], [0.0454, 0.8943, -0.0318, 0.00314], [0.0464, 0.8870, -0.0378, 0.00331], [0.0479, 0.8805, -0.0448, 0.00344], [0.0504, 0.8745, -0.0524, 0.00362], [0.0540, 0.8683, -0.0587, 0.00382], [0.0582, 0.8618, -0.0633, 0.00405], [0.0627, 0.8548, -0.0661, 0.00424], [0.0672, 0.8475, -0.0670, 0.00441], [0.0712, 0.8400, -0.0661, 0.00448], [0.0746, 0.8324, -0.0634, 0.00450], [0.0770, 0.8248, -0.0593, 0.00450], [0.0784, 0.8171, -0.0541, 0.00450], [0.0786, 0.8093, -0.0486, 0.00450], [0.0778, 0.8013, -0.0434, 0.00450], [0.0761, 0.7931, -0.0388, 0.00450], [0.0739, 0.7845, -0.0350, 0.00450], [0.0716, 0.7757, -0.0321, 0.00450], [0.0693, 0.7668, -0.0299, 0.00450], [0.0674, 0.7577, -0.0283, 0.00450], [0.0659, 0.7486, -0.0273, 0.00450], [0.0648, 0.7395, -0.0267, 0.00450], [0.0641, 0.7305, -0.0265, 0.00450], [0.0639, 0.7214, -0.0266, 0.00450], [0.0643, 0.7123, -0.0268, 0.00450], [0.0651, 0.7033, -0.0270, 0.00450], [0.0658, 0.6943, -0.0274, 0.00450], [0.0665, 0.6853, -0.0281, 0.00450], [0.0674, 0.6764, -0.0290, 0.00450], [0.0685, 0.6674, -0.0296, 0.00450], [0.0693, 0.6584, -0.0303, 0.00450], [0.0698, 0.6493, -0.0310, 0.00450], [0.0702, 0.6403, -0.0316, 0.00450], [0.0706, 0.6312, -0.0322, 0.00450], [0.0710, 0.6222, -0.0327, 0.00450], [0.0715, 0.6132, -0.0333, 0.00450], [0.0722, 0.6041, -0.0338, 0.00450], [0.0729, 0.5951, -0.0343, 0.00450], [0.0737, 0.5861, -0.0349, 0.00450], [0.0744, 0.5770, -0.0355, 0.00450], [0.0751, 0.5680, -0.0363, 0.00450], [0.0757, 0.5590, -0.0371, 0.00440], [0.0763, 0.5500, -0.0380, 0.00385], [0.0769, 0.5420, -0.0394, 0.00350], [0.0776, 0.5350, -0.0422, 0.00310], [0.0783, 0.5281, -0.0450, 0.00290], [0.0788, 0.5221, -0.0473, 0.00280]]],
    // racine L4 : son dernier point visible est sur l'axe du tronc, dans sa direction : le bout reste caché dedans
    [0.00140, [[0.0235, 1.0168, -0.0175, 0.00140], [0.0250, 1.0110, -0.0170, 0.00140], [0.0265, 1.0052, -0.0165, 0.00140], [0.0280, 0.9993, -0.0162, 0.00140], [0.0295, 0.9934, -0.0162, 0.00140], [0.0308, 0.9875, -0.0163, 0.00140], [0.0321, 0.9816, -0.0165, 0.00140], [0.0332, 0.9756, -0.0169, 0.00140], [0.0342, 0.9697, -0.0172, 0.00140], [0.0351, 0.9637, -0.0176, 0.00140], [0.0358, 0.9577, -0.0179, 0.00140], [0.0366, 0.9517, -0.0178, 0.00140], [0.0377, 0.9457, -0.0172, 0.00140], [0.0388, 0.9398, -0.0165, 0.00140]]],
    // racine S1 : son dernier point visible est sur l'axe du tronc, dans sa direction : le bout reste caché dedans
    [0.00260, [[0.0177, 0.9388, -0.0407, 0.00260], [0.0213, 0.9337, -0.0382, 0.00260], [0.0246, 0.9281, -0.0360, 0.00260], [0.0281, 0.9225, -0.0339, 0.00260], [0.0319, 0.9172, -0.0319, 0.00260], [0.0361, 0.9123, -0.0299, 0.00260], [0.0399, 0.9073, -0.0284, 0.00260], [0.0431, 0.9019, -0.0284, 0.00260], [0.0452, 0.8961, -0.0305, 0.00260], [0.0460, 0.8895, -0.0356, 0.00260]]],
    // racine S2 : son dernier point visible est sur l'axe du tronc, dans sa direction : le bout reste caché dedans
    [0.00210, [[0.0123, 0.9252, -0.0633, 0.00210], [0.0165, 0.9226, -0.0599, 0.00210], [0.0203, 0.9206, -0.0557, 0.00210], [0.0239, 0.9189, -0.0510, 0.00210], [0.0273, 0.9173, -0.0461, 0.00210], [0.0306, 0.9156, -0.0413, 0.00210], [0.0337, 0.9134, -0.0368, 0.00210], [0.0368, 0.9107, -0.0330, 0.00210], [0.0396, 0.9072, -0.0303, 0.00210], [0.0421, 0.9030, -0.0292, 0.00210], [0.0442, 0.8981, -0.0301, 0.00210], [0.0456, 0.8926, -0.0331, 0.00210], [0.0466, 0.8860, -0.0388, 0.00210]]],
    // racine S3 : son dernier point visible est sur l'axe du tronc, dans sa direction : le bout reste caché dedans
    [0.00150, [[0.0096, 0.9088, -0.0823, 0.00150], [0.0130, 0.9071, -0.0779, 0.00150], [0.0161, 0.9062, -0.0726, 0.00150], [0.0191, 0.9056, -0.0667, 0.00150], [0.0220, 0.9050, -0.0606, 0.00150], [0.0249, 0.9044, -0.0544, 0.00150], [0.0278, 0.9038, -0.0484, 0.00150], [0.0309, 0.9032, -0.0427, 0.00150], [0.0342, 0.9025, -0.0377, 0.00150], [0.0376, 0.9010, -0.0338, 0.00150], [0.0410, 0.8985, -0.0318, 0.00150], [0.0439, 0.8948, -0.0321, 0.00150], [0.0459, 0.8900, -0.0352, 0.00150], [0.0471, 0.8835, -0.0414, 0.00150]]],
  ],
  "Femoral nerve": [
    // tronc : racine L2 puis nerf
    [0.00250, [[0.0045, 1.0698, -0.0285, 0.00180], [0.0125, 1.0680, -0.0250, 0.00180], [0.0206, 1.0663, -0.0215, 0.00180], [0.0285, 1.0640, -0.0181, 0.00180], [0.0362, 1.0607, -0.0149, 0.00180], [0.0406, 1.0582, -0.0132, 0.00180], [0.0442, 1.0525, -0.0121, 0.00180], [0.0470, 1.0455, -0.0110, 0.00180], [0.0494, 1.0375, -0.0099, 0.00180], [0.0518, 1.0290, -0.0087, 0.00180], [0.0542, 1.0203, -0.0072, 0.00183], [0.0569, 1.0115, -0.0053, 0.00190], [0.0600, 1.0025, -0.0030, 0.00200], [0.0635, 0.9935, -0.0004, 0.00209], [0.0670, 0.9847, 0.0026, 0.00217], [0.0700, 0.9760, 0.0060, 0.00226], [0.0721, 0.9675, 0.0096, 0.00234], [0.0733, 0.9590, 0.0129, 0.00242], [0.0737, 0.9503, 0.0159, 0.00250], [0.0742, 0.9417, 0.0179, 0.00250], [0.0735, 0.9335, 0.0214, 0.00250], [0.0728, 0.9254, 0.0249, 0.00250], [0.0719, 0.9172, 0.0283, 0.00250], [0.0707, 0.9090, 0.0316, 0.00250], [0.0692, 0.9006, 0.0346, 0.00250], [0.0692, 0.8921, 0.0371, 0.00250], [0.0698, 0.8835, 0.0396, 0.00250], [0.0711, 0.8748, 0.0421, 0.00250], [0.0727, 0.8660, 0.0437, 0.00250], [0.0736, 0.8571, 0.0444, 0.00250], [0.0745, 0.8482, 0.0445, 0.00250], [0.0753, 0.8393, 0.0438, 0.00250], [0.0759, 0.8305, 0.0425, 0.00250], [0.0763, 0.8217, 0.0408, 0.00250], [0.0767, 0.8130, 0.0388, 0.00250], [0.0772, 0.8042, 0.0369, 0.00250], [0.0777, 0.7955, 0.0352, 0.00250], [0.0786, 0.7867, 0.0350, 0.00250], [0.0795, 0.7778, 0.0350, 0.00250], [0.0802, 0.7689, 0.0345, 0.00250], [0.0809, 0.7600, 0.0337, 0.00250], [0.0814, 0.7511, 0.0331, 0.00250], [0.0817, 0.7422, 0.0331, 0.00250], [0.0821, 0.7334, 0.0337, 0.00250], [0.0816, 0.7245, 0.0343, 0.00250], [0.0804, 0.7155, 0.0346, 0.00250], [0.0793, 0.7065, 0.0349, 0.00240], [0.0788, 0.6975, 0.0353, 0.00220], [0.0788, 0.6885, 0.0354, 0.00180], [0.0790, 0.6800, 0.0354, 0.00180]]],
    // racine L3
    [0.00170, [[0.0082, 1.0410, -0.0213, 0.00170], [0.0150, 1.0410, -0.0190, 0.00170], [0.0218, 1.0410, -0.0167, 0.00170], [0.0287, 1.0407, -0.0149, 0.00170], [0.0357, 1.0395, -0.0134, 0.00170], [0.0416, 1.0362, -0.0124, 0.00170], [0.0464, 1.0304, -0.0113, 0.00170], [0.0503, 1.0232, -0.0099, 0.00170], [0.0538, 1.0150, -0.0079, 0.00170], [0.0569, 1.0075, -0.0053, 0.00170], [0.0602, 1.0019, -0.0028, 0.00170], [0.0635, 0.9935, -0.0004, 0.00170]]],
    // racine L4
    [0.00170, [[0.0174, 1.0148, -0.0165, 0.00170], [0.0235, 1.0115, -0.0170, 0.00170], [0.0296, 1.0081, -0.0175, 0.00170], [0.0356, 1.0045, -0.0180, 0.00170], [0.0418, 1.0010, -0.0172, 0.00170], [0.0486, 0.9975, -0.0157, 0.00170], [0.0560, 0.9935, -0.0130, 0.00175], [0.0626, 0.9885, -0.0095, 0.00185], [0.0674, 0.9825, -0.0050, 0.00200], [0.0703, 0.9762, 0.0002, 0.00215], [0.0718, 0.9698, 0.0053, 0.00225], [0.0727, 0.9640, 0.0099, 0.00230], [0.0733, 0.9590, 0.0129, 0.00230], [0.0737, 0.9503, 0.0159, 0.00230]]],
  ],
  // un seul tube du faisceau postérieur au coude ; ses deux branches partent de son bout
  "Radial nerve": {
    l: [[0.00200, [[0.1105, 1.3928, -0.0208, 0.00210], [0.1138, 1.3891, -0.0200, 0.00210], [0.1171, 1.3854, -0.0192, 0.00218], [0.1207, 1.3820, -0.0189, 0.00227], [0.1242, 1.3784, -0.0191, 0.00235], [0.1274, 1.3745, -0.0195, 0.00236], [0.1306, 1.3708, -0.0200, 0.00236], [0.1338, 1.3670, -0.0207, 0.00237], [0.1366, 1.3629, -0.0216, 0.00237], [0.1388, 1.3585, -0.0229, 0.00238], [0.1405, 1.3540, -0.0242, 0.00237], [0.1421, 1.3495, -0.0256, 0.00236], [0.1436, 1.3449, -0.0267, 0.00234], [0.1454, 1.3402, -0.0275, 0.00233], [0.1473, 1.3356, -0.0278, 0.00232], [0.1494, 1.3311, -0.0276, 0.00231], [0.1516, 1.3266, -0.0273, 0.00230], [0.1540, 1.3222, -0.0269, 0.00228], [0.1564, 1.3178, -0.0267, 0.00227], [0.1587, 1.3133, -0.0264, 0.00226], [0.1606, 1.3088, -0.0256, 0.00225], [0.1621, 1.3042, -0.0244, 0.00224], [0.1642, 1.2996, -0.0239, 0.00223], [0.1671, 1.2957, -0.0249, 0.00221], [0.1705, 1.2926, -0.0269, 0.00220], [0.1739, 1.2900, -0.0295, 0.00219], [0.1766, 1.2879, -0.0332, 0.00218], [0.1782, 1.2863, -0.0376, 0.00217], [0.1806, 1.2839, -0.0413, 0.00215], [0.1837, 1.2806, -0.0435, 0.00214], [0.1866, 1.2767, -0.0445, 0.00213], [0.1890, 1.2723, -0.0447, 0.00212], [0.1911, 1.2677, -0.0444, 0.00211], [0.1933, 1.2632, -0.0443, 0.00209], [0.1958, 1.2590, -0.0449, 0.00208], [0.1988, 1.2550, -0.0457, 0.00207], [0.2020, 1.2512, -0.0462, 0.00206], [0.2053, 1.2474, -0.0458, 0.00205], [0.2081, 1.2435, -0.0445, 0.00203], [0.2104, 1.2392, -0.0432, 0.00202], [0.2124, 1.2347, -0.0424, 0.00201], [0.2148, 1.2303, -0.0419, 0.00200], [0.2172, 1.2259, -0.0417, 0.00199], [0.2194, 1.2214, -0.0420, 0.00198], [0.2215, 1.2169, -0.0425, 0.00196], [0.2240, 1.2126, -0.0428, 0.00195], [0.2266, 1.2083, -0.0425, 0.00194], [0.2292, 1.2041, -0.0415, 0.00193], [0.2317, 1.2000, -0.0402, 0.00192], [0.2340, 1.1959, -0.0384, 0.00190], [0.2359, 1.1919, -0.0360, 0.00189], [0.2376, 1.1880, -0.0334, 0.00188], [0.2391, 1.1839, -0.0309, 0.00187], [0.2408, 1.1796, -0.0290, 0.00186], [0.2421, 1.1750, -0.0276, 0.00184], [0.2427, 1.1701, -0.0265, 0.00183], [0.2428, 1.1652, -0.0256, 0.00182], [0.2430, 1.1602, -0.0248, 0.00181], [0.2432, 1.1554, -0.0237, 0.00180], [0.2432, 1.1504, -0.0227, 0.00178], [0.2431, 1.1455, -0.0218, 0.00177], [0.2427, 1.1406, -0.0208, 0.00176], [0.2420, 1.1358, -0.0198, 0.00175], [0.2411, 1.1309, -0.0189, 0.00174], [0.2400, 1.1261, -0.0182, 0.00173], [0.2390, 1.1212, -0.0176, 0.00171], [0.2380, 1.1163, -0.0173, 0.00170], [0.2366, 1.1115, -0.0173, 0.00169], [0.2355, 1.1066, -0.0174, 0.00168], [0.2354, 1.1016, -0.0175, 0.00167], [0.2354, 1.0966, -0.0178, 0.00165], [0.2352, 1.0916, -0.0183, 0.00164], [0.2350, 1.0866, -0.0188, 0.00163]]]],
    r: [[0.00200, [[0.1113, 1.3915, -0.0203, 0.00210], [0.1147, 1.3880, -0.0197, 0.00210], [0.1181, 1.3844, -0.0190, 0.00218], [0.1217, 1.3809, -0.0190, 0.00227], [0.1250, 1.3772, -0.0192, 0.00235], [0.1284, 1.3736, -0.0196, 0.00236], [0.1318, 1.3699, -0.0202, 0.00236], [0.1351, 1.3663, -0.0208, 0.00237], [0.1381, 1.3624, -0.0217, 0.00237], [0.1408, 1.3584, -0.0228, 0.00238], [0.1429, 1.3541, -0.0241, 0.00237], [0.1447, 1.3497, -0.0256, 0.00236], [0.1464, 1.3452, -0.0270, 0.00234], [0.1484, 1.3407, -0.0279, 0.00233], [0.1502, 1.3361, -0.0281, 0.00232], [0.1515, 1.3313, -0.0278, 0.00231], [0.1526, 1.3264, -0.0273, 0.00230], [0.1543, 1.3217, -0.0269, 0.00228], [0.1564, 1.3173, -0.0266, 0.00227], [0.1587, 1.3128, -0.0262, 0.00226], [0.1607, 1.3083, -0.0254, 0.00225], [0.1624, 1.3038, -0.0245, 0.00224], [0.1645, 1.2993, -0.0243, 0.00223], [0.1675, 1.2955, -0.0254, 0.00221], [0.1710, 1.2926, -0.0274, 0.00220], [0.1743, 1.2902, -0.0302, 0.00219], [0.1767, 1.2881, -0.0340, 0.00218], [0.1785, 1.2860, -0.0381, 0.00217], [0.1812, 1.2835, -0.0414, 0.00215], [0.1845, 1.2804, -0.0433, 0.00214], [0.1877, 1.2766, -0.0442, 0.00213], [0.1902, 1.2723, -0.0443, 0.00212], [0.1923, 1.2678, -0.0440, 0.00211], [0.1944, 1.2633, -0.0441, 0.00209], [0.1968, 1.2590, -0.0448, 0.00208], [0.1997, 1.2550, -0.0457, 0.00207], [0.2028, 1.2512, -0.0461, 0.00206], [0.2060, 1.2474, -0.0454, 0.00205], [0.2086, 1.2433, -0.0442, 0.00203], [0.2106, 1.2389, -0.0431, 0.00202], [0.2126, 1.2344, -0.0423, 0.00201], [0.2148, 1.2300, -0.0419, 0.00200], [0.2172, 1.2256, -0.0418, 0.00199], [0.2195, 1.2212, -0.0421, 0.00198], [0.2217, 1.2167, -0.0425, 0.00196], [0.2240, 1.2123, -0.0427, 0.00195], [0.2266, 1.2080, -0.0424, 0.00194], [0.2290, 1.2038, -0.0414, 0.00193], [0.2314, 1.1996, -0.0400, 0.00192], [0.2337, 1.1955, -0.0384, 0.00190], [0.2357, 1.1914, -0.0364, 0.00189], [0.2374, 1.1874, -0.0339, 0.00188], [0.2388, 1.1834, -0.0314, 0.00187], [0.2401, 1.1790, -0.0294, 0.00186], [0.2412, 1.1743, -0.0282, 0.00184], [0.2417, 1.1694, -0.0275, 0.00183], [0.2419, 1.1644, -0.0269, 0.00182], [0.2425, 1.1596, -0.0259, 0.00181], [0.2429, 1.1548, -0.0245, 0.00180], [0.2429, 1.1499, -0.0235, 0.00178], [0.2429, 1.1451, -0.0223, 0.00177], [0.2426, 1.1403, -0.0210, 0.00176], [0.2420, 1.1355, -0.0197, 0.00175], [0.2411, 1.1307, -0.0187, 0.00174], [0.2401, 1.1258, -0.0180, 0.00173], [0.2391, 1.1210, -0.0175, 0.00171], [0.2380, 1.1161, -0.0173, 0.00170], [0.2366, 1.1113, -0.0174, 0.00169], [0.2356, 1.1064, -0.0176, 0.00168], [0.2355, 1.1014, -0.0176, 0.00167], [0.2354, 1.0965, -0.0178, 0.00165], [0.2352, 1.0915, -0.0183, 0.00164], [0.2350, 1.0865, -0.0188, 0.00163]]]],
  },
  // de la branche digitale du médian à celle de l'ulnaire
  "(Communicating branch of median nerve with ulnar nerve)": [[0.00080, [[0.2442, 0.8425, 0.0353, 0.00080], [0.2490, 0.8390, 0.0356, 0.00080], [0.2538, 0.8355, 0.0359, 0.00080], [0.2567, 0.8334, 0.0358, 0.00080], [0.2600, 0.8312, 0.0353, 0.00080], [0.2630, 0.8290, 0.0346, 0.00080], [0.2660, 0.8260, 0.0340, 0.00080], [0.2690, 0.8230, 0.0334, 0.00080]]]],
  // un tracé par côté : le droit va jusqu'à l'estomac, le gauche s'arrête derrière la bronche ; x < 0 : au-delà de la ligne médiane
  "Vagus nerve (X)": {
    l: [[0.00120, [[-0.0017, 1.5672, -0.0179, 0.00040], [0.0035, 1.5700, -0.0170, 0.00040], [0.0087, 1.5728, -0.0161, 0.00081], [0.0140, 1.5751, -0.0148, 0.00122], [0.0193, 1.5754, -0.0122, 0.00140], [0.0228, 1.5717, -0.0092, 0.00140], [0.0249, 1.5668, -0.0067, 0.00140], [0.0263, 1.5614, -0.0047, 0.00138], [0.0267, 1.5556, -0.0034, 0.00136], [0.0266, 1.5497, -0.0028, 0.00134], [0.0267, 1.5437, -0.0026, 0.00132], [0.0273, 1.5378, -0.0029, 0.00130], [0.0284, 1.5321, -0.0038, 0.00130], [0.0298, 1.5266, -0.0057, 0.00130], [0.0311, 1.5211, -0.0077, 0.00128], [0.0321, 1.5153, -0.0086, 0.00126], [0.0327, 1.5094, -0.0086, 0.00125], [0.0331, 1.5035, -0.0087, 0.00125], [0.0340, 1.4976, -0.0086, 0.00125], [0.0346, 1.4917, -0.0080, 0.00123], [0.0333, 1.4862, -0.0062, 0.00121], [0.0316, 1.4807, -0.0050, 0.00120], [0.0297, 1.4752, -0.0040, 0.00120], [0.0285, 1.4698, -0.0019, 0.00120], [0.0283, 1.4641, -0.0001, 0.00120], [0.0275, 1.4584, 0.0015, 0.00120], [0.0265, 1.4528, 0.0032, 0.00120], [0.0255, 1.4471, 0.0047, 0.00120], [0.0246, 1.4414, 0.0060, 0.00120], [0.0237, 1.4356, 0.0071, 0.00118], [0.0229, 1.4298, 0.0078, 0.00116], [0.0220, 1.4239, 0.0076, 0.00115], [0.0212, 1.4182, 0.0060, 0.00115], [0.0205, 1.4128, 0.0037, 0.00115], [0.0201, 1.4072, 0.0016, 0.00113], [0.0206, 1.4014, 0.0010, 0.00111], [0.0237, 1.3965, 0.0022, 0.00110], [0.0279, 1.3923, 0.0027, 0.00110], [0.0307, 1.3873, 0.0013, 0.00110], [0.0317, 1.3821, -0.0014, 0.00110], [0.0317, 1.3770, -0.0045, 0.00110], [0.0314, 1.3720, -0.0077, 0.00108], [0.0305, 1.3673, -0.0112, 0.00106], [0.0289, 1.3631, -0.0151, 0.00105], [0.0264, 1.3593, -0.0190, 0.00105], [0.0231, 1.3555, -0.0220, 0.00105], [0.0194, 1.3512, -0.0239, 0.00103], [0.0155, 1.3468, -0.0241, 0.00101], [0.0126, 1.3416, -0.0237, 0.00100], [0.0112, 1.3359, -0.0243, 0.00100], [0.0102, 1.3300, -0.0246, 0.00100], [0.0092, 1.3241, -0.0249, 0.00100]]],
    [0.00046, [[0.0158, 1.5756, -0.0140, 0.00051], [0.0149, 1.5755, -0.0144, 0.00050], [0.0123, 1.5748, -0.0155, 0.00048], [0.0096, 1.5741, -0.0164, 0.00047], [0.0070, 1.5734, -0.0174, 0.00045], [0.0043, 1.5727, -0.0184, 0.00044], [0.0017, 1.5720, -0.0194, 0.00042], [-0.0010, 1.5713, -0.0204, 0.00040]]],
    [0.00046, [[0.0149, 1.5754, -0.0144, 0.00051], [0.0140, 1.5752, -0.0147, 0.00049], [0.0116, 1.5743, -0.0157, 0.00047], [0.0091, 1.5733, -0.0166, 0.00046], [0.0067, 1.5723, -0.0175, 0.00044], [0.0043, 1.5713, -0.0184, 0.00042], [0.0018, 1.5703, -0.0193, 0.00040]]],
    [0.00046, [[0.0131, 1.5749, -0.0150, 0.00052], [0.0122, 1.5746, -0.0153, 0.00049], [0.0094, 1.5742, -0.0154, 0.00047], [0.0066, 1.5741, -0.0150, 0.00044], [0.0037, 1.5741, -0.0146, 0.00042], [0.0009, 1.5741, -0.0141, 0.00040]]],
    [0.00046, [[0.0122, 1.5745, -0.0153, 0.00052], [0.0113, 1.5742, -0.0156, 0.00049], [0.0088, 1.5733, -0.0158, 0.00047], [0.0062, 1.5726, -0.0156, 0.00044], [0.0037, 1.5719, -0.0154, 0.00042], [0.0011, 1.5711, -0.0153, 0.00040]]],
    [0.00075, [[0.0279, 1.5457, -0.0047, 0.00084], [0.0268, 1.5415, -0.0027, 0.00084], [0.0258, 1.5373, -0.0006, 0.00082], [0.0240, 1.5342, 0.0024, 0.00079], [0.0217, 1.5319, 0.0060, 0.00077], [0.0193, 1.5303, 0.0098, 0.00076], [0.0167, 1.5293, 0.0137, 0.00074], [0.0143, 1.5288, 0.0178, 0.00072], [0.0122, 1.5282, 0.0221, 0.00069], [0.0103, 1.5270, 0.0263, 0.00066], [0.0084, 1.5254, 0.0304, 0.00065], [0.0065, 1.5238, 0.0345, 0.00065]]],
    [0.00067, [[0.0325, 1.4845, -0.0054, 0.00074], [0.0311, 1.4792, -0.0049, 0.00074], [0.0297, 1.4740, -0.0044, 0.00071], [0.0290, 1.4687, -0.0051, 0.00068], [0.0282, 1.4634, -0.0060, 0.00066], [0.0264, 1.4583, -0.0052, 0.00063], [0.0244, 1.4533, -0.0043, 0.00060], [0.0224, 1.4482, -0.0033, 0.00060]]]],
    r: [[0.00121, [[-0.0017, 1.5671, -0.0180, 0.00040], [0.0035, 1.5700, -0.0170, 0.00040], [0.0087, 1.5729, -0.0160, 0.00060], [0.0140, 1.5752, -0.0146, 0.00080], [0.0196, 1.5752, -0.0124, 0.00101], [0.0238, 1.5717, -0.0102, 0.00121], [0.0263, 1.5669, -0.0076, 0.00140], [0.0270, 1.5614, -0.0053, 0.00140], [0.0269, 1.5556, -0.0036, 0.00140], [0.0265, 1.5497, -0.0027, 0.00140], [0.0266, 1.5437, -0.0025, 0.00140], [0.0273, 1.5377, -0.0028, 0.00140], [0.0285, 1.5319, -0.0039, 0.00139], [0.0299, 1.5264, -0.0059, 0.00138], [0.0314, 1.5209, -0.0077, 0.00137], [0.0325, 1.5150, -0.0085, 0.00136], [0.0330, 1.5091, -0.0087, 0.00135], [0.0334, 1.5031, -0.0088, 0.00135], [0.0341, 1.4971, -0.0087, 0.00135], [0.0348, 1.4912, -0.0081, 0.00135], [0.0329, 1.4858, -0.0064, 0.00135], [0.0308, 1.4806, -0.0042, 0.00135], [0.0293, 1.4749, -0.0034, 0.00134], [0.0293, 1.4692, -0.0019, 0.00133], [0.0297, 1.4637, 0.0006, 0.00132], [0.0294, 1.4579, 0.0021, 0.00131], [0.0286, 1.4521, 0.0034, 0.00130], [0.0277, 1.4463, 0.0047, 0.00130], [0.0268, 1.4404, 0.0058, 0.00130], [0.0260, 1.4346, 0.0071, 0.00130], [0.0252, 1.4287, 0.0083, 0.00130], [0.0249, 1.4229, 0.0098, 0.00130], [0.0251, 1.4171, 0.0113, 0.00129], [0.0243, 1.4112, 0.0113, 0.00128], [0.0218, 1.4062, 0.0093, 0.00127], [0.0192, 1.4016, 0.0065, 0.00126], [0.0167, 1.3970, 0.0035, 0.00125], [0.0147, 1.3922, 0.0004, 0.00125], [0.0136, 1.3873, -0.0029, 0.00125], [0.0134, 1.3823, -0.0063, 0.00125], [0.0135, 1.3773, -0.0096, 0.00125], [0.0136, 1.3722, -0.0128, 0.00125], [0.0143, 1.3672, -0.0160, 0.00124], [0.0150, 1.3621, -0.0192, 0.00123], [0.0151, 1.3571, -0.0225, 0.00122], [0.0149, 1.3522, -0.0260, 0.00121], [0.0145, 1.3472, -0.0293, 0.00120], [0.0118, 1.3421, -0.0304, 0.00120], [0.0087, 1.3370, -0.0311, 0.00120], [0.0073, 1.3314, -0.0327, 0.00120], [0.0067, 1.3255, -0.0333, 0.00120], [0.0067, 1.3195, -0.0333, 0.00120], [0.0069, 1.3135, -0.0327, 0.00119], [0.0072, 1.3075, -0.0318, 0.00118], [0.0073, 1.3015, -0.0313, 0.00117], [0.0072, 1.2955, -0.0312, 0.00116], [0.0070, 1.2897, -0.0299, 0.00115], [0.0065, 1.2842, -0.0275, 0.00115], [0.0055, 1.2786, -0.0255, 0.00115], [0.0046, 1.2729, -0.0238, 0.00115], [0.0040, 1.2671, -0.0223, 0.00115], [0.0036, 1.2615, -0.0203, 0.00115], [0.0033, 1.2560, -0.0178, 0.00114], [0.0029, 1.2505, -0.0154, 0.00113], [0.0022, 1.2451, -0.0129, 0.00112], [0.0015, 1.2397, -0.0103, 0.00111], [0.0007, 1.2343, -0.0078, 0.00110], [-0.0000, 1.2289, -0.0052, 0.00109], [-0.0010, 1.2236, -0.0025, 0.00108], [-0.0026, 1.2184, 0.0001, 0.00107], [-0.0055, 1.2138, 0.0026, 0.00105], [-0.0104, 1.2108, 0.0040, 0.00104], [-0.0163, 1.2099, 0.0037, 0.00103], [-0.0222, 1.2100, 0.0024, 0.00102], [-0.0278, 1.2109, 0.0006, 0.00101], [-0.0332, 1.2121, -0.0019, 0.00100], [-0.0385, 1.2128, -0.0047, 0.00099], [-0.0441, 1.2137, -0.0067, 0.00097], [-0.0500, 1.2149, -0.0068, 0.00095], [-0.0558, 1.2162, -0.0058, 0.00093], [-0.0614, 1.2175, -0.0042, 0.00091], [-0.0670, 1.2188, -0.0026, 0.00091]]],
    [0.00046, [[0.0159, 1.5755, -0.0139, 0.00051], [0.0150, 1.5754, -0.0143, 0.00049], [0.0122, 1.5746, -0.0153, 0.00048], [0.0094, 1.5735, -0.0163, 0.00046], [0.0067, 1.5724, -0.0173, 0.00044], [0.0040, 1.5713, -0.0184, 0.00042], [0.0014, 1.5702, -0.0194, 0.00040]]],
    [0.00046, [[0.0150, 1.5754, -0.0143, 0.00051], [0.0140, 1.5752, -0.0146, 0.00049], [0.0114, 1.5744, -0.0157, 0.00048], [0.0088, 1.5736, -0.0168, 0.00046], [0.0061, 1.5728, -0.0180, 0.00044], [0.0035, 1.5720, -0.0192, 0.00042], [0.0009, 1.5712, -0.0203, 0.00040]]],
    [0.00046, [[0.0131, 1.5748, -0.0148, 0.00052], [0.0122, 1.5745, -0.0151, 0.00049], [0.0093, 1.5737, -0.0156, 0.00047], [0.0063, 1.5730, -0.0159, 0.00044], [0.0033, 1.5724, -0.0161, 0.00042], [0.0003, 1.5718, -0.0163, 0.00040]]],
    [0.00046, [[0.0122, 1.5745, -0.0151, 0.00052], [0.0113, 1.5742, -0.0153, 0.00049], [0.0088, 1.5738, -0.0154, 0.00047], [0.0063, 1.5738, -0.0150, 0.00044], [0.0038, 1.5739, -0.0146, 0.00042], [0.0014, 1.5740, -0.0141, 0.00040]]],
    [0.00074, [[0.0283, 1.5453, -0.0049, 0.00084], [0.0269, 1.5409, -0.0026, 0.00084], [0.0255, 1.5365, -0.0002, 0.00081], [0.0234, 1.5334, 0.0032, 0.00079], [0.0208, 1.5313, 0.0072, 0.00077], [0.0181, 1.5299, 0.0114, 0.00074], [0.0156, 1.5289, 0.0158, 0.00072], [0.0134, 1.5280, 0.0204, 0.00069], [0.0114, 1.5269, 0.0251, 0.00067], [0.0090, 1.5256, 0.0295, 0.00065], [0.0067, 1.5243, 0.0339, 0.00065]]],
    [0.00067, [[0.0308, 1.4832, -0.0042, 0.00074], [0.0304, 1.4785, -0.0037, 0.00074], [0.0299, 1.4739, -0.0031, 0.00071], [0.0289, 1.4694, -0.0020, 0.00068], [0.0281, 1.4649, -0.0010, 0.00066], [0.0274, 1.4602, -0.0009, 0.00063], [0.0264, 1.4555, -0.0007, 0.00060], [0.0254, 1.4509, -0.0005, 0.00060]]],
    [0.00045, [[-0.0357, 1.2142, -0.0035, 0.00049], [-0.0403, 1.2131, -0.0056, 0.00049], [-0.0449, 1.2120, -0.0077, 0.00048], [-0.0496, 1.2103, -0.0093, 0.00046], [-0.0544, 1.2084, -0.0103, 0.00045], [-0.0593, 1.2066, -0.0105, 0.00043], [-0.0642, 1.2049, -0.0102, 0.00042], [-0.0691, 1.2032, -0.0096, 0.00040], [-0.0740, 1.2015, -0.0090, 0.00040]]],
    [0.00076, [[-0.0259, 1.2123, 0.0028, 0.00101], [-0.0297, 1.2113, -0.0002, 0.00101], [-0.0335, 1.2103, -0.0033, 0.00100], [-0.0365, 1.2080, -0.0064, 0.00099], [-0.0388, 1.2047, -0.0093, 0.00097], [-0.0407, 1.2008, -0.0117, 0.00096], [-0.0426, 1.1967, -0.0137, 0.00094], [-0.0445, 1.1924, -0.0152, 0.00092], [-0.0464, 1.1879, -0.0163, 0.00091], [-0.0485, 1.1835, -0.0168, 0.00089], [-0.0505, 1.1790, -0.0169, 0.00087], [-0.0525, 1.1745, -0.0165, 0.00086], [-0.0543, 1.1700, -0.0155, 0.00084], [-0.0557, 1.1656, -0.0136, 0.00082], [-0.0567, 1.1616, -0.0110, 0.00081], [-0.0572, 1.1580, -0.0076, 0.00079], [-0.0573, 1.1548, -0.0038, 0.00077], [-0.0572, 1.1518, 0.0001, 0.00075], [-0.0570, 1.1486, 0.0039, 0.00074], [-0.0569, 1.1451, 0.0074, 0.00072], [-0.0568, 1.1414, 0.0108, 0.00070], [-0.0568, 1.1378, 0.0142, 0.00069], [-0.0565, 1.1345, 0.0178, 0.00067], [-0.0556, 1.1317, 0.0218, 0.00065], [-0.0540, 1.1294, 0.0258, 0.00064], [-0.0514, 1.1277, 0.0297, 0.00062], [-0.0478, 1.1265, 0.0329, 0.00060], [-0.0437, 1.1259, 0.0356, 0.00059], [-0.0392, 1.1258, 0.0377, 0.00058], [-0.0346, 1.1262, 0.0393, 0.00057], [-0.0298, 1.1268, 0.0406, 0.00057], [-0.0250, 1.1276, 0.0416, 0.00056], [-0.0202, 1.1283, 0.0424, 0.00055], [-0.0154, 1.1290, 0.0432, 0.00055]]],
    [0.00051, [[-0.0367, 1.2153, -0.0030, 0.00060], [-0.0333, 1.2120, -0.0019, 0.00060], [-0.0299, 1.2087, -0.0008, 0.00059], [-0.0279, 1.2043, -0.0005, 0.00058], [-0.0272, 1.1995, -0.0007, 0.00057], [-0.0271, 1.1946, -0.0010, 0.00056], [-0.0274, 1.1898, -0.0010, 0.00055], [-0.0278, 1.1849, -0.0007, 0.00054], [-0.0281, 1.1801, 0.0001, 0.00053], [-0.0282, 1.1753, 0.0012, 0.00052], [-0.0280, 1.1707, 0.0026, 0.00051], [-0.0272, 1.1661, 0.0040, 0.00050], [-0.0256, 1.1616, 0.0050, 0.00049], [-0.0233, 1.1573, 0.0055, 0.00048], [-0.0203, 1.1535, 0.0051, 0.00047], [-0.0169, 1.1501, 0.0041, 0.00046], [-0.0130, 1.1474, 0.0031, 0.00045], [-0.0085, 1.1455, 0.0030, 0.00044], [-0.0039, 1.1446, 0.0044, 0.00044], [0.0004, 1.1442, 0.0066, 0.00043], [0.0047, 1.1438, 0.0088, 0.00043]]],
    [0.00045, [[-0.0430, 1.2133, -0.0069, 0.00049], [-0.0474, 1.2109, -0.0088, 0.00049], [-0.0518, 1.2085, -0.0107, 0.00048], [-0.0559, 1.2054, -0.0122, 0.00046], [-0.0595, 1.2015, -0.0133, 0.00044], [-0.0624, 1.1970, -0.0139, 0.00042], [-0.0648, 1.1922, -0.0144, 0.00040], [-0.0672, 1.1874, -0.0149, 0.00040]]],
    [0.00045, [[-0.0480, 1.1895, -0.0171, 0.00049], [-0.0476, 1.1848, -0.0166, 0.00049], [-0.0472, 1.1801, -0.0161, 0.00048], [-0.0454, 1.1759, -0.0147, 0.00046], [-0.0426, 1.1729, -0.0122, 0.00045], [-0.0397, 1.1711, -0.0088, 0.00043], [-0.0371, 1.1705, -0.0049, 0.00041], [-0.0347, 1.1704, -0.0007, 0.00040], [-0.0323, 1.1703, 0.0035, 0.00040]]],
    [0.00044, [[-0.0524, 1.1307, 0.0226, 0.00049], [-0.0563, 1.1320, 0.0204, 0.00049], [-0.0602, 1.1333, 0.0182, 0.00045], [-0.0642, 1.1358, 0.0184, 0.00042], [-0.0677, 1.1385, 0.0200, 0.00040], [-0.0712, 1.1412, 0.0216, 0.00040]]],
    [0.00044, [[-0.0536, 1.1316, 0.0218, 0.00049], [-0.0549, 1.1291, 0.0254, 0.00049], [-0.0562, 1.1266, 0.0290, 0.00046], [-0.0588, 1.1264, 0.0327, 0.00042], [-0.0614, 1.1278, 0.0362, 0.00040], [-0.0640, 1.1292, 0.0397, 0.00040]]],
    [0.00044, [[-0.0507, 1.1245, 0.0338, 0.00049], [-0.0464, 1.1253, 0.0340, 0.00049], [-0.0421, 1.1261, 0.0342, 0.00047], [-0.0383, 1.1281, 0.0345, 0.00045], [-0.0354, 1.1312, 0.0351, 0.00043], [-0.0332, 1.1348, 0.0362, 0.00042], [-0.0315, 1.1385, 0.0376, 0.00040], [-0.0298, 1.1422, 0.0390, 0.00040]]],
    [0.00050, [[-0.0279, 1.1920, -0.0020, 0.00060], [-0.0278, 1.1871, -0.0014, 0.00060], [-0.0277, 1.1822, -0.0008, 0.00058], [-0.0275, 1.1774, 0.0003, 0.00057], [-0.0272, 1.1729, 0.0021, 0.00056], [-0.0269, 1.1686, 0.0045, 0.00055], [-0.0268, 1.1648, 0.0076, 0.00054], [-0.0268, 1.1614, 0.0112, 0.00053], [-0.0269, 1.1584, 0.0151, 0.00052], [-0.0272, 1.1556, 0.0191, 0.00051], [-0.0275, 1.1527, 0.0231, 0.00050], [-0.0277, 1.1494, 0.0268, 0.00049], [-0.0277, 1.1456, 0.0298, 0.00048], [-0.0276, 1.1412, 0.0321, 0.00046], [-0.0274, 1.1365, 0.0334, 0.00045], [-0.0272, 1.1317, 0.0341, 0.00044], [-0.0270, 1.1267, 0.0344, 0.00043], [-0.0269, 1.1218, 0.0346, 0.00042], [-0.0269, 1.1169, 0.0348, 0.00041], [-0.0270, 1.1120, 0.0350, 0.00040], [-0.0271, 1.1071, 0.0352, 0.00040]]],
    [0.00045, [[-0.0276, 1.1784, 0.0001, 0.00050], [-0.0282, 1.1735, 0.0015, 0.00050], [-0.0288, 1.1686, 0.0029, 0.00049], [-0.0301, 1.1638, 0.0042, 0.00048], [-0.0322, 1.1592, 0.0054, 0.00047], [-0.0352, 1.1552, 0.0063, 0.00046], [-0.0391, 1.1519, 0.0070, 0.00045], [-0.0439, 1.1500, 0.0072, 0.00044], [-0.0489, 1.1495, 0.0066, 0.00043], [-0.0539, 1.1501, 0.0054, 0.00042], [-0.0585, 1.1515, 0.0036, 0.00041], [-0.0629, 1.1533, 0.0016, 0.00040], [-0.0673, 1.1551, -0.0004, 0.00040]]],
    [0.00045, [[-0.0282, 1.1740, 0.0000, 0.00050], [-0.0280, 1.1697, 0.0028, 0.00050], [-0.0278, 1.1654, 0.0056, 0.00049], [-0.0278, 1.1618, 0.0091, 0.00048], [-0.0280, 1.1587, 0.0132, 0.00048], [-0.0283, 1.1559, 0.0174, 0.00047], [-0.0287, 1.1529, 0.0216, 0.00047], [-0.0291, 1.1496, 0.0254, 0.00046], [-0.0295, 1.1456, 0.0286, 0.00045], [-0.0300, 1.1409, 0.0306, 0.00045], [-0.0304, 1.1359, 0.0316, 0.00044], [-0.0308, 1.1309, 0.0317, 0.00043], [-0.0313, 1.1258, 0.0312, 0.00043], [-0.0319, 1.1208, 0.0304, 0.00042], [-0.0326, 1.1158, 0.0293, 0.00041], [-0.0333, 1.1109, 0.0282, 0.00041], [-0.0340, 1.1060, 0.0270, 0.00040], [-0.0347, 1.1011, 0.0258, 0.00040]]],
    [0.00044, [[-0.0395, 1.1706, -0.0106, 0.00053], [-0.0386, 1.1700, -0.0096, 0.00049], [-0.0370, 1.1675, -0.0063, 0.00044], [-0.0368, 1.1649, -0.0027, 0.00040], [-0.0366, 1.1623, 0.0009, 0.00036]]],
    [0.00044, [[-0.0549, 1.1288, 0.0258, 0.00053], [-0.0550, 1.1280, 0.0271, 0.00048], [-0.0550, 1.1263, 0.0305, 0.00044], [-0.0547, 1.1260, 0.0343, 0.00040], [-0.0545, 1.1256, 0.0381, 0.00036]]]],
  },
  // sort par le foramen infra-orbitaire et s'ouvre en rameaux nasaux et labiaux supérieurs, devant le maxillaire
  "Maxillary nerve": {
    l: [[0.00120, [[0.0164, 1.5885, -0.0010, 0.00120], [0.0170, 1.5896, 0.0079, 0.00120], [0.0175, 1.5909, 0.0169, 0.00117], [0.0167, 1.5917, 0.0261, 0.00113], [0.0165, 1.5906, 0.0337, 0.00110], [0.0190, 1.5849, 0.0406, 0.00107], [0.0233, 1.5800, 0.0468, 0.00105], [0.0270, 1.5767, 0.0528, 0.00102], [0.0296, 1.5730, 0.0603, 0.00100], [0.0294, 1.5685, 0.0670, 0.00098], [0.0284, 1.5651, 0.0711, 0.00096], [0.0274, 1.5618, 0.0753, 0.00095]]],
    [0.00075, [[0.0299, 1.5716, 0.0622, 0.00075], [0.0294, 1.5685, 0.0670, 0.00075], [0.0278, 1.5656, 0.0720, 0.00069], [0.0252, 1.5661, 0.0736, 0.00063], [0.0224, 1.5671, 0.0751, 0.00057], [0.0196, 1.5677, 0.0764, 0.00051], [0.0174, 1.5672, 0.0779, 0.00045]]],
    [0.00080, [[0.0299, 1.5716, 0.0622, 0.00080], [0.0294, 1.5685, 0.0670, 0.00080], [0.0282, 1.5645, 0.0719, 0.00073], [0.0256, 1.5607, 0.0754, 0.00066], [0.0228, 1.5574, 0.0779, 0.00059], [0.0208, 1.5533, 0.0806, 0.00052], [0.0194, 1.5496, 0.0820, 0.00045], [0.0180, 1.5459, 0.0834, 0.00045]]],
    [0.00075, [[0.0299, 1.5716, 0.0622, 0.00075], [0.0294, 1.5685, 0.0670, 0.00075], [0.0285, 1.5647, 0.0719, 0.00068], [0.0291, 1.5605, 0.0728, 0.00060], [0.0297, 1.5555, 0.0731, 0.00053], [0.0297, 1.5505, 0.0730, 0.00045], [0.0293, 1.5455, 0.0726, 0.00045]]],
    [0.00055, [[0.0256, 1.5607, 0.0754, 0.00055], [0.0242, 1.5590, 0.0767, 0.00055], [0.0220, 1.5579, 0.0782, 0.00050], [0.0198, 1.5583, 0.0788, 0.00045], [0.0178, 1.5590, 0.0794, 0.00040], [0.0158, 1.5597, 0.0800, 0.00040]]]],
    r: [[0.00120, [[0.0164, 1.5885, -0.0010, 0.00120], [0.0170, 1.5896, 0.0079, 0.00120], [0.0176, 1.5908, 0.0168, 0.00117], [0.0169, 1.5914, 0.0257, 0.00113], [0.0169, 1.5898, 0.0331, 0.00110], [0.0194, 1.5848, 0.0400, 0.00107], [0.0236, 1.5801, 0.0464, 0.00105], [0.0273, 1.5770, 0.0527, 0.00102], [0.0297, 1.5734, 0.0605, 0.00100], [0.0294, 1.5690, 0.0675, 0.00098], [0.0284, 1.5656, 0.0716, 0.00096], [0.0274, 1.5622, 0.0757, 0.00095]]],
    [0.00075, [[0.0300, 1.5720, 0.0625, 0.00075], [0.0294, 1.5690, 0.0675, 0.00075], [0.0278, 1.5656, 0.0720, 0.00069], [0.0252, 1.5661, 0.0736, 0.00063], [0.0224, 1.5671, 0.0751, 0.00057], [0.0196, 1.5677, 0.0764, 0.00051], [0.0174, 1.5672, 0.0779, 0.00045]]],
    [0.00080, [[0.0300, 1.5720, 0.0625, 0.00080], [0.0294, 1.5690, 0.0675, 0.00080], [0.0282, 1.5650, 0.0724, 0.00073], [0.0256, 1.5610, 0.0758, 0.00066], [0.0228, 1.5575, 0.0780, 0.00059], [0.0208, 1.5533, 0.0806, 0.00052], [0.0194, 1.5496, 0.0820, 0.00045], [0.0180, 1.5459, 0.0834, 0.00045]]],
    [0.00075, [[0.0300, 1.5720, 0.0625, 0.00075], [0.0294, 1.5690, 0.0675, 0.00075], [0.0285, 1.5648, 0.0720, 0.00068], [0.0291, 1.5605, 0.0728, 0.00060], [0.0297, 1.5555, 0.0731, 0.00053], [0.0297, 1.5505, 0.0730, 0.00045], [0.0293, 1.5455, 0.0726, 0.00045]]],
    [0.00055, [[0.0256, 1.5610, 0.0758, 0.00055], [0.0242, 1.5592, 0.0770, 0.00055], [0.0220, 1.5579, 0.0783, 0.00050], [0.0198, 1.5583, 0.0788, 0.00045], [0.0178, 1.5590, 0.0794, 0.00040], [0.0158, 1.5597, 0.0800, 0.00040]]]],
  },
  // sort par le foramen mentonnier : deux rameaux labiaux inférieurs, un rameau pour le menton
  "Mental nerve": [[0.00095, [[0.0201, 1.5065, 0.0569, 0.00095], [0.0207, 1.5090, 0.0602, 0.00095], [0.0213, 1.5115, 0.0635, 0.00090], [0.0219, 1.5124, 0.0670, 0.00085], [0.0217, 1.5129, 0.0706, 0.00080], [0.0215, 1.5134, 0.0742, 0.00080]]],
    [0.00055, [[0.0213, 1.5115, 0.0635, 0.00055], [0.0219, 1.5124, 0.0670, 0.00055], [0.0217, 1.5129, 0.0706, 0.00051], [0.0216, 1.5160, 0.0723, 0.00048], [0.0210, 1.5190, 0.0733, 0.00044], [0.0202, 1.5215, 0.0742, 0.00040], [0.0194, 1.5240, 0.0751, 0.00040]]],
    [0.00055, [[0.0213, 1.5115, 0.0635, 0.00055], [0.0219, 1.5124, 0.0670, 0.00055], [0.0217, 1.5129, 0.0706, 0.00051], [0.0201, 1.5152, 0.0737, 0.00048], [0.0181, 1.5180, 0.0765, 0.00044], [0.0163, 1.5205, 0.0792, 0.00040], [0.0145, 1.5230, 0.0819, 0.00040]]],
    [0.00055, [[0.0213, 1.5115, 0.0635, 0.00055], [0.0219, 1.5124, 0.0670, 0.00055], [0.0217, 1.5129, 0.0706, 0.00052], [0.0198, 1.5116, 0.0732, 0.00049], [0.0170, 1.5092, 0.0750, 0.00046], [0.0140, 1.5066, 0.0767, 0.00043], [0.0116, 1.5040, 0.0773, 0.00040], [0.0092, 1.5014, 0.0779, 0.00040]]]],
  // hors du sacrum et de l'os coxal, du plexus à la symphyse
  "Pudendal nerve": {
    l: [[0.00135, [[0.0099, 0.9359, -0.0714, 0.00146], [0.0131, 0.9302, -0.0692, 0.00145], [0.0162, 0.9245, -0.0669, 0.00144], [0.0190, 0.9185, -0.0649, 0.00144], [0.0216, 0.9123, -0.0653, 0.00143], [0.0239, 0.9060, -0.0670, 0.00142], [0.0251, 0.8993, -0.0676, 0.00142], [0.0254, 0.8925, -0.0666, 0.00141], [0.0249, 0.8858, -0.0651, 0.00140], [0.0273, 0.8813, -0.0637, 0.00139], [0.0322, 0.8766, -0.0626, 0.00138], [0.0361, 0.8712, -0.0632, 0.00138], [0.0375, 0.8645, -0.0627, 0.00137], [0.0380, 0.8583, -0.0600, 0.00136], [0.0387, 0.8521, -0.0571, 0.00136], [0.0393, 0.8460, -0.0540, 0.00135], [0.0393, 0.8400, -0.0506, 0.00134], [0.0383, 0.8343, -0.0468, 0.00134], [0.0367, 0.8292, -0.0424, 0.00133], [0.0349, 0.8252, -0.0371, 0.00132], [0.0329, 0.8226, -0.0311, 0.00132], [0.0305, 0.8210, -0.0248, 0.00131], [0.0275, 0.8210, -0.0187, 0.00130], [0.0247, 0.8203, -0.0125, 0.00129], [0.0215, 0.8205, -0.0065, 0.00128], [0.0171, 0.8216, -0.0015, 0.00127], [0.0127, 0.8230, 0.0033, 0.00126], [0.0098, 0.8234, 0.0096, 0.00125], [0.0073, 0.8245, 0.0158, 0.00124], [0.0053, 0.8243, 0.0221, 0.00124], [0.0051, 0.8282, 0.0275, 0.00123], [0.0048, 0.8322, 0.0329, 0.00121]]],
    [0.00096, [[0.0294, 0.8799, -0.0617, 0.00122], [0.0265, 0.8822, -0.0639, 0.00114], [0.0237, 0.8844, -0.0660, 0.00106], [0.0209, 0.8854, -0.0692, 0.00099], [0.0185, 0.8865, -0.0727, 0.00092], [0.0163, 0.8877, -0.0762, 0.00085], [0.0141, 0.8889, -0.0798, 0.00078], [0.0118, 0.8900, -0.0833, 0.00071]]],
    [0.00096, [[0.0256, 0.8885, -0.0657, 0.00121], [0.0249, 0.8885, -0.0658, 0.00114], [0.0231, 0.8884, -0.0661, 0.00107], [0.0202, 0.8935, -0.0688, 0.00100], [0.0173, 0.8983, -0.0722, 0.00093], [0.0147, 0.9030, -0.0759, 0.00085], [0.0124, 0.9081, -0.0792, 0.00078], [0.0101, 0.9132, -0.0825, 0.00071]]]],
    r: [[0.00135, [[0.0099, 0.9359, -0.0714, 0.00146], [0.0131, 0.9302, -0.0692, 0.00145], [0.0162, 0.9245, -0.0669, 0.00144], [0.0190, 0.9185, -0.0649, 0.00144], [0.0216, 0.9123, -0.0653, 0.00143], [0.0239, 0.9060, -0.0670, 0.00142], [0.0251, 0.8993, -0.0676, 0.00142], [0.0254, 0.8925, -0.0666, 0.00141], [0.0249, 0.8858, -0.0651, 0.00140], [0.0273, 0.8813, -0.0637, 0.00139], [0.0322, 0.8766, -0.0626, 0.00138], [0.0361, 0.8712, -0.0632, 0.00138], [0.0375, 0.8645, -0.0627, 0.00137], [0.0380, 0.8583, -0.0600, 0.00136], [0.0387, 0.8521, -0.0571, 0.00136], [0.0393, 0.8460, -0.0540, 0.00135], [0.0393, 0.8400, -0.0506, 0.00134], [0.0383, 0.8343, -0.0468, 0.00134], [0.0367, 0.8292, -0.0424, 0.00133], [0.0349, 0.8252, -0.0371, 0.00132], [0.0329, 0.8226, -0.0311, 0.00132], [0.0305, 0.8210, -0.0248, 0.00131], [0.0275, 0.8210, -0.0187, 0.00130], [0.0247, 0.8203, -0.0125, 0.00129], [0.0215, 0.8205, -0.0065, 0.00128], [0.0171, 0.8216, -0.0015, 0.00127], [0.0127, 0.8230, 0.0033, 0.00126], [0.0098, 0.8234, 0.0096, 0.00125], [0.0073, 0.8245, 0.0158, 0.00124], [0.0053, 0.8243, 0.0221, 0.00124], [0.0051, 0.8282, 0.0275, 0.00123], [0.0048, 0.8322, 0.0329, 0.00121]]],
    [0.00096, [[0.0294, 0.8799, -0.0617, 0.00122], [0.0265, 0.8822, -0.0639, 0.00114], [0.0237, 0.8844, -0.0660, 0.00106], [0.0209, 0.8854, -0.0692, 0.00099], [0.0185, 0.8865, -0.0727, 0.00092], [0.0163, 0.8877, -0.0762, 0.00085], [0.0141, 0.8889, -0.0798, 0.00078], [0.0118, 0.8900, -0.0833, 0.00071]]],
    [0.00096, [[0.0256, 0.8885, -0.0657, 0.00121], [0.0249, 0.8885, -0.0658, 0.00114], [0.0231, 0.8884, -0.0661, 0.00107], [0.0202, 0.8935, -0.0688, 0.00100], [0.0173, 0.8983, -0.0722, 0.00093], [0.0147, 0.9030, -0.0759, 0.00085], [0.0124, 0.9081, -0.0792, 0.00078], [0.0101, 0.9132, -0.0825, 0.00071]]]],
  },
  // trois rameaux d'un même point, sous puis sur le grand fessier ; le modèle les coupait
  "Inferior clunial nerves": {
    l: [[0.00070, [[0.0686, 0.7543, -0.0597, 0.00076], [0.0665, 0.7595, -0.0615, 0.00075], [0.0644, 0.7647, -0.0633, 0.00074], [0.0615, 0.7690, -0.0660, 0.00074], [0.0583, 0.7721, -0.0699, 0.00073], [0.0553, 0.7752, -0.0740, 0.00072], [0.0528, 0.7787, -0.0780, 0.00071], [0.0506, 0.7825, -0.0819, 0.00071], [0.0486, 0.7867, -0.0856, 0.00070], [0.0469, 0.7913, -0.0890, 0.00070], [0.0453, 0.7960, -0.0921, 0.00069], [0.0438, 0.8010, -0.0950, 0.00068], [0.0424, 0.8060, -0.0976, 0.00068], [0.0411, 0.8113, -0.1001, 0.00067], [0.0398, 0.8165, -0.1024, 0.00066], [0.0386, 0.8219, -0.1046, 0.00066], [0.0374, 0.8272, -0.1068, 0.00065], [0.0361, 0.8326, -0.1090, 0.00064]]],
    [0.00062, [[0.0631, 0.7611, -0.0582, 0.00077], [0.0648, 0.7640, -0.0630, 0.00075], [0.0665, 0.7669, -0.0677, 0.00073], [0.0677, 0.7701, -0.0724, 0.00072], [0.0682, 0.7739, -0.0768, 0.00070], [0.0681, 0.7782, -0.0808, 0.00068], [0.0677, 0.7827, -0.0844, 0.00066], [0.0671, 0.7874, -0.0877, 0.00065], [0.0664, 0.7923, -0.0909, 0.00063], [0.0658, 0.7972, -0.0940, 0.00061], [0.0651, 0.8022, -0.0968, 0.00059], [0.0644, 0.8073, -0.0996, 0.00058], [0.0637, 0.8124, -0.1022, 0.00056], [0.0630, 0.8177, -0.1046, 0.00054], [0.0624, 0.8230, -0.1069, 0.00052], [0.0618, 0.8283, -0.1092, 0.00051], [0.0611, 0.8337, -0.1114, 0.00049], [0.0605, 0.8390, -0.1135, 0.00047]]],
    [0.00062, [[0.0596, 0.7634, -0.0624, 0.00077], [0.0652, 0.7647, -0.0642, 0.00075], [0.0708, 0.7660, -0.0660, 0.00073], [0.0759, 0.7681, -0.0683, 0.00070], [0.0799, 0.7716, -0.0710, 0.00068], [0.0826, 0.7762, -0.0739, 0.00065], [0.0844, 0.7811, -0.0768, 0.00063], [0.0857, 0.7862, -0.0798, 0.00061], [0.0867, 0.7914, -0.0826, 0.00058], [0.0876, 0.7967, -0.0854, 0.00056], [0.0883, 0.8020, -0.0881, 0.00054], [0.0891, 0.8073, -0.0908, 0.00051], [0.0898, 0.8126, -0.0935, 0.00049], [0.0905, 0.8180, -0.0962, 0.00046]]]],
    r: [[0.00070, [[0.0686, 0.7543, -0.0597, 0.00076], [0.0665, 0.7595, -0.0615, 0.00075], [0.0644, 0.7647, -0.0633, 0.00074], [0.0615, 0.7690, -0.0660, 0.00073], [0.0582, 0.7720, -0.0699, 0.00073], [0.0553, 0.7752, -0.0740, 0.00072], [0.0528, 0.7787, -0.0780, 0.00071], [0.0506, 0.7825, -0.0819, 0.00071], [0.0487, 0.7867, -0.0856, 0.00070], [0.0469, 0.7913, -0.0890, 0.00070], [0.0453, 0.7960, -0.0921, 0.00069], [0.0438, 0.8010, -0.0950, 0.00068], [0.0425, 0.8060, -0.0976, 0.00068], [0.0411, 0.8113, -0.1001, 0.00067], [0.0398, 0.8165, -0.1024, 0.00066], [0.0386, 0.8219, -0.1046, 0.00066], [0.0374, 0.8272, -0.1068, 0.00065], [0.0361, 0.8326, -0.1090, 0.00064]]],
    [0.00062, [[0.0631, 0.7611, -0.0582, 0.00077], [0.0648, 0.7640, -0.0629, 0.00075], [0.0665, 0.7669, -0.0677, 0.00073], [0.0677, 0.7701, -0.0724, 0.00072], [0.0682, 0.7739, -0.0768, 0.00070], [0.0681, 0.7781, -0.0808, 0.00068], [0.0677, 0.7827, -0.0844, 0.00066], [0.0671, 0.7874, -0.0877, 0.00065], [0.0664, 0.7923, -0.0909, 0.00063], [0.0658, 0.7972, -0.0940, 0.00061], [0.0651, 0.8022, -0.0968, 0.00059], [0.0644, 0.8073, -0.0996, 0.00058], [0.0637, 0.8124, -0.1022, 0.00056], [0.0630, 0.8177, -0.1046, 0.00054], [0.0624, 0.8230, -0.1069, 0.00052], [0.0618, 0.8283, -0.1092, 0.00051], [0.0611, 0.8337, -0.1114, 0.00049], [0.0605, 0.8391, -0.1135, 0.00047]]],
    [0.00062, [[0.0596, 0.7634, -0.0623, 0.00077], [0.0652, 0.7647, -0.0642, 0.00075], [0.0708, 0.7660, -0.0660, 0.00073], [0.0759, 0.7681, -0.0683, 0.00070], [0.0799, 0.7716, -0.0711, 0.00068], [0.0826, 0.7762, -0.0739, 0.00065], [0.0844, 0.7811, -0.0768, 0.00063], [0.0857, 0.7862, -0.0797, 0.00061], [0.0867, 0.7914, -0.0826, 0.00058], [0.0876, 0.7967, -0.0854, 0.00056], [0.0883, 0.8020, -0.0881, 0.00054], [0.0891, 0.8073, -0.0908, 0.00051], [0.0898, 0.8126, -0.0935, 0.00049], [0.0905, 0.8180, -0.0962, 0.00046]]]],
  },
  // d'un seul tenant des deux côtés ; à gauche le modèle le coupait près de la colonne
  "Iliohypogastric nerve": {
    l: [[0.00075, [[0.0102, 1.0965, -0.0263, 0.00075], [0.0160, 1.1000, -0.0280, 0.00075], [0.0218, 1.1035, -0.0297, 0.00075], [0.0279, 1.1062, -0.0321, 0.00075], [0.0346, 1.1065, -0.0339, 0.00075], [0.0411, 1.1040, -0.0343, 0.00075], [0.0469, 1.1001, -0.0341, 0.00075], [0.0524, 1.0957, -0.0338, 0.00075], [0.0576, 1.0910, -0.0341, 0.00075], [0.0625, 1.0861, -0.0349, 0.00075], [0.0669, 1.0808, -0.0361, 0.00075], [0.0706, 1.0750, -0.0374, 0.00075], [0.0737, 1.0687, -0.0384, 0.00075], [0.0765, 1.0623, -0.0389, 0.00075], [0.0794, 1.0559, -0.0385, 0.00075], [0.0826, 1.0499, -0.0371, 0.00075], [0.0862, 1.0444, -0.0346, 0.00075], [0.0900, 1.0394, -0.0314, 0.00075], [0.0938, 1.0349, -0.0276, 0.00075], [0.0974, 1.0307, -0.0233, 0.00075], [0.1007, 1.0268, -0.0185, 0.00075], [0.1039, 1.0232, -0.0133, 0.00075], [0.1068, 1.0198, -0.0080, 0.00075], [0.1095, 1.0163, -0.0025, 0.00075], [0.1118, 1.0127, 0.0030, 0.00075], [0.1140, 1.0089, 0.0085, 0.00075], [0.1160, 1.0050, 0.0140, 0.00075], [0.1180, 1.0011, 0.0195, 0.00075]]],
    [0.00055, [[0.0320, 1.1001, -0.0304, 0.00072], [0.0297, 1.1065, -0.0327, 0.00066], [0.0274, 1.1130, -0.0350, 0.00061], [0.0244, 1.1193, -0.0368, 0.00055], [0.0206, 1.1254, -0.0377, 0.00049], [0.0160, 1.1310, -0.0380, 0.00042], [0.0115, 1.1366, -0.0383, 0.00036]]]],
    r: [[0.00075, [[0.0100, 1.0967, -0.0264, 0.00075], [0.0160, 1.1000, -0.0280, 0.00075], [0.0220, 1.1033, -0.0296, 0.00075], [0.0280, 1.1059, -0.0319, 0.00075], [0.0347, 1.1062, -0.0338, 0.00075], [0.0413, 1.1039, -0.0343, 0.00075], [0.0471, 1.1000, -0.0340, 0.00075], [0.0525, 1.0955, -0.0338, 0.00075], [0.0577, 1.0909, -0.0341, 0.00075], [0.0627, 1.0860, -0.0351, 0.00075], [0.0672, 1.0809, -0.0364, 0.00075], [0.0710, 1.0752, -0.0379, 0.00075], [0.0739, 1.0689, -0.0388, 0.00075], [0.0764, 1.0623, -0.0390, 0.00075], [0.0791, 1.0559, -0.0385, 0.00075], [0.0823, 1.0499, -0.0370, 0.00075], [0.0860, 1.0444, -0.0345, 0.00075], [0.0898, 1.0394, -0.0313, 0.00075], [0.0936, 1.0349, -0.0275, 0.00075], [0.0972, 1.0307, -0.0232, 0.00075], [0.1005, 1.0268, -0.0184, 0.00075], [0.1037, 1.0233, -0.0132, 0.00075], [0.1067, 1.0198, -0.0079, 0.00075], [0.1094, 1.0163, -0.0025, 0.00075], [0.1118, 1.0127, 0.0030, 0.00075], [0.1140, 1.0089, 0.0085, 0.00075], [0.1160, 1.0050, 0.0140, 0.00075], [0.1180, 1.0011, 0.0195, 0.00075]]],
    [0.00055, [[0.0322, 1.0998, -0.0302, 0.00072], [0.0299, 1.1063, -0.0326, 0.00066], [0.0275, 1.1128, -0.0350, 0.00061], [0.0245, 1.1192, -0.0368, 0.00055], [0.0206, 1.1253, -0.0377, 0.00049], [0.0160, 1.1310, -0.0380, 0.00042], [0.0114, 1.1367, -0.0383, 0.00036]]]],
  },
  // descend sans coude sur la paroi, hors des côtes ; la racine C7 le rejoint
  "Long thoracic nerve": {
    l: [[0.00090, [[0.0238, 1.4696, -0.0114, 0.00090], [0.0293, 1.4673, -0.0118, 0.00090], [0.0348, 1.4650, -0.0122, 0.00089], [0.0399, 1.4618, -0.0123, 0.00089], [0.0441, 1.4575, -0.0125, 0.00088], [0.0474, 1.4526, -0.0136, 0.00088], [0.0506, 1.4482, -0.0160, 0.00087], [0.0540, 1.4451, -0.0198, 0.00087], [0.0570, 1.4425, -0.0243, 0.00086], [0.0595, 1.4399, -0.0291, 0.00086], [0.0621, 1.4368, -0.0336, 0.00085], [0.0656, 1.4332, -0.0369, 0.00085], [0.0701, 1.4296, -0.0383, 0.00084], [0.0751, 1.4263, -0.0377, 0.00084], [0.0799, 1.4231, -0.0360, 0.00083], [0.0841, 1.4195, -0.0339, 0.00083], [0.0879, 1.4154, -0.0318, 0.00082], [0.0916, 1.4110, -0.0299, 0.00082], [0.0957, 1.4069, -0.0285, 0.00081], [0.1002, 1.4030, -0.0275, 0.00081], [0.1045, 1.3988, -0.0267, 0.00080], [0.1080, 1.3941, -0.0257, 0.00080], [0.1107, 1.3888, -0.0246, 0.00079], [0.1129, 1.3834, -0.0236, 0.00079], [0.1150, 1.3778, -0.0226, 0.00078], [0.1170, 1.3722, -0.0217, 0.00078], [0.1194, 1.3668, -0.0206, 0.00077], [0.1221, 1.3616, -0.0193, 0.00077], [0.1251, 1.3566, -0.0178, 0.00077], [0.1281, 1.3516, -0.0163, 0.00076], [0.1305, 1.3463, -0.0150, 0.00076], [0.1325, 1.3407, -0.0140, 0.00075], [0.1343, 1.3350, -0.0135, 0.00075], [0.1363, 1.3294, -0.0137, 0.00074], [0.1382, 1.3237, -0.0147, 0.00074], [0.1399, 1.3182, -0.0163, 0.00073], [0.1413, 1.3128, -0.0184, 0.00073], [0.1427, 1.3075, -0.0209, 0.00072], [0.1440, 1.3023, -0.0237, 0.00072], [0.1450, 1.2972, -0.0266, 0.00071], [0.1453, 1.2919, -0.0295, 0.00071], [0.1450, 1.2865, -0.0321, 0.00070], [0.1442, 1.2810, -0.0343, 0.00070], [0.1433, 1.2753, -0.0361, 0.00069], [0.1422, 1.2696, -0.0375, 0.00069], [0.1410, 1.2638, -0.0387, 0.00068], [0.1399, 1.2580, -0.0398, 0.00068], [0.1388, 1.2522, -0.0408, 0.00067], [0.1378, 1.2464, -0.0418, 0.00067], [0.1369, 1.2405, -0.0428, 0.00066], [0.1358, 1.2346, -0.0436, 0.00066], [0.1348, 1.2288, -0.0443, 0.00065], [0.1344, 1.2228, -0.0451, 0.00065], [0.1355, 1.2170, -0.0460, 0.00064], [0.1365, 1.2112, -0.0469, 0.00064]]],
    [0.00050, [[0.0260, 1.4800, -0.0090], [0.0286, 1.4750, -0.0072], [0.0308, 1.4708, -0.0092], [0.0348, 1.4650, -0.0122], [0.0388, 1.4620, -0.0132]]],
    [0.00050, [[0.0510, 1.4410, -0.0090], [0.0538, 1.4389, -0.0142], [0.0552, 1.4396, -0.0192], [0.0560, 1.4402, -0.0245], [0.0621, 1.4368, -0.0336], [0.0651, 1.4328, -0.0376]]]],
    r: [[0.00090, [[0.0237, 1.4694, -0.0113, 0.00090], [0.0293, 1.4673, -0.0118, 0.00090], [0.0349, 1.4652, -0.0123, 0.00089], [0.0405, 1.4628, -0.0125, 0.00089], [0.0457, 1.4599, -0.0128, 0.00088], [0.0501, 1.4559, -0.0138, 0.00088], [0.0527, 1.4509, -0.0156, 0.00087], [0.0542, 1.4459, -0.0186, 0.00087], [0.0565, 1.4425, -0.0230, 0.00086], [0.0590, 1.4400, -0.0279, 0.00086], [0.0616, 1.4372, -0.0326, 0.00085], [0.0647, 1.4337, -0.0363, 0.00085], [0.0690, 1.4299, -0.0379, 0.00084], [0.0741, 1.4267, -0.0373, 0.00084], [0.0793, 1.4242, -0.0357, 0.00083], [0.0845, 1.4219, -0.0337, 0.00083], [0.0894, 1.4191, -0.0315, 0.00082], [0.0932, 1.4149, -0.0296, 0.00082], [0.0961, 1.4098, -0.0284, 0.00081], [0.0994, 1.4048, -0.0275, 0.00081], [0.1030, 1.4000, -0.0268, 0.00080], [0.1066, 1.3953, -0.0260, 0.00080], [0.1097, 1.3902, -0.0251, 0.00079], [0.1124, 1.3849, -0.0241, 0.00079], [0.1148, 1.3794, -0.0231, 0.00078], [0.1170, 1.3739, -0.0220, 0.00078], [0.1192, 1.3685, -0.0208, 0.00077], [0.1217, 1.3632, -0.0193, 0.00077], [0.1243, 1.3580, -0.0175, 0.00077], [0.1270, 1.3529, -0.0158, 0.00076], [0.1298, 1.3477, -0.0147, 0.00076], [0.1321, 1.3422, -0.0143, 0.00075], [0.1341, 1.3364, -0.0144, 0.00075], [0.1359, 1.3307, -0.0151, 0.00074], [0.1376, 1.3251, -0.0164, 0.00074], [0.1391, 1.3195, -0.0182, 0.00073], [0.1405, 1.3141, -0.0204, 0.00073], [0.1419, 1.3088, -0.0229, 0.00072], [0.1433, 1.3036, -0.0255, 0.00072], [0.1443, 1.2983, -0.0283, 0.00071], [0.1448, 1.2929, -0.0310, 0.00071], [0.1446, 1.2874, -0.0334, 0.00070], [0.1440, 1.2817, -0.0353, 0.00070], [0.1431, 1.2760, -0.0369, 0.00069], [0.1420, 1.2701, -0.0381, 0.00069], [0.1408, 1.2643, -0.0391, 0.00068], [0.1396, 1.2585, -0.0401, 0.00068], [0.1385, 1.2526, -0.0410, 0.00067], [0.1375, 1.2468, -0.0419, 0.00067], [0.1366, 1.2409, -0.0428, 0.00066], [0.1358, 1.2349, -0.0436, 0.00066], [0.1352, 1.2290, -0.0442, 0.00065], [0.1351, 1.2230, -0.0449, 0.00065], [0.1358, 1.2171, -0.0460, 0.00064], [0.1365, 1.2112, -0.0471, 0.00064]]],
    [0.00050, [[0.0260, 1.4800, -0.0090], [0.0286, 1.4750, -0.0072], [0.0308, 1.4708, -0.0092], [0.0349, 1.4652, -0.0123], [0.0389, 1.4622, -0.0133]]],
    [0.00050, [[0.0500, 1.4420, -0.0080], [0.0523, 1.4402, -0.0122], [0.0538, 1.4406, -0.0180], [0.0560, 1.4402, -0.0245], [0.0616, 1.4372, -0.0326], [0.0646, 1.4332, -0.0366]]]],
  },
  // d'un seul tenant : le droit était coupé en deux à l'entrée du grand fessier
  "Inferior gluteal nerve": {
    l: [[0.00120, [[0.0456, 0.9008, -0.0287, 0.00120], [0.0453, 0.8954, -0.0331, 0.00120], [0.0439, 0.8893, -0.0409, 0.00120], [0.0439, 0.8845, -0.0456, 0.00120], [0.0448, 0.8798, -0.0501, 0.00120], [0.0466, 0.8757, -0.0550, 0.00120], [0.0483, 0.8713, -0.0594, 0.00120], [0.0500, 0.8668, -0.0633, 0.00120], [0.0515, 0.8622, -0.0676, 0.00120], [0.0526, 0.8576, -0.0729, 0.00120], [0.0540, 0.8524, -0.0776, 0.00120], [0.0560, 0.8468, -0.0817, 0.00120], [0.0584, 0.8410, -0.0851, 0.00120], [0.0610, 0.8351, -0.0882, 0.00120], [0.0637, 0.8291, -0.0910, 0.00120], [0.0664, 0.8231, -0.0938, 0.00120]]],
    [0.00083, [[0.0515, 0.8621, -0.0693, 0.00109], [0.0522, 0.8594, -0.0710, 0.00100], [0.0528, 0.8566, -0.0727, 0.00091], [0.0531, 0.8536, -0.0742, 0.00083], [0.0531, 0.8506, -0.0756, 0.00075], [0.0530, 0.8474, -0.0768, 0.00068], [0.0529, 0.8443, -0.0780, 0.00060]]],
    [0.00084, [[0.0502, 0.8584, -0.0675, 0.00106], [0.0520, 0.8600, -0.0703, 0.00100], [0.0539, 0.8616, -0.0730, 0.00094], [0.0556, 0.8633, -0.0757, 0.00088], [0.0574, 0.8652, -0.0784, 0.00081], [0.0591, 0.8671, -0.0810, 0.00074], [0.0608, 0.8692, -0.0835, 0.00068], [0.0625, 0.8712, -0.0861, 0.00061]]]],
    r: [[0.00120, [[0.0456, 0.9008, -0.0287, 0.00120], [0.0453, 0.8954, -0.0331, 0.00120], [0.0439, 0.8893, -0.0409, 0.00120], [0.0439, 0.8845, -0.0456, 0.00120], [0.0448, 0.8798, -0.0501, 0.00120], [0.0466, 0.8757, -0.0549, 0.00120], [0.0483, 0.8713, -0.0593, 0.00120], [0.0501, 0.8668, -0.0632, 0.00120], [0.0516, 0.8622, -0.0675, 0.00120], [0.0526, 0.8576, -0.0729, 0.00120], [0.0540, 0.8524, -0.0776, 0.00120], [0.0560, 0.8468, -0.0816, 0.00120], [0.0584, 0.8410, -0.0851, 0.00120], [0.0610, 0.8351, -0.0882, 0.00120], [0.0637, 0.8291, -0.0910, 0.00120], [0.0664, 0.8231, -0.0938, 0.00120]]],
    [0.00083, [[0.0515, 0.8622, -0.0692, 0.00109], [0.0522, 0.8594, -0.0710, 0.00100], [0.0528, 0.8566, -0.0727, 0.00091], [0.0531, 0.8537, -0.0742, 0.00083], [0.0532, 0.8506, -0.0756, 0.00075], [0.0530, 0.8474, -0.0768, 0.00068], [0.0529, 0.8443, -0.0780, 0.00060]]],
    [0.00084, [[0.0502, 0.8584, -0.0675, 0.00106], [0.0520, 0.8600, -0.0702, 0.00100], [0.0539, 0.8617, -0.0730, 0.00094], [0.0556, 0.8634, -0.0757, 0.00088], [0.0574, 0.8652, -0.0784, 0.00081], [0.0591, 0.8671, -0.0810, 0.00074], [0.0608, 0.8692, -0.0835, 0.00068], [0.0625, 0.8712, -0.0861, 0.00061]]]],
  },
  // un tronc et deux rameaux : le modèle le repliait sur lui-même
  "Perineal nerve": {
    l: [[0.00075, [[0.0399, 0.8365, -0.0470, 0.00075], [0.0370, 0.8310, -0.0438, 0.00075], [0.0341, 0.8256, -0.0405, 0.00075], [0.0308, 0.8202, -0.0374, 0.00075], [0.0271, 0.8152, -0.0342, 0.00075], [0.0233, 0.8104, -0.0308, 0.00075], [0.0197, 0.8058, -0.0270, 0.00075], [0.0163, 0.8014, -0.0227, 0.00075], [0.0136, 0.7974, -0.0176, 0.00075], [0.0118, 0.7940, -0.0118, 0.00075], [0.0104, 0.7910, -0.0056, 0.00075], [0.0093, 0.7881, 0.0007, 0.00075], [0.0081, 0.7851, 0.0068, 0.00075], [0.0063, 0.7816, 0.0126, 0.00075], [0.0045, 0.7781, 0.0184, 0.00075]]],
    [0.00054, [[0.0231, 0.8078, -0.0299, 0.00072], [0.0207, 0.8071, -0.0281, 0.00066], [0.0183, 0.8064, -0.0263, 0.00060], [0.0160, 0.8057, -0.0244, 0.00054], [0.0137, 0.8050, -0.0225, 0.00048], [0.0115, 0.8044, -0.0205, 0.00042], [0.0093, 0.8038, -0.0184, 0.00036]]],
    [0.00054, [[0.0063, 0.7830, 0.0093, 0.00072], [0.0065, 0.7818, 0.0122, 0.00066], [0.0066, 0.7807, 0.0152, 0.00060], [0.0065, 0.7794, 0.0181, 0.00054], [0.0063, 0.7780, 0.0210, 0.00048], [0.0060, 0.7766, 0.0239, 0.00042], [0.0057, 0.7752, 0.0267, 0.00036]]]],
    r: [[0.00075, [[0.0399, 0.8365, -0.0470, 0.00075], [0.0370, 0.8310, -0.0438, 0.00075], [0.0341, 0.8256, -0.0405, 0.00075], [0.0308, 0.8202, -0.0374, 0.00075], [0.0271, 0.8152, -0.0342, 0.00075], [0.0233, 0.8104, -0.0308, 0.00075], [0.0197, 0.8058, -0.0270, 0.00075], [0.0163, 0.8014, -0.0227, 0.00075], [0.0136, 0.7974, -0.0176, 0.00075], [0.0118, 0.7940, -0.0118, 0.00075], [0.0104, 0.7910, -0.0056, 0.00075], [0.0093, 0.7881, 0.0007, 0.00075], [0.0081, 0.7851, 0.0068, 0.00075], [0.0063, 0.7816, 0.0126, 0.00075], [0.0045, 0.7781, 0.0184, 0.00075]]],
    [0.00054, [[0.0231, 0.8078, -0.0299, 0.00072], [0.0207, 0.8071, -0.0281, 0.00066], [0.0183, 0.8064, -0.0263, 0.00060], [0.0160, 0.8057, -0.0244, 0.00054], [0.0137, 0.8050, -0.0225, 0.00048], [0.0115, 0.8044, -0.0205, 0.00042], [0.0093, 0.8038, -0.0184, 0.00036]]],
    [0.00054, [[0.0063, 0.7830, 0.0093, 0.00072], [0.0065, 0.7818, 0.0122, 0.00066], [0.0066, 0.7807, 0.0152, 0.00060], [0.0065, 0.7794, 0.0181, 0.00054], [0.0063, 0.7780, 0.0210, 0.00048], [0.0060, 0.7766, 0.0239, 0.00042], [0.0057, 0.7752, 0.0267, 0.00036]]]],
  },
  // tronc, division inférieure (la plus longue) et division supérieure ; éclats du modèle retirés
  "Oculomotor nerve (III)": {
    l: [[0.00100, [[0.0010, 1.6075, -0.0144, 0.00100], [0.0016, 1.6067, -0.0096, 0.00100], [0.0020, 1.6059, -0.0045, 0.00100], [0.0028, 1.6049, 0.0004, 0.00100], [0.0041, 1.6037, 0.0051, 0.00100], [0.0064, 1.6028, 0.0093, 0.00100], [0.0095, 1.6026, 0.0130, 0.00100], [0.0128, 1.6027, 0.0166, 0.00100], [0.0156, 1.6011, 0.0204, 0.00100], [0.0175, 1.5997, 0.0246, 0.00100], [0.0185, 1.6000, 0.0293, 0.00100], [0.0169, 1.6010, 0.0337, 0.00100], [0.0191, 1.5994, 0.0374, 0.00100], [0.0220, 1.5959, 0.0394, 0.00100], [0.0246, 1.5921, 0.0415, 0.00100], [0.0266, 1.5885, 0.0442, 0.00100], [0.0286, 1.5851, 0.0471, 0.00100], [0.0312, 1.5827, 0.0506, 0.00100], [0.0340, 1.5813, 0.0545, 0.00100], [0.0365, 1.5799, 0.0585, 0.00100], [0.0389, 1.5784, 0.0626, 0.00100]]],
    [0.00072, [[0.0174, 1.5976, 0.0324, 0.00088], [0.0188, 1.5998, 0.0370, 0.00085], [0.0196, 1.6018, 0.0418, 0.00082], [0.0208, 1.6030, 0.0468, 0.00078], [0.0226, 1.6035, 0.0518, 0.00074], [0.0241, 1.6041, 0.0569, 0.00070], [0.0246, 1.6044, 0.0622, 0.00065], [0.0244, 1.6041, 0.0675, 0.00061], [0.0239, 1.6032, 0.0727, 0.00056], [0.0234, 1.6022, 0.0779, 0.00052]]],
    [0.00070, [[0.0229, 1.6035, 0.0565, 0.00100], [0.0242, 1.6042, 0.0575, 0.00085], [0.0256, 1.6049, 0.0585, 0.00070], [0.0270, 1.6056, 0.0594, 0.00056], [0.0284, 1.6063, 0.0604, 0.00042]]],
    [0.00050, [[0.0291, 1.5868, 0.0463, 0.00080], [0.0285, 1.5850, 0.0472, 0.00075], [0.0282, 1.5832, 0.0486, 0.00065], [0.0277, 1.5814, 0.0502, 0.00055], [0.0272, 1.5795, 0.0518, 0.00050]]]],
    r: [[0.00100, [[0.0009, 1.6075, -0.0144, 0.00100], [0.0015, 1.6067, -0.0095, 0.00100], [0.0021, 1.6059, -0.0046, 0.00100], [0.0029, 1.6048, 0.0002, 0.00100], [0.0042, 1.6037, 0.0050, 0.00100], [0.0067, 1.6027, 0.0092, 0.00100], [0.0097, 1.6026, 0.0131, 0.00100], [0.0127, 1.6028, 0.0169, 0.00100], [0.0155, 1.6011, 0.0206, 0.00100], [0.0176, 1.6001, 0.0248, 0.00100], [0.0189, 1.6005, 0.0296, 0.00100], [0.0172, 1.6012, 0.0338, 0.00100], [0.0187, 1.5993, 0.0375, 0.00100], [0.0219, 1.5959, 0.0394, 0.00100], [0.0246, 1.5923, 0.0415, 0.00100], [0.0267, 1.5886, 0.0441, 0.00100], [0.0287, 1.5851, 0.0471, 0.00100], [0.0312, 1.5827, 0.0506, 0.00100], [0.0340, 1.5813, 0.0545, 0.00100], [0.0365, 1.5799, 0.0585, 0.00100], [0.0389, 1.5784, 0.0626, 0.00100]]],
    [0.00072, [[0.0171, 1.5973, 0.0326, 0.00088], [0.0182, 1.5997, 0.0372, 0.00085], [0.0192, 1.6020, 0.0419, 0.00082], [0.0204, 1.6032, 0.0469, 0.00079], [0.0223, 1.6037, 0.0519, 0.00074], [0.0241, 1.6041, 0.0569, 0.00070], [0.0246, 1.6044, 0.0622, 0.00065], [0.0244, 1.6041, 0.0675, 0.00061], [0.0239, 1.6032, 0.0727, 0.00056], [0.0234, 1.6022, 0.0780, 0.00052]]],
    [0.00070, [[0.0227, 1.6035, 0.0564, 0.00100], [0.0242, 1.6042, 0.0574, 0.00085], [0.0256, 1.6049, 0.0584, 0.00070], [0.0270, 1.6056, 0.0594, 0.00056], [0.0284, 1.6063, 0.0604, 0.00042]]],
    [0.00050, [[0.0291, 1.5868, 0.0463, 0.00080], [0.0285, 1.5850, 0.0472, 0.00075], [0.0282, 1.5832, 0.0486, 0.00065], [0.0277, 1.5814, 0.0502, 0.00055], [0.0272, 1.5795, 0.0518, 0.00050]]]],
  },
  // du ganglion au front, rameaux frontaux rattachés
  "Ophthalmic nerve": {
    l: [[0.00098, [[0.0152, 1.5860, 0.0022, 0.00111], [0.0170, 1.5883, 0.0063, 0.00110], [0.0189, 1.5907, 0.0104, 0.00109], [0.0187, 1.5936, 0.0146, 0.00108], [0.0184, 1.5957, 0.0190, 0.00108], [0.0189, 1.5975, 0.0240, 0.00107], [0.0204, 1.5994, 0.0286, 0.00106], [0.0221, 1.6016, 0.0329, 0.00105], [0.0226, 1.6037, 0.0375, 0.00104], [0.0230, 1.6057, 0.0421, 0.00101], [0.0239, 1.6075, 0.0468, 0.00099], [0.0249, 1.6090, 0.0516, 0.00097], [0.0259, 1.6101, 0.0565, 0.00094], [0.0267, 1.6110, 0.0614, 0.00092], [0.0273, 1.6116, 0.0665, 0.00089], [0.0278, 1.6122, 0.0715, 0.00086], [0.0280, 1.6127, 0.0766, 0.00083], [0.0269, 1.6137, 0.0814, 0.00080], [0.0233, 1.6146, 0.0849, 0.00076], [0.0191, 1.6155, 0.0875, 0.00073], [0.0147, 1.6167, 0.0899, 0.00070], [0.0104, 1.6179, 0.0923, 0.00067]]],
    [0.00052, [[0.0260, 1.6106, 0.0796, 0.00067], [0.0270, 1.6137, 0.0812, 0.00062], [0.0279, 1.6168, 0.0828, 0.00058], [0.0286, 1.6201, 0.0842, 0.00054], [0.0290, 1.6235, 0.0854, 0.00049], [0.0291, 1.6270, 0.0864, 0.00044], [0.0288, 1.6305, 0.0874, 0.00039], [0.0285, 1.6340, 0.0885, 0.00034]]],
    [0.00052, [[0.0268, 1.6112, 0.0775, 0.00070], [0.0272, 1.6132, 0.0800, 0.00066], [0.0288, 1.6157, 0.0817, 0.00055], [0.0307, 1.6180, 0.0816, 0.00048], [0.0318, 1.6207, 0.0818, 0.00039], [0.0330, 1.6235, 0.0820, 0.00031]]],
    [0.00051, [[0.0268, 1.6159, 0.0824, 0.00074], [0.0280, 1.6165, 0.0825, 0.00062], [0.0300, 1.6148, 0.0811, 0.00051], [0.0315, 1.6143, 0.0805, 0.00039], [0.0330, 1.6137, 0.0798, 0.00030]]],
    [0.00050, [[0.0223, 1.6165, 0.0868, 0.00075], [0.0215, 1.6150, 0.0861, 0.00062], [0.0207, 1.6134, 0.0853, 0.00050], [0.0199, 1.6119, 0.0846, 0.00039], [0.0191, 1.6104, 0.0838, 0.00030]]]],
    r: [[0.00098, [[0.0152, 1.5860, 0.0022, 0.00111], [0.0170, 1.5883, 0.0063, 0.00110], [0.0189, 1.5907, 0.0104, 0.00109], [0.0187, 1.5936, 0.0146, 0.00108], [0.0184, 1.5957, 0.0190, 0.00108], [0.0189, 1.5975, 0.0240, 0.00107], [0.0204, 1.5994, 0.0286, 0.00106], [0.0221, 1.6016, 0.0329, 0.00105], [0.0226, 1.6037, 0.0375, 0.00104], [0.0230, 1.6057, 0.0421, 0.00101], [0.0239, 1.6075, 0.0468, 0.00099], [0.0249, 1.6090, 0.0516, 0.00097], [0.0259, 1.6101, 0.0565, 0.00094], [0.0267, 1.6110, 0.0614, 0.00092], [0.0273, 1.6116, 0.0665, 0.00089], [0.0278, 1.6122, 0.0715, 0.00086], [0.0280, 1.6127, 0.0766, 0.00083], [0.0269, 1.6137, 0.0814, 0.00080], [0.0233, 1.6146, 0.0849, 0.00076], [0.0191, 1.6155, 0.0875, 0.00073], [0.0147, 1.6167, 0.0899, 0.00070], [0.0104, 1.6179, 0.0923, 0.00067]]],
    [0.00052, [[0.0260, 1.6106, 0.0796, 0.00067], [0.0270, 1.6137, 0.0812, 0.00062], [0.0279, 1.6168, 0.0828, 0.00058], [0.0286, 1.6201, 0.0842, 0.00054], [0.0290, 1.6235, 0.0854, 0.00049], [0.0291, 1.6270, 0.0864, 0.00044], [0.0288, 1.6305, 0.0874, 0.00039], [0.0285, 1.6340, 0.0885, 0.00034]]],
    [0.00052, [[0.0268, 1.6112, 0.0775, 0.00070], [0.0272, 1.6132, 0.0800, 0.00066], [0.0288, 1.6157, 0.0817, 0.00055], [0.0307, 1.6180, 0.0816, 0.00048], [0.0318, 1.6207, 0.0818, 0.00039], [0.0330, 1.6235, 0.0820, 0.00031]]],
    [0.00051, [[0.0268, 1.6159, 0.0824, 0.00074], [0.0280, 1.6165, 0.0825, 0.00062], [0.0300, 1.6148, 0.0811, 0.00051], [0.0315, 1.6143, 0.0805, 0.00039], [0.0330, 1.6137, 0.0798, 0.00030]]],
    [0.00050, [[0.0223, 1.6165, 0.0868, 0.00075], [0.0215, 1.6150, 0.0861, 0.00062], [0.0207, 1.6134, 0.0853, 0.00050], [0.0199, 1.6119, 0.0846, 0.00039], [0.0191, 1.6104, 0.0838, 0.00030]]]],
  },
  // tracé du côté droit des deux côtés : le gauche revenait sur lui-même
  "Dorsal digital branches of deep fibular nerve": {
    l: [[0.00075, [[0.0779, 0.0465, 0.0494, 0.00075], [0.0786, 0.0422, 0.0546, 0.00075], [0.0793, 0.0380, 0.0599, 0.00075], [0.0796, 0.0345, 0.0657, 0.00075], [0.0798, 0.0321, 0.0720, 0.00075], [0.0804, 0.0306, 0.0786, 0.00075], [0.0818, 0.0294, 0.0852, 0.00075], [0.0849, 0.0278, 0.0909, 0.00075], [0.0889, 0.0252, 0.0958, 0.00075], [0.0915, 0.0223, 0.1013, 0.00075], [0.0921, 0.0196, 0.1075, 0.00075], [0.0927, 0.0172, 0.1138, 0.00075], [0.0949, 0.0146, 0.1196, 0.00075], [0.0985, 0.0118, 0.1247, 0.00075], [0.1020, 0.0089, 0.1297, 0.00075]]]],
    r: [[0.00075, [[0.0779, 0.0465, 0.0494, 0.00075], [0.0786, 0.0422, 0.0546, 0.00075], [0.0793, 0.0380, 0.0599, 0.00075], [0.0796, 0.0345, 0.0657, 0.00075], [0.0798, 0.0321, 0.0720, 0.00075], [0.0804, 0.0306, 0.0786, 0.00075], [0.0818, 0.0294, 0.0852, 0.00075], [0.0850, 0.0278, 0.0909, 0.00075], [0.0890, 0.0252, 0.0958, 0.00075], [0.0916, 0.0222, 0.1013, 0.00075], [0.0922, 0.0196, 0.1075, 0.00075], [0.0927, 0.0172, 0.1138, 0.00075], [0.0949, 0.0146, 0.1196, 0.00075], [0.0985, 0.0118, 0.1247, 0.00075], [0.1020, 0.0089, 0.1297, 0.00075]]]],
  },
  // tracé du côté droit des deux côtés : le gauche revenait sur lui-même
  "Common plantar digital branches of lateral plantar nerve": {
    l: [[0.00075, [[0.0971, 0.0239, 0.0023, 0.00075], [0.0981, 0.0246, 0.0093, 0.00075], [0.0990, 0.0260, 0.0163, 0.00075], [0.1005, 0.0266, 0.0232, 0.00075], [0.1022, 0.0264, 0.0302, 0.00075], [0.1038, 0.0255, 0.0371, 0.00075], [0.1052, 0.0243, 0.0440, 0.00075], [0.1066, 0.0228, 0.0510, 0.00075], [0.1081, 0.0210, 0.0580, 0.00075], [0.1094, 0.0192, 0.0648, 0.00075], [0.1108, 0.0177, 0.0718, 0.00075], [0.1121, 0.0162, 0.0787, 0.00075]]],
    [0.00054, [[0.0936, 0.0249, 0.0037, 0.00069], [0.0981, 0.0246, 0.0093, 0.00066], [0.1033, 0.0253, 0.0149, 0.00063], [0.1072, 0.0260, 0.0212, 0.00060], [0.1099, 0.0259, 0.0280, 0.00057], [0.1119, 0.0246, 0.0348, 0.00054], [0.1136, 0.0222, 0.0416, 0.00051], [0.1154, 0.0190, 0.0481, 0.00048], [0.1176, 0.0153, 0.0545, 0.00045], [0.1203, 0.0125, 0.0606, 0.00042], [0.1230, 0.0100, 0.0669, 0.00039]]],
    [0.00054, [[0.0933, 0.0255, 0.0063, 0.00070], [0.0992, 0.0247, 0.0105, 0.00066], [0.1053, 0.0240, 0.0143, 0.00063], [0.1105, 0.0225, 0.0193, 0.00059], [0.1151, 0.0207, 0.0245, 0.00056], [0.1196, 0.0185, 0.0297, 0.00053], [0.1244, 0.0161, 0.0346, 0.00049], [0.1288, 0.0142, 0.0400, 0.00046], [0.1329, 0.0123, 0.0457, 0.00042], [0.1369, 0.0105, 0.0514, 0.00039]]]],
    r: [[0.00075, [[0.0971, 0.0238, 0.0023, 0.00075], [0.0981, 0.0245, 0.0093, 0.00075], [0.0991, 0.0253, 0.0164, 0.00075], [0.1006, 0.0255, 0.0234, 0.00075], [0.1023, 0.0251, 0.0304, 0.00075], [0.1039, 0.0243, 0.0373, 0.00075], [0.1053, 0.0233, 0.0442, 0.00075], [0.1067, 0.0221, 0.0512, 0.00075], [0.1081, 0.0207, 0.0581, 0.00075], [0.1094, 0.0192, 0.0650, 0.00075], [0.1108, 0.0177, 0.0718, 0.00075], [0.1121, 0.0161, 0.0787, 0.00075]]],
    [0.00054, [[0.0936, 0.0248, 0.0037, 0.00069], [0.0981, 0.0245, 0.0093, 0.00066], [0.1026, 0.0243, 0.0150, 0.00063], [0.1061, 0.0239, 0.0214, 0.00060], [0.1088, 0.0231, 0.0281, 0.00057], [0.1110, 0.0216, 0.0348, 0.00054], [0.1130, 0.0196, 0.0415, 0.00051], [0.1151, 0.0173, 0.0480, 0.00048], [0.1175, 0.0148, 0.0544, 0.00045], [0.1203, 0.0124, 0.0606, 0.00042], [0.1230, 0.0099, 0.0669, 0.00039]]],
    [0.00054, [[0.0933, 0.0254, 0.0063, 0.00070], [0.0991, 0.0244, 0.0105, 0.00066], [0.1049, 0.0235, 0.0147, 0.00063], [0.1099, 0.0221, 0.0198, 0.00059], [0.1145, 0.0205, 0.0251, 0.00056], [0.1192, 0.0184, 0.0301, 0.00053], [0.1242, 0.0161, 0.0348, 0.00049], [0.1288, 0.0142, 0.0400, 0.00046], [0.1329, 0.0123, 0.0457, 0.00042], [0.1369, 0.0105, 0.0514, 0.00039]]]],
  },
  // tronc dans le canal mandibulaire jusqu'au trou mentonnier, puis quatre rameaux dentaires
  "Inferior alveolar nerve": {
    l: [[0.00095, [[0.0428, 1.5581, 0.0198, 0.00095], [0.0389, 1.5522, 0.0201, 0.00095], [0.0349, 1.5462, 0.0204, 0.00095], [0.0363, 1.5399, 0.0223, 0.00095], [0.0367, 1.5340, 0.0263, 0.00095], [0.0359, 1.5284, 0.0306, 0.00095], [0.0340, 1.5237, 0.0356, 0.00095], [0.0318, 1.5192, 0.0407, 0.00095], [0.0289, 1.5152, 0.0459, 0.00095], [0.0262, 1.5111, 0.0511, 0.00095], [0.0227, 1.5077, 0.0563, 0.00095], [0.0189, 1.5052, 0.0616, 0.00095], [0.0144, 1.5025, 0.0665, 0.00095], [0.0084, 1.5013, 0.0696, 0.00095], [0.0025, 1.5021, 0.0696, 0.00095], [-0.0034, 1.5029, 0.0695, 0.00095]]],
    [0.00067, [[0.0181, 1.5010, 0.0668, 0.00088], [0.0116, 1.5018, 0.0690, 0.00081], [0.0051, 1.5026, 0.0712, 0.00075], [0.0047, 1.5090, 0.0753, 0.00067], [0.0053, 1.5157, 0.0793, 0.00060], [0.0067, 1.5214, 0.0829, 0.00053], [0.0081, 1.5272, 0.0866, 0.00047]]],
    [0.00067, [[0.0124, 1.4980, 0.0672, 0.00086], [0.0116, 1.5018, 0.0690, 0.00081], [0.0107, 1.5057, 0.0708, 0.00077], [0.0104, 1.5083, 0.0741, 0.00070], [0.0097, 1.5121, 0.0760, 0.00065], [0.0095, 1.5161, 0.0777, 0.00059], [0.0112, 1.5197, 0.0790, 0.00053], [0.0130, 1.5232, 0.0803, 0.00048]]],
    [0.00066, [[0.0234, 1.5064, 0.0551, 0.00091], [0.0220, 1.5072, 0.0573, 0.00081], [0.0206, 1.5081, 0.0594, 0.00072], [0.0204, 1.5098, 0.0615, 0.00066], [0.0210, 1.5102, 0.0641, 0.00061], [0.0214, 1.5106, 0.0668, 0.00053], [0.0218, 1.5109, 0.0696, 0.00046]]],
    [0.00066, [[0.0169, 1.4998, 0.0610, 0.00085], [0.0177, 1.5044, 0.0630, 0.00081], [0.0185, 1.5089, 0.0650, 0.00077], [0.0185, 1.5110, 0.0692, 0.00069], [0.0176, 1.5142, 0.0728, 0.00063], [0.0197, 1.5183, 0.0740, 0.00058], [0.0180, 1.5222, 0.0722, 0.00053], [0.0163, 1.5260, 0.0704, 0.00049]]],
    [0.00066, [[0.0224, 1.5056, 0.0541, 0.00090], [0.0219, 1.5072, 0.0573, 0.00081], [0.0214, 1.5088, 0.0604, 0.00073], [0.0228, 1.5123, 0.0605, 0.00068], [0.0224, 1.5163, 0.0609, 0.00063], [0.0217, 1.5200, 0.0623, 0.00058], [0.0209, 1.5230, 0.0649, 0.00053], [0.0200, 1.5259, 0.0675, 0.00049]]],
    [0.00069, [[0.0274, 1.5094, 0.0489, 0.00087], [0.0260, 1.5107, 0.0513, 0.00081], [0.0246, 1.5121, 0.0537, 0.00076], [0.0236, 1.5149, 0.0559, 0.00072], [0.0232, 1.5178, 0.0581, 0.00065], [0.0243, 1.5211, 0.0592, 0.00059], [0.0235, 1.5245, 0.0590, 0.00053], [0.0227, 1.5280, 0.0588, 0.00047]]],
    [0.00064, [[0.0335, 1.5165, 0.0418, 0.00087], [0.0309, 1.5178, 0.0423, 0.00081], [0.0284, 1.5192, 0.0429, 0.00075], [0.0264, 1.5209, 0.0440, 0.00068], [0.0253, 1.5222, 0.0464, 0.00061], [0.0254, 1.5245, 0.0479, 0.00057], [0.0264, 1.5272, 0.0485, 0.00053], [0.0274, 1.5299, 0.0492, 0.00050]]],
    [0.00068, [[0.0277, 1.5100, 0.0470, 0.00086], [0.0273, 1.5128, 0.0488, 0.00081], [0.0269, 1.5156, 0.0505, 0.00077], [0.0260, 1.5186, 0.0513, 0.00071], [0.0261, 1.5215, 0.0527, 0.00064], [0.0262, 1.5240, 0.0547, 0.00059], [0.0245, 1.5265, 0.0559, 0.00053], [0.0228, 1.5290, 0.0572, 0.00048]]],
    [0.00063, [[0.0352, 1.5228, 0.0352, 0.00089], [0.0332, 1.5224, 0.0369, 0.00081], [0.0312, 1.5220, 0.0387, 0.00074], [0.0310, 1.5231, 0.0411, 0.00066], [0.0309, 1.5260, 0.0417, 0.00061], [0.0298, 1.5283, 0.0427, 0.00057], [0.0278, 1.5297, 0.0444, 0.00053], [0.0257, 1.5311, 0.0460, 0.00050]]],
    [0.00067, [[0.0030, 1.4982, 0.0665, 0.00087], [0.0025, 1.5021, 0.0695, 0.00081], [0.0020, 1.5060, 0.0725, 0.00076], [0.0010, 1.5098, 0.0755, 0.00071], [0.0011, 1.5135, 0.0788, 0.00064], [0.0011, 1.5174, 0.0818, 0.00059], [0.0015, 1.5216, 0.0837, 0.00053], [0.0018, 1.5259, 0.0855, 0.00048]]]],
    r: [[0.00095, [[0.0426, 1.5577, 0.0196, 0.00095], [0.0389, 1.5521, 0.0199, 0.00095], [0.0351, 1.5465, 0.0202, 0.00095], [0.0359, 1.5406, 0.0218, 0.00095], [0.0368, 1.5352, 0.0257, 0.00095], [0.0363, 1.5298, 0.0297, 0.00095], [0.0346, 1.5251, 0.0341, 0.00095], [0.0326, 1.5205, 0.0387, 0.00095], [0.0302, 1.5166, 0.0436, 0.00095], [0.0272, 1.5129, 0.0484, 0.00095], [0.0245, 1.5094, 0.0534, 0.00095], [0.0214, 1.5070, 0.0588, 0.00095], [0.0175, 1.5041, 0.0632, 0.00095], [0.0131, 1.5021, 0.0679, 0.00095], [0.0071, 1.5007, 0.0692, 0.00095], [0.0024, 1.5025, 0.0708, 0.00095], [-0.0023, 1.5044, 0.0724, 0.00095]]],
    [0.00064, [[0.0335, 1.5177, 0.0379, 0.00086], [0.0324, 1.5203, 0.0390, 0.00081], [0.0312, 1.5229, 0.0401, 0.00076], [0.0304, 1.5255, 0.0409, 0.00064], [0.0294, 1.5282, 0.0418, 0.00058], [0.0279, 1.5293, 0.0442, 0.00053], [0.0264, 1.5305, 0.0466, 0.00049]]],
    [0.00063, [[0.0339, 1.5162, 0.0416, 0.00089], [0.0310, 1.5180, 0.0420, 0.00081], [0.0282, 1.5198, 0.0425, 0.00073], [0.0301, 1.5208, 0.0453, 0.00066], [0.0297, 1.5222, 0.0486, 0.00061], [0.0280, 1.5250, 0.0498, 0.00057], [0.0263, 1.5282, 0.0492, 0.00053], [0.0246, 1.5315, 0.0485, 0.00050]]],
    [0.00067, [[0.0282, 1.5116, 0.0450, 0.00085], [0.0277, 1.5135, 0.0477, 0.00081], [0.0271, 1.5153, 0.0503, 0.00078], [0.0270, 1.5181, 0.0518, 0.00070], [0.0261, 1.5210, 0.0525, 0.00065], [0.0258, 1.5238, 0.0542, 0.00061], [0.0244, 1.5260, 0.0555, 0.00053], [0.0230, 1.5282, 0.0568, 0.00046]]],
    [0.00068, [[0.0277, 1.5108, 0.0474, 0.00086], [0.0264, 1.5114, 0.0502, 0.00081], [0.0250, 1.5121, 0.0530, 0.00076], [0.0240, 1.5145, 0.0555, 0.00073], [0.0230, 1.5170, 0.0578, 0.00063], [0.0224, 1.5203, 0.0589, 0.00058], [0.0232, 1.5238, 0.0589, 0.00053], [0.0241, 1.5273, 0.0590, 0.00049]]],
    [0.00065, [[0.0212, 1.5045, 0.0585, 0.00094], [0.0212, 1.5066, 0.0597, 0.00081], [0.0211, 1.5087, 0.0609, 0.00068], [0.0213, 1.5095, 0.0639, 0.00061], [0.0214, 1.5107, 0.0668, 0.00053], [0.0215, 1.5118, 0.0697, 0.00046]]],
    [0.00066, [[0.0200, 1.5037, 0.0587, 0.00089], [0.0212, 1.5066, 0.0597, 0.00081], [0.0223, 1.5096, 0.0606, 0.00073], [0.0229, 1.5132, 0.0604, 0.00068], [0.0223, 1.5169, 0.0609, 0.00063], [0.0215, 1.5203, 0.0622, 0.00058], [0.0211, 1.5228, 0.0650, 0.00053], [0.0206, 1.5253, 0.0677, 0.00048]]],
    [0.00065, [[0.0192, 1.5024, 0.0581, 0.00089], [0.0186, 1.5048, 0.0621, 0.00081], [0.0181, 1.5073, 0.0661, 0.00074], [0.0174, 1.5106, 0.0696, 0.00067], [0.0169, 1.5142, 0.0727, 0.00063], [0.0190, 1.5178, 0.0748, 0.00058], [0.0180, 1.5213, 0.0725, 0.00053], [0.0170, 1.5247, 0.0701, 0.00049]]],
    [0.00067, [[0.0150, 1.4996, 0.0653, 0.00088], [0.0128, 1.5020, 0.0682, 0.00081], [0.0106, 1.5044, 0.0710, 0.00075], [0.0112, 1.5077, 0.0741, 0.00070], [0.0108, 1.5116, 0.0763, 0.00065], [0.0100, 1.5157, 0.0781, 0.00058], [0.0112, 1.5198, 0.0788, 0.00053], [0.0123, 1.5240, 0.0795, 0.00049]]],
    [0.00068, [[0.0192, 1.5028, 0.0665, 0.00087], [0.0129, 1.5020, 0.0681, 0.00081], [0.0067, 1.5012, 0.0696, 0.00076], [0.0043, 1.5053, 0.0734, 0.00071], [0.0048, 1.5110, 0.0769, 0.00065], [0.0050, 1.5172, 0.0791, 0.00059], [0.0068, 1.5219, 0.0832, 0.00053], [0.0085, 1.5265, 0.0874, 0.00048]]],
    [0.00067, [[0.0038, 1.4985, 0.0678, 0.00086], [0.0026, 1.5023, 0.0704, 0.00081], [0.0014, 1.5060, 0.0729, 0.00076], [0.0010, 1.5099, 0.0757, 0.00070], [0.0010, 1.5139, 0.0784, 0.00063], [0.0010, 1.5175, 0.0817, 0.00059], [0.0015, 1.5215, 0.0838, 0.00053], [0.0021, 1.5255, 0.0858, 0.00048]]]],
  },
  // part du faisceau médial, entre l'artère et la veine axillaires : il naissait de la racine du médian
  "Medial antebrachial cutaneous nerve": {
    l: [[0.00090, [[0.1109, 1.3907, -0.0089, 0.00090], [0.1150, 1.3852, -0.0076, 0.00090], [0.1191, 1.3797, -0.0063, 0.00090], [0.1230, 1.3741, -0.0061, 0.00090], [0.1271, 1.3690, -0.0067, 0.00090], [0.1308, 1.3635, -0.0079, 0.00090], [0.1332, 1.3573, -0.0086, 0.00090], [0.1349, 1.3506, -0.0089, 0.00090], [0.1365, 1.3439, -0.0097, 0.00090], [0.1381, 1.3372, -0.0107, 0.00090], [0.1398, 1.3305, -0.0117, 0.00090], [0.1413, 1.3237, -0.0128, 0.00090], [0.1430, 1.3169, -0.0139, 0.00090], [0.1449, 1.3102, -0.0149, 0.00090], [0.1471, 1.3035, -0.0158, 0.00090], [0.1493, 1.2970, -0.0168, 0.00090], [0.1518, 1.2903, -0.0177, 0.00090], [0.1538, 1.2835, -0.0184, 0.00090], [0.1552, 1.2767, -0.0188, 0.00090], [0.1562, 1.2697, -0.0191, 0.00090], [0.1573, 1.2628, -0.0191, 0.00090], [0.1587, 1.2560, -0.0191, 0.00090], [0.1605, 1.2492, -0.0191, 0.00090], [0.1624, 1.2425, -0.0196, 0.00090], [0.1638, 1.2357, -0.0200, 0.00090], [0.1649, 1.2288, -0.0205, 0.00090], [0.1660, 1.2220, -0.0211, 0.00090], [0.1672, 1.2152, -0.0217, 0.00090], [0.1687, 1.2084, -0.0223, 0.00090], [0.1704, 1.2017, -0.0228, 0.00090], [0.1724, 1.1950, -0.0229, 0.00090], [0.1747, 1.1884, -0.0227, 0.00090], [0.1773, 1.1819, -0.0222, 0.00090], [0.1801, 1.1756, -0.0216, 0.00090], [0.1829, 1.1691, -0.0209, 0.00090], [0.1858, 1.1628, -0.0201, 0.00090], [0.1887, 1.1565, -0.0194, 0.00090]]]],
    r: [[0.00090, [[0.1109, 1.3907, -0.0088, 0.00090], [0.1150, 1.3852, -0.0076, 0.00090], [0.1191, 1.3797, -0.0063, 0.00090], [0.1235, 1.3743, -0.0060, 0.00090], [0.1280, 1.3690, -0.0065, 0.00090], [0.1320, 1.3634, -0.0075, 0.00090], [0.1346, 1.3569, -0.0078, 0.00090], [0.1363, 1.3502, -0.0078, 0.00090], [0.1380, 1.3435, -0.0084, 0.00090], [0.1396, 1.3367, -0.0094, 0.00090], [0.1410, 1.3300, -0.0105, 0.00090], [0.1424, 1.3233, -0.0117, 0.00090], [0.1439, 1.3165, -0.0129, 0.00090], [0.1456, 1.3099, -0.0140, 0.00090], [0.1475, 1.3033, -0.0151, 0.00090], [0.1497, 1.2967, -0.0162, 0.00090], [0.1520, 1.2902, -0.0171, 0.00090], [0.1539, 1.2835, -0.0179, 0.00090], [0.1553, 1.2767, -0.0184, 0.00090], [0.1563, 1.2698, -0.0187, 0.00090], [0.1573, 1.2629, -0.0188, 0.00090], [0.1589, 1.2561, -0.0188, 0.00090], [0.1609, 1.2494, -0.0190, 0.00090], [0.1628, 1.2428, -0.0195, 0.00090], [0.1642, 1.2359, -0.0201, 0.00090], [0.1652, 1.2290, -0.0206, 0.00090], [0.1662, 1.2222, -0.0211, 0.00090], [0.1673, 1.2153, -0.0217, 0.00090], [0.1687, 1.2085, -0.0223, 0.00090], [0.1704, 1.2017, -0.0227, 0.00090], [0.1724, 1.1950, -0.0228, 0.00090], [0.1746, 1.1885, -0.0226, 0.00090], [0.1771, 1.1820, -0.0221, 0.00090], [0.1799, 1.1756, -0.0215, 0.00090], [0.1828, 1.1693, -0.0208, 0.00090], [0.1858, 1.1630, -0.0200, 0.00090], [0.1888, 1.1568, -0.0192, 0.00090]]]],
  },
};
export var p3Gen = [
  // Nerves drawn anew as tubes (rep), points on the left side, x mirrored: the model's musculocutaneous nerve starts only at mid-arm and its
  // missing first part never joined it cleanly; the brachial plexus, from the roots to the posterior cord, is made of crumpled
  // sheets that do not meet; the sciatic nerve is flattened and
  // pinched under the gluteus maximus, and the femoral nerve has a collar where its L4 root joins it.
  ...Object.keys(P3_NERFS).map((id) => ({
    id,
    refs: [],
    gen(T) {
      let sg = T.pos[T.v0 * 3] < 0 ? -1 : 1,
        D = P3_NERFS[id],
        L = (D.l ? D[sg < 0 ? "r" : "l"] : D).map(([r, C]) => p3Tube(C.map((p) => [p[0] * sg, ...p.slice(1)]), r, 0.002)),
        pos = new Float32Array(L.reduce((n, t) => n + t.pos.length, 0)),
        idx = new Uint32Array(L.reduce((n, t) => n + t.idx.length, 0)),
        a = 0,
        b = 0;
      for (let t of L) {
        pos.set(t.pos, a);
        for (let k = 0; k < t.idx.length; k++) idx[b + k] = t.idx[k] + a / 3;
        a += t.pos.length;
        b += t.idx.length;
      }
      return { pos, idx, rep: 1 };
    },
  })),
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
  // 9. Fascia lata over the femoral triangle: in the model the femoral vessels and the pectineus come through it. Its front is lifted over
  // them. Last of the list: the saphenous opening (p2Hiatus) is cut in the lifted sheet.
  {
    id: "Fascia lata",
    r: 4e-4,
    refs: ["Femoral artery", "Femoral vein", "Pectineus muscle", "Great saphenous vein"],
    run: p2Lift,
  },
  // 10. Superficial inguinal nodes: they lie on the fascia lata, and follow it. The refs of the lift are here too, so that it comes first.
  ...["Superolateral", "Superomedial", "Inferior"].map((k) => ({
    id: k + " superficial inguinal nodes",
    refs: ["Fascia lata", "Femoral artery", "Femoral vein", "Pectineus muscle", "Great saphenous vein"],
    run: p2OnSheet,
  })),
];
// Small separate bodies laid on the front of the fascia lata: each one goes forward as a whole until its back is 0.5 mm in front of it.
function p2OnSheet(T, R) {
  let sheet = p1C("front", [R["Fascia lata"]], p1Front, P1_ZF, 2),
    P = T.pos,
    root = new Int32Array(T.v1).map((_, i) => i),
    top = (i) => {
      while (root[i] !== i) i = root[i] = root[root[i]];
      return i;
    },
    lift = new Float32Array(T.v1),
    max = 0;
  for (let t = T.i0; t < T.i1; t += 3) for (let k = 1; k < 3; k++) root[top(T.idx[t + k])] = top(T.idx[t]);
  for (let i = T.v0; i < T.v1; i++) {
    let z = P[i * 3 + 2];
    // the front of the sheet only: it goes all around the thigh
    for (let h of sheet(P[i * 3], P[i * 3 + 1], z)) if (Math.abs(h - z) < 0.02) lift[top(i)] = Math.max(lift[top(i)], h + 5e-4 - z);
  }
  for (let i = T.v0; i < T.v1; i++) ((P[i * 3 + 2] += lift[top(i)]), (max = Math.max(max, lift[top(i)])));
  return { tot: T.v1 - T.v0, bad: 0, max };
}
// Lift of a sheet over the first three parts of R, forward only, and never in front of the last one where nothing under it asks. The need is read around each vertex as well as on it (the edges of the sheet are 6 mm
// long, longer than a vessel is wide), spread over 32 mm, then smoothed without going back under the need.
function p2Lift(T, R) {
  let L = Object.values(R),
    over = L.pop(),
    rays = p1C("front", L, p1Front, P1_ZF),
    roof = p1C("front", [over], p1Front, P1_ZF),
    P = T.pos,
    n = T.v1 - T.v0,
    margin = 1e-3,
    reach = 0.032,
    y0 = 1 / 0,
    y1 = -1 / 0,
    at = [],
    under = [],
    need = new Float32Array(n),
    room = new Float32Array(n).fill(1);
  for (let p of L.slice(0, 2))
    for (let i = p.v0; i < p.v1; i++) {
      y0 = Math.min(y0, p.pos[i * 3 + 1]);
      y1 = Math.max(y1, p.pos[i * 3 + 1]);
    }
  let around = [[0, 0]];
  for (let k = 0; k < 8; k++) around.push([0.003 * Math.cos((k * Math.PI) / 4), 0.003 * Math.sin((k * Math.PI) / 4)]);
  for (let k = 0; k < n; k++) {
    let i = (T.v0 + k) * 3,
      x = P[i],
      y = P[i + 1],
      z = P[i + 2];
    if (y < y0 - reach || y > y1 + reach) continue;
    for (let [a, b] of around) {
      let H = roof(x + a, y + b, z);
      if (H.length && H[0][0] > z) room[k] = 0;
      let I = rays(x + a, y + b, z);
      if (!I.length) continue;
      // The sheet goes all around the thigh: only its front, near the front of these parts.
      let d = I[I.length - 1][1] + margin - z;
      if (d > need[k] && d < 0.02) need[k] = d;
    }
    if (need[k]) at.push(k);
    if (room[k] < 1) under.push(k);
  }
  let move = new Float32Array(n),
    near = [];
  for (let k = 0; k < n; k++) {
    let i = (T.v0 + k) * 3;
    for (let j of at) {
      let o = (T.v0 + j) * 3,
        d = Math.hypot(P[i] - P[o], P[i + 1] - P[o + 1], P[i + 2] - P[o + 2]) / reach;
      if (d < 1) move[k] = Math.max(move[k], need[j] * (1 - d * d * (3 - 2 * d)));
    }
    if (move[k]) near.push(k);
  }
  // The sheet stays where it is under that part (the great saphenous vein) and towards the midline, where the skin is close; it rises gently
  // on the other side (1 mm in 3).
  let limit = room.slice();
  for (let k of near)
    for (let j of under) {
      let i = (T.v0 + k) * 3,
        o = (T.v0 + j) * 3,
        inner = Math.abs(P[i]) < Math.abs(P[o]) && Math.abs(P[i + 1] - P[o + 1]) < 0.006;
      limit[k] = Math.min(limit[k], inner ? 0 : Math.hypot(P[i] - P[o], P[i + 1] - P[o + 1], P[i + 2] - P[o + 2]) / 3);
    }
  for (let pass = 0; pass < 12; pass++) {
    let next = near.map((k) => {
      let i = (T.v0 + k) * 3,
        s = 0,
        w = 0;
      for (let q of near) {
        let o = (T.v0 + q) * 3,
          d = ((P[i] - P[o]) ** 2 + (P[i + 1] - P[o + 1]) ** 2 + (P[i + 2] - P[o + 2]) ** 2) / 0.009 ** 2;
        if (d < 1) ((s += (1 - d) * move[q]), (w += 1 - d));
      }
      return Math.max(need[k], Math.min(limit[k], s / w));
    });
    near.forEach((k, j) => (move[k] = next[j]));
  }
  let max = 0;
  for (let k of near) ((P[(T.v0 + k) * 3 + 2] += move[k]), (max = Math.max(max, move[k])));
  return { tot: near.length, bad: 0, max };
}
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
    refs: ["Fascia lata", "Great saphenous vein", "Femoral vein", "Femoral artery"], // the artery: waits for the lift of the fascia lata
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
export function* assemble({ muscle, bone, organ, vessel, structs, keep }) {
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
    org = organ ? new Float32Array(n * 3) : null,
    tis = organ ? new Uint8Array(n * 2) : null,
    index = new Uint32Array(s),
    ranges = [],
    boxes = [],
    opened = new Map(),
    open = (packed) => opened.get(packed) || opened.set(packed, moteur.openMesh(packed)).get(packed),
    u = 0,
    h = 0;
  for (let { id, attach, parts, patch, tissue, line } of structs) {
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
    if (vessel && patch && patch.what & 1) renormal(pos, normal, index, v0, u, i0, h);
    if (organ) organField({ pos, normal, index, org, tis }, v0, u, i0, h, tissue, line);
    yield;
  }
  let place = new Uint16Array(n * 4),
    vx = new Uint32Array(n * (muscle || bone || organ ? 3 : 2)),
    full = { normal, color, ...(muscle && { fib, apw }), ...(bone && { bo, ba }), ...(organ && { org, tis }) };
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
// An organ (organField) has three words too: its tissue in the 4 bits left of the first, its hollows in the last byte of the second, its place along
// its axis (0.1 mm) in place.w, and the two across it in the third.
// Fibres: on a sheet (fib.w >= 0) the shader does not read fib.z, so it is not kept; fib.x has 32 bits (word 3, low half, then place.w), fib.y
// 16. On a round muscle (fib.w < 0) fib.x is a radius (place.w), and y and z are kept relative to it. The shaders open this in withPlace (app.js).
export const PLACE = { min: [-0.45, -0.1, -0.45], size: [0.9, 1.9, 0.9] };
// Writes the vertices v0..v1 of a chunk; src: the arrays given, among pos, normal, color, fib, apw, bo, ba, are read from vertex `at` on.
export function packVertices({ place, vx }, v0, v1, { pos, normal, color, fib, apw, bo, ba, org, tis }, at = v0) {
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
  if (org)
    for (let i = 0, k = at * 3; i < n; i++, k += 3) {
      place[(v0 + i) * 4 + 3] = fit(org[k] * 1e4, 65535);
      vx[(v0 + i) * words + 2] = (snorm(org[k + 1] * 8) & 65535) | (snorm(org[k + 2] * 8) << 16);
    }
  if (tis)
    for (let i = 0, o = v0 * words, k = at * 2; i < n; i++, o += words, k += 2) {
      vx[o] = (vx[o] & 0xfffffff) | (tis[k] << 28);
      vx[o + 1] = (vx[o + 1] & 0xffffff) | (tis[k + 1] << 24);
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
// ---- Tissues of the viscera (shader: organes.js). For each vertex of an organ, tis: its tissue and its hollows (128 on a flat place, more in a
// groove, less on a crest), and for a hollow organ, whose axis is given (line: x, y, z… in metres, data/visceres.json), org: its distance
// along that axis and its two coordinates across it, in a frame carried along without twist. Zero everywhere on a solid organ.
function organField({ pos, normal, index, org, tis }, v0, v1, i0, i1, tissue, line) {
  let n = v1 - v0,
    sum = new Float32Array(n * 4),
    size = new Float32Array(n),
    bend = new Float32Array(n);
  for (let j = i0; j < i1; j += 3)
    for (let k = 0; k < 3; k++) {
      let a = index[j + k],
        b = index[j + ((k + 1) % 3)],
        dx = pos[b * 3] - pos[a * 3],
        dy = pos[b * 3 + 1] - pos[a * 3 + 1],
        dz = pos[b * 3 + 2] - pos[a * 3 + 2],
        d = dx * dx + dy * dy + dz * dz;
      for (let [v, s] of [[a, 1], [b, -1]]) {
        let o = (v - v0) * 4;
        sum[o] += dx * s;
        sum[o + 1] += dy * s;
        sum[o + 2] += dz * s;
        sum[o + 3]++;
        size[v - v0] += d;
      }
    }
  // Curvature, in 1/mm, above zero in a hollow; then smoothed over the neighbours.
  for (let i = 0, k = v0 * 3; i < n; i++, k += 3)
    bend[i] = size[i] ? ((sum[i * 4] * normal[k] + sum[i * 4 + 1] * normal[k + 1] + sum[i * 4 + 2] * normal[k + 2]) / 32767 / size[i]) * 2e-3 : 0;
  for (let round = 0; round < 3; round++) {
    let t = bend.slice(),
      w = new Float32Array(n).fill(1);
    for (let j = i0; j < i1; j += 3)
      for (let k = 0; k < 3; k++) {
        let a = index[j + k] - v0,
          b = index[j + ((k + 1) % 3)] - v0;
        t[a] += bend[b];
        t[b] += bend[a];
        w[a]++;
        w[b]++;
      }
    for (let i = 0; i < n; i++) bend[i] = t[i] / w[i];
  }
  for (let i = 0; i < n; i++) {
    tis[(v0 + i) * 2] = tissue;
    tis[(v0 + i) * 2 + 1] = Math.max(0, Math.min(255, Math.round(128 + 700 * (bend[i] + 0.02))));
  }
  if (!line) return;
  let m = line.length / 3,
    P = (i) => [line[i * 3], line[i * 3 + 1], line[i * 3 + 2]],
    T = [],
    A = [],
    B = [],
    S = [0.01], // not zero: see vAt
    dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2],
    unit = (a) => a.map((x) => x / (Math.hypot(...a) || 1));
  for (let i = 0; i < m; i++) {
    let a = P(Math.max(0, i - 1)),
      b = P(Math.min(m - 1, i + 1)),
      c = P(i),
      t = unit(b.map((x, k) => x - a[k])),
      e = A[i - 1] || (Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]),
      d = dot(e, t);
    T.push(t);
    A.push((e = unit(e.map((x, k) => x - d * t[k]))));
    B.push([t[1] * e[2] - t[2] * e[1], t[2] * e[0] - t[0] * e[2], t[0] * e[1] - t[1] * e[0]]);
    if (i) S.push(S[i - 1] + Math.hypot(...c.map((x, k) => x - line[(i - 1) * 3 + k])));
  }
  for (let v = v0; v < v1; v++) {
    let x = pos[v * 3],
      y = pos[v * 3 + 1],
      z = pos[v * 3 + 2],
      best = Infinity,
      at = 0;
    for (let i = 0, k = 0; i < m; i++, k += 3) {
      let d = (x - line[k]) ** 2 + (y - line[k + 1]) ** 2 + (z - line[k + 2]) ** 2;
      if (d < best) (best = d), (at = i);
    }
    // On the tangent of the nearest point, then between its frame and that of the neighbour it leans to.
    let d = [x - line[at * 3], y - line[at * 3 + 1], z - line[at * 3 + 2]],
      s = dot(d, T[at]),
      o = Math.max(0, Math.min(m - 1, at + Math.sign(s))),
      w = o === at ? 0 : Math.min(0.5, Math.abs(s) / Math.abs(S[o] - S[at])),
      e = [x - line[o * 3], y - line[o * 3 + 1], z - line[o * 3 + 2]];
    org[v * 3] = Math.max(1e-4, S[at] + s);
    org[v * 3 + 1] = dot(d, A[at]) * (1 - w) + dot(e, A[o]) * w;
    org[v * 3 + 2] = dot(d, B[at]) * (1 - w) + dot(e, B[o]) * w;
  }
}
// The two noise textures of these tissues, 48 texels a side, which repeat: slope in the three directions (128: none) and height. a: soft grain, three
// octaves; b: lobules, domes that meet in grooves (distance to the two nearest points of a jittered grid).
export function tissueNoise() {
  let N = 48,
    seed = 7,
    rnd = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296),
    pack = (h) => {
      let out = new Uint8Array(N ** 3 * 4),
        at = (x, y, z) => h[(((z + N) % N) * N + ((y + N) % N)) * N + ((x + N) % N)],
        b = (v) => Math.max(0, Math.min(255, Math.round(v * 255)));
      for (let z = 0, o = 0; z < N; z++)
        for (let y = 0; y < N; y++)
          for (let x = 0; x < N; x++, o += 4) {
            // Slopes in heights per tile, divided by 16: times 8 in the shader, after the 2 of the decoding.
            out[o] = b(0.5 + ((at(x + 1, y, z) - at(x - 1, y, z)) * N) / 32);
            out[o + 1] = b(0.5 + ((at(x, y + 1, z) - at(x, y - 1, z)) * N) / 32);
            out[o + 2] = b(0.5 + ((at(x, y, z + 1) - at(x, y, z - 1)) * N) / 32);
            out[o + 3] = b(at(x, y, z));
          }
      return out;
    },
    soft = new Float32Array(N ** 3);
  for (let [cells, gain] of [[4, 0.55], [8, 0.3], [16, 0.15]]) {
    let g = Float32Array.from({ length: cells ** 3 }, rnd),
      axis = Array.from({ length: N }, (_, i) => {
        let t = (i / N) * cells,
          k = Math.floor(t),
          u = t - k;
        return [k, (k + 1) % cells, u * u * (3 - 2 * u)];
      });
    for (let z = 0, o = 0; z < N; z++)
      for (let y = 0; y < N; y++)
        for (let x = 0; x < N; x++, o++) {
          let [x0, x1, u] = axis[x],
            [y0, y1, v] = axis[y],
            [z0, z1, w] = axis[z],
            row = (Y, Z) => g[(Z * cells + Y) * cells + x0] * (1 - u) + g[(Z * cells + Y) * cells + x1] * u;
          soft[o] += gain * ((row(y0, z0) * (1 - v) + row(y1, z0) * v) * (1 - w) + (row(y0, z1) * (1 - v) + row(y1, z1) * v) * w);
        }
  }
  for (let i = 0; i < soft.length; i++) soft[i] = Math.max(0, Math.min(1, 0.5 + (soft[i] - 0.5) * 1.9));
  let C = 4,
    at = Float32Array.from({ length: C ** 3 * 3 }, () => 0.15 + 0.7 * rnd()),
    dome = new Float32Array(N ** 3),
    mod = (i) => (i + C) % C;
  for (let z = 0, o = 0; z < N; z++)
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++, o++) {
        let [X, Y, Z] = [x, y, z].map((i) => (i / N) * C),
          [i, j, k] = [X, Y, Z].map(Math.floor),
          near = 9,
          next = 9;
        for (let c = -1; c < 2; c++)
          for (let b = -1; b < 2; b++)
            for (let a = -1; a < 2; a++) {
              let q = ((mod(k + c) * C + mod(j + b)) * C + mod(i + a)) * 3,
                d = Math.hypot(i + a + at[q] - X, j + b + at[q + 1] - Y, k + c + at[q + 2] - Z);
              if (d < near) (next = near), (near = d);
              else if (d < next) next = d;
            }
        let e = Math.min(1, (next - near) * 1.7);
        dome[o] = e * (2 - e);
      }
  return { size: N, a: pack(soft), b: pack(dome) };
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
// Loop: far in moteur.c. normal, or vx (packVertices). ranges: first and last vertex, first and last index, and the cube of a structure that
// needs its own.
// The layers of vessels and nerves have a cube of 3 mm: almost everything in them is thinner than that, so they have as few triangles,
// and are drawn so from twice as near. Below 1.5 mm (a pixel, from as far as the cubes serve) a cube saves nothing that shows.
export const FAR_CELL = 0.006,
  FAR_THIN = { arteries: 0.003, veins: 0.003, nervous: 0.003, lymphoid: 0.003 };
export function* farIndex({ pos, normal, vx, index, ranges, size: large = FAR_CELL, least = large === FAR_CELL ? 0.001 : 0.0015 }) {
  let nor = normal || unpackNormals(vx, pos.length / 3),
    far = new Uint32Array(index.length),
    farRanges = [],
    f = 0;
  for (let [v0, v1, i0, i1, cube] of ranges) {
    let part = moteur.farTriangles(pos, nor, index, v0, v1, i0, i1, cube || large, cube || least);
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
// ---- Muscles moved by data/muscles.json (outils/muscles). The field is a set of nodes on the surface, each a place, a normal and a displacement
// (field.n, nine numbers a node, in metres, left side). A vertex takes the mean of the nodes nearer than field.h, by a weight that falls smoothly to
// zero there; the distance counts the normals too (4 mm for a unit), so that the two faces of a thin muscle do not drag each other. Vertices at
// the same place share their normal, or a sharp edge would tear. The same sums as `appliquer` in outils/muscles/corps.py.
function muscleMove({ pos, idx, base, field: { h, n: K }, sg }) {
  const FLAT = 0.004;
  let n = pos.length / 3,
    at = new Map(),
    who = new Uint32Array(n),
    N = [],
    out = pos.slice();
  for (let i = 0; i < n; i++) {
    let k = Math.round(pos[i * 3] * 2e4) + "," + Math.round(pos[i * 3 + 1] * 2e4) + "," + Math.round(pos[i * 3 + 2] * 2e4),
      w = at.get(k);
    if (w === undefined) (at.set(k, (w = N.length / 3)), N.push(0, 0, 0));
    who[i] = w;
  }
  for (let t = 0; t < idx.length; t += 3) {
    let [a, b, c] = [idx[t] - base, idx[t + 1] - base, idx[t + 2] - base],
      e = (p, q, k) => pos[p * 3 + k] - pos[q * 3 + k],
      f = [e(b, a, 0), e(b, a, 1), e(b, a, 2)],
      g = [e(c, a, 0), e(c, a, 1), e(c, a, 2)],
      m = [f[1] * g[2] - f[2] * g[1], f[2] * g[0] - f[0] * g[2], f[0] * g[1] - f[1] * g[0]];
    for (let v of [a, b, c]) for (let k = 0; k < 3; k++) N[who[v] * 3 + k] += m[k];
  }
  // Nodes by cells of side h.
  let cells = new Map(),
    cell = (x) => Math.floor(x / h),
    key = (x, y, z) => (x + 2048) * 16777216 + (y + 2048) * 4096 + (z + 2048);
  for (let j = 0; j < K.length; j += 9) {
    let k = key(cell(K[j]), cell(K[j + 1]), cell(K[j + 2])),
      L = cells.get(k);
    L ? L.push(j) : cells.set(k, [j]);
  }
  for (let i = 0; i < n; i++) {
    let x = pos[i * 3] * sg,
      y = pos[i * 3 + 1],
      z = pos[i * 3 + 2],
      w = who[i] * 3,
      l = Math.hypot(N[w], N[w + 1], N[w + 2]) || 1,
      nx = (N[w] / l) * sg,
      ny = N[w + 1] / l,
      nz = N[w + 2] / l,
      s = 0,
      d = [0, 0, 0],
      [cx, cy, cz] = [cell(x), cell(y), cell(z)];
    for (let a = -1; a < 2; a++)
      for (let b = -1; b < 2; b++)
        for (let c = -1; c < 2; c++)
          for (let j of cells.get(key(cx + a, cy + b, cz + c)) || []) {
            let q =
              Math.hypot(x - K[j], y - K[j + 1], z - K[j + 2], (nx - K[j + 3]) * FLAT, (ny - K[j + 4]) * FLAT, (nz - K[j + 5]) * FLAT) / h;
            if (q >= 1) continue;
            let u = (1 - q) ** 4 * (4 * q + 1);
            s += u;
            for (let k = 0; k < 3; k++) d[k] += u * K[j + 6 + k];
          }
    if (s < 1e-12) continue;
    out[i * 3] += (d[0] / s) * sg;
    out[i * 3 + 1] += d[1] / s;
    out[i * 3 + 2] += d[2] / s;
  }
  return out;
}
export var jobs = {
  fibres,
  tissus: tissueNoise,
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
  // Displacements of data/trajets.json, hors-os.json and nerfs.json (nodes), then of data/vaisseaux-*.json (add: one per vertex), on several structures.
  follow({ list }) {
    return list.map(({ pos, moves, sg, add }) => {
      for (let nodes of moves) moteur.followNodes(pos, 0, pos.length / 3, nodes, sg);
      if (add && add.length !== pos.length) throw new Error("data/vaisseaux-*.json does not match the model");
      if (add) for (let i = 0; i < pos.length; i++) pos[i] += add[i] / 5e4;
      return pos;
    });
  },
  // Displacements of data/muscles.json, on several structures.
  muscles: ({ list }) => list.map(muscleMove),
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
