// Heavy geometry loops of app.js, compiled to moteur.wasm by outils/moteur.mjs and called through moteur.js.
// No library, no allocation: moteur.js lays the arrays out in memory and hands over free space (tmp). Same operations in the same order
// as the JavaScript they replace, in double precision with single precision storage, so the geometry is the same to the last bit
// (outils/geometrie.mjs --compare). No SIMD: Safari only has it since 16.4.
typedef unsigned char u8;
typedef short i16;
typedef int i32;
typedef unsigned int u32;
typedef long long i64;
#define EXPORT(name) __attribute__((export_name(#name)))
#define INF __builtin_inf()
#define floor_ __builtin_floor
#define sqrt_ __builtin_sqrt
#define abs_ __builtin_fabs
static inline double min_(double a, double b) { return a < b ? a : b; }
static inline double max_(double a, double b) { return a > b ? a : b; }
static inline double smooth_(double t) { return t * t * (3 - 2 * t); }
static inline i32 bits_(u32 n) { return 32 - __builtin_clz(n); }

// ---- Assembly of a layer.
// Vertices of one mesh to world space: position by the matrix m (16), unit normal by nm (9) on 16 bits.
EXPORT(place) void place(i32 n, const float *P, const float *N, const double *m, const double *nm, float *p, i16 *o) {
  for (i32 i = 0; i < n * 3; i += 3) {
    double x = P[i], y = P[i + 1], z = P[i + 2], w = 1 / (m[3] * x + m[7] * y + m[11] * z + m[15]);
    p[i] = (float)((m[0] * x + m[4] * y + m[8] * z + m[12]) * w);
    p[i + 1] = (float)((m[1] * x + m[5] * y + m[9] * z + m[13]) * w);
    p[i + 2] = (float)((m[2] * x + m[6] * y + m[10] * z + m[14]) * w);
    x = N[i], y = N[i + 1], z = N[i + 2];
    double a = nm[0] * x + nm[3] * y + nm[6] * z, b = nm[1] * x + nm[4] * y + nm[7] * z, c = nm[2] * x + nm[5] * y + nm[8] * z,
           l = sqrt_(a * a + b * b + c * c), k = 1 / (l ? l : 1);
    o[i] = (i16)(i32)(a * k * 32767);
    o[i + 1] = (i16)(i32)(b * k * 32767);
    o[i + 2] = (i16)(i32)(c * k * 32767);
  }
}

// Math.hypot of V8: scaled by the largest, compensated sum.
static double hypot3(double a, double b, double c) {
  double v[3] = {abs_(a), abs_(b), abs_(c)}, m = max_(max_(v[0], v[1]), v[2]), s = 0, e = 0;
  if (m == 0) return 0;
  for (i32 i = 0; i < 3; i++) {
    double q = v[i] / m, t = q * q - e, u = s + t;
    e = (u - s) - t;
    s = u;
  }
  return sqrt_(s) * m;
}
// See nWeld in app.js. p, o: vertices from v0 on; l: ni indices; tmp: 32 ni + (8 << bits(ni)) bytes, 8-aligned.
EXPORT(weld) void weld(const float *p, i16 *o, const u32 *l, i32 ni, u32 v0, double *tmp) {
  i32 mask = (2 << (bits_(ni) - 1)) * 2 - 1, np = 0;
  double *T = tmp;
  i32 *at = (i32 *)(T + ni * 3), *slot = at + ni, *of;
  for (i32 i = 0; i < ni * 3; i++) T[i] = 0;
  for (i32 i = 0; i <= mask; i++) slot[i] = -1;
  of = slot + mask + 1; // place of each index, found once
  for (i32 j = 0; j < ni; j++) {
    i32 v = (l[j] - v0) * 3;
    union { float f; u32 u; } x = {p[v] + 0.0f}, y = {p[v + 1] + 0.0f}, z = {p[v + 2] + 0.0f};
    u32 h = x.u * 0x9e3779b1u ^ y.u * 0x85ebca6bu ^ z.u * 0xc2b2ae35u;
    for (h = (h ^ (h >> 15)) & mask; slot[h] >= 0; h = (h + 1) & mask) {
      i32 w = at[slot[h]];
      if (p[w] == p[v] && p[w + 1] == p[v + 1] && p[w + 2] == p[v + 2]) break;
    }
    if (slot[h] < 0) at[slot[h] = np++] = v;
    of[j] = slot[h] * 3;
  }
  for (i32 j = 0; j < ni; j += 3) {
    i32 a = (l[j] - v0) * 3, b = (l[j + 1] - v0) * 3, c = (l[j + 2] - v0) * 3;
    double ux = (double)p[b] - p[a], uy = (double)p[b + 1] - p[a + 1], uz = (double)p[b + 2] - p[a + 2], vx = (double)p[c] - p[a],
           vy = (double)p[c + 1] - p[a + 1], vz = (double)p[c + 2] - p[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz,
           nz = ux * vy - uy * vx, g = nx * o[a] + ny * o[a + 1] + nz * o[a + 2] < 0 ? -1 : 1;
    for (i32 k = 0; k < 3; k++) {
      double *t = T + of[j + k];
      t[0] += nx * g;
      t[1] += ny * g;
      t[2] += nz * g;
    }
  }
  for (i32 j = 0; j < ni; j++) {
    i32 v = (l[j] - v0) * 3;
    double *t = T + of[j], h = hypot3(t[0], t[1], t[2]);
    if (h)
      for (i32 k = 0; k < 3; k++) o[v + k] = (i16)(i32)((t[k] / h) * 32767);
  }
}

// ---- Muscle fibres: see fibSt in app.js. t: 4 floats per vertex; tmp: n doubles.
static void cubic(const float *t, i32 n, i32 k, i32 square, double x0, double x1, double *q) {
  double A[16] = {0}, b[4] = {0};
  for (i32 d = 0; d < n; d++) {
    double x = ((t[d * 4] - x0) / (x1 - x0)) * 2 - 1, y = x * x, z = x * x * x, v = t[d * 4 + k];
    if (square) v *= v;
    b[0] += v;
    b[1] += x * v;
    b[2] += y * v;
    b[3] += z * v;
    A[1] += x;
    A[2] += y;
    A[3] += z;
    A[5] += x * x;
    A[6] += x * y;
    A[7] += x * z;
    A[10] += y * y;
    A[11] += y * z;
    A[15] += z * z;
  }
  A[0] = n;
  for (i32 r = 1; r < 4; r++)
    for (i32 c = 0; c < r; c++) A[r * 4 + c] = A[c * 4 + r];
  for (i32 r = 0; r < 4; r++) A[r * 5] += 1e-9 * (A[0] + 1);
  for (i32 c = 0; c < 4; c++) {
    i32 m = c;
    for (i32 r = c + 1; r < 4; r++)
      if (abs_(A[r * 4 + c]) > abs_(A[m * 4 + c])) m = r;
    for (i32 k2 = 0; k2 < 4; k2++) {
      double s = A[c * 4 + k2];
      A[c * 4 + k2] = A[m * 4 + k2];
      A[m * 4 + k2] = s;
    }
    double s = b[c];
    b[c] = b[m];
    b[m] = s;
    for (i32 r = 0; r < 4; r++) {
      if (r == c) continue;
      double g = A[r * 4 + c] / A[c * 5];
      for (i32 k2 = 0; k2 < 4; k2++) A[r * 4 + k2] -= g * A[c * 4 + k2];
      b[r] -= g * b[c];
    }
  }
  for (i32 r = 0; r < 4; r++) q[r] = b[r] / A[r * 5];
}
static inline double cubicAt(const float *t, i32 d, double x0, double x1, const double *q) {
  double x = ((t[d * 4] - x0) / (x1 - x0)) * 2 - 1;
  return q[0] + x * (q[1] + x * (q[2] + x * q[3]));
}
EXPORT(slices) void slices(float *t, i32 n, i32 wide) {
  double x0 = INF, x1 = -INF, q[4];
  for (i32 d = 0; d < n; d++) {
    double x = t[d * 4];
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
  }
  if (!(x1 > x0)) return;
  for (i32 k = 1; k < 3; k++) {
    cubic(t, n, k, 0, x0, x1, q);
    for (i32 d = 0; d < n; d++) t[d * 4 + k] = (float)(t[d * 4 + k] - cubicAt(t, d, x0, x1, q));
    if (k > 1 || !wide) continue;
    double G = 0;
    for (i32 d = 0; d < n; d++) G += (double)t[d * 4 + k] * t[d * 4 + k];
    G = sqrt_(G / n);
    if (!(G > 0)) continue;
    cubic(t, n, k, 1, x0, x1, q);
    for (i32 d = 0; d < n; d++) t[d * 4 + k] = (float)(t[d * 4 + k] * (G / max_(sqrt_(max_(cubicAt(t, d, x0, x1, q), 0)), G / 3)));
  }
}
// Ends of a muscle along each of the na axes A (3 doubles), on one vertex out of `step`: length; 1 if both ends hold vertices; centre of
// each end slice (a fifth of the length); their spread across the axis. out: 10 doubles per axis. O: origin of the abscissae.
EXPORT(ends) void ends(const float *P, i32 n, i32 step, const double *O, const double *A, i32 na, double *out) {
  for (; na--; A += 3, out += 10) {
    double t0 = INF, t1 = -INF, c[2] = {0}, s[2] = {0}, *m = out + 2;
#define ALONG double x = (P[d] - O[0]) * A[0] + (P[d + 1] - O[1]) * A[1] + (P[d + 2] - O[2]) * A[2];
#define SIDE i32 k = x < t0 + L * 0.2 ? 0 : x > t1 - L * 0.2 ? 1 : -1; if (k < 0) continue;
    for (i32 d = 0; d < n * 3; d += step * 3) {
      ALONG
      if (x < t0) t0 = x;
      if (x > t1) t1 = x;
    }
    double L = out[0] = t1 - t0;
    for (i32 k = 1; k < 10; k++) out[k] = 0;
    if (!(L > 0)) continue;
    for (i32 d = 0; d < n * 3; d += step * 3) {
      ALONG SIDE
      c[k]++;
      for (i32 j = 0; j < 3; j++) m[k * 3 + j] += P[d + j];
    }
    if (!c[0] || !c[1]) continue;
    for (i32 j = 0; j < 6; j++) m[j] *= 1 / c[j / 3];
    for (i32 d = 0; d < n * 3; d += step * 3) {
      ALONG SIDE
      double u = P[d] - m[k * 3], v = P[d + 1] - m[k * 3 + 1], w = P[d + 2] - m[k * 3 + 2], h = u * A[0] + v * A[1] + w * A[2];
      s[k] += u * u + v * v + w * w - h * h;
    }
    out[1] = 1;
    out[8] = sqrt_(s[0] / c[0]);
    out[9] = sqrt_(s[1] / c[1]);
  }
}

// ---- Tendon weights: see applyTendonWeights in app.js. The tendon vertices (np places P, chunk C, vertex V) in a grid of 14 mm cells: slot, a
// hash table of the cells (key, start, count), then list, the points by cell in ascending order. tnear: one bit per hash of a cell with a tendon
// in it or next to it, which spares most of the flesh the search. D: distance of the flesh to each of them.
#define R 0.014
typedef struct { i32 key, start, count; } Cell;
static i32 tn, tmask, *tC, *tV, *tlist;
static float *tP, *tD;
static Cell *tcell;
static u32 *tnear, tbits;
static inline u32 tbit(i32 key) { return ((u32)key * 0x9e3779b1u) >> (32 - tbits); }
static i32 tkey(double x, double y, double z) {
  return ((i32)floor_(x / R) + 512) * 1048576 + ((i32)floor_(y / R) + 512) * 1024 + (i32)floor_(z / R) + 512;
}
static Cell *tfind(i32 key) {
  u32 h = ((u32)key * 0x9e3779b1u >> 7) & tmask;
  while (tcell[h].count && tcell[h].key != key) h = (h + 1) & tmask;
  return tcell + h;
}
// tmp: 4 np + (32 << bits(np)) bytes, kept until the next call.
EXPORT(tendons) void tendons(i32 np, float *P, i32 *C, i32 *V, float *D, i32 *tmp) {
  tn = np, tP = P, tC = C, tV = V, tD = D, tlist = tmp;
  tcell = (Cell *)(tmp + np);
  tmask = (2 << (np ? bits_(np) : 0)) - 1;
  for (i32 i = 0; i <= tmask; i++) tcell[i] = (Cell){0, 0, 0};
  for (i32 i = 0; i < np; i++) {
    i32 key = tkey(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
    Cell *c = tfind(key);
    c->key = key;
    c->count++;
  }
  for (i32 i = 0, at = 0; i <= tmask; i++) tcell[i].start = at, at += tcell[i].count;
  for (i32 i = 0; i <= tmask; i++) tcell[i].start += tcell[i].count;
  tnear = (u32 *)(tcell + tmask + 1);
  tbits = 6 + (np ? bits_(np) : 0);
  for (i32 i = 0; i < 1 << (tbits - 5); i++) tnear[i] = 0;
  for (i32 i = 0; i <= tmask; i++)
    if (tcell[i].count)
      for (i32 r = 0; r < 27; r++) {
        u32 b = tbit(tcell[i].key + (r / 9 - 1) * 1048576 + (r / 3 % 3 - 1) * 1024 + r % 3 - 1);
        tnear[b >> 5] |= 1u << (b & 31);
      }
  for (i32 i = np; i--;) tlist[--tfind(tkey(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]))->start] = i;
}
// First round, on the n vertices of a structure of chunk c from v0 on: weight w of the flesh, X = 1 next to the tendon of another structure.
EXPORT(flesh) void flesh(i32 n, const float *P, const u8 *fb, i32 c, i32 v0, float *w, u8 *X) {
  for (i32 j = 0; j < n; j++) {
    w[j] = 0;
    X[j] = 0;
    if (fb[j]) continue;
    double x = P[j * 3], y = P[j * 3 + 1], z = P[j * 3 + 2];
    i32 k = tkey(x, y, z), bs = -1, br = 27;
    if (!(tnear[tbit(k) >> 5] >> (tbit(k) & 31) & 1)) continue;
    double dm = R * R, fx = x - floor_(x / R) * R, fy = y - floor_(y / R) * R,
           fz = z - floor_(z / R) * R;
    // Its own cell first (rank 13 of 27), then the others that can still hold a nearer one; at equal distance the lowest rank wins.
    for (i32 u = -1; u < 27; u++) {
      if (u == 13) continue;
      i32 r = u < 0 ? 13 : u, a = r / 9 - 1, b = r / 3 % 3 - 1, d = r % 3 - 1;
      double ex = a < 0 ? fx : a > 0 ? R - fx : 0, ey = b < 0 ? fy : b > 0 ? R - fy : 0, ez = d < 0 ? fz : d > 0 ? R - fz : 0;
      if (ex * ex + ey * ey + ez * ez > dm + 1e-9) continue;
      Cell *l = tfind(k + a * 1048576 + b * 1024 + d);
      for (i32 i = l->start, e = i + l->count; i < e; i++) {
        i32 id = tlist[i];
        double dx = tP[id * 3] - x, dy = tP[id * 3 + 1] - y, dz = tP[id * 3 + 2] - z, d2 = dx * dx + dy * dy + dz * dz;
        if (d2 < dm || (d2 == dm && bs >= 0 && r < br)) dm = d2, bs = id, br = r;
      }
    }
    if (bs < 0) continue;
    double d = sqrt_(dm);
    w[j] = (float)(0.7 * (1 - smooth_(d / R)));
    if (d < tD[bs]) tD[bs] = (float)d;
    X[j] = tC[bs] != c || tV[bs] < v0 || tV[bs] >= v0 + n;
  }
}
// See twSmooth in app.js. id: for each vertex, the one that stands for its place (0: none welded); tmp: 8 n bytes.
EXPORT(smooth) void smooth(float *w, i32 n, const u32 *I, i32 ni, u32 v0, i32 k, const i32 *id, float *tmp) {
  float *s = tmp, *c = tmp + n;
#define ID(v) (id ? id[(v) - v0] : (i32)((v) - v0))
  for (i32 p = 0; p < k; p++) {
    for (i32 j = 0; j < n * 2; j++) s[j] = 0;
    for (i32 t = 0; t < ni; t += 3) {
      i32 a = ID(I[t]), b = ID(I[t + 1]), d = ID(I[t + 2]);
      s[a] = (float)(s[a] + ((double)w[b] + w[d]));
      s[b] = (float)(s[b] + ((double)w[a] + w[d]));
      s[d] = (float)(s[d] + ((double)w[a] + w[b]));
      c[a] += 2;
      c[b] += 2;
      c[d] += 2;
    }
    for (i32 j = 0; j < n; j++)
      if (c[j]) w[j] = (float)(0.4 * w[j] + (0.6 * s[j]) / c[j]);
  }
}
// Second round: tendon side, smoothing, and the weights A of the structure. dist: distance to the flesh of each fibrous vertex, in order.
// tmp: 32 n + 8 << bits(n) bytes, 8-aligned.
EXPORT(blend) void blend(i32 n, float *w, const u8 *X, const u8 *fb, const float *dist, const float *P, const i16 *N, const u32 *I, i32 ni, u32 v0,
                         float *A, i64 *tmp) {
  i32 nf = 0, any = 0;
  for (i32 j = 0; j < n; j++) {
    if (fb[j]) w[j] = (float)(1 - 0.32 * (1 - smooth_(min_(dist[nf++], R) / R)));
    if (w[j]) any = 1;
  }
  if (!any) return;
  i64 *key = tmp;
  float *w0 = (float *)(key + n), *sm = w0 + n;
  i32 *id = (i32 *)(sm + 2 * n), *slot = id + n, weldIt = nf && nf < n;
  for (i32 j = 0; j < n; j++) w0[j] = w[j];
  if (weldIt) {
    i32 mask = (2 << bits_(n)) - 1;
    for (i32 i = 0; i <= mask; i++) slot[i] = -1;
    for (i32 j = 0; j < n; j++) {
      double o = fb[j] ? 4e-4 / 32767 : 0;
      i64 q = 0;
      for (i32 k = 0; k < 3; k++) q = q * 65536 + (i64)floor_((P[j * 3 + k] - N[j * 3 + k] * o) * 1e4 + 0.5) + 30000;
      key[j] = q;
      u32 h = (u32)((unsigned long long)q * 0x9e3779b97f4a7c15ull >> 40) & mask;
      while (slot[h] >= 0 && key[slot[h]] != q) h = (h + 1) & mask;
      if (slot[h] < 0) id[slot[h] = j] = j;
      else {
        i32 g = id[j] = slot[h];
        if (w[j] > w[g]) w[g] = w[j];
      }
    }
  }
  smooth(w, n, I, ni, v0, 6, weldIt ? id : 0, sm);
  if (weldIt)
    for (i32 j = 0; j < n; j++) w[j] = w[id[j]];
  for (i32 j = 0; j < n; j++)
    A[j] = fb[j] ? (float)min_(w[j], w0[j]) : (float)max_(max_(A[j], w[j]), w0[j] * (X[j] ? 0.75 : 1));
}
#undef R

// ---- Anatomical fixes.
// See p4Move in app.js. K: m nodes of 6 floats.
EXPORT(follow) void follow(float *P, i32 n, const float *K, i32 m, double sg) {
  for (i32 i = 0; i < n * 3; i += 3) {
    double x = P[i] * sg, y = P[i + 1], z = P[i + 2], da = INF, db = INF;
    i32 a = 0, b = -1;
    for (i32 k = 0; k < m; k++) {
      double ey = K[k * 6 + 1] - y;
      if (ey * ey >= db) continue;
      double ex = K[k * 6] - x, ez = K[k * 6 + 2] - z, d = ex * ex + ey * ey + ez * ez;
      if (d < da) b = a, db = da, a = k, da = d;
      else if (d < db) b = k, db = d;
    }
    double wa = 1 / (da + 1e-8), wb = b < 0 ? 0 : 1 / (db + 1e-8), s = wa + wb;
    a *= 6;
    b = b < 0 ? a : b * 6;
    P[i] = (float)(P[i] + (sg * (wa * K[a + 3] + wb * K[b + 3])) / s);
    P[i + 1] = (float)(P[i + 1] + (wa * K[a + 4] + wb * K[b + 4]) / s);
    P[i + 2] = (float)(P[i + 2] + (wa * K[a + 5] + wb * K[b + 5]) / s);
  }
}
// Squared distance d of each of the n points of P to the nearest of the m points of Q.
EXPORT(nearest) void nearest(const float *P, i32 n, const float *Q, i32 m, double *d) {
  for (i32 k = 0; k < n; k++) {
    double x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2], dm = d[k];
    for (i32 j = 0; j < m * 3; j += 3) {
      double dx = Q[j] - x, dy = Q[j + 1] - y, dz = Q[j + 2] - z, d2 = dx * dx + dy * dy + dz * dz;
      if (d2 < dm) dm = d2;
    }
    d[k] = dm;
  }
}
// Cells of side r over n points: the points of cell c are list[start[c]..start[c + 1]], in ascending order; near() writes the up to 27 cells
// around c in x, y, z order (the sums below depend on both orders to the last bit). tmp: 28 n + 4 + 4 << bits(2 n) bytes.
typedef struct { i32 nc, mask, *slot, *cell, *start, *list; double *keys, ny, nz; } Grid;
static i32 gfind(const Grid *g, double key) {
  i32 h = ((u32)(i64)key * 0x9e3779b1u >> 7) & g->mask;
  while (g->slot[h] >= 0 && g->keys[g->slot[h]] != key) h = (h + 1) & g->mask;
  return h;
}
static Grid grid(const float *P, i32 n, double r, double *tmp) {
  Grid g = {0, (1 << bits_(n * 2)) - 1};
  g.keys = tmp;
  g.cell = (i32 *)(tmp + n), g.list = g.cell + n, g.start = g.list + n, g.slot = g.start + n + 1;
  double m[3] = {INF, INF, INF}, M[3] = {-INF, -INF, -INF};
  for (i32 i = 0; i < n * 3; i++) {
    double c = floor_(P[i] / r);
    if (c < m[i % 3]) m[i % 3] = c;
    if (c > M[i % 3]) M[i % 3] = c;
  }
  g.ny = M[1] - m[1] + 3;
  g.nz = M[2] - m[2] + 3;
  for (i32 i = 0; i <= g.mask; i++) g.slot[i] = -1;
  for (i32 i = 0; i <= n; i++) g.start[i] = 0;
  for (i32 k = 0; k < n; k++) {
    double key = ((floor_(P[k * 3] / r) - m[0] + 1) * g.ny + floor_(P[k * 3 + 1] / r) - m[1] + 1) * g.nz + floor_(P[k * 3 + 2] / r) - m[2] + 1;
    i32 h = gfind(&g, key);
    if (g.slot[h] < 0) g.keys[g.slot[h] = g.nc++] = key;
    g.start[(g.cell[k] = g.slot[h]) + 1]++;
  }
  for (i32 c = 0; c < g.nc; c++) g.start[c + 1] += g.start[c];
  for (i32 k = n; k--;) g.list[--g.start[g.cell[k] + 1]] = k;
  // start[c + 1] now holds the beginning of c: shift back.
  for (i32 c = 0; c < g.nc; c++) g.start[c] = g.start[c + 1];
  g.start[g.nc] = n;
  return g;
}
static i32 near(const Grid *g, i32 c, i32 *out) {
  i32 o = 0;
  for (i32 a = -1; a < 2; a++)
    for (i32 b = -1; b < 2; b++)
      for (i32 d = -1; d < 2; d++) {
        i32 i = g->slot[gfind(g, g->keys[c] + (a * g->ny + b) * g->nz + d)];
        if (i >= 0) out[o++] = i;
      }
  return o;
}
static void busy(const Grid *g, const float *v, i32 n, u8 *on) {
  for (i32 i = 0; i < g->nc; i++) on[i] = 0;
  for (i32 k = 0; k < n; k++)
    if (v[k]) on[g->cell[k]] = 1;
}
// One pass of p1Push (app.js): s holds the push each vertex needs, and receives the one it takes. aw: weight near the anchors; rc: size of
// the cross-section; r: reach of the falloff. tmp: the grid + 5 n bytes, 8-aligned.
EXPORT(spread) void spread(const float *P, i32 n, float *s, const float *aw, double rc, double r, double *tmp) {
  float *c = (float *)tmp;
  double *gt = tmp + (n + 1) / 2;
  Grid g = grid(P, n, rc, gt);
  u8 *on = (u8 *)(g.slot + g.mask + 1);
  i32 nb[27];
  double r2 = rc * rc;
  busy(&g, s, n, on);
  for (i32 k = 0; k < n; k++) c[k] = 0;
  for (i32 e = 0; e < g.nc; e++) {
    i32 nn = near(&g, e, nb), live = 0;
    for (i32 u = 0; u < nn; u++)
      if (on[nb[u]]) nb[live++] = nb[u];
    if (!live) continue;
    for (i32 h = g.start[e]; h < g.start[e + 1]; h++) {
      i32 k = g.list[h];
      double x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2], lo = 0, hi = 0;
      for (i32 u = 0; u < live; u++)
        for (i32 q = g.start[nb[u]], q1 = g.start[nb[u] + 1]; q < q1; q++) {
          i32 m = g.list[q];
          double v = s[m];
          if (v >= lo && v <= hi) continue;
          double dx = P[m * 3] - x, dy = P[m * 3 + 1] - y, dz = P[m * 3 + 2] - z;
          if (dx * dx + dy * dy + dz * dz < r2) {
            if (v < lo) lo = v;
            if (v > hi) hi = v;
          }
        }
      c[k] = (float)(lo + hi);
    }
  }
  for (i32 k = 0; k < n; k++) s[k] = 0;
  if (r != rc) {
    g = grid(P, n, r, gt);
    r2 = r * r;
  }
  busy(&g, c, n, on);
  for (i32 e = 0; e < g.nc; e++) {
    i32 nn = near(&g, e, nb), live = 0;
    for (i32 u = 0; u < nn; u++) live |= on[nb[u]];
    if (!live) continue;
    for (i32 h = g.start[e]; h < g.start[e + 1]; h++) {
      i32 k = g.list[h];
      double x = P[k * 3], y = P[k * 3 + 1], z = P[k * 3 + 2], a = 0, t = 0;
      for (i32 u = 0; u < nn; u++)
        for (i32 w = g.start[nb[u]], w1 = g.start[nb[u] + 1]; w < w1; w++) {
          i32 m = g.list[w];
          double dx = P[m * 3] - x, dy = P[m * 3 + 1] - y, dz = P[m * 3 + 2] - z, d2 = dx * dx + dy * dy + dz * dz;
          if (d2 < r2) {
            double q = 1 - d2 / r2;
            q *= q;
            a += q * c[m];
            t += q;
          }
        }
      double v = t ? a / t : 0, q = c[k];
      if (q < 0 && v > q) v = q;
      if (q > 0 && v < q) v = q;
      s[k] = (float)(v * aw[k]);
    }
  }
}

// ---- Triangles of the view from afar (farIndex in calculs.js, which says what for): the vertices of a cube, on one side of the surface,
// are drawn at the place of the one nearest to their mean, and the triangles left without surface go. The order of the sums is part of the
// result. nor: 3 whole numbers per vertex. out: the triangles; returns their number of indices. tmp: 72 n + 4 << bits(2 n) bytes.
EXPORT(far) i32 far(const float *P, const i16 *N, i32 n, const u32 *I, i32 ni, u32 v0, double cell, double least, u32 *out, double *tmp) {
  double *sum = tmp, *near_ = sum + n * 4, volume = 0, area = 0, ox = P[0], oy = P[1], oz = P[2];
  i32 *cells = (i32 *)(near_ + n), *own = cells + n * 3, *next = own + n, *first = next + n, *best = first + n, *heads = best + n, mask = (1 << bits_((u32)n * 2)) - 1, groups = 0, f = 0;
  for (i32 k = 0; k < ni; k += 3) {
    const float *a = P + (I[k] - v0) * 3, *b = P + (I[k + 1] - v0) * 3, *c = P + (I[k + 2] - v0) * 3;
    double ax = a[0] - ox, ay = a[1] - oy, az = a[2] - oz, ux = b[0] - ox - ax, uy = b[1] - oy - ay, uz = b[2] - oz - az, vx = c[0] - ox - ax, vy = c[1] - oy - ay,
      vz = c[2] - oz - az, x = uy * vz - uz * vy, y = uz * vx - ux * vz, z = ux * vy - uy * vx;
    area += sqrt_(x * x + y * y + z * z) / 2;
    volume += (ax * x + ay * y + az * z) / 6;
  }
  double step = max_(least, min_(cell, area ? 6 * abs_(volume) / area : 0));
  for (i32 h = 0; h <= mask; h++) heads[h] = -1;
  for (i32 v = 0; v < n; v++) {
    const float *p = P + v * 3;
    const i16 *m = N + v * 3;
    i32 x = (i32)floor_(p[0] / step), y = (i32)floor_(p[1] / step), z = (i32)floor_(p[2] / step);
    i32 h = (i32)(((u32)x * 73856093u ^ (u32)y * 19349663u ^ (u32)z * 83492791u) & (u32)mask), g = heads[h];
    for (; g >= 0; g = next[g]) {
      const i16 *q = N + first[g] * 3;
      if (cells[g * 3] == x && cells[g * 3 + 1] == y && cells[g * 3 + 2] == z && (double)(q[0] * m[0]) + q[1] * m[1] + q[2] * m[2] >= 0) break;
    }
    if (g < 0) {
      g = groups++;
      next[g] = heads[h];
      heads[h] = g;
      first[g] = v;
      cells[g * 3] = x, cells[g * 3 + 1] = y, cells[g * 3 + 2] = z;
      near_[g] = INF;
      sum[g * 4] = sum[g * 4 + 1] = sum[g * 4 + 2] = sum[g * 4 + 3] = 0;
    }
    own[v] = g;
    for (i32 j = 0; j < 3; j++) sum[g * 4 + j] += p[j];
    sum[g * 4 + 3]++;
  }
  for (i32 g = 0; g < groups; g++)
    for (i32 j = 0; j < 3; j++) sum[g * 4 + j] /= sum[g * 4 + 3];
  for (i32 v = 0; v < n; v++) {
    i32 g = own[v];
    double d = 0;
    for (i32 j = 0; j < 3; j++) {
      double e = P[v * 3 + j] - sum[g * 4 + j];
      d += e * e;
    }
    if (d < near_[g]) near_[g] = d, best[g] = v;
  }
  for (i32 k = 0; k < ni; k += 3) {
    i32 a = own[I[k] - v0], b = own[I[k + 1] - v0], c = own[I[k + 2] - v0];
    if (a == b || b == c || a == c) continue;
    a = best[a], b = best[b], c = best[c];
    // A triangle turned over by the move would be seen from behind, a hole: its order is put right.
    const float *A = P + a * 3, *B = P + b * 3, *C = P + c * 3;
    const i16 *p = N + a * 3, *q = N + b * 3, *r = N + c * 3;
    double ux = (double)B[0] - A[0], uy = (double)B[1] - A[1], uz = (double)B[2] - A[2], vx = (double)C[0] - A[0], vy = (double)C[1] - A[1], vz = (double)C[2] - A[2];
    i32 turned = (uy * vz - uz * vy) * (p[0] + q[0] + r[0]) + (uz * vx - ux * vz) * (p[1] + q[1] + r[1]) + (ux * vy - uy * vx) * (p[2] + q[2] + r[2]) < 0;
    out[f++] = a + v0;
    out[f++] = (turned ? c : b) + v0;
    out[f++] = (turned ? b : c) + v0;
  }
  return f;
}

// ---- Corrections computed beforehand (data/calculs, written by outils/precalcul.mjs, which holds the encoder: any change goes in both).
// Binary range coder with adaptive models. A model is two probabilities of a 0 on 16 bits, one quick and one slow to adapt, averaged.
typedef unsigned short u16;
typedef struct { const u8 *p, *end; u32 range, code; } Rc;
static inline void refill(Rc *r) {
  while (r->range < 1u << 24) {
    r->code = r->code << 8 | (r->p < r->end ? *r->p++ : 0);
    r->range <<= 8;
  }
}
static inline i32 bit(Rc *r, u16 *m) {
  u32 p = ((u32)m[0] + m[1]) >> 5;
  p = p < 1 ? 1 : p > 4095 ? 4095 : p;
  u32 bound = (r->range >> 12) * p;
  i32 b = r->code >= bound;
  if (b) {
    r->code -= bound;
    r->range -= bound;
    m[0] -= m[0] >> 4;
    m[1] -= m[1] >> 7;
  } else {
    r->range = bound;
    m[0] += (65535 - m[0]) >> 4;
    m[1] += (65535 - m[1]) >> 7;
  }
  refill(r);
  return b;
}
static inline i32 plain(Rc *r) {
  r->range >>= 1;
  i32 b = r->code >= r->range;
  if (b) r->code -= r->range;
  refill(r);
  return b;
}
// A number: its bit length (5 bits, a tree of models), the two bits under the first one by models, the rest plain, its sign.
#define SET 105 // models of a set: 32 for the length, 1 for the sign, 3 for each length
static i32 number(Rc *r, u16 *set, i32 sign, i32 *length) {
  i32 k = 1;
  for (i32 i = 0; i < 5; i++) k = k << 1 | bit(r, set + k * 2);
  *length = k -= 32;
  if (!k) return 0;
  u16 *m = set + (33 + (k > 23 ? 23 : k) * 3) * 2;
  i32 v = 1;
  if (k > 1) {
    i32 a = bit(r, m);
    v = v << 1 | a;
    if (k > 2) v = v << 1 | bit(r, m + 2 + a * 2);
    for (i32 i = 3; i < k; i++) v = v << 1 | plain(r);
  }
  return sign && bit(r, set + 64) ? -v : v;
}
// For each vertex, the vertices before it that share an edge: list[start[v]..start[v + 1]].
static void earlier(const u32 *idx, i32 ni, u32 v0, i32 n, i32 *start, i32 *list) {
  for (i32 i = 0; i <= n; i++) start[i] = 0;
  for (i32 pass = 0; pass < 2; pass++) {
    for (i32 t = 0; t < ni; t += 3)
      for (i32 e = 0; e < 3; e++) {
        i32 a = (i32)(idx[t + e] - v0), b = (i32)(idx[t + (e + 1) % 3] - v0);
        if (a == b) continue;
        i32 hi = a > b ? a : b, lo = a > b ? b : a;
        if (pass) list[--start[hi + 1]] = lo;
        else start[hi + 1]++;
      }
    if (!pass)
      for (i32 i = 0; i < n; i++) start[i + 1] += start[i];
  }
  // Filled from the end of each run: start[v + 1] is now where v begins.
  for (i32 i = 0; i < n; i++) start[i] = start[i + 1];
  start[n] = 0;
  i32 total = 0;
  for (i32 t = 0; t < ni; t += 3) total += (idx[t] != idx[t + 1]) + (idx[t + 1] != idx[t + 2]) + (idx[t + 2] != idx[t]);
  start[n] = total;
}
// dim whole numbers per vertex, each told as its distance to the mean of the vertices before it on the mesh.
static void field(Rc *r, u16 *sets, i32 n, i32 dim, const i32 *start, const i32 *list, i32 *d) {
  i32 before[3] = {0, 0, 0};
  for (i32 v = 0; v < n; v++) {
    i32 a = start[v], c = start[v + 1] - a, last = before[dim - 1];
    for (i32 k = 0; k < dim; k++) {
      i32 q = 0, ctx = 8;
      if (c) {
        for (i32 j = 0; j < c; j++) q += d[list[a + j] * dim + k];
        i32 num = q * 2 + c, den = c * 2;
        q = num / den - (num % den < 0);
        ctx = (before[k] + last + 1) >> 1;
        if (ctx > 7) ctx = 7;
      }
      d[v * dim + k] = q + number(r, sets + (k * 9 + ctx) * SET * 2, 1, &last);
      before[k] = last;
    }
  }
}
// One structure. what: 1 moves its vertices (pos), 2 gives its tendon weights (apw), 4 closes triangles, 8 gives the whole mesh (idx from
// v0 = 0, then pos, then nor). sets: models by use (0-2 place, 3 weight, 4 indices, 5 closed triangles, 6-8 normal), 9 sets each. tmp: 16 n + 8 ni + 8 bytes.
EXPORT(patch) void patch(const u8 *p, i32 len, u16 *sets, i32 what, i32 n, i32 ni, u32 v0, double step, u32 *idx, float *pos, float *apw, i16 *nor, i32 *tmp) {
  Rc r = {p, p + len, 0xffffffffu, 0};
  for (i32 i = 0; i < 4; i++) r.code = r.code << 8 | *r.p++;
  i32 *start = tmp, *list = start + n + 1, *d = list + ni, k;
  if (what & 8) {
    u32 top = 0;
    for (i32 i = 0; i < ni; i++) {
      idx[i] = top - (u32)number(&r, sets + (4 * 9 + i % 3) * SET * 2, 0, &k);
      if (idx[i] == top) top++;
    }
    for (i32 i = 0; i < n * 3; i++) pos[i] = 0;
  }
  earlier(idx, ni, v0, n, start, list);
  if (what & 9) {
    field(&r, sets, n, 3, start, list, d);
    for (i32 i = 0; i < n * 3; i++) pos[i] = (float)(pos[i] + d[i] * step);
  }
  if (what & 8) {
    field(&r, sets + 6 * 9 * SET * 2, n, 3, start, list, d);
    for (i32 i = 0; i < n * 3; i++) nor[i] = (i16)(d[i] * 258);
  }
  if (what & 2) {
    field(&r, sets + 3 * 9 * SET * 2, n, 1, start, list, d);
    for (i32 i = 0; i < n; i++) apw[i] = (float)(d[i] / 63.0);
  }
  if (what & 4) {
    u16 *m = sets + 5 * 9 * SET * 2;
    i32 b = 0;
    for (i32 t = 0; t < ni; t += 3)
      if ((b = bit(&r, m + b * 2))) idx[t + 1] = idx[t + 2] = idx[t];
  }
}

// ---- Mesh of a model file (data/modeles, written by outils/modeles.mjs, which holds the encoder: any change goes in both). Same range coder
// and numbers as above. The triangles come as Draco left them, almost always on the last edge of the one before (p1 p2): each is a symbol,
// 0 fan (its third vertex is the one before p1 on the open border, before[]), 1 and 2 a new vertex, 3 a vertex told by its number, 4 three
// vertices told. A vertex is decoded when a triangle first names it: its place from the parallelogram across the edge, the rest from the mean of the edge.
#define M_POS 0 // number sets: 15 for each field, by the lengths of the numbers before
#define M_NOR 15
#define M_REL 30
#define M_VERT 45 // a vertex told, then the three of a lone triangle, after another one (+3) or not
#define M_BITS 52 // plain models: 25 trees of 8 for the symbol by the two before, 1 for the side of the edge, 2 for a place told again
typedef struct {
  Rc r;
  u16 *sets;
  i32 *P, *N, *before, *after, dims, relief, lengths[8], again, next;
  u8 *R, *seen;
} Mesh;
static inline i32 told(Mesh *m, i32 set, i32 *last, i32 carry) {
  i32 ctx = *last + carry;
  return number(&m->r, m->sets + (set + (ctx > 14 ? 14 : ctx)) * SET * 2, 1, last);
}
// a, b: the edge, or -1; c: the vertex across it, or -1.
static void vertex(Mesh *m, i32 v, i32 a, i32 b, i32 c) {
  i32 *p = m->P + v * 3, *q = m->N + v * m->dims, *l = m->lengths, k;
  m->seen[v] = 1;
  m->again = bit(&m->r, m->sets + (M_BITS * SET + 201 + m->again) * 2);
  if (m->again) p[0] = p[-3], p[1] = p[-2], p[2] = p[-1];
  else
    for (k = 0; k < 3; k++) {
      i32 g = a < 0 ? (v ? p[k - 3] : 0) : c < 0 ? m->P[a * 3 + k] : m->P[a * 3 + k] + m->P[b * 3 + k] - m->P[c * 3 + k];
      p[k] = g + told(m, M_POS, l + k, l[k ? k - 1 : 2]);
    }
  l += 3;
  for (k = 0; k < m->dims; k++) {
    i32 g = a < 0 ? (v ? q[k - m->dims] : 0) : (m->N[a * m->dims + k] + m->N[b * m->dims + k]) >> 1;
    q[k] = g + told(m, M_NOR, l + k, l[k ? k - 1 : m->dims - 1]);
  }
  l += 3;
  if (m->relief)
    for (k = 0; k < 2; k++) {
      i32 g = a < 0 ? 0 : (m->R[a * 2 + k] + m->R[b * 2 + k]) >> 1;
      m->R[v * 2 + k] = (u8)(g + told(m, M_REL, l + k, l[1 - k]));
    }
}
static inline i32 named(Mesh *m, i32 set) {
  i32 k;
  return m->next - number(&m->r, m->sets + set * SET * 2, 1, &k);
}
// what: 1 normals as octahedral coordinates (2 numbers), 2 two bytes of relief, 4 normals as glTF bytes (a 127th each). f: origin of the places (3) and their step, the same for the
// normals (octahedral: the step alone). tmp: 36 n + 8 bytes.
EXPORT(mesh) void mesh(const u8 *p, i32 len, u16 *sets, i32 what, i32 n, i32 ni, const float *f, u32 *idx, float *pos, float *nor, u8 *rel, i32 *tmp) {
  Mesh m = {{p, p + len, 0xffffffffu, 0}, sets, tmp, tmp + n * 3, tmp + n * 6, tmp + n * 7, what & 1 ? 2 : 3, what & 2, {0}, 0, 0, rel, (u8 *)(tmp + n * 8)};
  for (i32 i = 0; i < 4; i++) m.r.code = m.r.code << 8 | *m.r.p++;
  for (i32 i = 0; i < n * 6; i++) tmp[i] = 0;
  for (i32 i = 0; i < n; i++) m.before[i] = m.after[i] = -1, m.seen[i] = 0;
  i32 t[3] = {-1, -1, -1}, s1 = 0, s2 = 0;
  u16 *trees = sets + M_BITS * SET * 2;
  for (i32 i = 0; i < ni; i += 3) {
    u16 *tree = trees + (s1 * 5 + s2) * 16;
    i32 s = 1;
    for (i32 k = 0; k < 3; k++) s = s << 1 | bit(&m.r, tree + s * 2);
    s -= 8;
    s2 = s1, s1 = s;
    if (s == 4) {
      i32 lone = s2 == 4 ? 3 : 0;
      for (i32 k = 0; k < 3; k++) {
        t[k] = named(&m, M_VERT + 1 + lone + k);
        if (t[k] >= n || t[k] < 0) return; // a damaged file
        if (!m.seen[t[k]]) vertex(&m, t[k], k ? t[0] : -1, k ? t[k - 1] : -1, -1);
        if (t[k] >= m.next) m.next = t[k] + 1;
      }
    } else {
      i32 p0 = t[0], p1 = t[1], p2 = t[2], middle = s == 0 || s == 2, x = m.next;
      if (s == 3) middle = bit(&m.r, trees + 200 * 2), x = named(&m, M_VERT);
      else if (!s) x = m.before[p1];
      if (x >= n || x < 0) return;
      if (!m.seen[x]) vertex(&m, x, p1, p2, p0);
      if (x >= m.next) m.next = x + 1;
      if (middle) t[0] = p1, t[1] = x, t[2] = p2;
      else t[0] = p2, t[1] = p1, t[2] = x;
    }
    // The open border: before[v] and after[v], the vertices next to v along it.
    i32 open = 0;
    for (i32 k = 0; k < 3; k++) {
      i32 u = t[k], w = t[(k + 1) % 3];
      idx[i + k] = u;
      if (m.after[w] == u) {
        m.after[w] = -1;
        if (m.before[u] == w) m.before[u] = -1;
      } else open |= 1 << k;
    }
    for (i32 k = 0; k < 3; k++)
      if (open >> k & 1) m.after[t[k]] = t[(k + 1) % 3], m.before[t[(k + 1) % 3]] = t[k];
  }
  for (i32 v = 0; v < n; v++)
    if (!m.seen[v]) vertex(&m, v, -1, -1, -1);
  for (i32 i = 0; i < n * 3; i++) pos[i] = (float)m.P[i] * f[3] + f[i % 3];
  if (what & 1)
    for (i32 v = 0; v < n; v++) {
      float y = (float)m.N[v * 2] * f[7] - 1, z = (float)m.N[v * 2 + 1] * f[7] - 1, x = 1 - (float)abs_(y) - (float)abs_(z), o = x < 0 ? -x : 0;
      y += y < 0 ? o : -o;
      z += z < 0 ? o : -o;
      float l = x * x + y * y + z * z, d = l < 1e-6f ? 0 : 1 / (float)sqrt_(l);
      nor[v * 3] = x * d, nor[v * 3 + 1] = y * d, nor[v * 3 + 2] = z * d;
    }
  else if (what & 4)
    for (i32 i = 0; i < n * 3; i++) nor[i] = (float)m.N[i] / 127;
  else
    for (i32 i = 0; i < n * 3; i++) nor[i] = (float)m.N[i] * f[7] + f[4 + i % 3];
}

// ---- What can be seen from a place (visibles.js says what for). The structures that hide (role 2: opaque, 4: also from behind) are drawn in a small image
// of depths, then every structure asked for (role 1) is looked for behind it: out is 1 as soon as one of its vertices may be seen, 2 when none is
// in the picture, 0 when all are hidden; + 4 for a structure that has SEEN_OWN pixels of the image: these alone hide enough. No pixel is asked of a thin nerve: its vertices are enough. They are asked by groups of SEEN_GROUP first
// (g: sphere around each group), and most groups are answered at once.
// The answer holds while the eye moves by less than `move` metres. What lies at depth z is hidden from all these places if every surface around it, in
// the picture, is nearer than it, as far as the line of sight slides before it comes out in front of them: move * focal * (1 / near - 1 / z) pixels.
// SEEN_STEPS squares are tried, of 1, 2, 4, 8, 16 pixels on each side. m: rows x, y, z of the camera, already in pixels, so that a point is at (x / z, y / z).
// slack: metres the simplified surfaces may be off. S: SEEN_STEPS * 2 + 3 images of W * H floats. xyz: 3 floats for each vertex of the largest structure, or n numbers.
#define SEEN_STEPS 5
#define SEEN_GROUP 32
#define SEEN_OWN 1
typedef struct { const float *p, *g; const u16 *t; i32 nv, ni; float x, y, z, r; } Body; // vertices, their groups, triangles, sphere around
typedef struct { const float *m, *S; i32 W, H; float slide, slack, focal; } Look;
static inline float least_(float a, float b) { return a < b ? a : b; }
static inline float most_(float a, float b) { return a > b ? a : b; }
static const float SEEN_NEAR = 0.004f;
// Smallest (or largest) of the pixels at -r, 0 and r, along the rows then the columns.
static void widen(const float *from, float *to, float *mid, i32 W, i32 H, i32 r, i32 most) {
  for (i32 y = 0; y < H; y++) {
    const float *a = from + y * W;
    float *b = mid + y * W;
    for (i32 x = 0; x < W; x++) {
      float p = a[x < r ? 0 : x - r], q = a[x], s = a[x + r >= W ? W - 1 : x + r];
      b[x] = most ? most_(most_(p, q), s) : least_(least_(p, q), s);
    }
  }
  for (i32 y = 0; y < H; y++) {
    const float *p = mid + (y < r ? 0 : y - r) * W, *q = mid + y * W, *s = mid + (y + r >= H ? H - 1 : y + r) * W;
    float *b = to + y * W;
    if (most) for (i32 x = 0; x < W; x++) b[x] = most_(most_(p[x], q[x]), s[x]);
    else for (i32 x = 0; x < W; x++) b[x] = least_(least_(p[x], q[x]), s[x]);
  }
}
// A sphere (r = 0: a vertex): 0 hidden, 1 may be seen, 2 out of the picture.
static inline i32 looked(const Look *l, const float *p, float r) {
  const float *m = l->m;
  float z = m[8] * p[0] + m[9] * p[1] + m[10] * p[2] + m[11];
  if (z < SEEN_NEAR - r) return 2;
  if (z - r < SEEN_NEAR) return 1;
  float w = 1 / z, x = (m[0] * p[0] + m[1] * p[1] + m[2] * p[2] + m[3]) * w, y = (m[4] * p[0] + m[5] * p[1] + m[6] * p[2] + m[7]) * w, wide = r > 0 ? r * l->focal / (z - r) * 1.2f : 0;
  if (!(x + wide >= 0 && y + wide >= 0 && x - wide < l->W && y - wide < l->H)) return 2;
  if (!(x >= 0 && y >= 0 && x < l->W && y < l->H)) return 1;
  i32 at = (i32)y * l->W + (i32)x, size = l->W * l->H;
  float in = z - r - l->slack, far = 1 / (z + r);
  const float *F = l->S;
  for (i32 j = 0; j < SEEN_STEPS; j++, F += 2 * size) {
    if (F[at] * in <= 1) return 1; // something farther, or nothing, in this square: in the larger ones too
    if ((1 << j) >= 1 + wide + l->slide * (F[at + size] - far)) return 0;
  }
  return 1;
}
EXPORT(seen) void seen(i32 n, const Body *B, const u8 *role, const float *m, i32 W, i32 H, float move, float slack, float focal, u8 *out, float *S, float *xyz) {
  i32 size = W * H;
  float *Z = S + size * SEEN_STEPS * 2; // 1 / depth, 0 where there is nothing
  i32 *own = (i32 *)(Z + size * 2); // whose pixel it is
  Look look = {m, S, W, H, move * focal, slack, focal};
  for (i32 k = 0; k < size; k++) Z[k] = 0;
  for (i32 b = 0; b < n; b++) {
    out[b] = 0;
    if (!role[b]) continue;
    const Body *s = B + b;
    float side = most_(focal, W) * 1.2f, x = m[0] * s->x + m[1] * s->y + m[2] * s->z + m[3], y = m[4] * s->x + m[5] * s->y + m[6] * s->z + m[7], z = m[8] * s->x + m[9] * s->y + m[10] * s->z + m[11], up = most_(focal, H) * 1.2f;
    if (z < -s->r || x < -s->r * side || y < -s->r * up || x - z * W > s->r * side || y - z * H > s->r * up) out[b] = 2;
    if (out[b] || !(role[b] & 2)) continue;
    const float *p = s->p;
    for (i32 v = 0; v < s->nv * 3; v += 3) {
      float d = m[8] * p[v] + m[9] * p[v + 1] + m[10] * p[v + 2] + m[11], w = d > SEEN_NEAR ? 1 / d : 0;
      xyz[v] = (m[0] * p[v] + m[1] * p[v + 1] + m[2] * p[v + 2] + m[3]) * w;
      xyz[v + 1] = (m[4] * p[v] + m[5] * p[v + 1] + m[6] * p[v + 2] + m[7]) * w;
      xyz[v + 2] = w;
    }
    const u16 *t = s->t;
    for (i32 k = 0; k < s->ni; k += 3) {
      const float *a = xyz + t[k] * 3, *c = xyz + t[k + 1] * 3, *e = xyz + t[k + 2] * 3;
      float x0 = a[0], y0 = a[1], x1 = c[0], y1 = c[1], x2 = e[0], y2 = e[1], area = (x1 - x0) * (y2 - y0) - (x2 - x0) * (y1 - y0);
      if (!a[2] || !c[2] || !e[2] || area == 0 || (area < 0 && !(role[b] & 4))) continue;
      float lx = least_(least_(x0, x1), x2), hx = most_(most_(x0, x1), x2), ly = least_(least_(y0, y1), y2), hy = most_(most_(y0, y1), y2);
      if (!(hx > 0 && hy > 0 && lx < W && ly < H)) continue;
      // Pixels whose centre is inside. The numbers are small: the casts are safe.
      i32 X0 = lx > 0.5f ? (i32)(lx + 0.5f) : 0, X1 = hx < W - 0.5f ? (i32)(hx + 0.5f) - 1 : W - 1, Y0 = ly > 0.5f ? (i32)(ly + 0.5f) : 0, Y1 = hy < H - 0.5f ? (i32)(hy + 0.5f) - 1 : H - 1;
      if (X0 > X1 || Y0 > Y1) continue;
      float g = 1 / area, ax = (y1 - y2) * g, ay = (x2 - x1) * g, bx = (y2 - y0) * g, by = (x0 - x2) * g, px = X0 + 0.5f, py = Y0 + 0.5f;
      float ra = (px - x2) * ax + (py - y2) * ay, rb = (px - x2) * bx + (py - y2) * by, dx = ax * (a[2] - e[2]) + bx * (c[2] - e[2]);
      for (i32 Y = Y0; Y <= Y1; Y++, ra += ay, rb += by) {
        float u = ra, v = rb, d = e[2] + ra * (a[2] - e[2]) + rb * (c[2] - e[2]), *row = Z + Y * W;
        for (i32 X = X0; X <= X1; X++, u += ax, v += bx, d += dx)
          if (u >= -1e-4f && v >= -1e-4f && u + v <= 1.0001f && d > row[X]) row[X] = d, own[Y * W + X] = b;
      }
    }
  }
  for (i32 j = 0; j < SEEN_STEPS; j++) { // farthest then nearest surface in each square
    i32 r = j ? 1 << (j - 1) : 1;
    widen(j ? S + (j - 1) * 2 * size : Z, S + j * 2 * size, Z + size, W, H, r, 0);
    widen(j ? S + (j * 2 - 1) * size : Z, S + (j * 2 + 1) * size, Z + size, W, H, r, 1);
  }
  for (i32 b = 0; b < n; b++) {
    if (out[b] || !(role[b] & 1)) continue;
    const Body *s = B + b;
    i32 found = looked(&look, &s->x, s->r);
    if (found) {
      found = 2;
      for (i32 v = 0; v < s->nv && found != 1; v += SEEN_GROUP) {
        const float *g = s->g + v / SEEN_GROUP * 4, *p = s->p + v * 3, *end = s->p + (v + SEEN_GROUP < s->nv ? v + SEEN_GROUP : s->nv) * 3;
        i32 a = looked(&look, g, g[3]);
        if (a == 2) continue;
        if (a) for (a = 2; p < end && a != 1; p += 3) {
          i32 q = looked(&look, p, 0);
          if (q != 2) a = q;
        }
        if (a != 2) found = a;
      }
    }
    out[b] = found;
  }
  i32 *many = (i32 *)xyz;
  for (i32 b = 0; b < n; b++) many[b] = 0;
  for (i32 k = 0; k < size; k++)
    if (Z[k] > 0 && ++many[own[k]] == SEEN_OWN) out[own[k]] |= 4;
}
