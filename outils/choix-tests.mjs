// Tests dans un navigateur à lancer par la CI, d'après les fichiers changés (.github/workflows/ci.yml).
//   node outils/choix-tests.mjs HEAD^1     depuis ce commit ; origin/main marche aussi
//   node outils/choix-tests.mjs --tous
// Un test se relance aussi quand son propre fichier change. Nouveau test : une ligne dans TESTS.
import { execFileSync } from "node:child_process";

// [test, fichiers qu'il couvre]. smoke.mjs --court (3 minutes) traverse tout l'atlas : il suffit pour app.js. Un test de mode ne se lance que
// si le fichier de ce mode change. La passe longue (--tel, les 53 mouvements) ne tourne qu'avec --tous, lancé à la main sur GitHub.
const TESTS = [
  ["smoke.mjs --court", /^([^/]+\.(js|wasm)|index\.html|(data|draco|lite|models|vendor)\/.*|outils\/(package-lock\.json|navigateur\.mjs)|\.github\/workflows\/ci\.yml)$/],
  ["examen-test.mjs", /^(examens|reponses)\.js$/],
  ["examen-chrono-test.mjs", /^(examens\.js|data\/stations\.json)$/],
  ["retour-test.mjs", /^ui\.js$/],
  ["chrono-test.mjs", /^$/], // dans app.js : à la main
  ["cours-test.mjs", /^(suivi\.js|data\/cours\.json)$/],
  ["coupes-qcm.mjs", /^data\/(qcm|neuro)\.json$/],
  ["topo-test.mjs", /^(topo\.js|data\/topo\.json)$/],
  ["muettes-test.mjs", /^(muettes\.js|topo\.js|data\/muettes)/],
  ["femme-test.mjs", /^data\/(femme.*|bassin|fiches\/femme)\.json$/],
  ["recherche-test.mjs", /^(recherche\.js|data\/recherche\.json)$/],
  ["reperes.mjs", /^data\/(reperes\.json|reliefs-geo.*)$/],
  ["hors-ligne.mjs", /^(sw|horsligne)\.js$/],
];

const [base] = process.argv.slice(2);
if (!base) throw new Error("donner un commit de départ, ou --tous");
const changes = base === "--tous" ? [] : execFileSync("git", ["diff", "--name-only", base, "HEAD"], { encoding: "utf8" }).split("\n").filter(Boolean);
const choisis = base === "--tous" ? TESTS.map(([test]) => test.replace("--court", "--tel"))
  : TESTS.filter(([test, couvre]) => changes.some((f) => couvre.test(f) || f === `outils/${test.split(" ")[0]}`)).map(([test]) => test);
console.log(`tests=${JSON.stringify(choisis)}`);
