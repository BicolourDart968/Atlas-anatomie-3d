import { ys as MathUtils, yt as Matrix4, C as Vector3 } from "../../vendor/three.bundle.js";
import { atlasIndex, layers, names, structById } from "../coeur/etat.js";
import { motion } from "../coeur/modes.js";
import { unionBoxes } from "../rendu/camera.js";
import { fAt } from "../geometrie/corrections.js";
import { groupMembers } from "../explorer/groupes.js";
import { MV_FRAMES } from "../rendu/deformations.js";
import { motionAxis, motionEnd, motionLandmark, motionMatrix, muscleEnds, mvM, mvV } from "./mouvement-calcul.js";

// ---- Motion segments: movements of mouvements.json with "segments", where several pieces turn, each about its own axis and hung on
// another (parent; by default the one before, 0 = the part that stays). Uses: a finger (three phalanges), the spine (each vertebra
// takes a share, facteur), pronation (torsion: the twist is spread along the forearm), the scapula under the humerus, the mandible
// (glisse: a slide in metres at full amplitude; debut: the angle at which a piece starts). A segment without bones only carries the
// next one: two rotations at one joint, as the humerus that turns outwards while it rises.
// A joint is cut into steps of at most 30 degrees, each a frame of mvM, so that a vertex halfway follows the arc instead of the chord
// (no candy-wrapper twist, no tendon cutting the corner). The weights come from the distance to the bones of each segment (inverse
// cube: a higher power tears the muscles that hang far between two bones, a lower one lets a finger drag its neighbours): flesh on a
// bone follows it, flesh between two bones is shared, and two muscles side by side move alike, which keeps them from tearing or
// crossing. A vertex is a position along the chain (0 = fixed, then each frame in turn), blended between the two frames around it.
var MV_STEP = 30,
  // Within about this distance the bones lead; beyond it, in a twist, flesh follows the height along the axis.
  MV_TWIST_REACH = 0.006,
  // In a chain, moving bones with less than this share of the weight do not move the flesh at all (nor do still bones hold it back): the
  // place along the chain multiplies small shares, and a folding finger drew spikes out of the sheath of the next one.
  MV_EDGE = 0.15;
// Structures named by a list of "os": ids, a list of data.listes, or a bone group (without the right side unless bilateral).
function motionBones(mv, os) {
  let all = os || (mv.segments ? mv.segments.flatMap((s) => s.os) : mv.os);
  return all.flatMap((id) => {
    let s = structById.get(id);
    if (s) return [s];
    if (motion.lists && motion.lists[id]) return motionBones(mv, motion.lists[id]).filter((x) => x.side !== 2 || mv.bilateral);
    let g = atlasIndex.groups.findIndex((x) => names[x[0]][0] === id);
    return g < 0 ? [] : groupMembers(g).filter((x) => layers[x.sys].key === "skeletal" && (x.side !== 2 || mv.bilateral));
  });
}
// [null, {bones, ax, k, start, glide, twist, parent, steps, first}…]: first = its first frame. The plain format (os, axe, and a
// secondaire such as the patella) gives one or two segments of one step, both hung on the fixed part.
function motionSegments(mv) {
  let top = Math.max(...mv.amplitude.map(Math.abs)),
    sec = mv.secondaire,
    defs = mv.segments || [{ os: mv.os, axe: mv.axe }],
    segs = [null];
  defs.forEach((d, i) => {
    segs.push({
      bones: new Set(motionBones(mv, d.os).filter((s) => s.meshes.length)),
      ax: motionAxis(d.axe),
      k: d.facteur ?? 1,
      start: d.debut || 0,
      glide: d.glisse && new Vector3().fromArray(d.glisse),
      ends: d.axe.de && [d.axe.de, d.axe.a].map((p) => new Vector3().fromArray(Array.isArray(p) ? p : motionLandmark(p).p)),
      twist: d.torsion,
      flesh: d.chair,
      direct: d.direct,
      parent: d.parent ?? i,
      top,
      M: new Matrix4(),
    });
  });
  if (sec) {
    let { o, d } = segs[1].ax,
      bones = new Set(motionBones(mv, sec.os));
    bones.forEach((s) => segs[1].bones.delete(s));
    segs.push({ ...segs[1], bones, ax: { o: o.clone().add(new Vector3().fromArray(sec.decalage || [0, 0, 0])), d }, k: sec.facteur, M: new Matrix4() });
  }
  for (let step = MV_STEP, n = 1e9; n > MV_FRAMES; step *= 1.2) {
    n = 1;
    for (let s of segs.slice(1)) {
      s.first = n;
      s.steps = mv.segments ? Math.max(1, Math.ceil((Math.abs(s.k) * (top - s.start)) / step)) : 1;
      n += s.steps;
    }
  }
  return segs;
}
// Frames of the movement at an angle, 3 rows of 4 each, into F.
function motionPose(b, deg, F) {
  F.fill(0);
  F[0] = F[5] = F[10] = 1;
  for (let s of b.segs) {
    if (!s) continue;
    let x = Math.max(0, Math.abs(deg) - s.start);
    for (let n = 1; n <= s.steps; n++) {
      motionMatrix(s.ax, (Math.sign(deg) * s.k * x * n) / s.steps, mvM);
      let e = mvM.elements;
      if (s.glide) s.glide.toArray().forEach((g, j) => (e[12 + j] += (g * x * n) / s.steps / (s.top - s.start)));
      if (s.parent) mvM.premultiply(b.segs[s.parent].M);
      for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) F[(s.first + n - 1) * 12 + r * 4 + c] = e[c * 4 + r];
    }
    s.M.copy(mvM);
  }
  return F;
}
// Point p blended between frames i and j of F (what the vertex shader does).
function motionAt(F, p, i, j, w, out) {
  let { x, y, z } = p,
    q = (r) => {
      let a = i * 12 + r * 4,
        c = j * 12 + r * 4;
      return (1 - w) * (F[a] * x + F[a + 1] * y + F[a + 2] * z + F[a + 3]) + w * (F[c] * x + F[c + 1] * y + F[c + 2] * z + F[c + 3]);
    };
  return out.set(q(0), q(1), q(2));
}
// The frame of a structure that moves as one piece, -1 when it bends.
function motionRigid(st, A) {
  if (!A) return 0;
  let at = (v) => (A[v * 4] === 0 ? A[v * 4 + 2] : A[v * 4] === 255 ? A[v * 4 + 3] : -1),
    f = at(st.v0);
  for (let v = st.v0 + 1; f >= 0 && v < st.v1; v++) if (at(v) !== f) f = -1;
  return f;
}
// Nearest-vertex search in the bones of a list (kd-tree over a copy of their vertices, median splits in place). Returns the squared
// distance to (x, y, z), or max when nothing is nearer. One vertex is kept per cell of 2 mm.
function boneTree(list) {
  let P = new Float32Array(list.reduce((n, s) => n + s.v1 - s.v0, 0) * 3),
    box = unionBoxes(list),
    cell = 0.002,
    seen = new Set(),
    o = 0,
    swap = (i, j) => {
      for (let k = 0; k < 3; k++) [P[i * 3 + k], P[j * 3 + k]] = [P[j * 3 + k], P[i * 3 + k]];
    },
    split = (l, r, a) => {
      if (r - l < 8) return;
      let m = (l + r) >> 1;
      for (let lo = l, hi = r - 1; lo < hi; ) {
        let p = P[((lo + hi) >> 1) * 3 + a],
          i = lo,
          j = hi;
        while (i <= j) {
          while (P[i * 3 + a] < p) i++;
          while (P[j * 3 + a] > p) j--;
          if (i <= j) swap(i++, j--);
        }
        if (m <= j) hi = j;
        else if (m >= i) lo = i;
        else break;
      }
      split(l, m, (a + 1) % 3);
      split(m + 1, r, (a + 1) % 3);
    },
    q = [0, 0, 0],
    best = 0,
    test = (k) => {
      let d = (P[k * 3] - q[0]) ** 2 + (P[k * 3 + 1] - q[1]) ** 2 + (P[k * 3 + 2] - q[2]) ** 2;
      if (d < best) best = d;
    },
    find = (l, r, a) => {
      if (r - l < 8) {
        for (let k = l; k < r; k++) test(k);
        return;
      }
      let m = (l + r) >> 1,
        d = q[a] - P[m * 3 + a],
        c = (a + 1) % 3;
      test(m);
      if (d < 0) find(l, m, c);
      else find(m + 1, r, c);
      if (d * d < best) d < 0 ? find(m + 1, r, c) : find(l, m, c);
    };
  for (let s of list)
    for (let v = s.v0 * 3, A = s.chunk.pos; v < s.v1 * 3; v += 3) {
      let k = (Math.floor((A[v] + 2) / cell) * 8192 + Math.floor((A[v + 1] + 2) / cell)) * 8192 + Math.floor((A[v + 2] + 2) / cell);
      if (seen.has(k)) continue;
      seen.add(k);
      for (let j = 0; j < 3; j++) P[o++] = A[v + j];
    }
  split(0, o / 3, 0);
  return (x, y, z, max) => {
    q[0] = x;
    q[1] = y;
    q[2] = z;
    best = max;
    if (box.distanceToPoint(mvV.set(x, y, z)) ** 2 < max) find(0, o / 3, 0);
    return best;
  };
}
// Structures named by ids, lists or groups: the flesh that rides one segment (chair) or stays with the body (fixes).
var motionNamed = (list = []) =>
  list.flatMap((id) => {
    if (structById.get(id)) return [structById.get(id)];
    if (motion.lists && motion.lists[id]) return motionNamed(motion.lists[id]);
    return groupMembers(atlasIndex.groups.findIndex((g) => names[g[0]][0] === id)) || [];
  });
// Returns (structure, array) => writes weight and frames of its vertices into the array of its chunk.
// Distances alone mislead where a moving bone glides over still ones, as the scapula over the ribs. chair and fixes settle the muscles
// that belong to one side. direct, on a segment, adds a chain that skips its parents, for the flesh nearer to the still bones than to
// those parents: through the frame of the clavicle, turned about the sternum, the flesh behind the ribs swung 5 cm aside.
// tendus: muscles that touch only their two ends (sternocleidomastoid): each point goes from the body to the last segment by its place
// between the ends, not by the vertebrae it passes. The half turn between C1 and C2 folded it in two.
function motionSkin(segs, bones, keep, still, taut = []) {
  let moving = segs.slice(1),
    box = unionBoxes(moving.flatMap((s) => [...s.bones])).expandByScalar(0.1),
    bends = (s) => layers[s.sys].key === "muscular" && s.box.intersectsBox(box),
    // The still bones all along the muscles that bend, not only near the joint: without its humerus, brachioradialis followed a finger.
    near = unionBoxes([...keep].filter(bends)).expandByScalar(0.03),
    owner = new Map();
  moving.forEach((s, i) => s.bones.forEach((b) => owner.set(b, i + 1)));
  let rides = new Map([...owner, ...motionNamed(still).map((s) => [s, 0]), ...moving.flatMap((s, i) => motionNamed(s.flesh).map((x) => [x, i + 1]))]);
  let trees = [boneTree(bones.filter((s) => !owner.has(s) && s.box.intersectsBox(near))), ...moving.map((s) => boneTree([...s.bones]))],
    // One chain per last segment: the frames from the fixed part to it, and the place of each segment in them.
    chains = moving
      .map((s, i) => i + 1)
      .filter((i) => !moving.some((s) => s.parent === i))
      .flatMap((i) => {
        // The segments from the body to i; from the direct one on, with those before it in skip.
        let up = [];
        for (let j = i; j; j = segs[j].parent) up.unshift(j);
        let line = (cut) => {
          let ids = up.slice(cut),
            frames = [0],
            place = new Map();
          for (let j of ids) {
            for (let n = cut && j === ids[0] ? segs[j].steps - 1 : 0; n < segs[j].steps; n++) frames.push(segs[j].first + n);
            place.set(j, frames.length - 1);
          }
          return { ids, frames, place, skip: up.slice(0, cut) };
        };
        let cut = up.findIndex((j) => segs[j].direct);
        return cut > 0 ? [line(0), line(cut)] : [line(0)];
      }),
    D = new Float64Array(segs.length),
    W = new Float64Array(segs.length),
    p = new Vector3(),
    q = new Vector3(),
    dir = new Vector3(),
    last = 0,
    min = 1e9,
    pos = 0,
    chain = chains[0],
    // Place of a point along the chain: sets pos and chain.
    field = (x, y, z) => {
      // The nearest bone of the point before bounds the search: it is at most one step further.
      min = (Math.sqrt(min) + q.set(x, y, z).distanceTo(p) + 1e-5) ** 2;
      p.copy(q);
      min = trees[last](x, y, z, min);
      D.fill(Infinity);
      D[last] = min;
      // Beyond 6 times the nearest distance a segment weighs less than 1/200: the search stops there.
      for (let i = 0; i < trees.length; i++)
        if (i !== last) {
          let d = trees[i](x, y, z, min * 36);
          if (d < min * 36) D[i] = d;
          if (d < min) [min, last] = [d, i];
        }
      for (let i = 0; i < D.length; i++) W[i] = 1 / (D[i] + 1e-6) ** 1.5;
      if (chains.length > 1) {
        let most = -1;
        for (let k of chains) {
          let s = k.ids.reduce((a, j) => a + W[j], 0),
            w = k.skip.reduce((a, j) => a + W[j], 0);
          // The chain that skips segments wins over the full one where they weigh less than what is at both its ends.
          if (k.skip.length) s = w < Math.min(s, W[0]) ? (s + w) * 1.0001 : -1;
          if (s > most) [most, chain] = [s, k];
        }
      }
      let sum = 0,
        fixed = W[0],
        edge = chain.ids.length > 1 ? MV_EDGE : 0;
      pos = 0;
      for (let j of chain.ids) {
        let { twist, ends, steps } = segs[j];
        if (twist) {
          // t: height along the axis. Each bone leads near its own joint only: the ulna at the elbow, the radius at the wrist.
          dir.copy(ends[1]).sub(ends[0]);
          let t = Math.min(1, Math.max(0, q.sub(ends[0]).dot(dir) / dir.lengthSq())),
            a = 1 / MV_TWIST_REACH ** 3;
          sum += a;
          pos += a * (chain.place.get(j) - steps * (1 - t));
          fixed *= 1 - t;
          W[j] *= t;
          edge = 0;
        }
        sum += W[j];
        pos += W[j] * chain.place.get(j);
      }
      // Mean place among the moving bones, times their share against the still ones.
      let share = sum / (sum + fixed);
      pos = sum && (pos / sum) * Math.min(1, Math.max(0, (share - edge) / (1 - 2 * edge)));
    },
    // Dense meshes read the field on a grid instead (its nodes computed once, linear in between), a tenth of the smallest segment wide.
    cell = Math.min(0.008, Math.max(0.0025, Math.min(...moving.filter((s) => s.bones.size).map((s) => unionBoxes([...s.bones]).getSize(q).length())) / 10)),
    nodes = new Map(),
    key = (i, j, k) => (i * 8192 + j) * 8192 + k,
    onGrid = (x, y, z) => {
      let g = [x, y, z].map((a) => (a + 2) / cell),
        [i, j, k] = g.map(Math.floor),
        [a, b, c] = [g[0] - i, g[1] - j, g[2] - k],
        sum = 0,
        same = null;
      for (let h = 0; h < 8; h++) {
        let [u, v, w] = [h & 1, (h >> 1) & 1, h >> 2],
          id = key(i + u, j + v, k + w),
          n = nodes.get(id);
        if (!n) {
          field((i + u) * cell - 2, (j + v) * cell - 2, (k + w) * cell - 2);
          nodes.set(id, (n = [pos, chain]));
        }
        same ||= n[1];
        // Between two chains (two fingers) there is nothing to interpolate.
        if (n[1] !== same) return field(x, y, z);
        sum += n[0] * (u ? a : 1 - a) * (v ? b : 1 - b) * (w ? c : 1 - c);
      }
      pos = sum;
      chain = same;
    };
  let skin = (st, arr) => {
    let P = st.chunk.pos,
      own = rides.get(st);
    if (taut.includes(st.id) && fAt[st.id]) {
      let a = new Vector3().fromArray(fAt[st.id], 0),
        d = new Vector3().fromArray(fAt[st.id], 4).sub(a),
        end = segs[segs.length - 1];
      for (let v = st.v0; v < st.v1; v++) {
        let w = MathUtils.smoothstep(q.fromArray(P, v * 3).sub(a).dot(d) / d.lengthSq(), 0.05, 0.95);
        arr.set([Math.round(w * 255), 0, 0, end.first + end.steps - 1], v * 4);
      }
      return;
    }
    if (own != null || !bends(st)) {
      let f = own ? segs[own].first + segs[own].steps - 1 : 0;
      for (let v = st.v0; v < st.v1; v++) arr.set([own ? 255 : 0, 0, 0, f], v * 4);
      return;
    }
    let used = new Set();
    for (let v = st.v0 * 3; v < st.v1 * 3; v += 3) used.add(key(...[0, 1, 2].map((j) => Math.floor((P[v + j] + 2) / cell))));
    let place = st.v1 - st.v0 > 4 * used.size ? onGrid : field;
    for (let v = st.v0; v < st.v1; v++) {
      place(P[v * 3], P[v * 3 + 1], P[v * 3 + 2]);
      let i = Math.min(chain.frames.length - 2, Math.floor(pos));
      arr[v * 4] = Math.round((pos - i) * 255);
      arr[v * 4 + 2] = chain.frames[i];
      arr[v * 4 + 3] = chain.frames[i + 1];
    }
  };
  skin.trees = trees;
  return skin;
}
// Where a muscle meets the bones: its vertex nearest to them. Of several trees, the first that it touches (4 mm), else the nearest.
function motionTouch(st, trees) {
  let P = st.chunk.pos,
    best = 1e9,
    out = null;
  for (let near of trees) {
    for (let v = st.v0; v < st.v1; v++) {
      let d = near(P[v * 3], P[v * 3 + 1], P[v * 3 + 2], best);
      if (d < best) {
        best = d;
        out = new Vector3().fromArray(P, v * 3);
      }
    }
    if (best < 16e-6) break;
  }
  return out;
}
// Origin and insertion of a muscle in a movement with segments: the movement's own (those given as a point go into far as well), else
// attach.json, else where it meets the last moving bone and its vertex farthest from there.
function motionEnds(mv, st, bones, trees, far) {
  let [org, ins] = ["origines", "terminaisons"].map((f, j) => {
    let e = mv[f] && mv[f][st.id],
      a = (fAt[st.id] || []).slice(j * 4, j * 4 + 3);
    if (e && e.os && !e.vers) return motionTouch(st, [boneTree([structById.get(e.os)])]);
    if (e) return (far[j] = motionEnd(e, bones));
    return a[0] != null ? new Vector3().fromArray(a) : null;
  });
  ins ||= motionTouch(st, trees.slice(1).reverse());
  return [org || muscleEnds(st, null, ins)[0], ins];
}
// Path of a muscle from its origin to its insertion, along its surface (shortest way over the mesh edges, a point kept every 6 mm or
// more): it bends with the tendon at each joint, so an extensor over the back of a joint lengthens, which a straight line would not
// show. Points {p, a, b, w} with their skinning. If the mesh is in several pieces, the way jumps between them.
function motionPath(st, [from, to], arr) {
  let P = st.chunk.pos,
    ix = st.chunk.all,
    n = st.v1 - st.v0,
    at = (v) => new Vector3().fromArray(P, (v + st.v0) * 3),
    nearest = (p) => {
      let b = 1e9,
        out = 0;
      for (let v = 0; v < n; v++) {
        let d = p.distanceToSquared(mvV.fromArray(P, (v + st.v0) * 3));
        if (d < b) [b, out] = [d, v];
      }
      return out;
    },
    cells = new Map(),
    adj = Array.from({ length: n }, () => []),
    link = (a, b) => a !== b && (adj[a].push(b), adj[b].push(a)),
    cell = (v, h, f) => {
      let [x, y, z] = [0, 1, 2].map((j) => Math.floor((P[(v + st.v0) * 3 + j] + 1.5) * 1e3 + (h & (1 << j) ? 0.5 : -0.5) * f));
      return (x * 32768 + y) * 32768 + z;
    };
  for (let i = st.i0; i < st.i1; i++) link(ix[i] - st.v0, ix[(i - st.i0) % 3 === 2 ? i - 2 : i + 1] - st.v0);
  // Seams, and the 0.4 mm step between flesh and tendon: vertices within half a millimetre are joined (cells of 1 mm).
  for (let v = 0; v < n; v++) if (!cells.has(cell(v, 0, 0))) cells.set(cell(v, 0, 0), v);
  for (let v = 0; v < n; v++) for (let h = 0; h < 8; h++) link(v, cells.get(cell(v, h, 1)) ?? v);
  let s = nearest(from),
    e = nearest(to),
    dist = new Float64Array(n).fill(Infinity),
    prev = new Int32Array(n).fill(-1),
    // Buckets of 0.25 mm stand for the priority queue.
    todo = [[s]];
  dist[s] = 0;
  let run = () => {
    for (let k = 0; k < todo.length; k++)
      for (let u of todo[k] || []) {
        if (Math.floor(dist[u] * 4000) !== k) continue;
        for (let v of adj[u]) {
          let d = dist[u] + Math.hypot(P[(u + st.v0) * 3] - P[(v + st.v0) * 3], P[(u + st.v0) * 3 + 1] - P[(v + st.v0) * 3 + 1], P[(u + st.v0) * 3 + 2] - P[(v + st.v0) * 3 + 2]);
          if (d >= dist[v]) continue;
          dist[v] = d;
          prev[v] = u;
          (todo[Math.floor(d * 4000)] ||= []).push(v);
        }
      }
  };
  run();
  let line = [];
  if (dist[e] < Infinity) for (let v = e; v >= 0; v = prev[v]) line.unshift(v);
  else line = [s, e];
  let gap = Math.max(0.006, dist[e] < Infinity ? dist[e] / 40 : 0),
    out = [];
  line.forEach((v, i) => {
    if (i && i < line.length - 1 && dist[v] - dist[out[out.length - 1]] < gap) return;
    out.push(v);
  });
  return out.map((v) => ({ p: at(v), a: arr[(v + st.v0) * 4 + 2], b: arr[(v + st.v0) * 4 + 3], w: arr[(v + st.v0) * 4] / 255 }));
}

export { motionAt, motionBones, motionEnds, motionPath, motionPose, motionRigid, motionSegments, motionSkin };
