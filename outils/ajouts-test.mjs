// Les ajouts dans l'atlas, sur une page de téléphone (390 x 844) : chaque ajout se trouve par son nom français, s'ouvre avec sa fiche,
// s'isole, se touche, se masque, tient dans son groupe, la vue éclatée et le quiz ; puis coût : construction, chargement, temps d'image, avec
// et sans ajouts (comparer des mesures de la même passe : la machine compte plus que les ajouts).
//   node outils/ajouts-test.mjs                   data/ajouts.json, qualité Fluide
//   node outils/ajouts-test.mjs cou,tronc         sources de ces régions (outils/ajouts/<région>.json)
//   … --detaille                                  qualité Détaillée ; --rapide : sans le coût ; --cout : lui seul
// Captures dans outils/captures/ajouts/test-*.png. Code de sortie 1 au premier défaut ou s'il y a une erreur console.
import fs from "node:fs";
import path from "node:path";
import { mergeIndex, line, middle, sideShapes } from "../ajouts.js";
import { ROOT, CAPTURES, options, regions, navigateur } from "./ajouts-geo.mjs";

const o = options(process.argv.slice(2), []), region = o._[0], q = o.detaille ? "detaille" : "fluide", json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), "utf8"));
const idx = json("data/index.json"), ajoutes = [...mergeIndex(idx, region ? regions(region) : json("data/ajouts.json"))].map(([i, x]) => ({ i, ...x, id: idx.structs[i][0] }));
const couches = [...new Set(ajoutes.map((x) => x.a.couche))], fautes = [], dossier = path.join(CAPTURES, "ajouts"), mal = (t) => (fautes.push(t), console.log("  DÉFAUT " + t));
fs.mkdirSync(dossier, { recursive: true });
const { browser, base, fin } = await navigateur();
async function ouvrir(requete) {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce" });
  page.setDefaultTimeout(180000);
  await page.addInitScript(() => localStorage.setItem("atlasHint2", "1"));
  for (const [e, t] of [["console", (m) => m.type() === "error" && m.text()], ["pageerror", (m) => m.message]]) page.on(e, (m) => t(m) && mal("console : " + t(m)));
  await page.goto(`${base}${requete}#${q}`);
  await page.waitForFunction(() => window.atlas && atlas.SYS[0]?.state === "on");
  return page;
}
// La caméra est arrivée : même position, au micron près (OrbitControls peut osciller sur le dernier chiffre), sur dix images de suite.
const calme = (page) => page.evaluate(async () => {
  for (let n = 0, p = ""; n < 10; ) {
    await new Promise(requestAnimationFrame);
    const q = atlas.camera.position.toArray().map((v) => v.toFixed(6)).join();
    n = q === p ? n + 1 : 0;
    p = q;
  }
}), clic = (page, s) => page.$eval(s, (e) => e.click());

try {
  // ---- Comportement.
  if (!o.cout) {
    const page = await ouvrir(region ? "?ajouts=" + region : "");
    await page.evaluate((K) => Promise.all(K.map((k) => atlas.setSystem(atlas.SYS.find((s) => s.key === k), true))), couches);
    const norme = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe");
    for (const { i, a, side, id } of ajoutes) {
      const dit = (t) => mal(`${id} : ${t}`);
      if (!(await page.evaluate((i) => atlas.S[i].chunk && atlas.S[i].meshes.length, i))) { dit("pas de géométrie"); continue; }
      if (side !== 2) {
        await page.fill("#q", a.fr);
        const R = await page.$$eval("#results .res", (r) => r.map((b) => b.textContent));
        if (!R.slice(0, 5).some((r) => norme(r).includes(norme(a.fr)))) dit(`introuvable par « ${a.fr} » (${R.slice(0, 3).join(" | ")})`);
        await page.fill("#q", "");
        await page.keyboard.press("Escape");
        await page.evaluate(() => document.activeElement.blur());
      }
      await page.evaluate((i) => atlas.select(atlas.S[i], { focus: true }), i);
      const fiche = await page.$eval("#sheet", (e) => (e.hidden ? "" : e.textContent));
      if (!fiche.includes(a.fr)) dit("la fiche ne porte pas son nom");
      if (a.fiche?.course && !fiche.includes(a.fiche.course)) dit("la fiche n'a pas son contenu");
      await clic(page, "#aIsolate");
      await calme(page);
      if (side !== 2) await page.screenshot({ path: path.join(dossier, `test-${id.replace(/\W+/g, "-")}.png`) });
      // Toucher un point du milieu de sa première forme, une fois isolé, doit la retrouver.
      const f = sideShapes(a, side)[0], M = f.nappe ? middle(f, 4).p : line((f.tube || f.fuseau)).map((x) => x.p);
      const touche = await page.evaluate(({ i, P }) => {
        const r = atlas.renderer.domElement.getBoundingClientRect(), v = atlas.camera.position.clone();
        // La correction des vaisseaux peut l'avoir déplacée depuis sa fiche : chaque point est aussi essayé au milieu des sommets affichés les plus proches.
        const st = atlas.S[i], Q = st.chunk.pos, pres = (p) => {
          let m = 1e9, o = p, c = p.map((x) => x / 1e3), n = [0, 0, 0], k = 0;
          for (let v = st.v0; v < st.v1; v++) m = Math.min(m, Math.hypot(Q[v * 3] - c[0], Q[v * 3 + 1] - c[1], Q[v * 3 + 2] - c[2]));
          for (let v = st.v0; v < st.v1; v++)
            if (Math.hypot(Q[v * 3] - c[0], Q[v * 3 + 1] - c[1], Q[v * 3 + 2] - c[2]) < m + 0.002) (k++, n.forEach((_, q) => (n[q] += Q[v * 3 + q])));
          return k ? n.map((x) => (x / k) * 1e3) : o;
        };
        return P.concat(P.map(pres)).some((p) => {
          v.set(...p.map((c) => c / 1e3)).project(atlas.camera);
          return Math.abs(v.x) < 1 && Math.abs(v.y) < 1 && atlas.pick(r.left + ((v.x + 1) / 2) * r.width, r.top + ((1 - v.y) / 2) * r.height) === atlas.S[i];
        });
      }, { i, P: [0.5, 0.4, 0.6, 0.3, 0.7].map((k) => M[Math.floor(k * (M.length - 1))]) });
      if (!touche) dit("ne se touche pas à l'écran");
      await clic(page, "#aShowAround");
      await clic(page, "#aHide");
      if (!(await page.evaluate((i) => atlas.S[i].hidden, i))) dit("ne se masque pas");
      await clic(page, "#tUndo");
      if (await page.evaluate((i) => atlas.S[i].hidden, i)) dit("ne se réaffiche pas");
    }
    // Le groupe du premier ajout, isolé puis éclaté.
    await page.evaluate((i) => atlas.select(atlas.S[i], {}), ajoutes[0].i);
    await clic(page, "#sheetBody .crumbs button:last-of-type");
    if (!(await page.$eval("#sheetBody", (e) => e.textContent)).includes(ajoutes[0].a.fr)) mal("le groupe ne liste pas " + ajoutes[0].a.fr);
    await clic(page, "#aIsolate");
    await clic(page, "#aFocus");
    await page.$eval("#explode input", (e) => ((e.value = 100), e.dispatchEvent(new Event("input"))));
    await calme(page);
    await page.screenshot({ path: path.join(dossier, "test-eclate.png") });
    await clic(page, "#aShowAround");
    await clic(page, "#sClose");
    // Quiz « Localiser » sur les ajouts et trois autres structures : au moins un ajout doit être demandé.
    const noms = [...new Set(ajoutes.map((x) => x.a.fr))];
    await page.evaluate((I) => {
      const n = new Set(I.map((i) => atlas.S[i].n));
      let k = 0;
      for (const s of atlas.S) if (!n.has(s.n) && !(atlas.SYS[s.sys].key === "skeletal" && k < 6 && s.side !== 2 && k++ < 6)) s.hidden = true;
      atlas.startQuiz("find");
    }, ajoutes.map((x) => x.i));
    let vu = false;
    for (let k = 0; k < 25 && !vu; k++) {
      const t = await page.$eval("#quiz", (e) => e.textContent);
      vu = noms.some((n) => t.includes(n));
      if (vu) await page.screenshot({ path: path.join(dossier, "test-quiz.png") });
      await clic(page, "#qSkip");
    }
    if (!vu) mal("le quiz ne demande aucun ajout");
  }

  // ---- Coût. Construction seule (mesurée dans la page), puis chargement des couches concernées et temps d'image, avec et sans ajouts
  // (corrections calculées dans la page des deux côtés).
  if (!o.rapide) {
    const temps = {};
    for (const [nom, requete] of [["avec", region ? "?ajouts=" + region : "?calcul"], ["sans", "?ajouts="], ["avec", region ? "?ajouts=" + region : "?calcul"], ["sans", "?ajouts="]]) {
      const page = await ouvrir(requete);
      const t = await page.evaluate(async (K) => {
        const t0 = performance.now();
        for (const k of K) await atlas.setSystem(atlas.SYS.find((s) => s.key === k), true);
        const charge = performance.now() - t0;
        // Images forcées en rotation : dt entre deux dessins, médiane sur 25.
        const D = [];
        for (let n = 0, p = performance.now(), T = atlas.controls.target; n < 26; n++) {
          atlas.camera.position.sub(T).applyAxisAngle(atlas.camera.up, 0.03).add(T);
          await new Promise(requestAnimationFrame);
          const x = performance.now();
          n && D.push(x - p);
          p = x;
        }
        return { charge, image: D.sort((a, b) => a - b)[D.length >> 1], sommets: atlas.CHUNKS.reduce((s, c) => s + c.pos.length / 3, 0), morceaux: atlas.CHUNKS.length };
      }, couches);
      (temps[nom] ||= []).push(t);
      if (nom === "avec" && temps.avec.length === 1) {
        const c = await page.evaluate(async ({ L, lite }) => {
          const { buildMesh } = await import("./ajouts.js");
          // La plus courte de cinq : le temps processeur, sans les pauses d'une machine chargée.
          let c = Infinity;
          for (let k = 0; k < 5; k++) {
            const t0 = performance.now();
            for (const [a, side] of L) buildMesh(a, side, lite);
            c = Math.min(c, performance.now() - t0);
          }
          return c;
        }, { L: ajoutes.map((x) => [x.a, x.side]), lite: q === "fluide" });
        console.log(`construction de ${ajoutes.length} structures : ${c.toFixed(1)} ms`);
      }
      await page.close();
    }
    for (const [nom, L] of Object.entries(temps)) console.log(`${nom.padEnd(5)}: ${L.map((t) => `chargement ${(t.charge / 1000).toFixed(1)} s, image ${t.image.toFixed(0)} ms`).join(" ; ")} ; ${L[0].sommets} sommets, ${L[0].morceaux} morceaux`);
  }
} finally {
  await fin();
}
console.log(fautes.length ? `${fautes.length} défaut(s)` : "OK");
process.exitCode = fautes.length ? 1 : 0;
