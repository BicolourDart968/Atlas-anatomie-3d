// Images des coupes à dessiner, sans charger l'atlas : node outils/topo/voir.mjs <dossier> [coupe…]
import path from "node:path";
import { launch, serve } from "./serveur.mjs";
const [out, ...ids] = process.argv.slice(2), server = await serve(), browser = await launch();
const page = await browser.newPage({ viewport: { width: 1100, height: 1100 } });
page.on("pageerror", (e) => console.log(e.message));
await page.route("**/vide", (r) => r.fulfill({ contentType: "text/html", body: "<body style='margin:0'><canvas width=1100 height=1100></canvas>" }));
await page.goto(server.url + "vide");
const all = await page.evaluate(async () => { const m = await import("/topo.js"); window.m = m; window.c = (await (await fetch("/data/topo.json")).json()).coupes.map(m.prepare); return c.map((c) => c.id); });
for (const id of ids.length ? ids : all) {
  await page.evaluate((id) => { const C = c.find((c) => c.id === id), k = document.querySelector("canvas"), g = k.getContext("2d"), s = Math.min(1090 / C.w, 1090 / C.h); g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = "#17211b"; g.fillRect(0, 0, 1100, 1100); m.drawSection(g, C, {}, { s, x: (1100 - C.w * s) / 2 - C.x * s, y: (1100 - C.h * s) / 2 - C.y * s }, 1.6); }, id);
  await page.locator("canvas").screenshot({ path: path.join(out, `n_${id}.png`) });
}
await browser.close();
server.close();
