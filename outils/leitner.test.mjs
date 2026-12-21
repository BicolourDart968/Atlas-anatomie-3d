// Test des fonctions de répétition espacée (leitner.js) : node outils/leitner.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import { DELAYS, answerCard, dayNumber, dueNames, isDue, levelOf, merge, parse, requeue, serialize } from "../leitner.js";

const D = 20000;

test("une suite de bonnes réponses à l'échéance suit 1, 3, 7, 16, 35 jours, puis reste à 35", () => {
  let card, day = D;
  const waits = [];
  for (let k = 0; k < 6; k++) {
    card = answerCard(card, true, day);
    waits.push(card[1] - day);
    day = card[1];
  }
  assert.deepEqual(waits, [1, 3, 7, 16, 35, 35]);
  assert.deepEqual(DELAYS, [0, 1, 3, 7, 16, 35]);
});

test("une erreur ramène au début, à revoir le jour même", () => {
  assert.deepEqual(answerCard([5, D + 30], false, D), [0, D]);
  assert.deepEqual(answerCard(undefined, false, D), [0, D]);
  assert.deepEqual(answerCard([0, D], true, D), [1, D + 1]);
});

test("une bonne réponse avant l'échéance ne change rien", () => {
  const c = [2, D + 2];
  assert.equal(answerCard(c, true, D), c);
});

test("niveaux et échéances", () => {
  assert.deepEqual([undefined, [0, D], [1, D], [3, D], [4, D], [5, D]].map(levelOf), [0, 1, 2, 2, 3, 3]);
  assert.deepEqual([undefined, [1, D + 1], [1, D], [1, D - 9]].map((c) => isDue(c, D)), [false, false, true, true]);
  const p = new Map([["a", [1, D]], ["b", [0, D]], ["c", [3, D - 4]], ["d", [1, D + 1]]]);
  assert.deepEqual(dueNames(p, D), ["c", "b", "a"]);
});

test("une erreur revient quelques questions plus tard, une seule fois", () => {
  assert.deepEqual(requeue([1, 2, 3, 4, 5, 6], 9), [1, 2, 3, 4, 9, 5, 6]);
  assert.deepEqual(requeue([1, 9, 2], 9), [1, 2, 9]);
  assert.deepEqual(requeue([], 9), [9]);
});

test("aller-retour du texte, contenu invalide écarté, date trop lointaine ramenée", () => {
  const p = new Map([["Humerus", [2, D + 3]], ["Ulna", [0, D]]]);
  assert.deepEqual(parse(serialize(p), D), p);
  for (const bad of ["", "null", "[]", "{}", '{"v":2,"s":{}}', '{"v":1,"s":[]}', '{"v":1}']) assert.equal(parse(bad, D), null);
  assert.deepEqual([...parse(`{"v":1,"s":{"a":[9,1],"b":"x","c":[1.5,2],"d":[1,99999],"e":[1,null]}}`, D)], [["d", [1, D + 1]]]);
});

test("fusion : la carte bougée le plus récemment l'emporte", () => {
  const a = new Map([["x", [3, D + 7]], ["y", [1, D + 1]], ["z", [2, D]]]);
  const b = new Map([["x", [0, D - 1]], ["y", [0, D + 0]], ["w", [1, D]]]);
  assert.deepEqual(Object.fromEntries(merge(a, b)), { x: [3, D + 7], y: [0, D], z: [2, D], w: [1, D] });
});

test("le jour change à minuit, heure locale", () => {
  assert.equal(dayNumber(new Date(2026, 11, 22, 0, 0, 1)) - dayNumber(new Date(2026, 11, 21, 23, 59, 59)), 1);
  assert.equal(dayNumber(new Date(2026, 2, 30)) - dayNumber(new Date(2026, 2, 28)), 2);
});
