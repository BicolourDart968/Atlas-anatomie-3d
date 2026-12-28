// Contrôle des ajouts d'une région contre la géométrie affichée (outils/ajouts/LISEZMOI.md), dans les deux qualités et des deux côtés.
//   node outils/ajouts-mesure.mjs <région>[,<région>…] [mot]     mot : seulement les ajouts dont le nom anglais ou français le contient
// Options : --profil (chaque point de passage avec ses voisins : de quoi corriger un trajet), --detaille ou --fluide (une seule qualité),
// --avec cou,tronc (charge aussi ces régions, sans les contrôler ; « tout » les prend toutes).
// --ajuste [--pas 8]    propose des points qui sortent la ligne des structures non déclarées (rien n'est écrit : à relire, puis à coller
//                       dans la source ; --pas 8 : un point tous les 8 mm au lieu des points de la source).
// Contrôles, champ "mesure" de l'ajout : bouts (chaque extrémité touche la structure où elle s'attache), dans (part de la ligne centrale à
// l'intérieur d'une structure non déclarée dans traverse), rapports (distance, côté), continuité (chaque forme tient à une autre), angles.
// Code de sortie 1 s'il reste une ERREUR. « note » = à regarder, sans échec.
import fs from "node:fs";
import { sideShapes, line, middle } from "../ajouts.js";
import { charger, regions, options, trouver, autour, vers, mm } from "./ajouts-geo.mjs";

// Structures où une ligne centrale n'a rien à faire sans être déclarée, et tolérances (mm) : les muscles du modèle se touchent et se
// recouvrent d'environ 1 mm, 2 mm en qualité Fluide dont les surfaces sont simplifiées.
const PLEINS = ["muscular", "skeletal", "arteries", "veins", "nervous", "heart", "visceral"], PROFOND = { detaille: 1, fluide: 2 };
// Enveloppes et espaces : un point « dedans » ne traverse rien.
const ENVELOPPE = /^(Pleura|Platysma|Peritoneum)|bursa|sheath/i;
const BOUT = 1, PART = 3, ANGLE = 45, PAS = 1;
const lu = (f) => fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), tubes = lu("calculs.js");
const REPRIS = new Set([...Object.keys(JSON.parse(lu("data/nerfs.json"))), ...[...tubes.slice(tubes.indexOf("var P3_NERFS = {")).split(/\n\};/)[0].matchAll(/^  "?([^":\n]+)"?: \{/gm)].map((m) => m[1])]);
const COTES = { ant: [0, 0, 1], post: [0, 0, -1], sup: [0, 1, 0], inf: [0, -1, 0] };
const sub = (a, b) => a.map((v, k) => v - b[k]), len = (a) => Math.hypot(...a), pt = (p) => p.map((v) => v.toFixed(1)).join(", ");

// « {Left|Right} subclavian artery » : le premier nom à gauche, le second à droite.
const nomme = (id, side) => id.replace(/\{([^|}]*)\|([^}]*)\}/g, (_, g, d) => (side === 2 ? d : g));

function controle(X, a, side, qualite, o) {
  const cote = side === 2 ? "r" : "l", R = [], err = (t) => R.push("ERREUR " + t), note = (t) => R.push("note   " + t), ok = (t) => R.push("ok     " + t);
  const M = { ...a.mesure, ...(side === 2 && a.droite?.mesure) }, F = sideShapes(a, side), G = X.G;
  const S = (id) => trouver(X, nomme(id, side), cote), S_ = (ids) => [].concat(ids).map(S), maille = (L) => ({ parts: L.flatMap((s) => G.mesh(s.id).parts) });
  const moi = X.parId.get(a.id + ["", ".l", ".r"][side]);
  // Nerf déplacé ou redessiné par outils/nerfs : la ligne lue ici (la source) n'est plus celle qui s'affiche, outils/nerfs/audit.py la juge.
  if (REPRIS.has(a.id) || REPRIS.has(`${a.id}.${cote}`)) return ["note   tracé repris par outils/nerfs : voir outils/nerfs/audit.py"];
  // Distance (mm) d'un point (mm) à des structures : { d, q (mm), dans }.
  const loin = (m, p) => {
    const w = p.map((v) => v / 1e3), n = G.near(m, w);
    return { d: n.d * 1e3, q: n.q.map((v) => v * 1e3), dans: m.parts.some((q) => G.inside({ parts: [q] }, w)) };
  };
  // Échantillons de chaque forme : { p, r (rayon ou demi-épaisseur), f (0 au début, 1 à la fin), s (mm depuis le début) }.
  const E = F.map((f) => {
    if (f.nappe) {
      const g = middle(f, 4);
      return g.p.map((p, i) => ({ p, r: (f.ep || 1) / 2, f: Math.floor(i / g.nu) / (g.nv - 1), s: (Math.floor(i / g.nu) / (g.nv - 1)) * g.h }));
    }
    const L = line((f.tube || f.fuseau).map((p) => (p[3] == null ? [...p.slice(0, 3), f.r || 1] : p)), PAS), n = L.at(-1).s;
    return L.map((x) => ({ p: x.p, r: x.q[1] ?? x.q[0], l: x.q[0], f: x.s / n, s: x.s, n, k: x.k }));
  });
  const longueur = (i) => E[i].at(-1).s;

  // Extrémités.
  const proches = new Map(); // structure -> [forme, 0 | 1] : tolérée à moins de 10 mm de ce bout
  F.forEach((f, i) => {
    const B = (M.bouts || [])[i];
    if (!B) return err(`forme ${i} : extrémités non déclarées (mesure.bouts)`);
    B.forEach((b, j) => {
      const nom = `forme ${i}, ${j ? "fin" : "début"}`, bord = E[i].filter((x) => x.f === j);
      if (b == null) return note(`${nom} : bout libre déclaré, en ${pt(bord[0].p)}`);
      const cible = b.a ?? b, max = b.max ?? (f.nappe ? 2.5 : BOUT);
      let D, qui;
      if (/^#\d+$/.test(cible)) {
        qui = "la forme " + cible.slice(1);
        D = bord.map((x) => Math.max(0, Math.min(...E[+cible.slice(1)].map((y) => len(sub(x.p, y.p)) - y.r))));
      } else {
        const L = S_(cible), m = maille(L);
        for (const s of L) (proches.get(s.id) || proches.set(s.id, []).get(s.id)).push([i, j]);
        qui = L.map((s) => s.id).join(" / ");
        D = bord.map((x) => ((n) => (n.dans ? 0 : Math.max(0, n.d - x.r)))(loin(m, x.p)));
      }
      // Bord d'une nappe : 80 % de ses points doivent toucher.
      const d = D.sort((x, y) => x - y)[Math.ceil(D.length * 0.8) - 1];
      (d <= max ? ok : err)(`${nom} : à ${d.toFixed(1)} mm de ${qui}${d > max ? ` (max ${max}), en ${pt(bord[0].p)}` : ""}`);
    });
  });

  // Traversées : points de la ligne centrale à plus de PROFOND mm sous la surface d'une structure.
  const libre = new Set((M.traverse || []).flatMap(S_).map((s) => s.id)), tol = PROFOND[qualite], dans = new Map(), mord = new Map();
  let total = 0, touches = 0;
  E.forEach((L, i) =>
    L.forEach((x, j) => {
      if (j % 2 && !F[i].nappe) return;
      total++;
      let ici = false;
      const w = x.p.map((v) => v / 1e3);
      for (const s of X.S) {
        if (!s.chunk || s === moi || libre.has(s.id) || !PLEINS.includes(s.cle) || ENVELOPPE.test(s.id)) continue;
        if (w.some((c, k) => c < s.boite.lo[k] - x.r / 1e3 || c > s.boite.hi[k] + x.r / 1e3)) continue;
        if ((proches.get(s.id) || []).some(([g, b]) => g === i && Math.abs(x.s - b * longueur(i)) < 10)) continue;
        const m = G.mesh(s.id), { d, q, dans: d_ } = loin(m, x.p);
        if (d_ && d > tol) (dans.get(s.id) || dans.set(s.id, []).get(s.id)).push({ i, x, d, q }), (ici = true);
        else if ((d_ ? x.r + d : x.r - d) > tol && /arteries|veins|nervous|skeletal/.test(s.cle)) (mord.get(s.id) || mord.set(s.id, []).get(s.id)).push({ i, x, d, q });
      }
      ici && touches++;
    }),
  );
  const max = M.dans_max ?? PART, part = (100 * touches) / total;
  (part <= max ? ok : err)(`dans une structure non déclarée : ${part.toFixed(1)} % de la ligne (max ${max})`);
  const etendue = (L) => {
    const p = L.reduce((x, y) => (y.d > x.d ? y : x)), v = sub(p.q, p.x.p), f = L.map((e) => e.x.f);
    return `forme ${p.i}, de ${Math.min(...f).toFixed(2)} à ${Math.max(...f).toFixed(2)} ; au pire en ${pt(p.x.p)} (point ${p.x.k?.toFixed(1) ?? "-"}), ${p.d.toFixed(1)} mm, sortie vers ${vers(v)} [${pt(v)}]`;
  };
  for (const [id, L] of dans) (part <= max ? note : err)(`dans ${id} : ${((100 * L.length) / total).toFixed(1)} % ; ${etendue(L)}`);
  for (const [id, L] of mord) if (L.length / total > 0.03 && !dans.has(id)) note(`mord sur ${id} : ${((100 * L.length) / total).toFixed(1)} % ; ${etendue(L)}`);

  // Rapports.
  for (const r of M.rapports || []) {
    const L = S_(r.avec), m = maille(L), i = r.forme || 0, D = E[i].filter((x, j) => (j % 2 === 0 || F[i].nappe) && x.f >= (r.de ?? 0) && x.f <= (r.a ?? 1)).map((x) => ({ x, ...loin(m, x.p) }));
    // Écart entre les deux surfaces (0 au contact, négatif si la ligne centrale est dedans).
    for (const e of D) e.e = e.dans ? -e.d : e.d - e.x.r;
    const min = D.reduce((x, y) => (y.e < x.e ? y : x)), dit = [], mal = [];
    dit.push(`au plus près ${min.e.toFixed(1)} mm (à ${min.x.f.toFixed(2)})`);
    if (r.part != null) {
      const p = D.filter((e) => e.e <= (r.max ?? 5)).length / D.length;
      (p >= r.part ? dit : mal).push(`${Math.round(100 * p)} % à moins de ${r.max ?? 5} mm (voulu ${Math.round(100 * r.part)} %)`);
    } else if (min.e > (r.max ?? 5)) mal.push(`voulu ${r.max ?? 5} mm au plus`);
    if (r.min != null && min.e < r.min) mal.push(`voulu ${r.min} mm au moins`);
    if (r.cote) {
      // Là où la structure est au plus près (à 2 mm de plus que le minimum) : l'écart va-t-il du bon côté, à moins de 70° de l'axe ?
      const u = COTES[r.cote] || [(r.cote === "lat") === (side !== 2) ? 1 : -1, 0, 0], P = D.filter((e) => e.e <= min.e + 2);
      const c = P.filter((e) => ((v) => !e.dans && (v[0] * u[0] + v[1] * u[1] + v[2] * u[2]) / (len(v) || 1) > 0.34)(sub(e.x.p, e.q))).length / P.length;
      (c >= 0.7 ? dit : mal).push(`${Math.round(100 * c)} % du côté ${r.cote}`);
    }
    (mal.length ? err : ok)(`rapport ${r.cote || "avec"} ${L.map((s) => s.id).join(" / ")} : ${[...mal, ...dit].join(" ; ")}`);
  }
  if (!M.rapports?.length) note("aucun rapport déclaré");

  // Continuité entre les formes, écartement des points, virages, extrémités serrées.
  const groupe = F.map((_, i) => i), chef = (i) => (groupe[i] === i ? i : chef(groupe[i]));
  if (!M.separe) {
    for (let i = 0; i < F.length; i++)
      for (let j = 0; j < F.length; j++)
        if (i !== j && E[i].some((x) => (x.f === 0 || x.f === 1) && E[j].some((y) => len(sub(x.p, y.p)) <= x.r + y.r + 0.3))) groupe[chef(i)] = chef(j);
    const n = new Set(F.map((_, i) => chef(i))).size;
    if (n > 1) err(`${n} morceaux qui ne se touchent pas (formes ${F.map((_, i) => chef(i)).join(" ")})`);
  }
  F.forEach((f, i) => {
    if (f.nappe) return;
    const L = E[i], P = f.tube || f.fuseau;
    let pire = 0, ou = null;
    for (const x of L) {
      // Angle entre les 3 mm (ou 2 rayons) d'avant et d'après.
      const h = Math.max(3, 2 * x.r), a_ = L.findLast((y) => y.s <= x.s - h), b_ = L.find((y) => y.s >= x.s + h);
      if (!a_ || !b_) continue;
      const u = sub(x.p, a_.p), v = sub(b_.p, x.p), g = (Math.acos(Math.min(1, (u[0] * v[0] + u[1] * v[1] + u[2] * v[2]) / (len(u) * len(v)))) * 180) / Math.PI;
      if (g > pire) (pire = g), (ou = x);
    }
    const lim = M.angle_max ?? ANGLE;
    if (pire > lim) err(`forme ${i} : virage de ${pire.toFixed(0)}° en ${pt(ou.p)} (point ${ou.k.toFixed(1)}, max ${lim})`);
    P.forEach((p, k) => k && len(sub(p.slice(0, 3), P[k - 1].slice(0, 3))) > 45 && note(`forme ${i} : ${len(sub(p.slice(0, 3), P[k - 1].slice(0, 3))).toFixed(0)} mm sans point de passage entre ${k - 1} et ${k}`));
    ok(`forme ${i} : ${longueur(i).toFixed(0)} mm, rayon ${Math.min(...L.map((x) => x.r)).toFixed(1)} à ${Math.max(...L.map((x) => x.l)).toFixed(1)} mm, virage le plus fort ${pire.toFixed(0)}°`);
  });

  if (o.profil)
    F.forEach((f, i) =>
      (f.tube || f.fuseau || f.nappe.flat()).forEach((p, k) => {
        const A = autour(X, p.slice(0, 3).map((v) => v / 1e3), 0.02).filter((e) => e.s !== moi && !/fascia|joints/.test(e.s.cle)).slice(0, 7);
        const t = f.nappe ? null : E[i].reduce((x, y) => (Math.abs(y.k - k) < Math.abs(x.k - k) ? y : x));
        R.push(`       ${i}.${k}${t ? ` (${t.f.toFixed(2)})` : ""} [${p.join(", ")}] : ` + A.map((e) => `${e.dans ? "DANS " : ""}${e.s.id} ${mm(e.d)} ${vers(e.q.map((v, c) => v - p[c] / 1e3))}`).join(" ; "));
      }),
    );
  return R;
}

// ---- Proposition de points : chaque point est repoussé, par petits pas, hors de ce qu'il ne doit pas traverser, jusqu'à laisser la place du
// tube et 0,2 mm. Un point entré profondément ressort par la surface la plus proche, qui n'est pas toujours la bonne.
function ajuste(X, a, side, pas) {
  const M = { ...a.mesure, ...(side === 2 && a.droite?.mesure) }, cote = side === 2 ? "r" : "l", G = X.G;
  const S_ = (ids) => (ids || []).flatMap((b) => b?.a ?? b ?? []).filter((b) => !/^#/.test(b)).map((id) => trouver(X, nomme(id, side), cote).id);
  const libre = new Set([...S_(M.traverse), a.id + ["", ".l", ".r"][side]]), bouts = S_((M.bouts || []).flat());
  return sideShapes(a, side).map((f, i) => {
    if (f.nappe) return null;
    let P = (f.tube || f.fuseau).map((p) => p.slice());
    if (pas) {
      const L = line(P.map((p) => (p[3] == null ? [...p.slice(0, 3), f.r || 1] : p))), n = Math.max(1, Math.round(L.at(-1).s / pas));
      P = Array.from({ length: n + 1 }, (_, k) => L.find((x) => x.s >= (k / n) * L.at(-1).s - 1e-6)).map((x) => [...x.p, ...x.q]);
    }
    const D = P.map((p) => p.slice(0, 3));
    for (let k = 0; k < P.length; k++) {
      const p = P[k], g = (p[4] ?? p[3] ?? f.r ?? 1) + 0.2, bout = k === 0 || k === P.length - 1;
      for (let t = 0, bouge = 1; t < 40 && bouge > 0.02; t++) {
        bouge = 0;
        for (const s of X.S) {
          if (!s.chunk || libre.has(s.id) || (bout && bouts.includes(s.id)) || !PLEINS.includes(s.cle) || ENVELOPPE.test(s.id)) continue;
          if (p.slice(0, 3).some((c, j) => c < s.boite.lo[j] * 1e3 - g || c > s.boite.hi[j] * 1e3 + g)) continue;
          const m = G.mesh(s.id), w = p.slice(0, 3).map((v) => v / 1e3), n = G.near(m, w), d = n.d * 1e3, dedans = G.inside(m, w);
          if (!dedans && d >= g) continue;
          const u = sub(n.q, w), l = len(u) || 1, e = 0.5 * (dedans ? d + g : d - g);
          for (let j = 0; j < 3; j++) p[j] += (u[j] / l) * e;
          bouge = Math.max(bouge, Math.abs(e));
        }
      }
    }
    return `forme ${i} (déplacement le plus grand : ${Math.max(...P.map((p, k) => len(sub(p.slice(0, 3), D[k])))).toFixed(1)} mm)\n${P.map((p) => "      [" + p.map((v) => +v.toFixed(1)).join(", ") + "]").join(",\n")}`;
  });
}

const o = options(process.argv.slice(2), ["avec", "pas"]), [region, mot] = o._;
if (!region) {
  console.error("usage : node outils/ajouts-mesure.mjs <région> [mot] [--profil] [--detaille | --fluide] [--avec région,…]");
  process.exit(2);
}
const src = regions(region), autres = regions(o.avec), noms = new Set(src.ajouts.map((a) => a.id));
const tout = { groupes: [...src.groupes, ...autres.groupes], ajouts: [...src.ajouts, ...autres.ajouts.filter((a) => !noms.has(a.id))] };
let erreurs = 0;
for (const q of o.ajuste ? ["detaille"] : ["detaille", "fluide"].filter((q) => !(o.detaille || o.fluide) || o[q])) {
  const X = await charger(q, tout);
  for (const [i, { a, side }] of X.ajoutes) {
    if (!noms.has(a.id) || (mot && !(a.id + " " + a.fr).toLowerCase().includes(mot.toLowerCase()))) continue;
    let R;
    try {
      X.G.cote(side === 2 ? "r" : "l");
      R = o.ajuste ? ajuste(X, a, side, +o.pas) : controle(X, a, side, q, o);
    } catch (e) {
      R = ["ERREUR " + e.message];
    }
    erreurs += R.filter((r) => r.startsWith("ERREUR")).length;
    console.log(`\n${X.S[i].id}  (${a.fr}${side ? (side === 2 ? ", droite" : ", gauche") : ""}, ${q}, ${X.S[i].v1} sommets)\n  ${R.join("\n  ")}`);
  }
}
if (!o.ajuste) console.log(erreurs ? `\n${erreurs} erreur(s)` : "\nTout est dans les tolérances.");
process.exitCode = erreurs ? 1 : 0;
