import { $, createEl, shuffle, toast } from "../coeur/etat.js";
import { motion, quizState, registerMode } from "../coeur/modes.js";
import { requestRender, setViewOffset } from "../coeur/scene.js";
import { displayName, structureLabel } from "../rendu/materiaux.js";
import { setHighlight } from "../rendu/surbrillance.js";
import { motionU } from "../rendu/deformations.js";
import { studyAnswer } from "./progression.js";
import { motionSeek, motionSelect, motionTint } from "../modes/mouvement.js";
import { motionRolesOf } from "../modes/mouvement-fiche.js";

// ---- Quiz Mouvements (« Test me »): two kinds of question, alternated. « Touchez tous les muscles qui font ce mouvement »: the
// movement plays without colours, each prime mover touched turns its colour (0 sur N trouvés), a synergist is a bonus, anything else
// an error; 3 errors or « Montrer » show the answer. « Quel mouvement fait ce muscle ? »: a prime mover is lit, 4 movements to pick
// from. Score in quizState (score, total), toasted when the mode is left.
function motionQuizStart() {
  motion.quiz = { n: 0 };
  Object.assign(quizState, { mode: "mouvements", score: 0, total: 0 });
  motionQuizNext();
}
async function motionQuizNext() {
  let q = motion.quiz;
  if (!q || !motion.on) return;
  clearTimeout(q.timer);
  q.n++;
  q.kind = q.n % 2 ? "find" : "which";
  // Locked while the next movement loads: the previous question is still on screen.
  q.lock = true;
  q.errors = 0;
  q.found = new Set();
  q.bonus = new Set();
  let defs = motion.defs.filter((d) => d.moteurs.length);
  let mv = (q.mv = defs[Math.floor(Math.random() * defs.length)]);
  $("#mvTitle").textContent = "Quiz \xB7 Mouvements";
  $("#mvZone").textContent = "";
  motionU.mvC.value.fill(0);
  await motionSelect(q.mv.id, { paused: true });
  // « Suivante » pressed again meanwhile: the later call asks the question.
  if (motion.quiz !== q || q.mv !== mv || !motion.ready) return;
  let b = motion.b,
    movers = b.muscles.filter((m, i, all) => m.role === "moteur" && all.findIndex((x) => x.slot === m.slot) === i);
  if (!movers.length) return motionQuizNext();
  q.movers = movers;
  q.lock = false;
  if (q.kind === "find") {
    motion.playing = true;
    motionSeek(0);
  } else {
    q.target = movers[Math.floor(Math.random() * movers.length)];
    motionSeek(0);
    motionTint(q.target, 0.85, "#ffffff");
    setHighlight(q.target.st);
  }
  motionQuizPanel();
}
function motionQuizPanel() {
  let q = motion.quiz,
    main = $("#mvMain");
  main.textContent = "";
  // The list of movements would give the answer away.
  $("#mvPick").disabled = true;
  let top = createEl("div", "mvqtop");
  top.append(
    createEl("span", "", q.kind === "find" ? "Touchez les muscles" : "Quel mouvement ?"),
    createEl("b", "", `${quizState.score} / ${quizState.total}`),
  );
  main.append(top);
  if (q.kind === "find") {
    let p = createEl("p", "mvprompt", `Touchez tous les muscles qui font : ${q.mv.fr.toLowerCase()}`);
    q.elCount = createEl("small", "");
    p.append(q.elCount);
    main.append(p);
    let btns = createEl("div", "mvqbtns"),
      show = createEl("button", "btn", "Montrer"),
      next = createEl("button", "btn", "Suivante");
    show.onclick = () => motionQuizReveal();
    next.onclick = () => {
      if (!q.lock) quizState.total++;
      motionQuizNext();
    };
    btns.append(show, next);
    main.append(btns);
    motionQuizCount();
  } else {
    main.append(createEl("p", "mvprompt", `Quel mouvement fait ce muscle : ${q.mv.bilateral ? structureLabel(q.target.st) : displayName(q.target.st.n)} ?`));
    let others = motion.defs.filter((d) => d !== q.mv && !d.discute?.includes(q.target.st.id) && !motionRolesOf(q.target.st).some(([m]) => m === d));
    // Two wrong answers from the same region of the body: the eye against the hip would be no question at all.
    let near = shuffle(others.filter((d) => d.zone === q.mv.zone)).slice(0, 2);
    let opts = shuffle([q.mv, ...new Set([...near, ...shuffle(others)])].slice(0, 4)),
      box = createEl("div", "mvchoices");
    for (let d of opts) {
      let c = createEl("button", "btn", d.fr);
      c.onclick = () => {
        if (q.lock) return;
        q.lock = true;
        quizState.total++;
        let ok = d === q.mv;
        if (ok) quizState.score++;
        studyAnswer("myo", ok);
        c.classList.add(ok ? "ok" : "bad");
        [...box.children].find((x) => x.textContent === q.mv.fr).classList.add("ok");
        top.lastChild.textContent = `${quizState.score} / ${quizState.total}`;
        motion.playing = true;
        q.timer = setTimeout(motionQuizNext, ok ? 2200 : 3800);
      };
      box.append(c);
    }
    main.append(box);
  }
  setViewOffset(-1);
}
function motionQuizCount() {
  let q = motion.quiz;
  q.elCount.textContent = `${q.found.size} sur ${q.movers.length} trouvé${q.movers.length > 1 ? "s" : ""}${q.bonus.size ? ` \xB7 bonus : ${q.bonus.size} synergiste${q.bonus.size > 1 ? "s" : ""}` : ""}${q.errors ? ` \xB7 ${q.errors} erreur${q.errors > 1 ? "s" : ""}` : ""}`;
}
function motionQuizReveal() {
  let q = motion.quiz;
  if (q.lock) return;
  q.lock = true;
  quizState.total++;
  studyAnswer("myo", false);
  for (let m of motion.b.muscles) if (m.role !== "antagoniste") motionTint(m, 0.8);
  // The answer stays lit until « Suivante ».
  toast("Réponse : " + q.movers.map((m) => displayName(m.st.n)).join(", "), 6e3);
  requestRender();
}
function motionQuizTap(st) {
  let q = motion.quiz;
  if (q.lock || q.kind !== "find" || !st) return;
  let m = motion.b.muscles.find((x) => x.st === st);
  if (m && m.role === "moteur") {
    // The left and right muscles of a pair count as one.
    m = q.movers.find((x) => x.slot === m.slot) || m;
    if (q.found.has(m)) return;
    q.found.add(m);
    motionTint(m, 0.85);
    toast(displayName(st.n), 1200);
    if (q.found.size === q.movers.length) {
      q.lock = true;
      quizState.total++;
      if (!q.errors) quizState.score++;
      studyAnswer("myo", !q.errors);
      toast(q.errors ? "Tous trouvés." : "Tous trouvés, sans erreur.", 1500);
      q.timer = setTimeout(motionQuizNext, 1600);
    }
  } else if (m && m.role === "synergiste") {
    q.bonus.add(m.slot);
    motionTint(m, 0.85);
    toast(`Bonus : ${displayName(st.n)} aide ce mouvement (synergiste).`, 1800);
  } else if (q.mv.aussi?.includes(st.id)) {
    toast(`${displayName(st.n)} y participe aussi, mais n'est pas compté ici.`, 2500);
  } else if (q.mv.discute?.includes(st.id)) {
    toast(`${displayName(st.n)} : rôle faible ou discuté, il n'est pas compté ici.`, 2500);
  } else {
    q.errors++;
    toast(`Non, ceci est : ${structureLabel(st)}`);
    if (q.errors >= 3) motionQuizReveal();
  }
  motionQuizCount();
  requestRender();
}

// What the lower layers call here (see modes in coeur/modes.js).
registerMode({ motionQuizStart, motionQuizTap });
