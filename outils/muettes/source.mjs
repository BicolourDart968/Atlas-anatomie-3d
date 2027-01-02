// ---- « Coupes muettes »: what outils/muettes.mjs reads. The planes are those of the neuroanatomy examinations of the UCL (years in `an`), and the
// others that the course describes. axe: normal of the plane; v: its place in mm (y is counted from 1600 mm); pente: for a horizontal section, mm
// gained in height per mm towards the front. fond: for the median section, the plane (mm) whose cortex shows behind what the first one leaves empty.
// sans: targets that show there but are not asked, too small or cut where they cannot be told from their neighbour. Order: the one of the menu.
export const COUPES = [
  { id: "genou", axe: "z", v: 31, fr: "Coupe frontale par le genou du corps calleux", court: "genou du corps calleux", sans: ["temporal"] },
  { id: "caude", axe: "z", v: 22, fr: "Coupe frontale par la tête du noyau caudé, juste derrière le genou", court: "tête du noyau caudé", an: [2021] },
  { id: "monro", axe: "z", v: 13.74, fr: "Coupe frontale par les foramens de Monro", court: "foramens de Monro", an: [2017, 2020, 2022], sans: ["tractus"] },
  { id: "thalamus", axe: "z", v: 2, fr: "Coupe frontale par le milieu du thalamus", court: "milieu du thalamus", an: [2018, 2026], sans: ["commissure"] },
  { id: "pont", axe: "z", v: -14, fr: "Coupe frontale par le thalamus et le pont", court: "thalamus et pont", an: [2020], sans: ["commissure"] },
  { id: "splenium", axe: "z", v: -40, fr: "Coupe frontale par le bourrelet du corps calleux", court: "bourrelet du corps calleux" },
  { id: "occipitale", axe: "z", v: -56, fr: "Coupe frontale par les cornes occipitales", court: "cornes occipitales", an: [2024] },
  { id: "haute", axe: "y", v: 36, fr: "Coupe horizontale par le haut du thalamus", court: "haut du thalamus" },
  { id: "flechsig", axe: "y", v: 29, fr: "Coupe horizontale de Flechsig, par le thalamus et la capsule interne", court: "coupe de Flechsig", an: [2022] },
  { id: "mesencephale", axe: "y", v: 12.5, pente: 0.139, fr: "Coupe horizontale par le mésencéphale", court: "mésencéphale", an: [2026], sans: ["commissure", "fornix", "cingulum"] },
  { id: "sagittale", axe: "x", v: 0.4, fr: "Coupe sagittale médiane", court: "plan médian", fond: 2.6, sans: ["tractus", "ventricule.frontale", "thalamus"] },
];

// What can be asked: key: [French name, English names in the model, tone, { en: other accepted names }]. A structure of the model that is in no
// target keeps its own name for « Observer ». Ventricle and corpus callosum are cut in parts by place (PARTIES).
export const CIBLES = {
  calleux: ["Corps calleux", ["Corpus callosum"], "blanc"],
  septum: ["Septum pellucidum", ["Septum pellucidum"], "septum"],
  fornix: ["Fornix", ["Fornix"], "blanc"],
  cingulum: ["Gyrus du cingulum", ["Cingulate gyrus (Posteroventral part*)", "Cingulate gyrus and sulcus (Anterior part)", "Cingulate gyrus and sulcus (Middle anterior part)", "Cingulate gyrus and sulcus (Middle posterior part)", "Cingulate gyrus and sulcus (Posterior dorsal part)"], "gris"],
  ventricule: ["Ventricule latéral", ["Lateral ventricle"], "vide"],
  v3: ["Troisième ventricule", ["Third ventricle"], "vide"],
  v4: ["Quatrième ventricule", ["Fourth ventricle"], "vide"],
  aqueduc: ["Aqueduc du mésencéphale", ["Aqueduct of midbrain"], "vide"],
  caude: ["Noyau caudé", ["Caudate nucleus"], "noyau"],
  putamen: ["Putamen", ["Putamen"], "noyau"],
  pallidum: ["Globe pâle", ["External segment of globus pallidus", "Internal segment of globus pallidus"], "pale"],
  claustrum: ["Claustrum", ["Claustrum"], "noyau"],
  insula: ["Insula", ["Insular lobe", "Circular sulcus of insula"], "gris"],
  thalamus: ["Thalamus", ["Thalamus", "@Thalamic nuclei"], "thalamus"],
  adhesion: ["Adhésion interthalamique", ["Interthalamic adhesion"], "thalamus"],
  hypothalamus: ["Hypothalamus", ["Hypothalamus", "@Hypothalamic nuclei"], "thalamus"],
  capsule: ["Capsule interne", ["@Internal capsule"], "blanc"],
  commissure: ["Commissure antérieure", ["Anterior commissure"], "blanc"],
  chiasma: ["Chiasma optique", ["Optic chiasm"], "blanc"],
  tractus: ["Tractus optique", ["Optic tract"], "blanc"],
  mamillaire: ["Corps mamillaire", ["Mamillary body"], "blanc"],
  amygdale: ["Corps amygdaloïde", ["Amygdaloid body", "Basolateral nuclear group of amygdaloid body", "Corticomedial nuclear group of amygdaloid body"], "noyau"],
  hippocampe: ["Hippocampe", ["Hippocampus", "Dentate gyrus"], "gris"],
  parahippocampique: ["Gyrus parahippocampique", ["Medial occipitotemporal gyrus (Parahippocampal*)"], "gris"],
  rouge: ["Noyau rouge", ["Red nucleus"], "rouge"],
  noire: ["Substance noire", ["Substantia nigra", "Substantia nigra pars compacta", "Substantia nigra pars reticulata"], "noir"],
  pedoncule: ["Pédoncule cérébral", ["Base of peduncle"], "blanc"],
  colliculus: ["Colliculus supérieur", ["Superior colliculus"], "tronc"],
  pont: ["Pont", ["Pons", "Pontine nuclei"], "tronc"],
  bulbe: ["Moelle allongée", ["Medulla oblongata", "Pyramid of medulla oblongata"], "tronc"],
  rectus: ["Gyrus droit (gyrus rectus)", ["Straight gyrus (Gyrus rectus)"], "gris"],
  temporal: ["Gyrus temporal supérieur", ["Superior temporal gyrus (Lateral part)"], "gris"],
  calcarin: ["Sillon calcarin", ["Calcarine sulcus"], "gris"],
  cervelet: ["Cervelet", ["@Vermis of cerebellum", "@Cerebellar hemisphere"], "gris"],
};
// Parts named apart where the section shows them apart: [key, target, name, where (x, y, z in mm, axis of the section)].
export const PARTIES = [
  ["frontale", "ventricule", "Corne frontale du ventricule latéral", (x, y, z) => z > 12 && y > 20],
  ["temporale", "ventricule", "Corne temporale du ventricule latéral", (x, y, z) => y < 18 && z > -32],
  ["occipitale", "ventricule", "Corne occipitale du ventricule latéral", (x, y, z) => z < -48],
  ["atrium", "ventricule", "Atrium (carrefour) du ventricule latéral", (x, y, z) => z < -22],
  ["corps", "ventricule", "Corps du ventricule latéral", () => true],
  ["genou", "calleux", "Genou du corps calleux", (x, y, z, axe) => axe !== "z" && z > 27],
  ["bourrelet", "calleux", "Bourrelet (splénium) du corps calleux", (x, y, z, axe) => axe !== "z" && z < -27],
];
// Tone of what is in no target: [tone, groups or names], the first that holds; the default is the cortex.
export const TONS = [
  ["blanc", ["@Cerebral tracts"]], // under everything else: the course does not ask for the bundles on a section
  [null, ["@Tracts of brainstem", "Septal nuclei", "Longitudinal striae", "Interventricular foramen", "Interpeduncular fossa", "Medullary laminae of lentiform nucleus", "Stria terminalis", "Hippocampal commissure", "Lamina terminalis", "Area postrema"]], // not drawn: what is under them shows
  ["blanc", ["White matter of telencephalon", "White matter of cerebellum", "@White matter of diencephalon", "@Cerebellar peduncles"]],
  ["noyau", ["Nucleus accumbens", "Habenula", "@Cerebellar nuclei"]],
  ["thalamus", ["@Diencephalon"]],
  ["tronc", ["@Brainstem"]],
];

// ---- Statements about a pin, as in the examination. [text, targets for which it holds]: true for those, false for every other target of `sur`
// (default: all), so the list must be complete. A part of the ventricle counts as `ventricule`, a part of the corpus callosum as `calleux`.
const GRIS = ["caude", "putamen", "pallidum", "claustrum", "thalamus", "amygdale", "rouge", "noire"];
export const FAITS = [
  ["fait partie du noyau lenticulaire", ["putamen", "pallidum"], [...GRIS, "capsule", "insula"]],
  ["fait partie du striatum (néostriatum)", ["caude", "putamen"], [...GRIS, "capsule", "insula", "hippocampe"]],
  ["fait partie du diencéphale", ["thalamus", "hypothalamus", "mamillaire"], ["thalamus", "hypothalamus", "mamillaire", "caude", "putamen", "pallidum", "claustrum", "amygdale", "hippocampe", "pont", "rouge", "noire", "insula", "calleux"]],
  ["fait partie du mésencéphale", ["rouge", "noire", "pedoncule", "colliculus", "aqueduc"], ["rouge", "noire", "pedoncule", "colliculus", "aqueduc", "pont", "thalamus", "hypothalamus", "putamen", "mamillaire", "hippocampe", "v3", "v4", "bulbe"]],
  ["contient du liquide cérébrospinal", ["ventricule", "v3", "v4", "aqueduc"]],
  ["est faite de fibres qui passent d'un hémisphère à l'autre", ["calleux", "commissure"], ["calleux", "commissure", "capsule", "pedoncule", "tractus", "caude", "putamen", "thalamus", "septum"]],
  ["contient le faisceau pyramidal (cortico-spinal)", ["capsule", "pedoncule", "pont", "bulbe"], ["capsule", "pedoncule", "pont", "bulbe", "calleux", "fornix", "commissure", "tractus", "thalamus", "putamen", "caude", "insula", "septum"]],
  ["appartient aux voies visuelles", ["chiasma", "tractus", "calcarin"], ["chiasma", "tractus", "calcarin", "fornix", "commissure", "mamillaire", "insula", "putamen", "rectus"]],
  ["appartient au circuit de Papez", ["hippocampe", "mamillaire", "cingulum", "fornix"], ["hippocampe", "mamillaire", "cingulum", "fornix", "putamen", "pallidum", "insula", "calcarin", "rouge", "noire", "temporal", "chiasma", "caude"]],
  ["est située dans le lobe temporal", ["hippocampe", "amygdale", "temporal"], ["hippocampe", "amygdale", "temporal", "rectus", "insula", "calcarin", "putamen", "caude", "thalamus", "cingulum"]],
  ["borde le troisième ventricule en dehors", ["thalamus", "hypothalamus"], ["thalamus", "hypothalamus", "putamen", "pallidum", "insula", "claustrum", "amygdale", "hippocampe", "calleux"]],
  ["sépare les deux cornes frontales du ventricule latéral", ["septum"]],
  ["sépare le noyau lenticulaire du thalamus et du noyau caudé", ["capsule"], ["capsule", "claustrum", "septum", "fornix", "commissure", "calleux", "insula"]],
  ["est située entre la capsule externe et la capsule extrême", ["claustrum"]],
  ["relie le troisième et le quatrième ventricule", ["aqueduc"]],
  ["contient des neurones à dopamine qui projettent sur le striatum", ["noire"], ["noire", "rouge", "putamen", "pallidum", "thalamus", "claustrum", "pont", "amygdale", "caude"]],
];
