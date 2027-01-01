// Search: what a typed text finds. Pure functions, no DOM and no three.js: app.js (section « Search ») draws the results. Read when the
// search field is first used, with data/recherche.json (checked by outils/recherche-test.mjs):
//   mots      {English name: [words]}: other words that find a structure, a group or a landmark. For the search only: the names accepted as
//             quiz answers are those of data/index.json and of « alias » in data/cours.json, where a name must mean one structure.
//   lieux     places without a mesh of their own (carpal tunnel…): {fr, aussi, note, n: content, cadre: what to frame, or box: [x, x, y, y,
//             z, z] in metres, vue: from where, relief: [bone, relief of data/reliefs-geo] when the place is a hole of a bone}.
//   regions   {fr, de, aussi, exam: regions of the exam (data/cours.json), plus, vue}: « Artères de la jambe » and the like.
//   absents   what the model does not have: {mots, texte}.

const fold = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae");
// Words only: apostrophes, hyphens and brackets separate like spaces.
const plainText = (s) =>
    fold(s)
      .replace(/[^a-z0-9]+/g, " ")
      .trim(),
  known = new Map();
export function plain(s) {
  let p = known.get(s);
  if (p === undefined) known.set(s, (p = plainText(s)));
  return p;
}

const ABBREVIATIONS = {
    n: "nerf",
    nn: "nerfs",
    a: "artere",
    aa: "arteres",
    v: "veine",
    vv: "veines",
    m: "muscle",
    mm: "muscles",
    lig: "ligament",
    art: "articulation",
    r: "rameau",
    br: "branche",
  },
  STOP = new Set("de du des d la le les l a au aux et en".split(" ")),
  KIND = /^(muscles?|os|nerfs?|arteres?|veines?|ligaments?|articulations?|vertebres?|glandes?) /,
  ORDINALS = (
    "|premier premiere|deuxieme second seconde|troisieme troiseme|quatrieme|cinquieme|sixieme|septieme|huitieme|neuvieme|dixieme|onzieme|" +
    "douzieme"
  )
    .split("|")
    .map((s) => s.split(" ")),
  NUMBERED = /^(cote|metacarp|metatars|orteil|doigt)/,
  // One word for another, both ways of naming the same thing.
  SAME = [
    ["compartiment", "loge"],
    ["tonsille", "amygdale"],
    ["lymphonoeud", "ganglion lymphatique"],
    ["lymphonoeuds", "ganglions"],
    ["gluteal", "fessier"],
    ["gluteale", "fessiere"],
  ];

// Distance between two words, a swap of two letters counting for one mistake; more than max is given as max + 1.
function distance(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let before = [],
    last = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    let row = [i],
      low = i;
    for (let j = 1; j <= b.length; j++) {
      let c = Math.min(last[j] + 1, row[j - 1] + 1, last[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c = Math.min(c, before[j - 2] + 1);
      row.push(c);
      if (c < low) low = c;
    }
    if (low > max) return max + 1;
    before = last;
    last = row;
  }
  return last[b.length];
}

// A name said with the other word of SAME, adjectives included (« loge antérieure » for « compartiment antérieur »).
function otherName(n, a, b) {
  let t = ` ${n} `;
  if (!t.includes(` ${a} `)) return "";
  if (a === "compartiment") t = t.replace(/ (anterieur|posterieur|medial|lateral|profond) /g, " $1e ");
  return t.replace(` ${a} `, ` ${b} `).trim();
}
// The text without abbreviations, and its words, each with the forms that may answer it: {any: [text], whole: the word must be entire}.
function readWords(text) {
  let long = (all, s, w) => (ABBREVIATIONS[w] ? s + ABBREVIATIONS[w] + " " : all),
    short = fold(text).replace(/(^|\s)([a-z]{1,3})\.(?=\s|[a-z]|$)/g, long),
    typed = plainText(short),
    all = typed.split(" ").filter(Boolean),
    kept = all.filter((w) => !STOP.has(w)),
    words = kept.length ? kept : all,
    numbered = words.some((w) => NUMBERED.test(w));
  let list = words.map((w) => {
    let rank = /^(\d+)(e|er|ere|re|eme|ieme)$/.exec(w) || (numbered && /^(\d+)$/.exec(w)),
      old = /^d(\d+)$/.exec(w);
    if (rank && ORDINALS[rank[1]] && +rank[1]) return { any: ORDINALS[rank[1]], whole: true };
    // D12, the former name of T12.
    if (old && old[1] >= 1 && old[1] <= 12) return { any: [w, "t" + old[1]], whole: true };
    if (/\d/.test(w) || (words.length > 1 && /^[ivx]+$/.test(w))) return { any: [w], whole: true };
    // « adducteurs », « jumeaux » also find the singular.
    return { any: w.length > 4 && /[sx]$/.test(w) ? [w, w.slice(0, -1)] : [w], whole: false };
  });
  return { typed, words: list };
}
// How words answer in a text that begins and ends with a space: 2 all at the start of a word, 1 somewhere inside, 0 no. Three letters or
// fewer only count at the start of a word (« LCA » is not in « calcaneus »).
function answers(words, text) {
  let level = 2;
  for (let { any, whole } of words) {
    if (any.some((w) => text.includes(whole ? ` ${w} ` : ` ${w}`))) continue;
    if (whole || !any.some((w) => w.length > 3 && text.includes(w))) return 0;
    level = 1;
  }
  return level;
}

// entries: [{names: [every name], fr: the one displayed, more: names of the ancestors (groups), kind: "group" | "part" | "insertion" |
// "landmark" | "place", count}]. Returns search(text) -> {found: [entry, best first], note: text or "", instead: corrected words or ""}.
export function searchTool(entries, data) {
  let vocabulary = new Map();
  let list = entries.map((e) => {
    let own = [...e.names, ...(data.mots[e.names[0]] || [])].filter(Boolean).map(plain);
    for (let n of [...own])
      for (let [a, b] of SAME) {
        let o = otherName(n, a, b);
        if (o) own.push(o);
      }
    for (let n of [e.fr, ...e.names, ...(data.mots[e.names[0]] || [])])
      for (let w of (n || "").split(/[^\p{L}\d]+/u)) {
        let k = plain(w);
        if (k.length > 3 && !vocabulary.has(k)) vocabulary.set(k, w.toLowerCase());
      }
    let bare = own.map((n) => n.replace(KIND, "")),
      sets = [...own, ...bare].map((n) => new Set(n.split(" ").filter((w) => !STOP.has(w))));
    return { e, own, bare, sets, fr: plain(e.fr), text: ` ${own.join(" | ")} `, more: ` ${plain(e.more || "")} ` };
  });
  let notes = data.absents.flatMap((a) => a.mots.map((m) => [plain(m), a.texte]));
  let KINDS = { place: 0, group: 1, part: 1, landmark: 2, insertion: 3 };
  let look = (typed, words) => {
    let bare = typed.replace(KIND, ""),
      // The same words in another order, or without « de », « du ».
      same = (x) => x.sets.some((s) => s.size === words.length && words.every((w) => w.any.some((k) => s.has(k)))),
      out = [];
    for (let x of list) {
      let a = answers(words, x.text),
        rank;
      if (a) {
        if (x.own.includes(typed)) rank = 0;
        else if (x.bare.includes(bare) || (a === 2 && same(x))) rank = 1;
        else if (x.fr.startsWith(typed) || x.fr.replace(KIND, "").startsWith(bare)) rank = 2;
        else rank = a === 2 ? 3 : 4;
      } else if (x.e.more && words.length && words.every((w) => answers([w], x.text) || answers([w], x.more))) rank = 5;
      else continue;
      out.push([rank, x]);
    }
    return out.sort(
      (a, b) =>
        // The exact names first, then groups before single structures, then the alphabet; at the end, the words found inside others.
        (a[0] > 1) - (b[0] > 1) ||
        (a[0] <= 1 ? a[0] - b[0] || KINDS[a[1].e.kind] - KINDS[b[1].e.kind] : 0) ||
        (a[0] === 4) - (b[0] === 4) ||
        (b[1].e.kind === "place") - (a[1].e.kind === "place") ||
        (b[1].e.kind === "group") - (a[1].e.kind === "group") ||
        a[0] - b[0] ||
        (a[1].e.kind === "group" ? b[1].e.count - a[1].e.count : KINDS[a[1].e.kind] - KINDS[b[1].e.kind]) ||
        a[1].fr.localeCompare(b[1].fr),
    );
  };
  // The nearest known word: one mistake, two from eight letters on.
  let near = (w) => {
    let max = w.length > 7 ? 2 : 1,
      best = null,
      d = max + 1;
    for (let k of vocabulary.keys()) {
      let x = distance(w, k, max);
      if (x < d || (x === d && x <= max && k[0] === w[0] && best[0] !== w[0])) [best, d] = [k, x];
    }
    return best;
  };
  return (text) => {
    let { typed, words } = readWords(text);
    if (!words.length) return { found: [], note: "", instead: "" };
    let found = look(typed, words),
      note = notes.find(([m]) => m === typed),
      instead = "";
    // Words found inside others say nothing next to a clear answer.
    if (note) found = found.filter(([rank]) => rank < 4);
    // A word still being typed counts from four letters on; « artère utérine gauche » contains « artère utérine ».
    else if (!found.some(([rank]) => rank < 4))
      note = notes.find(([m]) => (typed.length > 3 && m.startsWith(typed)) || (m.length > 3 && ` ${typed} `.includes(` ${m} `)));
    if (!found.length && !note) {
      let fixed = words.map((w) => {
        let [k] = w.any;
        if (w.whole || k.length < 4 || list.some((x) => answers([w], x.text))) return k;
        return near(k) || "";
      });
      if (fixed.every(Boolean)) {
        let t = fixed.join(" ");
        found = look(t, readWords(t).words);
        if (found.length) instead = fixed.map((k) => vocabulary.get(k) || k).join(" ");
      }
      // « utérsu »: a word of the missing organs.
      if (!found.length) {
        let max = typed.length > 7 ? 2 : 1;
        note = typed.length > 3 && notes.find(([m]) => distance(typed, m, max) <= max);
      }
    }
    return { found: found.map(([, x]) => x.e), note: note ? note[1] : "", instead };
  };
}

// The entries of the regions: the region itself, then its muscles, arteries, veins and nerves. content(names) gives the structures of a list
// of English names, exam the regions of data/cours.json, layerOf the key of the layer of a structure.
export function regionPlaces(data, exam, content, layerOf) {
  let out = [];
  for (let r of data.regions) {
    let from = exam.filter((x) => r.exam.includes(x.id)),
      all = content([...new Set([...from.flatMap((x) => x.n), ...(r.plus || [])])]),
      box = from.map((x) => x.box).reduce((a, b) => a.map((v, k) => (k % 2 ? Math.max(v, b[k]) : Math.min(v, b[k])))),
      add = (fr, aussi, sts) => sts.length && out.push({ fr, aussi, sts, box, vue: r.vue, note: "" });
    add(r.fr, r.aussi, all);
    for (let [key, word] of Object.entries({ muscular: "Muscles", arteries: "Artères", veins: "Veines", nervous: "Nerfs" })) {
      let also = r.aussi.filter((x) => x.startsWith("de ")).map((x) => `${word} ${x}`);
      add(
        `${word} ${r.de}`,
        also,
        all.filter((s) => layerOf(s) === key),
      );
    }
  }
  return out;
}
