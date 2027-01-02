import * as moteur from "../../moteur.js";
import * as ouvriers from "../../ouvriers.js";
import { p1Fix, p3Gen } from "../../calculs.js";
import { landmarks, layers, names, p1Busy, p1Q, setP1Busy, structById } from "../coeur/etat.js";
import { requestRender } from "../coeur/scene.js";
import { chunkWrite } from "../rendu/materiaux.js";
import { P1_APO, fixRun, p1Apo, p1Part, p3Join, p4All, partCopy, partRefs } from "./corrections.js";
import { twAgain } from "../rendu/fibres.js";
import { bvWarm, loadLayer } from "./chargement.js";

// ---- Queue of the fixes. Each runs in a worker, on copies of what it reads; two run at the same time unless one writes what the other
// reads or writes, in which case they keep their order: the result is that of the queue run one by one.
// A fix: reads, writes (structures), make() -> job of calculs.js { kind, msg, shared } or null, done(result) -> line of the log.
function fixAdd(F) {
  p1Q.push({ reads: [], ...F, reads: (F.reads || []).filter(Boolean), writes: F.writes.filter(Boolean), on: false });
}
function fixStart() {
  if (!p1Q.length || p1Busy) return;
  setP1Busy(true);
  fixPump();
}
var fixWait = 0;
function fixPump() {
  if (!p1Q.length) {
    // One frame at the end: each one sends whole chunks to the graphics card again.
    requestRender();
    setP1Busy(false);
    bvWarm();
    ouvriers.forget();
    return p4All();
  }
  // Nor while a round of tendon weights is to come: it reads the muscles as they are before the fixes.
  if (twAgain || layers.some((s) => s.state === "loading")) {
    fixWait ||= setTimeout(() => ((fixWait = 0), fixPump()), 60);
    return;
  }
  let R = new Set(),
    W = new Set();
  for (let F of p1Q.slice()) {
    if (!F.on && !F.writes.some((s) => R.has(s) || W.has(s)) && !F.reads.some((s) => W.has(s))) fixLaunch(F);
    F.reads.forEach((s) => R.add(s));
    F.writes.forEach((s) => W.add(s));
  }
}
async function fixLaunch(F) {
  F.on = true;
  try {
    let J = F.make();
    if (J) {
      let at = F.writes.map((s) => s.chunk),
        { out, ms } = await ouvriers.run(J.kind, J.msg, { shared: J.shared, rank: () => 2 });
      if (F.writes.every((s, k) => s.chunk === at[k])) {
        let line = F.done(out);
        if (line) p1Log.push({ ...line, ms: Math.round(ms) });
      }
    }
  } catch (e) {
    console.error("Phase 1", e);
  }
  await null; // a fix with nothing to do ends after the loop that launched it
  p1Q.splice(p1Q.indexOf(F), 1);
  fixPump();
}
// The muscles are loaded (hidden) with the nerves and vessels, so their corrected courses do not depend on the layers shown.
var p1Log = [];
function loadFixMuscles() {
  if (layers.some((s) => /^(nervous|arteries|veins)$/.test(s.key) && s.state !== "off" && !s.ready)) {
    let m = layers.find((s) => s.key === "muscular");
    if (m && m.state === "off" && !m.promise && !m.failed) loadLayer(m).catch(() => {});
  }
}
// Run when a layer is complete, not file by file, and the queue waits for the layers on their way: a fix that uses what is loaded of its
// group or anchors gave another result when a file came late.
function applyPhase1AnatomicalFixes() {
  loadFixMuscles();
  for (let sd of ["l", "r"]) {
    let S = (k) => structById.get(k + "." + sd) || structById.get(k),
      P = (k) => p1Part(S(k));
    p1Fix.forEach((F, fi) => {
      let ids = F.ids || [F.id],
        sts = ids.map(S).filter(Boolean),
        key = "p1c" + fi;
      if (!sts.length || sts.some((s) => !s.chunk || layers[s.sys].ready) || sts.every((s) => s[key] === s.chunk) || F.refs.some((k) => !P(k))) return;
      sts.forEach((s) => (s[key] = s.chunk));
      fixRun(1, fi, S, () => sts.every((s) => s[key] === s.chunk));
    });
    p3Gen.forEach((G, n) => {
      let st = S(G.id);
      if (!st || !st.chunk || layers[st.sys].ready || st.p3 || G.refs.some((k) => !P(k))) return;
      st.p3 = 1;
      fixAdd({
        reads: G.refs.map(S),
        writes: [st],
        make() {
          let { refs, shared } = partRefs(G.refs, S, true);
          return { kind: "generate", msg: { list: 3, n, target: partCopy(st), refs }, shared };
        },
        done(g) {
          if (g) p3Join(st, g);
          return { id: st.id, gen: g ? g.idx.length / 3 : 0 };
        },
      });
    });
    let ra = S("Rectus abdominis muscle"),
      hip = landmarks.find((l) => names[l.n][0] === "Anterior superior iliac spine" && l.p[0] > 0 === (sd === "l"));
    if (!ra || !ra.chunk || !hip) continue;
    for (let id of P1_APO) {
      let st = S(id);
      if (!st || !st.chunk || layers[st.sys].ready || st.p1a === st.chunk) continue;
      // Written in the weights that come before any tendon (see tendonRounds), then in those shown.
      let A = st.chunk.full.apw,
        base = (st.chunk.apwBase ||= A.slice()),
        fb = st.chunk.fb;
      p1Apo(p1Part(st), p1Part(ra), hip.p, id === P1_APO[0], base);
      let w = base.slice(st.v0, st.v1);
      moteur.smoothWeights(w, st.v0, st.chunk.all, st.i0, st.i1, 10);
      base.set(w, st.v0);
      for (let k = st.v0; k < st.v1; k++) if (!fb || !fb[k]) A[k] = Math.max(A[k], base[k]);
      chunkWrite(st.chunk, st.v0, st.v1, { apw: A });
      st.p1a = st.chunk;
      p1Log.push({
        id: st.id,
        apo: 1,
      });
    }
  }
  if (p1Q.length) fixStart();
  else p4All();
}

export { applyPhase1AnatomicalFixes, fixAdd, fixStart, loadFixMuscles, p1Log };
