// ---- « Coupes à dessiner »: the sections asked at the examination of topographic anatomy, drawn in chalk as on the board of the course, from
// data/topo.json (written by outils/topo.mjs, which gives the format). Loaded by app.js (startTopo) when the mode is opened; knows neither
// three.js nor app.js: open(api) is given what it needs, {box, record(english name, right), view3d(section), fresh() (drops a double tap)}. Four ways in: look at the section,
// name its structures, put back what is missing, draw it whole and check it step by step. Nothing is judged in a free drawing: the student ticks.
const $ = (s, from = document) => from.querySelector(s);
const el = (tag, cls = "", text = "") => Object.assign(document.createElement(tag), { className: cls, textContent: text });
const button = (text, act, cls = "btn") => Object.assign(el("button", cls, text), { onclick: act });
const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const KEY = "atlas-topo";
let api, coupes, box, board, twin, screen, cancelled;

// ---- Colours of the board, those of the course.
const BOARD = "#17211b",
  CHALK = {
    os: "#eceaf0",
    peau: "#d5d6de",
    fascia: "#86b1e6",
    bleu: "#3f8ae8",
    ciel: "#9cc8f5",
    petrole: "#3f7f80",
    cartilage: "#a9c4ee",
    tendon: "#93b7e0",
    rouge: "#c7604d",
    brun: "#a98463",
    olive: "#bcae45",
    violet: "#c680ba",
    rouge2: "#f58b7c",
    rose: "#ea5fc6",
    pale: "#f3a0b4",
    orange: "#f3ab6c",
    vert: "#a6e05f",
    sapin: "#46b274",
    lig: "#8fce52",
    noeud: "#5d9c7c",
    jaune: "#f5e63a",
    gris: "#aab3b0",
    noir: "#070b09",
    blanc: "#f7f7f2",
    bad: "#ff8f8f",
  },
  STEPS = [
    "",
    "Os et articulation",
    "Peau, fascias et septums",
    "Muscles et tendons",
    "Artères, veines et nœuds profonds",
    "Nerfs",
    "Veines et nerfs sous la peau",
    "Voies d'abord",
  ];
const sigle = (i) => i.s.replace(/\s+/g, " "),
  named = (i) => (i.s ? `${i.fr} (${sigle(i)})` : i.fr);
// What the exercises need to know of an element: its symbol if it is a vessel or a nerve in section, else its surface if it has one.
function prepare(c) {
  for (let i of c.items) {
    i.o = i.d.find((d) => d[0] === "O" || d[0] === "D")?.[3];
    i.areas = i.o ? [] : i.d.filter((d) => d[0] === (i.d.some((d) => d[0] === "A") ? "A" : "E")).map((d) => d[3]);
  }
  return c;
}

// Grain of the chalk: a tile of holes, always the same.
let grain;
function grainTile() {
  if (grain) return grain;
  let c = (grain = document.createElement("canvas")),
    n = (c.width = c.height = 192),
    g = c.getContext("2d"),
    img = g.createImageData(n, n),
    seed = 7;
  for (let i = 0; i < n * n; i++) {
    seed = (seed * 16807) % 2147483647;
    let r = seed / 2147483647;
    img.data[i * 4 + 3] = r > 0.66 ? 235 : r > 0.42 ? 110 : 0;
  }
  g.putImageData(img, 0, 0);
  return c;
}

// ---- A section on a canvas. show: {upto: last step drawn, only: step, hide: Set of items, names: "all" | "none" | Set, marks: Map item → "ask" | "ok" |
// "bad", ghost: opacity}. Units: those of the data. Pinch or wheel to zoom, drag to move once zoomed, double tap to come back.
class Board {
  constructor(canvas) {
    this.canvas = canvas;
    this.zoom = { s: 1, x: 0, y: 0 };
    this.show = {};
    this.strokes = [];
    this.fingers = new Map();
    canvas.addEventListener("pointerdown", (e) => this.down(e));
    canvas.addEventListener("pointermove", (e) => this.move(e));
    for (let t of ["pointerup", "pointercancel"]) canvas.addEventListener(t, (e) => this.up(e, t === "pointercancel"));
    canvas.addEventListener("wheel", (e) => (e.preventDefault(), this.scale(Math.exp(-e.deltaY / 400), e.offsetX, e.offsetY)), {
      passive: false,
    });
    this.watch = new ResizeObserver(() => {
      if (this.mate && this === board) box.classList.toggle("tpStacked", stacked()); // the phone was turned
      this.draw();
    });
    this.watch.observe(canvas);
  }
  set(coupe) {
    this.coupe = coupe;
    this.zoom = { s: 1, x: 0, y: 0 };
    this.strokes = [];
    this.pins = [];
    this.show = {};
    this.pen = null;
    this.tap = null;
    this.draw();
  }
  fit() {
    let { clientWidth: w, clientHeight: h } = this.canvas,
      k = Math.min((w - 12) / this.coupe.w, (h - 40) / this.coupe.h), // above and below: the names of the sides
      z = this.zoom,
      s = k * z.s;
    return { s, x: (w - this.coupe.w * s) / 2 + z.x - this.coupe.x * s, y: (h - this.coupe.h * s) / 2 + z.y - this.coupe.y * s };
  }
  toData(x, y) {
    let f = this.fit();
    return [(x - f.x) / f.s, (y - f.y) / f.s];
  }
  scale(k, x, y) {
    let z = this.zoom,
      [u, v] = this.toData(x, y);
    z.s = Math.min(6, Math.max(1, z.s * k));
    if (z.s === 1) z.x = z.y = 0;
    else {
      let f = this.fit();
      z.x += x - (f.x + u * f.s);
      z.y += y - (f.y + v * f.s);
    }
    this.later();
  }
  later() {
    this.frame ||= requestAnimationFrame(() => {
      this.frame = 0;
      this.draw();
      // The other half of a split board moves with this one.
      if (this.mate) ((this.mate.zoom = this.zoom), this.mate.draw());
    });
  }
  down(e) {
    this.canvas.setPointerCapture(e.pointerId);
    let p = { x: e.offsetX, y: e.offsetY, x0: e.offsetX, y0: e.offsetY };
    this.fingers.set(e.pointerId, p);
    if (this.fingers.size > 1) {
      // A second finger: it was a pinch, not a line.
      if (this.line) this.strokes.pop();
      this.line = null;
      this.moved = true;
      this.later();
      return;
    }
    this.moved = false;
    if (this.pen) {
      this.line = { c: this.pen, d: [this.toData(p.x, p.y)] };
      this.strokes.push(this.line);
    }
  }
  move(e) {
    let p = this.fingers.get(e.pointerId);
    if (!p) return;
    let list = [...this.fingers.values()],
      gap = () => Math.hypot(list[0].x - list[1].x, list[0].y - list[1].y) || 1,
      before = list.length === 2 && gap(),
      dx = e.offsetX - p.x,
      dy = e.offsetY - p.y;
    p.x = e.offsetX;
    p.y = e.offsetY;
    if (Math.hypot(p.x - p.x0, p.y - p.y0) > 8) this.moved = true;
    if (list.length === 2) {
      this.zoom.x += dx / 2;
      this.zoom.y += dy / 2;
      this.scale(gap() / before, (list[0].x + list[1].x) / 2, (list[0].y + list[1].y) / 2);
    } else if (this.line) {
      let last = this.line.d.at(-1),
        q = this.toData(p.x, p.y);
      if (Math.hypot(q[0] - last[0], q[1] - last[1]) * this.fit().s < 2) return;
      this.line.d.push(q);
      this.later();
    } else if (this.moved && this.zoom.s > 1) {
      this.zoom.x += dx;
      this.zoom.y += dy;
      this.later();
    }
  }
  up(e, lost) {
    let p = this.fingers.get(e.pointerId);
    this.fingers.delete(e.pointerId);
    if (this.line) {
      if (lost || this.line.d.length < 2) this.strokes.pop();
      this.line = null;
      this.later();
      this.onStroke?.();
      return;
    }
    if (!p || lost || this.moved || this.fingers.size) return;
    let now = performance.now();
    if (!this.tap || this.free) {
      if (now - (this.last || 0) < 320 && this.zoom.s > 1) this.zoom = { s: 1, x: 0, y: 0 };
      this.last = now;
      this.later();
    }
    this.tap?.(...this.toData(p.x, p.y));
  }
  // Is a point in the surface of a structure? Paths are in the units of the section: no transform must be left on the canvas.
  inside(i, x, y) {
    let g = this.canvas.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    return i.areas.some((d) => g.isPointInPath(closed(d), x, y));
  }
  // Is it on one of its lines, `more` being the tolerance on each side?
  onLine(i, x, y, more) {
    let g = this.canvas.getContext("2d");
    g.setTransform(1, 0, 0, 1, 0, 0);
    return i.d.some(([t, , w, d]) => {
      if (t === "H") return d.some((l) => ((g.lineWidth = w + 2 * more), g.isPointInStroke(open2(l), x, y)));
      if (t !== "L" && t !== "AA" && t !== "T" && t !== "W") return false;
      g.lineWidth = w + 2 * more;
      return g.isPointInStroke(t === "AA" ? closed(d) : open2(d), x, y);
    });
  }
  // How far a point is from a structure: 0 inside it or on its line, Infinity beyond `most`. By steps: a scheme has no millimetres.
  reach(i, x, y, most = 200) {
    if (i.o) return Math.max(0, Math.hypot(x - i.o[0], y - i.o[1]) - (i.o[2] + i.o[3]) / 2);
    if (this.inside(i, x, y)) return 0;
    let g = this.canvas.getContext("2d"),
      edge = (m) => ((g.lineWidth = 2 * m), i.areas.some((d) => g.isPointInStroke(closed(d), x, y)));
    for (let m = 3; m <= most; m += m < 45 ? 6 : 30) if (this.onLine(i, x, y, m) || edge(m)) return m === 3 ? 0 : m;
    return Infinity;
  }
  // The structure under a point: a vessel or nerve right there, a line, the surface around, then what is only near.
  hit(x, y) {
    let px = 1 / this.fit().s,
      list = this.coupe.items.filter((i) => i.k !== "w" && !this.show.hide?.has(i)),
      near = null;
    for (let i of list) {
      if (!i.o) continue;
      let d = Math.hypot(x - i.o[0], y - i.o[1]) - (i.o[2] + i.o[3]) / 2;
      if (!near || d < near.d) near = { i, d };
    }
    if (near?.d <= 0) return near.i;
    let line = (more) => list.findLast((i) => this.onLine(i, x, y, more)),
      drawn = line(1);
    if (drawn) return drawn;
    let area = list.filter((i) => this.inside(i, x, y)).at(-1),
      solid = area && area.k !== "o";
    if (near?.d < (solid ? 2.5 : 5) * px) return near.i;
    if (solid) return area;
    return line(3 * px) || (near?.d < (area ? 8 : 15) * px ? near.i : null) || area || line(7 * px) || line(12 * px) || null;
  }
  draw() {
    if (!this.coupe || !this.canvas.clientWidth) return;
    let dpr = Math.min(3, devicePixelRatio || 1),
      c = this.canvas,
      w = Math.round(c.clientWidth * dpr),
      h = Math.round(c.clientHeight * dpr);
    if (c.width !== w || c.height !== h) ((c.width = w), (c.height = h));
    let g = c.getContext("2d"),
      f = this.fit();
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = BOARD;
    g.fillRect(0, 0, w, h);
    drawSection(g, this.coupe, this.show, { s: f.s * dpr, x: f.x * dpr, y: f.y * dpr }, dpr);
    g.setTransform(f.s * dpr, 0, 0, f.s * dpr, f.x * dpr, f.y * dpr);
    if (!this.hideStrokes)
      for (let l of this.strokes) {
        g.strokeStyle = l.c;
        g.lineWidth = 2.6 / f.s;
        g.lineCap = g.lineJoin = "round";
        g.stroke(open2(l.d.flat()));
      }
    // Where the student put a missing structure.
    for (let p of this.pins || []) {
      let r = 11 / f.s;
      g.lineWidth = 2 / f.s;
      g.strokeStyle = g.fillStyle = p.state ? (p.state === "ok" ? CHALK.vert : CHALK.bad) : CHALK.blanc;
      if (p.to) {
        g.setLineDash([5 / f.s, 4 / f.s]);
        g.beginPath();
        g.moveTo(p.x, p.y);
        g.lineTo(...p.to);
        g.stroke();
        g.setLineDash([]);
      }
      if (p.state === "ok") continue;
      g.beginPath();
      g.arc(p.x, p.y, r, 0, 7);
      g.save();
      g.fillStyle = BOARD;
      g.fill();
      g.restore();
      g.stroke();
      g.font = `600 ${11 / f.s}px "IBM Plex Sans", sans-serif`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(p.label, p.x, p.y);
    }
  }
}

// ---- Drawing. Curves go through the middles of the points, so few points make a smooth line.
const paths = new WeakMap();
function closed(d) {
  let p = paths.get(d);
  if (p) return p;
  p = new Path2D();
  let n = d.length,
    at = (k) => [d[(k + n) % n], d[(k + 1 + n) % n]],
    mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  p.moveTo(...mid(at(-2), at(0)));
  for (let k = 0; k < n; k += 2) p.quadraticCurveTo(...at(k), ...mid(at(k), at(k + 2)));
  p.closePath();
  paths.set(d, p);
  return p;
}
function open2(d) {
  let p = new Path2D(),
    n = d.length;
  p.moveTo(d[0], d[1]);
  for (let k = 2; k < n - 2; k += 2) p.quadraticCurveTo(d[k], d[k + 1], (d[k] + d[k + 2]) / 2, (d[k + 1] + d[k + 3]) / 2);
  p.lineTo(d[n - 2], d[n - 1]);
  return p;
}
const oval = ([x, y, rx, ry, a], more = 0) => {
  let p = new Path2D();
  p.ellipse(x, y, rx + more, ry + more, a, 0, 7);
  return p;
};
const within = (d, x, y) => {
  let odd = false;
  for (let i = 0, j = d.length - 2; i < d.length; j = i, i += 2)
    if (d[i + 1] > y !== d[j + 1] > y && x < ((d[j] - d[i]) * (y - d[i + 1])) / (d[j + 1] - d[i + 1]) + d[i]) odd = !odd;
  return odd;
};
function drawSection(g, C, show, f, dpr) {
  let { width: w, height: h } = g.canvas,
    layer = Object.assign(document.createElement("canvas"), { width: w, height: h }),
    l = layer.getContext("2d"),
    upto = show.upto ?? 7,
    items = C.items.filter((i) => i.e <= upto && !show.hide?.has(i));
  // Draws with paint(), rubs holes in it (0 to 1), puts it on the board.
  let chalk = (paint, holes, alpha = 1) => {
    l.setTransform(1, 0, 0, 1, 0, 0);
    l.globalCompositeOperation = "source-over";
    l.globalAlpha = 1;
    l.clearRect(0, 0, w, h);
    l.setTransform(f.s, 0, 0, f.s, f.x, f.y);
    l.lineCap = l.lineJoin = "round";
    paint();
    if (holes) {
      l.globalCompositeOperation = "destination-out";
      l.globalAlpha = holes;
      let fill = l.createPattern(grainTile(), "repeat");
      fill.setTransform(new DOMMatrix().scale((dpr * 0.8) / f.s));
      l.fillStyle = fill;
      l.fillRect(-f.x / f.s, -f.y / f.s, w / f.s, h / f.s);
    }
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = alpha;
    g.drawImage(layer, 0, 0);
    g.globalAlpha = 1;
  };
  let each = (types, act) => {
      for (let i of items) for (let [t, c, width, d] of i.d) if (types.includes(t)) act(i, t, CHALK[c], width, d);
    },
    line = (width) => (l.lineWidth = Math.max(width, (1.1 * dpr) / f.s));
  // Muscles: the chalk smudged by the finger, then its grain, then the outline with its white inner line.
  let fills = (i, t, c, width, d) => {
    if (i.k === "o" || (i.k === "y" && t === "A")) return;
    l.fillStyle = c;
    l.fill(closed(d));
  };
  // The depth of a cavity, smudged in black or grey, under everything.
  chalk(() => each(["E"], (i, t, c, width, d) => ((l.fillStyle = c), l.fill(closed(d)))), 0.5, 0.45);
  chalk(() => each(["A"], fills), 0, 0.2);
  chalk(() => each(["A"], fills), 0.95, 0.5);
  chalk(
    () => {
      each(["A"], (i, t, c, width, d) => {
        if (i.k !== "m") return;
        let p = closed(d);
        l.save();
        l.clip(p);
        l.strokeStyle = CHALK.blanc;
        l.lineWidth = 24;
        l.stroke(p);
        l.globalCompositeOperation = "destination-out";
        l.lineWidth = 17;
        l.stroke(p);
        l.restore();
      });
    },
    0.75,
    0.4,
  );
  // The chalk is pressed harder near the edge.
  chalk(
    () => {
      each(["A"], (i, t, c, width, d) => {
        if (i.k !== "m") return;
        let p = closed(d);
        l.save();
        l.clip(p);
        l.strokeStyle = c;
        l.lineWidth = 60;
        l.stroke(p);
        l.restore();
      });
    },
    0.97,
    0.45,
  );
  chalk(() => {
    each(["A", "AA", "L", "H", "T"], (i, t, c, width, d) => {
      l.strokeStyle = c;
      line(width);
      if (t === "T") l.setLineDash([width * 2.4, width * 2.6]);
      if (t === "H") for (let k of d) l.stroke(open2(k));
      else l.stroke(t[0] === "A" ? closed(d) : open2(d));
      l.setLineDash([]);
    });
  }, 0.7);
  // Vessels are double rings, nerves ovals half filled; the board shows through around them, as a shadow.
  chalk(
    () => {
      l.fillStyle = BOARD;
      each(["O", "D"], (i, t, c, width, d) => l.fill(oval(d, 9)));
    },
    0,
    0.8,
  );
  chalk(() => {
    each(["O", "S", "D"], (i, t, c, width, d) => {
      l.fillStyle = l.strokeStyle = c;
      let small = Math.min(d[2], d[3]) < 15;
      if (t === "D" || (i.k === "c" && small)) return l.fill(oval(d));
      line(t === "S" ? 4.5 : small ? 6 : 8);
      l.stroke(oval(d, -3));
      l.globalAlpha = t === "S" ? 0.55 : i.k === "n" || i.k === "g" ? 0.42 : 0;
      l.fill(oval(d, -4));
      l.globalAlpha = 1;
      if ((i.k === "a" || i.k === "v" || i.k === "s") && t === "O" && !small) {
        line(3);
        l.stroke(oval(d, -Math.min(d[2], d[3]) * 0.38));
      }
    });
  }, 0.55);
  // Ways of approach: an arrow over everything.
  chalk(() => {
    each(["W"], (i, t, c, width, d) => {
      let n = d.length,
        k = Math.max(0, n - 10),
        a = Math.atan2(d[n - 1] - d[k + 1], d[n - 2] - d[k]),
        head = Math.min(50, Math.max(28, Math.hypot(d[n - 2] - d[0], d[n - 1] - d[1]) * 0.35));
      l.strokeStyle = c;
      line(12);
      l.stroke(open2(d));
      for (let b of [0.5, -0.5]) {
        l.beginPath();
        l.moveTo(d[n - 2], d[n - 1]);
        l.lineTo(d[n - 2] - Math.cos(a + b) * head, d[n - 1] - Math.sin(a + b) * head);
        l.stroke();
      }
    });
  }, 0.55);
  // Question and answer: the structure, outlined.
  g.setTransform(f.s, 0, 0, f.s, f.x, f.y);
  g.lineCap = g.lineJoin = "round";
  for (let [i, state] of show.marks || []) {
    g.strokeStyle = g.fillStyle = state === "ok" ? "#7ee2a8" : state === "bad" ? CHALK.bad : "#ffffff";
    let edge = (2.4 * dpr) / f.s;
    for (let [t, , width, d] of i.d) {
      if (t === "S" || (i.o && t !== "O" && t !== "D")) continue;
      let shape = t === "O" || t === "D" ? oval(d, 9) : t === "A" || t === "E" ? closed(d) : null;
      g.globalAlpha = shape ? 0.28 : 0.6;
      if (shape) g.fill(shape);
      g.lineWidth = shape ? edge : width + 2 * edge;
      if (shape) g.globalAlpha = 1;
      for (let p of shape ? [shape] : t === "H" ? d.map(open2) : [t === "AA" ? closed(d) : open2(d)]) g.stroke(p);
      g.globalAlpha = 1;
    }
  }
  // Initials, in white on muscles and bones, else in the colour of the structure.
  g.textAlign = "center";
  g.textBaseline = "middle";
  let text = (s, [x, y, size], color) => {
    g.font = `500 ${size}px "IBM Plex Sans", system-ui, sans-serif`;
    g.lineWidth = size * 0.2;
    g.strokeStyle = BOARD;
    g.globalAlpha = 0.8;
    g.strokeText(s, x, y);
    g.globalAlpha = 1;
    g.fillStyle = color;
    g.fillText(s, x, y);
  };
  // A label written apart is tied to its structure by a thin line.
  let labelled = (i) => i.l && show.names !== "none" && (!show.names || show.names === "all" || show.names.has(i));
  for (let i of items) {
    if (!labelled(i) || show.marks?.get(i) === "ask") continue;
    let [x, y, size] = i.l,
      half = sigle(i).length * size * 0.31 + 8,
      best = null;
    for (let [t, , , d] of i.d) {
      if (t === "S" || (i.o && t !== "O" && t !== "D")) continue;
      let pts = t === "O" || t === "D" ? [d[0], d[1]] : t === "H" ? d.flat() : d;
      for (let k = 0; k < pts.length; k += 2) {
        let gap = Math.hypot(pts[k] - x, pts[k + 1] - y);
        if (!best || gap < best[0]) best = [gap, pts[k], pts[k + 1], t === "O" || t === "D" ? Math.min(d[2], d[3]) + 6 : 4];
      }
    }
    if (!best) continue;
    let [gap, bx, by, stop] = best,
      ux = (bx - x) / gap,
      uy = (by - y) / gap,
      from = Math.min(half / Math.abs(ux || 1e-6), (size * 0.55) / Math.abs(uy || 1e-6));
    if (gap - from - stop < 38 || i.areas.some((d) => within(d, x, y))) continue;
    g.globalAlpha = 0.5;
    g.strokeStyle = CHALK[i.col];
    g.lineWidth = Math.max(2.5, dpr / f.s);
    g.beginPath();
    g.moveTo(x + ux * from, y + uy * from);
    g.lineTo(bx - ux * stop, by - uy * stop);
    g.stroke();
    g.globalAlpha = 1;
  }
  for (let i of items) {
    if (show.marks?.get(i) === "ask") text("?", [...i.c, i.o ? Math.max(60, i.o[3] * 1.8) : 72], "#ffffff");
    else if (labelled(i)) text(i.s, i.l, i.k === "m" || i.k === "o" || i.col === "brun" || i.col === "noir" ? CHALK.blanc : CHALK[i.col]);
  }
}

// ---- Scores: the best of each exercise, in this browser.
function scores() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || {};
  } catch {
    return {};
  }
}
function keepScore(id, what, good, total) {
  if (!total) return;
  let s = scores(),
    v = Math.round((100 * good) / total);
  (s[id] ||= {})[what] = Math.max(v, s[id][what] ?? 0);
  try {
    localStorage.setItem(KEY, JSON.stringify(s));
  } catch {}
}

// ---- Screens. The board above (or on the left), the panel below (or on the right): title, text, body, buttons.
const EXERCISES = [
  ["voir", "Observer", "La coupe légendée : touchez une structure pour son nom et ses rapports."],
  ["nommer", "Nommer", "La coupe sans légende : nommez la structure montrée, ou touchez celle qu'on demande."],
  ["completer", "Compléter", "Il manque des structures, d'abord des vaisseaux, des nerfs et des muscles : remettez-les à leur place."],
  ["dessiner", "Dessiner", "Tableau vide : dessinez, puis comparez étape par étape."],
];
// view: how the student's drawing and the section are compared, « beside » one another, « over » one another, or the section « alone ».
let choice = { zone: "", how: "nommer", model: false, view: "beside" };
function panel(title, sub, text) {
  $("#tpTitle", box).textContent = title;
  $("#tpSub", box).textContent = sub || "";
  let p = $("#tpText", box),
    body = $("#tpBody", box),
    foot = $("#tpFoot", box);
  p.textContent = text || "";
  p.hidden = !text;
  body.textContent = foot.textContent = "";
  $("#tpScroll", box).scrollTop = 0;
  return { body, foot };
}
function onBoard(yes) {
  box.classList.toggle("tpMenu", !yes);
  box.classList.toggle("tpDraw", choice.how === "dessiner"); // the board as large as the text allows
  box.classList.remove("tpSteps");
  $("#tpTools", box).hidden = true;
  $("#tpViews", box).hidden = !yes;
  $("#tpSplit", box).hidden = true;
  splitBoard(null);
}
// The board in two: the student's drawing and the section with what show says, side by side on a wide board, one above the other on a tall one
// (a phone held upright). Zoom and moves are shared. show null: one board again.
const stacked = () => {
  let s = $("#tpStage", box);
  return s.clientHeight > s.clientWidth * 0.95;
};
function splitBoard(show) {
  document.body.classList.toggle("topoSplit", !!show);
  box.classList.toggle("tpStacked", !!show && stacked());
  $("#tpTwin", box).hidden = $("#tpMine", box).hidden = $("#tpTrue", box).hidden = !show;
  board.mate = show ? twin : null;
  twin.mate = show ? board : null;
  twin.coupe = show ? board.coupe : null;
  if (!show) return;
  twin.show = show;
  twin.zoom = board.zoom;
  twin.draw();
}
// The 3D model of the region beside the board, in any exercise: app.js shows it in the place left by the class topo3d.
async function model(c) {
  let b = $("#tpModel", box);
  b.setAttribute("aria-pressed", choice.model);
  b.textContent = "Modèle 3D à côté";
  if (!choice.model || !c) return api.model(null);
  b.textContent = "Modèle 3D : chargement…";
  let ok = await api.model(c).catch(() => false);
  if (ok !== null) b.textContent = ok ? "Modèle 3D à côté" : "Modèle 3D indisponible"; // null: another request has replaced this one
}
function orient(C) {
  let [up, right, left] = C.bords, // left: only when it is not the opposite of right (both hemispheres)
    other = {
      Antérieur: "Postérieur",
      Postérieur: "Antérieur",
      Médial: "Latéral",
      Latéral: "Médial",
      Supérieur: "Inférieur",
      Gauche: "Droite",
      Droite: "Gauche",
    };
  $("#tpUp", box).textContent = up;
  $("#tpRight", box).textContent = right;
  $("#tpDown", box).textContent = other[up];
  $("#tpLeft", box).textContent = left || other[right];
}
function menu() {
  screen = "menu";
  onBoard(false);
  model(null);
  board.coupe = null;
  let { body, foot } = panel(
      "Coupes à dessiner",
      "",
      `${coupes.length} coupes d'anatomie topologique, dessinées à la manière du cours. Les coupes transversales se regardent d'en dessous, comme un scanner ; les membres sont ceux du côté droit.`,
    ),
    how = el("div", "tpHow"),
    say = el("p", "tpSay"),
    zones = el("div", "tpZones"),
    cards = el("div", "tpCards"),
    best = scores();
  for (let [k, name] of EXERCISES) {
    let b = button(name, () => ((choice.how = k), menu()));
    b.setAttribute("aria-pressed", choice.how === k);
    how.append(b);
  }
  say.textContent = EXERCISES.find(([k]) => k === choice.how)[2];
  for (let z of ["", ...new Set(coupes.map((c) => c.zone))]) {
    let b = button(z || "Toutes les zones", () => ((choice.zone = z), menu()), "btn sm");
    b.setAttribute("aria-pressed", choice.zone === z);
    zones.append(b);
  }
  let list = coupes.filter((c) => !choice.zone || c.zone === choice.zone);
  for (let c of list) {
    let b = button("", () => start(c), "tpCard"),
      pic = Object.assign(document.createElement("canvas"), { width: 176, height: 176 }),
      txt = el("span"),
      s = best[c.id]?.[choice.how];
    txt.append(
      el("b", "", c.titre),
      el("small", "", c.sous + (choice.how === "voir" ? "" : s == null ? " · pas encore faite" : ` · meilleur score ${s} %`)),
    );
    b.append(pic, txt);
    cards.append(b);
    let g = pic.getContext("2d"),
      k = Math.min(166 / c.w, 166 / c.h);
    g.fillStyle = BOARD;
    g.fillRect(0, 0, 176, 176);
    drawSection(g, c, { names: "none", upto: 6 }, { s: k, x: (176 - c.w * k) / 2 - c.x * k, y: (176 - c.h * k) / 2 - c.y * k }, 1);
  }
  body.append(how, say, zones, cards);
  foot.append(button("Une coupe au hasard", () => start(list[Math.floor(Math.random() * list.length)]), "btn primary"));
}
function start(c) {
  onBoard(true);
  board.set(c);
  board.free = false;
  board.hideStrokes = false;
  orient(c);
  model(c);
  $("#tpModel", box).onclick = () => ((choice.model = !choice.model), model(c));
  ({ voir: look, nommer: naming, completer: missing, dessiner: drawing })[(screen = choice.how)](c);
}
const asked = (c) => c.items.filter((i) => i.q !== 0);
function ending(c, foot, again) {
  foot.append(button("Voir en 3D", () => api.view3d(c)));
  if (again) foot.append(button("Recommencer", () => start(c)));
  foot.append(button("Autre coupe", menu, "btn primary"));
}
function about(c) {
  let p = el("p", "tpNote");
  p.textContent = `Schéma de synthèse, dans la disposition du cours : il réunit plusieurs niveaux, et vaisseaux, nerfs et fascias sont grossis.${c.note ? " " + c.note : ""} « Voir en 3D » montre les vraies proportions.`;
  return p;
}

// ---- Look at the section
function look(c) {
  board.free = true;
  let page = (i) => {
    let { body, foot } = panel(
      i ? i.fr : c.titre,
      i ? (i.s ? `${sigle(i)} · ` : "") + c.titre : `${c.sous} · coupe ${c.num} de la liste d'examen`,
      i ? i.r : "Touchez une structure. Pincez pour agrandir.",
    );
    if (!i) {
      let list = el("div", "tpList");
      for (let x of c.items) list.append(button((x.s ? `${sigle(x)} · ` : "") + x.fr, () => choose(x), "btn sm"));
      body.append(list, about(c));
    } else foot.append(button("Toutes les structures", () => choose(null)));
    ending(c, foot);
  };
  let choose = (i) => {
    board.show = i ? { marks: new Map([[i, "ok"]]) } : {};
    board.draw();
    api.light(i?.en);
    page(i);
  };
  // A touch on the model beside: the same structure on the section.
  board.fromModel = (en) => choose(c.items.find((i) => i.en === en) || null);
  board.tap = (x, y) => choose(board.hit(x, y));
  page(null);
}

// ---- Name: one question out of two shows a structure and gives four names, the other gives a name and waits for a touch.
const SERIES = 12;
function naming(c) {
  let all = asked(c),
    deck = shuffle(all).slice(0, SERIES),
    known = new Set(),
    n = 0,
    good = 0;
  let next = () => {
    let i = deck[n++];
    if (!i) return end();
    api.fresh(); // « Suivante » touched twice must not answer « Je ne sais pas »
    let show = n % 2 === 1,
      done = false;
    let answer = (pick) => {
      if (done) return;
      done = true;
      let right = pick === i;
      good += right;
      if (i.en) api.record(i.en, right);
      known.add(i);
      api.light(i.en);
      board.tap = null;
      board.show = { names: known, marks: new Map([...(right || !pick ? [] : [[pick, "bad"]]), [i, "ok"]]) };
      board.draw();
      let { body, foot } = panel(
        right ? "Juste" : `Non : ${pick ? pick.fr : "rien n'est dessiné là"}`,
        `${n} sur ${deck.length} · ${good} juste${good > 1 ? "s" : ""}`,
      );
      let b = el("div", "tpAnswer " + (right ? "ok" : "bad"));
      b.append(el("b", "", named(i)), el("p", "", i.r));
      body.append(b);
      let go = button(n < deck.length ? "Suivante" : "Terminer", next, "btn primary");
      foot.append(go);
      go.focus({ preventScroll: true });
    };
    api.light();
    board.show = { names: known, marks: new Map(show ? [[i, "ask"]] : []) };
    board.draw();
    let { body, foot } = panel(show ? "Quelle est cette structure ?" : `Touchez : ${i.fr}`, `${n} sur ${deck.length} · ${c.titre}`);
    if (show) {
      // Wrong names of the same kind first: a nerve among nerves.
      let same = shuffle(all.filter((x) => x !== i && x.fr !== i.fr && x.k === i.k)),
        rest = shuffle(all.filter((x) => x.k !== i.k));
      let list = el("div", "tpChoices"),
        names = new Map([...same, ...rest].map((x) => [x.fr, x]));
      for (let x of shuffle([i, ...[...names.values()].slice(0, 3)])) list.append(button(x.fr, () => answer(x)));
      body.append(list);
      board.tap = null;
    } else board.tap = (x, y) => answer(board.hit(x, y));
    foot.append(button("Je ne sais pas", () => answer(null)));
  };
  let end = () => {
    api.fresh();
    keepScore(c.id, "nommer", good, deck.length);
    board.show = {};
    board.draw();
    let { body, foot } = panel(
      `${good} sur ${deck.length}`,
      c.titre,
      good === deck.length ? "Sans faute." : "Les structures manquées reviendront dans « À revoir aujourd'hui ».",
    );
    body.append(about(c));
    ending(c, foot, true);
  };
  next();
}

// ---- Put back what is missing. A place is right inside the structure or close to it, provided that no other vessel or nerve is closer.
const vessel = (i) => i.o || "avngsc".includes(i.k), // vessels, nerves and nodes, cut across or drawn along
  placeable = (i) => i.o || i.areas.length || i.d.some(([t]) => ["L", "AA", "T", "H"].includes(t));
function missing(c) {
  let all = asked(c).filter((i) => i.s && placeable(i)),
    main = shuffle(all.filter(vessel)).slice(0, 5),
    muscles = shuffle(all.filter((i) => i.k === "m" && i.areas.length)).slice(0, 2),
    gone = [...main, ...muscles],
    put = new Map(),
    now;
  // Brain, eye, pelvis: too few vessels and muscles, the other structures complete the exercise.
  if (gone.length < 5) gone.push(...shuffle(all.filter((i) => !gone.includes(i))).slice(0, 5 - gone.length));
  now = gone[0];
  board.show = { hide: new Set(gone) };
  let page = () => {
    let left = gone.filter((i) => !put.has(i)),
      { body, foot } = panel(
        now ? `Où passe : ${now.fr} ?` : "Tout est placé",
        `${put.size} sur ${gone.length} · ${c.titre}`,
        now ? "Touchez sa place sur la coupe." : "Touchez un nom pour le déplacer, ou corrigez.",
      ),
      list = el("div", "tpList");
    for (let i of gone) {
      let b = button(`${put.has(i) ? "✓ " : ""}${i.fr}`, () => ((now = i), page()), "btn sm");
      b.setAttribute("aria-pressed", i === now);
      list.append(b);
    }
    body.append(list);
    let end = button(left.length ? `Corriger (${left.length} à placer)` : "Corriger", correct, "btn" + (left.length ? "" : " primary"));
    foot.append(end);
    board.pins = [...put].map(([i, [x, y]]) => ({ x, y, label: sigle(i) }));
    board.draw();
  };
  board.tap = (x, y) => {
    if (!now) return;
    put.set(now, [x, y]);
    now = gone.find((i) => !put.has(i)) || null;
    page();
  };
  let judge = (i) => {
    let p = put.get(i);
    if (!p) return { right: false, why: "Pas placé." };
    let [x, y] = p,
      to = i.c,
      other = null,
      right;
    if (vessel(i)) {
      let gap = (k) => board.reach(k, x, y),
        d = gap(i);
      other = c.items.filter((k) => vessel(k) && k !== i && gap(k) < d).sort((a, b) => gap(a) - gap(b))[0];
      right = d === 0 || (d <= 45 && !other);
      if (other && gap(other) > 20) other = null;
    } else {
      right = board.reach(i, x, y) <= (i.areas.length ? 0 : 45);
      other = c.items.filter((k) => k !== i && board.inside(k, x, y)).at(-1);
    }
    if (right) return { right, p };
    // Which way: « Un peu trop en dehors ». A scheme has no millimetres.
    let dx = x - to[0],
      dy = y - to[1],
      [up, side, both] = c.bords,
      outward = both && to[0] < c.x + c.w / 2 ? -1 : 1, // left hemisphere of the drawing: outside is on the left
      word = {
        Antérieur: ["en avant", "en arrière"],
        Postérieur: ["en arrière", "en avant"],
        Médial: ["en dedans", "en dehors"],
        Latéral: ["en dehors", "en dedans"],
        Supérieur: ["haut", "bas"],
        Gauche: ["vers la gauche du sujet", "vers la droite du sujet"],
        Droite: ["vers la droite du sujet", "vers la gauche du sujet"],
      },
      way = Math.abs(dx) > Math.abs(dy) ? word[side][dx * outward > 0 ? 0 : 1] : word[up][dy < 0 ? 0 : 1];
    return {
      right: false,
      p,
      to,
      why: `Posé ${Math.hypot(dx, dy) < 130 ? "un peu " : ""}trop ${way}${other ? `, à la place de : ${other.fr}` : ""}.`,
    };
  };
  let correct = () => {
    api.fresh();
    board.tap = null;
    let good = 0,
      rows = gone.map((i) => {
        let j = judge(i);
        good += j.right;
        if (i.en) api.record(i.en, j.right);
        return [i, j];
      });
    keepScore(c.id, "completer", good, gone.length);
    board.show = { marks: new Map(rows.map(([i, j]) => [i, j.right ? "ok" : "bad"])) };
    board.pins = rows
      .filter(([, j]) => j.p)
      .map(([i, j]) => ({ x: j.p[0], y: j.p[1], label: "✗", state: j.right ? "ok" : "bad", to: j.to }));
    board.draw();
    let { body, foot } = panel(`${good} sur ${gone.length}`, c.titre);
    for (let [i, j] of rows.sort((a, b) => a[1].right - b[1].right)) {
      let b = el("div", "tpAnswer " + (j.right ? "ok" : "bad"));
      b.append(el("b", "", named(i)), el("p", "", (j.why ? j.why + " " : "") + i.r));
      body.append(b);
    }
    body.append(about(c));
    ending(c, foot, true);
  };
  page();
}

// ---- Draw the whole section, on the screen or on paper, then compare it with the atlas one step at a time and tick what was there.
const PENS = [
  ["Os et peau", "#eeece2"],
  ["Fascias et veines", "#5b9bea"],
  ["Muscles", "#b58a62"],
  ["Artères", "#ef7a6b"],
  ["Nerfs", "#8fd66f"],
  ["Nerfs cutanés", "#f1e24b"],
];
function drawing(c) {
  let tools = $("#tpTools", box),
    pens = tools.firstElementChild;
  tools.hidden = false;
  pens.textContent = "";
  let choose = (k) => {
    board.pen = PENS[k][1];
    [...pens.children].forEach((b, j) => b.setAttribute("aria-pressed", j === k));
  };
  PENS.forEach(([name, color], k) => {
    let b = button("", () => choose(k), "tpPen");
    b.style.setProperty("--c", color);
    b.title = name;
    b.setAttribute("aria-label", `Craie : ${name}`);
    pens.append(b);
  });
  choose(0);
  let given = { upto: 0 }; // what is under the student's strokes: nothing, or the bones asked for
  board.show = given;
  board.draw();
  $("#tpUndo", box).onclick = () => (board.strokes.pop(), board.draw());
  $("#tpClear", box).onclick = () => {
    if (board.strokes.length < 4 || confirm("Effacer tout le dessin ?")) ((board.strokes = []), board.draw());
  };
  let { body, foot } = panel(
      `Dessinez : ${c.titre}`,
      c.sous,
      "Au doigt ici, ou sur une feuille. Dans l'ordre du cours : os, peau et fascias, muscles, vaisseaux, nerfs, puis ce qui est sous la peau.",
    ),
    help = button("Me donner les os", () => {
      given = { upto: 1, names: "none" };
      board.show = given;
      board.draw();
      help.disabled = true;
    });
  foot.append(
    button("Choisir une autre coupe", menu),
    help,
    button("Corriger", () => compare(1), "btn primary"),
  );

  // What the correction shows, and the three ways to compare it with the drawing (#tpSplit), offered only when something was drawn here.
  let shown = {},
    split = $("#tpSplit", box),
    view = () => {
      let drawn = board.strokes.length > 0,
        two = drawn && choice.view === "beside";
      split.hidden = !drawn;
      for (let b of split.children) {
        b.setAttribute("aria-pressed", b.dataset.v === choice.view);
        b.onclick = () => ((choice.view = b.dataset.v), view());
      }
      board.hideStrokes = choice.view === "alone";
      board.show = two ? given : shown;
      splitBoard(two ? shown : null);
      board.draw();
    };
  let had = new Set();
  let steps = [1, 2, 3, 4, 5, 6, 7].filter((e) => c.items.some((i) => i.e === e));
  let compare = (e) => {
    tools.hidden = true;
    board.pen = null;
    board.free = true;
    shown = { upto: e };
    let k = steps.indexOf(e),
      { body, foot } = panel(
        STEPS[e],
        `Étape ${k + 1} sur ${steps.length} · ${c.titre}`,
        e === 7 ? "Par où passe le chirurgien :" : "Cochez ce que vous aviez dessiné, au bon endroit.",
      ),
      list = el("div", "tpTicks");
    if (e === 7) for (let i of c.items.filter((i) => i.k === "w")) body.append(el("b", "", i.fr), el("p", "", i.r));
    for (let i of asked(c).filter((i) => i.e === e)) {
      let l = el("label"),
        t = Object.assign(el("input"), { type: "checkbox", checked: had.has(i), onchange: () => (t.checked ? had.add(i) : had.delete(i)) }),
        s = el("span");
      s.append(el("b", "", named(i)), el("small", "", i.r));
      l.append(t, s);
      list.append(l);
    }
    body.append(list);
    // The same two buttons at every step, at the same place: pressed twice, « Étape suivante » goes two steps on.
    let before = button("Précédente", () => compare(steps[k - 1])),
      last = k + 1 === steps.length;
    before.disabled = !k;
    foot.append(before, button(last ? "Terminer" : "Étape suivante", () => (last ? end() : compare(steps[k + 1])), "btn primary"));
    if (!box.classList.contains("tpSteps")) api.fresh();
    box.classList.add("tpSteps");
    view();
  };
  let end = () => {
    let all = asked(c),
      out = all.filter((i) => !had.has(i));
    for (let i of all) if (i.en) api.record(i.en, had.has(i));
    keepScore(c.id, "dessiner", had.size, all.length);
    shown = { marks: new Map(out.map((i) => [i, "bad"])) };
    api.fresh();
    view();
    let { body, foot } = panel(
      `${had.size} sur ${all.length}`,
      c.titre,
      out.length ? "Ce qu'il manquait est entouré sur la coupe, et reviendra dans « À revoir aujourd'hui »." : "Rien ne manquait.",
    );
    if (out.length) {
      let ul = el("ul");
      for (let i of out) ul.append(el("li", "", named(i)));
      body.append(ul);
    }
    body.append(about(c));
    ending(c, foot, true);
  };
}

// ---- Entry and exit
export async function open(given) {
  api = given;
  box = api.box;
  cancelled = false;
  board ||= new Board($("#tpBoard", box));
  twin ||= new Board($("#tpTwin", box));
  if (!coupes) {
    let r = await fetch("data/topo.json");
    if (!r.ok) throw new Error("HTTP " + r.status);
    coupes = (await r.json()).coupes.map(prepare);
  }
  if (cancelled) return;
  box.hidden = false;
  menu();
}
export function close() {
  cancelled = true;
  if (!box) return;
  box.hidden = true;
  splitBoard(null);
  board.coupe = null;
  board.strokes = [];
}
// A structure touched on the model beside: only « Observer » answers, elsewhere it would give the solution.
export const touched = (en) => screen === "voir" && board.fromModel?.(en);
export const state = () => ({ screen, board, twin, coupes });
export { drawSection, prepare }; // outils/topo/voir.mjs
export { Board }; // muettes.js
