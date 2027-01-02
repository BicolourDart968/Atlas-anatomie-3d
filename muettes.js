// ---- « Coupes muettes »: sections of the brain as the neuroanatomy examination shows them, without names nor colours, at the planes that it uses.
// Loaded by app.js (startMuettes) when the mode is opened; draws data/muettes.json and data/muettes/*.png (written by outils/muettes.mjs, which
// gives the format) in the panel and with the board of topo.js. Knows neither three.js nor app.js: open(api) is given {box, record(english
// name, right), answer(right, total), result(id, right, total), last(id), view3d(section), fresh()}.
import { Board } from "./topo.js";

const $ = (s, from = document) => from.querySelector(s);
const el = (tag, cls = "", text = "") => Object.assign(document.createElement(tag), { className: cls, textContent: text });
const button = (text, act, cls = "btn") => Object.assign(el("button", cls, text), { onclick: act });
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    let j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
// Colours of a formalin-fixed slice. The names of the tones are those of outils/muettes/source.mjs.
const FOND = "#20262b",
  TONS = {
    blanc: [236, 226, 203],
    septum: [203, 188, 165],
    gris: [190, 160, 138],
    noyau: [168, 134, 113],
    pale: [205, 176, 146],
    thalamus: [184, 152, 128],
    rouge: [176, 110, 88],
    noir: [84, 68, 64],
    tronc: [214, 194, 166],
    vide: [38, 30, 30],
  },
  MARK = { ask: "#ffffff", ok: "#a6e05f", bad: "#ff8f8f" };
const EXERCISES = [
  ["examen", "Examen", "Comme à l'examen : quelle vue, quelle structure absente, vrai ou faux sur des épingles."],
  ["nommer", "Nommer", "Une épingle sur la coupe : quelle est la structure ?"],
  ["montrer", "Montrer", "Un nom : touchez la structure sur la coupe."],
  ["voir", "Observer", "Touchez la coupe pour lire le nom de chaque structure."],
];
let api, data, box, board, canvas, cancelled, screen, how = "examen", turn = 0;
const pictures = new Map();
const fr = (key) => data.cibles[key][0],
  base = (key) => key.split(".")[0];

// ---- Pictures. scene: {c, w, h, lab: label number of each pixel, pins: [{key, x, y, r}], img}, mirrored for a posterior or a superior view.
async function picture(c) {
  if (!pictures.has(c.id)) {
    let job = (async () => {
      let r = await fetch(`data/muettes/${c.id}.png`);
      if (!r.ok) throw new Error("HTTP " + r.status);
      let bmp = await createImageBitmap(await r.blob(), { colorSpaceConversion: "none" }),
        cv = Object.assign(document.createElement("canvas"), { width: bmp.width, height: bmp.height }),
        g = cv.getContext("2d", { willReadFrequently: true });
      g.drawImage(bmp, 0, 0);
      let px = g.getImageData(0, 0, cv.width, cv.height).data,
        lab = new Uint8Array(cv.width * cv.height);
      for (let k = 0; k < lab.length; k++) lab[k] = px[k * 4];
      return { w: cv.width, h: cv.height, lab };
    })();
    job.catch(() => pictures.delete(c.id));
    pictures.set(c.id, job);
  }
  return pictures.get(c.id);
}
async function scene(c, mirror) {
  let { w, h, lab } = await picture(c);
  if (mirror) {
    let m = new Uint8Array(lab.length);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) m[y * w + x] = lab[y * w + w - 1 - x];
    lab = m;
  }
  let img = Object.assign(document.createElement("canvas"), { width: w, height: h }),
    g = img.getContext("2d"),
    o = g.createImageData(w, h),
    tone = [null, ...c.labels.map((l) => TONS[l[1]])],
    seed = 7;
  for (let k = 0; k < lab.length; k++) {
    let t = tone[lab[k]];
    if (!t) continue;
    seed = (seed * 16807) % 2147483647;
    // A darker line between two tones only: on a real slice nothing separates two gyri of the same grey, nor the corpus callosum from the white matter.
    let side = tone[lab[k + 1]],
      under = tone[lab[k + w]],
      f = ((side && side !== t) || (under && under !== t) ? 0.84 : 1) * (0.97 + (seed % 100) / 1700);
    for (let j = 0; j < 3; j++) o.data[k * 4 + j] = t[j] * f;
    o.data[k * 4 + 3] = 255;
  }
  g.putImageData(o, 0, 0);
  return { c, mirror, x: 0, y: 0, w, h, lab, img, pins: c.epingles.map(([key, x, y, r]) => ({ key, x: mirror ? w - 1 - x : x, y, r })) };
}
const keyAt = (s, x, y) => s.c.labels[s.lab[Math.round(y) * s.w + Math.round(x)] - 1];
// The label under a point, or the nearest one that passes `good`, within `mm`.
function near(s, x, y, mm, good) {
  for (let r = 0; r <= mm * s.c.mm; r += 2)
    for (let a = 0; a < 6.28; a += r ? 2 / r : 7) {
      let u = x + r * Math.cos(a),
        v = y + r * Math.sin(a),
        l = u >= 0 && v >= 0 && u < s.w - 1 && v < s.h - 1 && keyAt(s, u, v);
      if (l && good(l)) return l;
    }
  return null;
}

// ---- The board of topo.js, with a picture and pins: a dot, a line, its number in the margin. show: {pins: [{key, x, y, label, state}], lit: key}.
class Plate extends Board {
  draw() {
    let s = this.coupe,
      c = this.canvas;
    if (!s || !c.clientWidth) return;
    let dpr = Math.min(3, devicePixelRatio || 1),
      w = c.clientWidth,
      h = c.clientHeight;
    if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) ((c.width = Math.round(w * dpr)), (c.height = Math.round(h * dpr)));
    let g = c.getContext("2d"),
      f = this.fit();
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.fillStyle = FOND;
    g.fillRect(0, 0, w, h);
    g.imageSmoothingQuality = "high";
    g.drawImage(s.img, f.x, f.y, s.w * f.s, s.h * f.s);
    if (this.show.lit) g.drawImage(this.light(s, this.show.lit), f.x, f.y, s.w * f.s, s.h * f.s);
    let pins = (this.show.pins || []).map((p) => ({ ...p, px: f.x + p.x * f.s, py: f.y + p.y * f.s })),
      R = 13;
    for (let side of [0, 1]) {
      let list = pins.filter((p) => p.px > w / 2 === !!side).sort((a, b) => a.py - b.py);
      for (let k = 0, y = 0; k < list.length; k++) list[k].ly = y = Math.max(list[k].py - 18, y + 2 * R + 5, R + 22);
      for (let k = list.length - 1, y = h - 22; k >= 0; k--) list[k].ly = y = Math.min(list[k].ly, y - (k === list.length - 1 ? R : 2 * R + 5));
      for (let p of list) p.lx = side ? w - R - 5 : R + 5;
    }
    for (let p of pins) {
      let col = MARK[p.state || "ask"];
      for (let [style, width] of [
        ["rgba(0,0,0,.75)", 4],
        [col, 1.6],
      ]) {
        g.strokeStyle = style;
        g.lineWidth = width;
        g.beginPath();
        g.moveTo(p.px, p.py);
        g.lineTo(p.lx, p.ly);
        g.stroke();
      }
      g.lineWidth = 1.5;
      g.fillStyle = col;
      g.strokeStyle = "#000";
      g.beginPath();
      g.arc(p.px, p.py, 4, 0, 7);
      g.fill();
      g.stroke();
      g.beginPath();
      g.arc(p.lx, p.ly, R, 0, 7);
      g.fill();
      g.stroke();
      g.fillStyle = "#14181b";
      g.font = '600 14px "IBM Plex Sans", sans-serif';
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillText(p.label, p.lx, p.ly + 0.5);
    }
  }
  // The pixels of one structure, tinted.
  light(s, test) {
    if (this.lit?.s === s && this.lit.test === test) return this.lit.cv;
    let cv = Object.assign(document.createElement("canvas"), { width: s.w, height: s.h }),
      g = cv.getContext("2d"),
      o = g.createImageData(s.w, s.h),
      on = s.c.labels.map(test);
    for (let k = 0; k < s.lab.length; k++) if (s.lab[k] && on[s.lab[k] - 1]) o.data.set([255, 150, 60, 150], k * 4);
    g.putImageData(o, 0, 0);
    this.lit = { s, test, cv };
    return cv;
  }
}
const litKey = (key) => (l) => l[2] === key;
function show(s, what) {
  board.show = what;
  if (board.coupe !== s) {
    board.coupe = s;
    board.zoom = { s: 1, x: 0, y: 0 };
  }
  board.draw();
}
// Names of the sides. asked: the question is about the view, only the right and left of the subject are given.
function sides(s, asked) {
  let { axe } = s.c,
    lr = s.mirror ? ["Gauche", "Droite"] : ["Droite", "Gauche"]; // [left of the picture, right]
  let [up, down, left, right] = axe === "z" ? ["Haut", "Bas", ...lr] : axe === "y" ? ["Avant", "Arrière", ...lr] : ["Haut", "Bas", ...(s.mirror ? ["Avant", "Arrière"] : ["Arrière", "Avant"])];
  for (let [id, t] of Object.entries({ tpUp: up, tpDown: down, tpLeft: left, tpRight: right })) $("#" + id, box).textContent = t;
  $("#tpStage", box).classList.toggle("muAsk", !!asked);
}
const VIEWS = { z: ["Vue antérieure", "Vue postérieure"], y: ["Vue inférieure", "Vue supérieure"] };
const viewName = (s) => VIEWS[s.c.axe]?.[+s.mirror] || "";

// ---- Panel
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
  box.classList.remove("tpDraw", "tpSteps", "tpStacked");
  for (let id of ["#tpTools", "#tpViews", "#tpSplit"]) $(id, box).hidden = true;
}
function menu() {
  turn++;
  screen = "menu";
  onBoard(false);
  board.coupe = null;
  let { body, foot } = panel("Coupes muettes", "Neuroanatomie", `${data.coupes.length} coupes du cerveau aux niveaux qui tombent à l'examen, sans légende.`),
    row = el("div", "tpHow"),
    cards = el("div", "tpCards");
  for (let [k, name] of EXERCISES) {
    let b = button(name, () => ((how = k), menu()));
    b.setAttribute("aria-pressed", how === k);
    row.append(b);
  }
  for (let c of data.coupes) {
    let b = button("", () => start([c]), "tpCard"),
      pic = Object.assign(document.createElement("canvas"), { width: 176, height: 176 }),
      txt = el("span"),
      last = api.last(`${how}.${c.id}`);
    txt.append(el("b", "", c.fr), el("small", "", [c.an && `examen ${c.an.join(", ")}`, how !== "voir" && (last ? `dernier score ${last[0]} sur ${last[1]}` : "pas encore faite")].filter(Boolean).join(" · ")));
    b.append(pic, txt);
    cards.append(b);
    let g = pic.getContext("2d");
    g.fillStyle = FOND;
    g.fillRect(0, 0, 176, 176);
    scene(c, false)
      .then((s) => {
        let k = 164 / Math.max(s.w, s.h);
        g.imageSmoothingQuality = "high";
        g.drawImage(s.img, (176 - s.w * k) / 2, (176 - s.h * k) / 2, s.w * k, s.h * k);
      })
      .catch(() => {});
  }
  body.append(row, el("p", "tpSay", EXERCISES.find(([k]) => k === how)[2]), cards);
  if (how === "examen") body.append(el("p", "tpNote", "Coupes calculées sur le modèle de l'atlas : les structures y sont à leur place, l'aspect d'une vraie pièce varie. Les faisceaux de la substance blanche ne sont pas demandés."));
  foot.append(how === "voir" ? button("Une coupe au hasard", () => start([pick(data.coupes)]), "btn primary") : button("Toutes les coupes mélangées", () => start(data.coupes), "btn primary"));
}

// ---- Questions. make: async (section) → {ask(), total}; each question calls done(right, total) once, then next() goes on.
function start(list) {
  onBoard(true);
  screen = how;
  if (how === "voir") return look(list[0]);
  let mixed = list.length > 1,
    id = `${how}.${mixed ? "melange" : list[0].id}`,
    good = 0,
    sum = 0,
    n = 0,
    mine = ++turn;
  let plan = (how === "examen" ? examPlan : how === "nommer" ? pinPlan : touchPlan)(list);
  let next = async () => {
    let q = plan[n++];
    api.fresh();
    if (!q) return end();
    let s = await scene(q.c, q.mirror).catch(() => null);
    if (mine !== turn) return;
    if (!s) return lost(next);
    board.tap = null;
    sides(s);
    q.ask(s, {
      head: `${n} sur ${plan.length}${sum ? ` · ${good} sur ${sum} juste${good > 1 ? "s" : ""}` : ""}${mixed && q.hide ? "" : ` · ${q.c.court}`}`,
      done(right, total = 1, key = "") {
        good += right;
        sum += total;
        let en = key && data.cibles[key][1];
        if (en && total === 1) api.record(en, !!right);
        else api.answer(right, total);
      },
      go(foot) {
        let b = button(n < plan.length ? "Suivante" : "Terminer", next, "btn primary");
        foot.append(b);
        b.focus({ preventScroll: true });
      },
    });
  };
  let end = () => {
    if (sum) api.result(id, good, sum);
    let last = plan.at(-1).c,
      { foot } = panel(`${good} sur ${sum}`, mixed ? "Toutes les coupes" : last.fr, good === sum ? "Sans faute." : how === "examen" ? "" : "Les structures manquées reviendront dans « À revoir aujourd'hui ».");
    board.tap = null;
    board.show = {};
    board.draw();
    if (!mixed) foot.append(button("Voir en 3D", () => api.view3d(last)));
    foot.append(button("Recommencer", () => start(list)), button("Autre coupe", menu, "btn primary"));
  };
  next();
}
function lost(again) {
  let { foot } = panel("La coupe n'a pas pu être chargée", "", "Vérifiez la connexion.");
  foot.append(button("Réessayer", again), button("Autre coupe", menu, "btn primary"));
}
const keysOf = (c) => [...new Set(c.epingles.map((e) => e[0]))];
const absentOf = (c) => {
  let there = new Set([...c.labels.map((l) => base(l[2] || "")), ...(c.sans || []).map(base)]);
  return Object.keys(data.cibles).filter((k) => !k.includes(".") && !there.has(k));
};
// One pin per structure, on either side, no two closer than gap pixels.
function choosePins(s, n, must, gap = 70) {
  let out = [];
  for (let key of [...(must ? [must] : []), ...shuffle(keysOf(s.c).filter((k) => k !== must))]) {
    let p = shuffle(s.pins.filter((q) => q.key === key)).find((q) => out.every((o) => Math.hypot(o.x - q.x, o.y - q.y) > gap));
    if (p) out.push(p);
    if (out.length === n) break;
  }
  return out;
}
function choices(body, list, right, answer) {
  let row = el("div", "tpChoices");
  for (let [name, value] of shuffle(list)) row.append(button(name, () => answer(value === right, name)));
  body.append(row);
}
function verdict(right, head, name, text) {
  let out = panel(right ? "Juste" : "Non", head),
    b = el("div", "tpAnswer " + (right ? "ok" : "bad"));
  b.append(el("b", "", name), el("p", "", text || ""));
  out.body.append(b);
  return out;
}

// Name the pin: four names, two of them of the same kind of tissue.
const toneOf = (c, key) => c.labels.find((l) => l[2] === key)?.[1];
function askPin(key) {
  return (s, { head, done, go }) => {
    let pin = { ...pick(s.pins.filter((p) => p.key === key)), label: "?" };
    show(s, { pins: [pin] });
    let others = shuffle(keysOf(s.c).filter((k) => k !== key && base(k) !== base(key))),
      same = others.filter((k) => toneOf(s.c, k) === toneOf(s.c, key)).slice(0, 2),
      wrong = [...same, ...others.filter((k) => !same.includes(k))].slice(0, 3);
    let { body, foot } = panel("Quelle est cette structure ?", head),
      answer = (right, said) => {
        done(+right, 1, key);
        show(s, { pins: [{ ...pin, state: right ? "ok" : "bad" }], lit: litKey(key) });
        go(verdict(right, head, fr(key), right || !said ? "" : `Vous aviez répondu : ${said}.`).foot);
      };
    choices(body, [key, ...wrong].map((k) => [fr(k), k]), key, answer);
    foot.append(button("Je ne sais pas", () => answer(false)));
  };
}
function askTouch(key) {
  return (s, { head, done, go }) => {
    show(s, {});
    let { foot } = panel(`Touchez : ${fr(key)}`, head, "Pincez pour agrandir."),
      answer = (right, l) => {
        board.tap = null;
        done(+right, 1, key);
        show(s, { lit: litKey(key) });
        go(verdict(right, head, fr(key), right ? "" : l ? `Vous avez touché : ${l[0]}.` : "").foot);
      };
    board.tap = (x, y) => {
      let hit = near(s, x, y, 2, (l) => l[2] === key),
        l = near(s, x, y, 4, () => true);
      if (l) answer(!!hit, l); // a touch beside the brain is not an answer
    };
    foot.append(button("Je ne sais pas", () => answer(false)));
  };
}
const SERIES = 12;
const perKey = (ask) => (list) =>
  shuffle(list.flatMap((c) => keysOf(c).map((key) => ({ c, key }))))
    .slice(0, list.length > 1 ? 20 : SERIES)
    .map(({ c, key }) => ({ c, mirror: false, ask: ask(key) }));
const pinPlan = perKey(askPin),
  touchPlan = perKey(askTouch);

// ---- As in the examination
function askSection(s, { head, done, go }) {
  show(s, {});
  let same = data.coupes.filter((c) => c.axe === s.c.axe && c !== s.c),
    { body, foot } = panel(s.c.axe === "z" ? "Par où passe cette coupe frontale ?" : "Par où passe cette coupe horizontale ?", head),
    answer = (right, said) => {
      done(+right);
      go(verdict(right, head, s.c.fr, right || !said ? "" : `Vous aviez répondu : ${said}.`).foot);
    };
  choices(body, [s.c, ...shuffle(same).slice(0, 3)].map((c) => [c.court[0].toUpperCase() + c.court.slice(1), c]), s.c, answer);
  foot.append(button("Je ne sais pas", () => answer(false)));
}
function askView(s, { head, done, go }) {
  show(s, {});
  sides(s, true);
  let { body, foot } = panel("Cette coupe est-elle vue par devant ou par derrière ?", head, "Le côté du sujet est écrit sur les bords."),
    right = viewName(s),
    why =
      s.c.axe === "z"
        ? `La gauche du sujet est à ${s.mirror ? "gauche" : "droite"} de l'image : on regarde la coupe ${s.mirror ? "par derrière" : "de face, par devant"}.`
        : `L'avant est en haut et la gauche du sujet à ${s.mirror ? "gauche" : "droite"} de l'image : on regarde la coupe ${s.mirror ? "par au-dessus" : "par en dessous, comme un scanner"}.`,
    answer = (ok) => {
      done(+ok);
      go(verdict(ok, head, right, why).foot);
    };
  if (s.c.axe === "y") $("#tpTitle", box).textContent = "Cette coupe est-elle vue par au-dessus ou par en dessous ?";
  choices(body, VIEWS[s.c.axe].map((v) => [v, v]), right, answer);
  foot.append(button("Je ne sais pas", () => answer(false)));
}
function askAbsent(s, { head, done, go }) {
  show(s, {});
  let gone = pick(absentOf(s.c)),
    { body, foot } = panel("Quelle structure ne se voit pas sur cette coupe ?", head),
    there = choosePins(s, 3).map((p) => ({ ...p, state: "ok" })),
    answer = (right, said) => {
      done(+right);
      there.forEach((p, k) => (p.label = k + 1));
      show(s, { pins: there });
      let out = verdict(right, head, `${fr(gone)} : pas sur cette coupe`, right || !said ? "" : `Vous aviez répondu : ${said}.`);
      out.body.append(el("p", "", there.map((p) => `${p.label} : ${fr(p.key)}`).join(" · ")));
      go(out.foot);
    };
  choices(body, [gone, ...there.map((p) => p.key)].map((k) => [fr(k), k]), gone, answer);
  foot.append(button("Je ne sais pas", () => answer(false)));
}
// A statement about pin p: [text, true or false, why]. Either its name or a fact (faits: [text, targets it holds for, targets it may be asked of]).
function statement(s, p, usedFacts) {
  let key = base(p.key),
    want = Math.random() < 0.5,
    facts = shuffle(data.faits.filter((f) => !usedFacts.has(f) && f[1].includes(key) === want && (!f[2] || f[2].includes(key)) && (want || f[2])));
  if (facts.length && Math.random() < 0.55) {
    usedFacts.add(facts[0]);
    return [`La structure ${p.label} ${facts[0][0]}.`, want];
  }
  let others = shuffle(keysOf(s.c).filter((k) => base(k) !== key)),
    same = others.find((k) => toneOf(s.c, k) === toneOf(s.c, p.key));
  return [`Épingle ${p.label} : ${fr(want ? p.key : same || others[0])}.`, want];
}
function askStatements(s, { head, done, go }) {
  let pins = choosePins(s, 5)
      .sort((a, b) => (a.x > s.w / 2) - (b.x > s.w / 2) || a.y - b.y)
      .map((p, k) => ({ ...p, label: k + 1 })),
    used = new Set(),
    list = pins.map((p) => [p, ...statement(s, p, used)]),
    said = list.map(() => null);
  show(s, { pins });
  let { body, foot } = panel("Vrai ou faux ?", head),
    check = button("Corriger", () => mark(), "btn primary");
  check.disabled = true;
  list.forEach(([, text], k) => {
    let row = el("div", "qcmp"),
      vf = el("div", "qcmvf");
    for (let [label, value] of [
      ["Vrai", true],
      ["Faux", false],
    ]) {
      let b = button(label, () => {
        said[k] = value;
        for (let x of vf.children) x.setAttribute("aria-pressed", x === b);
        check.disabled = said.includes(null);
      });
      b.setAttribute("aria-pressed", "false");
      b.setAttribute("aria-label", `${label} : ${text}`);
      vf.append(b);
    }
    row.append(el("p", "", text), vf);
    body.append(row);
  });
  foot.append(check);
  let mark = () => {
    let good = list.filter(([, , v], k) => said[k] === v).length;
    done(good, list.length);
    show(s, { pins: pins.map((p, k) => ({ ...p, state: said[k] === list[k][2] ? "ok" : "bad" })) });
    let out = panel(`${good} sur ${list.length}`, head);
    list.forEach(([p, text, v], k) => {
      let row = el("div", "tpAnswer " + (said[k] === v ? "ok" : "bad"));
      row.append(el("b", "", `${v ? "Vrai" : "Faux"} · `), text);
      if (!v || !text.startsWith("Épingle")) row.append(el("p", "", `${p.label} : ${fr(p.key)}.`));
      out.body.append(row);
    });
    go(out.foot);
  };
}
function examPlan(list) {
  if (list.length === 1) {
    let [c] = list,
      turned = Math.random() < 0.5;
    return [...(VIEWS[c.axe] ? [{ c, mirror: turned, ask: askView }] : []), { c, mirror: false, ask: askAbsent }, { c, mirror: false, ask: askStatements }, { c, mirror: false, ask: askStatements }];
  }
  // All sections, in any order, each with one kind of question; the kinds come round in turn.
  let kinds = [askSection, askStatements, askAbsent, askView],
    k = Math.floor(Math.random() * kinds.length);
  return shuffle(list).map((c) => {
    let ask = c.axe === "x" ? pick([askStatements, askAbsent]) : kinds[k++ % kinds.length];
    return { c, mirror: ask === askView && Math.random() < 0.5, ask, hide: true };
  });
}

// ---- Look at the section, with names
async function look(c) {
  let mine = ++turn,
    s = await scene(c, false).catch(() => null);
  if (mine !== turn) return;
  if (!s) return lost(() => look(c));
  sides(s);
  let page = (l) => {
    show(s, l ? { lit: (q) => q[0] === l[0] } : {});
    let { body, foot } = panel(l ? l[0] : c.fr, l ? c.court : viewName(s), l ? "" : "Touchez une structure. Pincez pour agrandir.");
    if (!l) {
      let list = el("div", "tpList"),
        names = new Map(c.labels.filter((q) => q[2]).map((q) => [q[0], q]));
      for (let q of [...names.values()].sort((a, b) => a[0].localeCompare(b[0]))) list.append(button(q[0], () => page(q), "btn sm"));
      body.append(list);
    } else foot.append(button("Toutes les structures", () => page(null)));
    foot.append(button("Voir en 3D", () => api.view3d(c)), button("Autre coupe", menu, "btn primary"));
  };
  board.tap = (x, y) => page(near(s, x, y, 3, () => true));
  page(null);
}

export async function open(given) {
  api = given;
  box = api.box;
  cancelled = false;
  if (!data) {
    let r = await fetch("data/muettes.json");
    if (!r.ok) throw new Error("HTTP " + r.status);
    data = await r.json();
  }
  if (cancelled) return;
  if (!canvas) {
    canvas = Object.assign(document.createElement("canvas"), { id: "muBoard" });
    canvas.setAttribute("aria-label", "La coupe");
    $("#tpStage", box).prepend(canvas);
    board = new Plate(canvas);
  }
  box.classList.add("muettes");
  box.hidden = false;
  menu();
}
export function close() {
  cancelled = true;
  turn++;
  if (!box) return;
  box.hidden = true;
  box.classList.remove("muettes");
  $("#tpStage", box).classList.remove("muAsk");
  if (board) board.coupe = board.tap = null;
}
export const state = () => ({ screen, board, data, how });
