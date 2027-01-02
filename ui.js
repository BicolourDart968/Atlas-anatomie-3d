// ---- Interface behaviour that app.js does not have: the mode switch (Explorer / Réviser / Mouvement ; an exam is started from Réviser), the docked layers panel, the help,
// settings and view menus, view presets, shortcuts and the grouping of the layer list. Loaded after app.js, which keeps owning its
// elements: it finds them by id, toggles their hidden attribute and aria-expanded, and wires their onclick. Nothing here replaces
// those handlers; this file only reads the state app.js leaves in the DOM (through one MutationObserver on a few panels, never on
// the pins or the canvas, which change every frame) and clicks app.js's own buttons when it needs an action.
// Each part is independent and runs in its own try: the atlas must stay usable if one of them breaks.
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const body = document.body, menu = $("#quizMenu"), layers = $("#layers"), results = $("#results"), quiz = $("#quiz"), exam = $("#exam"),
  motion = $("#motion"), mastery = $("#mastery"), topo = $("#topo");
const pops = [$("#help"), $("#settings"), $("#viewMenu"), $("#progress"), $("#lobeMenu"), $("#studyMenu"), $("#pelvisMenu")];
// From 1200 px the layers panel is docked beside the 3D view (see the stylesheet): app.js's hidden attribute on it is then ignored.
const wide = matchMedia("(min-width: 1200px)");
const store = { get: k => { try { return localStorage.getItem(k) } catch { return null } }, set: (k, v) => { try { localStorage.setItem(k, v) } catch {} } };

// Only when open: writing hidden on an already hidden panel still wakes the observer below, which calls this again, without end.
function closePops() { for (const p of pops) p.hidden || (p.hidden = true) }
// What app.js's own Cs() does: its three overlays never stay open under another panel.
function closeOverlays() { results.hidden = true, menu.hidden = true, layers.hidden = true, $("#btnLayers").setAttribute("aria-expanded", "false") }
function setDock(on) { body.classList.toggle("dock-off", !on), $("#btnDock").setAttribute("aria-pressed", on), store.set("atlas-dock", on ? "1" : "0") }
function toggleLayers() { wide.matches ? setDock(body.classList.contains("dock-off")) : $("#btnLayers").click() }

// ---- State shown by the shell. The mode is what app.js is running (its #quiz, #exam or #motion panel is visible); body[data-mode] lets the
// stylesheet hide what must not be used during an exam (layers: ticking one there would drop it from the clipped region; app.js
// already hides the search). Quiz and exam setup share #quizMenu, data-tab says which one shows.
function sync() {
  const mode = !exam.hidden ? "exam" : !motion.hidden ? "motion" : !quiz.hidden || !mastery.hidden || !topo.hidden ? "quiz" : "explore", tab = menu.hidden ? "" : menu.dataset.tab;
  body.dataset.mode = mode;
  $("#modeName").textContent = mode === "exam" ? "Examen de TP" : mode === "motion" ? "Mouvement" : !topo.hidden ? (topo.classList.contains("muettes") ? "Coupes muettes" : "Coupes à dessiner") : !mastery.hidden ? "Ma maîtrise" : /^QCM/.test($("#quizMode").textContent) ? "QCM du SNC" : quiz.classList.contains("cas") ? "Cas cliniques" : "Quiz";
  for (const [id, m] of [["#mExplore", "explore"], ["#btnQuiz", "quiz"], ["#mMotion", "motion"]]) $(id).setAttribute("aria-pressed", mode === m);
  $("#btnQuiz").setAttribute("aria-expanded", !!tab);
  // Starting a quiz from inside an exam would leave both running in app.js: the two are locked until the exam is left.
  $("#btnQuiz").disabled = $("#mMotion").disabled = mode === "exam";
  // app.js opened one of its overlays (search results, layers sheet, quiz menu): the menus of this file give way.
  (!results.hidden || !menu.hidden || !layers.hidden && !wide.matches) && closePops();
  for (const b of $$("[data-pop][aria-expanded]")) b.setAttribute("aria-expanded", !$("#" + b.dataset.pop).hidden);
  backSync();
}

// ---- « Retour » (button or gesture of the phone, of the browser): closes what is open instead of leaving the atlas. While something is
// open, one entry of ours lies on top of the history; going back takes it off, which closes one thing, and puts it again if something
// is still open. Closed by hand, the entry is taken off a moment later: a mode that opens as another closes keeps it.
const back = { held: !!history.state?.atlas, leaving: false, timer: 0 };
const examTyped = () => !exam.hidden && $("#examRes").hidden && !!window.atlas?.examTyped();
const soloOn = () => ["#tBrain", "#tFemale"].map(s => $(s)).find(b => b.getAttribute("aria-pressed") === "true"); // « Cerveau » or « Bassin féminin »
const overlayOpen = () => !results.hidden || !menu.hidden || !layers.hidden && !wide.matches;
const isOpen = () => body.dataset.mode !== "explore" || pops.some(p => !p.hidden) || overlayOpen() || !$("#sheet").hidden || !!soloOn();
function backSync() {
  if (back.leaving) return;
  clearTimeout(back.timer);
  if (isOpen()) back.held || (back.held = true, history.pushState({ atlas: 1 }, ""));
  else if (back.held) back.timer = setTimeout(() => { isOpen() || (back.held = false, back.leaving = true, history.back()) }, 400);
}
function backClose() {
  if (pops.some(p => !p.hidden)) closePops();
  else if (!menu.hidden && menu.dataset.tab !== "quiz") menu.dataset.tab = menu.dataset.tab === "exam" ? "cours" : "quiz";
  else if (overlayOpen()) closeOverlays();
  else if (body.dataset.mode !== "explore") $("#modeQuit").click();
  else if (!$("#sheet").hidden) $("#sClose").click();
  else soloOn()?.click();
}
function backButton() {
  addEventListener("popstate", () => {
    if (back.leaving) back.leaving = false;
    else if (back.held) back.held = false, backClose();
    setTimeout(sync);
  });
  // Closing or reloading the page in the middle of an exam: the browser asks first.
  addEventListener("beforeunload", e => { examTyped() && (e.preventDefault(), e.returnValue = "") });
}

function modes() {
  menu.dataset.tab = "quiz";
  const o = new MutationObserver(sync);
  for (const el of [quiz, exam, motion, mastery, topo, menu, layers, results, $("#sheet"), ...pops]) o.observe(el, { attributes: !0, attributeFilter: ["hidden", "data-tab"] });
  for (const s of ["#tBrain", "#tFemale"]) o.observe($(s), { attributes: !0, attributeFilter: ["aria-pressed"] });
  // #btnQuiz toggles #quizMenu in app.js. Before that handler runs (capture, from the document): back to its first page, and when the
  // menu is open on the exam settings close it first, so that the toggle reopens it on that page instead of closing it.
  document.addEventListener("click", e => {
    if (!(e.target instanceof Element) || !e.target.closest("#btnQuiz")) return;
    menu.dataset.tab !== "quiz" && (menu.hidden = !0), menu.dataset.tab = "quiz", menu.scrollTop = 0;
  }, !0);
  $("#btnExam").addEventListener("click", () => { menu.dataset.tab = "exam", menu.scrollTop = 0 });
  $("#examBack").addEventListener("click", () => { menu.dataset.tab = "cours" });
  // Explorer: back to the model. Leaves the quiz or the exam through app.js's own quit buttons.
  $("#mExplore").addEventListener("click", () => {
    // An exam not yet corrected loses its typed answers: ask first.
    if (!exam.hidden && $("#examRes").hidden && !confirm("Quitter l'examen en cours ? Vos réponses seront perdues.")) return;
    closeOverlays(), closePops(), !exam.hidden ? $("#exQuit").click() : !motion.hidden ? $("#mvQuit").click() : !mastery.hidden ? $("#maQuit").click() : !topo.hidden ? $("#tpQuit").click() : !quiz.hidden && $("#qQuit").click();
  });
  // The way out of any activity, in the top bar: the panels' own quit buttons are hidden by the stylesheet, and still do the work.
  // A plain quiz leaves the camera on its last question: back to the whole model (review, cases and mastery restore the view themselves).
  $("#modeQuit").addEventListener("click", () => {
    const plain = !quiz.hidden && !quiz.classList.contains("cas") && !/^À revoir/.test($("#quizMode").textContent);
    $("#mExplore").click(), plain && $("#tReset").click();
    if (!exam.hidden) return; // the student stayed in the exam
    // app.js shows the result of the session, if there was one.
    document.dispatchEvent(new Event("atlas-quitte"));
  });
  sync();
}

// ---- Menus of this file (help, settings, view presets): a button with data-pop="id" toggles the panel with that id, data-close
// closes the panel it is in. Like app.js's overlays they close on a press on the 3D view and on Escape.
function menus() {
  for (const b of $$("[data-pop]")) b.addEventListener("click", () => {
    const p = $("#" + b.dataset.pop), open = !p.hidden;
    closeOverlays(), closePops(), p.hidden = open;
  });
  for (const b of $$("[data-close]")) b.addEventListener("click", () => { b.closest(".pop").hidden = !0 });
  $("#view").addEventListener("pointerdown", () => { viewAnim++ });
  // A press anywhere outside a menu and outside the buttons that toggle them closes the menus.
  document.addEventListener("pointerdown", e => { pops.some(p => p.contains(e.target)) || e.target.closest?.("[data-pop]") || closePops() });
}

// ---- Structure sheet on a phone: the head is a handle. A drag up unfolds, a drag down folds then closes, a tap on the name toggles.
// Nothing follows the finger: moving the sheet over the canvas at each event would cost frames.
function sheetDrag() {
  const head = $("#sheetHead"), toggle = $("#sToggle"), folded = () => $("#sheet").classList.contains("mini");
  let from = null;
  head.addEventListener("pointerdown", e => { from = toggle.offsetParent && !e.target.closest("button") ? e.clientY : null, from !== null && head.setPointerCapture(e.pointerId) });
  head.addEventListener("pointercancel", () => { from = null });
  head.addEventListener("pointerup", e => {
    if (from === null) return;
    const dy = e.clientY - from;
    from = null;
    if (Math.abs(dy) < 8 || (dy < -20) === folded() && Math.abs(dy) > 20) toggle.click();
    else if (dy > 20 && folded()) $("#sClose").click();
  });
}

function dock() {
  setDock(store.get("atlas-dock") !== "0");
  $("#btnDock").addEventListener("click", toggleLayers);
  $("#layersClose").addEventListener("click", toggleLayers);
  $("#layerReset").addEventListener("click", () => {
    for (const c of $$('#layerList input[type="checkbox"]')) c.checked !== (c.id === "layer-skeletal") && c.click();
  });
}

// ---- View presets. The camera turns around the current orbit target at its current distance, so a preset also works zoomed in
// on a region. Directions are from the target to the camera: the body faces +z and its left side is at +x (app.js mirrors the
// left-side data to the right with x -> -x). The move is an arc around the target, not app.js's straight-line tween, which would
// cross the body between face and dos. OrbitControls picks the new position up on its next update and asks for the redraw.
const VIEWS = { face: [0, 0, 1], dos: [0, 0, -1], gauche: [1, 0, 0], droite: [-1, 0, 0], dessus: [0, 1, .001] };
let viewAnim = 0;
function setView(name) {
  const a = window.atlas, d = VIEWS[name];
  if (!a || !d) return;
  const pos = a.camera.position, t = a.controls.target, from = pos.clone().sub(t), dist = from.length();
  if (!dist) return;
  from.normalize();
  const to = from.clone().set(d[0], d[1], d[2]).normalize(), angle = from.angleTo(to), axis = from.clone().crossVectors(from, to);
  // Opposite directions have no shortest arc: turn around the vertical.
  axis.lengthSq() < 1e-8 ? axis.set(0, 1, 0) : axis.normalize();
  const dur = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 320, t0 = performance.now(), id = ++viewAnim;
  const step = now => {
    if (id !== viewAnim) return;
    const k = dur ? Math.min(1, Math.max(0, (now - t0) / dur)) : 1, e = k < .5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
    pos.copy(t).addScaledVector(from.clone().applyAxisAngle(axis, angle * e), dist);
    k < 1 && requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function views() {
  for (const b of $$("[data-view]")) b.addEventListener("click", () => { setView(b.dataset.view), closePops() });
}

// ---- Keyboard: Enter takes the first result of the search, the arrows move among the results; a panel opened from the keyboard takes the
// focus (it lies far from its button in the page), and gives it back when Escape closes it.
function keyboard() {
  const q = $("#q"), rows = () => [...results.querySelectorAll(".res")].filter(b => b.offsetParent);
  q.addEventListener("keydown", e => {
    if (e.key === "Enter") rows()[0]?.click();
    else if (e.key === "ArrowDown") e.preventDefault(), rows()[0]?.focus();
  });
  results.addEventListener("keydown", e => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const l = rows(), k = l.indexOf(document.activeElement) + (e.key === "ArrowDown" ? 1 : -1);
    e.preventDefault(), k < 0 ? q.focus() : l[k]?.focus();
  });
  let opener = null;
  const enter = (button, panel) => button.addEventListener("click", e => {
    if (e.detail || panel().hidden) return;
    opener = button, [...panel().querySelectorAll("button:not([data-close]):not([disabled])")].find(b => b.offsetParent)?.focus();
  });
  enter($("#btnQuiz"), () => menu);
  for (const b of $$("[data-pop]")) enter(b, () => $("#" + b.dataset.pop));
  addEventListener("keydown", e => { e.key === "Escape" && opener && (opener.focus(), opener = null) });
}

// ---- Shortcuts. app.js owns the arrows, + = - _, R and Home (and the wheel on the canvas); none of those is used here. Digits are
// read by key position (e.code), so the top row works without Shift on an AZERTY keyboard.
function keys() {
  addEventListener("keydown", e => {
    if (e.key === "Escape") { closePops(), closeOverlays(); return }
    if (e.repeat || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) || e.altKey || e.metaKey) return;
    const mode = body.dataset.mode, k = e.key.toLowerCase(), v = /^(?:Digit|Numpad)([1-5])$/.exec(e.code);
    if (e.ctrlKey) { k === "z" && mode === "explore" && ($("#tUndo").click(), e.preventDefault()); return }
    if (k === "/") $("#bar").hidden || (e.preventDefault(), $("#q").focus());
    else if (k === "?") $("#btnHelp").click();
    else if (v) setView(Object.keys(VIEWS)[v[1] - 1]);
    else if (k === "c") mode !== "exam" && mode !== "quiz" && toggleLayers();
    else if (k === "d") mode === "explore" && $("#tDissect").click();
    else if (k === "e") mode === "explore" && $("#tBrain").click();
    else if (k === "b") mode === "explore" && $("#tFemale").click();
  });
}

// ---- Layer list. app.js appends its 13 rows flat, in data order, once the index is loaded. They are regrouped under headings
// (moving a row keeps the checkbox and progress bar app.js holds on to). Keys not listed here land under "Autres".
const GROUPS = [["Appareil locomoteur", ["skeletal", "joints", "muscular", "insertions", "fascia"]], ["Vaisseaux", ["arteries", "veins", "heart", "lymphoid"]],
  ["Nerfs et viscères", ["nervous", "visceral"]], ["Repères", ["regions", "reference"]]];
function groupLayers() {
  const list = $("#layerList"), rows = new Map;
  for (const r of list.querySelectorAll(".layer")) { const c = r.querySelector('input[type="checkbox"]'); rows.set(c ? c.id.replace("layer-", "") : r, r) }
  if (!rows.size || list.querySelector(".lgroup")) return !1;
  const add = (title, rs) => { if (!rs.length) return; const h = document.createElement("h3"); h.className = "lgroup", h.textContent = title, list.append(h, ...rs) };
  for (const [title, ks] of GROUPS) add(title, ks.filter(k => rows.has(k)).map(k => { const r = rows.get(k); return rows.delete(k), r }));
  add("Autres", [...rows.values()]);
  return !0;
}
function layerList() {
  if (groupLayers()) return;
  const o = new MutationObserver(() => { groupLayers() && o.disconnect() });
  o.observe($("#layerList"), { childList: !0 });
}

for (const part of [backButton, modes, menus, sheetDrag, dock, views, keyboard, keys, layerList]) try { part() } catch (e) { console.error("ui.js", part.name, e) }
