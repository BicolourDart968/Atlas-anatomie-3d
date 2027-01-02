// ---- Motion mode, the panel: curve of a muscle, its role, its card, the menu of the movements.
import { $, createEl, facts, layers, names } from "../coeur/etat.js";
import { motion } from "../coeur/modes.js";
import { requestRender, setViewOffset } from "../coeur/scene.js";
import { displayName, structureLabel } from "../rendu/materiaux.js";
import { setHighlight } from "../rendu/surbrillance.js";
import { showFiche } from "../explorer/fiche.js";
import { MV_COLORS, MV_ROLES, motionPlayIcon, motionSeek, motionSelect } from "./mouvement.js";

function sparkline(curve, peak) {
  let NS = "http://www.w3.org/2000/svg",
    s = document.createElementNS(NS, "svg"),
    pl = document.createElementNS(NS, "polyline"),
    z = document.createElementNS(NS, "line"),
    cur = document.createElementNS(NS, "line"),
    L0 = curve[0],
    y = (L) => 10 - (8 * (1 - L / L0)) / peak;
  s.setAttribute("viewBox", "0 0 60 20");
  s.setAttribute("class", "spark");
  s.setAttribute("aria-hidden", "true");
  z.setAttribute("x1", 0);
  z.setAttribute("x2", 60);
  z.setAttribute("y1", 10);
  z.setAttribute("y2", 10);
  z.setAttribute("class", "zero");
  pl.setAttribute("points", curve.map((L, j) => `${((j / (curve.length - 1)) * 60).toFixed(1)},${y(L).toFixed(1)}`).join(" "));
  cur.setAttribute("y1", 0);
  cur.setAttribute("y2", 20);
  cur.setAttribute("class", "cur");
  s.append(z, pl, cur);
  return s;
}
// Panel of the current movement: timeline with phases, angle, one row per listed muscle.
function motionPanel() {
  let b = motion.b,
    mv = b.mv,
    main = $("#mvMain");
  main.textContent = "";
  $("#mvPick").disabled = false;
  $("#mvTitle").textContent = mv.fr;
  $("#mvZone").textContent = mv.zone;
  $("#mvNote").textContent = mv.segments
    ? "Pourcentages : longueur du muscle comparée au début du mouvement (− plus court, + plus long). Angles et longueurs calculés sur un modèle simplifié (axes fixes, longueur suivie le long du muscle)."
    : "Pourcentages : longueur du muscle comparée au début du mouvement (− plus court, + plus long). Angles et longueurs calculés sur un modèle simplifié (axe fixe, muscle en ligne droite de l'origine à la terminaison).";
  let tl = createEl("div", "mvtl"),
    play = createEl("button", "iconb");
  play.id = "mvPlay";
  play.innerHTML = '<svg class="ic"><use href="#i-pause"/></svg>';
  play.onclick = () => {
    motion.playing = !motion.playing;
    if (motion.playing && motion.t >= 1) motionSeek(0);
    motionPlayIcon();
    requestRender();
  };
  let track = createEl("div", "mvtrack"),
    seek = createEl("input");
  seek.type = "range";
  seek.min = 0;
  seek.max = 1000;
  seek.id = "mvSeek";
  seek.setAttribute("aria-label", "Position dans le mouvement");
  seek.oninput = () => {
    motion.playing = false;
    motionPlayIcon();
    motionSeek(seek.value / 1000);
  };
  let ph = createEl("div", "mvphases");
  for (let [n, f] of mv.phases) {
    let s = createEl("span", "", n);
    s.style.flex = f;
    ph.append(s);
  }
  track.append(seek, ph);
  let ang = createEl("b", "mvangle");
  ang.id = "mvAngle";
  tl.append(play, track, ang);
  main.append(tl);
  let rows = createEl("div", "mvrows");
  if (!b.muscles.length) rows.append(createEl("p", "hint", "Aucun muscle de ce mouvement n'est chargé."));
  // One row for the left and right muscles of a bilateral movement when both have the same role (or when the other one is in "aussi":
  // left out on one side to uncover a deep muscle).
  let other = (st) => st.id.replace(/[lr]$/, (e) => (e === "l" ? "r" : "l")),
    twin = (m, x) => x.st.n === m.st.n && x.role === m.role;
  b.rows = b.muscles.filter((m, i) => b.muscles.findIndex((x) => twin(m, x)) === i);
  // Prime movers first: on a phone only six rows show without scrolling.
  let rank = (m) => Object.keys(MV_ROLES).indexOf(m.role);
  b.rows.sort((x, y) => rank(x) - rank(y));
  for (let m of b.rows) {
    let r = createEl("button", "mvrow"),
      dot = createEl("span", "dot"),
      pair = b.muscles.filter((x) => twin(m, x)).length > 1 || (mv.bilateral && m.role !== "antagoniste" && mv.aussi?.includes(other(m.st))),
      nm = createEl("span", "mvname", mv.bilateral && !pair ? structureLabel(m.st) : displayName(m.st.n));
    dot.style.setProperty("--c", MV_COLORS[m.role]);
    nm.append(createEl("small", "", MV_ROLES[m.role] + (pair ? " \xB7 des deux côtés" : "")));
    m.elState = createEl("span", "mvstate");
    m.elPct = createEl("span", "mvpct");
    m.elSpark = sparkline(m.curve, m.peak);
    r.append(dot, nm, m.elState, m.elPct, m.elSpark);
    r.onclick = () => motionCard(m.st);
    rows.append(r);
  }
  main.append(rows);
  setViewOffset(-1);
}
function motionPanelUpdate(deg) {
  let b = motion.b,
    a = $("#mvAngle"),
    seek = $("#mvSeek");
  if (!a || motion.card) return;
  a.textContent = `${Math.round(deg)}${b.mv.unite || "\xB0"}`;
  a.title = `${b.mv.articulation} : ${a.textContent}`;
  if (document.activeElement !== seek) seek.value = Math.round(motion.t * 1000);
  for (let m of b.rows) {
    let p = Math.round(m.now * 100);
    if (m.elState.textContent !== m.state) {
      m.elState.textContent = m.state;
      m.elState.dataset.s = m.state === "maintient" ? "0" : m.state === "s'allonge" ? "-" : "+";
    }
    m.elPct.textContent = `${p > 0 ? "−" : p < 0 ? "+" : ""}${Math.abs(p)} %`;
    m.elPct.title = p >= 0 ? "Raccourcissement depuis le début du mouvement" : "Allongement depuis le début du mouvement";
    m.elSpark.querySelector(".cur").setAttribute("x1", (motion.t * 60).toFixed(1));
    m.elSpark.querySelector(".cur").setAttribute("x2", (motion.t * 60).toFixed(1));
  }
}
// The movements a muscle takes part in, by role.
// "aussi": muscles that also do the movement but are not coloured in it (hidden, or the model gives them no shortening).
function motionRolesOf(st) {
  let out = [];
  for (let mv of motion.defs || []) {
    for (let r of ["moteur", "synergiste", "antagoniste"]) if (mv[r + "s"].includes(st.id)) out.push([mv, r]);
    if (mv.aussi?.includes(st.id)) out.push([mv, "aussi"]);
  }
  return out;
}
// Card of a touched muscle: what movements it does (moteur / aide), its fiche; « Retour » goes back to the movement.
function motionCard(st) {
  motion.card = st;
  setHighlight(st);
  let main = $("#mvMain"),
    en = names[st.n][0];
  main.textContent = "";
  let h = createEl("div", "mvcard");
  h.append(createEl("h3", "", structureLabel(st)));
  let roles = motionRolesOf(st).filter(([, r]) => r !== "antagoniste");
  h.append(createEl("h4", "", "Mouvements qu'il fait"));
  if (!roles.length) h.append(createEl("p", "hint", "Aucun des mouvements de cette liste."));
  else {
    let l = createEl("div", "links");
    for (let [mv, r] of roles) {
      let c = createEl("button", "link", `${mv.fr} \xB7 ${r === "moteur" ? "moteur" : "aide"}`);
      c.onclick = () => motionSelect(mv.id);
      l.append(c);
    }
    h.append(l);
  }
  let f = facts.muscles[en] || facts.muscles[en.replace(/^\((.*)\)$/, "$1")],
    box = createEl("div", "fiche"),
    factsTitle = createEl("h4");
  factsTitle.hidden = true;
  h.append(box, factsTitle);
  showFiche(box, [layers[st.sys]], en, "h4", f && factsTitle);
  if (f) {
    let dl = createEl("dl");
    for (let [k, lab] of [
      ["o", "Origine"],
      ["i", "Terminaison"],
      ["a", "Action"],
      ["n", "Innervation"],
    ])
      if (f[k]) dl.append(createEl("dt", "", lab), createEl("dd", "", [].concat(f[k]).join(" ; ")));
    h.append(dl);
  }
  let back = createEl("button", "btn", "Retour au mouvement");
  back.onclick = () => {
    motion.card = null;
    setHighlight(null);
    motionPanel();
    motionSeek(motion.t);
    motionPlayIcon();
  };
  h.append(back);
  main.append(h);
  setViewOffset(-1);
  requestRender();
}
// Menu of the movements: the title of the panel unfolds it, in place of the panel. One fold per body region (data.zones, in their
// order), one open at a time, so that forty movements stay within reach of a thumb.
function motionMenuBuild(zones) {
  let list = $("#mvList");
  list.textContent = "";
  for (let z of zones) {
    let defs = motion.defs.filter((d) => d.zone === z),
      fold = createEl("details"),
      head = createEl("summary", "", z),
      box = createEl("div", "mvzone");
    if (!defs.length) continue;
    fold.name = "mvzone";
    head.append(createEl("small", "", defs.length));
    for (let mv of defs) {
      let c = createEl("button", "chip", mv.fr);
      c.dataset.id = mv.id;
      c.onclick = () => motionSelect(mv.id);
      box.append(c);
    }
    fold.append(head, box);
    list.append(fold);
  }
  $("#mvPick").onclick = () => motionMenu($("#mvList").hidden);
}
function motionMenu(open) {
  let list = $("#mvList");
  list.hidden = !open;
  $("#mvPick").setAttribute("aria-expanded", open);
  if (open) {
    let c = list.querySelector("[aria-pressed=true]");
    for (let d of list.children) d.open = d.contains(c);
    c?.scrollIntoView({ block: "nearest" });
  }
  setViewOffset(-1);
}

export { motionCard, motionMenu, motionMenuBuild, motionPanel, motionPanelUpdate, motionRolesOf };
