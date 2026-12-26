// ---- Pool of workers for the geometry (calculs.js), one per core less the one of the page. They start when the first jobs come, and
// stop after a while without work, which gives their memory back. Each runs a copy of moteur.js and calculs.js made by the page from its own
// files (blob): the same version as the page, offline too, whatever the service worker keeps. Where workers cannot start (Firefox before 114),
// the page runs the jobs itself, in slices. ?fils=N in the URL sets their number, 0 for none.
import * as calculs from "./calculs.js";
import * as moteur from "./moteur.js";

const asked = new URLSearchParams(location.search).get("fils"),
  LIMIT = asked === null ? Math.max(1, (navigator.hardwareConcurrency || 2) - 1) : Math.max(0, +asked || 0),
  AHEAD = { flesh: 2, blend: 2, follow: 2 }, // short jobs are sent two at a time to a worker: it does not wait for the page between them
  REST = 15000,
  SLICE = 10;
let workers = [],
  waiting = [],
  number = 0,
  limit = LIMIT, // lowered when the browser refuses one more
  local = !LIMIT, // the page does the work
  localBusy = false,
  rest = 0,
  entry = null;
const localKeys = new Set();

const source = () =>
  (entry ||= Promise.all(
    ["moteur.js", "calculs.js"].map((f) =>
      fetch(new URL(f, import.meta.url)).then((r) => {
        if (!r.ok) throw new Error(f + " " + r.status);
        return r.text();
      }),
    ),
  ).then(([m, c]) => {
    const url = (text) => URL.createObjectURL(new Blob([text], { type: "text/javascript" }));
    return url(`import { serve } from "${url(c.replace('"./moteur.js"', JSON.stringify(url(m))))}";\nserve();`);
  }));

function giveUp(e) {
  if (local || workers.some((w) => w.ready)) return;
  console.warn("Calculs dans la page", e);
  local = true;
  pump();
}
async function hire() {
  const w = { jobs: new Map(), keys: new Set(), ready: false, slow: false, dead: false, thread: null };
  workers.push(w);
  // Slow to come (weak network): the page starts the work, the worker takes over if it arrives.
  const late = setTimeout(() => {
    w.slow = true;
    giveUp("ouvrier trop lent");
    pump();
  }, 10000);
  const lost = (e) => {
    clearTimeout(late);
    if (w.dead) return;
    w.dead = true;
    w.thread?.terminate();
    workers = workers.filter((x) => x !== w);
    // Its jobs go to another one, once, if the page still has their data.
    for (const j of w.jobs.values())
      if (j.on || j.transfer.length || j.again) j.ko(new Error("ouvrier perdu"));
      else (j.again = true), waiting.push(j);
    if (!w.ready) {
      limit = workers.length;
      giveUp(e);
    }
    pump();
  };
  try {
    const [url, module] = await Promise.all([source(), moteur.start()]);
    if (w.dead) return clearTimeout(late);
    w.thread = new Worker(url, { type: "module" });
    w.thread.onerror = (e) => lost(e.message || "ouvrier en erreur");
    w.thread.onmessageerror = () => lost("message illisible");
    w.thread.onmessage = ({ data }) => {
      if (data.failed) return lost(data.failed);
      if (data.ready) {
        clearTimeout(late);
        w.ready = true;
        local = false;
        return pump();
      }
      const j = w.jobs.get(data.id);
      w.jobs.delete(data.id);
      if (data.error) j.ko(new Error(data.error));
      else j.ok({ out: data.out, ms: data.ms, worker: w });
      pump();
    };
    w.thread.postMessage({ module });
  } catch (e) {
    lost(e);
  }
}

// Workers started before their first job: two while the first file is on its way, all when a layer is about to be asked for.
export function warm(n = 2) {
  while (!local && workers.length < Math.min(n, limit)) hire();
}
// Run a job of calculs.js. msg: its data, whose arrays in `transfer` are given away; shared: [{ key, kind, data() }], what it reads besides,
// sent only to a worker that does not hold it; rank(): the lowest goes first; on: the worker that must do it.
export function run(kind, msg, { transfer = [], shared = [], rank = () => 1, on = null } = {}) {
  return new Promise((ok, ko) => {
    waiting.push({ id: ++number, kind, msg, transfer, shared, rank, on, ok, ko });
    clearTimeout(rest);
    rest = 0;
    if (waiting.length === 1) queueMicrotask(pump);
  });
}
function pump() {
  if (waiting.length) {
    const ranks = new Map(waiting.map((j) => [j, j.rank()]));
    waiting.sort((a, b) => ranks.get(a) - ranks.get(b) || a.id - b.id);
  }
  const left = [];
  for (const j of waiting) {
    if (j.on && (j.on.dead || j.on === "page")) {
      if (j.on === "page") left.push(j);
      else j.ko(new Error("ouvrier perdu"));
      continue;
    }
    if (local && !j.on) {
      left.push(j);
      continue;
    }
    // The least busy; among equals the one that already holds the most of what the job reads.
    let best = null,
      held = -1;
    for (const w of j.on ? [j.on] : workers) {
      if (!w.ready || w.jobs.size >= (AHEAD[j.kind] || 1)) continue;
      const h = j.shared.reduce((n, s) => n + w.keys.has(s.key), 0);
      if (!best || w.jobs.size < best.jobs.size || (w.jobs.size === best.jobs.size && h > held)) (best = w), (held = h);
    }
    if (!best) {
      left.push(j);
      continue;
    }
    send(best, j);
  }
  waiting = left;
  if (waiting.some((j) => j.on === "page" || (local && !j.on))) runHere();
  // One more worker for each job that found none free.
  let room = local ? 0 : Math.min(limit - workers.length, waiting.filter((j) => !j.on).length - workers.filter((w) => !w.ready && !w.slow).length);
  while (room-- > 0) hire();
  if (!rest && workers.length && !waiting.length && workers.every((w) => (w.ready || w.slow) && !w.jobs.size)) rest = setTimeout(dismiss, REST);
}
function send(w, j) {
  try {
    const fresh = j.shared.filter((s) => !w.keys.has(s.key)).map((s) => ({ key: s.key, kind: s.kind, data: s.data() }));
    w.jobs.set(j.id, j);
    w.thread.postMessage({ id: j.id, kind: j.kind, msg: j.msg, shared: fresh }, j.transfer);
    fresh.forEach((s) => w.keys.add(s.key));
  } catch (e) {
    w.jobs.delete(j.id);
    j.ko(e);
  }
}
function dismiss() {
  rest = 0;
  for (const w of workers) {
    w.dead = true;
    w.thread?.terminate();
  }
  workers = [];
}
// The parts of structures held by the workers are not needed any more. The tendon grid stays: it holds distances not collected yet.
export function forget() {
  const drop = (keys) => [...keys].forEach((k) => k.startsWith("grid") || keys.delete(k));
  for (const w of workers) {
    drop(w.keys);
    if (w.ready) w.thread.postMessage({ forget: true });
  }
  drop(localKeys);
  calculs.forget();
}
const pause = () => new Promise((r) => setTimeout(r));
async function runHere() {
  if (localBusy) return;
  localBusy = true;
  let t = performance.now();
  for (let k; (k = waiting.findIndex((j) => j.on === "page" || (local && !j.on))) >= 0; ) {
    const [j] = waiting.splice(k, 1),
      begin = performance.now();
    try {
      await moteur.start();
      for (const s of j.shared)
        if (!localKeys.has(s.key)) {
          calculs.share({ key: s.key, kind: s.kind, data: s.data() });
          localKeys.add(s.key);
        }
      let out = calculs.jobs[j.kind](j.msg);
      if (out && out.next)
        for (let step; ; ) {
          if ((step = out.next()).done) {
            out = step.value;
            break;
          }
          if (performance.now() - t > SLICE) await pause(), (t = performance.now());
        }
      j.ok({ out, ms: performance.now() - begin, worker: "page" });
    } catch (e) {
      j.ko(e);
    }
    if (performance.now() - t > SLICE) await pause(), (t = performance.now());
  }
  localBusy = false;
}
export const state = () => ({ limit, workers: workers.length, local, waiting: waiting.length, running: workers.reduce((n, w) => n + w.jobs.size, 0) });
