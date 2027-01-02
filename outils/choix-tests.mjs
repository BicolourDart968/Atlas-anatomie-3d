// Tests dans un navigateur à lancer par la CI, d'après les fichiers changés (.github/workflows/ci.yml).
//   node outils/choix-tests.mjs HEAD^1     depuis ce commit ; origin/main marche aussi
//   node outils/choix-tests.mjs --tous
// Un test se relance aussi quand son propre fichier change. Nouveau test : une ligne dans TESTS.
import { execFileSync } from "node:child_process";

// [test, fichiers qu'il couvre]. smoke.mjs --tel passe partout dans l'atlas ; les autres ne couvrent qu'un mode.
const PARTOUT = /^(outils\/(package(-lock)?\.json|navigateur\.mjs|choix-tests\.mjs)|\.github\/workflows\/ci\.yml)$/;
const TESTS = [
  ["smoke.mjs --tel", /^([^/]+\.(js|wasm)|index\.html|(data|draco|lite|models|vendor)\/.*)$/],
  ["examen-test.mjs", /^(examens|reponses)\.js$/],
  ["examen-chrono-test.mjs", /^((examens|reponses)\.js|data\/stations\.json)$/],
  ["retour-test.mjs", /^(app|ui|examens|mouvement|cas)\.js$/],
  ["chrono-test.mjs", /^(app|examens)\.js$/],
  ["cours-test.mjs", /^((app|cas|suivi|leitner)\.js|data\/(cours|cas|qcm|topo|stations)\.json)$/],
  ["coupes-qcm.mjs", /^(app\.js|data\/(qcm|neuro)\.json)$/],
  ["topo-test.mjs", /^((app|topo)\.js|data\/topo\.json|outils\/topo\/.*)$/],
  ["femme-test.mjs", /^(app\.js|data\/(femme.*|bassin|fiches\/femme)\.json)$/],
  ["recherche-test.mjs", /^((app|recherche)\.js|data\/(recherche|index|ajouts)\.json)$/],
  ["reperes.mjs", /^data\/((reperes|index)\.json|reliefs-geo.*)$/],
  ["hors-ligne.mjs", /^(sw|horsligne)\.js$/],
];

const [base] = process.argv.slice(2);
if (!base) throw new Error("donner un commit de départ, ou --tous");
const changes = base === "--tous" ? [] : execFileSync("git", ["diff", "--name-only", base, "HEAD"], { encoding: "utf8" }).split("\n").filter(Boolean);
const tous = base === "--tous" || changes.some((f) => PARTOUT.test(f));
const choisis = TESTS.filter(([test, couvre]) => tous || changes.some((f) => couvre.test(f) || f === `outils/${test.split(" ")[0]}`)).map(([test]) => test);
console.log(`tests=${JSON.stringify(choisis)}`);
