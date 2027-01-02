// Régénère les chapitres « Synthèse » de data/cours.json (thèmes des quiz) à partir de la hiérarchie anatomique de data/index.json.
// Avant, ces listes venaient d'une recherche des noms de l'atlas dans le texte de la synthèse : un nom cité dans un chapitre y était
// rangé même s'il n'en faisait pas partie (muscles du pied dans le membre supérieur, estomac dans l'appareil respiratoire), et les
// muscles découpés en chefs ou en parties dans l'atlas (biceps, triceps, deltoïde, grand pectoral, masséter) n'étaient jamais trouvés.
// Règles : un chapitre = des branches de la hiérarchie (chemin « A > B > C »), plus des noms ajoutés ou retirés à la main.
// Les fascias déjà rangés dans un chapitre y restent. Les thèmes de TP et les régions d'examen ne sont pas touchés.
// Usage : node outils/themes.cjs            --check : échoue si le fichier n'est pas à jour, sans écrire
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..');
const idx = JSON.parse(fs.readFileSync(path.join(root, 'data/index.json'), 'utf8'));
// Les structures ajoutées (data/ajouts.json, fait par outils/ajouts.mjs) suivent les mêmes règles que celles des modèles.
const ajouts = path.join(root, 'data/ajouts.json');
if (fs.existsSync(ajouts)) require('../ajouts.js').mergeIndex(idx, JSON.parse(fs.readFileSync(ajouts, 'utf8')));
const file = path.join(root, 'data/cours.json'), cours = JSON.parse(fs.readFileSync(file, 'utf8')), verifier = process.argv.includes('--check');
const pareil = JSON.stringify(cours.themes);

const N = idx.names, G = idx.groups, chemin = g => { const p = []; for (let c = g, n = 0; c >= 0 && n < 40; c = G[c][1], n++) p.unshift(N[G[c][0]][0]); return p.join(' > '); };
const S = {}, tous = new Map(); // S[système] : nom anglais -> chemin ; tous : nom -> systèmes
for (const [, n, , sys, grp] of idx.structs) {
  const k = idx.systems[sys].key, nom = N[n][0];
  (S[k] ||= new Map()).set(nom, chemin(grp));
  (tous.get(nom) || tous.set(nom, new Set()).get(nom)).add(k);
}
const branche = (sys, re, sauf) => [...S[sys]].filter(([nom, p]) => re.test(p) && !(sauf && sauf.test(nom))).map(([nom]) => nom);
// Ni bourses, ni gaines, ni pièces fibreuses annexes : un chapitre de myologie interroge sur les muscles.
const ANNEXE = /bursa|sheath|^Tendon of |tendinous (ring|arch)|tarsus$|^Trochlea|Epicranial aponeurosis|Intermediate tendon|Iliopectineal arch|transverse meta/i;
const muscles = re => branche('muscular', re, ANNEXE);

const R = {
  's-os-tronc': branche('skeletal', /^(Vertebral column|Thoracic skeleton)/),
  's-os-tete': branche('skeletal', /^(Cranium|Extracranial bones of head)/),
  's-os-ms': branche('skeletal', /^Bones of upper limb/),
  's-os-mi': branche('skeletal', /^Bones of lower limb/),
  's-art-tronc': branche('joints', /^(Joints of vertebral column > Fibrous|Joints of skull|Thoracic joints)/),
  's-art-ms': branche('joints', /^Joints of upper limb/, /^$/).filter(n => !/Joints of hand/.test(S.joints.get(n))),
  's-art-mi': branche('joints', /^Joints of lower limb/).filter(n => !/Joints of foot/.test(S.joints.get(n))),
  's-myo-tete': muscles(/^(Cranial|Cervical) part of muscular system/),
  's-myo-tronc': [...muscles(/^(Thoracic|Abdominal|Pelvic) part of muscular system/), 'Psoas major', 'Iliacus muscle'],
  's-myo-dos': muscles(/^Dorsal part of muscular system/),
  // Membre supérieur : les muscles qui l'attachent au tronc en font partie (TP « membre thoracique »).
  's-myo-ms': [...muscles(/^Muscular system of upper limb > Muscles of upper limb|^Fasciae > Fasciae of upper limb/), ...muscles(/Pectoralis major muscle$/),
    'Pectoralis minor muscle', 'Subclavius muscle', 'Serratus anterior muscle', 'Latissimus dorsi muscle'],
  's-myo-mi': muscles(/^Muscular system of lower limb > Muscles of lower limb|^Fasciae > Fasciae of lower limb/),
  's-nspin': branche('nervous', /^Peripheral nervous system > (Spinal nerves|Roots of nerves|Ganglia)/, /digital|^Muscular branches|Communicating branch|root of posterior femoral|Accessory nerve/i),
  's-coeur': [...branche('heart', /./), ...branche('arteries', /Arteries of heart/), ...branche('veins', /Cardiac veins/, /Unidentified|Inferior vein/)],
};
// Chapitres gardés tels qu'ils étaient relevés dans le cours, moins les intrus, plus les structures du chapitre que le relevé avait manquées.
const RETIRER = {
  's-snc': [],
  's-nspin': ['Midbrain'],
  's-ncran': ['Corpus callosum', 'Fornix', 'Septum pellucidum', 'Thalamus'],
  's-coeur': ['Transverse sinus'], // le sinus transverse du péricarde, confondu avec le sinus veineux de la dure-mère
  's-resp': ['Duodenum', 'Pancreas', 'Stomach', 'Oesophagus', 'Tongue', 'Thyroid gland'],
  's-dig': ['Left main bronchus', 'Trachea', 'Pleura', 'Prostate', 'Ureter', 'Urethra', 'Nasopharynx', 'Epiglottis'],
  's-uro': ['Stomach'],
};
// Muscles entiers des fiches musculaires (l'atlas n'en a que les chefs ou les parties) : leur nom range la fiche dans le chapitre.
const AJOUTER = {
  's-art-tronc': ['Transverse ligament of atlas', 'Alar ligament'],
  's-myo-ms': ['Biceps brachii muscle', 'Deltoid muscle', 'Pectoralis major muscle', 'Pronator teres', 'Flexor carpi ulnaris', 'Flexor digitorum superficialis', 'Extensor carpi ulnaris', 'Triceps brachii muscle'],
  's-myo-dos': ['Trapezius muscle'],
  's-myo-mi': ['Iliopsoas muscle', 'Biceps femoris muscle', 'Adductor hallucis'],
  's-myo-tronc': ['Pectoralis major muscle', 'Iliopsoas muscle'],
  's-ncran': [...branche('nervous', /^Peripheral nervous system > (Cranial nerves|Autonomic)/), 'Accessory nerve (XI)'],
  's-os-tete': ['Hyoid bone'],
  's-snc': ['Pons', 'Hypothalamus', 'Hippocampus', 'Putamen', 'External segment of globus pallidus', 'Internal segment of globus pallidus', 'Amygdaloid body', 'Anterior root of spinal nerve', 'Cauda equina',
    'Anterior horn of spinal cord', 'Posterior horn of spinal cord', 'Central sulcus', 'Postcentral gyrus', 'Choroid plexus', 'Aqueduct of midbrain',
    'Superior colliculus', 'Inferior colliculus', 'Mamillary body', 'Anterior grey commissure', 'Arachnoid granulations', 'Insula (Subcentral gyrus and ant. and post. sulci*)', 'Pineal gland'],
  's-coeur': ['Ascending aorta', 'Aortic arch', 'Pulmonary trunk', 'Superior vena cava', 'Inferior vena cava (thoracic part)',
    'Left superior pulmonary vein', 'Left inferior pulmonary vein', 'Right superior pulmonary vein', 'Right inferior pulmonary vein', 'Ligamentum arteriosum'],
  's-art': ['Right common carotid artery', 'Left renal artery', 'Right renal artery', 'Splenic artery', 'Common hepatic artery', 'Proper hepatic artery', 'Left gastric artery', 'Anterior circumflex humeral artery',
    'Posterior circumflex humeral artery', 'Superior gluteal artery', 'Inferior gluteal artery', 'Medial circumflex femoral artery', 'Lateral circumflex femoral artery',
    'Medial plantar artery', 'Lateral plantar artery', 'Middle cerebral artery (M1-segment)', 'Superior ulnar collateral artery', 'Inferior ulnar collateral artery',
    'Common interosseous artery', 'Posterior interosseous artery', 'Thoracodorsal artery',
    'Anterior communicating artery', 'Posterior communicating artery', 'Lumbar arteries', 'Median sacral artery', 'Left testicular artery', 'Middle meningeal artery',
    // Structures ajoutées (outils/ajouts/).
    'Superior thyroid artery', 'Lingual artery', 'Posterior auricular artery', 'Ascending cervical artery', 'Anterior intercostal arteries', 'Bronchial arteries',
    'Right gastric artery', 'Right gastro-omental artery', 'Left gastro-omental artery', 'Deep circumflex iliac artery', 'Superficial circumflex iliac artery',
    'Anterior interosseous artery', 'Radial recurrent artery', 'Princeps pollicis artery', 'Tibiofibular trunk'],
  's-vei': ['Inferior vena cava (abdominal part)', 'Inferior vena cava (thoracic part)', 'Left brachiocephalic vein', 'Right brachiocephalic vein',
    'Internal jugular vein', 'External jugular vein', 'Anterior jugular vein', 'Right subclavian vein', 'Hepatic portal vein', 'Splenic vein', 'Superior mesenteric vein',
    'Inferior mesenteric vein', 'Left renal vein', 'Right renal vein', 'Common iliac vein', 'External iliac vein', 'Internal iliac vein', 'Brachial veins', 'Median cubital vein', 'Radial veins',
    'Ulnar veins', 'Anterior tibial veins', 'Posterior tibial veins', 'Fibular veins', 'Deep femoral vein', 'Superior sagittal sinus', 'Inferior sagittal sinus',
    'Straight sinus', 'Transverse sinus', 'Sigmoid sinus', 'Cavernous sinus', 'Facial vein', 'Coronary sinus', 'Great cardiac vein', 'Middle cardiac vein',
    'Left superior pulmonary vein', 'Left inferior pulmonary vein', 'Right superior pulmonary vein', 'Right inferior pulmonary vein', 'Dorsal venous network of hand',
    'Suprarenal vein', 'Superficial circumflex iliac vein', 'Thoraco-epigastric vein'],
  's-lym': ['Spleen', 'Left lobe of thymus', 'Right lobe of thymus', 'Palatine tonsil', 'Anterior axillary nodes', 'Apical axillary nodes', 'Central axillary nodes',
    'Lateral axillary nodes', 'Posterior axillary nodes', 'Cubital nodes', 'Inferior superficial inguinal nodes', 'Superolateral superficial inguinal nodes',
    'Superomedial superficial inguinal nodes', 'Deep popliteal nodes', 'Superficial popliteal nodes', 'Parasternal nodes', 'Supraclavicular nodes',
    'Jugulodigastric node', 'Superficial lateral cervical nodes', 'Inferior deep lateral cervical nodes', 'Superior tracheobronchial nodes',
    'Inferior tracheobronchial nodes', 'Coeliac nodes', 'Lateral aortic nodes', 'Thoracic duct', 'Cisterna chyli', 'Right lymphatic duct'],
  's-resp': ['Superior lobe of right lung', 'Middle lobe of right lung', 'Inferior lobe of right lung', 'Superior lobe of left lung', 'Inferior lobe of left lung',
    'Thyroid cartilage', 'Cricoid cartilage', 'Arytenoid cartilage', 'Laryngopharynx', 'Mucosa of nasal cavity', 'Nasal septal cartilage', 'Diaphragm',
    'Right superior lobar bronchus', 'Middle lobar bronchus', 'Right inferior lobar bronchus', 'Left superior lobar bronchus', 'Left inferior lobar bronchus', 'Intermediate bronchus',
    'Vocal ligament', 'Vestibular ligament'],
  's-dig': ['Liver', 'Bile duct', 'Uvula of palate', 'Parotid duct', 'Submandibular duct', 'Accessory pancreatic duct', 'Gingiva'],
  's-uro': ['Kidney', 'Renal pelvis', 'Urinary bladder', 'Seminal gland', 'Corpus cavernosum of penis', 'Corpus spongiosum of penis', 'Glans penis'],
};

const absents = [], connu = new Set(N.map(x => x[0]));
for (const t of cours.themes) {
  if (t.g !== 'Synthèse') continue;
  const fascias = t.n.filter(n => tous.has(n) && tous.get(n).has('fascia'));
  let noms = R[t.id] || t.n.filter(n => !fascias.includes(n));
  noms = noms.filter(n => !(RETIRER[t.id] || []).includes(n)).concat(AJOUTER[t.id] || []);
  for (const n of noms) connu.has(n) || absents.push(t.id + ' : ' + n);
  const avant = t.n.length;
  t.n = [...fascias, ...[...new Set(noms)].filter(n => connu.has(n) && !fascias.includes(n)).sort((a, b) => a.localeCompare(b))];
  if (!verifier) console.log(t.id.padEnd(12), String(avant).padStart(3), '->', String(t.n.length).padStart(3), t.t);
}
if (absents.length) console.log('\nNoms absents de l\'index (ignorés) :\n  ' + absents.join('\n  '));
if (verifier) {
  const juste = JSON.stringify(cours.themes) === pareil;
  console.log(juste ? 'Chapitres : à jour.' : 'Les chapitres de data/cours.json ne sont plus à jour : lancez node outils/themes.cjs');
  process.exitCode = juste ? 0 : 1;
} else fs.writeFileSync(file, JSON.stringify(cours));
