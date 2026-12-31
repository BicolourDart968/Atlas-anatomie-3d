// ---- Study log behind « Ma progression »: pure functions (no DOM, no storage, no clock), used by app.js and tested by outils/suivi.test.mjs.
// The Leitner boxes (leitner.js) say what is known now; this log says what was done, day by day and course by course. A log is
// { j: { day: { course: [answers, right] } }, x: { "qcm:<key>" | "cas:<id>": [right, total, day] }, e: [[time, kind, zone, mark, out of]] }:
// j the answers of each day (day number of leitner.dayNumber, course id of data/cours.json, "" for none), x the last result of each
// exercise that is not a structure, e the marks of the exams.

export const KEEP_DAYS = 400;
export const KEEP_EXAMS = 60;
export const emptyLog = () => ({ j: {}, x: {}, e: [] });

export function addAnswer(log, day, course, right, total = 1) {
  let d = (log.j[day] ||= {}),
    c = (d[course] ||= [0, 0]);
  c[0] += total;
  c[1] += +right;
}
export function addResult(log, key, right, total, day) {
  log.x[key] = [right, total, day];
}
// The mark of an exam can still change while it is being corrected: same time, same exam.
export function addExam(log, time, kind, zone, mark, outOf) {
  log.e = [...log.e.filter((e) => e[0] !== time), [time, kind, zone, mark, outOf]].sort((a, b) => a[0] - b[0]).slice(-KEEP_EXAMS);
}

// Answers and right ones from day `from` to day `to`, both included, of one course or of all (course null).
export function sumDays(log, from, to, course = null) {
  let n = 0,
    ok = 0;
  for (let [day, d] of Object.entries(log.j))
    if (+day >= from && +day <= to)
      for (let [c, v] of Object.entries(d))
        if (course === null || c === course) {
          n += v[0];
          ok += v[1];
        }
  return { n, ok };
}
// Days in a row with at least one answer, up to today, or up to yesterday while nothing has been done yet today.
export function streak(log, today) {
  let k = 0,
    day = log.j[today] ? today : today - 1;
  while (log.j[day]) {
    k++;
    day--;
  }
  return k;
}
// Results whose key starts with prefix: how many exercises, how many without a mistake, and the share of right answers in them.
export function sumResults(log, prefix) {
  let done = 0,
    full = 0,
    right = 0,
    total = 0;
  for (let [k, v] of Object.entries(log.x))
    if (k.startsWith(prefix)) {
      done++;
      full += v[0] === v[1];
      right += v[0];
      total += v[1];
    }
  return { done, full, right, total };
}
export const percent = (part, whole) => (whole ? Math.round((100 * part) / whole) : 0);

// A key that follows the text of a question, not its place in the file.
export function textKey(text) {
  let h = 5381;
  for (let i = 0; i < text.length; i++) h = ((h * 33) ^ text.charCodeAt(i)) >>> 0;
  return h.toString(36);
}

let count = (v) => Number.isInteger(v) && v >= 0;
// A log from outside (localStorage, exported file): only what has the right form is kept, days to come and very old ones are dropped.
export function cleanLog(d, today) {
  let log = emptyLog(),
    obj = (o) => (o && typeof o === "object" && !Array.isArray(o) ? Object.entries(o) : []);
  if (!d || typeof d !== "object") return log;
  for (let [day, by] of obj(d.j)) {
    if (!/^\d+$/.test(day) || +day > today || +day < today - KEEP_DAYS) continue;
    let ok = obj(by).filter(([, v]) => Array.isArray(v) && count(v[0]) && count(v[1]) && v[0] > 0 && v[1] <= v[0]);
    if (ok.length) log.j[day] = Object.fromEntries(ok.map(([c, v]) => [c, [v[0], v[1]]]));
  }
  for (let [k, v] of obj(d.x))
    if (Array.isArray(v) && count(v[0]) && count(v[1]) && v[1] > 0 && v[0] <= v[1] && count(v[2]))
      log.x[k] = [v[0], v[1], Math.min(v[2], today)];
  if (Array.isArray(d.e))
    log.e = d.e
      .filter(
        (e) =>
          Array.isArray(e) && count(e[0]) && typeof e[1] === "string" && typeof e[2] === "string" && e[3] >= 0 && e[4] > 0 && e[3] <= e[4],
      )
      .map((e) => e.slice(0, 5))
      .sort((a, b) => a[0] - b[0])
      .slice(-KEEP_EXAMS);
  return log;
}
// Two logs in one. The same file imported twice must not count twice: for a day and a course the fuller count stays, never the sum.
export function mergeLogs(a, b) {
  let out = { j: {}, x: { ...a.x }, e: [] };
  for (let l of [a, b])
    for (let [day, by] of Object.entries(l.j))
      for (let [c, v] of Object.entries(by)) {
        let o = (out.j[day] ||= {});
        if (!o[c] || v[0] > o[c][0]) o[c] = [...v];
      }
  for (let [k, v] of Object.entries(b.x)) if (!out.x[k] || v[2] > out.x[k][2]) out.x[k] = v;
  out.e = [...new Map([...b.e, ...a.e].map((e) => [e[0], e])).values()].sort((x, y) => x[0] - y[0]).slice(-KEEP_EXAMS);
  return out;
}
