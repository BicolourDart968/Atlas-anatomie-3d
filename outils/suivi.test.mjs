// Journal de travail (suivi.js) et rangement par cours (data/cours.json). node outils/suivi.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as s from "../suivi.js";

test("réponses par jour et par cours", () => {
  const l = s.emptyLog();
  s.addAnswer(l, 100, "myo", true), s.addAnswer(l, 100, "myo", false), s.addAnswer(l, 99, "os", true), s.addAnswer(l, 90, "neu", 4, 5);
  assert.deepEqual(s.sumDays(l, 94, 100), { n: 3, ok: 2 });
  assert.deepEqual(s.sumDays(l, 94, 100, "myo"), { n: 2, ok: 1 });
  assert.deepEqual(s.sumDays(l, 0, 100, "neu"), { n: 5, ok: 4 });
});
test("jours d'affilée : la série tient jusqu'au lendemain, pas plus", () => {
  const l = s.emptyLog();
  for (const d of [96, 98, 99, 100]) s.addAnswer(l, d, "", true);
  assert.equal(s.streak(l, 100), 3), assert.equal(s.streak(l, 101), 3), assert.equal(s.streak(l, 102), 0);
});
test("résultats d'exercices : le dernier compte", () => {
  const l = s.emptyLog();
  s.addResult(l, "cas:a", 0, 1, 5), s.addResult(l, "cas:a", 1, 1, 6), s.addResult(l, "qcm:b", 3, 5, 6);
  assert.deepEqual(s.sumResults(l, "cas:"), { done: 1, full: 1, right: 1, total: 1 });
  assert.deepEqual(s.sumResults(l, "qcm:"), { done: 1, full: 0, right: 3, total: 5 });
});
test("examen : une note corrigée remplace la première", () => {
  const l = s.emptyLog();
  s.addExam(l, 10, "Examen", "Tronc", 4, 10), s.addExam(l, 10, "Examen", "Tronc", 6.5, 10);
  assert.deepEqual(l.e, [[10, "Examen", "Tronc", 6.5, 10]]);
});
test("import deux fois : rien ne compte double", () => {
  const l = s.emptyLog();
  s.addAnswer(l, 100, "myo", true), s.addResult(l, "cas:a", 1, 1, 100), s.addExam(l, 10, "Examen", "", 5, 10);
  assert.deepEqual(s.mergeLogs(l, structuredClone(l)), l);
});
test("journal abîmé : ce qui est faux est écarté", () => {
  const l = s.cleanLog({ j: { 100: { a: [2, 1], b: [1, 3], c: "x" }, 101: { a: [1, 1] }, zut: { a: [1, 1] }, 1: { a: [1, 1] } }, x: { "cas:a": [1, 1, 999], b: [2, 1, 3] }, e: [[1, "Examen", "", 11, 10], [2, "Examen", "", 5, 10], null] }, 100 + 0);
  assert.deepEqual(l, { j: { 1: { a: [1, 1] }, 100: { a: [2, 1] } }, x: { "cas:a": [1, 1, 100] }, e: [[2, "Examen", "", 5, 10]] });
  for (const bad of [null, 3, "x", [], {}]) assert.deepEqual(s.cleanLog(bad, 100), s.emptyLog());
});
test("matières : chaque chapitre dans une seule, chaque région connue", () => {
  const c = JSON.parse(fs.readFileSync(new URL("../data/cours.json", import.meta.url))), all = c.matieres.flatMap((m) => m.ch);
  assert.deepEqual([...all].sort(), c.themes.map((t) => t.t).sort());
  for (const m of c.matieres.filter((m) => m.reg)) for (const t of m.ch) for (const n of c.themes.find((x) => x.t === t).n) assert.match(c.regions[n] || "", /^[trsi]$/, n);
});
