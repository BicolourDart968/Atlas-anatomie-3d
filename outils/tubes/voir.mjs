// Vue telle que Maxime la voit : couches entières affichées, rien de masqué. node outils/tubes/voir.mjs nom x,y,z champ az:el[,az:el] [couches]
import { navigateur, atlas } from "../ajouts-geo.mjs";
const [nom, c, champ, vues, couches = "skeletal,nervous", req = "", q = "detaille"] = process.argv.slice(2);
const { browser, base, fin } = await navigateur();
try {
  const page = await atlas(browser, base, req, q, couches.split(","), { width: 900, height: 800 });
  await page.addStyleTag({ content: "body *:not(canvas):not(:has(canvas)) { visibility: hidden !important }" });
  await page.evaluate(() => { atlas.renderer.render = atlas.dessin; });
  // CACHE="motif" (sur "couche:nom") : enlève des structures, comme le bouton Masquer (pour voir un plan profond) ; NERF="id" : le sélectionne
  await page.evaluate(({ c, n }) => { if (c) { const r = new RegExp(c); for (const s of atlas.S) if (r.test(atlas.SYS[s.sys].key + ":" + s.id)) { atlas.select(s); document.querySelector("#aHide").click(); } } if (n) atlas.select(atlas.S.find((s) => s.id === n)); }, { c: process.env.CACHE, n: process.env.NERF });
  for (const cas of c.split(";")) for (const v of vues.split(",")) {
    const [az, el] = v.split(":").map(Number), C = cas.split(",").map((x) => x / 1e3);
    await page.evaluate(({ az, el, C, champ }) => { const cam = atlas.camera, a = az*Math.PI/180, e = el*Math.PI/180, u = [Math.sin(a)*Math.cos(e), Math.sin(e), Math.cos(a)*Math.cos(e)], D = champ/2e3/Math.tan(cam.fov*Math.PI/360);
      atlas.controls.minDistance = 0; atlas.controls.target.set(...C); cam.position.set(...C.map((x, k) => x + u[k]*D)); atlas.controls.update(); dispatchEvent(new Event("resize")); }, { az, el, C, champ: +champ });
    await page.waitForTimeout(1200); const f = `outils/captures/ajouts/${nom}-${cas.replace(/,/g,"_")}-${v.replace(":","_")}.png`; await page.screenshot({ path: f }); console.log(f);
  }
} finally { await fin(); }
