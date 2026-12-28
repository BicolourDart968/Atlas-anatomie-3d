// ---- Only what can be seen (atlas.fx.vus, off by default; app.js loads this file the first time it is on). Seen from near with several layers,
// most vessels, nerves and viscera lie behind the muscles: the graphics chip works for structures that own no pixel. While the view moves,
// a structure that cannot be seen is not drawn. The still image keeps everything.
// - A worker holds a light copy of the opaque structures (their triangles from afar, chunk.views[1]). For a place of the eye it draws them in a small
//   image of depths and looks for every structure behind it (seen in moteur.c). Nothing is read back from the graphics chip.
// - Its answer holds for every eye within `move` metres of that place, as long as what is on the screen was in its picture (holds). The place asked
//   for is where the view should be when the answer comes, `move` what it covers until the next one.
// - No answer that holds, a structure hidden or shown since (renew), a mode that moves or cuts the structures (idle): everything is drawn.
// - A chunk keeps its list of triangles. Its parts to draw go to the chip in one call (WEBGL_multi_draw) from the hooks around its drawing,
//   which put the geometry back as it was: app.js sees no change.
const PIXELS = 26000, // of the image of depths, whatever the shape of the screen
  WIDE = [1.3, 1.22], // it shows more than the screen, for the view that turns
  SLACK = 0.004, // metres: the triangles from afar are off by less
  LEAST = 0.012,
  MOST = 0.05, // metres `move` may be, at arm's length (0.55 m); more from farther
  GAP = 24, // indices skipped between two parts that are drawn as one: a call less is worth a few triangles
  KEPT = 3, // answers
  ROUNDS = 4;

// The worker. Its text is sent as it is: it reads nothing outside of itself.
function serve() {
  let fn,
    at,
    count = 0, // structures
    table = 0,
    space = 0, // structures the table has room for
    role = new Uint8Array(0), // 1 shown, 2 hides what is behind, 4 from both sides
    out = new Uint8Array(0), // last answer: 0 hidden, 1 seen, 2 out of the picture; + 4: has pixels
    before = new Uint8Array(0), // the one before
    xyz = 0,
    xyzSize = 0,
    image = 0,
    imageSize = 0,
    small = 0,
    smallSize = 0;
  const bodies = [],
    grown = (a, n) => {
      const b = new Uint8Array(n);
      b.set(a.subarray(0, n));
      return b;
    },
    room = (bytes) => {
      const p = at;
      at = (at + bytes + 15) & ~15;
      const more = at - fn.memory.buffer.byteLength;
      if (more > 0) fn.memory.grow(Math.ceil(more / 65536) + 16);
      return p;
    };
  // Structures of a chunk: pos (3 floats for each vertex), index, ranges [i0, i1) of each. Numbered from `count` on, in order.
  function add({ pos, index, ranges }) {
    for (const [i0, i1] of ranges) {
      let a = 1 / 0,
        b = 0;
      for (let k = i0; k < i1; k++) (a = Math.min(a, index[k])), (b = Math.max(b, index[k]));
      const nv = i1 > i0 ? b - a + 1 : 0;
      if (!nv || nv > 65535) {
        bodies.push([0, 0, 0, 0, 0, 0, 0, 0, 0]);
        continue;
      }
      const groups = Math.ceil(nv / 32),
        p = room(nv * 12),
        g = room(groups * 16),
        t = room((i1 - i0) * 2),
        P = new Float32Array(fn.memory.buffer, p, nv * 3),
        G = new Float32Array(fn.memory.buffer, g, groups * 4),
        T = new Uint16Array(fn.memory.buffer, t, i1 - i0),
        around = (from, to) => {
          const lo = [1 / 0, 1 / 0, 1 / 0],
            hi = [-1 / 0, -1 / 0, -1 / 0];
          for (let v = from * 3; v < to * 3; v++) (lo[v % 3] = Math.min(lo[v % 3], P[v])), (hi[v % 3] = Math.max(hi[v % 3], P[v]));
          const c = lo.map((x, k) => (x + hi[k]) / 2);
          let r = 0;
          for (let v = from * 3; v < to * 3; v += 3) r = Math.max(r, Math.hypot(P[v] - c[0], P[v + 1] - c[1], P[v + 2] - c[2]));
          return [...c, r];
        };
      P.set(pos.subarray(a * 3, (b + 1) * 3));
      for (let k = i0; k < i1; k++) T[k - i0] = index[k] - a;
      for (let k = 0; k < groups; k++) G.set(around(k * 32, Math.min(nv, k * 32 + 32)), k * 4);
      bodies.push([p, g, t, nv, i1 - i0, ...around(0, nv)]);
      if (nv * 12 > xyzSize) xyz = room((xyzSize = nv * 12));
    }
    if (bodies.length > space) {
      space = bodies.length * 2;
      table = room(space * 36);
      count = 0;
    }
    if (space * 4 > xyzSize) xyz = room((xyzSize = space * 4));
    const ints = new Int32Array(fn.memory.buffer, table, space * 9),
      floats = new Float32Array(fn.memory.buffer, table, space * 9);
    for (; count < bodies.length; count++) ints.set(bodies[count].slice(0, 5), count * 9), floats.set(bodies[count].slice(5), count * 9 + 5);
    role = grown(role, count);
    out = grown(out, count);
    before = grown(before, count);
  }
  function look({ id, m, W, H, move, slack, focal, roles }) {
    const begin = performance.now();
    if (roles) role = grown(roles, count);
    if (W * H * 52 > imageSize) image = room((imageSize = W * H * 52));
    if (count * 2 + 64 > smallSize) small = room((smallSize = space * 2 + 64));
    // What hides: the structures that had pixels in the last image, those that have come in sight, and in turn one in four of the others in sight,
    // which may have come out of a corner. To draw less hides less, and is never wrong.
    const asked = new Uint8Array(fn.memory.buffer, small + 64, count),
      got = new Uint8Array(fn.memory.buffer, small + 64 + count, count);
    new Float32Array(fn.memory.buffer, small, 12).set(m);
    for (let k = 0; k < count; k++) asked[k] = bodies[k][3] ? (out[k] & 4 || ((out[k] & 3) === 1 && ((before[k] & 3) !== 1 || !((k + id) & 3))) ? role[k] : role[k] & 1) : 0;
    fn.seen(count, table, small + 64, small, W, H, move, slack, focal, small + 64 + count, image, xyz);
    before.set(out);
    out.set(got);
    postMessage({ id, out: got.slice(), ms: performance.now() - begin });
  }
  // An error is said to the page: a chunk only half added (no memory left) would shift the numbers of all the structures that follow.
  onmessage = ({ data }) => answer(data).catch((e) => postMessage({ error: String(e) }));
  async function answer(data) {
    if (data.module) {
      fn = (await WebAssembly.instantiate(data.module)).exports;
      at = (fn.__heap_base.value + 15) & ~15;
      postMessage({ ready: true });
    } else if (data.pos) add(data);
    else look(data);
  }
}

// atlas: { module, chunks, camera, target, renderer, shown(st), kept(st) always drawn, busy() a layer is loading, idle() a mode that does not suit, thin(chunk) }
export function visibles(atlas) {
  const { chunks, camera, renderer } = atlas,
    gl = renderer.getContext(),
    held = new Map(), // chunk → { view, version, first } what the worker has of it
    state = { ms: 0, late: 0, limited: 0, whole: 0, triangles: 0, all: 0 };
  let worker = null,
    ready = false,
    on = false,
    number = 0, // structures sent
    age = 1, // of the shown structures: an answer to another age is no use
    rolesAge = 0,
    asked = null,
    askedNumber = 0,
    answers = [],
    used = null, // the answer in force for the frame being drawn
    open = false, // may this frame use one?
    look = "", // chunks shown and how, at the last frame
    last = null, // eye and target of the frame before
    speed = null,
    late = 60, // ms from question to answer
    rounds = 0, // questions already asked for a still view: each answer makes the next one sharper
    feeding = 0;
  const lost = (e) => {
    console.warn("Structures visibles", e);
    on = false;
    stop(); // a later start sends everything again
  };
  function start() {
    worker = new Worker((start.url ||= URL.createObjectURL(new Blob([`(${serve})()`], { type: "text/javascript" }))));
    worker.onerror = (e) => lost(e.message);
    worker.onmessage = ({ data }) => {
      if (data.ready) return void (ready = true);
      if (data.error) return lost(data.error);
      const a = asked;
      asked = null;
      if (!a || a.id !== data.id) return;
      late += (performance.now() - a.since - late) * 0.3;
      state.ms = data.ms;
      state.late = late;
      if (a.age !== age) return;
      a.out = data.out;
      answers.unshift(a);
      answers.length = Math.min(answers.length, KEPT);
      if (rounds && rounds < ROUNDS) ask(false);
    };
    worker.postMessage({ module: atlas.module });
  }
  function stop() {
    worker?.terminate();
    worker = asked = used = last = speed = null;
    clearTimeout(feeding);
    ready = false;
    feeding = rounds = 0;
    number = rolesAge = 0;
    answers = [];
    held.clear();
    for (const c of chunks) {
      delete c.mesh.onBeforeRender;
      delete c.mesh.onAfterRender;
      delete c.mesh.userData.vus;
    }
  }

  // ---- What the worker has: the chunks it has not, or whose places changed, for a few milliseconds each time.
  function send() {
    const end = performance.now() + 6;
    let sent = false;
    for (const c of chunks) {
      const view = c.views[1],
        version = c.geo.attributes.place.version,
        h = held.get(c);
      if (!view || (h && h.view === view && h.version === version)) continue;
      const { verts, all } = view,
        pos = new Float32Array(verts.length * 3),
        index = all.slice(),
        ranges = c.structs.map((s) => c.farRanges.get(s) || [0, 0]);
      for (let i = 0, o = 0; i < verts.length; i++) for (let j = 0, v = verts[i] * 3; j < 3; j++) pos[o++] = c.pos[v++];
      worker.postMessage({ pos, index, ranges }, [pos.buffer, index.buffer]);
      held.set(c, { view, version, first: number, known: new Map(c.structs.map((s, k) => [s, ranges[k][1] > ranges[k][0] ? number + k : -1])) });
      number += ranges.length;
      renew();
      sent = true;
      if (performance.now() > end) break;
    }
    return sent;
  }
  // Between two gestures, a little at a time: the copies cost the page a few milliseconds.
  function feed() {
    if (feeding || !on) return;
    feeding = setTimeout(() => {
      feeding = 0;
      if (!on) return;
      if (!ready || atlas.busy() || (last && last.moving && performance.now() - last.now < 300) || send()) feed();
      else if (!last?.moving && !atlas.idle()) (rounds = 0), ask(false);
    }, 40);
  }
  // m: what is being drawn; the mesh may carry a list of materials for the time of a frame (motionSides, in app.js).
  const opaque = (c, m = c.mesh.material) => !m.transparent && m.depthWrite;
  function roles() {
    const r = new Uint8Array(number);
    for (const [c, h] of held) {
      if (!chunks.includes(c)) {
        held.delete(c);
        continue;
      }
      if (!c.mesh.visible || !c.mesh.parent?.visible) continue;
      const hides = opaque(c) && !atlas.thin(c) ? (c.mesh.material.side === 2 ? 6 : 2) : 0;
      for (const [s, k] of h.known) if (k >= 0 && atlas.shown(s)) r[k] = 1 | hides;
    }
    return r;
  }

  // ---- Questions. The picture of an eye at `eye` that looks at `target`, as three.js draws it (projection with its offset), WIDE times larger.
  function picture(eye, target) {
    const P = camera.projectionMatrix.elements,
      z = [target[0] - eye[0], target[1] - eye[1], target[2] - eye[2]],
      d = Math.hypot(...z),
      wx = WIDE[0],
      wy = WIDE[1],
      ratio = (P[0] * wy) / (P[5] * wx), // height / width for square pixels
      W = Math.round(Math.sqrt(PIXELS / ratio)),
      H = Math.round(W * ratio);
    z.forEach((v, k) => (z[k] = v / d));
    const l = Math.hypot(z[0], z[2]) || 1e-9,
      x = [-z[2] / l, 0, z[0] / l],
      y = [-x[2] * z[1], x[2] * z[0] - x[0] * z[2], x[0] * z[1]],
      off = (a) => -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]),
      row = (a, n, p, o) => [0, 1, 2].map((k) => (n / 2) * (p * a[k] + (1 - o) * z[k])).concat((n / 2) * (p * off(a) + (1 - o) * off(z)));
    return { m: [...row(x, W, P[0] / wx, P[8] / wx), ...row(y, H, P[5] / wy, P[9] / wy), ...z, off(z)], W, H, focal: ((W / 2) * P[0]) / wx };
  }
  function ask(moving) {
    if (asked || !ready || !number) return;
    rounds = moving ? 0 : rounds + 1;
    const now = performance.now(),
      eye = camera.position.toArray(),
      target = atlas.target.toArray(),
      far = Math.hypot(...eye.map((v, k) => v - target[k])),
      most = MOST * Math.min(3, Math.max(0.3, far / 0.55)),
      wait = Math.min(250, late + 16) / 1000;
    let move = LEAST * 2;
    if (moving && speed) {
      // Along the turn: the eye keeps its distance, or the change of it.
      const v = Math.hypot(...speed.eye);
      move = LEAST + v * wait * 0.65;
      if (move > most * 1.2) return; // too fast for this device
      move = Math.min(move, most);
      const ahead = wait * 1.5,
        turned = [0, 1, 2].map((k) => eye[k] - target[k] + (speed.eye[k] - speed.target[k]) * ahead),
        size = Math.max(0.01, far + speed.far * ahead) / Math.hypot(...turned);
      for (let k = 0; k < 3; k++) target[k] += speed.target[k] * ahead;
      for (let k = 0; k < 3; k++) eye[k] = target[k] + turned[k] * size;
    }
    const q = { id: ++askedNumber, since: now, age, eye, move, ...picture(eye, target) };
    worker.postMessage({ id: q.id, m: q.m, W: q.W, H: q.H, move, slack: SLACK, focal: q.focal, roles: rolesAge === age ? null : roles() });
    rolesAge = age;
    asked = q;
  }
  // Is all that is on the screen, from half the distance of the target on, in the picture of this answer?
  function holds(a) {
    const e = camera.position;
    if (Math.hypot(e.x - a.eye[0], e.y - a.eye[1], e.z - a.eye[2]) > a.move) return false;
    const P = camera.projectionMatrix.elements,
      M = camera.matrixWorld.elements,
      m = a.m,
      d = e.distanceTo(atlas.target);
    for (let k = 0; k < 8; k++) {
      const z = k & 4 ? d + 0.6 : d * 0.5,
        x = (((k & 1 ? 1 : -1) + P[8]) * z) / P[0],
        y = (((k & 2 ? 1 : -1) + P[9]) * z) / P[5],
        X = M[0] * x + M[4] * y - M[8] * z + M[12],
        Y = M[1] * x + M[5] * y - M[9] * z + M[13],
        Z = M[2] * x + M[6] * y - M[10] * z + M[14],
        w = m[8] * X + m[9] * Y + m[10] * Z + m[11],
        u = m[0] * X + m[1] * Y + m[2] * Z + m[3],
        v = m[4] * X + m[5] * Y + m[6] * Z + m[7];
      if (w <= 0 || u < 0 || v < 0 || u > w * a.W || v > w * a.H) return false;
    }
    return true;
  }

  // ---- Drawing. The parts of a chunk for an answer, made once. group: only those of a stretch of its list, when a frame in motion draws the chunk
  // in several (Back faces, in app.js).
  function parts(c, a, group) {
    const lists = (a.lists ||= new Map()),
      key = (c.far ? "far" : "near") + (group ? " " + group.start + " " + group.count : ""),
      has = lists.get(c) || {};
    if (has[key]) return has[key];
    const known = held.get(c).known,
      first = group ? group.start : 0,
      stop = group ? group.start + group.count : 1 / 0,
      w = c.views[+c.far],
      whole = w.index === w.attr,
      starts = [],
      counts = [];
    let n = 0,
      total = 0,
      end = -1;
    const draw = (from, size) => {
      size = Math.min(from + size, stop) - Math.max(from, first);
      if (size <= 0) return;
      from = Math.max(from, first);
      const near = end >= 0 && from >= end && from - end <= GAP ? from - end : -1;
      if (near < 0) starts.push(from), counts.push(size);
      else counts[counts.length - 1] += near + size;
      total += size + Math.max(0, near);
      end = from + size;
    };
    // In the order of the list being drawn (showView): the far view has its own.
    for (const s of c.far ? c.farOrder : c.structs) {
      if (!atlas.shown(s)) continue;
      const [i0, i1] = c.far ? c.farRanges.get(s) : [s.i0, s.i1],
        from = whole ? i0 : n,
        k = known.get(s);
      // Triangles that no structure claims any more (p3Join) are drawn as app.js draws them.
      if (whole && from > n) draw(n, from - n);
      n = whole ? i1 : n + i1 - i0;
      if (i1 > i0 && (!(k >= 0) || (a.out[k] & 3) === 1 || atlas.kept(s))) draw(from, i1 - i0);
    }
    if (whole && w.all.length > n) draw(n, w.all.length - n);
    has[key] = { starts: Int32Array.from(starts), counts: Int32Array.from(counts), total };
    lists.set(c, has);
    return has[key];
  }
  const drawing = { range: null, start: 0, count: 0, list: null };
  function begin(r, s, cam, geometry, material, group) {
    drawing.list = null;
    if (!used || cam !== camera) return;
    const c = this.userData.vus,
      all = geometry.drawRange;
    if (geometry !== c.views[+c.far].geo || !held.has(c) || !opaque(c, material)) return;
    const list = parts(c, used, group);
    Object.assign(drawing, { range: all, start: all.start, count: all.count, list });
    all.start = list.starts[0] || 0;
    all.count = list.counts[0] || 0;
    state.triangles += list.total / 3;
    state.all += Math.min(drawing.count, group ? group.count : geometry.index.count) / 3;
  }
  function finish(r, s, cam, geometry) {
    const { list, range } = drawing;
    if (!list) return;
    drawing.list = null;
    range.start = drawing.start;
    range.count = drawing.count;
    const n = list.starts.length - 1;
    if (n < 1) return;
    // The program and the arrays of the chunk are still in place: three.js has just drawn its first part.
    const size = geometry.index.array.BYTES_PER_ELEMENT,
      type = size === 2 ? gl.UNSIGNED_SHORT : gl.UNSIGNED_INT,
      many = renderer.extensions.get("WEBGL_multi_draw");
    list.bytes ||= list.starts.map((x) => x * size);
    if (many) many.multiDrawElementsWEBGL(gl.TRIANGLES, list.counts, 1, type, list.bytes, 1, n);
    else for (let k = 1; k <= n; k++) gl.drawElements(gl.TRIANGLES, list.counts[k], type, list.bytes[k]);
    renderer.info.update(list.total - list.counts[0], gl.TRIANGLES, 1);
  }
  function choose() {
    used = answers.find(holds) || null;
    state[used ? "limited" : "whole"]++;
  }
  function renew() {
    age++;
    answers.length = 0;
  }
  return {
    state,
    renew,
    feed,
    get on() {
      return on;
    },
    set on(v) {
      if (on === !!v) return;
      on = !!v;
      if (on) start(), feed();
      else stop();
    },
    // The camera has been moved to draw this frame from elsewhere (entre.js): the answer in force must hold there.
    posed() {
      if (!open) return;
      state[used ? "limited" : "whole"]--;
      choose();
    },
    // Before each frame. moving: a frame in motion.
    frame(moving) {
      used = null;
      open = false;
      state.triangles = state.all = 0;
      if (!on || atlas.busy() || atlas.idle() || gl.isContextLost()) {
        last = speed = null;
        return;
      }
      let seen = "";
      for (const c of chunks) seen += c.mesh.visible && c.mesh.parent?.visible ? c.mesh.material.id + "," : "-";
      if (seen !== look) (look = seen), renew(); // a layer closed or made transparent
      const now = performance.now(),
        eye = camera.position.toArray(),
        target = atlas.target.toArray(),
        far = Math.hypot(...eye.map((v, k) => v - target[k])),
        dt = last && (now - last.now) / 1000;
      if (moving && dt > 0.001 && dt < 0.3) {
        const v = { eye: eye.map((x, k) => (x - last.eye[k]) / dt), target: target.map((x, k) => (x - last.target[k]) / dt), far: (far - last.far) / dt },
          mix = (a, b) => (a + b) / 2;
        speed = speed ? { eye: v.eye.map((x, k) => mix(x, speed.eye[k])), target: v.target.map((x, k) => mix(x, speed.target[k])), far: mix(v.far, speed.far) } : v;
      } else if (!moving || dt >= 0.3) speed = null;
      last = { now, eye, target, far, moving };
      // Seen whole, a chunk is drawn from afar: few triangles are left to save.
      if (chunks.every((c) => c.far || !c.mesh.visible)) return;
      if (!moving) return feed();
      ask(true);
      open = true;
      choose();
      for (const c of chunks)
        if (held.has(c) && c.mesh.userData.vus !== c) {
          c.mesh.userData.vus = c;
          c.mesh.onBeforeRender = begin;
          c.mesh.onAfterRender = finish;
        }
    },
  };
}
