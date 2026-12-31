// ---- Offline use: registers sw.js, runs « Garder l'atlas hors ligne » in the settings and tells when a new version is ready; and the icon on the
// home screen, at the end. The caches and
// the versions are the business of sw.js; this file only sends it messages. Loaded after app.js, which does not know it exists.
const $ = (s) => document.querySelector(s);
const sw = navigator.serviceWorker;
const usable = !!sw && (location.protocol === "https:" || /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname));
let worker;

const ask = (message, limit = 180000) => new Promise((ok) => {
  const { port1, port2 } = new MessageChannel();
  const end = (x) => { clearTimeout(timer), port1.close(), ok(x) };
  const timer = setTimeout(end, limit, null);
  port1.onmessage = (e) => end(e.data);
  worker.postMessage(message, [port2]);
});

// The skeleton first: nothing here may slow the first display down.
async function whenShown() {
  while (window.atlas?.SYS[0]?.state !== "on") await new Promise((ok) => setTimeout(ok, 500));
}

// This page was loaded without the worker (first visit, forced reload): give it what the page has already used.
function handOver() {
  new PerformanceObserver((list) => {
    for (const { name } of list.getEntries()) {
      const path = name.startsWith("https://fonts.") ? name : name.startsWith(document.baseURI.replace(/[^/]*$/, "")) && name.slice(document.baseURI.replace(/[^/]*$/, "").length).split("?")[0];
      if (path) worker.postMessage({ do: "store", path });
    }
  }).observe({ type: "resource", buffered: true });
}

function newVersion() { $("#newVersion").hidden = false }

// ---- Settings
const mo = (bytes) => Math.max(1, Math.round(bytes / 1e6)) + " Mo";
const PROBLEMS = {
  quota: "Plus assez de place sur l'appareil. Libérez-en, puis reprenez : ce qui est déjà téléchargé est gardé.",
  version: "L'atlas a été mis à jour entre-temps. Rechargez la page, puis reprenez.",
  reseau: "Téléchargement interrompu. Vérifiez la connexion, puis reprenez : ce qui est déjà téléchargé est gardé.",
};
let running = false, stop = false;

// An installed atlas can stay open for days: look for a new version each time the user comes back to it, twice a minute at most.
let looked = 0;
function look() {
  if (document.hidden || Date.now() - looked < 30000) return;
  looked = Date.now();
  worker.postMessage({ do: "look" });
}

async function showStatus(problem) {
  const quality = atlas.QUALITY, s = await ask({ do: "status", quality });
  if (running || !s) return s;
  const left = s.missing.reduce((n, f) => n + f[1], 0), done = !left && s.kept;
  $("#offlineBar").hidden = true;
  $("#offlineGo").hidden = done;
  $("#offlineGo").textContent = `${problem ? "Reprendre" : "Garder l'atlas hors ligne"} (${mo(left)})`;
  $("#offlineForget").hidden = left === s.total;
  const name = quality === "fluide" ? "Fluide" : "Détaillée";
  $("#offlineState").textContent = problem ? PROBLEMS[problem] || PROBLEMS.reseau
    : done ? `Tout l'atlas est gardé sur cet appareil en qualité ${name} (${mo(s.total)}), et se met à jour tout seul.`
    : `Télécharge toutes les couches et leurs textes en qualité ${name}. Sans cela, seul ce que vous avez déjà ouvert marche sans réseau.`;
  return s;
}
async function download() {
  if (running) return (stop = true);
  const quality = atlas.QUALITY, s = await ask({ do: "status", quality });
  if (!s) return showStatus("reseau");
  running = true, stop = false;
  let done = s.total - s.missing.reduce((n, f) => n + f[1], 0), problem = "";
  // Ask the browser not to evict the caches when space runs low; it may refuse.
  navigator.storage?.persist?.().catch(() => {});
  const show = () => {
    $("#offlineBar").value = done / s.total;
    $("#offlineState").textContent = `${mo(done)} sur ${mo(s.total)}…`;
  };
  $("#offlineBar").hidden = false, $("#offlineForget").hidden = true, $("#offlineGo").textContent = "Arrêter";
  show();
  const queue = [...s.missing];
  await Promise.all([0, 1, 2].map(async () => {
    while (queue.length && !stop && !problem) {
      const [path, bytes] = queue.shift(), r = await ask({ do: "store", path });
      if (r === "ok" || r === "absent") done += bytes, show();
      else problem = r || "reseau";
    }
  }));
  if (!problem && !stop) await ask({ do: "keep", quality });
  running = false;
  showStatus(problem);
}
async function forget() {
  if (!confirm("Supprimer de cet appareil les modèles gardés hors ligne ? Votre progression n'est pas touchée.")) return;
  await ask({ do: "forget" });
  showStatus();
}

async function start() {
  sw.addEventListener("message", (e) => e.data === "nouvelle version" && newVersion());
  $("#newVersion .btn").onclick = () => location.reload();
  $("#newVersion .iconb").onclick = () => ($("#newVersion").hidden = true);
  const without = !sw.controller;
  await whenShown();
  // Blocked by the browser (private window, full storage): the atlas works online as before, and the settings say nothing.
  const reg = await sw.register("sw.js", { updateViaCache: "none" }).catch(() => null);
  if (!reg) return;
  worker = (await sw.ready).active;
  sw.addEventListener("controllerchange", () => (worker = sw.controller || worker));
  worker.postMessage({ do: "page", stamp: Date.parse(document.lastModified) });
  if (without) handOver();
  $("#offline").hidden = false;
  $("#offlineGo").onclick = download;
  $("#offlineForget").onclick = forget;
  const settings = $("#settings");
  new MutationObserver(() => settings.hidden || running || showStatus()).observe(settings, { attributes: true, attributeFilter: ["hidden"] });
  document.addEventListener("visibilitychange", look);
  addEventListener("focus", look);
  // A page brought back by the back button may have been left behind by an update.
  addEventListener("pageshow", (e) => e.persisted && worker.postMessage({ do: "page", stamp: Date.parse(document.lastModified) }));
}
if (usable) start();

// ---- Icon on the home screen. Chrome, Edge and Samsung Internet offer the installation themselves (beforeinstallprompt, https only): the event is
// kept for the button. The others have no way to ask: the button tells where it is in their menu. Nothing on a computer
// (its browser has its own icon in the address bar), nor in the installed atlas.
const installed = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1); // an iPad says it is a Mac
const phone = matchMedia("(pointer: coarse)").matches;
let offer = null;
const installSays = (text) => ($("#installState").textContent = text);
async function install() {
  if (!offer)
    return installSays(
      apple
        ? "Touchez le bouton Partager du navigateur (parfois rangé dans son menu « ⋯ »), puis « Sur l'écran d'accueil », puis « Ajouter ». L'icône a sa propre progression : pour y retrouver la vôtre, exportez-la ici, puis importez-la là-bas (Quiz, « Ma maîtrise »)."
        : "Ouvrez le menu du navigateur (⋮ ou ≡), puis touchez « Ajouter à l'écran d'accueil » ou « Installer ». Si l'icône existe déjà, il n'y a rien à faire.",
    );
  const asked = offer;
  offer = null; // it serves once
  try {
    await asked.prompt();
    if ((await asked.userChoice).outcome === "accepted") installSays("Ajout en cours : l'icône arrive sur l'écran d'accueil.");
  } catch {
    install(); // refused by the browser: its menu is left
  }
}
if (phone && !installed) {
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    offer = e;
  });
  addEventListener("appinstalled", () => {
    offer = null;
    $("#installGo").hidden = true;
    installSays("C'est fait : l'atlas s'ouvre maintenant depuis son icône.");
  });
  $("#installGo").onclick = install;
  $("#install").hidden = false;
}
