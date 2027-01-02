import { $, createEl, isFemale, layers, names, selected, toast } from "../coeur/etat.js";
import { brainSaved, modes, registerMode, setBrainKeep, setBrainSaved } from "../coeur/modes.js";
import { female } from "../geometrie/structures-ajoutees.js";
import { deselect } from "../explorer/selection.js";
import { frameBrain, leaveBrain, soloShow, soloState } from "./cerveau.js";
import { brainFull, setBrainAll, setBrainFull, studyOpen } from "./etude-snc.js";
import { cutOpen } from "./coupes-cerveau.js";

// ---- Female pelvis (#tFemale), built like « Cerveau » and sharing its state (brainSaved.female, brainKeep, sections, theme sheets, quiz): the
// body of the atlas is that of a man, so this pelvis stands alone, with its own bones, where his is. Its layer loads on opening. A
// structure of it chosen from the search opens the mode; a structure of the other body leaves it. Themes and texts: data/femme-etude.json.
var femaleStudy = null;
// Where each shape comes from (data/femme.json, sources, written by outils/femme/generer.py).
const FEMALE_FROM = {
  hra: "Forme reconstruite sur le corps d'une femme de 59 ans (Visible Human ; Human Reference Atlas, HuBMAP), allégée. Après la ménopause, l'utérus et les ovaires sont plus petits que chez une jeune adulte.",
  atlas: "Forme prise au corps masculin de l'atlas et amenée sur les os de ce bassin : attaches et trajet sont justes, épaisseur et courbure approchées.",
  schema: "Absente de la reconstruction d'origine : forme schématique, dessinée d'après les ouvrages entre les repères de ce bassin.",
};
async function toggleFemale() {
  if (brainSaved) {
    let other = !brainSaved.female;
    leaveBrain();
    if (!other) return false;
  }
  let layer = layers.find((l) => l.key === "female");
  if (!layer) return void toast("Le bassin féminin n'a pas pu être lu. Rechargez la page.", 4000);
  let st = (setBrainSaved({ ...soloState(), female: true }));
  setBrainFull(layer.structs);
  setBrainKeep(new Set(brainFull));
  setBrainAll(new Set(brainFull));
  $("#tFemale").setAttribute("aria-pressed", true);
  if (selected && !isFemale(selected)) deselect();
  femaleMenu();
  if (!(await soloShow(layer)) || brainSaved !== st) return false;
  toast("Bassin féminin seul. Touchez de nouveau « Bassin » pour revenir.", 3500);
  frameBrain();
  return true;
}
function femaleMenu() {
  femaleStudy ||= fetch("data/femme-etude.json")
    .then((r) => (r.ok ? r.json() : Promise.reject(r.status)))
    .then(({ themes }) => {
      for (let t of [...themes, null]) {
        let b = createEl("button", "", t ? t.fr : "Tout le bassin");
        b.dataset.t = t ? t.id : "";
        b.onclick = () => {
          $("#pelvisMenu").hidden = true;
          studyOpen(t).catch(() => {});
        };
        $("#pelvisThemes").append(b);
      }
    })
    .catch(() => (femaleStudy = null));
}
function wireFemale() {
  let act = (fr, f) => {
    let b = createEl("button", "", fr);
    b.onclick = () => (($("#pelvisMenu").hidden = true), f());
    return b;
  };
  for (let [a, fr] of [
    [0, "Sagittale médiane"],
    [2, "Frontale"],
    [1, "Horizontale"],
  ])
    $("#pelvisCuts").append(act(fr, () => cutOpen(a)));
  $("#pelvisQuiz").append(
    act("Localiser", () => modes.startQuiz("find", true)),
    act("Nommer", () => modes.startQuiz("name", true)),
  );
}
function femaleSheet(o, i) {
  let from = isFemale(i) && FEMALE_FROM[female.from[names[i.n][0]]];
  if (from) o.append(createEl("p", "en", from));
}

// What the lower layers call here (see modes in coeur/modes.js).
registerMode({ femaleSheet, toggleFemale });

export { toggleFemale, wireFemale };
