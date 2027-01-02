// Mesure sur un vrai téléphone : sert l'atlas sur le réseau local et reçoit les résultats de outils/mesure-page.js.
//   node outils/mesure.mjs [port]            affiche l'adresse à ouvrir sur le téléphone (même Wi-Fi), 8770 par défaut
//   …/?mesure=gestes#fluide                  gestes courts joués sur la page, puis 40 s d'usage libre (2 minutes)
//   …/?mesure=essais#fluide                  chaque réglage FX sans et avec, écart et bruit (environ 5 minutes ; &seulement=vus,envers : ceux-là seuls) ; …/?essai=vus,coupe les active hors mesure
//   node outils/mesure.mjs --lire [a] [b]    résumé d'un relevé, ou de deux côte à côte (sans nom : le dernier reçu)
// Les relevés arrivent dans outils/captures/telephone-<date>.json, complétés après chaque étape : si l'onglet plante, ce qui précède reste.
// Rien n'est gardé en cache par le téléphone, chaque ouverture est une première visite. La page demande un réseau de 9 Mb/s
// (POST /debit) pour son second démarrage : les réponses passent alors une par une dans un tuyau de cette taille, avec 50 ms d'attente.
import http from "node:http";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { fichiers } from "./sources.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, ".."), OUT = path.join(HERE, "captures");
const args = process.argv.slice(2);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".wasm": "application/wasm", ".png": "image/png", ".webmanifest": "application/manifest+json" };
const wait = (ms) => new Promise((ok) => setTimeout(ok, ms));

// ---- Reading: one line per figure, one column per run.
function read(names) {
  const all = fs.existsSync(OUT) ? fs.readdirSync(OUT).filter((f) => /^telephone-.*\.json$/.test(f)).sort() : [];
  const files = names.length ? names.map((n) => all.find((f) => f.includes(n)) || n) : all.slice(-1);
  if (!files.length) return console.log("Aucun relevé dans outils/captures.");
  const runs = files.map((f) => JSON.parse(fs.readFileSync(path.join(OUT, f), "utf8")));
  const keys = [...new Set(runs.flatMap((r) => (r.resume || []).map((l) => l[0])))];
  const heads = files.map((f, i) => `${f.replace(/^telephone-|\.json$/g, "")} (${runs[i].version})`);
  console.log(["".padEnd(80), ...heads.map((h) => h.padEnd(38))].join(""));
  for (const k of keys) {
    const values = runs.map((r) => String(r.resume?.find((l) => l[0] === k)?.[1] ?? ""));
    // Long values (gestures, switches) do not fit in columns: one line per run under the label.
    if (values.length > 1 && values.some((v) => v.length > 37)) console.log([k, ...values.map((v, i) => `  ${heads[i]} : ${v}`)].join("\n"));
    else console.log([k.padEnd(80), ...values.map((v) => v.padEnd(38))].join(""));
  }
}

if (args[0] === "--lire") {
  read(args.slice(1));
  process.exit();
}

// ---- Server
const port = +args.find((a) => /^\d+$/.test(a)) || 8770;
const git = (...a) => execFileSync("git", a, { cwd: ROOT, encoding: "utf8" }).trim();
const version = () => git("rev-parse", "--short", "HEAD") + (git("status", "--porcelain", "-uno") ? "+" : "");
const packed = new Map(); // gzip as GitHub Pages does, made once per version of a file
let rate = 0, free = 0, rateEnd;

async function send(res, body) {
  if (!rate) return res.end(body);
  await wait(50);
  for (let k = 0; k < body.length; k += 16384) {
    const part = body.subarray(k, k + 16384);
    // The moment the pipe is free again: summed, not waited for piece by piece, since a timer is late by up to 15 ms on Windows.
    free = Math.max(performance.now(), free) + (rate ? (part.length * 8) / (rate * 1000) : 0); // Mb/s -> ms
    await wait(free - performance.now());
    if (res.destroyed) return;
    res.write(part);
  }
  res.end();
}

const receive = (req) => new Promise((ok, ko) => {
  const parts = [];
  let size = 0;
  req.on("data", (d) => ((size += d.length) > 4e6 ? (req.destroy(), ko(new Error("trop gros"))) : parts.push(d)));
  req.on("end", () => ok(Buffer.concat(parts).toString()));
  req.on("error", ko);
});

const srv = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, "http://x"), p = decodeURIComponent(url.pathname);
    if (req.method === "POST" && p === "/debit") {
      rate = Math.min(1000, Math.max(0, +(await receive(req)) || 0));
      clearTimeout(rateEnd);
      rateEnd = setTimeout(() => (rate = 0), 60000); // a page that crashed must not leave the server slow
      return res.writeHead(204).end();
    }
    if (req.method === "POST" && p === "/resultats") {
      const r = JSON.parse(await receive(req)), id = String(r.id);
      if (!/^[\d-]{10,20}$/.test(id)) return res.writeHead(400).end();
      fs.mkdirSync(OUT, { recursive: true });
      const { appareil = {}, ...rest } = r, client = req.socket.remoteAddress;
      fs.writeFileSync(path.join(OUT, `telephone-${id}.json`), JSON.stringify({ version: version(), client, appareil, ...rest }, null, 1));
      console.log(`${new Date().toLocaleTimeString("fr")}  ${client}  ${r.fini ? "TERMINÉ" : "étape"}  ${r.etape || ""}`);
      if (r.fini) read([id]);
      return res.writeHead(204).end();
    }
    if (req.method !== "GET") return res.writeHead(405).end();
    // The site only: neither .git nor the tools, except the page side of this one.
    if (/\\|(^|\/)\./.test(p) || (/^\/+outils(\/|$)/i.test(p) && p !== "/outils/mesure-page.js")) return res.writeHead(404).end();
    const f = path.join(ROOT, p.endsWith("/") ? p + "index.html" : p);
    if (!f.startsWith(ROOT + path.sep)) return res.writeHead(403).end();
    const st = await fs.promises.stat(f).catch(() => null);
    if (!st?.isFile()) return res.writeHead(404).end();
    const type = TYPES[path.extname(f)] || "application/octet-stream";
    const zip = /\.(html|js|json|wasm|bin|webmanifest)$/.test(f) && /\bgzip\b/.test(req.headers["accept-encoding"] || "");
    let body, key = f + st.mtimeMs;
    if (zip) body = packed.get(key) || packed.set(key, zlib.gzipSync(await fs.promises.readFile(f), { level: 6 })).get(key);
    else body = await fs.promises.readFile(f);
    if (p === "/" || p.endsWith(".html")) console.log(`${new Date().toLocaleTimeString("fr")}  ${req.socket.remoteAddress}  ouvre ${url.pathname}${url.search}`);
    res.writeHead(200, { "Content-Type": type, "Content-Length": body.length, "Cache-Control": "no-cache", ...(zip ? { "Content-Encoding": "gzip" } : {}) });
    await send(res, body);
  } catch (e) {
    console.error(e.message);
    if (!res.headersSent) res.writeHead(500);
    res.end();
  }
});
srv.on("error", (e) => {
  console.error(e.code === "EADDRINUSE" ? `Le port ${port} est déjà pris.` : e.message);
  process.exit(1);
});
srv.listen(port, "0.0.0.0", () => {
  // Compressed ahead: the first request must not wait for the PC.
  for (const f of ["lite/skeletal.json", "data/index.json", "data/facts.json", "data/cours.json", "vendor/three.bundle.js", ...fichiers(), "draco/draco_decoder.js"]) {
    const p = path.join(ROOT, f);
    packed.set(p + fs.statSync(p).mtimeMs, zlib.gzipSync(fs.readFileSync(p), { level: 6 }));
  }
  console.log("À ouvrir sur le téléphone, connecté au même Wi-Fi que ce PC :");
  for (const [name, list] of Object.entries(os.networkInterfaces()))
    for (const a of list) if (a.family === "IPv4" && !a.internal) console.log(`  http://${a.address}:${port}/?mesure#fluide   (${name})`);
  console.log("À la place de ?mesure : ?mesure=gestes (2 minutes, dont 40 s avec le doigt), ?mesure=essais (chaque réglage, avec et sans), ?mesure=distance (rotation et zoom, du corps entier à de près).");
});
