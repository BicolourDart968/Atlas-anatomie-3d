// ---- Correction of written names (exams): pure functions, no DOM, no storage. The answer is compared word by word with each name of the
// structure. A typing slip is allowed inside a word, never one anatomical word for another; words may be left out only while the answer
// still means one structure of that part of the body. Test: node outils/reponses.test.mjs.
//   grader(names): { grade(text, list, { kind, near }) } → "juste", "incomplet", "voisin" (right name, wrong branch or part) or "faux"
//   list: accepted names ; kind: word of the structure's type ("muscle", "nerf"…) ; near(n): is the name names[n] worn nearby? ;
//   own: numbers of the structure's own names ; place: the region asked about, which an answer may add (« … de la cuisse »)
const fold = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae");

const SMALL = new Set("le la les l un une du de des d au aux a et of the and".split(" "));
const SIDE = new Set(["droit", "gauch", "left", "right", "g"]);
// One line per meaning. The first four groups are what tells two neighbours apart: never left out, never one for another.
const lines = (text) =>
  text
    .trim()
    .split("\n")
    .map((l) => l.trim().split(" "));
const PRECISE = lines(`
  superficiel superficielle superficial superficialis superf
  profond profonde deep profundus profunda prof
  anterieur anterieure anterior ant
  posterieur posterieure posterior post
  superieur superieure superior
  inferieur inferieure inferior inf
  medial mediale medialis
  lateral laterale lateralis lat
  median mediane medianus
  moyen moyenne medius middle moy
  long longue longus
  court courte brevis short
  grand grande major magnus great gd gde
  petit petite minor minimus small pt pte
  interne internal internus int
  externe external externus
  commun commune common communis
  propre proper proprius
  accessoire accessory accessorius
  palmaire palmar palmaris
  dorsal dorsale dorsalis
  plantaire plantar plantaris
  adducteur adductor add
  abducteur abductor abd
  flechisseur flexor flech
  extenseur extensor
  premier premiere first 1er 1ere i 1
  deuxieme second seconde 2e 2eme ii 2
  troisieme third 3e 3eme iii 3
  quatrieme fourth 4e 4eme iv 4
  cinquieme fifth 5e 5eme v 5`);
const TYPES = lines(`
  artere arteres artery arteria aa
  veine veines vein vena vv
  nerf nerfs nerve nervus nn n
  muscle muscles musculus m mm
  ligament ligaments ligamentum lig
  tendon tendons
  os bone
  articulation joint artic
  branche branches rameau rameaux branch ramus br r
  tronc trunk truncus
  chef portion faisceau head caput fascicule
  noeud noeuds ganglion lymphonoeud node
  plexus`);
// Nouns and adjectives of place: « de la main », « du poignet »… said for nothing when only one structure of the region has the name.
const PLACES = new Set("main avantbra bra cuiss jamb pied poignet coud genou chevill epaul hanch orteil doigt tete cou dos thorax abdomen brachial femoral antebrachial humeru radiu ulna femur tibia fibula carp tars".split(" "));
// A short form that stands for several words.
const SHORT = { a: ["artere"], v: ["veine", "cinquieme"], sup: ["superieur", "superficiel"], ext: ["externe", "extenseur"], med: ["medial", "median"] };

function stem(w) {
  if (w.length <= 3) return w;
  if (w.length > 5) w = w.replace(/aux$/, "al");
  w = w.replace(/[sx]$/, "").replace(/e$/, "").replace(/s$/, "");
  return w.replace(/([ln])\1$/, "$1");
}
const MEANING = new Map();
const isPrecise = (w) => w[0] === "+",
  isType = (w) => w[0] === "=";
for (const l of PRECISE) for (const w of l) MEANING.set(w, "+" + l[0]).set(stem(w), "+" + l[0]);
for (const l of TYPES) for (const w of l) MEANING.set(w, "=" + l[0]).set(stem(w), "=" + l[0]);
MEANING.set("droit", "+droit").set("droite", "+droit").set("rectus", "+droit");

// Words of a name or of an answer, « thoraco-dorsal », « sous-clavière » and « avant-bras » as one word.
function words(text) {
  return fold(text)
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/^a (?=[a-z])/, "artere ")
    .replace(/\b(avant|sous|sus|supra|infra|inter|retro|mi|semi) (?=[a-z]{3})/g, "$1")
    .replace(/\b([a-z]{3,}o) (?=[a-z]{4})/g, "$1")
    .split(" ")
    .filter((w) => w && !SMALL.has(w));
}
const read = (text) => words(text).map((w) => (w.length > 1 && SHORT[w] ? MEANING.get(SHORT[w][0]) : MEANING.get(w) || MEANING.get(stem(w)) || stem(w)));

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, k) => k);
  for (let i = 1; i <= a.length; i++) {
    let before = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const up = row[j];
      row[j] = Math.min(up + 1, row[j - 1] + 1, before + (a[i - 1] === b[j - 1] ? 0 : 1));
      before = up;
    }
  }
  return row[b.length];
}

export function grader(names) {
  // Each name read once: { n, set of words }. vocab: every word of the atlas, which is never a slip for another one.
  const all = [],
    vocab = new Set(PLACES),
    holders = new Map(); // word → names that hold it
  names.forEach((l, n) => {
    for (const s of l) {
      if (!s) continue;
      const w = read(s);
      const one = { n, w: new Set(w) };
      all.push(one);
      for (const x of one.w) holders.has(x) ? holders.get(x).push(one) : holders.set(x, [one]);
      for (const x of w) if (!isPrecise(x) && !isType(x)) vocab.add(x);
    }
  });
  const spelled = [...MEANING.keys()].filter((w) => w.length > 4);
  const known = [...vocab].filter((w) => w.length > 3);
  const mended = new Map();
  // An unknown word becomes the word of the atlas it is closest to, if it is close enough; two at the same distance: the expected one.
  function mend(raw, due) {
    if (raw[0] === "+" || raw[0] === "=" || vocab.has(raw) || raw.length < 4) return raw;
    const allowed = raw.length >= 9 ? 2 : 1;
    let found = mended.get(raw);
    if (!found) {
      let least = allowed + 1;
      found = [];
      const tryOne = (w, value) => {
        if (Math.abs(w.length - raw.length) > allowed) return;
        // Two letters swapped are one slip.
        const d = swapped(raw, w) ? 1 : distance(raw, w);
        if (d < least) [least, found] = [d, [value]];
        else if (d === least && d <= allowed) found.push(value);
      };
      for (const w of known) tryOne(w, w);
      for (const w of spelled) tryOne(w, MEANING.get(w));
      mended.set(raw, found);
    }
    return found.find((w) => due.has(w)) || found[0] || raw;
  }
  function understand(text, due) {
    return new Set(
      words(text).flatMap((w) => {
        const several = SHORT[w];
        if (several) {
          const all = several.map((x) => MEANING.get(x));
          return all.find((x) => due.has(x)) || all[0];
        }
        const r = MEANING.get(w) || MEANING.get(stem(w)) || stem(w);
        return SIDE.has(r) && !due.has(r) ? [] : r === "+droit" && !due.has(r) ? [] : mend(r, due);
      }),
    );
  }
  // What the answer says too much, and what it leaves out.
  function compare(given, due, kind) {
    const extra = [...given].filter((w) => !due.has(w) && w !== kind),
      missing = [...due].filter((w) => !given.has(w));
    const sides = missing.filter((w) => !SIDE.has(w));
    return { extra, missing: sides.length === missing.length ? missing : sides };
  }
  const telling = (w) => !isPrecise(w) && !isType(w) && !PLACES.has(w);
  function fits(c) {
    if (c.missing.some(isPrecise)) return false;
    const free = c.missing.filter((w) => telling(w));
    return free.length <= 1;
  }
  function gradeOne(text, due, list, kind, near, places) {
    const given = understand(text, due);
    if (!given.size) return "faux";
    const c = compare(given, due, kind);
    if (!c.extra.length && c.missing.every((w) => w === kind && kind === "=muscle")) return "juste";
    const only = c.extra.length === 1 && places.has(c.extra[0]);
    const branchFor = (w) => isType(w) && w !== "=artere" && w !== "=veine" && w !== "=nerf" && w !== "=muscle";
    if (!c.extra.length || only) {
      const mine = new Set(list);
      const enough = [...given].some(telling) || ([...given].some(isPrecise) && [...given].filter((w) => !isType(w)).length >= 2);
      if (enough && fits(c)) {
        const left = c.missing.filter((w) => w !== "=muscle" && !(kind === "=os" && w === kind)).length;
        // Another structure nearby that the same words name as well, or better.
        const rarest = [...given].map((w) => holders.get(w) || []).reduce((a, b) => (b.length < a.length ? b : a));
        const rival = rarest.some((x) => {
          if (mine.has(x.n) || !near(x.n)) return false;
          const o = compare(given, x.w, "");
          return !o.extra.length && fits(o) && o.missing.filter((w) => w !== "=muscle").length <= left;
        });
        if (!rival) return "juste";
      }
      if ([...given].some((w) => !isType(w)) && (c.missing.length || only)) return "incomplet";
    }
    // Right name, wrong branch or part.
    const core = (s) => [...s].filter((w) => !isPrecise(w) && !branchFor(w) && w !== kind && w !== "=nerf").sort().join(" ");
    const types = (s) => [...s].filter((w) => isType(w) && !branchFor(w) && w !== kind);
    if (core(given) && core(given) === core(due) && types(given).every((w) => due.has(w))) return "voisin";
    return "faux";
  }
  const ORDER = ["juste", "incomplet", "voisin", "faux"];
  function grade(text, list, { kind = "", near = () => true, own = [], place = "" } = {}) {
    const kindWord = MEANING.get(kind) || "";
    // The region may be added, unless a name of the structure already says where it is.
    const places = new Set(list.some((s) => s && read(s).some((w) => PLACES.has(w))) ? [] : read(place).filter((w) => PLACES.has(w)));
    let best = "faux";
    for (const s of list) {
      if (!s) continue;
      const g = gradeOne(text, new Set(read(s)), own, kindWord, near, places);
      if (ORDER.indexOf(g) < ORDER.indexOf(best)) best = g;
    }
    // Exactly the name of a neighbour: never right, unless it is also a name of this one.
    if (best === "juste") {
      const said = read(text), key = said.sort().join(" ");
      const same = (w) => [...w].sort().join(" ") === key;
      if (!list.some((s) => s && same(new Set(read(s)))) && all.some((x) => !own.includes(x.n) && near(x.n) && same(x.w))) return "incomplet";
    }
    return best;
  }
  return { grade };
}

function swapped(a, b) {
  if (a.length !== b.length) return false;
  const k = [...a].findIndex((c, i) => c !== b[i]);
  return k >= 0 && a[k] === b[k + 1] && a[k + 1] === b[k] && a.slice(k + 2) === b.slice(k + 2);
}
