import { He as Texture } from "../../vendor/three.bundle.js";
import { jobs } from "../../calculs.js";
import * as ouvriers from "../../ouvriers.js";
import { SLICE, chunks, yieldMain } from "../coeur/etat.js";
import { renderer, requestRender } from "../coeur/scene.js";
import { FX } from "./reglages.js";
import { chunkWrite, fT } from "./materiaux.js";

// ---- Fibre textures and tendon weights (apw attribute).
// Fibre textures of the muscles: drawn once by the "fibres" job of calculs.js, in a worker, once the skeleton is on screen or as soon as the
// muscles are asked for (fibDraw). On the page they froze a phone for half a second. fibTex gives them empty at first.
function fibTex() {
  let tx = (srgb) => {
    let t = new Texture();
    t.wrapS = t.wrapT = 1e3;
    t.anisotropy = renderer.capabilities.getMaxAnisotropy();
    if (srgb) t.colorSpace = "srgb";
    return t;
  };
  return { a: tx(true), n: tx(), ta: tx(true), tn: tx(), f: tx() };
}
var fibP; // no initial value: a var is only set when its line is reached, and main() may come first
function fibDraw() {
  return (fibP ||= ouvriers
    .run("fibres", null, { rank: () => 2 })
    .then((r) => r.out)
    .catch(async () => {
      // No canvas in the workers of this browser: drawn here, in slices.
      let work = jobs.fibres(),
        t = performance.now();
      for (;;) {
        let step = work.next();
        if (step.done) return step.value;
        if (performance.now() - t > SLICE) {
          await yieldMain();
          t = performance.now();
        }
      }
    })
    .then(async (out) => {
      for (let k of Object.keys(out)) {
        let n = Math.sqrt(out[k].length / 4);
        fT[k].image = new ImageData(out[k], n, n);
        fT[k].needsUpdate = true;
        // FX.etale: sent one by one, not all five in the first frame that shows the muscles.
        if (!FX.etale) continue;
        renderer.initTexture(fT[k]);
        await new Promise((r) => setTimeout(r, 32));
      }
      requestRender();
    })
    .catch((e) => {
      fibP = null;
      console.error("Fibres", e);
    }));
}
// Tendon weights (vApW in the shader). A tendon is a set of vertices flagged fibrous (c.fb: whole tendon meshes, or the tendon parts of a
// muscle mesh), and its meeting with the flesh is a triangle-sized jagged intersection. Both sides get a weight that meets in the middle:
// a flesh vertex within 14 mm of a tendon vertex rises to 0.7 at contact, a tendon vertex falls to 0.68 at contact with flesh (1 away from
// it). The weights are then Laplacian-smoothed over the triangle graph (4 passes), so even the coarse lite/ meshes never jump from 0 to 1
// on one triangle; the shader turns the weight into the glaze and the ivory. Runs per decoded file, over every muscular chunk loaded so far
// (a muscle and its tendon are often in different files), one structure per idle callback.
// ponytail: nearest tendon vertex, not nearest surface point; on coarse lite tendons the contact distance is off by a vertex spacing.
var twC = [], // chunks with fibrous vertices, by number
  twV = 0, // goes up when new tendons come: every weight is then made again
  twRound = 0,
  twBusy = false,
  twAgain = false,
  twFailed = false;
function applyTendonWeights() {
  if (twBusy) return void (twAgain = true);
  twBusy = true;
  tendonRounds()
    .then(() => (twFailed = false))
    .catch((e) => {
      // A worker lost on the way takes its part of the round with it: once more.
      if (twFailed) console.error("Tendon weights", e);
      else twAgain = true;
      twFailed = !twFailed;
    })
    .finally(() => {
      twBusy = false;
      requestRender();
      if (twAgain) applyTendonWeights();
    });
  twAgain = false;
}
async function tendonRounds() {
  let cs = chunks.filter((c) => c.fb),
    known = twV,
    q = [];
  for (let c of cs) {
    if (twC.includes(c)) continue;
    twC.push(c);
    c.twD = new Float32Array(c.fb.length).fill(1);
    c.apwBase ||= c.full.apw.slice();
    if (c.fb.includes(1)) twV++;
  }
  // New tendons: every distance is found again, since the flesh may have a nearer tendon than the one it told before.
  if (twV !== known) for (let c of twC) c.twD.fill(1);
  for (let c of cs) for (let st of c.structs) if (st.twC !== c || st.twV !== twV) q.push({ st, c });
  if (!q.length) return;
  let v = twV,
    n = 0,
    i = 0;
  for (let c of twC) for (let f of c.fb) n += f;
  let P = new Float32Array(n * 3),
    C = new Int32Array(n),
    V = new Int32Array(n),
    D = new Float32Array(n);
  twC.forEach((c, k) => {
    for (let v = 0; v < c.fb.length; v++) {
      if (!c.fb[v]) continue;
      for (let j = 0; j < 3; j++) P[i * 3 + j] = c.pos[v * 3 + j];
      C[i] = k;
      V[i] = v;
      D[i++] = c.twD[v];
    }
  });
  // Two rounds over the structures. First the flesh: each vertex finds its nearest tendon vertex and tells it how near the flesh is. Then,
  // once every tendon knows that distance whatever the order of the structures (the least of what each worker found), the tendon side, the
  // smoothing and the writing. After the smoothing the flesh keeps at least, and the tendon at most, its distance ramp: the two sides meet on
  // the contact even when the tendon is a structure of its own, which no smoothing can join to the muscle. Next to the tendon of another
  // structure the flesh keeps three quarters of the ramp only: a belly lying under a tendon that is not its own (vastus lateralis under the
  // iliotibial tract) must not turn white along it.
  let shared = [{ key: "grid" + ++twRound, kind: "grid", data: () => ({ P, C, V, D }) }],
    rank = () => 3;
  q.sort((a, b) => b.st.v1 - b.st.v0 - (a.st.v1 - a.st.v0));
  // Everything is copied now, before the first wait: the fixes move the same structures meanwhile.
  await Promise.all(
    q.map(async (x, id) => {
      let { st, c } = x,
        pos = c.pos.slice(st.v0 * 3, st.v1 * 3),
        fb = c.fb.slice(st.v0, st.v1);
      x.normal = c.full.normal.slice(st.v0 * 3, st.v1 * 3);
      x.index = c.all.slice(st.i0, st.i1);
      x.on = (await ouvriers.run("flesh", { id, chunk: twC.indexOf(c), v0: st.v0, pos, fb }, { shared, rank, transfer: [pos.buffer, fb.buffer] })).worker;
    }),
  );
  for (let { out } of await Promise.all([...new Set(q.map((x) => x.on))].map((on) => ouvriers.run("distances", null, { on, rank }))))
    for (let k = 0; k < n; k++) if (out[k] < D[k]) D[k] = out[k];
  i = 0;
  for (let c of twC) for (let v = 0; v < c.fb.length; v++) if (c.fb[v]) c.twD[v] = D[i++];
  // Welded by position (a mesh with both flesh and tendon; key = the three coordinates in tenths of a millimetre), the 0.4 mm lift of the
  // fibrous vertices taken back first; 6 passes: the ramp spans two rings of triangles on each side.
  await Promise.all(
    q.map(async ({ st, c, on, normal, index }, id) => {
      let { apw } = c.full,
        dist = c.twD.subarray(st.v0, st.v1).filter((_, j) => c.fb[st.v0 + j]),
        msg = { id, dist, normal, index, v0: st.v0, apw: new Float32Array(st.v1 - st.v0) },
        { out } = await ouvriers.run("blend", msg, { on, rank, transfer: [msg.normal.buffer, msg.index.buffer, msg.apw.buffer] });
      if (st.chunk !== c) return;
      // On top of what was there before any tendon (the aponeuroses of p1Apo, which may have come while the worker was busy): the result does
      // not depend on the rounds already made.
      for (let j = 0, k = st.v0, A = apw; j < out.length; j++, k++) A[k] = c.fb[k] ? out[j] : Math.max(c.apwBase[k], out[j]);
      chunkWrite(c, st.v0, st.v1, { apw });
      st.twC = c;
      st.twV = v;
    }),
  );
}

export { applyTendonWeights, fibDraw, fibTex, twAgain, twBusy };
