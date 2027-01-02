// Lance Chromium pour tous les outils : la carte graphique sous Windows (d3d11) et macOS (metal), un rendu logiciel (SwiftShader) ailleurs,
// où il n'y a souvent pas de carte, ou partout avec ATLAS_LOGICIEL=1. launch({ logiciel: true }) : toujours en rendu logiciel, pour les
// outils dont les images ou les temps se comparent d'une machine à l'autre (smoke.mjs).
import fs from "node:fs";
import { chromium } from "playwright";

const ANGLE = { win32: "d3d11", darwin: "metal" }[process.platform], FORCE = !ANGLE || process.env.ATLAS_LOGICIEL === "1";
// Conteneur cloud : si le Chromium de cette version de Playwright n'est pas installé, celui du système.
const SYSTEME = "/opt/pw-browsers/chromium", secours = !fs.existsSync(chromium.executablePath()) && fs.existsSync(SYSTEME);
const options = (logiciel = FORCE) => ({
  args: ["--use-gl=angle", `--use-angle=${logiciel ? "swiftshader" : ANGLE}`, ...(logiciel ? ["--enable-unsafe-swiftshader"] : []), "--ignore-gpu-blocklist"],
  ...(secours && { executablePath: SYSTEME }),
});
export const launch = ({ logiciel } = {}) => chromium.launch(options(logiciel || undefined));
// Navigateur partagé par plusieurs connexions (mouvements.mjs).
export const launchServer = ({ logiciel } = {}) => chromium.launchServer(options(logiciel || undefined));
export const connect = (adresse) => chromium.connect(adresse);
// Pour un test qui mesure des délais : sans carte graphique, une image de la 3D peut prendre plus d'une seconde et les fausse tous.
export const sansDessin = (page) => FORCE && page.evaluate(() => { atlas.renderer.render = () => {}; });
