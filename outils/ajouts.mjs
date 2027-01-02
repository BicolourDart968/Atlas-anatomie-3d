// Vérifie les sources des structures ajoutées (outils/ajouts/<région>.json) et les assemble en un seul data/ajouts.json, celui que lit
// l'atlas (format, commandes, pièges : outils/ajouts/LISEZMOI.md).
//   node outils/ajouts.mjs                      vérifie toutes les régions, puis écrit data/ajouts.json
//   node outils/ajouts.mjs --verifie [région]   vérifie sans écrire (toutes les régions, ou une)
//   node outils/ajouts.mjs --check              échoue si data/ajouts.json n'est pas à jour, sans écrire
// Code de sortie 1 si une source est fautive ; rien n'est alors écrit.
import fs from "node:fs";
import path from "node:path";
import { mergeIndex, sideShapes, buildMesh } from "../ajouts.js";
import { ROOT, options, regions } from "./ajouts-geo.mjs";

const COUCHES = ["skeletal", "joints", "muscular", "fascia", "arteries", "veins", "heart", "lymphoid", "nervous", "visceral"];
const CHAMPS = ["region", "id", "fr", "la", "alias", "couche", "groupe", "cote", "formes", "droite", "couleur", "comme", "fiche", "mesure", "note"];
// Clés de fiche affichées par app.js (FICHE_LABELS) ; celles de LIENS sont des listes de noms anglais, montrées comme des liens.
const app = fs.readFileSync(path.join(ROOT, "app.js"), "utf8"), FICHE = [...app.match(/FICHE_LABELS = \{([^}]*)\}/)[1].matchAll(/^\s*"?(\w+)"?:/gm)].map((m) => m[1]);

const o = options(process.argv.slice(2), []), index = () => JSON.parse(fs.readFileSync(path.join(ROOT, "data/index.json"), "utf8"));
// Pour vérifier une seule région, la source d'une autre peut être en cours d'écriture : elle est alors ignorée.
const toutes = regions("tout", !!o._[0]), src = o._[0] ? regions(o._[0]) : toutes, avant = index(), fautes = [];
// Un muscle peut porter le nom de son empreinte (couche Insertions), comme tous les muscles du modèle.
const empreinte = (s) => avant.systems[s[3]].key === "insertions", nom = (s) => avant.names[s[1]][0], empreintes = new Set(avant.structs.filter(empreinte).map(nom));
const anglais = new Set(avant.names.map((n) => n[0])), structures = new Set(avant.structs.filter((s) => !empreinte(s)).map(nom)), apres = index();
mergeIndex(apres, toutes);
const groupes = new Set(apres.groups.map((g) => apres.names[g[0]][0])), noms = new Set(apres.structs.map((s) => apres.names[s[1]][0]));

for (const g of src.groupes) {
  if (!g.id || !g.fr || !groupes.has(g.groupe)) fautes.push(`groupe « ${g.id} » : il faut id, fr et un groupe parent existant (groupe)`);
}
for (const a of src.ajouts) {
  const mal = (t) => fautes.push(`${a.region} / ${a.id} : ${t}`);
  for (const k of ["id", "fr", "la", "couche", "groupe", "formes"]) if (!a[k]?.length) mal(`champ « ${k} » manquant`);
  for (const k of Object.keys(a)) if (!CHAMPS.includes(k)) mal(`champ inconnu « ${k} »`);
  if (!a.formes?.length) continue;
  if (/\.[lr]$/.test(a.id)) mal("id sans .l ni .r : le côté est dans « cote »");
  if (structures.has(a.id)) mal("ce nom existe déjà dans l'atlas");
  else if (anglais.has(a.id) && !empreintes.has(a.id)) mal("ce nom est déjà celui d'un groupe ou d'un repère de l'index");
  const memes = toutes.ajouts.filter((b) => b.id === a.id);
  if (memes.length > 1) mal(`déclaré ${memes.length} fois (${memes.map((b) => b.region).join(", ")})`);
  if (!COUCHES.includes(a.couche)) mal(`couche « ${a.couche} » : une de ${COUCHES.join(", ")}`);
  if (!groupes.has(a.groupe)) mal(`groupe « ${a.groupe} » inconnu (nom anglais ; node outils/ajouts-geo.mjs cherche …)`);
  if (a.cote && !["gd", "g", "d", "m"].includes(a.cote)) mal(`cote « ${a.cote} » : gd (par défaut), g, d ou m`);
  if (a.couleur && !/^#[0-9a-f]{6}$/i.test(a.couleur)) mal("couleur : #rrggbb");
  if (a.comme && !noms.has(a.comme)) mal(`comme « ${a.comme} » : structure inconnue`);
  for (const [k, v] of Object.entries(a.fiche || {})) {
    if (!FICHE.includes(k)) mal(`fiche.${k} n'est pas affiché ; clés : ${FICHE.join(", ")}`);
    if (Array.isArray(v)) for (const n of v) if (!noms.has(n)) mal(`fiche.${k} : « ${n} » n'est pas un nom anglais de l'atlas`);
  }
  if (!a.fiche || !Object.keys(a.fiche).length) mal("fiche vide");
  for (const side of { m: [0], g: [1], d: [2] }[a.cote] || [1, 2]) {
    const F = sideShapes(a, side), P = F.flatMap((f) => f.tube || f.fuseau || (f.nappe || []).flat());
    if (F.some((f) => ["tube", "fuseau", "nappe"].filter((k) => f[k]).length !== 1)) { mal("chaque forme a un seul de tube, fuseau, nappe"); break; }
    if (F.some((f) => (f.tube || f.fuseau || f.nappe).length < 2)) { mal("une forme a au moins deux points (ou deux contours)"); break; }
    if (P.some((p) => p.length < 3 || p.some((v) => typeof v !== "number" || !isFinite(v)))) { mal("point mal formé"); break; }
    if (F.some((f) => f.fuseau?.some((p) => p.length < 5))) mal("un point de fuseau a x, y, z, demi-largeur, demi-épaisseur");
    if (F.some((f) => f.tendon?.some((t) => t < 0 || t > 1))) mal("tendon : parts de la longueur, de 0 à 1");
    if (Math.max(...P.map((p) => Math.abs(p[1]))) < 3) mal("coordonnées en mètres ? il faut des millimètres");
    if (side && P.filter((p) => p[0] * (side === 1 ? 1 : -1) < -1).length > P.length / 2) mal(`côté ${side === 1 ? "gauche" : "droit"} : x devrait être ${side === 1 ? "positif" : "négatif"}`);
    for (const lite of [false, true]) {
      const m = buildMesh(a, side, lite);
      if (m.pos.some((v) => !isFinite(v)) || m.nor.some((v) => !isFinite(v))) mal("maillage invalide");
    }
  }
}
if (fautes.length) {
  console.error(fautes.join("\n") + `\n${fautes.length} faute(s), rien n'est écrit.`);
  process.exit(1);
}
if (!process.argv.includes("--check")) console.log(`${src.ajouts.length} ajout(s) vérifié(s) : ${src.ajouts.map((a) => a.fr).join(", ")}`);
if (!o.verifie) {
  // Le fichier du site : sans les champs de travail, au dixième de millimètre.
  const propre = ({ region, mesure, note, droite, ...a }) => ({ ...a, ...(droite && { droite: { ...(droite.points && { points: droite.points }), ...(droite.formes && { formes: droite.formes }) } }) });
  const t = JSON.stringify({ ...(toutes.groupes.length && { groupes: toutes.groupes }), ajouts: toutes.ajouts.map(propre) }, (k, v) => (typeof v === "number" ? +v.toFixed(2) : v));
  const sortie = path.join(ROOT, "data/ajouts.json");
  if (process.argv.includes("--check")) {
    const juste = fs.existsSync(sortie) && fs.readFileSync(sortie, "utf8").trim() === t;
    console.log(juste ? "data/ajouts.json est à jour." : "data/ajouts.json ne correspond plus à outils/ajouts : lancez node outils/ajouts.mjs");
    process.exit(juste ? 0 : 1);
  }
  fs.writeFileSync(sortie, t + "\n");
  console.log(`data/ajouts.json : ${(t.length / 1024).toFixed(1)} Ko`);
}
