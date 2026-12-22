// ---- Spaced repetition: Leitner boxes as pure functions (no DOM, no storage, no clock), used by app.js and tested by
// outils/leitner.test.mjs. A card is [box, due]: due is a day number (dayNumber) and box tells the wait after a right answer.
// A progress is a Map from English structure name to card; a name without a card was never asked.

export const DELAYS = [0, 1, 3, 7, 16, 35];

// Local calendar day, so that « tomorrow » starts at midnight here and not in Greenwich.
export const dayNumber = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / 864e5);

// The card after an answer. Wrong: back to the first box, due the same day. Right: one box up, but only once the card is due:
// answering the same structure ten times in one evening does not make it known for a month.
export function answerCard(card, right, day) {
  if (!right) return [0, day];
  if (card && card[1] > day) return card;
  let box = card ? Math.min(card[0] + 1, DELAYS.length - 1) : 1;
  return [box, day + DELAYS[box]];
}

export const isDue = (card, day) => !!card && card[1] <= day;

// 0 never asked, 1 fragile (last answer wrong), 2 in progress, 3 known (right again after 7 days).
export const levelOf = (card) => (!card ? 0 : card[0] === 0 ? 1 : card[0] < 4 ? 2 : 3);

// Due names, the most overdue first, then the lowest box.
export const dueNames = (progress, day) =>
  [...progress]
    .filter(([, c]) => isDue(c, day))
    .sort(([, a], [, b]) => a[1] - b[1] || a[0] - b[0])
    .map(([name]) => name);

// Puts a missed item back a few questions later (at the end when fewer are left), once.
export function requeue(queue, item, gap = 4) {
  let q = queue.filter((x) => x !== item);
  q.splice(gap, 0, item);
  return q;
}

// Text form, in localStorage and in the exported file: {"v":1,"s":{"Humerus":[2,20443]}}.
export const serialize = (progress) => JSON.stringify({ v: 1, s: Object.fromEntries(progress) });

// Back from text; null when it is not a progress. Bad cards are dropped, and a due date further away than its box allows (a clock
// that was wrong) is brought back.
export function parse(text, day) {
  let d;
  try {
    d = JSON.parse(text);
  } catch {
    return null;
  }
  if (!d || d.v !== 1 || !d.s || typeof d.s !== "object" || Array.isArray(d.s)) return null;
  let out = new Map();
  for (let [name, c] of Object.entries(d.s))
    if (Array.isArray(c) && Number.isInteger(c[0]) && c[0] >= 0 && c[0] < DELAYS.length && Number.isInteger(c[1]))
      out.set(name, [c[0], Math.min(c[1], day + DELAYS[c[0]])]);
  return out;
}

// Two progresses in one: for each structure the card whose last move is the most recent, the lower box when they are equal.
export function merge(a, b) {
  let out = new Map(a),
    last = (c) => c[1] - DELAYS[c[0]];
  for (let [name, c] of b) {
    let o = out.get(name);
    if (!o || last(c) > last(o) || (last(c) === last(o) && c[0] < o[0])) out.set(name, c);
  }
  return out;
}
