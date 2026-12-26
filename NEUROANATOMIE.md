# Neuroanatomie : cours 1 à 10 de la synthèse et modèle 3D

Relevé, cours par cours, des structures que décrivent les dix premiers cours de la synthèse d'anatomie (version corrigée), avec leur correspondance dans l'atlas. La synthèse fait foi pour les noms français. Le tableau et les listes « Absents » décrivent le modèle d'origine. Depuis, 66 structures ont été reconstruites en 3D d'après le cours (`outils/snc/generer.py`, fichiers `data/snc.json` et `data/snc-vaisseaux.json`) ; elles sont marquées « **reconstruit** » dans ces listes. Leur place et leurs rapports suivent la synthèse et les structures voisines du modèle ; leur forme est schématique (noyaux en ellipsoïdes, faisceaux en quelques fibres) et leur fiche le dit. Deux maillages d'origine ont aussi été refaits : la tente du cervelet et le sinus droit (`outils/meninges`).

Le mode « Étudier » (bouton « Cerveau », puis « Étudier ») reprend les cours 4 à 10 : 11 thèmes et 8 coupes (`data/neuro.json`, dont trois frontales avec la liste des structures visibles ou non), et les rapports de chaque structure. « Rapports (cours) » vient de la synthèse ; « Au contact dans l'atlas » est mesuré sur les maillages (`outils/snc/voisins.py`, `data/neuro-voisins.json`) et vaut ce que vaut le modèle.

Chaque cours a son chapitre de quiz, dans le groupe « Neuroanatomie » (le cours 8 en deux chapitres). Un chapitre ne contient que les structures que le cours décrit et qui ont un maillage. Les repères ponctuels (points posés sur un os ou une structure) sont cités ici mais ne servent pas au quiz. Les structures seulement citées en passant ne sont pas dans le chapitre, pour ne pas charger des couches inutiles sur téléphone.

| Cours | Pages | Termes relevés | Rattachés à l'atlas (dont repères) | Absents | Couches chargées |
|---|---|---|---|---|---|
| Cours 1 · La fosse temporale | 8-17 | 79 | 52 (9) | 27 | Artères, Système lymphatique, Muscles, Squelette, Veines |
| Cours 2 · Paroi interne du crâne | 18-29 | 113 | 79 (24) | 34 | Artères, Système nerveux et organes des sens, Squelette, Veines |
| Cours 3 · La loge hypophysaire | 30-41 | 83 | 54 (18) | 29 | Artères, Système nerveux et organes des sens, Squelette, Veines, Viscères |
| Cours 4 · Anatomie externe du cerveau | 42-54 | 90 | 72 (1) | 18 | Artères, Système nerveux et organes des sens, Viscères |
| Cours 5 · Étude du limen cérébri | 55-66 | 68 | 34 (2) | 34 | Système nerveux et organes des sens, Viscères |
| Cours 6 · La région inférieure | 67-77 | 77 | 41 (1) | 36 | Système nerveux et organes des sens, Viscères |
| Cours 7 · Anatomie interne du cerveau en coupes | 78-88 | 79 | 51 (0) | 28 | Système nerveux et organes des sens, Viscères |
| Cours 8 (1) · La vascularisation du cerveau | 89-96 | 56 | 35 (1) | 21 | Artères, Veines |
| Cours 8 (2) · L'étage infratentoriel | 97-101 | 73 | 50 (10) | 23 | Artères, Système nerveux et organes des sens, Squelette, Veines |
| Cours 9 · L'anatomie interne du tronc cérébral | 102-117 | 115 | 72 (9) | 43 | Artères, Système nerveux et organes des sens |
| Cours 10 · Description du cervelet | 118-130 | 113 | 76 (4) | 37 | Artères, Système nerveux et organes des sens, Veines |

Un « terme » est une ligne du relevé : il peut regrouper plusieurs structures du cours (« nerfs IX et X ») ou plusieurs maillages de l'atlas.

## Cours 1 · La fosse temporale

Titre dans la synthèse : « Cours 1: La Fosse Temporale », pages 8-17.

### Dans le chapitre

| Terme du cours | Structure de l'atlas | Nom anglais | Couche |
|---|---|---|---|
| Os temporal | Os temporal | Temporal bone | Squelette |
| Partie squameuse de l'os temporal | Partie squameuse de l'os temporal | Squamous part of temporal bone | repère sur Os temporal |
| Processus mastoïde | Processus mastoïde | Mastoid process | repère sur Os temporal |
| Os occipital | Os occipital | Occipital bone | Squelette |
| Protubérance occipitale externe (POE) | Protubérance occipitale externe | External occipital protuberance | repère sur Os occipital |
| Ligne occipitale suprême (ligne nuchale suprême) | Ligne nuchale suprême | Supreme nuchal line | repère sur Os occipital |
| Os frontal (partie temporale) | Os frontal | Frontal bone | Squelette |
| Partie temporale de l'os frontal | Surface temporale de l'os frontal | Temporal surface of frontal bone | repère sur Os frontal |
| Glabelle | Glabelle | Glabella | repère sur Os frontal |
| Os pariétal | Os pariétal | Parietal bone | Squelette |
| Lignes temporales supérieure et inférieure (repères sur l'os pariétal droit et l'os frontal) | Ligne temporale supérieure | Superior temporal line | repère sur Os pariétal |
| 〃 | Ligne temporale inférieure | Inferior temporal line | repère sur Os pariétal |
| 〃 | Ligne temporale | Temporal line | repère sur Os frontal |
| Grande aile de l'os sphénoïde | Grande aile de l'os sphénoïde | Greater wing | repère sur Os sphénoïde |
| 〃 | Surface temporale de la grande aile | Temporal surface of greater wing | repère sur Os sphénoïde |
| Os sphénoïde | Os sphénoïde | Sphenoid bone | Squelette |
| Os zygomatique | Os zygomatique | Zygomatic bone | Squelette |
| Mandibule | Mandibule | Mandible | Squelette |
| Processus ptérygoïde (cité sur la coupe frontale) | Processus ptérygoïde | Pterygoid process | repère sur Os sphénoïde |
| Muscle temporal | Muscle temporal | Temporalis muscle | Insertions musculaires, Muscles |
| Muscle masséter (2 chefs) | Partie superficielle du muscle masséter | Superficial part of masseter | Muscles |
| 〃 | Partie profonde du muscle masséter | Deep part of masseter | Muscles |
| Muscle occipito-frontal : ventre frontal | Muscle frontal | Frontalis muscle | Insertions musculaires, Muscles |
| Muscle occipito-frontal : ventre occipital | Muscle occipital | Occipitalis muscle | Insertions musculaires, Muscles |
| Galéa aponévrotique | Aponévrose épicrânienne | Epicranial aponeurosis | Muscles |
| Procérus | Muscle pyramidal du nez | Procerus muscle | Insertions musculaires, Muscles |
| Corrugateur | Muscle corrugateur du sourcil | Corrugator supercilii | Muscles |
| Fascia temporal profond (seule sa lame superficielle existe ; système fascias, non chargé par le chapitre) | Couche superficielle du fascia temporal | Superficial layer of temporal fascia | Fascias et enveloppe |
| Fascia massétérique (système fascias, non chargé par le chapitre) | Fascia massétérin | Masseteric fascia | Fascias et enveloppe |
| Artère carotide externe | Artère carotide externe | External carotid artery | Artères |
| Artère maxillaire | Artère maxillaire | Maxillary artery | Artères |
| Artère temporale superficielle | Artère temporale superficielle | Superficial temporal artery | Artères |
| Artère frontale (branche antérieure de l'ATS) | Branche frontale de l'artère temporale superficielle | Frontal branch of superficial temporal artery | Artères |
| Artères supra-trochléaire, supra-orbitaire, lacrymale | Artère supratrochléaire | Supratrochlear artery | Artères |
| 〃 | Artère supra-orbitaire | Supra-orbital artery | Artères |
| 〃 | Artère lacrymale | Lacrimal artery | Artères |
| Artère ophtalmique | Artère ophtalmique | Ophthalmic artery | Artères |
| Artère occipitale | Artère occipitale | Occipital artery | Artères |
| Artères temporales profondes | Artère temporale profonde antérieure | Anterior deep temporal artery | Artères |
| 〃 | Artère temporale profonde postérieure | Posterior deep temporal artery | Artères |
| Veine temporale superficielle | Veines temporales superficielles | Superficial temporal veins | Veines |
| Veines auriculaire postérieure et occipitale (« veines correspondantes ») | Veine auriculaire postérieure | Posterior auricular vein | Veines |
| 〃 | Veine occipitale | Occipital vein | Veines |
| Veine jugulaire externe | Veine jugulaire externe | External jugular vein | Veines |
| Ganglions préauriculaires | Lymphonoeuds pré-auriculaires | Pre-auricular nodes | Système lymphatique |
| Ganglions mastoïdiens | Lymphonoeuds mastoïdiens | Mastoid nodes | Système lymphatique |
| Ganglions occipitaux | Lymphonoeuds occipitaux | Occipital nodes | Système lymphatique |

### Absents du modèle

- Semi-épineux de la tête (seul le semi-épineux du cou existe)
- Muscles auriculaires supérieur, antérieur, postérieur
- Fascia temporal superficiel (prolongement de la galéa) (ce n'est pas la « couche superficielle du fascia temporal » du modèle, qui est une lame du fascia temporal profond)
- Péricrâne (périoste crânien)
- Cavum avasculaire de Merkel
- SMAS
- Boule graisseuse de Bichat
- Peau et graisse sous-cutanée du scalp
- Artère pariétale (branche postérieure de l'ATS)
- Artère auriculaire postérieure
- Artère zygomatico-orbitaire
- Artère temporale moyenne
- Veine mastoïdienne
- Veines émissaires (frontale, occipitale, pariétale, mastoïdienne)
- Veines temporales profondes
- Rameau frontal du nerf facial
- Nerf auriculo-temporal
- Nerfs temporaux profonds
- Nerfs supra-trochléaire, supra-orbitaire, lacrymal
- Nerfs zygomatico-facial et zygomatico-temporal
- Nerf petit occipital, nerf grand auriculaire
- Nerf grand occipital
- Reliefs osseux non étiquetés (l'os existe, pas le repère) :
  - Arcade zygomatique
  - Conduit auditif externe (CAE)
  - Condyle mandibulaire, processus coronoïde, incisure mandibulaire, ramus (la mandibule n'a pas ces repères)
  - Cavité orbitaire
  - Sutures coronale et lambdoïde

### Citées en passant, non retenues dans le chapitre

- Muscles zygomatiques : Muscle grand zygomatique, Muscle petit zygomatique
- SCM : Muscle sternocléïdomastoïdien
- Trapèze : Partie descendante du trapèze
- Splénius de la tête : Muscle splénius de la tête
- Carotide interne : Artère carotide interne
- Veine faciale : Veine faciale
- Nerf facial (VII) : Nerf facial (VII) (le cours décrit son rameau frontal, absent ; le tronc n'est pas retenu pour ne pas charger le système nerveux)
- Nerf trijumeau (V) : Nerf trijumeau (V)
- Nerf ophtalmique (V1) : Nerf ophtalmique
- Nerf maxillaire (V2) : Nerf maxillaire
- Nerf mandibulaire (V3) : Division antérieure du nerf mandibulaire, Division postérieure du nerf mandibulaire (le tronc n'existe que comme repère sur le nerf trijumeau ; ses deux divisions sont des maillages)
- Ganglions parotidiens, sous-digastriques, sous-mandibulaires, submentaux : Lymphonoeuds parotidiens superficiels, Lymphonoeud jugulodigastrique, Lymphonoeuds submandibulaires, Lymphonoeuds submentaux (examen de la jonction cervico-céphalique)
- Glande parotide (loge parotidienne) : Glande parotide

## Cours 2 · Paroi interne du crâne

Titre dans la synthèse : « Cours 2: Paroi interne du crâne. », pages 18-29.

### Dans le chapitre

| Terme du cours | Structure de l'atlas | Nom anglais | Couche |
|---|---|---|---|
| Os frontal | Os frontal | Frontal bone | Squelette |
| Glabelle | Glabelle | Glabella | repère sur Os frontal |
| Partie orbitaire de l'os frontal | Partie orbitaire de l'os frontal | Orbital part of frontal bone | repère sur Os frontal |
| Foramen caecum (trou borgne) | Foramen caecum de l'os frontal | Foramen caecum of frontal bone | repère sur Os frontal |
| Sinus frontal | Sinus de l'os frontal | Sinus of frontal bone | Squelette |
| Os ethmoïde | Os ethmoïde | Ethmoid bone | Squelette |
| Os sphénoïde | Os sphénoïde | Sphenoid bone | Squelette |
| Selle turcique | Selle turcique | Sella turcica | repère sur Os sphénoïde |
| Petite aile du sphénoïde | Petite aile de l'os sphénoïde | Lesser wing | repère sur Os sphénoïde |
| Processus clinoïde antérieur | Processus clinoïde antérieur | Anterior clinoid process | repère sur Os sphénoïde |
| Grande aile du sphénoïde | Grande aile de l'os sphénoïde | Greater wing | repère sur Os sphénoïde |
| Foramen rond, foramen ovale, foramen épineux | Foramen rond | Foramen rotundum | repère sur Os sphénoïde |
| 〃 | Foramen ovale | Foramen ovale | repère sur Os sphénoïde |
| 〃 | Foramen épineux | Foramen spinosum | repère sur Os sphénoïde |
| Trou optique (foramen optique) (canal optique) | Canal optique | Optic canal | repère sur Os sphénoïde |
| Os temporal | Os temporal | Temporal bone | Squelette |
| Rocher de l'os temporal | Partie pétreuse de l'os temporal | Petrous part of temporal bone | repère sur Os temporal |
| 〃 | Surface antérieure de la partie pétreuse | Anterior surface of petrous part | repère sur Os temporal |
| 〃 | Surface postérieure de la partie pétreuse | Posterior surface of petrous part | repère sur Os temporal |
| Sommet du rocher | Apex de la partie pétreuse | Apex of petrous part | repère sur Os temporal |
| Éminence arquée | Éminence arquée | Arcuate eminence | repère sur Os temporal |
| Tegmen tympani | Tegmen tympani | Tegmen tympani | repère sur Os temporal |
| Processus mastoïde | Processus mastoïde | Mastoid process | repère sur Os temporal |
| Os occipital | Os occipital | Occipital bone | Squelette |
| Protubérance occipitale externe (POE) | Protubérance occipitale externe | External occipital protuberance | repère sur Os occipital |
| Écaille de l'os occipital | Écaille de l'os occipital | Squamous part of occipital bone | repère sur Os occipital |
| Partie basilaire (basi-occipitale) | Partie basilaire de l'os occipital | Basilar part of occipital bone | repère sur Os occipital |
| Foramen magnum (foramen occipital) | Foramen magnum | Foramen magnum | repère sur Os occipital |
| Condyle occipital | Condyle occipital | Occipital condyle | repère sur Os occipital |
| Canal du nerf hypoglosse | Canal du nerf hypoglosse | Hypoglossal canal | repère sur Os occipital |
| Os pariétal | Os pariétal | Parietal bone | Squelette |
| Atlas : arcs antérieur et postérieur, masses latérales | Atlas (C1) | Atlas (C1) | Squelette |
| Arcs antérieur et postérieur de l'atlas | Arc antérieur de l'atlas | Anterior arch of atlas | repère sur Atlas (C1) |
| 〃 | Arc postérieur de l'atlas | Posterior arch of atlas | repère sur Atlas (C1) |
| Axis : dent, processus épineux | Axis (C2) | Axis (C2) | Squelette |
| Dent de l'axis | Dent de l'axis | Dens axis | repère sur Axis (C2) |
| Faux du cerveau | Faux du cerveau | Falx cerebri | Système nerveux et organes des sens |
| Tente du cervelet | Tente du cervelet | Tentorium cerebelli | Système nerveux et organes des sens |
| Dure-mère spinale (sac dural) | Dure-mère spinale | Spinal dura | Système nerveux et organes des sens |
| Sinus sagittal supérieur | Sinus sagittal supérieur | Superior sagittal sinus | Veines |
| Sinus sagittal inférieur | Sinus sagittal inférieur | Inferior sagittal sinus | Veines |
| Sinus droit | Sinus droit | Straight sinus | Veines |
| Sinus latéral (sinus transverse) | Sinus transverse | Transverse sinus | Veines |
| Sinus sigmoïde | Sinus sigmoïde | Sigmoid sinus | Veines |
| Sinus pétreux supérieur et inférieur | Sinus pétreux supérieur | Superior petrosal sinus | Veines |
| 〃 | Sinus pétreux inférieur | Inferior petrosal sinus | Veines |
| Sinus basilaire (plexus veineux basilaire) | Plexus veineux basilaire | Basilar venous plexus | Veines |
| Sinus occipital | Sinus occipital | Occipital sinus | Veines |
| Sinus caverneux | Sinus caverneux | Cavernous sinus | Veines |
| Veine jugulaire interne | Veine jugulaire interne | Internal jugular vein | Veines |
| Artère méningée moyenne (ses branches antérieure et postérieure ne sont pas nommées à part) | Artère méningée moyenne | Middle meningeal artery | Artères |
| Artère méningée accessoire | Branche accessoire de l'artère méningée moyenne | Accessory branch of middle meningeal artery | Artères |
| Sillon de l'artère méningée moyenne | Sillon de l'artère méningée moyenne | Groove for middle meningeal artery | repère sur Os pariétal |
| Artères ethmoïdales | Artère ethmoïdale antérieure | Anterior ethmoidal artery | Artères |
| 〃 | Artère ethmoïdale postérieure | Posterior ethmoidal artery | Artères |
| Artère pharyngienne ascendante | Artère pharyngienne ascendante | Ascending pharyngeal artery | Artères |
| Artère vertébrale | Artère vertébrale | Vertebral artery | Artères |
| Artère basilaire | Artère basilaire | Basilar artery | Artères |
| Artères cérébrales postérieures | Artère cérébrale postérieure | Posterior cerebral artery | Artères |
| Artère carotide interne | Artère carotide interne | Internal carotid artery | Artères |
| Artère ophtalmique | Artère ophtalmique | Ophthalmic artery | Artères |
| Nerf olfactif (I) | Nerf olfactif (I) | Olfactory nerve (I) | Système nerveux et organes des sens |
| Nerf optique (II) | Nerf optique (II) | Optic nerve (II) | Système nerveux et organes des sens |
| Chiasma optique | Chiasma optique | Optic chiasm | Système nerveux et organes des sens |
| Nerf III | Nerf oculomoteur (III) | Oculomotor nerve (III) | Système nerveux et organes des sens |
| Nerf IV | Nerf trochléaire (IV) | Trochlear nerve (IV) | Système nerveux et organes des sens |
| Nerf VI | Nerf abducens (VI) | Abducens nerve (VI) | Système nerveux et organes des sens |
| Nerf trijumeau (V) et ses racines motrice et sensitive | Nerf trijumeau (V) | Trigeminal nerve (V) | Système nerveux et organes des sens |
| 〃 | Racine motrice du nerf trijumeau | Motor root of trigeminal nerve | Système nerveux et organes des sens |
| 〃 | Racine sensitive du nerf trijumeau | Sensory root of trigeminal nerve | Système nerveux et organes des sens |
| V1, V2, V3 (V3 : ses deux divisions) | Nerf ophtalmique | Ophthalmic nerve | Système nerveux et organes des sens |
| 〃 | Nerf maxillaire | Maxillary nerve | Système nerveux et organes des sens |
| 〃 | Division antérieure du nerf mandibulaire | Anterior division of mandibular nerve | Système nerveux et organes des sens |
| 〃 | Division postérieure du nerf mandibulaire | Posterior division of mandibular nerve | Système nerveux et organes des sens |
| Nerf VII (facial) | Nerf facial (VII) | Facial nerve (VII) | Système nerveux et organes des sens |
| Nerf VIII (vestibulo-cochléaire) | Nerf vestibulocochléaire (VIII) | Vestibulocochlear nerve (VIII) | Système nerveux et organes des sens |
| Nerfs mixtes : glossopharyngien, vague, accessoire | Nerf glossopharyngien (IX) | Glossopharyngeal nerve (IX) | Système nerveux et organes des sens |
| 〃 | Nerf vague (X) | Vagus nerve (X) | Système nerveux et organes des sens |
| 〃 | Nerf accessoire (XI) | Accessory nerve (XI) | Système nerveux et organes des sens |
| Nerf XII (hypoglosse) | Nerf hypoglosse (XII) | Hypoglossal nerve (XII) | Système nerveux et organes des sens |
| Tige pituitaire (repère sur la neurohypophyse) | Tige pituitaire | Infundibular stalk | repère sur Neurohypophyse |

### Absents du modèle

- Dure-mère crânienne (comme enveloppe)
- Incisure tentorielle (de Pacchioni)
- Diaphragme de la selle turcique
- Arachnoïde
- Pie-mère
- Cavum avasculaire de Merkel
- Cortex cérébral (comme nappe continue ; seuls les gyri existent, un par un (cours 4))
- Granulations arachnoïdiennes de Pacchioni
- Endocrâne, péricrâne
- Espaces extradural (de Gérard Marchand), sous-dural, sous-arachnoïdien, sous-pial
- Cavum trigéminal de Meckel
- Sinus sphéno-pariétal
- Veines émissaires
- Veines diploïques
- Veines-ponts
- Veines méningées
- Veines cérébrales
- Artères méningées antérieures
- Artères méningées postérieures
- Artère auditive interne
- Bulbe olfactif
- Ganglion trigéminal
- Racines médullaire et spinale du nerf accessoire
- Hémisphères cérébelleux (seuls les lobules existent (cours 10))
- Fissure longitudinale du cerveau
- Fascia nuchal
- Reliefs osseux non étiquetés (l'os existe, pas le repère) :
  - Lame criblée de l'ethmoïde, crista galli
  - Fissure orbitaire supérieure
  - Fossette trigéminale
  - Canaux pétreux
  - Conduit auditif interne (CAI)
  - Foramen jugulaire
  - Diploé, tables externe et interne, sutures, fossettes granulaires
  - Fosses cérébrales antérieure, moyenne et postérieure (pas de repère nommé ; elles se voient sur la base du crâne)

### Citées en passant, non retenues dans le chapitre

- Os propres du nez : Os nasal
- Anneau tendineux de Zinn : Anneau tendineux commun (système musculaire, non chargé par le chapitre)
- Hypophyse : Adénohypophyse, Neurohypophyse (décrite au cours 3)
- Mésencéphale, pont, moelle allongée (bulbe rachidien) : Mésencéphale, Pont, Moelle allongée (décrits aux cours 8 (2) et 9)
- Amygdales cérébelleuses : Tonsille du cervelet (engagement amygdalien)
- Noyau moteur du nerf III, noyau du nerf IV : Noyau du nerf oculomoteur, Noyau du nerf trochléaire (engagement tentoriel)
- Noyau du nerf vague, noyau du nerf accessoire : Noyau postérieur du nerf vague, Noyau du nerf accessoire (engagement amygdalien)
- Galéa aponévrotique, muscle occipito-frontal : Aponévrose épicrânienne, Muscle frontal, Muscle occipital (décrits au cours 1 ; non retenus pour ne pas charger le système musculaire)
- SCM, trapèze : Muscle sternocléïdomastoïdien, Partie descendante du trapèze
- Ventre postérieur du digastrique, élévateur de la scapula : Ventre postérieur du muscle digastrique, Muscle élévateur de la scapula
- Splénius de la tête et du cou : Muscle splénius de la tête, Muscle splénius du cou
- Aponévrose cervicale superficielle : Lame superficielle du fascia cervical

## Cours 3 · La loge hypophysaire

Titre dans la synthèse : « Cours 3: La Loge hypophysaire », pages 30-41.

### Dans le chapitre

| Terme du cours | Structure de l'atlas | Nom anglais | Couche |
|---|---|---|---|
| Os sphénoïde | Os sphénoïde | Sphenoid bone | Squelette |
| Corps du sphénoïde (basi-sphénoïde) | Corps de l'os sphénoïde | Body of sphenoid bone | repère sur Os sphénoïde |
| Petites ailes du sphénoïde | Petite aile de l'os sphénoïde | Lesser wing | repère sur Os sphénoïde |
| Processus clinoïdes antérieurs | Processus clinoïde antérieur | Anterior clinoid process | repère sur Os sphénoïde |
| Processus clinoïdes postérieurs | Processus clinoïde postérieur | Posterior clinoid process | repère sur Os sphénoïde |
| Foramen optique (canal optique) | Canal optique | Optic canal | repère sur Os sphénoïde |
| Selle turcique | Selle turcique | Sella turcica | repère sur Os sphénoïde |
| 〃 | Fosse hypophysaire | Hypophysial fossa | repère sur Os sphénoïde |
| Dos de la selle turcique | Dos de la selle | Dorsum sellae | repère sur Os sphénoïde |
| Tubercule de la selle turcique | Tubercule de la selle | Tuberculum sellae | repère sur Os sphénoïde |
| Grande aile du sphénoïde | Grande aile de l'os sphénoïde | Greater wing | repère sur Os sphénoïde |
| Foramen rond, foramen ovale, foramen épineux | Foramen rond | Foramen rotundum | repère sur Os sphénoïde |
| 〃 | Foramen ovale | Foramen ovale | repère sur Os sphénoïde |
| 〃 | Foramen épineux | Foramen spinosum | repère sur Os sphénoïde |
| Processus ptérygoïdes | Processus ptérygoïde | Pterygoid process | repère sur Os sphénoïde |
| Sinus sphénoïde | Sinus de l'os sphénoïdal | Sinus of sphenoid bone | Squelette |
| Os temporal (partie pétreuse) | Os temporal | Temporal bone | Squelette |
| Partie pétreuse de l'os temporal (rocher) | Partie pétreuse de l'os temporal | Petrous part of temporal bone | repère sur Os temporal |
| 〃 | Apex de la partie pétreuse | Apex of petrous part | repère sur Os temporal |
| Os occipital | Os occipital | Occipital bone | Squelette |
| Partie basilaire de l'os occipital (basi-occipital) | Partie basilaire de l'os occipital | Basilar part of occipital bone | repère sur Os occipital |
| Foramen magnum | Foramen magnum | Foramen magnum | repère sur Os occipital |
| Inion (protubérance occipitale externe) | Protubérance occipitale externe | External occipital protuberance | repère sur Os occipital |
| Glabelle | Glabelle | Glabella | repère sur Os frontal |
| Gnathion, symphyse mandibulaire | Gnathion | Gnathion | repère sur Mandibule |
| 〃 | (Symphyse mandibulaire) | (Mandibular symphysis) | repère sur Mandibule |
| Tente du cervelet (grande et petite circonférences) (les deux circonférences ne sont pas distinguées) | Tente du cervelet | Tentorium cerebelli | Système nerveux et organes des sens |
| Sinus caverneux | Sinus caverneux | Cavernous sinus | Veines |
| Sinus coronaires antérieur et postérieur (sinus intercaverneux) | Sinus intercaverneux antérieur | Anterior intercavernous sinus | Veines |
| 〃 | Sinus intercaverneux postérieur | Posterior intercavernous sinus | Veines |
| Sinus pétreux supérieur et inférieur | Sinus pétreux supérieur | Superior petrosal sinus | Veines |
| 〃 | Sinus pétreux inférieur | Inferior petrosal sinus | Veines |
| Sinus basilaire | Plexus veineux basilaire | Basilar venous plexus | Veines |
| Artère carotide interne (segments cervical, pétreux, caverneux ou siphon, intracrânien) (les segments ne sont pas séparés) | Artère carotide interne | Internal carotid artery | Artères |
| Artère ophtalmique | Artère ophtalmique | Ophthalmic artery | Artères |
| Nerf optique (II) | Nerf optique (II) | Optic nerve (II) | Système nerveux et organes des sens |
| Chiasma optique | Chiasma optique | Optic chiasm | Système nerveux et organes des sens |
| Bandelette optique | Tractus optique | Optic tract | Système nerveux et organes des sens |
| Nerf III | Nerf oculomoteur (III) | Oculomotor nerve (III) | Système nerveux et organes des sens |
| Nerf IV | Nerf trochléaire (IV) | Trochlear nerve (IV) | Système nerveux et organes des sens |
| Nerf VI | Nerf abducens (VI) | Abducens nerve (VI) | Système nerveux et organes des sens |
| Nerf V (trijumeau), racine sensitive, racine motrice | Nerf trijumeau (V) | Trigeminal nerve (V) | Système nerveux et organes des sens |
| 〃 | Racine sensitive du nerf trijumeau | Sensory root of trigeminal nerve | Système nerveux et organes des sens |
| 〃 | Racine motrice du nerf trijumeau | Motor root of trigeminal nerve | Système nerveux et organes des sens |
| Nerf ophtalmique (V1) | Nerf ophtalmique | Ophthalmic nerve | Système nerveux et organes des sens |
| Nerf maxillaire (V2) | Nerf maxillaire | Maxillary nerve | Système nerveux et organes des sens |
| Nerf mandibulaire (V3) (ses deux divisions) | Division antérieure du nerf mandibulaire | Anterior division of mandibular nerve | Système nerveux et organes des sens |
| 〃 | Division postérieure du nerf mandibulaire | Posterior division of mandibular nerve | Système nerveux et organes des sens |
| Antéhypophyse | Adénohypophyse | Adenohypophysis | Viscères |
| Posthypophyse | Neurohypophyse | Neurohypophysis | Viscères |
| Tige pituitaire (repère sur la neurohypophyse) | Tige pituitaire | Infundibular stalk | repère sur Neurohypophyse |
| Cavum (rhinopharynx) | Nasopharynx | Nasopharynx | Viscères |
| Ventricules latéraux | Ventricule latéral | Lateral ventricle | Système nerveux et organes des sens |
| 3e ventricule | Troisième ventricule | Third ventricle | Système nerveux et organes des sens |
| Aqueduc de Sylvius | Aqueduc du mésencéphale | Aqueduct of midbrain | Système nerveux et organes des sens |
| 4e ventricule | Quatrième ventricule | Fourth ventricle | Système nerveux et organes des sens |
| Plexus choroïdes | Plexus choroïde | Choroid plexus | Système nerveux et organes des sens |

### Absents du modèle

- Corde dorsale (dans le basi-occipital) (structure embryonnaire)
- Diaphragme de la selle turcique
- Ligament interclinoïdien
- Ligament sphéno-pétreux
- Ligament de Trolard
- Cavum trigéminal de Meckel
- Membrane de Liliequist
- Arachnoïde
- Sinus sphéno-pariétal
- Plexus veineux de la loge hypophysaire
- Artères hypophysaires inférieures, moyenne, supérieures
- Branches basale et marginale de la tente, branche trigéminale, branches du sinus caverneux et méningée
- Branches supérieure et inférieure du nerf III
- Ganglion trigéminal (de Gasser)
- Plexus triangulaire du nerf trijumeau
- Nerfs nasociliaire, frontal, lacrymal
- Tuber cinereum
- Végétations (tonsille pharyngienne)
- Foramen interventriculaire de Monro
- Foramen de Magendie
- Citernes (ambiante, basilaire, grande citerne) et lacs (sylvien, cérébelleux supérieur et inférieur)
- Granulations arachnoïdiennes de Pacchioni
- Fissure longitudinale du cerveau
- Fissure transversale du cerveau (fente de Bichat)
- Reliefs osseux non étiquetés (l'os existe, pas le repère) :
  - Empreinte trigéminale
  - Canal carotidien
  - Synchondrose sphéno-occipitale
  - Lame criblée de l'ethmoïde
  - Fontanelles (bregma, lambda), ptérion, astérion, nasion, gonion

### Citées en passant, non retenues dans le chapitre

- Artère cérébrale moyenne : Artère cérébrale moyenne (Segment M1)
- Artère basilaire, artères vertébrales : Artère basilaire, Artère vertébrale
- Corps mamillaires : Corps mamillaire
- Muqueuse des cavités nasales : Muqueuse de la cavité nasale
- Scissure de Sylvius : Scissure latérale (de Sylvius), branche postérieure (décrite au cours 4)
- Noyau diencéphalique (thalamus), noyau caudé, corps calleux : Thalamus, Noyau caudé, Corps calleux (décrits aux cours 5 à 7)
- Mésencéphale, pont, moelle allongée, amygdale du cervelet : Mésencéphale, Pont, Moelle allongée, Tonsille du cervelet

## Cours 4 · Anatomie externe du cerveau

Titre dans la synthèse : « Cours 4: Anatomie externe du cerveau », pages 42-54.

### Dans le chapitre

| Terme du cours | Structure de l'atlas | Nom anglais | Couche |
|---|---|---|---|
| Scissure de Sylvius (scissure latérale) : branche postérieure | Scissure latérale (de Sylvius), branche postérieure | Lat_Fis-post | Système nerveux et organes des sens |
| Les 2 sillons de refend de F3 (trifurcation antérieure de la scissure de Sylvius) (branches antérieures horizontale et ascendante) | Scissure latérale (de Sylvius), branche antérieure horizontale | Lat_Fis-ant-Horizont | Système nerveux et organes des sens |
| 〃 | Scissure latérale (de Sylvius), branche antérieure verticale | Lat_Fis-ant-Vertical | Système nerveux et organes des sens |
| Sillon central (de Rolando) | Sillon central | Central sulcus | Système nerveux et organes des sens |
| Sillon occipital transverse (correspondance par le nom ; voir ambiguïtés) | Sillon occipital transverse | Transverse occipital sulcus | Système nerveux et organes des sens |
| Sillon précentral | Sillon précentral (partie supérieure) | Precentral sulcus (Superior part)* | Système nerveux et organes des sens |
| 〃 | Sillon précentral (partie inférieure) | Precentral sulcus (inferior part)* | Système nerveux et organes des sens |
| Sillons frontaux supérieur et inférieur | Sillon frontal supérieur | Superior frontal sulcus | Système nerveux et organes des sens |
| 〃 | Sillon frontal inférieur | Inferior frontal sulcus | Système nerveux et organes des sens |
| F1, circonvolution frontale supérieure | Gyrus frontal supérieur | Superior frontal gyrus | Système nerveux et organes des sens |
| F2, circonvolution frontale moyenne | Gyrus frontal moyen | Middle frontal gyrus | Système nerveux et organes des sens |
| F3 : tête | Partie orbitaire du gyrus frontal inférieur | Orbital part of  inferior frontal gyrus | Système nerveux et organes des sens |
| F3 : cap | Partie triangulaire du gyrus frontal inférieur | Triangular part of inferior frontal gyrus | Système nerveux et organes des sens |
| F3 : pied (aire de Broca) | Partie operculaire du gyrus frontal inférieur | Opercular part of inferior frontal gyrus | Système nerveux et organes des sens |
| F4, circonvolution frontale ascendante (précentrale) | Gyrus précentral | Precentral gyrus | Système nerveux et organes des sens |
| Gyrus droit (gyrus rectus) | Gyrus droit (gyrus rectus) | Straight gyrus (Gyrus rectus) | Système nerveux et organes des sens |
| Sillon de Hervé (en K, Y, X ou H) | Sillons orbitaires (sillon en H) | Orbital sulci (H-shaped orbital sulci*) | Système nerveux et organes des sens |
| Lobe orbitaire du cerveau | Gyri orbitaires | Orbital gyri | Système nerveux et organes des sens |
| Sillon postcentral | Sillon postcentral | Postcentral sulcus | Système nerveux et organes des sens |
| Sillon intrapariétal | Sillon intrapariétal | Intraparietal sulcus | Système nerveux et organes des sens |
| Sillon de Jensen | Sillon de Jensen (sillon intermédiaire primaire) | Sulcus interm_prim-Jensen | Système nerveux et organes des sens |
| P1, circonvolution pariétale supérieure | Lobule pariétal supérieur | Superior parietal lobule | Système nerveux et organes des sens |
| P2 : gyrus supramarginal (GSM) | Gyrus supramarginal | Supramarginal gyrus | Système nerveux et organes des sens |
| P2 : gyrus angulaire (GSA) | Gyrus angulaire | Angular gyrus | Système nerveux et organes des sens |
| P3, circonvolution postcentrale (pariétale ascendante) | Gyrus postcentral | Postcentral gyrus | Système nerveux et organes des sens |
| Opercule rolandique (pli de passage fronto-pariétal) (le nom anglais du modèle dit « Insula », mais le maillage est le gyrus subcentral ; voir ambiguïtés) | Opercule rolandique (gyrus subcentral) | Insula (Subcentral gyrus and ant. and post. sulci*) | Système nerveux et organes des sens |
| Sillon temporal supérieur | Sillon temporal supérieur | Superior temporal sulcus | Système nerveux et organes des sens |
| Sillon temporal moyen (le modèle suit la TA : sillon temporal inférieur) | Sillon temporal inférieur | Inferior temporal sulcus | Système nerveux et organes des sens |
| Sillon temporal inférieur (face inférieure) (le modèle suit la TA : sillon occipito-temporal) | Sillon occipito-temporal (partie latérale) | Occipitotemporal sulcus (Lateral part*) | Système nerveux et organes des sens |
| T1 | Gyrus temporal supérieur (partie latérale) | Superior temporal gyrus (Lateral part) | Système nerveux et organes des sens |
| T2 | Gyrus temporal moyen | Middle temporal gyrus | Système nerveux et organes des sens |
| T3 | Gyrus temporal inférieur | Inferior temporal gyrus | Système nerveux et organes des sens |
| T4-O4, lobule fusiforme | Gyrus occipitotemporal latéral | Lateral occipitotemporal gyrus | Système nerveux et organes des sens |
| T5, circonvolution parahippocampique | Gyrus parahippocampique | Medial occipitotemporal gyrus (Parahippocampal*) | Système nerveux et organes des sens |
| Gyri transverses, planum temporal (de Heschl) | Gyrus temporal transverse | Transverse temporal gyri | Système nerveux et organes des sens |
| 〃 | Planum temporal | Temporal plane | Système nerveux et organes des sens |
| Pôle temporal | Pôle temporal | Temporal pole | Système nerveux et organes des sens |
| Sillon collatéral | Scissure collatérale | Collateral sulcus | Système nerveux et organes des sens |
| Sillon lunaire | Sillon lunaire | Lunate sulcus | Système nerveux et organes des sens |
| O1, circonvolution occipitale supérieure | Gyri occipitaux supérieurs | Superior occipital gyri | Système nerveux et organes des sens |
| O2, circonvolution occipitale moyenne | Gyrus occipital moyen | Lateral occipital gyrus (Middle occipital gyrus*) | Système nerveux et organes des sens |
| O3, circonvolution occipitale inférieure | Gyrus et sillon occipitaux inférieurs | Inferior occipital gyrus and sulcus* | Système nerveux et organes des sens |
| O6, cunéus (coin) | Cuneus | Cuneus | Système nerveux et organes des sens |
| T5-O5, lobule lingual | Gyrus lingual | Lingual gyrus | Système nerveux et organes des sens |
| Pôle occipital | Pôle occipital | Occipital pole | Système nerveux et organes des sens |
| Sillon pariéto-occipital | Sillon pariéto-occipital | Parieto-occipital sulcus | Système nerveux et organes des sens |
| Scissure calcarine | Sillon calcarin | Calcarine sulcus | Système nerveux et organes des sens |
| Sillon cingulaire (du cingulum) (seule sa partie marginale est un maillage à part ; le reste est fondu dans les pièces « gyrus et sillon cingulaires ») | Sillon du cingulum (partie marginale) | Cingulate sulcus (Marginal part*) | Système nerveux et organes des sens |
| Circonvolution cingulaire (du cingulum, limbique) (quatre pièces ; la partie antérieure manque) | Gyrus du cingulum (partie moyenne antérieure) | Cingulate gyrus and sulcus (Middle anterior part) | Système nerveux et organes des sens |
| 〃 | Gyrus du cingulum (partie moyenne postérieure) | Cingulate gyrus and sulcus (Middle posterior part) | Système nerveux et organes des sens |
| 〃 | Gyrus du cingulum (partie postérieure dorsale) | Cingulate gyrus and sulcus (Posterior dorsal part) | Système nerveux et organes des sens |
| 〃 | Gyrus du cingulum (partie postéro-ventrale) | Cingulate gyrus (Posteroventral part*) | Système nerveux et organes des sens |
| Sillon subpariétal | Sillon subpariétal | Subparietal sulcus | Système nerveux et organes des sens |
| P4, précunéus (lobule quadrangulaire) | Précuneus | Precuneus | Système nerveux et organes des sens |
| Lobule paracentral (pli courbe) | Lobule paracentral | Paracentral gyrus and sulcus* | Système nerveux et organes des sens |
| Sillon circonférentiel de Reil | Sillon circulaire de l'insula | Circular sulcus of insula | Système nerveux et organes des sens |
| Corps calleux (bec, bourrelet) (bec et bourrelet non distingués) | Corps calleux | Corpus callosum | Système nerveux et organes des sens |
| Ventricule latéral | Ventricule latéral | Lateral ventricle | Système nerveux et organes des sens |
| Substance blanche cérébrale | Substance blanche du télencéphale | White matter of telencephalon | Système nerveux et organes des sens |
| Nerf olfactif (I) et ses racines (les racines ne sont pas séparées) | Nerf olfactif (I) | Olfactory nerve (I) | Système nerveux et organes des sens |
| Commissure blanche antérieure | Commissure antérieure | Anterior commissure | Système nerveux et organes des sens |
| Chiasma optique | Chiasma optique | Optic chiasm | Système nerveux et organes des sens |
| Nerf optique (II) | Nerf optique (II) | Optic nerve (II) | Système nerveux et organes des sens |
| Bandelette optique | Tractus optique | Optic tract | Système nerveux et organes des sens |
| Tige pituitaire (repère sur la neurohypophyse) | Tige pituitaire | Infundibular stalk | repère sur Neurohypophyse |
| Hypophyse | Adénohypophyse | Adenohypophysis | Viscères |
| 〃 | Neurohypophyse | Neurohypophysis | Viscères |
| Corps mamillaires | Corps mamillaire | Mamillary body | Système nerveux et organes des sens |
| Noyau rouge | Noyau rouge | Red nucleus | Système nerveux et organes des sens |
| Aqueduc de Sylvius | Aqueduc du mésencéphale | Aqueduct of midbrain | Système nerveux et organes des sens |
| Mésencéphale | Mésencéphale | Midbrain | Système nerveux et organes des sens |
| Pédoncules cérébraux (base du pédoncule) | Base du pédoncule | Base of peduncle | Système nerveux et organes des sens |
| Glande pinéale (épiphyse) | Glande pinéale | Pineal gland | Viscères |
| Commissure blanche postérieure | Commissure postérieure | Posterior commissure | Système nerveux et organes des sens |
| Fornix | Fornix | Fornix | Système nerveux et organes des sens |
| 3e ventricule | Troisième ventricule | Third ventricle | Système nerveux et organes des sens |
| Artère cérébrale moyenne (sylvienne) (segment M1 et branches insulaires (M2)) | Artère cérébrale moyenne (Segment M1) | Middle cerebral artery (M1-segment) | Artères |
| 〃 | Branches insulaires de l'artère cérébrale moyenne (M2) | Insular branches of middle cerebral artery (M2) | Artères |
| 〃 | Branches insulaires de l'artère cérébrale moyenne (M2) | Insular branches of middle cerebral artery (M2-segment) | Artères |
| Artère cérébrale antérieure | Artère cérébrale antérieure | Anterior cerebral artery | Artères |
| Artère cérébrale postérieure | Artère cérébrale postérieure | Posterior cerebral artery | Artères |

### Absents du modèle

- Fosse latérale du cerveau (vallée de Sylvius)
- Pôle frontal (le modèle a un « gyrus et sillon frontopolaires transverses », non cité)
- Sillon innominé
- Uncus (crochet) temporal
- Sillon de l'hippocampe
- Sillon occipital supérieur, sillon occipital inférieur (pas de sillon nommé ; le modèle a « gyrus et sillon occipitaux inférieurs » (O3))
- Plis de passage fronto-limbique et temporo-limbique
- Insula : lobe de l'insula, sillon central de l'insula, 5 circonvolutions insulaires, limen insulaire (dans le modèle d'origine, le cortex insulaire n'a pas de maillage (voir ambiguïtés)) — **reconstruit** en partie : le lobe de l'insula, d'un seul tenant
- Fissure longitudinale du cerveau
- Fissure transversale du cerveau
- Forceps mineur, forceps majeur, tapetum — **reconstruit**
- Faisceau pyramidal (dans l'hémisphère) — **reconstruit**
- Radiations thalamique supérieure, auditive (d'Arnold), visuelle (de Gratiolet) — **reconstruit**
- Lame terminale — **reconstruit**
- Tuber cinereum
- Espace perforé antérieur, espace perforé postérieur
- Substance noire — **reconstruit**
- Foramen interventriculaire de Monro

### Citées en passant, non retenues dans le chapitre

- Faux du cerveau, tente du cervelet : Faux du cerveau, Tente du cervelet

## Cours 5 · Étude du limen cérébri

Titre dans la synthèse : « Cours 5: Etude du limen cérébri », pages 55-66.

### Dans le chapitre

| Terme du cours | Structure de l'atlas | Nom anglais | Couche |
|---|---|---|---|
| Corps calleux (bec, genou, corps, bourrelet ou splénium) (les parties ne sont pas distinguées) | Corps calleux | Corpus callosum | Système nerveux et organes des sens |
| Fornix (trigone) : piliers antérieurs, corps | Fornix | Fornix | Système nerveux et organes des sens |
| Psaltérium (lyre de David) (commissure hippocampale) | Commissure hippocampale | Hippocampal commissure | Système nerveux et organes des sens |
| Septum pellucidum | Septum pellucidum | Septum pellucidum | Système nerveux et organes des sens |
| Noyau du septum pellucidum (noyaux septaux ; voir ambiguïtés) | Noyaux septaux | Septal nuclei | Système nerveux et organes des sens |
| Commissure blanche antérieure (CBA) | Commissure antérieure | Anterior commissure | Système nerveux et organes des sens |
| Commissure blanche postérieure (CBP) | Commissure postérieure | Posterior commissure | Système nerveux et organes des sens |
| Thalamus | Thalamus | Thalamus | Système nerveux et organes des sens |
| Ténia thalamique : strie médullaire | Strie médullaire thalamique | Stria medullaris thalami | Système nerveux et organes des sens |
| Habenula (trigones de l'habénula) | Habenula | Habenula | Système nerveux et organes des sens |
| Corps géniculé latéral (CGL) | Corps géniculé latéral | Lateral geniculate body | Système nerveux et organes des sens |
| Corps géniculé médial (CGM) | Corps géniculé médial | Medial geniculate body | Système nerveux et organes des sens |
| Hypothalamus | Hypothalamus | Hypothalamus | Système nerveux et organes des sens |
| 3e ventricule | Troisième ventricule | Third ventricle | Système nerveux et organes des sens |
| Plexus choroïdes (du 3e ventricule et du ventricule latéral) | Plexus choroïde | Choroid plexus | Système nerveux et organes des sens |
| Infundibulum (repère « tige pituitaire » sur la neurohypophyse) | Tige pituitaire | Infundibular stalk | repère sur Neurohypophyse |
| Chiasma optique | Chiasma optique | Optic chiasm | Système nerveux et organes des sens |
| Bandelette optique | Tractus optique | Optic tract | Système nerveux et organes des sens |
| Corps mamillaires | Corps mamillaire | Mamillary body | Système nerveux et organes des sens |
| Pédoncule cérébral | Base du pédoncule | Base of peduncle | Système nerveux et organes des sens |
| Épiphyse (glande pinéale) | Glande pinéale | Pineal gland | Viscères |
| Tubercules quadrijumeaux (colliculus supérieur et inférieur) | Colliculus supérieur | Superior colliculus | Système nerveux et organes des sens |
| 〃 | Colliculus inférieur | Inferior colliculus | Système nerveux et organes des sens |
| Aqueduc de Sylvius | Aqueduc du mésencéphale | Aqueduct of midbrain | Système nerveux et organes des sens |
| Ventricule latéral (corne frontale, atrium, corne temporale, corne occipitale) (les cornes ne sont pas distinguées) | Ventricule latéral | Lateral ventricle | Système nerveux et organes des sens |
| Noyau caudé (tête, corps, queue) | Noyau caudé | Caudate nucleus | Système nerveux et organes des sens |
| Noyau lenticulaire | Noyau lenticulaire (groupe : putamen, globe pâle externe, globe pâle interne) | Lentiform nucleus | Système nerveux et organes des sens |
| Globus pallidus | Globe pâle externe, globe pâle interne | External / Internal segment of globus pallidus | Système nerveux et organes des sens |
| Putamen | Putamen | Putamen | Système nerveux et organes des sens |
| Strie terminale | Strie terminale | Stria terminalis | Système nerveux et organes des sens |
| Noyau amygdalien (amygdale cérébrale) | Corps amygdaloïde | Amygdaloid body | Système nerveux et organes des sens |
| Corne d'Ammon (hippocampe) | Hippocampe | Hippocampus | Système nerveux et organes des sens |
| Nerf olfactif (I) et ses deux racines | Nerf olfactif (I) | Olfactory nerve (I) | Système nerveux et organes des sens |
| Lame orbitaire de l'os frontal (lobotomie) | Lame orbitaire de l'os frontal | Orbital plate of frontal bone | repère sur Os frontal |

### Absents du modèle

- Forceps mineur, forceps majeur (corne et tapetum) — **reconstruit**
- Pilier postérieur du fornix (fimbria de l'hippocampe)
- Ventricule de la cloison, faisceau médian du télencéphale
- Commissure interhabénulaire (CIH) — **reconstruit**
- Pulvinar (noyau postérieur) — **reconstruit**
- Noyaux du thalamus (antérieur, dorso-médian, intralaminaire, ventral antérieur, ventro-latéral, ventro-postéro-latéral et médian, réticulé) — **reconstruit**
- Lames médullaires interne et externe
- Ténia thalamique : strie habénulaire
- Adhésion interthalamique — **reconstruit**
- Corona radiata (couronne rayonnante de Reil) — **reconstruit**
- Radiations thalamiques antérieure, supérieure, postérieure (pulvinarienne, optique de Gratiolet), inférieure (auditive d'Arnold, olfactive) — **reconstruit** en partie : antérieure, supérieure, optique, auditive
- Faisceau mamillo-thalamique de Vicq d'Azyr — **reconstruit**
- Ruban de Reil médian et latéral, faisceau quinto-thalamique
- Foramen interventriculaire de Monro
- Récessus supra-optique, infundibulaire, suprapinéal et pinéal
- Sillon hypothalamique de Monro
- Vulve du 3e ventricule (trigone de Schwalbe), toile choroïdienne
- Lame terminale — **reconstruit**
- Tuber cinereum
- Espace perforé postérieur
- Bras des collicules, lame tectale — **reconstruit** en partie : bras du colliculus inférieur
- Capsule interne — **reconstruit**
- Sillon choroïdien, sillon thalamo-strié, lamina affixa
- Espace perforé antérieur
- Bandelette diagonale de Foville (strie olfactive)
- Nerfs de Lancisi (stries longitudinales médiales et latérales) — **reconstruit**
- Indusium gris, fasciola cinerea
- Gyrus dentatus (corps godronné) — **reconstruit**
- Ruban de l'uncus (bandelette de Giacomini), uncus
- Veine thalamo-striée, veine choroïdienne, veine inférieure du corps calleux — **reconstruit** en partie : les deux premières
- Veine cérébrale interne — **reconstruit**
- Ampoule de Galien (veine de Galien) — **reconstruit**
- Pie-mère, arachnoïde, citerne ambiante
- Fissure transversale du cerveau (fente de Bichat), fissure longitudinale

### Citées en passant, non retenues dans le chapitre

- Noyau rouge : Noyau rouge

## Cours 6 · La région inférieure

Titre dans la synthèse : « Cours 6: La région inferieure », pages 67-77.

### Dans le chapitre

| Terme du cours | Structure de l'atlas | Nom anglais | Couche |
|---|---|---|---|
| Thalamus | Thalamus | Thalamus | Système nerveux et organes des sens |
| Tubercules quadrijumeaux antérieurs et postérieurs (collicules supérieurs et inférieurs) | Colliculus supérieur | Superior colliculus | Système nerveux et organes des sens |
| 〃 | Colliculus inférieur | Inferior colliculus | Système nerveux et organes des sens |
| Corps géniculés latéral et médial | Corps géniculé latéral | Lateral geniculate body | Système nerveux et organes des sens |
| 〃 | Corps géniculé médial | Medial geniculate body | Système nerveux et organes des sens |
| Pédoncule cérébelleux supérieur | Pédoncule cérébelleux supérieur | Superior cerebellar peduncle | Système nerveux et organes des sens |
| Strie médullaire | Strie médullaire thalamique | Stria medullaris thalami | Système nerveux et organes des sens |
| Trigone de l'habénula | Habenula | Habenula | Système nerveux et organes des sens |
| Glande pinéale (épiphyse) | Glande pinéale | Pineal gland | Viscères |
| Commissure blanche postérieure | Commissure postérieure | Posterior commissure | Système nerveux et organes des sens |
| Pédoncule cérébral | Base du pédoncule | Base of peduncle | Système nerveux et organes des sens |
| Hypothalamus | Hypothalamus | Hypothalamus | Système nerveux et organes des sens |
| Corps mamillaires | Corps mamillaire | Mamillary body | Système nerveux et organes des sens |
| Adénohypophyse (antéhypophyse) | Adénohypophyse | Adenohypophysis | Viscères |
| Neurohypophyse (posthypophyse) | Neurohypophyse | Neurohypophysis | Viscères |
| Tige pituitaire (repère sur la neurohypophyse) | Tige pituitaire | Infundibular stalk | repère sur Neurohypophyse |
| Colonne (pilier antérieur) du fornix | Fornix | Fornix | Système nerveux et organes des sens |
| Chiasma optique | Chiasma optique | Optic chiasm | Système nerveux et organes des sens |
| Nerf optique | Nerf optique (II) | Optic nerve (II) | Système nerveux et organes des sens |
| Bandelette optique | Tractus optique | Optic tract | Système nerveux et organes des sens |
| Commissure blanche antérieure | Commissure antérieure | Anterior commissure | Système nerveux et organes des sens |
| Strie terminale | Strie terminale | Stria terminalis | Système nerveux et organes des sens |
| Septum pellucidum | Septum pellucidum | Septum pellucidum | Système nerveux et organes des sens |
| Noyau caudé (tête, corps, queue) | Noyau caudé | Caudate nucleus | Système nerveux et organes des sens |
| Noyau lenticulaire | Noyau lenticulaire (groupe : putamen, globe pâle externe, globe pâle interne) | Lentiform nucleus | Système nerveux et organes des sens |
| Putamen | Putamen | Putamen | Système nerveux et organes des sens |
| Globe pâle (glomus pallidus), externe et interne | Globe pâle externe, globe pâle interne | External / Internal segment of globus pallidus | Système nerveux et organes des sens |
| Noyau amygdalien (corps amygdaloïde) | Corps amygdaloïde | Amygdaloid body | Système nerveux et organes des sens |
| Noyau rouge | Noyau rouge | Red nucleus | Système nerveux et organes des sens |
| Centre ovale (de Vieussens) (substance blanche du télencéphale) | Substance blanche du télencéphale | White matter of telencephalon | Système nerveux et organes des sens |
| Corps calleux (bec, genou, splénium ou bulbe) | Corps calleux | Corpus callosum | Système nerveux et organes des sens |
| Ventricule latéral (corne frontale, corps, atrium, corne occipitale, corne temporale) (les cornes ne sont pas distinguées) | Ventricule latéral | Lateral ventricle | Système nerveux et organes des sens |
| 3e ventricule (étages thalamique et hypothalamique) | Troisième ventricule | Third ventricle | Système nerveux et organes des sens |
| Aqueduc de Sylvius | Aqueduc du mésencéphale | Aqueduct of midbrain | Système nerveux et organes des sens |
| 4e ventricule | Quatrième ventricule | Fourth ventricle | Système nerveux et organes des sens |
| Plexus choroïde | Plexus choroïde | Choroid plexus | Système nerveux et organes des sens |
| Corne d'Ammon (circonvolution de l'hippocampe, pied de l'hippocampe) | Hippocampe | Hippocampus | Système nerveux et organes des sens |

### Absents du modèle

- Pulvinar — **reconstruit**
- Bras des collicules, lame tectale, triangle de Reil — **reconstruit** en partie : bras du colliculus inférieur
- Strie habénulaire
- Commissure interhabénulaire, toile choroïdienne du 3e ventricule — **reconstruit** en partie : la commissure
- Noyau subthalamique de Luys — **reconstruit**
- Zona incerta — **reconstruit**
- Champs de Forel
- Noyaux de l'hypothalamus (latéral, pré-optique, supra-optique, paraventriculaire, dorso- et ventro-médian, arqué, du tuber, infundibulaire, mamillaires, antérieur, postérieur, dorsal) — **reconstruit** en partie : tous sauf les noyaux du tuber et dorsal
- Tuber cinereum
- Foramen interventriculaire de Monro
- Lame terminale — **reconstruit**
- Récessus supra-optique et infundibulaire du 3e ventricule
- Faisceau longitudinal dorsal (de Schütz), faisceau médian du télencéphale, faisceau mamillo-tegmental, faisceau mamillo-thalamique (de Vicq d'Azyr)
- Substance (formation) réticulée
- Lames médullaires externe et interne du noyau lenticulaire
- Fibres putamino-caudées
- Noyaux cortico-médial, antérieur, baso-latéral de l'amygdale
- Claustrum (avant-mur) — **reconstruit**
- Substance noire — **reconstruit**
- Noyaux intralaminaire et ventral antérieur du thalamus — **reconstruit**
- Capsule interne (bras antérieur, genou, bras postérieur) — **reconstruit**
- Capsule externe, capsule extrême — **reconstruit**
- Faisceau pyramidal (dans la capsule interne) — **reconstruit**
- Anse lenticulaire, faisceau lenticulaire, faisceau nigro-strié
- Faisceaux unciné, du cingulum, longitudinal supérieur, longitudinal inférieur, occipito-frontal — **reconstruit**
- Corona radiata et radiations thalamiques (antérieure, supérieure, inférieure, postérieure, optique, auditive, pulvinarienne) — **reconstruit** en partie : corona radiata, radiations antérieure, supérieure, optique, auditive
- Forceps mineur, tapetum — **reconstruit**
- Adhésion interthalamique, sillon choroïdien, sillon thalamo-strié, lamina affixa — **reconstruit** en partie : adhésion interthalamique
- Fimbria de l'hippocampe
- Veines thalamo-striée, choroïdienne, cérébrale interne — **reconstruit**
- Sillon de l'hippocampe
- Éminence collatérale (éperon de Merkel)
- Ergot de Morand (calcar avis)
- Gyrus dentatus
- Ruban de l'uncus (bandelette de Giacomini)
- Insula de Reil — **reconstruit** en partie : le lobe de l'insula, d'un seul tenant

### Citées en passant, non retenues dans le chapitre

- Mésencéphale : Mésencéphale
- Artères striées : Branches striées latérales proximales, Branches striées latérales distales (branches striées latérales de l'artère cérébrale moyenne ; voir ambiguïtés)
- Canal épendymaire : Canal central (seule sa partie médullaire existe)
- Sillon collatéral : Scissure collatérale
- Scissure calcarine : Sillon calcarin
- 5e circonvolution temporale : Gyrus parahippocampique

## Cours 7 · Anatomie interne du cerveau en coupes

Titre dans la synthèse : « Cours 7: Anatomie interne du cerveau en coupes », pages 78-88.

### Dans le chapitre

| Terme du cours | Structure de l'atlas | Nom anglais | Couche |
|---|---|---|---|
| Ventricule latéral : corne frontale, corps, atrium, corne temporale, corne occipitale (les cornes ne sont pas distinguées) | Ventricule latéral | Lateral ventricle | Système nerveux et organes des sens |
| 3e ventricule (V3) | Troisième ventricule | Third ventricle | Système nerveux et organes des sens |
| 4e ventricule | Quatrième ventricule | Fourth ventricle | Système nerveux et organes des sens |
| Plexus choroïdes | Plexus choroïde | Choroid plexus | Système nerveux et organes des sens |
| F1 (et gyrus droit) | Gyrus frontal supérieur | Superior frontal gyrus | Système nerveux et organes des sens |
| 〃 | Gyrus droit (gyrus rectus) | Straight gyrus (Gyrus rectus) | Système nerveux et organes des sens |
| F2 | Gyrus frontal moyen | Middle frontal gyrus | Système nerveux et organes des sens |
| F3 | Partie operculaire du gyrus frontal inférieur | Opercular part of inferior frontal gyrus | Système nerveux et organes des sens |
| 〃 | Partie triangulaire du gyrus frontal inférieur | Triangular part of inferior frontal gyrus | Système nerveux et organes des sens |
| 〃 | Partie orbitaire du gyrus frontal inférieur | Orbital part of  inferior frontal gyrus | Système nerveux et organes des sens |
| F4 (circonvolution précentrale) | Gyrus précentral | Precentral gyrus | Système nerveux et organes des sens |
| Sillon central de Rolando | Sillon central | Central sulcus | Système nerveux et organes des sens |
| Circonvolution du cingulum | Gyrus du cingulum (partie moyenne antérieure) | Cingulate gyrus and sulcus (Middle anterior part) | Système nerveux et organes des sens |
| 〃 | Gyrus du cingulum (partie moyenne postérieure) | Cingulate gyrus and sulcus (Middle posterior part) | Système nerveux et organes des sens |
| 〃 | Gyrus du cingulum (partie postérieure dorsale) | Cingulate gyrus and sulcus (Posterior dorsal part) | Système nerveux et organes des sens |
| 〃 | Gyrus du cingulum (partie postéro-ventrale) | Cingulate gyrus (Posteroventral part*) | Système nerveux et organes des sens |
| Sillon du cingulum (seule sa partie marginale est un maillage à part) | Sillon du cingulum (partie marginale) | Cingulate sulcus (Marginal part*) | Système nerveux et organes des sens |
| Scissure latérale de Sylvius | Scissure latérale (de Sylvius), branche postérieure | Lat_Fis-post | Système nerveux et organes des sens |
| Sillon circonférentiel de Reil | Sillon circulaire de l'insula | Circular sulcus of insula | Système nerveux et organes des sens |
| Planum temporal | Planum temporal | Temporal plane | Système nerveux et organes des sens |
| T1, T2, T3 | Gyrus temporal supérieur (partie latérale) | Superior temporal gyrus (Lateral part) | Système nerveux et organes des sens |
| 〃 | Gyrus temporal moyen | Middle temporal gyrus | Système nerveux et organes des sens |
| 〃 | Gyrus temporal inférieur | Inferior temporal gyrus | Système nerveux et organes des sens |
| T4 | Gyrus occipitotemporal latéral | Lateral occipitotemporal gyrus | Système nerveux et organes des sens |
| T5 | Gyrus parahippocampique | Medial occipitotemporal gyrus (Parahippocampal*) | Système nerveux et organes des sens |
| Sillon collatéral | Scissure collatérale | Collateral sulcus | Système nerveux et organes des sens |
| O1, O2, O3 | Gyri occipitaux supérieurs | Superior occipital gyri | Système nerveux et organes des sens |
| 〃 | Gyrus occipital moyen | Lateral occipital gyrus (Middle occipital gyrus*) | Système nerveux et organes des sens |
| 〃 | Gyrus et sillon occipitaux inférieurs | Inferior occipital gyrus and sulcus* | Système nerveux et organes des sens |
| O4, O5 (O4 avec T4 (lobule fusiforme), O5 avec T5 (lobule lingual)) | Gyrus occipitotemporal latéral | Lateral occipitotemporal gyrus | Système nerveux et organes des sens |
| 〃 | Gyrus lingual | Lingual gyrus | Système nerveux et organes des sens |
| O6 (cunéus) | Cuneus | Cuneus | Système nerveux et organes des sens |
| Scissure calcarine | Sillon calcarin | Calcarine sulcus | Système nerveux et organes des sens |
| Pôle occipital | Pôle occipital | Occipital pole | Système nerveux et organes des sens |
| Corps calleux (bec, bulbe) | Corps calleux | Corpus callosum | Système nerveux et organes des sens |
| Fornix (piliers antérieurs, corps, piliers postérieurs) | Fornix | Fornix | Système nerveux et organes des sens |
| Septum pellucidum | Septum pellucidum | Septum pellucidum | Système nerveux et organes des sens |
| Commissure blanche antérieure (CBA) | Commissure antérieure | Anterior commissure | Système nerveux et organes des sens |
| Commissure blanche postérieure (CBP) | Commissure postérieure | Posterior commissure | Système nerveux et organes des sens |
| Nerf olfactif (I) | Nerf olfactif (I) | Olfactory nerve (I) | Système nerveux et organes des sens |
| Nerf optique (II) (le cours désigne aussi ainsi la bandelette optique) | Nerf optique (II) | Optic nerve (II) | Système nerveux et organes des sens |
| Corps mamillaires et leurs noyaux | Corps mamillaire | Mamillary body | Système nerveux et organes des sens |
| Noyau amygdalien (noyaux antérieur, cortico-médial, baso-latéral) (ses noyaux ne sont pas distingués) | Corps amygdaloïde | Amygdaloid body | Système nerveux et organes des sens |
| Noyau caudé (tête, corps, queue) | Noyau caudé | Caudate nucleus | Système nerveux et organes des sens |
| Noyau lenticulaire | Noyau lenticulaire (groupe : putamen, globe pâle externe, globe pâle interne) | Lentiform nucleus | Système nerveux et organes des sens |
| Putamen | Putamen | Putamen | Système nerveux et organes des sens |
| Globe pâle (interne et externe) | Globe pâle externe, globe pâle interne | External / Internal segment of globus pallidus | Système nerveux et organes des sens |
| Strie terminale | Strie terminale | Stria terminalis | Système nerveux et organes des sens |
| Thalamus | Thalamus | Thalamus | Système nerveux et organes des sens |
| Hypothalamus et ses noyaux (latéral, arqué, du tuber, de l'infundibulum) (les noyaux ne sont pas distingués) | Hypothalamus | Hypothalamus | Système nerveux et organes des sens |
| Habenula | Habenula | Habenula | Système nerveux et organes des sens |
| Stries habénulaires et médullaires (ténias du thalamus) (seule la strie médullaire existe) | Strie médullaire thalamique | Stria medullaris thalami | Système nerveux et organes des sens |
| Épiphyse | Glande pinéale | Pineal gland | Viscères |
| Tubercules quadrijumeaux antérieurs et postérieurs | Colliculus supérieur | Superior colliculus | Système nerveux et organes des sens |
| 〃 | Colliculus inférieur | Inferior colliculus | Système nerveux et organes des sens |
| Corps géniculés médial et latéral | Corps géniculé médial | Medial geniculate body | Système nerveux et organes des sens |
| 〃 | Corps géniculé latéral | Lateral geniculate body | Système nerveux et organes des sens |
| Noyau rouge | Noyau rouge | Red nucleus | Système nerveux et organes des sens |
| Pied du mésencéphale | Base du pédoncule | Base of peduncle | Système nerveux et organes des sens |
| Corne d'Ammon | Hippocampe | Hippocampus | Système nerveux et organes des sens |
| Substance blanche cérébrale | Substance blanche du télencéphale | White matter of telencephalon | Système nerveux et organes des sens |

### Absents du modèle

- FIV de Monro, récessus du V3, vulve du V3 (triangle de Schwalbe), sillon hypothalamique de Monro, adhésion interthalamique — **reconstruit** en partie : adhésion interthalamique
- Ventricule de la cloison
- Insula de Reil — **reconstruit** en partie : le lobe de l'insula, d'un seul tenant
- Sillon de l'hippocampe
- Uncus (crochet)
- Fissure longitudinale (FLC), fissure transversale (FTC)
- Forceps mineur, forceps majeur, corne du corps calleux, tapetum — **reconstruit**
- Fimbria de l'hippocampe
- Tuber cinereum
- Claustrum (avant-mur) — **reconstruit**
- Lames médullaires, noyau intralaminaire — **reconstruit** en partie : noyau intralaminaire
- Commissure interhabénulaire — **reconstruit**
- Bras des collicules — **reconstruit** en partie : bras du colliculus inférieur
- Zona incerta, noyau subthalamique de Luys — **reconstruit**
- Substance noire (locus niger) — **reconstruit**
- Éminence collatérale, ergot de Morand (calcar avis)
- Gyrus dentatus, nerfs de Lancisi, ruban de l'uncus (bandelette de Giacomini) — **reconstruit** en partie : gyrus denté et stries longitudinales
- Capsule interne (bras antérieur, genou, bras postérieur, segments rétro- et infra-lenticulaires) — **reconstruit** en partie : les deux bras et le genou
- Capsule externe, capsule extrême, fibres putamino-caudées — **reconstruit** en partie : les deux capsules
- Faisceau pyramidal : fibres cortico-pontiques, faisceau géniculé, faisceau cortico-spinal (dans le cerveau ; seule la partie médullaire du faisceau cortico-spinal existe (cours 9)) — **reconstruit** en partie : un faisceau d'un seul tenant, du cortex au bulbe
- Fibres cortico-rubriques, cortico-thalamiques
- Radiations thalamiques antérieure et supérieure, radiation olfactive, auditive (d'Arnold), optique (de Gratiolet), pulvinarienne — **reconstruit** en partie : antérieure, supérieure, optique, auditive
- Faisceau mamillo-thalamique de Vicq d'Azyr, faisceau médian du télencéphale — **reconstruit** en partie : faisceau mamillo-thalamique
- Faisceaux du cingulum, unciné, longitudinal supérieur (FLS), longitudinal inférieur (FLI), occipito-frontal (FOF) — **reconstruit**
- Veine thalamo-striée, veine du plexus choroïde, veine cérébrale interne — **reconstruit**
- Veine de Galien (grande veine du cerveau) — **reconstruit**
- Artères striées antérieures — **reconstruit**
- Artère choroïdienne antérieure — **reconstruit**

### Citées en passant, non retenues dans le chapitre

- Territoires des artères cérébrales moyenne, antérieure et postérieure : Artère cérébrale moyenne (Segment M1), Artère cérébrale antérieure, Artère cérébrale postérieure (décrites au cours 8 (1))
- Artères striées médiales et latérales : Branches striées latérales proximales, Branches striées latérales distales (voir ambiguïtés)
- Tente du cervelet : Tente du cervelet

## Cours 8 (1) · La vascularisation du cerveau

Titre dans la synthèse : « Cours 8 (1): La Vascularisation du cerveau », pages 89-96.

### Dans le chapitre

| Terme du cours | Structure de l'atlas | Nom anglais | Couche |
|---|---|---|---|
| Artère carotide interne (Ci) | Artère carotide interne | Internal carotid artery | Artères |
| Artère cérébrale moyenne (ACM, artère sylvienne) (segments M1, M2 (branches insulaires) et M3) | Artère cérébrale moyenne (Segment M1) | Middle cerebral artery (M1-segment) | Artères |
| 〃 | Branches insulaires de l'artère cérébrale moyenne (M2) | Insular branches of middle cerebral artery (M2) | Artères |
| 〃 | Branches insulaires de l'artère cérébrale moyenne (M2) | Insular branches of middle cerebral artery (M2-segment) | Artères |
| 〃 | Artère cérébrale moyenne (Segment M3) | Middle cerebral artery (M3-segment) | Artères |
| 〃 | Artère cérébrale moyenne (Segment M3) | Middle cerebral artery (M3 segment) | Artères |
| Artère cérébrale antérieure (ACA) | Artère cérébrale antérieure | Anterior cerebral artery | Artères |
| Artère communicante antérieure (ACoA) | Artère communicante antérieure | Anterior communicating artery | Artères |
| Tronc basilaire (AB) | Artère basilaire | Basilar artery | Artères |
| Artères vertébrales | Artère vertébrale | Vertebral artery | Artères |
| Artère cérébrale postérieure (ACP) | Artère cérébrale postérieure | Posterior cerebral artery | Artères |
| Artère communicante postérieure (ACoP) | Artère communicante postérieure | Posterior communicating artery | Artères |
| Artères striées médiales (SM) et latérales (SL) de l'ACM (branches striées latérales proximales et distales ; voir ambiguïtés) | Branches striées latérales proximales | Proximal lateral striate branches | Artères |
| 〃 | Branches striées latérales distales | Distal lateral striate branches | Artères |
| Artère fronto-basale latérale (AFBL) | Artère fronto-basale latérale | Lateral frontobasal artery | Artères |
| Artère préfrontale (APF) | Artère préfrontale | Prefrontal artery | Artères |
| Artère précentrale (APC) (artère du sillon précentral) | Artère du sillon précentral | Artery of precentral sulcus | Artères |
| Artère centrale (AC) (artère du sillon central) | Artère du sillon central | Artery of central sulcus | Artères |
| Artère postcentrale (APostC) | Branche artérielle postcentrale | Postcentral arterial branch | Artères |
| Artères pariétales supérieure et inférieure (trois maillages ; la correspondance une à une est incertaine) | Branches pariétales de l'artère cérébrale moyenne | Parietal branches of middle cerebral artery | Artères |
| 〃 | Artère pariétale postérieure | Posterior parietal artery | Artères |
| 〃 | Branche du gyrus angulaire | Branch to angular gyrus | Artères |
| Artère temporale antérieure (TA) | Branche temporale antérieure | Anterior temporal branch | Artères |
| Artère temporale moyenne (TM) (le maillage « branches temporales de l'ACM » est entre l'antérieure et la postérieure) | Branches temporales de l'artère cérébrale moyenne | Temporal branches of middle cerebral artery | Artères |
| Artère temporale postérieure (ATP) | Branche temporale postérieure | Posterior temporal branch | Artères |
| Artère péricalleuse | Artère péricalleuse | Pericallosal artery | Artères |
| Artère cingulaire (artère calloso-marginale) | Artère callosomarginale | Callosomarginal artery | Artères |
| Artère fronto-basale médiale (AFBM) | Branches orbitofrontales de l'artère cérébrale antérieure | Orbitofrontal branches of anterior cerebral artery | Artères |
| Artères médio-frontales antérieure, intermédiaire et postérieure (un seul maillage) | Branches frontales de l'artère callosomarginale | Frontal branches of callosomarginal artery | Artères |
| Branche médiale de l'ACP (artère occipitale médiale) | Artère occipitale médiale | Medial occipital artery | Artères |
| Branche latérale de l'ACP (artère occipitale latérale) | Artère occipitale latérale | Lateral occipital artery | Artères |
| Artère pariéto-occipitale (APO) | Artère pariéto-occipitale | Parieto-occipital artery | Artères |
| Sinus sagittal supérieur (SSS) | Sinus sagittal supérieur | Superior sagittal sinus | Veines |
| Sinus sagittal inférieur (SSI) | Sinus sagittal inférieur | Inferior sagittal sinus | Veines |
| Sinus droit (SD) | Sinus droit | Straight sinus | Veines |
| Sinus latéral (SL) | Sinus transverse | Transverse sinus | Veines |
| Sinus sigmoïde (SS) | Sinus sigmoïde | Sigmoid sinus | Veines |
| Veine jugulaire interne (VJI) | Veine jugulaire interne | Internal jugular vein | Veines |
| Sinus pétreux supérieur (SPS) et inférieur (SPI) | Sinus pétreux supérieur | Superior petrosal sinus | Veines |
| 〃 | Sinus pétreux inférieur | Inferior petrosal sinus | Veines |
| Confluent des sinus (torcular, pressoir d'Hérophile) (repère sur le sinus transverse droit) | Confluence des sinus | Confluence of sinuses | repère sur Sinus transverse |

### Absents du modèle

- Artère choroïdienne antérieure — **reconstruit**
- Artères striées antérieures (SA), artère de Heubner — **reconstruit**
- Artères striées postérieures (SP) — **reconstruit**
- Artère de la lame terminale
- Artère de l'uncus
- Artère du lobule quadrangulaire (précunéus)
- Artère du lobule paracentral (ALPC)
- Artère calcarine
- Artère temporo-occipitale (ATO) de l'ACP (le modèle a une « Temporo-occipital branch », branche de l'ACM dans la TA ; non rattachée)
- Artères temporales antérieure, moyenne, postérieure de l'ACP
- Artère inférieure du corps calleux
- Veines des circonvolutions, veines rolandiques (centrale, précentrale, préfrontale, postcentrale, pariétale, occipitale)
- Veines centrales (striées), veine choroïdienne — **reconstruit** en partie : veine choroïdienne
- Veine cérébrale interne, grande veine de Galien — **reconstruit**
- Veine sylvienne (veine cérébrale moyenne)
- Veines de Trolard et de Labbé
- Veine basale de Rosenthal, veines cérébrales antérieures, veine communicante antérieure — **reconstruit** en partie : veine basale
- Veines pédonculaires et colliculaires
- Polygone veineux de Trolard (aucune des veines qui le forment n'existe)
- Veines émissaires
- Tuber cinereum, espace perforé postérieur, uncus, capsule interne, limen de l'insula — **reconstruit** en partie : capsule interne

### Citées en passant, non retenues dans le chapitre

- Pont, pédoncules cérébraux, corps mamillaires, chiasma et bandelettes optiques : Pont, Base du pédoncule, Corps mamillaire, Chiasma optique, Tractus optique (repères du polygone ; non retenus pour ne charger que les vaisseaux)
- Thalamus, noyau caudé, noyau lenticulaire, putamen, globe pâle, noyau amygdalien : Thalamus, Noyau caudé, Noyau lenticulaire, Putamen, Globe pâle externe et interne, Corps amygdaloïde (territoires des artères striées)

## Cours 8 (2) · L'étage infratentoriel

Titre dans la synthèse : « Cours 8 (2): L'étage infratentoriel », pages 97-101.

### Dans le chapitre

| Terme du cours | Structure de l'atlas | Nom anglais | Couche |
|---|---|---|---|
| Os occipital | Os occipital | Occipital bone | Squelette |
| POE | Protubérance occipitale externe | External occipital protuberance | repère sur Os occipital |
| Écaille de l'os occipital | Écaille de l'os occipital | Squamous part of occipital bone | repère sur Os occipital |
| Foramen magnum | Foramen magnum | Foramen magnum | repère sur Os occipital |
| Os temporal | Os temporal | Temporal bone | Squelette |
| Rocher de l'os temporal (faces antérieure et postérieure) | Partie pétreuse de l'os temporal | Petrous part of temporal bone | repère sur Os temporal |
| 〃 | Surface antérieure de la partie pétreuse | Anterior surface of petrous part | repère sur Os temporal |
| 〃 | Surface postérieure de la partie pétreuse | Posterior surface of petrous part | repère sur Os temporal |
| Éminence arquée | Éminence arquée | Arcuate eminence | repère sur Os temporal |
| Os sphénoïde | Os sphénoïde | Sphenoid bone | Squelette |
| Dos de la selle turcique | Dos de la selle | Dorsum sellae | repère sur Os sphénoïde |
| Petites ailes du sphénoïde | Petite aile de l'os sphénoïde | Lesser wing | repère sur Os sphénoïde |
| Processus clinoïdes antérieurs | Processus clinoïde antérieur | Anterior clinoid process | repère sur Os sphénoïde |
| Tubercule de la selle turcique | Tubercule de la selle | Tuberculum sellae | repère sur Os sphénoïde |
| Épine intrajugulaire (processus intrajugulaire de l'os occipital) | Processus intrajugulaire de l'os occipital | Intrajugular process of occipital bone | repère sur Os occipital |
| Tente du cervelet (petite et grande circonférences) | Tente du cervelet | Tentorium cerebelli | Système nerveux et organes des sens |
| Faux du cerveau | Faux du cerveau | Falx cerebri | Système nerveux et organes des sens |
| Sinus sagittal inférieur | Sinus sagittal inférieur | Inferior sagittal sinus | Veines |
| Sinus sagittal supérieur | Sinus sagittal supérieur | Superior sagittal sinus | Veines |
| Sinus droit | Sinus droit | Straight sinus | Veines |
| Sinus latéral (sinus transverse) | Sinus transverse | Transverse sinus | Veines |
| Sinus pétreux supérieur | Sinus pétreux supérieur | Superior petrosal sinus | Veines |
| Sinus pétreux inférieur | Sinus pétreux inférieur | Inferior petrosal sinus | Veines |
| Sinus sigmoïde | Sinus sigmoïde | Sigmoid sinus | Veines |
| Veine jugulaire interne (et son golfe) (le golfe n'est pas distingué) | Veine jugulaire interne | Internal jugular vein | Veines |
| Tronc cérébral : mésencéphale, pont, moelle allongée | Mésencéphale | Midbrain | Système nerveux et organes des sens |
| 〃 | Pont | Pons | Système nerveux et organes des sens |
| 〃 | Moelle allongée | Medulla oblongata | Système nerveux et organes des sens |
| Pédoncules cérébelleux supérieurs | Pédoncule cérébelleux supérieur | Superior cerebellar peduncle | Système nerveux et organes des sens |
| Espace inter-pédonculaire (d'où sortent les fibres du nerf III) | Fosse interpédonculaire | Interpeduncular fossa | Système nerveux et organes des sens |
| Nerf III | Nerf oculomoteur (III) | Oculomotor nerve (III) | Système nerveux et organes des sens |
| Nerf IV | Nerf trochléaire (IV) | Trochlear nerve (IV) | Système nerveux et organes des sens |
| Nerf V et sa racine motrice | Nerf trijumeau (V) | Trigeminal nerve (V) | Système nerveux et organes des sens |
| 〃 | Racine motrice du nerf trijumeau | Motor root of trigeminal nerve | Système nerveux et organes des sens |
| 〃 | Racine sensitive du nerf trijumeau | Sensory root of trigeminal nerve | Système nerveux et organes des sens |
| Nerf VI | Nerf abducens (VI) | Abducens nerve (VI) | Système nerveux et organes des sens |
| Nerf VII (facial) | Nerf facial (VII) | Facial nerve (VII) | Système nerveux et organes des sens |
| Nerf VIII : nerf cochléaire | Nerf vestibulocochléaire (VIII) | Vestibulocochlear nerve (VIII) | Système nerveux et organes des sens |
| 〃 | Nerf cochléaire | Cochlear nerve | Système nerveux et organes des sens |
| Nerf VIII : nerfs vestibulaires supérieur (utriculo-ampullaire) et inférieur (sacculaire) (un seul nerf vestibulaire) | Nerf vestibulaire | Vestibular nerve | Système nerveux et organes des sens |
| Nerf IX (glossopharyngien) | Nerf glossopharyngien (IX) | Glossopharyngeal nerve (IX) | Système nerveux et organes des sens |
| Nerf X (vague) | Nerf vague (X) | Vagus nerve (X) | Système nerveux et organes des sens |
| Nerf XI (accessoire) | Nerf accessoire (XI) | Accessory nerve (XI) | Système nerveux et organes des sens |
| Nerf XII (hypoglosse) | Nerf hypoglosse (XII) | Hypoglossal nerve (XII) | Système nerveux et organes des sens |
| Tronc basilaire | Artère basilaire | Basilar artery | Artères |
| Artère cérébrale postérieure | Artère cérébrale postérieure | Posterior cerebral artery | Artères |
| Artère communicante postérieure | Artère communicante postérieure | Posterior communicating artery | Artères |
| Carotide interne | Artère carotide interne | Internal carotid artery | Artères |
| Artère pharyngienne ascendante | Artère pharyngienne ascendante | Ascending pharyngeal artery | Artères |

### Absents du modèle

- Incisure tentorielle de Pacchioni
- Diaphragme de la selle turcique
- Cavum trigéminal de Meckel
- Ligament intrajugulaire
- Veine pétreuse de Dandy
- Pédoncules cérébelleux inférieurs — **reconstruit**
- Valvule de Vieussens
- Fissure transverse de Bichat
- Rameau méningé du nerf IV
- Ganglion trigéminal
- Nerf intermédiaire (« nerf accessoire XIII de Drivelet »)
- Nerf ampullaire postérieur
- Rameau méningé postérieur du nerf vague
- Racines médullaire et spinale du nerf XI
- Aqueduc du vestibule (canal et sac endolymphatiques)
- Artère auditive interne
- Artère méningée postérieure
- Fascia nucal, fascia temporal superficiel
- Tuber cinereum
- Reliefs osseux non étiquetés (l'os existe, pas le repère) :
  - Fossette trigéminale
  - Conduit auditif interne : méat et pore acoustiques internes, crête falciforme, crible spiroïde, foramen singulare
  - Foramen jugulaire, sillon du sinus sigmoïde
  - Orifice de l'aqueduc du vestibule

### Citées en passant, non retenues dans le chapitre

- Sinus caverneux : Sinus caverneux
- Cervelet, vermis cérébelleux : Culmen, Déclive, Tuber vermis, Pyramide du vermis, Uvule du vermis (décrits au cours 10)
- Nerfs I et II (tableau) : Nerf olfactif (I), Nerf optique (II)
- Noyaux des nerfs crâniens (tableau p. 101) : Noyau du nerf oculomoteur, Noyau accessoire du nerf oculomoteur, Noyau du nerf trochléaire, Noyau du nerf abducens, Noyau moteur du nerf facial, Noyau salivaire supérieur, Noyau cochléaire antérieur, Noyau cochléaire postérieur, Noyaux vestibulaires, Noyau ambigu, Noyau salivaire inférieur, Noyau postérieur du nerf vague, Noyau du nerf accessoire, Noyau du nerf hypoglosse (décrits au cours 9)
- Artères cérébrales antérieure et moyenne : Artère cérébrale antérieure, Artère cérébrale moyenne (Segment M1) (décrites au cours 8 (1))
- Muscles de la nuque : trapèze, splénius, semi-épineux : Partie descendante du trapèze, Muscle splénius de la tête (le semi-épineux de la tête n'existe pas ; système musculaire non chargé)
- Aponévrose cervicale superficielle : Lame superficielle du fascia cervical
- Hypophyse : Adénohypophyse, Neurohypophyse

## Cours 9 · L'anatomie interne du tronc cérébral

Titre dans la synthèse : « Description du tronc cérébral en vue antérieure (p. 102-105, sans numéro de cours) et Cours 9: L'anatomie interne du tronc cérébral (p. 106-117) », pages 102-117.

### Dans le chapitre

| Terme du cours | Structure de l'atlas | Nom anglais | Couche |
|---|---|---|---|
| Mésencéphale | Mésencéphale | Midbrain | Système nerveux et organes des sens |
| Pédoncules cérébraux (pied du mésencéphale) | Base du pédoncule | Base of peduncle | Système nerveux et organes des sens |
| Espace interpédonculaire | Fosse interpédonculaire | Interpeduncular fossa | Système nerveux et organes des sens |
| Pont (protubérance annulaire, pont de Varole) | Pont | Pons | Système nerveux et organes des sens |
| Pied du pont (partie basilaire du pont) | Partie basilaire du pont | Basilar part of pons | repère sur Pont |
| Tegmentum du pont | Tegmentum du pont | Tegmentum of pons | repère sur Pont |
| Moelle allongée | Moelle allongée | Medulla oblongata | Système nerveux et organes des sens |
| Fissure médiane antérieure | Fissure médiane antérieure de la moelle allongée | Anterior median fissure of medulla oblongata | repère sur Moelle allongée |
| Pyramides | Pyramide de la moelle allongée | Pyramid of medulla oblongata | Système nerveux et organes des sens |
| Olives bulbaires | Olive | Olive | Système nerveux et organes des sens |
| Sillon rétro-olivaire | Sillon rétro-olivaire | Retro-olivary groove | repère sur Moelle allongée |
| Sillon pré-olivaire (sillon antéro-latéral) | Sillon antérolatéral de la moelle allongée | Anterolateral sulcus of medulla oblongata | repère sur Moelle allongée |
| Tubercule cendré (tubercule trigéminal) | Tubercule trigéminal | Trigeminal tubercle | repère sur Moelle allongée |
| Flocculus | Flocculus | Flocculus | Système nerveux et organes des sens |
| Amygdale cérébelleuse | Tonsille du cervelet | Tonsil of cerebellum | Système nerveux et organes des sens |
| Nerf III | Nerf oculomoteur (III) | Oculomotor nerve (III) | Système nerveux et organes des sens |
| Nerf IV | Nerf trochléaire (IV) | Trochlear nerve (IV) | Système nerveux et organes des sens |
| Nerf V : petite racine motrice, grosse racine sensitive | Nerf trijumeau (V) | Trigeminal nerve (V) | Système nerveux et organes des sens |
| 〃 | Racine motrice du nerf trijumeau | Motor root of trigeminal nerve | Système nerveux et organes des sens |
| 〃 | Racine sensitive du nerf trijumeau | Sensory root of trigeminal nerve | Système nerveux et organes des sens |
| Nerf VI | Nerf abducens (VI) | Abducens nerve (VI) | Système nerveux et organes des sens |
| Nerf VII | Nerf facial (VII) | Facial nerve (VII) | Système nerveux et organes des sens |
| Nerf VIII (vestibulaire et cochléaire) | Nerf vestibulocochléaire (VIII) | Vestibulocochlear nerve (VIII) | Système nerveux et organes des sens |
| 〃 | Nerf vestibulaire | Vestibular nerve | Système nerveux et organes des sens |
| 〃 | Nerf cochléaire | Cochlear nerve | Système nerveux et organes des sens |
| Nerf IX | Nerf glossopharyngien (IX) | Glossopharyngeal nerve (IX) | Système nerveux et organes des sens |
| Nerf X | Nerf vague (X) | Vagus nerve (X) | Système nerveux et organes des sens |
| Nerf XI (accessoire ou spinal) | Nerf accessoire (XI) | Accessory nerve (XI) | Système nerveux et organes des sens |
| Nerf XII | Nerf hypoglosse (XII) | Hypoglossal nerve (XII) | Système nerveux et organes des sens |
| Artères vertébrales | Artère vertébrale | Vertebral artery | Artères |
| Tronc basilaire | Artère basilaire | Basilar artery | Artères |
| Artères cérébrales postérieures | Artère cérébrale postérieure | Posterior cerebral artery | Artères |
| Artères communicantes postérieures | Artère communicante postérieure | Posterior communicating artery | Artères |
| Artère cérébelleuse inférieure (artère cérébelleuse inféro-postérieure) | Artère cérébelleuse inféropostérieure | Posterior inferior cerebellar artery | Artères |
| Artère cérébelleuse moyenne (artère cérébelleuse inféro-antérieure) | Artère cérébelleuse inféro-antérieure | Anterior inferior cerebellar artery | Artères |
| Artère cérébelleuse supérieure | Artère cérébelleuse supérieure | Superior cerebellar artery | Artères |
| Artères « équivalentes des artères striées » de la face antérieure du tronc cérébral (branches pontines du tronc basilaire ; voir ambiguïtés) | Branches pontines médiales de l'artère basilaire | Medial pontine branches of basilar artery | Artères |
| 〃 | Branches pontines latérales de l'artère basilaire | Lateral pontine branches of basilar artery | Artères |
| Fosse rhomboïde (cavité du V4) | Quatrième ventricule | Fourth ventricle | Système nerveux et organes des sens |
| Collicules (tubercules quadrijumeaux) supérieurs et inférieurs | Colliculus supérieur | Superior colliculus | Système nerveux et organes des sens |
| 〃 | Colliculus inférieur | Inferior colliculus | Système nerveux et organes des sens |
| Corps géniculés (genouillés) latéral et médial | Corps géniculé latéral | Lateral geniculate body | Système nerveux et organes des sens |
| 〃 | Corps géniculé médial | Medial geniculate body | Système nerveux et organes des sens |
| Pédoncules cérébelleux supérieurs | Pédoncule cérébelleux supérieur | Superior cerebellar peduncle | Système nerveux et organes des sens |
| Tubercule gracile | Tubercule gracile | Gracile tubercle | repère sur Moelle allongée |
| Tubercule cunéiforme | Tubercule cunéiforme | Cuneate tubercle | repère sur Moelle allongée |
| Noyau du nerf III | Noyau du nerf oculomoteur | Nucleus of oculomotor nerve | Système nerveux et organes des sens |
| Noyau d'Edinger-Westphal (noyau accessoire du nerf oculomoteur) | Noyau accessoire du nerf oculomoteur | Accessory nucleus of oculomotor nerve | Système nerveux et organes des sens |
| Noyau du nerf IV | Noyau du nerf trochléaire | Nucleus of trochlear nerve | Système nerveux et organes des sens |
| Noyau du nerf VI | Noyau du nerf abducens | Nucleus of abducens nerve | Système nerveux et organes des sens |
| Noyaux (supérieur et inférieur) du nerf VII (noyau moteur du nerf facial) | Noyau moteur du nerf facial | Motor nucleus of facial nerve | Système nerveux et organes des sens |
| Noyau salivaire supérieur | Noyau salivaire supérieur | Superior salivatory nucleus | Système nerveux et organes des sens |
| Noyau salivaire inférieur | Noyau salivaire inférieur | Inferior salivatory nucleus | Système nerveux et organes des sens |
| Noyau ambigu | Noyau ambigu | Nucleus ambiguus | Système nerveux et organes des sens |
| Noyau cardio-pneumo-entérique du nerf vague (noyau postérieur du nerf vague) | Noyau postérieur du nerf vague | Posterior nucleus of vagus nerve | Système nerveux et organes des sens |
| Noyau du nerf XII | Noyau du nerf hypoglosse | Nucleus of hypoglossal nerve | Système nerveux et organes des sens |
| Noyaux vestibulaires (supérieur, inférieur, latéral, médial, intermédiaire) (les sous-noyaux ne sont pas distingués) | Noyaux vestibulaires | Vestibular nuclei | Système nerveux et organes des sens |
| Noyau cochléaire ventral (noyau cochléaire antérieur) | Noyau cochléaire antérieur | Anterior cochlear nucleus | Système nerveux et organes des sens |
| Noyau cochléaire dorsal (noyau cochléaire postérieur) | Noyau cochléaire postérieur | Posterior cochlear nucleus | Système nerveux et organes des sens |
| Noyau rouge (paléorubrum, néorubrum) | Noyau rouge | Red nucleus | Système nerveux et organes des sens |
| Aqueduc de Sylvius | Aqueduc du mésencéphale | Aqueduct of midbrain | Système nerveux et organes des sens |
| Moelle épinière : substance blanche (cordons postérieur, latéral, antérieur) | Substance blanche de la moelle épinière | White matter of spinal cord | Système nerveux et organes des sens |
| Corne antérieure | Corne antérieure de la moelle épinière | Anterior horn of spinal cord | Système nerveux et organes des sens |
| Corne postérieure | Corne postérieure de la moelle épinière | Posterior horn of spinal cord | Système nerveux et organes des sens |
| Noyau propre de la tête (de la corne postérieure) | Noyau propre | Nucleus proprius | Système nerveux et organes des sens |
| Canal épendymaire (deux pièces : moelle épinière et partie basse de la moelle allongée) | Canal central | Central canal | Système nerveux et organes des sens |
| 〃 | Canal central | Central canal' | Système nerveux et organes des sens |
| Faisceau gracile, faisceau cunéiforme (partie médullaire) | Faisceau gracile | Gracile fasciculus | Système nerveux et organes des sens |
| 〃 | Faisceau cunéiforme | Cuneate fasciculus | Système nerveux et organes des sens |
| Faisceau pyramidal croisé (CT1) (partie médullaire seulement) | Faisceau corticospinal latéral | Lateral corticospinal tract | Système nerveux et organes des sens |
| 〃 | Tractus corticospinal antérieur | Anterior corticospinal tract | Système nerveux et organes des sens |
| Faisceau spino-cérébelleux postérieur (de Flechsig) (partie médullaire seulement) | Tractus spinocérébelleux postérieur | Posterior spinocerebellar tract | Système nerveux et organes des sens |
| Faisceau spino-cérébelleux antérieur (de Gowers) (partie médullaire seulement) | Tractus spinocérébelleux antérieur | Anterior spinocerebellar tract | Système nerveux et organes des sens |
| Faisceau néo-spino-thalamique (partie médullaire seulement) | Tractus spinothalamique latéral | Lateral spinothalamic tract | Système nerveux et organes des sens |
| Faisceau tectospinal (partie médullaire seulement) | Tractus tectospinal | Tectospinal tract | Système nerveux et organes des sens |
| Faisceau rubrospinal (partie médullaire seulement) | Faisceau rubrospinal | Rubrospinal tract | Système nerveux et organes des sens |
| Faisceaux réticulo-spinaux médial et latéral (partie médullaire seulement) | Tractus réticulospinal médial | Medial reticulospinal tract | Système nerveux et organes des sens |
| 〃 | Tractus réticulospinal latéral | Lateral reticulospinal tract | Système nerveux et organes des sens |
| Fissure médiane antérieure et sillon postéro-latéral de la moelle (seul le sillon postéro-latéral a un repère, sur la moelle allongée) | Sillon postérolatéral de la moelle allongée | Posterolateral sulcus of medulla oblongata | repère sur Moelle allongée |

### Absents du modèle

- Espace perforé postérieur
- Gouttière basilaire
- Fosse trigéminale
- Pédoncule cérébelleux moyen — **reconstruit**
- Décussation des pyramides
- Trou borgne (foramen caecum) du bulbe
- Fossettes supra-olivaire et rétro-olivaire
- Fibres arciformes
- Sillon circonférentiel de Vicq d'Azyr
- Racines supérieure (médullaire) et inférieure (spinale) du XI
- Racines du premier nerf cervical (C1)
- Artère auditive interne, artère de la fossette, artère trigéminale, artère pédonculaire
- Artère de la lame tectale, artères striées postérieures, artères choroïdiennes — **reconstruit** en partie : artères striées postérieures
- Lame tectale, sillon cruciforme
- Bras des collicules — **reconstruit** en partie : bras du colliculus inférieur
- Pulvinar — **reconstruit**
- Pédoncule cérébelleux inférieur (corps restiforme) — **reconstruit**
- Voile médullaire supérieur (valvule de Vieussens) et son frein
- Triangle de Reil, sillon latéral du mésencéphale (isthme du rhombencéphale)
- Obex (verrou)
- Tubercule cunéiforme accessoire
- Plancher du V4 : calamus scriptorius, ailes blanches interne et externe, aile grise, éminence ronde (collicule facial), trigones des nerfs XII et X, stries acoustiques, baguette d'harmonie de Bergmann
- Locus coeruleus
- Toile choroïdienne et plexus choroïdes du V4, foramen de Magendie, orifices de Luschka (le plexus choroïde du modèle est celui des ventricules latéraux et du 3e ventricule)
- Noyau muco-lacrymo-nasal
- Noyau masticateur (moteur principal du trijumeau)
- Noyau principal (sensible) du trijumeau, noyau trigéminal (parties mésencéphalique, pontique, médullaire), tractus spinal du nerf V
- Noyau (du tractus) solitaire, noyau de Nageotte
- Noyaux gracile, cunéiforme, cunéiforme accessoire
- Noyau olivaire principal, noyaux olivaires accessoires médial et dorsal (le modèle n'a qu'une pièce « Olive »)
- Noyaux du pont
- Noyau du corps trapézoïde
- Substance noire (locus niger de Soemmering) — **reconstruit**
- Substance grise périaqueducale
- Formations réticulées médiale et latérale
- Faisceau pyramidal : fibres cortico-nucléaires, cortico-spinales, cortico-pontiques (dans le tronc cérébral ; voir la partie médullaire plus bas) — **reconstruit** en partie : un faisceau d'un seul tenant, du cortex au bulbe
- Ruban de Reil médian (RRM) et latéral (RRL), voie quinto-thalamique
- Faisceaux longitudinal postérieur (FLP), longitudinal dorsal (de Schütz), central de la calotte (FCC)
- Faisceau olivo-spinal
- Décussations (pyramides, voies sensitives, PCM, voies auditives, PCS de Wernekink, tectospinale de Meynert, rubrospinale de Forel)
- Substance gélatineuse de Rolando, commissure grise
- Tuber cinereum
- Capsule interne — **reconstruit**

### Citées en passant, non retenues dans le chapitre

- Épiphyse, habénula : Glande pinéale, Habenula
- Vermis cérébelleux (saillie dans le V4) : Nodule du vermis, Uvule du vermis (décrit au cours 10)
- Corps mamillaires : Corps mamillaire
- Substance blanche cérébrale : Substance blanche du télencéphale

## Cours 10 · Description du cervelet

Titre dans la synthèse : « Cours 10: Description du cervelet », pages 118-130.

### Dans le chapitre

| Terme du cours | Structure de l'atlas | Nom anglais | Couche |
|---|---|---|---|
| Lingula | Lingula du cervelet | Lingula of cerebellum | Système nerveux et organes des sens |
| Lobule central | Lobule central | Central lobule | Système nerveux et organes des sens |
| Aile du lobule central | Aile du lobule central | Wing of central lobule | Système nerveux et organes des sens |
| Culmen | Culmen | Culmen | Système nerveux et organes des sens |
| Lobule quadrangulaire antérieur | Lobule quadrangulaire antérieur | Anterior quadrangular lobule | Système nerveux et organes des sens |
| Déclive | Déclive | Declive | Système nerveux et organes des sens |
| Lobule quadrangulaire postérieur | Lobule quadrangulaire postérieur | Posterior quadrangular lobule | Système nerveux et organes des sens |
| Folium | Folium vermis | Folium of vermis | Système nerveux et organes des sens |
| Lobule semi-lunaire supérieur | Lobule semilunaire supérieur | Superior semilunar lobule | Système nerveux et organes des sens |
| Tuber | Tuber vermis | Tuber of vermis | Système nerveux et organes des sens |
| Lobule semi-lunaire inférieur | Lobule semilunaire inférieur | Inferior semilunar lobule | Système nerveux et organes des sens |
| Lobule grêle | Lobule gracile | Gracile lobule | Système nerveux et organes des sens |
| Pyramide (du vermis) | Pyramide du vermis | Pyramis of vermis | Système nerveux et organes des sens |
| Lobules digastriques antérieur et postérieur (un seul maillage pour les deux) | Lobule biventral | Biventral lobule | Système nerveux et organes des sens |
| Uvule cérébelleuse | Uvule du vermis | Uvula of vermis | Système nerveux et organes des sens |
| Amygdale cérébelleuse | Tonsille du cervelet | Tonsil of cerebellum | Système nerveux et organes des sens |
| Nodule | Nodule du vermis | Nodule of vermis | Système nerveux et organes des sens |
| Flocculus (et son pédoncule) | Flocculus | Flocculus | Système nerveux et organes des sens |
| 〃 | Pédoncule du flocculus | Peduncle of flocculus | Système nerveux et organes des sens |
| Pédoncule cérébelleux supérieur | Pédoncule cérébelleux supérieur | Superior cerebellar peduncle | Système nerveux et organes des sens |
| Mésencéphale, pont, moelle allongée | Mésencéphale | Midbrain | Système nerveux et organes des sens |
| 〃 | Pont | Pons | Système nerveux et organes des sens |
| 〃 | Moelle allongée | Medulla oblongata | Système nerveux et organes des sens |
| Tubercules quadrijumeaux antérieurs et postérieurs | Colliculus supérieur | Superior colliculus | Système nerveux et organes des sens |
| 〃 | Colliculus inférieur | Inferior colliculus | Système nerveux et organes des sens |
| Pédoncule cérébral | Base du pédoncule | Base of peduncle | Système nerveux et organes des sens |
| Pyramide (faisceau pyramidal) | Pyramide de la moelle allongée | Pyramid of medulla oblongata | Système nerveux et organes des sens |
| Olive | Olive | Olive | Système nerveux et organes des sens |
| Partie basilaire du pont | Partie basilaire du pont | Basilar part of pons | repère sur Pont |
| Noyau rouge | Noyau rouge | Red nucleus | Système nerveux et organes des sens |
| 4e ventricule (fosse rhomboïde) | Quatrième ventricule | Fourth ventricle | Système nerveux et organes des sens |
| Aqueduc de Sylvius | Aqueduc du mésencéphale | Aqueduct of midbrain | Système nerveux et organes des sens |
| Canal épendymaire (partie médullaire seulement) | Canal central | Central canal' | Système nerveux et organes des sens |
| Espace inter-pédonculaire (d'où sortent les fibres du nerf III) | Fosse interpédonculaire | Interpeduncular fossa | Système nerveux et organes des sens |
| Nerf III | Nerf oculomoteur (III) | Oculomotor nerve (III) | Système nerveux et organes des sens |
| Nerf IV | Nerf trochléaire (IV) | Trochlear nerve (IV) | Système nerveux et organes des sens |
| Nerf V (racines sensitive et motrice) | Nerf trijumeau (V) | Trigeminal nerve (V) | Système nerveux et organes des sens |
| 〃 | Racine sensitive du nerf trijumeau | Sensory root of trigeminal nerve | Système nerveux et organes des sens |
| 〃 | Racine motrice du nerf trijumeau | Motor root of trigeminal nerve | Système nerveux et organes des sens |
| Nerf VI | Nerf abducens (VI) | Abducens nerve (VI) | Système nerveux et organes des sens |
| Nerf VII | Nerf facial (VII) | Facial nerve (VII) | Système nerveux et organes des sens |
| Nerf VIII (cochléaire et vestibulaire) | Nerf vestibulocochléaire (VIII) | Vestibulocochlear nerve (VIII) | Système nerveux et organes des sens |
| 〃 | Nerf cochléaire | Cochlear nerve | Système nerveux et organes des sens |
| 〃 | Nerf vestibulaire | Vestibular nerve | Système nerveux et organes des sens |
| Nerfs IX et X | Nerf glossopharyngien (IX) | Glossopharyngeal nerve (IX) | Système nerveux et organes des sens |
| 〃 | Nerf vague (X) | Vagus nerve (X) | Système nerveux et organes des sens |
| Nerf XII | Nerf hypoglosse (XII) | Hypoglossal nerve (XII) | Système nerveux et organes des sens |
| Artères vertébrales | Artère vertébrale | Vertebral artery | Artères |
| Tronc basilaire | Artère basilaire | Basilar artery | Artères |
| Branches paramédianes et circonférentielles courtes du tronc basilaire (branches pontines médiales et latérales ; correspondance approximative) | Branches pontines médiales de l'artère basilaire | Medial pontine branches of basilar artery | Artères |
| 〃 | Branches pontines latérales de l'artère basilaire | Lateral pontine branches of basilar artery | Artères |
| Artère cérébelleuse supérieure (branches médiale et latérale) (les branches ne sont pas distinguées) | Artère cérébelleuse supérieure | Superior cerebellar artery | Artères |
| Artère cérébelleuse moyenne (artère cérébelleuse inféro-antérieure) | Artère cérébelleuse inféro-antérieure | Anterior inferior cerebellar artery | Artères |
| Artère cérébelleuse inférieure (PICA) | Artère cérébelleuse inféropostérieure | Posterior inferior cerebellar artery | Artères |
| Artère cérébrale postérieure | Artère cérébrale postérieure | Posterior cerebral artery | Artères |
| Sinus sagittaux supérieur et inférieur | Sinus sagittal supérieur | Superior sagittal sinus | Veines |
| 〃 | Sinus sagittal inférieur | Inferior sagittal sinus | Veines |
| Sinus droit | Sinus droit | Straight sinus | Veines |
| Sinus latéral (transverse) | Sinus transverse | Transverse sinus | Veines |
| Sinus sigmoïde | Sinus sigmoïde | Sigmoid sinus | Veines |
| Sinus pétreux inférieur | Sinus pétreux inférieur | Inferior petrosal sinus | Veines |
| Sinus occipital | Sinus occipital | Occipital sinus | Veines |
| Veine jugulaire interne | Veine jugulaire interne | Internal jugular vein | Veines |
| Torcular (pressoir d'Hérophile, confluent des sinus) (repère sur le sinus transverse droit) | Confluence des sinus | Confluence of sinuses | repère sur Sinus transverse |
| Sinus basilaire (plexus veineux basilaire) | Plexus veineux basilaire | Basilar venous plexus | Veines |
| Tente du cervelet | Tente du cervelet | Tentorium cerebelli | Système nerveux et organes des sens |
| Faux du cerveau | Faux du cerveau | Falx cerebri | Système nerveux et organes des sens |
| POE | Protubérance occipitale externe | External occipital protuberance | repère sur Os occipital |
| Foramen magnum | Foramen magnum | Foramen magnum | repère sur Os occipital |

### Absents du modèle

- Vermis cérébelleux (ensemble) (seuls ses lobules existent)
- Hémisphères cérébelleux (ensemble), angle latéral (seuls leurs lobules existent)
- Frein de la lingula
- Tubercule (du vermis) (aucun segment du vermis ne lui correspond entre tuber et pyramide)
- Sillon circonférentiel de Vicq d'Azir, sillons précentral, postcentral, transverse supérieur, circonférentiel supérieur
- Incisures antérieure et postérieure du cervelet
- Pédoncules cérébelleux moyen et inférieur (corps restiforme) — **reconstruit**
- Décussation des PCS (de Wernekink)
- Valvule de Vieussens (voile médullaire supérieur) et son frein
- Valvule de Tarin (voile médullaire inférieur)
- Faux du cervelet
- Arbre de vie, cortex cérébelleux
- Noyau du toit (fastigial) — **reconstruit**
- Noyaux globuleux et emboliforme — **reconstruit**
- Noyau denté (olive cérébelleuse) — **reconstruit**
- Bras des collicules, lame tectale, triangle de Reil, sillon cruciforme — **reconstruit** en partie : bras du colliculus inférieur
- Gouttière basilaire
- Substance noire — **reconstruit**
- Cornes du V4, foramens de Magendie et de Luschka, obex, toile choroïdienne, stries médullaires, aile blanche, aile grise, collicule facial
- Plexus choroïdes du V4 (le maillage des plexus choroïdes ne couvre que les ventricules latéraux et le V3)
- Stries acoustiques
- Artère de la fossette, artère trigéminale, artère auditive interne, rameau méningé postérieur
- Artères striées postérieures, choroïdiennes postéro-latérale, postéro-médiale et inférieure, artère de la lame tectale — **reconstruit** en partie : artères striées postérieures
- Artère auriculaire postérieure
- Plexus vertébral interne
- Veines cérébrales internes, choroïdienne, thalamo-striée, du septum pellucidum, inférieure du corps calleux — **reconstruit** en partie : toutes sauf la veine inférieure du corps calleux
- Ampoule de Galien, veine colliculaire, veine basilaire de Rosenthal, veines cérébrales moyenne et antérieure — **reconstruit** en partie : ampoule de Galien et veine basilaire
- Veines supérieure et inférieure du vermis
- Veine pétreuse de Dandy
- Veines émissaires, veine mastoïdienne
- Veine jugulaire postérieure
- Incisure tentorielle de Pacchioni
- Citernes ambiante et basilaire, lacs cérébelleux supérieur et inférieur, grande citerne
- Ligaments de la dent, alaires, cruciforme, membranes atlanto-occipitales et atlanto-axoïdiennes
- Muscle complexus (semi-épineux de la tête)
- Fascia nucal
- Nerfs suboccipital, grand et petit occipitaux, grand auriculaire, auriculo-temporal

### Citées en passant, non retenues dans le chapitre

- Noyau cardio-pneumo-entérique du nerf vague : Noyau postérieur du nerf vague (décrit au cours 9)
- Nerf accessoire : Nerf accessoire (XI)
- Artère communicante postérieure : Artère communicante postérieure
- Artère cervicale profonde : Artère cervicale profonde
- Artère occipitale, artère temporale superficielle : Artère occipitale, Artère temporale superficielle
- Veine jugulaire externe, veine occipitale, veines temporales superficielles : Veine jugulaire externe, Veine occipitale, Veines temporales superficielles
- Os occipital (écaille, basi-occipital, fosse cérébelleuse) : Os occipital
- Selle turcique, basi-sphénoïde : Os sphénoïde
- Rocher, CAI, CAE, processus mastoïde : Os temporal
- Atlas (arcs antérieur et postérieur), axis (dent) : Atlas (C1), Axis (C2)
- Ligaments longitudinaux antérieur et postérieur, interépineux, supra-épineux, nuchal, jaune : Ligament longitudinal antérieur, Ligament longitudinal postérieur, Ligaments interépineux, Ligament supra-épineux, Ligament nuchal, Ligament jaune
- Muscles trapèze, SCM, élévateur de la scapula, ventre postérieur du digastrique : Partie descendante du trapèze, Muscle sternocléïdomastoïdien, Muscle élévateur de la scapula, Ventre postérieur du muscle digastrique
- Muscles splénius de la tête et du cou : Muscle splénius de la tête, Muscle splénius du cou
- Petit et grand droits postérieurs, obliques supérieur et inférieur de la tête : Muscle petit droit postérieur de la tête, Muscle grand droit postérieur de la tête, Muscle oblique supérieur de la tête, Muscle oblique inférieur de la tête
- Aponévrose cervicale superficielle : Lame superficielle du fascia cervical
- Muqueuse pharyngienne : Nasopharynx, Oropharynx
- Hypophyse, hypothalamus, corps mamillaires, thalamus (pulvinar), épiphyse, corps calleux : Adénohypophyse, Neurohypophyse, Hypothalamus, Corps mamillaire, Thalamus, Glande pinéale, Corps calleux
- Scissure calcarine, corne occipitale du ventricule latéral : Sillon calcarin, Ventricule latéral

## Noms français modifiés dans l'index

Seules des structures citées par ces cours ont été touchées. Les autres « moëlle » de l'index (structures non citées) sont restées telles quelles.

| Nom anglais | Avant | Après |
|---|---|---|
| Medulla oblongata | Moëlle allongée | Moelle allongée |
| Pyramid of medulla oblongata | Pyramide de la moëlle allongée | Pyramide de la moelle allongée |
| Anterior median fissure of medulla oblongata | Fissure médiane antérieure de la moëlle allongée | Fissure médiane antérieure de la moelle allongée |
| Anterolateral sulcus of medulla oblongata | Sillon antérolatéral de la moëlle allongée | Sillon antérolatéral de la moelle allongée |
| Posterolateral sulcus of medulla oblongata | Sillon postérolatéral de la moëlle allongée | Sillon postérolatéral de la moelle allongée |
| White matter of spinal cord | Substance blanche de la moëlle épinière | Substance blanche de la moelle épinière |
| Anterior horn of spinal cord | Corne antérieure de la moëlle épinière | Corne antérieure de la moelle épinière |
| Posterior horn of spinal cord | Corne postérieure de la moëlle épinière | Corne postérieure de la moelle épinière |
| Motor nucleus of facial nerve | Noyau moteur du nef facial | Noyau moteur du nerf facial |
| Cuneate fasciculus | Faisceau cunéïforme | Faisceau cunéiforme |
| Cuneate tubercle | Tubercule cuneatum | Tubercule cunéiforme |
| Anterior clinoid process | Processsus clinoïde antérieur | Processus clinoïde antérieur |
| Anterior communicating artery | Artère communiquante antérieure | Artère communicante antérieure |
| Posterior communicating artery | Artère communiquante postérieure | Artère communicante postérieure |
| Orbitofrontal branches of anterior cerebral artery | Branches oritofrontales de l'artère cérébrale antérieure | Branches orbitofrontales de l'artère cérébrale antérieure |
| Lat_Fis-post | (vide) | Scissure latérale (de Sylvius), branche postérieure |
| Lat_Fis-ant-Horizont | (vide) | Scissure latérale (de Sylvius), branche antérieure horizontale |
| Lat_Fis-ant-Vertical | (vide) | Scissure latérale (de Sylvius), branche antérieure verticale |
| Precentral sulcus (Superior part)* | (vide) | Sillon précentral (partie supérieure) |
| Precentral sulcus (inferior part)* | (vide) | Sillon précentral (partie inférieure) |
| Orbital part of  inferior frontal gyrus | (vide) | Partie orbitaire du gyrus frontal inférieur |
| Straight gyrus (Gyrus rectus) | (vide) | Gyrus droit (gyrus rectus) |
| Orbital sulci (H-shaped orbital sulci*) | (vide) | Sillons orbitaires (sillon en H) |
| Sulcus interm_prim-Jensen | (vide) | Sillon de Jensen (sillon intermédiaire primaire) |
| Insula (Subcentral gyrus and ant. and post. sulci*) | (vide) | Opercule rolandique (gyrus subcentral) |
| Occipitotemporal sulcus (Lateral part*) | (vide) | Sillon occipito-temporal (partie latérale) |
| Superior temporal gyrus (Lateral part) | (vide) | Gyrus temporal supérieur (partie latérale) |
| Medial occipitotemporal gyrus (Parahippocampal*) | (vide) | Gyrus parahippocampique |
| Lunate sulcus | (vide) | Sillon lunaire |
| Lateral occipital gyrus (Middle occipital gyrus*) | (vide) | Gyrus occipital moyen |
| Inferior occipital gyrus and sulcus* | (vide) | Gyrus et sillon occipitaux inférieurs |
| Cingulate sulcus (Marginal part*) | (vide) | Sillon du cingulum (partie marginale) |
| Cingulate gyrus and sulcus (Middle anterior part) | (vide) | Gyrus du cingulum (partie moyenne antérieure) |
| Cingulate gyrus and sulcus (Middle posterior part) | (vide) | Gyrus du cingulum (partie moyenne postérieure) |
| Cingulate gyrus and sulcus (Posterior dorsal part) | (vide) | Gyrus du cingulum (partie postérieure dorsale) |
| Cingulate gyrus (Posteroventral part*) | (vide) | Gyrus du cingulum (partie postéro-ventrale) |
| Paracentral gyrus and sulcus* | (vide) | Lobule paracentral |
| Insular branches of middle cerebral artery (M2-segment) | (vide) | Branches insulaires de l'artère cérébrale moyenne (M2) |
| Middle cerebral artery (M3 segment) | (vide) | Artère cérébrale moyenne (Segment M3) |
| Proximal lateral striate branches | (vide) | Branches striées latérales proximales |
| Distal lateral striate branches | (vide) | Branches striées latérales distales |
| Lateral frontobasal artery | (vide) | Artère fronto-basale latérale |
| Prefrontal artery | (vide) | Artère préfrontale |
| Artery of precentral sulcus | (vide) | Artère du sillon précentral |
| Artery of central sulcus | (vide) | Artère du sillon central |
| Posterior parietal artery | (vide) | Artère pariétale postérieure |
| Branch to angular gyrus | (vide) | Branche du gyrus angulaire |
| Anterior temporal branch | (vide) | Branche temporale antérieure |
| Posterior temporal branch | (vide) | Branche temporale postérieure |
| Central canal' | (vide) | Canal central |
| Anterior arch of atlas | Arche antérieure de l'atlas | Arc antérieur de l'atlas |
| Posterior arch of atlas | Arche postérieure de l'atlas | Arc postérieur de l'atlas |
| Squamous part of occipital bone | Ecaille de l'os occipital | Écaille de l'os occipital |
| Arcuate eminence | Eminence arquée | Éminence arquée |
| Grey matter of tegmentum of midbrain | Substance grise du toit du mésencéphale | Substance grise du tegmentum mésencéphalique |

## Correspondances incertaines

- **Opercule rolandique.** Le maillage « Insula (Subcentral gyrus and ant. and post. sulci*) » n'est pas le cortex insulaire : il affleure à la face latérale, au pied du sillon central. C'est le gyrus subcentral, rattaché au « pli de passage fronto-pariétal » du cours 4. Le cortex de l'insula, absent du modèle, est maintenant reconstruit d'un seul tenant (« Lobe de l'insula »).
- **Sillons et gyri temporaux.** Le cours appelle « sillon temporal moyen » ce que l'atlas nomme sillon temporal inférieur, et « sillon temporal inférieur » le sillon occipito-temporal (partie latérale). T1 = gyrus temporal supérieur (partie latérale), T2 = gyrus temporal moyen, T3 = gyrus temporal inférieur, T4 = gyrus occipito-temporal latéral, T5 = gyrus parahippocampique.
- **Gyri frontaux, pariétaux et occipitaux.** F3 = parties orbitaire, triangulaire et operculaire du gyrus frontal inférieur ; F4 = gyrus précentral ; P1 = lobule pariétal supérieur ; P2 = gyri supramarginal et angulaire ; P3 = gyrus postcentral ; P4 = précunéus ; O1 = gyri occipitaux supérieurs ; O2 = gyrus occipital moyen ; O3 = gyrus et sillon occipitaux inférieurs ; O5 = gyrus lingual ; O6 = cunéus. Le sillon de Hervé est rattaché aux sillons orbitaires en H.
- **Sillon occipital transverse.** Rattaché par le nom seulement.
- **Noyau du septum pellucidum.** Rattaché aux noyaux septaux.
- **Artères striées.** Les « artères striées médiales et latérales » de l'artère cérébrale moyenne sont rattachées aux branches striées latérales proximales et distales, sans correspondance une à une. Les « équivalents des artères striées » du tronc cérébral sont rattachés aux branches pontines du tronc basilaire.
- **Artères pariétales supérieure et inférieure.** Trois maillages : branches pariétales de l'artère cérébrale moyenne, artère pariétale postérieure, branche du gyrus angulaire.
- **Artère temporale moyenne.** Rattachée aux « branches temporales de l'artère cérébrale moyenne », dont le maillage passe entre la branche temporale antérieure et la postérieure.
- **Artère temporo-occipitale.** Dans le cours c'est une branche de l'artère cérébrale postérieure ; la « Temporo-occipital branch » de l'atlas est une branche de l'artère cérébrale moyenne. Non rattachée.
- **Artère fronto-basale médiale.** C'est le maillage « branches orbitofrontales de l'artère cérébrale antérieure » ; le nom du cours est ajouté comme synonyme.
- **Artères cérébelleuses.** L'artère cérébelleuse moyenne du cours est l'artère cérébelleuse inféro-antérieure (AICA), l'inférieure est l'artère cérébelleuse inféro-postérieure (PICA).
- **Fascia temporal superficiel.** Le « fascia temporal superficiel » du cours (prolongement de l'aponévrose cervicale superficielle) n'est pas la « lame superficielle du fascia temporal » de l'atlas.
- **Plexus choroïdes.** Le maillage couvre les ventricules latéraux et le V3 ; les plexus choroïdes du V4 manquent.
- **Canal épendymaire.** Deux maillages (« Central canal » et « Central canal' ») ; seule la partie médullaire existe.
- **Lobules digastriques.** Antérieur et postérieur forment un seul maillage, le lobule biventral.
- **Tubercule du vermis.** Le cours place un « tubercule » entre tuber et pyramide ; l'atlas n'a pas de segment correspondant.
- **Lobule quadrangulaire.** Le cours emploie ce nom pour le précunéus (artère du lobule quadrangulaire) et pour les lobules du cervelet. Il n'a pas été ajouté comme synonyme du précunéus, pour ne pas le confondre avec les lobules quadrangulaires du cervelet.
- **Pli courbe.** Le cours 4 écrit « Lobule paracentral, ou pli courbe ». Le pli courbe désigne d'ordinaire le gyrus angulaire : probable erreur de prise de notes. Le terme n'est synonyme d'aucune structure (ni du gyrus angulaire, ni du lobule paracentral).
- **Circonvolution de l'hippocampe.** Le cours 6 l'identifie à la corne d'Ammon : synonyme de l'hippocampe. T5 reçoit « circonvolution para-hippocampale » (cours 4).
- **Graphies du cours.** Le cours écrit « corne d'Amon » et « planum de Heschel » ; les synonymes ajoutés gardent « Corne d'Ammon » et la graphie du cours pour Heschel.
