// Captures cadrées d'un ajout avec ses voisins, telles que l'atlas les affiche (outils/ajouts/LISEZMOI.md). Une à deux minutes.
//   node outils/ajouts-voir.mjs <région> [mot] [--cote l|r] [--vues av,g,ar] [--montre "Id;Id;couche"] [--plus "Id;Id"]
// mot : seulement les ajouts dont le nom anglais ou français le contient ; « - » comme région : aucun ajout, seulement --montre.
// Sans --montre : l'ajout et tout ce que son champ "mesure" cite. --plus en rajoute, --montre remplace la liste. Un nom sans côté prend les
// deux (ou celui de --cote) ; une clé de couche (skeletal, muscular…) montre toute la couche ; « !Id » retire une structure.
// Vues : av, ar, g (vu de la gauche du sujet), d, h, b, ou « azimut:élévation » en degrés (0:0 = av, 90:0 = g).
// Cadre : sur l'ajout ; --cadre "Id;Id" sur d'autres structures, ou --centre x,y,z --champ 80 (millimètres, hauteur visible).
// Autres : --fluide, --vif (ajouts en vert vif), --selection "Id" (surbrillance), --taille 700x900, --nom prefixe.
// Écrit outils/captures/ajouts/<nom>-<vue>.png.
import fs from "node:fs";
import path from "node:path";
import { mergeIndex } from "../ajouts.js";
import { ROOT, CAPTURES, options, regions, navigateur, atlas } from "./ajouts-geo.mjs";

const o = options(process.argv.slice(2), ["vues", "montre", "plus", "cadre", "centre", "champ", "selection", "taille", "nom", "cote"]), [region, mot] = o._;
if (!region) {
  console.error('usage : node outils/ajouts-voir.mjs <région> [mot] [--vues av,g] [--montre "Id;Id"] [--plus "Id"] [--cadre "Id"]…');
  process.exit(2);
}
const src = regions(region === "-" ? "" : region), idx = JSON.parse(fs.readFileSync(path.join(ROOT, "data/index.json"), "utf8")), ajoutes = mergeIndex(idx, src);
const S = idx.structs.map(([id, n, side, sys], i) => ({ i, id, en: idx.names[n][0], side, cle: idx.systems[sys].key })), cotes = o.cote ? [0, o.cote === "r" ? 2 : 1] : [0, 1, 2];
// Noms -> structures (tous les côtés demandés).
function liste(noms) {
  const L = new Set();
  for (let nom of [].concat(noms).map((s) => s.trim()).filter(Boolean)) {
    const retire = nom[0] === "!", n = retire ? nom.slice(1) : nom;
    const T = S.filter((s) => s.id === n || (cotes.includes(s.side) && (s.en === n || s.en === n + " muscle" || s.cle === n)));
    if (!T.length) throw new Error(`structure inconnue : « ${n} »`);
    for (const s of T) retire ? L.delete(s) : L.add(s);
  }
  return [...L];
}
const miens = [...ajoutes].filter(([, { a, side }]) => cotes.includes(side) && (!mot || (a.id + " " + a.fr).toLowerCase().includes(mot.toLowerCase())));
const cites = miens.flatMap(([, { a, side }]) => {
  const M = { ...a.mesure, ...(side === 2 && a.droite?.mesure) };
  return [...(M.bouts || []).flat().map((b) => b?.a ?? b), ...(M.traverse || []), ...(M.rapports || []).map((r) => r.avec)]
    .flat()
    .filter((id) => id && id[0] !== "#")
    .map((id) => id.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, g, d) => (side === 2 ? d : g)));
});
const sep = (t) => (t ? t.split(";") : []), ajouts = miens.map(([i]) => S[i].id);
const montre = liste([...ajouts, ...(o.montre ? sep(o.montre) : cites), ...sep(o.plus)]), cadre = o.cadre ? liste(sep(o.cadre)) : miens.length ? miens.map(([i]) => S[i]) : montre;
const [w, h] = (o.taille || "700x900").split("x").map(Number), VUES = { av: [0, 0], ar: [180, 0], g: [90, 0], d: [-90, 0], h: [0, 89], b: [0, -89] };

const { browser, base, fin } = await navigateur();
try {
  const page = await atlas(browser, base, "?ajouts=" + (region === "-" ? "" : region === "tout" ? regions("tout").ajouts.map((a) => a.region).filter((r, i, L) => L.indexOf(r) === i) : region), o.fluide ? "fluide" : "detaille", [...new Set(montre.map((s) => s.cle))], { width: w, height: h });
  await page.addStyleTag({ content: "body *:not(canvas):not(:has(canvas)) { visibility: hidden !important }" });
  await page.evaluate(
    ({ garde, selection, vif }) => {
      const L = new Set(garde);
      for (const s of atlas.S) s.hidden = !L.has(s.i);
      for (const i of vif) {
        const s = atlas.S[i], { vx, place, geo } = s.chunk, w = (vx.length * 4) / place.length;
        for (let v = s.v0; v < s.v1; v++) vx[v * w + 1] = (vx[v * w + 1] & 0xff000000) | 0x289600;
        geo.attributes.vx.needsUpdate = true;
      }
      for (const c of atlas.CHUNKS) c.dirty = true;
      // Une sélection puis sa fermeture font refaire les index des morceaux.
      atlas.select(atlas.S[selection ?? garde[0]]);
      if (selection == null) document.getElementById("sClose").click();
      atlas.renderer.render = atlas.dessin;
    },
    { garde: montre.map((s) => s.i), selection: o.selection ? liste(sep(o.selection))[0].i : null, vif: o.vif ? miens.map(([i]) => i) : [] },
  );
  fs.mkdirSync(path.join(CAPTURES, "ajouts"), { recursive: true });
  for (const vue of (o.vues || "av,g").split(",")) {
    const [az, el] = VUES[vue] || vue.split(":").map(Number);
    await page.evaluate(
      ({ az, el, ids, centre, champ }) => {
        const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
        for (const i of ids) {
          const s = atlas.S[i], P = s.chunk?.pos;
          if (P) for (let k = s.v0 * 3; k < s.v1 * 3; k++) (lo[k % 3] = Math.min(lo[k % 3], P[k])), (hi[k % 3] = Math.max(hi[k % 3], P[k]));
        }
        const a = (az * Math.PI) / 180, e = (el * Math.PI) / 180, u = [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
        const c = centre ? centre.map((v) => v / 1e3) : lo.map((v, k) => (v + hi[k]) / 2), cam = atlas.camera, t = Math.tan((cam.fov * Math.PI) / 360);
        // Hauteur visible : celle demandée, sinon la boîte entière avec 10 % de marge.
        const d = lo.map((v, k) => hi[k] - v), large = Math.abs(d[0] * Math.cos(a)) + Math.abs(d[2] * Math.sin(a)), haut = d[1] * Math.cos(e) + d[2] * Math.abs(Math.sin(e));
        const H = champ ? champ / 1e3 : 1.1 * Math.max(haut, large / cam.aspect, 0.02), D = H / (2 * t) + (champ ? 0 : Math.max(...d) * 0.3);
        atlas.controls.minDistance = 0;
        atlas.controls.target.set(...c);
        cam.position.set(...c.map((v, k) => v + u[k] * D));
        atlas.controls.update();
        dispatchEvent(new Event("resize"));
      },
      { az, el, ids: cadre.map((s) => s.i), centre: o.centre?.split(",").map(Number), champ: +o.champ || 0 },
    );
    await page.waitForTimeout(1500);
    const f = path.join(CAPTURES, "ajouts", `${o.nom || (mot || region).replace(/\W+/g, "-")}-${vue.replace(":", "_")}.png`);
    await page.screenshot({ path: f });
    console.log(f);
  }
} finally {
  await fin();
}
