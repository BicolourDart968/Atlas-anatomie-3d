# Sources 3D pour le système nerveux central de l'atlas

Étude documentaire du 29 décembre 2026. Rien n'a été modifié dans le dépôt, aucun jeu de données n'a été téléchargé. Seuls des pages, des articles, des licences, des listes de fichiers (interfaces publiques de Zenodo, OSF, Figshare, Dryad, GitHub) et une table de correspondance de noms ont été lus.

**Niveau de preuve**
- **[L]** : lu sur la source officielle (page, fichier de licence, interface du dépôt de données, texte de l'article).
- **[E]** : vu seulement dans un extrait de moteur de recherche. À relire avant usage.
- **[M]** : de mémoire, **non vérifié**.

Aucune forme n'a été ouverte : tout jugement sur la qualité des surfaces est une déduction de la taille du voxel et de la méthode, à confirmer sur une image.

---

## 0. Réellement utilisées

| Source | Fichier et taille | Licence | Sert à |
|---|---|---|---|
| Allen 3D 2020 | `annotation_full.nii.gz`, 1,8 Mo | CC BY 4.0 | ventricules, noyaux gris, thalamus |
| Neudorfer 2020 | étiquettes 0,25 mm, 4,4 Mo | CC BY 4.0 | hypothalamus, noyau subthalamique, zona incerta |
| CIT168 | `det.nii.gz`, 0,05 Mo | CC BY 4.0 | noyau rouge, substance noire |
| HCP1065 (Yeh 2022) | cartes de probabilité, 17 Mo | CC BY-SA 4.0 | trajet et largeur des faisceaux |
| Edlow 2019, OpenNeuro ds002179 | volume MNI à 0,5 mm, 74 Mo | CC0 | arbre de vie, noyau denté, contrôle du tronc et des noyaux |

## 1. À retenir

1. **Une source couvre l'essentiel et sa licence convient : Allen Human Reference Atlas 3D 2020.** 141 structures, dessinées par Song-Lin Ding sur le modèle ICBM 2009b symétrique, voxel de 0,5 mm, 1,1 Mo, **CC BY 4.0 depuis le 1er septembre 2022**. Elle contient accumbens, claustrum, noyaux de l'amygdale, noyaux du thalamus, GPe, GPi, NST, zona incerta, olive, pédoncules cérébelleux, gyri, insula, ventricules.
2. **Pour les noyaux gris, deux sources plus fines, en CC BY 4.0** : les segmentations manuelles BigBrain de Xiao (0,3 mm, histologie, un sujet) et les cerveaux AHEAD (0,2 mm, histologie et IRM 7 T, segmentation automatique).
3. **Hypothalamus : Neudorfer**, 0,25 mm, 13 noyaux et 12 structures voisines, CC BY 4.0.
4. **Faisceaux : HCP1065 et HCP-YA de Yeh**, CC BY-SA 4.0, y compris lemnisques, FLM, tractus central de la calotte, pédoncules cérébelleux.
5. **Artères : Mouches et Forkert**, CC0, 0,5 mm, mais atlas de probabilité : un guide de trajet, pas une surface à importer. **Aucune source libre et fine de veines corticales n'a été trouvée.** Trolard, Labbé et la sylvienne superficielle restent à tracer.
6. **Trou le plus gênant : les petits noyaux du tronc cérébral.** L'atlas le plus complet (Brainstem Navigator) interdit la redistribution. Harvard AAN v2 est CC0 mais à 1 mm : bon pour la position, pas pour la forme. Gracile, cunéiforme, noyaux du pont et raphé du bulbe restent à construire d'après des coupes.
7. **Ne pas remplacer le cortex.** Un cortex moyen (MNI, fsaverage) est lissé : il serait moins réaliste que le nôtre, qui vient d'un individu.

---

## 2. Compatibilité des licences

| Licence | Site public CC BY-SA 4.0 | Remarque |
|---|---|---|
| CC0, domaine public | Oui | Citer quand même la source |
| CC BY 4.0 | Oui | Attribution, lien, mention des modifications |
| CC BY-SA 4.0 | Oui | Même licence |
| Licence MNI (ICBM 152) | Oui | Garder l'avis de droit d'auteur dans toutes les copies |
| BSD, MIT | Oui | Garder l'avis |
| Conditions HCP | Oui, avec prudence | Les données dérivées se transmettent « sous les mêmes conditions » |
| 3D Slicer, partie B ; FreeSurfer | À éviter | Redistribution permise, mais la licence entière doit suivre la copie : obligation étrangère à BY-SA |
| CC BY-NC, BY-NC-SA | **Non** dans une œuvre BY-SA | Voir ci-dessous |
| ND, « pas de redistribution », recherche seule | **Non** | |

**Le cas NC, à trancher.** Une structure NC déformée pour s'ajuster à nos maillages BY-SA, ou fusionnée dans `data/snc.json`, est une adaptation commune : les deux licences se contredisent. Un fichier séparé, avec sa propre licence, affiché à côté, peut se défendre comme simple « collection ». Mais notre recalage et le contrôle des traversées adaptent justement chaque forme à ses voisines, donc cet argument serait faible, et l'atlas entier ne serait plus librement réutilisable. **Recommandation : aucun NC.** Ce n'est pas un avis juridique.

**Regarder une source NC pour comprendre l'anatomie reste possible** : les faits (position, volume, rapports) ne sont pas protégés. Décalquer ses contours ne l'est pas.

---

## 3. Sources utilisables

| Source et adresse | Contenu utile | Nature, finesse | Fichiers | Espace | Licence (texte lu où) | Surfaces |
|---|---|---|---|---|---|---|
| **Allen 3D 2020** [L] https://community.brain-map.org/t/allen-human-reference-atlas-3d-2020-new/405 | 141 structures, liste au § 4 | Voxels de 0,5 mm, dessin manuel sur une moyenne de 152 IRM | `annotation.nii.gz` 1,12 Mo ; `annotation_full.nii.gz` 1,82 Mo (deux côtés selon le forum) | ICBM 2009b symétrique | **CC BY 4.0** : « now provided under the Attribution International 4.0 (CC BY 4.0) license » [L, README.pdf du dossier de téléchargement] | Escaliers de 0,5 mm, lissage obligatoire. Une moitié en miroir : symétrie parfaite |
| **HRA / HuBMAP « Allen brain »** [L] https://3d.nih.gov/entries/20960 et https://github.com/hubmapconsortium/ccf-3d-reference-object-library | Les mêmes 141 structures, déjà en maillage | GLB et FBX | GLB 11,98 Mo, FBX 22,6 Mo | Redimensionné au corps du Visible Human | **CC BY 4.0** [L, page NIH 3D et dépôt] | Pratique pour un aperçu ; partir du NIfTI pour l'import, car l'échelle a été changée |
| **HRA moelle** [L, même dépôt] | Moelle par segments (C1 à S5) | Maillage | femme 7,66 Mo, homme 0,49 Mo | Visible Human | CC BY 4.0 | Repère de segments seulement |
| **BigBrain, segmentations de Xiao 2019** [L] https://osf.io/xkqb3/ ; article PMC6797784 | 11 paires : putamen, caudé, GPe, GPi, accumbens, amygdale, thalamus, noyau rouge, substance noire, NST, hippocampe | Manuel, **0,3 mm** sur BigBrain (histologie, 1 sujet) ; 0,5 mm sur ICBM 2009b | BigBrain 0,3 mm : 643 Mo en NIfTI, 1,67 Mo en MINC. ICBM 0,5 mm : 278 Mo en NIfTI, 0,28 Mo en MINC | BigBrainSym et ICBM 2009b | **CC BY 4.0** [L, licence OSF et https://nist.mni.mcgill.ca/?p=1209, qui précise l'exception] | Les plus nettes pour les noyaux gris. Lissage léger |
| **AHEAD 122017 et 152017** [L] parcellations : https://doi.org/10.6084/m9.figshare.16834159 et `…14260079` ; version MNI : `…16834186` | MASSP, 17 structures : striatum, thalamus, GPe, GPi, NST, substance noire, noyau rouge, ATV, substance grise périaqueducale, noyau pédonculopontin, claustrum, amygdale, capsule interne, fornix, V. latéral, V3, V4 [E, eLife 59430]. Cortex cérébral et cérébelleux | **0,2 mm**, deux sujets, histologie et IRM 7 T, étiquetage automatique | MASSP 13 à 15 Mo ; cortex cérébelleux 14 à 16 Mo ; surfaces en champs de 2 Go chacune (à éviter) | Propre au sujet, et MNI 2009b à 0,5 mm | **CC BY 4.0** [L, champ licence de Figshare] | Fin, mais erreurs automatiques à contrôler : claustrum et noyau pédonculopontin surtout |
| **CIT168** (Pauli, Tyszka) [L] https://osf.io/jkzwp/ et https://osf.io/r2hvk/ | Accumbens, substance noire compacte et réticulée, ATV, noyau parabrachial pigmenté, habénula, corps mamillaire, hypothalamus, NST [M pour la liste exacte]. Noyaux de l'amygdale dans un composant à part [E] | IRM 0,7 mm [E], 168 sujets [M], probabiliste | 0,05 Mo (étiquettes), 0,86 Mo (probabilités) | MNI 2009c asymétrique | **CC BY 4.0** [L, licence OSF] | Lisse en partant des probabilités |
| **Neudorfer, hypothalamus** [L] https://zenodo.org/records/3942115 | 13 noyaux : préoptique médial, suprachiasmatique, supraoptique, paraventriculaire, périventriculaire, périventriculaire dorsal, antérieur, arqué, dorsomédial, ventromédial, latéral, postérieur, tubéromamillaire. 12 voisins dont fornix, noyau de Meynert, noyau du lit de la strie terminale | IRM, moyenne de 990 sujets HCP, manuel, **0,25 mm** | 4,42 Mo (étiquettes 0,25 mm en 2009b) ; noyaux isolés 0,44 Mo | MNI 2009b | **CC BY 4.0** [L, Zenodo] | Bonnes après lissage. Accord entre auteurs moyen (indice de Dice 0,63) |
| **Najdenovska, thalamus** [L] https://zenodo.org/records/1405484 | 7 groupes de noyaux par côté | IRM de diffusion, HCP, probabiliste | 0,62 Mo | MNI | **CC BY-SA 4.0** [L] | Formes floues, peu de noyaux : contrôle seulement |
| **Noyau réticulaire du thalamus 7 T** [L] https://zenodo.org/records/20446658 | Noyau réticulaire | IRM 7 T in vivo et post mortem, manuel | Segmentations : 26,3 Mo | À lire dans le README | **CC BY 4.0** [L] | Utile pour cette lame mince, pas encore examiné |
| **holiAtlas** [L] https://zenodo.org/records/15690524 ; https://arxiv.org/html/2501.16879v1 | 350 étiquettes : sillons, gyri, thalamus, hypothalamus, sous-champs de l'hippocampe, amygdale, tronc, cervelet, GPe et GPi, LCS | IRM de 75 sujets HCP, voxel de 0,125 mm³ (**0,5 mm de côté**, et non 0,125 mm) | 185,8 Mo | Propre, proche du MNI (à vérifier) | **CC BY 4.0** [L]. Étiquettes produites en partie par vol2Brain et FreeSurfer : réserve légère | Lisse mais moyenné. Bon second avis |
| **Harvard AAN v2** [L] https://zenodo.org/records/8161638 | Locus coeruleus, raphé dorsal, raphé médian, substance grise périaqueducale, formation réticulée mésencéphalique, noyau réticulaire pontique oral, noyau pédonculotegmental, latérodorsal, complexe parabrachial, ATV | Repérage histologique [M] reporté sur le **MNI à 1 mm** [L] | 188 Mo en tout ; fichier unique de 28,9 Mo | MNI152 1 mm | **CC0** [L, Zenodo et interface Dryad] | Très en escalier : le locus coeruleus fait 1 à 2 voxels de large. Sert à la position |
| **HCP1065** (Yeh) [L] https://brain.labsolver.org/hcp_trk_atlas.html ; fichiers : https://github.com/frankyeh/data-atlas/releases | Faisceaux d'association, de projection, commissures, tronc et cervelet | Lignes de fibres et cartes, 1065 sujets, 1 mm | Moyennes en NIfTI 3,4 Mo ; probabilités 17,4 Mo ; **fibres TT 151,9 Mo**, TRK 587,9 Mo | ICBM 2009a asymétrique | **CC BY-SA 4.0** : « Creative Commons Attribution-ShareAlike 4.0 International License » [L] | Vraies trajectoires, à regrouper et lisser |
| **HCP-YA 2018** (Yeh) [L] https://zenodo.org/records/3627772 | Liste nominative : FLM, lemnisques médial et latéral, tractus central de la calotte, faisceau longitudinal dorsal, spinothalamique, rubrospinal, trois pédoncules cérébelleux, radiations optiques et acoustiques, FLS, arqué, FLI, FFOI, unciné, cingulum, fornix, commissures antérieure et postérieure, capsule extrême, faisceaux corticopontiques | Volumes | **0,7 Mo en tout** | MNI | **CC BY-SA 4.0** [L] | Enveloppes de faisceaux |
| **ENIGMA symétrique** [L] https://zenodo.org/records/19656193 | 65 faisceaux, symétriques | Fibres | 525 Mo | ICBM 2009a | **CC BY 4.0** [L] | Solution de rechange |
| **Mouches et Forkert** [L] https://doi.org/10.6084/m9.figshare.c.4215089 | Artères : probabilité de présence et rayon moyen | 544 ARM | 10,3 Mo et 19,6 Mo | MNI, 0,5 mm | **CC0** [L] | Pas une surface : une densité floue. Pas de veines |
| **FDG pseudo-angiographique** [L] https://zenodo.org/records/22955641 | Carotides, M1, A1-A2, vertébrales, sinus sagittal supérieur, transverses, sigmoïdes | TEP, 80 sujets | 0,1 Mo | MNI152 | **CC BY 4.0** [L] | Grossier. Contrôle de position des sinus |
| **HippUnfold** [L] https://osf.io/v8acf/ | Hippocampe déplié, sous-champs, gyrus denté | Surfaces et gabarits | Non relevé | Gabarits CITI168, upenn… | **BSD 3-Clause** [L, licence OSF] | Surfaces propres. Limites des sous-champs issues en partie de BigBrain : à examiner |
| **PAM50** [L] https://github.com/spinalcordtoolbox/PAM50 | Moelle : cornes ventrale et dorsale, zone intermédiaire, 30 faisceaux dont **gracile et cunéiforme**, corticospinaux, spinocérébelleux, FLM | Voxels de 0,5 mm [M], étiquettes partielles | Moins de 0,2 Mo par faisceau | PAM50 | **Aucun fichier de licence dans ce dépôt** [L]. L'outil SCT est en LGPL-3.0 [L] | Forme des sections moyenne. À clarifier auprès des auteurs |
| **ICBM 152 2009** [L] https://nist.mni.mcgill.ca/icbm-152-nonlinear-atlases-2009/ | IRM de référence, tissus | 0,5 et 1 mm, 152 sujets | T1 2009b : 123 Mo | MNI | « Permission to use, copy, modify, and distribute » [L] | Sert au recalage |
| **IRM ex vivo à 100 µm** (Edlow) [L] https://doi.org/10.5061/dryad.119f80q | Un cerveau entier, très net | IRM 7 T, 0,1 mm, pas d'étiquettes | En MNI 1 mm : 20,6 Mo ; en MNI pleine finesse : 475,6 Mo | Propre et MNI 2009b | **CC0** [L, interface Dryad] | Meilleure référence visuelle en coupe |
| **Visible Human** [L] https://www.nlm.nih.gov/research/visible/getting_data.html | Coupes en couleur du corps entier | Photographies | Très lourd | Propre | Libre, mention « Courtesy of the U.S. National Library of Medicine » [L] | Référence, pas d'étiquettes |

### Cervelet : deux cas à clarifier
- **SUIT et atlas de Diedrichsen** (https://github.com/DiedrichsenLab/cerebellar_atlases) : lobules I-IV à X, vermis, dentelé, interposé, fastigial ; 1,2 à 1,3 Mo ; 1 mm. **Deux licences contradictoires dans le même dépôt** [L]. Le README annonce « CC BY (Attribution) », sauf mention contraire de l'article. `tpl-SUIT/LICENSE` dit que le modèle, les fichiers associés **et les atlas** sont en « Attribution-NonCommercial 3.0 ». À traiter comme NC tant que les auteurs n'ont pas répondu.
- **Cervelet de Sereno (0,19 mm) et atlas ARCUS folium par folium (2026)** : https://mri.sdsu.edu/sereno/cereb et https://osf.io/98p3a/. C'est la meilleure surface de folia trouvée. Les articles sont en CC BY 4.0 [L], mais **ni la page des données ni l'OSF n'indiquent de licence** [L]. Le code `ceremegbellum` est en MIT [L]. Un courriel aux auteurs peut suffire.

---

## 4. Ce que contient Allen, région par région

Noms relevés dans la table de correspondance de HuBMAP (v1.4) [L].

- **Noyaux gris** : tête, corps et queue du caudé, putamen et putamen postéroventral, GPe, GPi, accumbens, claustrum, NST, substance noire, noyau rouge, télencéphale basal, noyaux du septum, noyau du lit de la strie terminale.
- **Amygdale** : noyaux latéral, basolatéral, basomédial, central, médial, cortical antérieur, cortical postérieur, aire amygdalienne antérieure, aire amygdalohippocampique.
- **Thalamus** : antérieur, médiodorsal, latéral dorsal, latéral postérieur, VA, VL, VPL, VPM, centromédian, parafasciculaire, ligne médiane, reuniens, pulvinar, corps genouillés latéral et médial. Zona incerta, habénula. **Pas de noyau réticulaire dans cette liste.**
- **Hypothalamus** : quatre régions seulement (préoptique, supraoptique, tubérale, mamillaire).
- **Tronc** : pied du pédoncule, calotte du mésencéphale, colliculi, prétectum, partie basilaire et calotte du pont, pyramide, **olive inférieure**, calotte du bulbe, aqueduc, trois pédoncules cérébelleux. **Aucun petit noyau.**
- **Cervelet** : hémisphère, paravermis, vermis, noyaux profonds en un seul bloc. **Ni lobules, ni folia.**
- **Cortex** : gyri, pôles, insula (gyri courts, gyri longs, limen), gyrus ambiens, aires piriforme et périrhinale, Heschl, planum temporal et polaire ; hippocampe en tête, corps, queue.
- **Blanc** : corps calleux, commissure antérieure, fornix, tractus mamillothalamique, tractus et radiations optiques. **Pas de capsule interne nommée.**
- **Liquide** : cornes, corps et carrefour du ventricule latéral, V3, V4, aqueduc, canal central.

---

## 5. Sources à écarter ou à risque

| Source | Pourquoi | Preuve |
|---|---|---|
| BigBrain original (volumes, couches, surfaces) | CC BY-NC-SA 4.0 ; accueil FTP : « For research purposes only, no commercial use without written consent » | [L] https://ftp.bigbrainproject.org/bigbrain-ftp/Welcome.txt |
| Conditions générales Allen (autres contenus) | Usage non commercial. L'atlas 3D 2020 fait exception grâce à sa licence CC BY | [L] https://alleninstitute.org/terms-of-use/ |
| Brainstem Navigator (Bianciardi) | Recherche non commerciale, copie hors de l'organisation interdite. **C'est la perte la plus lourde** | [E] https://www.nitrc.org/frs/downloadlink.php/17381, page bloquée par un contrôle anti-robot, non contourné |
| Julich-Brain | CC BY-NC-SA 4.0 | [E] registre RRID:SCR_023277 ; fiche EBRAINS non lue |
| Morel en MNI (Jakab) | CC BY-NC-SA 4.0 | [L] https://zenodo.org/records/13918589 |
| THOMAS en MNI (Saranathan) | Accès restreint, aucune licence sur la fiche | [L] https://zenodo.org/records/5499504 |
| PD25 (MNI) | CC BY-NC-SA 3.0, sauf le jeu BigBrain de Xiao | [L] https://nist.mni.mcgill.ca/?p=1209 |
| MIDA | Dérivés interdits de diffusion : « must not be distributed or redistributed » | [L] licence PDF d'itis.swiss, § 2.3.2 |
| Atlas du tronc de Duke (Adil) | 50 µm, 90 structures, mais accès par compte ; article en BY-NC-ND | [L] PMC8480283 |
| CoBrALab | CC BY-NC-SA 4.0 | [L] https://github.com/CoBrALab/atlases |
| FSL, dont XTRACT et atlas JHU | Usage non commercial pour l'essentiel. Licence propre à XTRACT non trouvée | [L] https://fsl.fmrib.ox.ac.uk/fsl/docs/license.html |
| SPL/NAC (Open Anatomy) | Licence 3D Slicer, partie B. Pas NC, mais la licence complète doit suivre toute copie. Voxel de 1 mm, un sujet | [L] openanatomy.org et `License.txt` de Slicer |
| FreeSurfer, fsaverage, Destrieux, thalamus d'Iglesias | Licence du même type que Slicer. Surface moyenne lissée | [L] wiki FreeSurfer |
| VENAT (veines) | **Aucune licence** sur Figshare, donc tous droits réservés | [L] https://doi.org/10.6084/m9.figshare.7205960 |
| TopCoW | Graphes en CC BY-NC 4.0 ; images sans licence sur la fiche | [L] Zenodo 17358162 et 15692630 |
| Dunås, artères | Article en CC BY 4.0 ; données sur NITRC, licence non lue | [L] article PMC5306162 |
| Bernier, artères et veines | Déclaré public ; adresse et licence des données non trouvées | [E] PMC6866388 |
| Atlas vasculaire de scanner (Yadav 2025) | Article en BY-NC-ND, données non trouvées | [L] arXiv 2502.09893 |
| Faisceaux du tronc de Tang | 23 faisceaux HCP, licence NITRC non lue | [E] nitrc.org/projects/brainstem_atlas |
| DISTAL | Livré avec Lead-DBS ; licence propre non trouvée | [L] page DISTAL |
| UBC Neuroanatomy | CC BY-NC-SA 4.0 | [L] https://neuroanatomy.ca/ |
| Sketchfab, NIH 3D (dons d'utilisateurs) | Licence variable, justesse non contrôlée. Un cerveau CC BY repéré (3DPX-021161), non évalué | [L] page NIH 3D |
| HCP842, TractSeg, ORG, Catani, SPAM, Billot, Ilinsky, ATAG, CerebrA, BraVa, Zubal, Scalable Brain Atlas, Brainder | **Non étudiés à fond.** Une meilleure source ou une source plus claire existait pour la même région. TractSeg : code en Apache-2.0 [L] | |

---

## 6. (a) Méthode de recalage

Notre cerveau vient de BodyParts3D : un autre individu, plus un miroir gauche-droite pour une partie des pièces. Le recalage se fait donc **sur les surfaces**, pas sur une IRM.

1. **Lire les volumes sans bibliothèque.** Un NIfTI est un en-tête de 348 octets et un tableau : `gzip` et `numpy.frombuffer` suffisent. **Éviter le MINC**, qui est du HDF5 et demande `h5py`. Conséquence : prendre les NIfTI de Xiao (278 et 643 Mo) au lieu des MINC de 0,3 et 1,7 Mo. Installer `h5py` dans un dossier jetable épargnerait 900 Mo : c'est un choix à faire.
2. **Tout ramener à un seul espace, ICBM 2009b symétrique.** Les variantes 2009a, 2009b et 2009c et les versions symétrique et asymétrique diffèrent, de l'ordre du millimètre [M]. HCP1065 (2009a asymétrique) et CIT168 (2009c asymétrique) demandent une petite correction, estimée sur les mêmes structures.
3. **Affine.** Repères : centre de CA, centre de CP, plan médian, puis étendue du cerveau. Affiner par moindres carrés sur les centres des caudés, putamens, thalamus, noyaux rouges, dentelés, pont et bulbe. 12 paramètres, moins d'une seconde.
4. **Déformation lisse par structures communes.** Boucle de 20 à 40 tours :
   - pour chaque structure commune, 300 à 1500 points par surface, plus proche voisin dans les deux sens (`cKDTree`), rejet si les normales s'opposent ;
   - déplacements lissés par une spline de plaque mince (`scipy.interpolate.RBFInterpolator`, `neighbors=64`, lissage décroissant) sur une grille de 3 à 4 mm ;
   - petits pas composés et **contrôle du jacobien, qui doit rester positif partout** : aucun repli.
   - Structures communes : ventricules, caudés, putamens, thalamus, pallidum, hippocampes, amygdales, noyaux rouges, corps calleux, tronc, cervelet, surface du cortex (poids faible, car les sillons ne se correspondent pas).
5. **Tronc cérébral et cervelet à part.** Leur angle avec le cerveau change d'un sujet à l'autre. Un recalage rigide propre, puis une transition douce au niveau du mésencéphale.
6. **Déformer la carte de distance ou les probabilités, pas les étiquettes** : calculer la distance signée dans l'atlas, l'échantillonner en `order=1` dans notre repère, puis extraire la surface avec `volume()` et `lisser()`, qui existent déjà dans `outils/snc/generer.py`. Les escaliers disparaissent à cette étape. Compenser ensuite la perte de volume due au lissage.
7. **Accorder les voisines** : partager les frontières communes (plus petite distance signée gagnante), interdire les traversées, coller les contacts prévus par les fiches.
8. **Contrôler** : laisser une structure de côté à chaque essai et mesurer son erreur ; comparer les volumes à la littérature ; comparer gauche et droite ; regarder les trois coupes.

**Mémoire.** Un volume à 0,5 mm du MNI fait environ 70 millions de voxels : 70 Mo en octets, 280 Mo en flottants. Travailler dans une boîte par structure. 16 Go suffisent. BigBrain à 0,3 mm : lire en `memmap` et découper.

**Erreur attendue (mes estimations, à mesurer)**

| Zone | Après l'affine | Après la déformation |
|---|---|---|
| Bord des structures communes | 3 à 6 mm | 0,5 à 1 mm |
| Noyaux enclavés (thalamus, GPi, NST, accumbens) | 2 à 4 mm | 1 à 2 mm |
| Noyaux du tronc | 3 à 5 mm | 1 à 2 mm |
| Faisceaux profonds | 3 à 6 mm | 2 à 3 mm |
| Gyri et sillons | 5 à 15 mm | 3 à 10 mm : **ne pas importer** |

Une erreur de 1 à 2 mm est du même ordre que l'épaisseur du claustrum ou de la capsule extrême : ces lames doivent être recalées sur leurs voisines, pas seulement transportées.

---

## 7. (b) Poids estimé

Mesure de départ dans le dépôt : `data/snc.json` compte **57 maillages et 56 796 triangles** ; `data/modeles/snc.bin` pèse 315 Ko, soit **5,5 octets par triangle**. Les poids ci-dessous appliquent ce rapport.

| Lot | Triangles proposés | Poids Fluide |
|---|---|---|
| Noyaux gris, claustrum, accumbens, 9 noyaux de l'amygdale (deux côtés) | 36 000 | 200 Ko |
| Thalamus, 15 noyaux par côté | 24 000 | 130 Ko |
| Hypothalamus, 13 noyaux par côté | 12 000 | 65 Ko |
| Tronc : noyaux, olive, lemnisques, FLM | 30 000 | 165 Ko |
| Cervelet : dentelé plissé, 3 autres noyaux, folia | 60 000 | 330 Ko |
| Faisceaux (20 paires, 60 à 100 fibres en tubes à 4 ou 5 côtés) | 90 000 | 500 Ko |
| Hippocampe, gyrus denté, fimbria | 16 000 | 90 Ko |
| Veines et artères corticales ajoutées | 30 000 | 165 Ko |
| Ventricules, plexus, citernes, méninges | 30 000 | 165 Ko |
| Moelle, cordons postérieurs | 10 000 | 55 Ko |
| **Total** | **338 000** | **environ 1,9 Mo** |

Ce total remplace en partie les 315 Ko actuels. Il est trop lourd pour une seule ouverture sur téléphone : **charger faisceaux, folia et petits noyaux à la demande**, ce qui ramène l'ouverture du mode Cerveau à environ 0,7 Mo de nouveautés. À vérifier par une mesure de temps d'image.

---

## 8. (c) Recommandation par région

| Région | Choix | Source principale | Raison |
|---|---|---|---|
| Striatum, GPe, GPi, NST, substance noire, accumbens | **Importer** | Xiao/BigBrain 0,3 mm ; contrôle par Allen et AHEAD | Histologie, manuel, CC BY. Nos ellipsoïdes n'ont pas ces formes |
| Substance noire compacte et réticulée | Importer | CIT168 | Seule source libre qui les sépare [M] |
| Claustrum, capsules externe et extrême | **Mélange** | Allen, AHEAD en contrôle | Lame plus mince que l'erreur de recalage : garder notre construction entre putamen et insula, avec le contour importé |
| Amygdale et noyaux | **Importer** | Allen, 9 parties | Suffisant pour le cours |
| Thalamus | **Importer** | Allen ; noyau réticulaire : jeu 7 T ou notre forme | Noyaux jointifs, dessinés par un anatomiste. Morel et THOMAS ne sont pas utilisables |
| Hypothalamus | **Importer** | Neudorfer | 0,25 mm. Caler aussi sur fornix, corps mamillaires et V3 |
| Capsule interne, couronne rayonnante | **Mélange** | Espace laissé entre noyaux importés, plus fibres HCP1065 | Sa forme est celle de l'intervalle entre les noyaux |
| Tronc : olive, pyramide, calotte, colliculi, pédoncules | Importer si notre modèle est moins bon | Allen | Comparer d'abord avec nos pièces d'origine |
| Olive, détail plissé ; dentelé plissé | **Construire** | Coupes histologiques et AHEAD comme modèle | Le plissement est effacé à 0,5 mm |
| Locus coeruleus, raphé, substance périaqueducale, formation réticulée | **Construire à la position mesurée** | Harvard AAN (CC0) ; AHEAD pour la substance périaqueducale | 1 mm est trop gros pour la forme |
| Gracile, cunéiforme, noyaux du pont, raphé du bulbe | **Construire** | Coupes, repères de surface, synthèse | Aucune source libre trouvée. À signaler comme schématique |
| Lemnisques, FLM, tractus central | **Mélange** | HCP-YA pour le trajet, tubes lisses à nous | Fines dans le tronc : l'IRM de diffusion y est peu sûre |
| Cervelet, lobules | Garder nos lobules | Repères de Diedrichsen **pour comparer seulement** | Nous avons déjà les lobules |
| Folia | **Procédé**, ou Sereno si accord écrit | | Plis parallèles aux fissures, en relief ou en texture |
| Faisceaux d'association, radiations, commissures | **Importer** | HCP1065, fibres TT | Vraies trajectoires. Regrouper, lisser, vérifier les terminaisons. FFOI, capsule extrême et fibres croisées : prudence |
| Cortex, gyri, sillons | **Garder** | | Un cortex individuel vaut mieux qu'une moyenne |
| Uncus | Redécouper notre surface | Allen (gyrus ambiens) comme guide | |
| Hippocampe, gyrus denté, fimbria | **Mélange** | Xiao (0,3 mm) pour l'enveloppe, HippUnfold pour l'enroulement | Sous-champs seulement si le cours les demande |
| Artères corticales | **Améliorer nos tracés** | Mouches (CC0) comme champ de contrôle | Une carte floue ne donne pas de branches |
| Veines corticales | **Construire** | Planches libres, sillons du modèle | Pas de source libre. Trolard, Labbé et sylvienne varient beaucoup d'un sujet à l'autre : le dire dans la fiche |
| Ventricules | Garder, ou reprendre d'Allen ou AHEAD si faux | | Repères du recalage : corriger **en premier** |
| Plexus choroïdes, foramens, citernes, méninges | **Construire** | Nos ventricules et méninges | Aucune source libre et fine trouvée |
| Moelle | **Procédé** | Notre moelle ; PAM50 en contrôle jusqu'à réponse sur la licence | Les cordons postérieurs se construisent bien section par section |

**Essai conseillé : thalamus, noyaux gris et hypothalamus.** Trois sources en CC BY, structures communes nombreuses, gain visible en coupe frontale.

---

## 9. (d) À télécharger en premier

À faire valider : aucun fichier n'a été pris.

| Ordre | Fichier | Taille | Licence |
|---|---|---|---|
| 1 | Allen `annotation_full.nii.gz` (et `annotation.nii.gz`) | 1,8 Mo (1,1 Mo) | CC BY 4.0 |
| 2 | Neudorfer `MNI152b_atlas_labels_0.25mm.nii.gz` | 4,4 Mo | CC BY 4.0 |
| 3 | HCP-YA NIfTI (Zenodo 3627772) | 0,7 Mo | CC BY-SA 4.0 |
| 4 | CIT168 2009c, étiquettes et probabilités | 0,9 Mo | CC BY 4.0 |
| 5 | AHEAD MASSP, deux sujets | 28 Mo | CC BY 4.0 |
| 6 | Harvard AAN, fichier unique | 28,9 Mo | CC0 |
| 7 | Xiao, ICBM 2009b symétrique 0,5 mm, NIfTI | 278 Mo (0,28 Mo en MINC) | CC BY 4.0 |
| 8 | HCP1065, fibres TT | 152 Mo | CC BY-SA 4.0 |
| 9 | Mouches, probabilité et rayon | 30 Mo | CC0 |
| Plus tard | Xiao BigBrain 0,3 mm, NIfTI | 643 Mo (1,7 Mo en MINC) | CC BY 4.0 |
| Images | IRM ex vivo 100 µm en MNI 1 mm | 20,6 Mo (475,6 Mo pour la pleine finesse) | CC0 |

**Les 1 à 6 font moins de 70 Mo et suffisent pour l'essai.** Les fichiers bruts restent hors du dépôt ; seuls les maillages dérivés et un fichier d'attributions y entrent.

**À écrire aux auteurs** (par Maxime) : Sereno et Samuelsson (licence des surfaces du cervelet), Diedrichsen (contradiction CC BY et NC), Spinal Cord Toolbox (licence de PAM50), Steele et Huck (VENAT).

---

## 10. (e) Images de référence libres

| Image | Plans | Licence | Adresse |
|---|---|---|---|
| IRM ex vivo à 100 µm, 7 T | Les trois, à toute position | CC0 [L] | https://doi.org/10.5061/dryad.119f80q |
| AHEAD : cellules, myéline, parvalbumine, calbindine, IRM, en MNI | Les trois | CC BY 4.0 [L] | https://doi.org/10.6084/m9.figshare.16834186 |
| ICBM 152 2009b, T1 et T2 | Les trois | Licence MNI [L] | https://nist.mni.mcgill.ca/icbm-152-nonlinear-atlases-2009/ |
| BigBrain recalé sur ICBM (Xiao) | Les trois, 0,3 à 1 mm | CC BY 4.0 pour ce jeu [L] | https://osf.io/xkqb3/ |
| Visible Human, photographies | Horizontales surtout | Mention NLM [L] | https://www.nlm.nih.gov/research/visible/getting_data.html |
| Wikimedia, « Human brain frontal (coronal) section », avec et sans légende | Frontale | CC BY 2.5 [L] ; petite (702 px) | https://commons.wikimedia.org/wiki/File:Human_brain_frontal_(coronal)_section.JPG |
| Wikimedia, « Corpus callosum.jpg », d'après J. A. Beal | Frontale et sagittale | CC BY-SA 3.0 [L] | https://commons.wikimedia.org/wiki/File:Corpus_callosum.jpg |
| Gray 1918, planches (681 à 719 pour le tronc, 718 pour une coupe frontale) | Divers | Domaine public [L] | https://commons.wikimedia.org/wiki/Category:Human_brainstem |
| Wikimedia, faces du tronc cérébral et vue externe des noyaux gris | Vues externes | Domaine public [L] | Même catégorie |
| Wellcome Collection, coupes | Frontale, sagittale | Domaine public [E] | https://wellcomecollection.org/works/e4cgpbev |

**Bonnes à regarder, pas à publier** : coupes du Michigan (https://brains.anatomy.msu.edu/, images protégées [E], site fermé à la lecture automatique) ; Comparative Mammalian Brain Collections (https://www.brainmuseum.org/, usage éducatif permis avec mention [L]) ; UBC (NC) ; BigBrain original (NC).

---

## 11. Incertitudes

- **Aucune forme n'a été vue.** Les trois premiers fichiers doivent être affichés avant toute décision.
- **Licences lues seulement par extrait** : Brainstem Navigator, Julich-Brain, Tang, Bernier. Les pages NITRC et PMC opposent un contrôle anti-robot, que je n'ai pas contourné.
- **Conditions HCP.** Neudorfer, Yeh et holiAtlas dérivent des données HCP, qui demandent de transmettre les données dérivées « sous les mêmes conditions ». Les auteurs publient néanmoins en CC BY ou BY-SA. Risque jugé faible ; ajouter la mention HCP aux crédits.
- **CC BY de Xiao.** BigBrain lui-même reste NC. Les auteurs indiquent avoir eu l'accord du MNI et de Jülich pour ce jeu : s'en tenir aux fichiers de ce dépôt OSF.
- **`annotation_full`** : le contenu « deux côtés » vient d'un message du forum, à vérifier à l'ouverture.
- **Allen symétrique** : gauche et droite seront identiques, comme dans notre atlas.
- **Non cherché à fond** : modèles isolés de Sketchfab, plexus choroïdes, citernes, jeux de veines en IRM de susceptibilité.
- **Erreurs de recalage et poids** : estimations, pas mesures.
