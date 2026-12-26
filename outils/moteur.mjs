// Compile outils/moteur.c en moteur.wasm (à la racine, lu par moteur.js). Le site n'a pas besoin de cet outil : moteur.wasm est commité.
//   ZIG=chemin/zig.exe node outils/moteur.mjs     compile (Zig 0.17 : https://ziglang.org/download, archive à décompresser, rien à installer)
//   node outils/moteur.mjs --check                échoue si moteur.wasm ne vient pas du moteur.c présent (smoke.mjs le vérifie aussi)
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url)), SRC = path.join(HERE, "moteur.c"), OUT = path.join(HERE, "..", "moteur.wasm");
// Fins de ligne de Windows ignorées. L'empreinte de la source est rangée dans une section « source » du .wasm, que le navigateur ignore.
const hash = () => crypto.createHash("sha256").update(fs.readFileSync(SRC, "utf8").replace(/\r/g, "")).digest("hex");

export function moteurCheck() {
  const [s] = WebAssembly.Module.customSections(new WebAssembly.Module(fs.readFileSync(OUT)), "source");
  return s && Buffer.from(s).toString() === hash() ? "" : "moteur.wasm ne vient pas de outils/moteur.c : lancez node outils/moteur.mjs";
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  if (process.argv.includes("--check")) {
    const e = moteurCheck();
    console.log(e || "moteur.wasm à jour");
    process.exit(e ? 1 : 0);
  }
  // -ffp-contract=off et aucun -ffast-math : le résultat doit rester identique au bit près.
  execFileSync(process.env.ZIG || "zig", ["cc", "-target", "wasm32-freestanding", "-mcpu=mvp+bulk_memory+sign_ext", "-O3", "-ffp-contract=off", "-fno-builtin",
    "-Wall", "-nostdlib", "-Wl,--no-entry", "-Wl,--strip-all", "-Wl,--export=__heap_base", "-Wl,-z,stack-size=16384", "-o", OUT, SRC], { stdio: "inherit" });
  const name = Buffer.from("source"), body = Buffer.concat([Buffer.from([name.length]), name, Buffer.from(hash())]);
  fs.appendFileSync(OUT, Buffer.concat([Buffer.from([0, body.length]), body]));
  console.log(`moteur.wasm : ${fs.statSync(OUT).size} octets, ${WebAssembly.Module.exports(new WebAssembly.Module(fs.readFileSync(OUT))).map((e) => e.name).join(", ")}`);
}
