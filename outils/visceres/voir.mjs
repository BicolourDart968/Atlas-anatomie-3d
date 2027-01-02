// Captures des viscères tels que l'atlas les affiche. Une à deux minutes.
//   node outils/visceres/voir.mjs <nom> [--fluide] [--couches visceral,lymphoid] [--sans "Greater omentum"] [--vues tout,grele,foie]
// Écrit outils/captures/visceres/<nom>-<vue>.png. Les vues sont dans VUES : centre (mm), hauteur visible (mm), azimut, élévation, structures
// à retirer, ou à montrer seules (os : garder aussi les os).
import fs from "node:fs";
import path from "node:path";
import { CAPTURES, options, navigateur, atlas } from "../ajouts-geo.mjs";

const VUES = {
  tout: { c: [0, 1130, 0], h: 620 },
  ouvert: { c: [0, 1130, 0], h: 620, sans: ["Greater omentum"] },
  omentum: { c: [0, 1060, 60], h: 330 },
  grele: { c: [20, 1040, 60], h: 230, sans: ["Greater omentum"] },
  foie: { c: [-20, 1190, 60], h: 230 },
  estomac: { c: [50, 1160, 60], h: 200, sans: ["Greater omentum"], az: 10 },
  colon: { c: [-90, 1060, 40], h: 180, sans: ["Greater omentum"], az: -20 },
  reins: { c: [0, 1130, -40], h: 260, seuls: ["Kidney", "Renal pelvis", "Ureter", "Suprarenal gland", "Urinary bladder", "Pancreas", "Duodenum", "Spleen"] },
  reinsdos: { c: [0, 1130, -40], h: 200, az: 180, seuls: ["Kidney", "Renal pelvis", "Ureter", "Suprarenal gland"] },
  poumons: { c: [0, 1300, 0], h: 340, os: false },
  cotes: { c: [60, 1260, 80], h: 160 },
  bassin: { c: [0, 870, 60], h: 260, sans: ["Greater omentum"] },
  coeur: { c: [10, 1300, 20], h: 200, seuls: ["Left ventricle", "Right ventricle", "Left atrium", "Right atrium", "Thyroid gland", "Trachea"] },
  glandes: { c: [40, 1500, 30], h: 180, az: 50, seuls: ["Parotid gland", "Submandibular gland", "Tongue", "Thyroid gland", "Trachea", "Oesophagus"] },
};
const o = options(process.argv.slice(2), ["couches", "sans", "vues", "taille"]), nom = o._[0] || "essai", [w, h] = (o.taille || "800x900").split("x").map(Number);
const { browser, base, fin } = await navigateur();
try {
  const couches = ["skeletal", "heart", ...(o.couches || "visceral,lymphoid").split(",")];
  const page = await atlas(browser, base, "", o.fluide ? "fluide" : "detaille", couches, { width: w, height: h });
  await page.addStyleTag({ content: "body *:not(canvas):not(:has(canvas)) { visibility: hidden !important }" });
  fs.mkdirSync(path.join(CAPTURES, "visceres"), { recursive: true });
  for (const v of (o.vues || Object.keys(VUES).join()).split(",")) {
    await page.evaluate(({ v, sans }) => {
      for (const s of atlas.S) {
        const en = atlas.names[s.n][0], k = atlas.SYS[s.sys].key;
        s.hidden = v.seuls ? !v.seuls.includes(en) : (sans.includes(en) || (v.sans || []).includes(en) || (v.os === false && k === "skeletal") || (k === "lymphoid" && !/Spleen/.test(en)) || en === "Pleura");
      }
      for (const c of atlas.CHUNKS) c.dirty = true;
      atlas.select(atlas.S.find((s) => s.chunk && !s.hidden));
      document.getElementById("sClose").click();
      atlas.renderer.render = atlas.dessin;
      const a = ((v.az || 0) * Math.PI) / 180, e = ((v.el || 0) * Math.PI) / 180, cam = atlas.camera, D = v.h / 2e3 / Math.tan((cam.fov * Math.PI) / 360), c = v.c.map((x) => x / 1e3);
      atlas.controls.minDistance = 0;
      atlas.controls.target.set(...c);
      cam.position.set(c[0] + Math.sin(a) * Math.cos(e) * D, c[1] + Math.sin(e) * D, c[2] + Math.cos(a) * Math.cos(e) * D);
      atlas.controls.update();
      dispatchEvent(new Event("resize"));
    }, { v: VUES[v], sans: o.sans ? o.sans.split(";") : [] });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: path.join(CAPTURES, "visceres", `${nom}-${v}.png`) });
  }
} finally {
  await fin();
}
