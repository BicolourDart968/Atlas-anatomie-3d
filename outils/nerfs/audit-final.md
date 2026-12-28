# Audit final des nerfs, après recalcul autour des nerfs redessinés

28 décembre 2026, à partir du commit `e9fb8ed`. Aucune règle, aucun seuil, aucun script ni `calculs.js` n'a changé. Seul `data/nerfs.json` est recalculé.

**4787 règles tenues sur 5344, contre 4778 avant : 19 gagnées, 10 perdues, 5315 inchangées.**

Le recalcul brut faisait moins bien que le point de départ (4758 règles tenues). Il a donc fallu rendre leurs anciennes positions, des deux
côtés, aux 15 nerfs qui perdaient plus de règles qu'ils n'en gagnaient :
Optic nerve (II), Oculomotor nerve (III), Trochlear nerve (IV), Meningeal branch of maxillary nerve, Buccal nerve, Lingual nerve, Inferior alveolar nerve, Glossopharyngeal nerve (IX), Hypoglossal nerve (XII), Median nerve, Inferior lateral brachial cutaneous nerve, Posterior antebrachial cutaneous nerve, Muscular branches of radial nerve, Superficial branch of radial nerve, Deep branch of ulnar nerve.

## Scores

| Région | Côté | Avant | Recalcul brut | Retenu | Nerfs conformes avant | Nerfs conformes après | Échecs expliqués par une limite | Échecs sans explication |
|---|---|---|---|---|---|---|---|---|
| `tete` | gauche | 391/441 | 387/441 | 395/441 | 5/25 | 6/25 | 10 | 36 |
| `tete` | droite | 385/443 | 376/443 | 385/443 | 6/25 | 6/25 | 11 | 47 |
| `cou-tronc` | gauche | 222/263 | 225/263 | 225/263 | 3/15 | 4/15 | 7 | 31 |
| `cou-tronc` | droite | 229/279 | 232/279 | 232/279 | 1/15 | 2/15 | 7 | 40 |
| `cou-tronc-ganglions` | gauche | 25/25 | 25/25 | 25/25 | 1/1 | 1/1 | 0 | 0 |
| `cou-tronc-ganglions` | droite | 25/25 | 25/25 | 25/25 | 1/1 | 1/1 | 0 | 0 |
| `ms-haut` | gauche | 500/558 | 495/558 | 500/558 | 11/33 | 11/33 | 3 | 55 |
| `ms-haut` | droite | 497/558 | 492/558 | 496/558 | 9/33 | 8/33 | 3 | 59 |
| `ms-bas` | gauche | 458/474 | 458/474 | 459/474 | 14/22 | 14/22 | 4 | 11 |
| `ms-bas` | droite | 448/474 | 445/474 | 447/474 | 11/22 | 11/22 | 4 | 23 |
| `mi-haut` | gauche | 441/509 | 441/509 | 441/509 | 5/28 | 5/28 | 1 | 67 |
| `mi-haut` | droite | 433/509 | 433/509 | 433/509 | 4/28 | 4/28 | 1 | 75 |
| `mi-bas` | gauche | 367/393 | 367/393 | 367/393 | 9/19 | 9/19 | 0 | 26 |
| `mi-bas` | droite | 357/393 | 357/393 | 357/393 | 5/19 | 5/19 | 1 | 35 |
| **Total** | | 4778/5344 | 4758/5344 | 4787/5344 | 85/286 | 87/286 | 52 | 505 |

## Règles qui changent

| | Nerf | Côté | Règle | Avant | Après |
|---|---|---|---|---|---|
| gagnée | Olfactory nerve (I) | gauche | `vaisseau` n'entre dans aucun vaisseau | 1/52 points ; Anterior ethmoidal artery.l (1) | 0/52 points |
| gagnée | Ophthalmic nerve | gauche | `pli` sans coude ni zigzag | coude de 100° en (30, 1615, 81), sinuosité 0.62 | coude de 51° en (28, 1615, 82), sinuosité 0.87 |
| gagnée | Nerve to mylohyoid muscle | gauche | `os` n'entre dans aucun os | 1/21 points ; Mandible (1, 0.1 mm) | 0/21 points |
| gagnée | Nerve to mylohyoid muscle | gauche | `cote` en dedans de la mandibule | 83 % (il faut 90), mm de 1.0 à 2.1, n=6 | 100 % (il faut 90), mm de 1.1 à 2.3, n=6 |
| gagnée | Facial nerve (VII) | gauche | `calibre` épaisseur demandée (± 15 %) | 0.9 à 1.5 mm, voulu 1.5 | 1.3 à 1.5 mm, voulu 1.5 |
| gagnée | Facial nerve (VII) | gauche | `couvert` trajet décrit par ses règles | 75 % du tronc | 92 % du tronc |
| gagnée | Abducens nerve (VI) | droite | `cote` en dedans et au-dessous du nerf ophtalmique | 66 % (il faut 90), mm de -0.9 à -0.5, n=3 | 100 % (il faut 90), mm de -1.3 à -1.1, n=3 |
| gagnée | Lesser occipital nerve | gauche | `cote` monte le long du bord postérieur du sterno-cléido-mastoïdien | 80 % (il faut 90), mm de 0.9 à 5.9, n=10 | 90 % (il faut 90), mm de 0.9 à 5.9, n=10 |
| gagnée | Great auricular nerve | gauche | `nerf` ne se confond avec aucun autre nerf | 2/29 points ; Phrenic nerve.l (2) | 0/29 points |
| gagnée | Supraclavicular nerves | gauche | `origine` naît de : ['Roots of brachial plexus', 'Anterior root of spinal nerve'] | bout à 2.9 mm de la limite | bout à -3.3 mm de la limite |
| gagnée | Phrenic nerve | gauche | `origine` naît de : {'xyz': [27, 1497.5, -7.2]} | bout à 13.6 mm de la limite | bout à -3.8 mm de la limite |
| gagnée | Phrenic nerve | gauche | `nerf` ne se confond avec aucun autre nerf | 2/51 points ; Great auricular nerve.l (2) | 0/52 points |
| gagnée | Superior laryngeal nerve | droite | `cote` descend en arrière puis en dedans de l'artère carotide interne | 87 % (il faut 90), mm de 0.9 à 6.6, n=8 | 100 % (il faut 90), mm de 1.0 à 6.3, n=7 |
| gagnée | Recurrent laryngeal nerve | droite | `vaisseau` n'entre dans aucun vaisseau | 1/18 points ; Right brachiocephalic vein (1) | 0/19 points |
| gagnée | Recurrent laryngeal nerve | droite | `cote` en arrière et en dedans du lobe de la thyroïde | aucun point dans la fenêtre (n=1) | 100 % (il faut 90), mm de 2.4 à 4.5, n=2 |
| gagnée | Medial brachial cutaneous nerve | gauche | `longe` devient sous-cutané : au contact du fascia du bras | 86 % (il faut 90), mm de -7.5 à 10.3, n=22 | 90 % (il faut 90), mm de -7.6 à 10.3, n=22 |
| gagnée | Ulnar nerve | droite | `passe` devant le bord antérieur du grand dorsal, médial à l'artère brachiale | 4.0 mm | 3.9 mm |
| gagnée | Superficial branch of ulnar nerve | gauche | `sous` sous le toit du canal de Guyon (dans le modèle, la nappe du rétinaculum passe devant les vaisseaux ulnaires : c'est le ligament palmaire du carpe) | 85 % (il faut 90), mm de 2.0 à 4.0, n=7 | 100 % (il faut 90), mm de 3.0 à 6.0, n=6 |
| gagnée | Common palmar digital branches of ulnar nerve | gauche | `cote` en avant des tendons fléchisseurs, jamais derrière eux | 80 % (il faut 90), mm de 0.5 à 1.8, n=5 | 100 % (il faut 90), mm de -0.1 à 1.7, n=6 |
| perdue | Ophthalmic nerve | gauche | `continu` d'un seul tenant, chaque morceau attaché | 1 morceau(x), 0 sans attache | 2 morceau(x), 1 sans attache |
| perdue | Abducens nerve (VI) | gauche | `vaisseau` n'entre dans aucun vaisseau | 0/21 points | 2/21 points ; Inferior petrosal sinus.l (1), Anterior inferior cerebellar artery.l (1) |
| perdue | Olfactory nerve (I) | droite | `cote` le tractus chemine sous le lobe frontal, dans le sillon olfactif | 100 % (il faut 90), mm de 4.8 à 5.6, n=5 | 83 % (il faut 90), mm de 4.7 à 7.0, n=6 |
| perdue | Recurrent laryngeal nerve | gauche | `vaisseau` n'entre dans aucun vaisseau | 0/29 points | 1/29 points ; Aortic arch (1) |
| perdue | Supraclavicular nerves | gauche | `cote` émerge au bord postérieur du sterno-cléido-mastoïdien, au point nerveux | 100 % (il faut 90), mm de 2.0 à 5.5, n=3 | 75 % (il faut 90), mm de 0.2 à 6.1, n=4 |
| perdue | Median nerve | gauche | `nerf` ne se confond avec aucun autre nerf | 1/104 points ; Anterior interosseous nerve of forearm.l (1) | 2/104 points ; Ulnar nerve.l (1), Anterior interosseous nerve of forearm.l (1) |
| perdue | Ulnar nerve | droite | `passe` médial à l'artère, en dedans de la pointe du M | 2.4 mm | 2.9 mm |
| perdue | Medial brachial cutaneous nerve | droite | `nerf` ne se confond avec aucun autre nerf | 1/42 points ; Medial antebrachial cutaneous nerve.r (1) | 2/42 points ; Ulnar nerve.r (1), Medial antebrachial cutaneous nerve.r (1) |
| perdue | Superficial branch of ulnar nerve | gauche | `os` n'entre dans aucun os | 0/10 points | 1/10 points ; Pisiform bone.l (1, 0.5 mm) |
| perdue | Common palmar digital branches of ulnar nerve | droite | `vaisseau` n'entre dans aucun vaisseau | 0/27 points | 1/28 points ; Proper palmar digital arteries.r (1) |

Par nerf et par côté (les autres n'ont aucune règle qui change) :

| Nerf | Côté | Gagnées | Perdues | Inchangées |
|---|---|---|---|---|
| Olfactory nerve (I) | gauche | 1 | 0 | 12 |
| Ophthalmic nerve | gauche | 1 | 1 | 15 |
| Nerve to mylohyoid muscle | gauche | 2 | 0 | 13 |
| Abducens nerve (VI) | gauche | 0 | 1 | 19 |
| Facial nerve (VII) | gauche | 2 | 0 | 22 |
| Olfactory nerve (I) | droite | 0 | 1 | 12 |
| Abducens nerve (VI) | droite | 1 | 0 | 19 |
| Recurrent laryngeal nerve | gauche | 0 | 1 | 19 |
| Lesser occipital nerve | gauche | 1 | 0 | 15 |
| Great auricular nerve | gauche | 1 | 0 | 17 |
| Supraclavicular nerves | gauche | 1 | 1 | 13 |
| Phrenic nerve | gauche | 2 | 0 | 16 |
| Superior laryngeal nerve | droite | 1 | 0 | 17 |
| Recurrent laryngeal nerve | droite | 2 | 0 | 22 |
| Median nerve | gauche | 0 | 1 | 43 |
| Medial brachial cutaneous nerve | gauche | 1 | 0 | 13 |
| Ulnar nerve | droite | 1 | 1 | 31 |
| Medial brachial cutaneous nerve | droite | 0 | 1 | 13 |
| Superficial branch of ulnar nerve | gauche | 1 | 1 | 15 |
| Common palmar digital branches of ulnar nerve | gauche | 1 | 0 | 20 |
| Common palmar digital branches of ulnar nerve | droite | 0 | 1 | 20 |

- **Nerf médian gauche** : il a ses anciennes positions et perd quand même une règle, parce que le nerf ulnaire a bougé contre lui. L'ulnaire,
  lui, gagne une règle et en perd une : il ne remplit pas la condition pour être rendu à son tour.
- **Nerf ophtalmique gauche** : bilan nul, donc gardé, mais l'échange est discutable. Son coude passe de 100° à 51°, et sa ligne centrale se
  coupe en deux morceaux. Ils sont à 1,0 mm d'axe à axe pour un rayon de 1,4 mm : les tubes se recouvrent sans doute, à vérifier à l'écran.
- `mi-haut` et `mi-bas` : positions identiques au chiffre près, aucun score ne bouge.

## Les dix défauts les plus graves

Profondeur : distance de la ligne centrale du nerf à la surface de la structure traversée. Classement fait à la main, d'après la mesure et
le sens anatomique. Tous existaient avant ce recalcul, avec la même mesure.

1. **Nerf vague droit** (« fige ») : 5,8 mm dans le diaphragme (11 points), 1,4 mm dans la veine cave inférieure. Il manque aussi quatre passages le long de l'œsophage (6,0 à 10,0 mm du repère, pour 6 permis) et ne passe devant l'artère subclavière que sur 33 % de la fenêtre.
2. **Nerf radial, deux côtés** (« fige ») : dans le chef médial du triceps, 5,2 mm à droite et 4,5 mm à gauche. Écart déjà expliqué par une limite : ce muscle du modèle monte trop haut.
3. **Racines du plexus brachial, deux côtés** (« fige ») : C8 et T1 ne passent au-dessus de la première côte que sur 26 % (droite) et 33 % (gauche) de la fenêtre. Elles entrent dans la côte (2,5 et 1,4 mm), dans le scalène moyen (2,8 et 2,0 mm) et dans l'artère vertébrale (0,8 et 1,4 mm).
4. **Nerf vague gauche** (« fige ») : 1,5 mm dans la crosse de l'aorte, 1,0 mm dans l'aorte thoracique. Il n'est entre la carotide commune et la subclavière gauches que sur 25 % de la fenêtre.
5. **Nerf pudendal gauche** : 2,5 mm dans l'os coxal et 2,1 mm dans le sacrum (5 points sur 72).
6. **Nerfs cluniaux inférieurs droits** : discontinus, un morceau libre à 5,7 mm d'axe à axe du reste.
7. **Nerf ilio-hypogastrique gauche** : discontinu, un morceau libre à 3,4 mm d'axe à axe ; il n'émerge au bord latéral du grand psoas que sur 50 % de la fenêtre.
8. **Nerf fémoral, deux côtés** (« fige ») : sa racine L2 passe à 12 mm du repère prévu dans le psoas, pour 5 permis.
9. **Branche postérieure du nerf obturateur, deux côtés** : dans le petit adducteur, 3,8 mm à droite et 3,4 mm à gauche.
10. **Nerf thoracique long, deux côtés** : dans la deuxième côte, 1,9 mm à droite et 1,8 mm à gauche.

Juste derrière : nerf hypoglosse dans le sterno-cléido-mastoïdien (3,2 et 2,8 mm, limite déclarée), nerf musculo-cutané droit dans l'artère
circonflexe antérieure de l'humérus (1,9 mm), nerf phrénique droit dans la veine brachiocéphalique droite (1,7 mm).

Un faux « pire » à ne pas compter : le rameau médial du petit doigt droit (*Proper palmar digital branches of ulnar nerve*) échoue jusqu'à 55 mm
du repère, mais le nerf passe bien à moins de 4 mm de chacun d'eux. L'audit mesure le « tronc », et il suit à droite une autre branche.


## Échecs sans explication (505)


### `tete`

- **Abducens nerve (VI)**, gauche
  - `os` n'entre dans aucun os : 2/21 points ; Occipital bone (2, 0.3 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 2/21 points ; Inferior petrosal sinus.l (1), Anterior inferior cerebellar artery.l (1)
- **Abducens nerve (VI)**, droite
  - `os` n'entre dans aucun os : 1/21 points ; Occipital bone (1, 0.2 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 3/21 points ; Lateral pontine branches of basilar artery.r (1), Inferior petrosal sinus.r (1), Anterior inferior cerebellar artery.r (1)
- **Chorda tympani**, gauche
  - `pli` sans coude ni zigzag : coude de 55° en (26, 1565, 7), sinuosité 0.79
- **Chorda tympani**, droite
  - `pli` sans coude ni zigzag : coude de 56° en (-26, 1565, 7), sinuosité 0.79
  - `cote` en dedans et en arrière de l'artère méningée moyenne et de l'épine du sphénoïde : 50 % (il faut 60), mm de 2.4 à 5.8, n=4
- **Facial nerve (VII)**, gauche
  - `vaisseau` n'entre dans aucun vaisseau : 1/156 points ; Facial vein.l (1)
  - `cote` en avant et au-dessus du nerf VIII : 50 % (il faut 70), mm de -1.5 à 1.1, n=2
  - `passe` sort par le foramen stylo-mastoïdien : 2.5 mm
  - `cote` en dehors de la carotide externe dans la parotide : 80 % (il faut 90), mm de 4.9 à 7.8, n=5
  - `sur` ses branches passent en dehors du masséter : 79 % (il faut 90), mm de 0.0 à 4.0, n=29
  - `sur` les branches temporales croisent l'arcade zygomatique en dehors : 75 % (il faut 80), mm de 1.0 à 20.0, n=12
- **Facial nerve (VII)**, droite
  - `os` n'entre dans aucun os : 1/160 points ; Mandible (1, 1.1 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/160 points ; Facial vein.r (1)
  - `calibre` épaisseur demandée (± 15 %) : 0.9 à 1.5 mm, voulu 1.5
  - `cote` en avant et au-dessus du nerf VIII : 66 % (il faut 70), mm de -0.9 à 2.0, n=3
  - `sur` ses branches passent en dehors du masséter : 67 % (il faut 90), mm de 0.0 à 3.0, n=31
  - `couvert` trajet décrit par ses règles : 75 % du tronc
- **Glossopharyngeal nerve (IX)**, gauche
  - `vaisseau` n'entre dans aucun vaisseau : 1/52 points ; Vertebral artery.l (1)
- **Hypoglossal nerve (XII)**, gauche
  - `vaisseau` n'entre dans aucun vaisseau : 1/63 points ; External carotid artery.l (1)
  - `cote` croise la face latérale de la carotide externe : 66 % (il faut 90), mm de -1.7 à -0.3, n=3
- **Hypoglossal nerve (XII)**, droite
  - `passe` émerge par le sillon pré-olivaire : 3.4 mm
  - `cote` croise la face latérale de la carotide externe : 50 % (il faut 90), mm de -1.7 à -1.5, n=2
- **Inferior alveolar nerve**, gauche
  - `calibre` épaisseur demandée (± 15 %) : 1.4 à 1.9 mm, voulu 1.9
- **Inferior alveolar nerve**, droite
  - `calibre` épaisseur demandée (± 15 %) : 1.4 à 1.9 mm, voulu 1.9
  - `passe` canal mandibulaire : dans la branche : 1.5 mm
- **Maxillary nerve**, gauche
  - `vaisseau` n'entre dans aucun vaisseau : 1/39 points ; Angular vein.l (1)
  - `calibre` épaisseur demandée (± 15 %) : 1.7 à 2.8 mm, voulu [2.4, 2.2, 2.0, 1.9]
  - `passe` traverse le foramen rond : 1.8 mm
  - `cote` descend sous le releveur de la lèvre supérieure : 60 % (il faut 70), mm de -1.8 à 0.7, n=5
  - `passe` ses rameaux labiaux partent du bouquet infra-orbitaire : aucun point dans la fenêtre
- **Maxillary nerve**, droite
  - `vaisseau` n'entre dans aucun vaisseau : 1/39 points ; Angular vein.r (1)
  - `calibre` épaisseur demandée (± 15 %) : 1.7 à 2.8 mm, voulu [2.4, 2.2, 2.0, 1.9]
  - `cote` descend sous le releveur de la lèvre supérieure : 50 % (il faut 70), mm de -1.9 à 0.6, n=4
  - `passe` ses rameaux labiaux partent du bouquet infra-orbitaire : aucun point dans la fenêtre
- **Meningeal branch of maxillary nerve**, gauche
  - `longe` accompagne l'artère temporale superficielle : 88 % (il faut 90), mm de 0.3 à 24.4, n=9
- **Meningeal branch of maxillary nerve**, droite
  - `continu` d'un seul tenant, chaque morceau attaché : 2 morceau(x), 1 sans attache
  - `cote` contourne le col de la mandibule en arrière et en dedans : 60 % (il faut 70), mm de -0.8 à 3.8, n=5
  - `longe` accompagne l'artère temporale superficielle : 88 % (il faut 90), mm de 1.0 à 23.3, n=9
- **Mental nerve**, gauche
  - `os` n'entre dans aucun os : 1/15 points ; Lower second premolar.l (1, 0.1 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/15 points ; Inferior labial veins.l (1)
  - `pli` sans coude ni zigzag : coude de 52° en (22, 1513, 69), sinuosité 0.64
- **Mental nerve**, droite
  - `os` n'entre dans aucun os : 1/15 points ; Lower second premolar.r (1, 0.2 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/15 points ; Inferior labial veins.r (1)
  - `pli` sans coude ni zigzag : coude de 61° en (-22, 1513, 70), sinuosité 0.63
- **Nerve to mylohyoid muscle**, droite
  - `os` n'entre dans aucun os : 1/21 points ; Mandible (1, 0.0 mm)
  - `cote` en dedans de la mandibule : 85 % (il faut 90), mm de 0.0 à 1.9, n=7
  - `cote` au-dessus et en dedans de la glande submandibulaire : 33 % (il faut 70), mm de -1.8 à 0.8, n=3
- **Oculomotor nerve (III)**, gauche
  - `vaisseau` n'entre dans aucun vaisseau : 2/56 points ; Supra-orbital artery.l (1), Superior ophthalmic vein.l (1)
  - `pli` sans coude ni zigzag : coude de 110° en (18, 1602, 39), sinuosité 0.64
- **Oculomotor nerve (III)**, droite
  - `vaisseau` n'entre dans aucun vaisseau : 2/56 points ; Superior ophthalmic vein.r (1), Lacrimal artery.r (1)
  - `pli` sans coude ni zigzag : coude de 93° en (-18, 1602, 38), sinuosité 0.73
  - `passe` émerge dans la fosse interpédonculaire, au bord médial du pédoncule cérébral : 2.7 mm
  - `passe` s'engage sous l'origine de l'artère cérébrale postérieure, au-dessus du pont : 1.8 mm
- **Olfactory nerve (I)**, gauche
  - `cote` le tractus chemine sous le lobe frontal, dans le sillon olfactif : 83 % (il faut 90), mm de 4.0 à 6.5, n=6
- **Olfactory nerve (I)**, droite
  - `cote` le tractus chemine sous le lobe frontal, dans le sillon olfactif : 83 % (il faut 90), mm de 4.7 à 7.0, n=6
- **Ophthalmic nerve**, gauche
  - `continu` d'un seul tenant, chaque morceau attaché : 2 morceau(x), 1 sans attache
- **Ophthalmic nerve**, droite
  - `continu` d'un seul tenant, chaque morceau attaché : 2 morceau(x), 1 sans attache
- **Optic nerve (II)**, gauche
  - `couvert` trajet décrit par ses règles : 71 % du tronc
- **Optic nerve (II)**, droite
  - `vaisseau` n'entre dans aucun vaisseau : 1/13 points ; Long posterior ciliary arteries.r (1)
  - `cote` en dedans et au-dessus de la carotide interne, devant l'hypophyse : 50 % (il faut 70), mm de 1.1 à 2.8, n=2
  - `couvert` trajet décrit par ses règles : 76 % du tronc
- **Posterior division of mandibular nerve**, gauche
  - `os` n'entre dans aucun os : 1/10 points ; Mandible (1, 0.2 mm)
- **Posterior division of mandibular nerve**, droite
  - `os` n'entre dans aucun os : 1/10 points ; Mandible (1, 0.6 mm)
  - `cote` en dehors du ligament sphéno-mandibulaire : 50 % (il faut 60), mm de -0.0 à 1.0, n=4
- **Sensory root of trigeminal nerve**, gauche
  - `dans` colonne sensitive du trijumeau : occupe toute la hauteur du tronc cérébral : 94 % (il faut 95), mm de -8.6 à 1.9, n=19
- **Sensory root of trigeminal nerve**, droite
  - `dans` colonne sensitive du trijumeau : occupe toute la hauteur du tronc cérébral : 73 % (il faut 95), mm de -10.5 à 2.2, n=19
- **Trigeminal nerve (V)**, gauche
  - `dans` chemine dans le pont depuis ses noyaux : 75 % (il faut 90), mm de -2.5 à 0.7, n=4
  - `passe` émerge à la face antéro-latérale du pont, à la limite du pédoncule cérébelleux moyen : 3.4 mm
  - `passe` ganglion trigéminal dans la fossette trigéminale, à l'apex du rocher : 2.3 mm
- **Trigeminal nerve (V)**, droite
  - `calibre` épaisseur demandée (± 15 %) : 3.5 à 4.6 mm, voulu 4
  - `passe` émerge à la face antéro-latérale du pont, à la limite du pédoncule cérébelleux moyen : 3.0 mm
  - `hors` libre dans la citerne après son émergence : 87 % (il faut 97), mm de -1.3 à 19.2, n=8
- **Trochlear nerve (IV)**, gauche
  - `os` n'entre dans aucun os : 1/27 points ; Sphenoid bone (1, 0.4 mm)
  - `sur` croise le releveur par-dessus, sous le toit de l'orbite : 33 % (il faut 60), mm de 2.0 à 2.0, n=3
- **Trochlear nerve (IV)**, droite
  - `os` n'entre dans aucun os : 1/26 points ; Sphenoid bone (1, 0.2 mm)
  - `sur` croise le releveur par-dessus, sous le toit de l'orbite : 50 % (il faut 60), mm de 2.0 à 2.0, n=2
  - `passe` aborde l'oblique supérieur par sa face supérieure, au tiers postérieur : 2.6 mm
- **Vestibulocochlear nerve (VIII)**, gauche
  - `cote` en arrière et au-dessous du facial : 66 % (il faut 70), mm de -1.5 à 2.1, n=3
  - `passe` ses deux racines (vestibulaire et cochléaire) se rejoignent : 2.2 mm
- **Vestibulocochlear nerve (VIII)**, droite
  - `origine` naît de : Posterior cochlear nucleus : bout à 0.6 mm de la limite
  - `pli` sans coude ni zigzag : coude de 67° en (-19, 1580, -12), sinuosité 0.60

### `cou-tronc`

- **Accessory nerve (XI)**, gauche
  - `os` n'entre dans aucun os : 1/127 points ; Occipital bone (1, 0.8 mm)
  - `nerf` ne se confond avec aucun autre nerf : 5/127 points ; Supraclavicular nerves.l (2), Phrenic nerve.l (1), Lesser occipital nerve.l (1), Great auricular nerve.l (1)
- **Accessory nerve (XI)**, droite
  - `os` n'entre dans aucun os : 1/125 points ; Occipital bone (1, 0.1 mm)
  - `muscle` ne traverse aucun muscle non déclaré : 6/125 points ; Serratus posterior superior muscle.r (3, 1.7 mm), Splenius colli muscle.r (2, 1.7 mm), Rhomboid minor muscle.r (1, 1.2 mm)
  - `nerf` ne se confond avec aucun autre nerf : 6/125 points ; Transverse cervical nerve.r (2), Phrenic nerve.r (2), Lesser occipital nerve.r (1), Great auricular nerve.r (1)
  - `cote` en dedans du ventre postérieur du digastrique : 66 % (il faut 90), mm de -0.4 à 0.4, n=3
  - `cote` aborde le trapèze par sa face profonde, en avant et en dedans de son bord antérieur : 61 % (il faut 90), mm de -0.0 à 8.2, n=21
- **Great auricular nerve**, droite
  - `vaisseau` n'entre dans aucun vaisseau : 1/29 points ; Ascending cervical artery.r (1)
- **Greater occipital nerve**, gauche
  - `cote` contourne le bord inférieur de l'oblique inférieur de la tête : 66 % (il faut 90), mm de -0.8 à 0.7, n=3
- **Greater occipital nerve**, droite
  - `cote` contourne le bord inférieur de l'oblique inférieur de la tête : aucun point dans la fenêtre (n=1)
- **Greater splanchnic nerve**, gauche
  - `os` n'entre dans aucun os : 1/53 points ; Vertebra T7 (1, 1.0 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/53 points ; Accessory hemi-azygos vein (1)
  - `nerf` ne se confond avec aucun autre nerf : 3/53 points ; Sympathetic trunk.l (3)
  - `cote` descend en avant et en dedans sur la face latérale des corps vertébraux T6 à T11 : 85 % (il faut 90), mm de -3.9 à 2.0, n=28
- **Greater splanchnic nerve**, droite
  - `os` n'entre dans aucun os : 1/49 points ; Vertebra T10 (1, 0.6 mm)
- **Intercostal nerves**, gauche
  - `os` n'entre dans aucun os : 8/934 points ; Eleventh rib.l (3, 0.1 mm), Ninth rib.l (1, 0.4 mm), Costal cartilage of second rib.l (1, 0.4 mm), Costal cartilage of ninth rib.l (1, 0.4 mm), Costal cartilage of fourth rib.l (1, 0.3 mm)
  - `muscle` ne traverse aucun muscle non déclaré : 54/934 points ; Innermost intercostal muscles.l (22, 2.0 mm), Internal intercostal muscles.l (12, 1.6 mm), Diaphragm (6, 1.9 mm), External abdominal oblique muscle.l (5, 2.6 mm), Transversus thoracis muscle.l (4, 1.6 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 12/934 points ; Left superior intercostal vein (11), Posterior intercostal arteries.l (1)
  - `pli` sans coude ni zigzag : coude de 99° en (92, 1147, -67), sinuosité 0.68
  - `cote` sous la côte : dans le sillon costal, le long de son bord inférieur : 89 % (il faut 90), mm de -1.4 à 10.5, n=451
  - `cote` au-dessous de l'artère intercostale postérieure (ordre veine, artère, nerf) : 88 % (il faut 90), mm de -1.7 à 6.7, n=455
- **Intercostal nerves**, droite
  - `os` n'entre dans aucun os : 5/932 points ; Tenth rib.r (1, 0.0 mm), Ninth rib.r (1, 0.2 mm), Eleventh rib.r (1, 0.0 mm), Costal cartilage of third rib.r (1, 0.3 mm), Costal cartilage of ninth rib.r (1, 0.6 mm)
  - `muscle` ne traverse aucun muscle non déclaré : 55/932 points ; Innermost intercostal muscles.r (19, 1.9 mm), Internal intercostal muscles.r (12, 2.0 mm), Transversus abdominis muscle.r (9, 2.2 mm), External abdominal oblique muscle.r (6, 2.6 mm), Diaphragm (5, 2.0 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 16/932 points ; Right superior intercostal vein (14), Posterior intercostal arteries.r (2)
  - `cote` au-dessous de l'artère intercostale postérieure (ordre veine, artère, nerf) : 83 % (il faut 90), mm de -1.6 à 5.9, n=472
  - `entre` entre l'intercostal interne et l'intercostal intime : 79 % (il faut 80), mm de -0.3 à 11.8, n=441
  - `couvert` trajet décrit par ses règles : 71 % du tronc
- **Lesser splanchnic nerve**, droite
  - `cote` gagne la partie basse du ganglion coeliaque, en dehors de l'aorte : 75 % (il faut 90), mm de 17.6 à 24.8, n=4
- **Phrenic nerve**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 2/43 points ; Scalenus anterior muscle.r (2, 1.9 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 2/43 points ; Right brachiocephalic vein (2)
- **Recurrent laryngeal nerve**, gauche
  - `vaisseau` n'entre dans aucun vaisseau : 1/29 points ; Aortic arch (1)
  - `longe` finit au contact des muscles intrinsèques du larynx : 50 % (il faut 90), mm de -0.8 à 3.1, n=2
- **Recurrent laryngeal nerve**, droite
  - `longe` finit au contact des muscles intrinsèques du larynx : aucun point dans la fenêtre (n=1)
- **Supraclavicular nerves**, gauche
  - `cote` émerge au bord postérieur du sterno-cléido-mastoïdien, au point nerveux : 75 % (il faut 90), mm de 0.2 à 6.1, n=4
- **Supraclavicular nerves**, droite
  - `cote` émerge au bord postérieur du sterno-cléido-mastoïdien, au point nerveux : 33 % (il faut 90), mm de 4.5 à 13.1, n=3
- **Sympathetic trunk**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 5/108 points ; Inferior pharyngeal constrictor.l (3, 1.3 mm), Longus capitis muscle.l (2, 1.8 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/108 points ; Aortic arch (1)
  - `cote` devant les muscles longs de la tête et du cou : 73 % (il faut 90), mm de -3.1 à 0.5, n=15
  - `cote` en dehors et en arrière du pharynx : 80 % (il faut 90), mm de -2.7 à 0.2, n=10
- **Sympathetic trunk**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 4/109 points ; Longus capitis muscle.r (2, 1.8 mm), Longus colli muscle.r (1, 1.1 mm), Inferior pharyngeal constrictor.r (1, 1.2 mm)
  - `cote` devant les muscles longs de la tête et du cou : 73 % (il faut 90), mm de -3.0 à 1.8, n=15
  - `cote` en dehors et en arrière du pharynx : 60 % (il faut 90), mm de -2.6 à -0.2, n=10
- **Transverse cervical nerve**, gauche
  - `cote` passe en dedans de la veine jugulaire externe : 83 % (il faut 90), mm de -0.0 à 3.4, n=6
  - `cote` croise d'arrière en avant la face latérale du sterno-cléido-mastoïdien : 66 % (il faut 90), mm de -3.1 à 1.8, n=6
- **Transverse cervical nerve**, droite
  - `nerf` ne se confond avec aucun autre nerf : 3/24 points ; Accessory nerve (XI).r (2), Phrenic nerve.r (1)
  - `cote` passe en dedans de la veine jugulaire externe : 83 % (il faut 90), mm de -0.1 à 3.7, n=6
  - `cote` croise d'arrière en avant la face latérale du sterno-cléido-mastoïdien : 66 % (il faut 90), mm de -3.0 à 0.3, n=6
- **Vagus nerve (X)**, gauche
  - `fin` atteint : Oesophagus : à 0.1 mm de la limite
  - `vaisseau` n'entre dans aucun vaisseau : 4/100 points ; Aortic arch (3), Thoracic aorta (1)
  - `nerf` ne se confond avec aucun autre nerf : 3/100 points ; Roots of brachial plexus.l (3)
  - `entre` dans la gaine carotidienne, entre l'artère carotide (en dedans) et la veine jugulaire interne (en dehors) : 41 % (il faut 80), mm de 5.7 à 11.2, n=12
  - `cote` en arrière de la veine jugulaire interne dans la gaine carotidienne : 78 % (il faut 90), mm de 0.5 à 9.4, n=23
  - `cote` en avant de l'artère subclavière à l'entrée du thorax : aucun point dans la fenêtre (n=0)
  - `cote` en arrière de la bronche principale, donc du hile du poumon : 66 % (il faut 90), mm de 0.1 à 3.3, n=3
  - `entre` gauche : descend entre la carotide commune et la subclavière gauches : 25 % (il faut 80), mm de 7.5 à 11.2, n=4
  - `hors` gauche : sans entrer dans l'arc aortique : 93 % (il faut 97), mm de -1.5 à 7.2, n=15
- **Vagus nerve (X)**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 13/315 points ; Diaphragm (11, 5.8 mm), Scalenus anterior muscle.r (2, 1.7 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 7/315 points ; Abdominal aorta (3), Inferior vena cava (abdominal part) (2), Right subclavian artery (1), Bronchial arteries.r (1)
  - `nerf` ne se confond avec aucun autre nerf : 5/315 points ; Roots of brachial plexus.r (4), Supraclavicular nerves.r (1)
  - `calibre` épaisseur demandée (± 15 %) : 0.9 à 2.6 mm, voulu [0.8, 2.8, 2.8, 2.7, 2.7, 2.6, 2.6, 2.5, 2.5, 2.4, 2.4, 2.3, 2.3, 2.2, 2.1, 2, 1.8, 1.6, 1.4, 1.2, 1.1]
  - `entre` dans la gaine carotidienne, entre l'artère carotide (en dedans) et la veine jugulaire interne (en dehors) : 69 % (il faut 80), mm de 1.3 à 9.9, n=13
  - `cote` en avant de l'artère subclavière à l'entrée du thorax : 33 % (il faut 90), mm de -2.2 à 4.0, n=6
  - `cote` en arrière de la veine brachiocéphalique et de la jonction jugulo-subclavière : 83 % (il faut 90), mm de -1.9 à 1.5, n=6
  - `cote` droite : croise la face antérieure de l'artère subclavière droite : 50 % (il faut 90), mm de -2.2 à 0.7, n=4
  - `cote` droite : passe derrière l'oesophage dans son hiatus (tronc vagal postérieur) : 58 % (il faut 90), mm de 0.4 à 26.8, n=12
  - `passe` droite : face postérieure et droite de l'oesophage, y 1335 : 10.0 mm
  - `passe` droite : face postérieure et droite de l'oesophage, y 1318 : 7.6 mm
  - `passe` droite : face postérieure et droite de l'oesophage, y 1302 : 6.0 mm
  - `passe` droite : face postérieure et droite de l'oesophage, y 1262 : 6.6 mm
  - `passe` droite : contre la face droite de la trachée, y 1392 : 6.9 mm
  - `couvert` trajet décrit par ses règles : 70 % du tronc

### `ms-haut`

- **Anterior division of inferior trunk of brachial plexus**, droite
  - `cote` arrive derrière la clavicule : 66 % (il faut 90), mm de -0.7 à 1.5, n=3
- **Anterior division of middle trunk of brachial plexus**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 2/9 points ; Omohyoid muscle.l (2, 1.4 mm)
- **Anterior division of middle trunk of brachial plexus**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 2/9 points ; Serratus anterior muscle.r (1, 1.9 mm), Omohyoid muscle.r (1, 1.4 mm)
- **Anterior division of superior trunk of brachial plexus**, droite
  - `cote` arrive derrière la clavicule : 75 % (il faut 90), mm de -1.9 à 5.0, n=4
- **Axillary nerve**, gauche
  - `cote` devant puis sous le bord inférieur du subscapulaire : 80 % (il faut 90), mm de -0.9 à 5.4, n=10
- **Axillary nerve**, droite
  - `cote` devant puis sous le bord inférieur du subscapulaire : 87 % (il faut 90), mm de -1.4 à 4.5, n=8
- **Dorsal scapular nerve**, gauche
  - `dans` traverse le scalène moyen : 8 % (il faut 15), mm de -1.4 à 10.9, n=12
- **Dorsal scapular nerve**, droite
  - `dans` traverse le scalène moyen : 0 % (il faut 15), mm de 0.8 à 12.1, n=12
- **Inferior subscapular nerve**, gauche
  - `fin` atteint : Teres major : à 1.5 mm de la limite
- **Inferior subscapular nerve**, droite
  - `fin` atteint : Teres major : à 1.9 mm de la limite
- **Inferior trunk of brachial plexus**, gauche
  - `cote` sur la première côte : 80 % (il faut 90), mm de -0.8 à 3.2, n=5
- **Lateral cord of brachial plexus**, gauche
  - `suite` se prolonge par : Musculocutaneous nerve : écart 0.5 mm, diamètres 4.0 et 2.6 mm
  - `cote` se divise sur le côté latéral de l'artère : 33 % (il faut 90), mm de -0.5 à 1.1, n=3
- **Lateral cord of brachial plexus**, droite
  - `suite` se prolonge par : Musculocutaneous nerve : écart 1.0 mm, diamètres 3.7 et 2.5 mm
  - `cote` se divise sur le côté latéral de l'artère : 75 % (il faut 90), mm de -0.5 à 2.4, n=4
- **Lateral pectoral nerve**, gauche
  - `cote` croise l'artère axillaire par devant : 50 % (il faut 90), mm de -0.7 à 9.2, n=4
- **Lateral pectoral nerve**, droite
  - `pli` sans coude ni zigzag : coude de 47° en (-112, 1373, 23), sinuosité 0.77
- **Long thoracic nerve**, gauche
  - `os` n'entre dans aucun os : 2/92 points ; Second rib.l (2, 1.8 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/92 points ; Left superior intercostal vein (1)
  - `pli` sans coude ni zigzag : coude de 82° en (77, 1413, -15), sinuosité 0.68
- **Long thoracic nerve**, droite
  - `os` n'entre dans aucun os : 2/96 points ; Second rib.r (2, 1.9 mm)
  - `muscle` ne traverse aucun muscle non déclaré : 6/96 points ; Serratus anterior muscle.r (3, 1.8 mm), Latissimus dorsi muscle.r (1, 1.1 mm), Innermost intercostal muscles.r (1, 1.2 mm), External intercostal muscles.r (1, 1.0 mm)
  - `pli` sans coude ni zigzag : coude de 110° en (-46, 1458, -20), sinuosité 0.49
- **Medial brachial cutaneous nerve**, gauche
  - `nerf` ne se confond avec aucun autre nerf : 2/42 points ; Ulnar nerve.l (1), Medial antebrachial cutaneous nerve.l (1)
- **Medial brachial cutaneous nerve**, droite
  - `nerf` ne se confond avec aucun autre nerf : 2/42 points ; Ulnar nerve.r (1), Medial antebrachial cutaneous nerve.r (1)
- **Medial pectoral nerve**, gauche
  - `vaisseau` n'entre dans aucun vaisseau : 1/40 points ; Cephalic vein.l (1)
  - `pli` sans coude ni zigzag : coude de 82° en (120, 1390, 2), sinuosité 0.70
- **Medial pectoral nerve**, droite
  - `pli` sans coude ni zigzag : coude de 81° en (-120, 1389, 3), sinuosité 0.69
- **Median nerve**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 9/104 points ; Flexor digitorum profundus.l (7, 2.0 mm), Radial head of flexor digitorum superficialis.l (2, 2.9 mm)
  - `nerf` ne se confond avec aucun autre nerf : 2/104 points ; Ulnar nerve.l (1), Anterior interosseous nerve of forearm.l (1)
  - `passe` racine latérale : du faisceau latéral à la pointe du M, devant l'artère : 2.4 mm
  - `passe` descend sans ressaut devant le brachial, au-dessus du pli du coude (haut) : 2.7 mm
  - `entre` entre le fléchisseur profond et le fléchisseur superficiel des doigts (tiers moyen) : 50 % (il faut 80), mm de -0.1 à 0.9, n=8
  - `sur` devant le fléchisseur profond des doigts et le long fléchisseur du pouce : 62 % (il faut 90), mm de 0.0 à 3.0, n=24
  - `sous` passe dans le canal carpien, sous le rétinaculum des fléchisseurs : 75 % (il faut 90), mm de 4.0 à 5.0, n=4
  - `cote` juste derrière le rétinaculum, élément le plus superficiel du canal carpien : 80 % (il faut 90), mm de 0.4 à 5.5, n=5
- **Median nerve**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 6/103 points ; Flexor digitorum profundus.r (4, 2.2 mm), Radial head of flexor digitorum superficialis.r (2, 2.9 mm)
  - `nerf` ne se confond avec aucun autre nerf : 2/103 points ; Anterior interosseous nerve of forearm.r (2)
  - `passe` racine latérale : du faisceau latéral à la pointe du M, devant l'artère : 3.4 mm
  - `passe` racine latérale : du faisceau latéral à la pointe du M, devant l'artère : 2.9 mm
  - `passe` descend sans ressaut devant le brachial, au-dessus du pli du coude (haut) : 2.7 mm
  - `entre` entre le fléchisseur profond et le fléchisseur superficiel des doigts (tiers moyen) : 75 % (il faut 80), mm de -0.5 à 0.9, n=8
  - `sur` devant le fléchisseur profond des doigts et le long fléchisseur du pouce : 81 % (il faut 90), mm de 0.0 à 3.0, n=22
  - `passe` sort du canal carpien derrière l'aponévrose palmaire, entre la base de l'éminence thénar et l'axe du 3e métacarpien : 2.7 mm
- **Middle trunk of brachial plexus**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 2/9 points ; Omohyoid muscle.l (2, 1.4 mm)
- **Middle trunk of brachial plexus**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 3/9 points ; Omohyoid muscle.r (3, 1.5 mm)
- **Muscular branches of axillary nerve**, gauche
  - `sous` à la face profonde du deltoïde : 88 % (il faut 90), mm de 0.0 à 29.0, n=9
- **Muscular branches of axillary nerve**, droite
  - `sous` à la face profonde du deltoïde : 80 % (il faut 90), mm de 0.0 à 29.0, n=10
- **Muscular branches of radial nerve**, gauche
  - `pli` sans coude ni zigzag : coude de 61° en (246, 1125, -49), sinuosité 0.79
- **Muscular branches of radial nerve**, droite
  - `pli` sans coude ni zigzag : coude de 63° en (-245, 1125, -50), sinuosité 0.78
- **Musculocutaneous nerve**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 8/78 points ; Brachialis muscle.l (5, 1.6 mm), Long head of biceps brachii.l (3, 1.3 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 2/78 points ; Posterior circumflex humeral vein.l (1), Anterior circumflex humeral artery.l (1)
  - `cote` latéral à l'artère axillaire : 75 % (il faut 90), mm de 1.0 à 7.9, n=8
- **Musculocutaneous nerve**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 9/78 points ; Brachialis muscle.r (6, 1.7 mm), Long head of biceps brachii.r (3, 1.3 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/78 points ; Anterior circumflex humeral artery.r (1)
  - `suite` se prolonge par : Lateral antebrachial cutaneous nerve : écart 1.6 mm, diamètres 2.6 et 2.0 mm
  - `cote` latéral à l'artère axillaire : 85 % (il faut 90), mm de 1.2 à 5.1, n=7
  - `cote` sur la face antérieure du muscle brachial : 89 % (il faut 90), mm de -3.5 à -0.4, n=37
- **Posterior antebrachial cutaneous nerve**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 3/55 points ; Extensor carpi radialis longus.l (3, 1.6 mm)
  - `cote` derrière le septum intermusculaire latéral : 66 % (il faut 90), mm de 1.0 à 3.8, n=6
- **Posterior antebrachial cutaneous nerve**, droite
  - `os` n'entre dans aucun os : 3/59 points ; Humerus.r (3, 1.0 mm)
  - `muscle` ne traverse aucun muscle non déclaré : 6/59 points ; Extensor carpi radialis longus.r (4, 1.5 mm), Extensor carpi radialis brevis.r (2, 1.2 mm)
  - `cote` à la face postéro-latérale du coude : 85 % (il faut 90), mm de -1.5 à 8.9, n=7
- **Posterior cord of brachial plexus**, gauche
  - `cote` longe l'artère axillaire par l'arrière : 66 % (il faut 90), mm de 1.3 à 7.8, n=3
- **Posterior cord of brachial plexus**, droite
  - `suite` se prolonge par : Radial nerve : écart 1.8 mm, diamètres 4.6 et 4.8 mm
- **Radial nerve**, gauche
  - `cote` à la face postérieure de l'humérus : 83 % (il faut 90), mm de -0.4 à 4.3, n=6
  - `entre` entre les insertions des chefs latéral et médial du triceps : 66 % (il faut 80), mm de 1.2 à 3.9, n=6
  - `sous` recouvert par le chef latéral du triceps : 80 % (il faut 90), mm de 0.0 à 14.0, n=15
  - `cote` derrière le septum intermusculaire latéral, au-dessus du tiers inférieur du bras : 75 % (il faut 90), mm de 2.0 à 8.4, n=4
  - `cote` devant le septum intermusculaire latéral au tiers inférieur (il l'a traversé) : 85 % (il faut 90), mm de -1.2 à 2.4, n=7
- **Radial nerve**, droite
  - `cote` à la face postérieure de l'humérus : 85 % (il faut 90), mm de -1.2 à 5.1, n=7
  - `entre` entre les insertions des chefs latéral et médial du triceps : 66 % (il faut 80), mm de 1.0 à 4.4, n=6
  - `sous` recouvert par le chef latéral du triceps : 75 % (il faut 90), mm de 0.0 à 14.0, n=16
  - `cote` derrière le septum intermusculaire latéral, au-dessus du tiers inférieur du bras : 75 % (il faut 90), mm de 0.4 à 5.8, n=4
- **Roots of brachial plexus**, gauche
  - `os` n'entre dans aucun os : 2/57 points ; First rib.l (2, 1.4 mm)
  - `muscle` ne traverse aucun muscle non déclaré : 4/57 points ; Scalenus medius muscle.l (4, 2.0 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/57 points ; Vertebral artery.l (1)
  - `passe` C5-C6 (et la branche de C6) entre les scalènes : 6.8 mm
  - `passe` C5-C6 sortent du défilé au-dessus de C7 : 4.2 mm
  - `sur` C8 et T1 passent au-dessus de la première côte : 33 % (il faut 90), mm de 4.0 à 9.0, n=15
- **Roots of brachial plexus**, droite
  - `os` n'entre dans aucun os : 1/57 points ; First rib.r (1, 2.5 mm)
  - `muscle` ne traverse aucun muscle non déclaré : 4/57 points ; Scalenus medius muscle.r (4, 2.8 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/57 points ; Vertebral artery.r (1)
  - `passe` C5-C6 (et la branche de C6) entre les scalènes : 6.9 mm
  - `passe` C5-C6 sortent du défilé au-dessus de C7 : 4.3 mm
  - `passe` C8 et T1 passent entre le scalène antérieur et le scalène moyen : 4.0 mm
  - `sur` C8 et T1 passent au-dessus de la première côte : 26 % (il faut 90), mm de 2.0 à 8.0, n=15
- **Subclavian nerve**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 2/18 points ; Platysma.r (1, 1.2 mm), Omohyoid muscle.r (1, 1.3 mm)
- **Superior trunk of brachial plexus**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 2/10 points ; Platysma.r (1, 1.2 mm), Ascending part of trapezius muscle.r (1, 2.1 mm)
- **Suprascapular nerve**, gauche
  - `os` n'entre dans aucun os : 1/78 points ; Scapula.l (1, 0.1 mm)
  - `muscle` ne traverse aucun muscle non déclaré : 4/78 points ; Ascending part of trapezius muscle.l (3, 2.1 mm), Platysma.l (1, 1.2 mm)
  - `cote` gagne l'incisure scapulaire sous le ventre inférieur de l'omo-hyoïdien : 80 % (il faut 90), mm de 1.1 à 3.4, n=5
  - `cote` en dessous du ligament transverse supérieur de la scapula : 66 % (il faut 90), mm de 1.0 à 3.1, n=3
- **Suprascapular nerve**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 4/82 points ; Ascending part of trapezius muscle.r (3, 2.5 mm), Platysma.r (1, 1.3 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/82 points ; Suprascapular vein.r (1)
  - `cote` au-dessus et latéral au tronc moyen : 83 % (il faut 90), mm de -0.9 à 3.3, n=6
- **Thoracodorsal nerve**, gauche
  - `pli` sans coude ni zigzag : coude de 60° en (137, 1301, -63), sinuosité 0.80
  - `longe` contre les muscles subscapulaire, grand rond et grand dorsal : 80 % (il faut 90), mm de -2.3 à 9.8, n=36
- **Thoracodorsal nerve**, droite
  - `pli` sans coude ni zigzag : coude de 72° en (-135, 1304, -64), sinuosité 0.70
  - `longe` contre les muscles subscapulaire, grand rond et grand dorsal : 83 % (il faut 90), mm de -1.3 à 8.8, n=36
- **Ulnar nerve**, gauche
  - `passe` jambe médiale du M : s'écarte de la racine médiale du médian : 3.3 mm
  - `cote` dans le sillon du nerf ulnaire, contre la face postérieure de l'épicondyle médial : 66 % (il faut 90), mm de -2.5 à 1.1, n=3
  - `passe` devant le bord antérieur du grand dorsal, médial à l'artère brachiale : 4.3 mm
  - `passe` encore en avant du septum intermusculaire médial, qu'il va traverser : 3.9 mm
  - `cote` sur la face antéro-médiale du fléchisseur profond des doigts : 72 % (il faut 90), mm de -1.3 à 3.7, n=11
  - `passe` entre le fléchisseur ulnaire du carpe et le fléchisseur profond (tiers inférieur, haut) : 3.7 mm
  - `cote` médial à l'artère ulnaire dans le tiers inférieur de l'avant-bras : 87 % (il faut 90), mm de -2.5 à 2.3, n=8
- **Ulnar nerve**, droite
  - `passe` médial à l'artère, en dedans de la pointe du M : 2.9 mm
  - `passe` encore en avant du septum intermusculaire médial, qu'il va traverser : 3.9 mm
  - `entre` passe entre les deux chefs du fléchisseur ulnaire du carpe (arcade) : 75 % (il faut 80), mm de 5.5 à 9.3, n=4
  - `cote` sur la face antéro-médiale du fléchisseur profond des doigts : 36 % (il faut 90), mm de -1.6 à 3.4, n=11
  - `cote` médial à l'artère ulnaire et un peu plus profond, à la jonction des tiers moyen et inférieur de l'avant-bras : 83 % (il faut 90), mm de -2.6 à 1.0, n=6
  - `passe` entre le fléchisseur ulnaire du carpe et le fléchisseur profond (tiers inférieur, bas) : 4.3 mm
  - `cote` médial à l'artère ulnaire dans le tiers inférieur de l'avant-bras : 87 % (il faut 90), mm de -2.4 à 2.9, n=8

### `ms-bas`

- **(Communicating branch of median nerve with ulnar nerve)**, gauche
  - `vaisseau` n'entre dans aucun vaisseau : 1/6 points ; Superficial palmar arch.l (1)
  - `sur` en avant des tendons fléchisseurs : 50 % (il faut 60), mm de 1.0 à 2.0, n=4
- **Anterior interosseous nerve of forearm**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 2/34 points ; Flexor digitorum profundus.l (1, 1.1 mm), Deep head of pronator teres.l (1, 2.5 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/34 points ; Anterior interosseous artery.l (1)
  - `nerf` ne se confond avec aucun autre nerf : 4/34 points ; Median nerve.l (4)
- **Anterior interosseous nerve of forearm**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 4/35 points ; Flexor digitorum profundus.r (2, 2.0 mm), Deep head of pronator teres.r (2, 2.2 mm)
  - `nerf` ne se confond avec aucun autre nerf : 3/35 points ; Median nerve.r (3)
- **Common palmar digital branches of ulnar nerve**, droite
  - `vaisseau` n'entre dans aucun vaisseau : 1/28 points ; Proper palmar digital arteries.r (1)
  - `cote` en avant des tendons fléchisseurs, jamais derrière eux : 80 % (il faut 90), mm de 0.4 à 2.0, n=5
- **Deep branch of ulnar nerve**, gauche
  - `os` n'entre dans aucun os : 1/15 points ; Capitate bone.l (1, 0.1 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 2/15 points ; Superficial venous palmar arch.l (2)
  - `cote` naît au bord latéral du pisiforme : 50 % (il faut 90), mm de 0.8 à 2.6, n=2
- **Deep branch of ulnar nerve**, droite
  - `vaisseau` n'entre dans aucun vaisseau : 1/16 points ; Superficial venous palmar arch.r (1)
- **Dorsal branch of ulnar nerve**, gauche
  - `cote` superficiel aux tendons extenseurs : 75 % (il faut 90), mm de -1.9 à 0.1, n=4
- **Dorsal branch of ulnar nerve**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 3/36 points ; Humeral head of flexor carpi ulnaris.r (2, 1.4 mm), Pronator quadratus.r (1, 1.2 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/36 points ; Dorsal venous network of hand.r (1)
  - `hors` profond au fléchisseur ulnaire du carpe, sans le traverser : 85 % (il faut 97), mm de -1.2 à 6.9, n=7
  - `cote` superficiel aux tendons extenseurs : 77 % (il faut 90), mm de -2.3 à 1.1, n=9
- **Dorsal digital branches of radial nerve**, droite
  - `vaisseau` n'entre dans aucun vaisseau : 1/210 points ; Dorsal digital veins of hand.r (1)
- **Palmar branch of median nerve**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 3/27 points ; Flexor carpi radialis.l (2, 1.6 mm), Humero-ulnar head of flexor digitorum superficialis.l (1, 1.5 mm)
- **Palmar branch of median nerve**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 3/28 points ; Flexor carpi radialis.r (2, 1.7 mm), Humero-ulnar head of flexor digitorum superficialis.r (1, 1.5 mm)
- **Palmar branch of ulnar nerve**, droite
  - `cote` descend en avant de l'artère ulnaire : 84 % (il faut 90), mm de 0.5 à 8.0, n=13
- **Proper palmar digital branches of ulnar nerve**, droite
  - `cote` nerf médial du petit doigt : sous le court palmaire : aucun point dans la fenêtre (n=0)
  - `sur` en avant des muscles hypothénariens : 0 % (il faut 90), mm de 0.0 à 0.0, n=6
  - `passe` nerf médial du petit doigt, devant l'éminence hypothénar : 55.4 mm
  - `passe` nerf médial du petit doigt, devant l'éminence hypothénar : 45.0 mm
  - `passe` nerf médial du petit doigt, devant l'éminence hypothénar : 35.3 mm
  - `passe` nerf médial du petit doigt, devant l'éminence hypothénar : 26.3 mm
  - `passe` nerf médial du petit doigt, devant l'éminence hypothénar : 18.7 mm
  - `passe` nerf médial du petit doigt, devant l'éminence hypothénar : 13.7 mm
  - `cote` en avant du cinquième métacarpien : aucun point dans la fenêtre (n=0)
- **Superficial branch of radial nerve**, droite
  - `vaisseau` n'entre dans aucun vaisseau : 1/98 points ; Radial recurrent artery.r (1)
- **Superficial branch of ulnar nerve**, gauche
  - `os` n'entre dans aucun os : 1/10 points ; Pisiform bone.l (1, 0.5 mm)
- **Superficial branch of ulnar nerve**, droite
  - `hors` à côté du tendon du fléchisseur ulnaire du carpe : 90 % (il faut 97), mm de -1.4 à 4.9, n=10

### `mi-haut`

- **Anterior branch of obturator nerve**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 2/41 points ; Adductor longus.l (2, 1.6 mm)
- **Anterior branch of obturator nerve**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 2/41 points ; Sartorius muscle.r (1, 2.3 mm), Adductor longus.r (1, 1.7 mm)
- **Anterior cutaneous branches of femoral nerve**, gauche
  - `vaisseau` n'entre dans aucun vaisseau : 1/36 points ; Femoral vein.l (1)
  - `cote` naît en dehors de l'artère fémorale : 66 % (il faut 90), mm de 3.5 à 12.7, n=3
  - `passe` en dehors de l'artère, puis devant elle et le sartorius : 5.2 mm
- **Anterior cutaneous branches of femoral nerve**, droite
  - `vaisseau` n'entre dans aucun vaisseau : 1/35 points ; Femoral vein.r (1)
  - `nerf` ne se confond avec aucun autre nerf : 2/35 points ; Femoral nerve.r (2)
  - `cote` naît en dehors de l'artère fémorale : 66 % (il faut 90), mm de 3.1 à 12.4, n=3
  - `passe` en dehors de l'artère, puis devant elle et le sartorius : 4.1 mm
- **Femoral branch of genitofemoral nerve**, droite
  - `vaisseau` n'entre dans aucun vaisseau : 1/55 points ; Superficial circumflex iliac vein.r (1)
  - `nerf` ne se confond avec aucun autre nerf : 2/55 points ; Genital branch of genitofemoral nerve.r (2)
- **Femoral nerve**, gauche
  - `calibre` épaisseur demandée (± 15 %) : 3.3 à 4.9 mm, voulu [3.5, 5, 5, 5, 5]
  - `dans` ses racines L2, L3 et L4 se réunissent dans l'épaisseur du grand psoas : 40 % (il faut 50), mm de -9.9 à 20.7, n=44
  - `entre` dans la gouttière entre le grand psoas et l'iliaque : 60 % (il faut 80), mm de 3.6 à 12.0, n=25
  - `cote` son rameau pour le vaste médial descend en dehors de l'artère fémorale : 78 % (il faut 90), mm de 0.4 à 8.6, n=23
  - `sous` sous le sartorius : 78 % (il faut 90), mm de 1.0 à 6.0, n=19
  - `passe` dans le triangle fémoral puis avec le rameau du vaste médial, en dehors du saphène : 6.3 mm
  - `passe` dans le triangle fémoral puis avec le rameau du vaste médial, en dehors du saphène : 6.7 mm
  - `passe` sa racine L2 descend dans le psoas : 12.3 mm
- **Femoral nerve**, droite
  - `calibre` épaisseur demandée (± 15 %) : 3.3 à 4.9 mm, voulu [3.5, 5, 5, 5, 5]
  - `dans` ses racines L2, L3 et L4 se réunissent dans l'épaisseur du grand psoas : 40 % (il faut 50), mm de -8.9 à 19.9, n=44
  - `cote` sort au bord latéral du grand psoas et le longe : 78 % (il faut 90), mm de -4.0 à 2.5, n=23
  - `entre` dans la gouttière entre le grand psoas et l'iliaque : 57 % (il faut 80), mm de 3.3 à 11.4, n=26
  - `cote` son rameau pour le vaste médial descend en dehors de l'artère fémorale : 82 % (il faut 90), mm de 0.4 à 8.4, n=23
  - `sous` sous le sartorius : 78 % (il faut 90), mm de 0.0 à 6.0, n=19
  - `passe` dans le triangle fémoral puis avec le rameau du vaste médial, en dehors du saphène : 5.9 mm
  - `passe` dans le triangle fémoral puis avec le rameau du vaste médial, en dehors du saphène : 7.0 mm
  - `passe` sa racine L2 descend dans le psoas : 12.2 mm
- **Genital branch of genitofemoral nerve**, gauche
  - `cote` entre dans l'anneau inguinal profond, en dehors de l'artère épigastrique inférieure : 66 % (il faut 90), mm de 4.4 à 10.5, n=3
- **Genital branch of genitofemoral nerve**, droite
  - `cote` entre dans l'anneau inguinal profond, en dehors de l'artère épigastrique inférieure : 66 % (il faut 90), mm de 4.4 à 10.7, n=3
  - `cote` dans le canal inguinal, au-dessus du ligament inguinal : 83 % (il faut 90), mm de 3.5 à 10.7, n=6
- **Genitofemoral nerve**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 2/21 points ; Ventral parts of lateral intertransversarii lumborum muscles.l (2, 1.5 mm)
- **Ilio-inguinal nerve**, gauche
  - `cote` dans le canal inguinal, au-dessus du ligament inguinal : 81 % (il faut 90), mm de 0.5 à 5.2, n=22
  - `sous` sous l'aponévrose de l'oblique externe : 75 % (il faut 90), mm de 1.0 à 7.0, n=16
  - `passe` dans le canal inguinal, entre le ligament et l'aponévrose de l'oblique externe : 4.4 mm
- **Ilio-inguinal nerve**, droite
  - `cote` dans le canal inguinal, au-dessus du ligament inguinal : 77 % (il faut 90), mm de 0.4 à 4.7, n=22
  - `sous` sous l'aponévrose de l'oblique externe : 75 % (il faut 90), mm de 2.0 à 7.0, n=16
  - `passe` dans le canal inguinal, entre le ligament et l'aponévrose de l'oblique externe : 4.0 mm
- **Iliohypogastric nerve**, gauche
  - `continu` d'un seul tenant, chaque morceau attaché : 2 morceau(x), 1 sans attache
  - `cote` émerge au bord latéral du grand psoas, en haut : 50 % (il faut 90), mm de 0.7 à 10.0, n=4
- **Iliohypogastric nerve**, droite
  - `cote` émerge au bord latéral du grand psoas, en haut : 75 % (il faut 90), mm de -1.4 à 9.7, n=4
- **Inferior clunial nerves**, gauche
  - `passe` ses rameaux partent du même point : 1.5 mm
- **Inferior clunial nerves**, droite
  - `continu` d'un seul tenant, chaque morceau attaché : 3 morceau(x), 1 sans attache
  - `passe` ses rameaux partent du même point : 1.7 mm
- **Inferior gluteal nerve**, gauche
  - `sous` sous le grand fessier : 85 % (il faut 90), mm de 0.0 à 20.0, n=7
  - `passe` se divise sous le grand fessier : 3.1 mm
- **Inferior gluteal nerve**, droite
  - `continu` d'un seul tenant, chaque morceau attaché : 2 morceau(x), 1 sans attache
  - `nerf` ne se confond avec aucun autre nerf : 2/24 points ; Sciatic nerve.r (2)
  - `calibre` épaisseur demandée (± 15 %) : 2.3 à 3.3 mm, voulu 2.4
  - `dans` se perd dans le grand fessier : 16 % (il faut 30), mm de -0.5 à 14.2, n=6
  - `passe` entre dans le grand fessier : 16.6 mm
- **Infrapatellar branch of saphenous nerve**, gauche
  - `os` n'entre dans aucun os : 1/14 points ; Femur.l (1, 0.1 mm)
  - `cote` contourne la face médiale du genou d'arrière en avant : 85 % (il faut 90), mm de -0.7 à 4.3, n=7
- **Infrapatellar branch of saphenous nerve**, droite
  - `cote` contourne la face médiale du genou d'arrière en avant : 75 % (il faut 90), mm de -0.5 à 5.2, n=8
- **Lateral femoral cutaneous nerve**, gauche
  - `cote` descend sur la face antérieure du muscle iliaque vers l'épine iliaque antéro-supérieure : 85 % (il faut 90), mm de -1.2 à 5.0, n=7
  - `cote` croise la face antérieure du sartorius : 83 % (il faut 90), mm de -0.8 à 12.6, n=6
  - `passe` passe sous le ligament inguinal, contre le muscle iliaque, puis devant le sartorius : 4.6 mm
  - `passe` passe sous le ligament inguinal, contre le muscle iliaque, puis devant le sartorius : 4.2 mm
  - `passe` passe sous le ligament inguinal, contre le muscle iliaque, puis devant le sartorius : 4.3 mm
- **Lateral femoral cutaneous nerve**, droite
  - `cote` descend sur la face antérieure du muscle iliaque vers l'épine iliaque antéro-supérieure : 87 % (il faut 90), mm de -1.3 à 5.2, n=8
  - `cote` croise la face antérieure du sartorius : 66 % (il faut 90), mm de -0.9 à 12.1, n=6
  - `passe` passe sous le ligament inguinal, contre le muscle iliaque, puis devant le sartorius : 4.7 mm
  - `passe` passe sous le ligament inguinal, contre le muscle iliaque, puis devant le sartorius : 4.1 mm
  - `passe` passe sous le ligament inguinal, contre le muscle iliaque, puis devant le sartorius : 4.7 mm
- **Medial crural cutaneous branches of saphenous nerve**, gauche
  - `cote` croise l'artère fémorale en passant devant elle : 66 % (il faut 90), mm de 0.7 à 6.1, n=3
  - `passe` croise l'artère puis la veine fémorale en avant : 4.3 mm
- **Medial crural cutaneous branches of saphenous nerve**, droite
  - `cote` croise l'artère fémorale en passant devant elle : 66 % (il faut 90), mm de 0.7 à 8.6, n=3
  - `cote` devant le pectiné : 80 % (il faut 90), mm de 0.4 à 7.5, n=5
  - `cote` puis devant le long adducteur, sous la peau : 66 % (il faut 90), mm de -1.5 à 5.0, n=6
  - `passe` croise l'artère puis la veine fémorale en avant : 4.5 mm
  - `passe` croise l'artère puis la veine fémorale en avant : 5.2 mm
- **Middle clunial nerves**, droite
  - `cote` perce l'origine du grand fessier et devient sous-cutané : 85 % (il faut 90), mm de -1.3 à 6.0, n=7
- **Nerve to piriformis muscle**, gauche
  - `nerf` ne se confond avec aucun autre nerf : 2/25 points ; Sciatic nerve.l (2)
- **Nerve to piriformis muscle**, droite
  - `nerf` ne se confond avec aucun autre nerf : 3/25 points ; Sciatic nerve.r (3)
- **Nerve to quadratus femoris muscle**, gauche
  - `os` n'entre dans aucun os : 1/86 points ; Hip bone.l (1, 0.2 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/86 points ; Superior gluteal artery.l (1)
  - `cote` descend contre l'ischium : 88 % (il faut 90), mm de -0.7 à 1.4, n=9
  - `cote` en avant du nerf sciatique : 77 % (il faut 90), mm de 0.7 à 12.6, n=9
  - `cote` descend en dehors du corps de L5 : 55 % (il faut 90), mm de -0.3 à 6.6, n=9
- **Nerve to quadratus femoris muscle**, droite
  - `os` n'entre dans aucun os : 1/86 points ; Hip bone.r (1, 0.0 mm)
  - `muscle` ne traverse aucun muscle non déclaré : 3/86 points ; Obturator externus.r (3, 2.9 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 2/86 points ; Superior gluteal artery.r (1), Iliolumbar artery.r (1)
  - `pli` sans coude ni zigzag : coude de 51° en (-76, 841, -31), sinuosité 0.87
  - `cote` dans le bassin, devant le piriforme : 88 % (il faut 90), mm de 2.2 à 10.9, n=9
  - `cote` en avant du nerf sciatique : 77 % (il faut 90), mm de 1.7 à 13.0, n=9
  - `passe` aborde le carré fémoral par sa face antérieure : 3.4 mm
  - `cote` descend en dehors du corps de L5 : 50 % (il faut 90), mm de -0.4 à 6.9, n=8
- **Obturator nerve**, gauche
  - `cote` contre l'obturateur interne : 75 % (il faut 90), mm de -3.2 à 1.2, n=4
  - `cote` au-dessus de l'artère obturatrice : 83 % (il faut 90), mm de -0.6 à 11.4, n=6
- **Obturator nerve**, droite
  - `cote` contre l'obturateur interne : 75 % (il faut 90), mm de -3.0 à 0.8, n=4
  - `cote` au-dessus de l'artère obturatrice : 83 % (il faut 90), mm de -1.0 à 11.3, n=6
- **Perineal nerve**, gauche
  - `pli` sans coude ni zigzag : coude de 171° en (7, 782, 13), sinuosité 0.15
  - `longe` dans l'espace superficiel du périnée, contre ses muscles : 70 % (il faut 90), mm de -0.2 à 11.4, n=10
  - `cote` gagne la face postérieure du scrotum, en dedans de la cuisse : 80 % (il faut 90), mm de 6.1 à 17.9, n=5
- **Perineal nerve**, droite
  - `pli` sans coude ni zigzag : coude de 174° en (-7, 783, 11), sinuosité 0.08
  - `cote` gagne la face postérieure du scrotum, en dedans de la cuisse : 50 % (il faut 90), mm de 6.3 à 19.8, n=6
- **Posterior branch of obturator nerve**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 2/27 points ; (Adductor minimus).l (2, 3.4 mm)
  - `dans` perfore l'obturateur externe : 14 % (il faut 15), mm de -2.2 à 19.8, n=7
  - `cote` sur la face antérieure du grand adducteur : 87 % (il faut 90), mm de -4.8 à 1.5, n=16
- **Posterior branch of obturator nerve**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 3/27 points ; (Adductor minimus).r (3, 3.8 mm)
  - `entre` derrière le court adducteur, devant le grand adducteur : 78 % (il faut 80), mm de 0.5 à 4.6, n=14
- **Posterior femoral cutaneous nerve**, gauche
  - `vaisseau` n'entre dans aucun vaisseau : 2/57 points ; Internal pudendal vein.l (1), Iliolumbar artery.l (1)
- **Posterior femoral cutaneous nerve**, droite
  - `vaisseau` n'entre dans aucun vaisseau : 3/58 points ; Superior gluteal artery.r (1), Internal pudendal vein.r (1), Iliolumbar artery.r (1)
- **Posterior root of posterior femoral cutaneous nerve**, gauche
  - `vaisseau` n'entre dans aucun vaisseau : 2/52 points ; Superior gluteal veins.l (1), Inferior gluteal veins.l (1)
  - `pli` sans coude ni zigzag : coude de 73° en (39, 920, -37), sinuosité 0.81
  - `sur` devant le sacrum : 82 % (il faut 90), mm de 0.0 à 31.0, n=52
  - `cote` devant le piriforme : 66 % (il faut 90), mm de 0.5 à 6.9, n=21
- **Posterior root of posterior femoral cutaneous nerve**, droite
  - `vaisseau` n'entre dans aucun vaisseau : 2/49 points ; Superior gluteal veins.r (1), Inferior gluteal veins.r (1)
  - `sur` devant le sacrum : 79 % (il faut 90), mm de 0.0 à 19.0, n=49
  - `cote` devant le piriforme : 75 % (il faut 90), mm de 0.4 à 5.7, n=20
- **Pudendal nerve**, gauche
  - `os` n'entre dans aucun os : 5/72 points ; Sacrum (4, 2.1 mm), Hip bone.l (1, 2.5 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/72 points ; Dorsal artery of penis.l (1)
  - `pli` sans coude ni zigzag : coude de 63° en (8, 822, 24), sinuosité 0.79
  - `cote` en dedans de l'artère pudendale interne : 80 % (il faut 90), mm de 2.3 à 11.3, n=10
  - `cote` dans le canal pudendal, contre la face médiale de l'obturateur interne : 82 % (il faut 90), mm de 1.8 à 6.3, n=17
- **Pudendal nerve**, droite
  - `sur` sort des foramens : 80 % (il faut 90), mm de 2.0 à 5.0, n=5
  - `cote` dans le canal pudendal, contre la face médiale de l'obturateur interne : 88 % (il faut 90), mm de 1.7 à 5.9, n=17
  - `cote` derrière le ligament sacro-épineux et le coccygien : 50 % (il faut 90), mm de -2.0 à -1.8, n=2
- **Saphenous nerve**, gauche
  - `os` n'entre dans aucun os : 1/173 points ; Tibia.l (1, 0.7 mm)
  - `cote` à la face médiale du genou, en arrière : 76 % (il faut 90), mm de -1.7 à 13.5, n=13
  - `passe` dans le triangle fémoral puis le canal des adducteurs, au bord latéral de l'artère : 4.0 mm
  - `passe` sa branche postérieure s'en détache au tiers supérieur de la jambe : 3.0 mm
  - `passe` son rameau du mollet part du tronc sous le condyle médial du tibia : 1.4 mm
- **Saphenous nerve**, droite
  - `os` n'entre dans aucun os : 2/173 points ; Tibia.r (2, 0.9 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 2/173 points ; Femoral artery.r (2)
  - `cote` à la face médiale du genou, en arrière : 63 % (il faut 90), mm de -1.8 à 11.2, n=11
  - `passe` son rameau du mollet part du tronc sous le condyle médial du tibia : 2.2 mm
- **Sciatic nerve**, gauche
  - `calibre` épaisseur demandée (± 15 %) : 5.2 à 9.0 mm, voulu [5, 5, 6.5, 8, 9.5, 9.5, 9.5, 9, 9, 9, 9]
  - `suite` se prolonge par : Tibial nerve : écart 0.6 mm, diamètres 8.2 et 6.0 mm
  - `cote` dans le bassin, devant le piriforme : 50 % (il faut 90), mm de -0.9 à 4.0, n=2
  - `sous` sort par le foramen infra-piriforme, sous le piriforme : aucun point dans la fenêtre (n=1)
  - `cote` en arrière des jumeaux, de l'obturateur interne et du carré fémoral : 75 % (il faut 90), mm de -2.0 à 10.6, n=8
  - `passe` se termine au sommet de la fosse poplitée, dans l'axe du nerf tibial : 3.4 mm
- **Sciatic nerve**, droite
  - `nerf` ne se confond avec aucun autre nerf : 3/104 points ; Posterior femoral cutaneous nerve.r (2), Inferior gluteal nerve.r (1)
  - `calibre` épaisseur demandée (± 15 %) : 4.8 à 9.0 mm, voulu [5, 5, 6.5, 8, 9.5, 9.5, 9.5, 9, 9, 9, 9]
  - `suite` se prolonge par : Tibial nerve : écart 6.3 mm, diamètres 8.2 et 6.0 mm
  - `cote` dans le bassin, devant le piriforme : aucun point dans la fenêtre (n=1)
  - `cote` en arrière des jumeaux, de l'obturateur interne et du carré fémoral : 75 % (il faut 90), mm de -1.9 à 10.2, n=8
  - `passe` se termine au sommet de la fosse poplitée, dans l'axe du nerf tibial : 3.4 mm
- **Superior gluteal nerve**, gauche
  - `loin` à côté de l'artère glutéale supérieure, sans y entrer : 92 % (il faut 100), mm de -0.4 à 25.5, n=57
- **Superior gluteal nerve**, droite
  - `pli` sans coude ni zigzag : coude de 49° en (-87, 911, -39), sinuosité 0.79
  - `loin` à côté de l'artère glutéale supérieure, sans y entrer : 94 % (il faut 100), mm de -1.0 à 26.1, n=57

### `mi-bas`

- **Common fibular nerve**, droite
  - `nerf` ne se confond avec aucun autre nerf : 6/39 points ; Medial sural cutaneous nerve.r (4), Tibial nerve.r (2)
- **Common plantar digital branches of lateral plantar nerve**, gauche
  - `origine` naît de : Lateral plantar nerve : bout à 5.2 mm de la limite
  - `pli` sans coude ni zigzag : coude de 132° en (98, 26, 10), sinuosité 0.32
  - `passe` rameau du troisième espace : vers l'avant : 3.0 mm
- **Common plantar digital branches of lateral plantar nerve**, droite
  - `passe` rameau du troisième espace : vers l'avant : 3.5 mm
- **Common plantar digital branches of medial plantar nerve**, droite
  - `sur` du côté plantaire des métatarsiens et des muscles profonds : 80 % (il faut 90), mm de 0.0 à 18.0, n=31
  - `cote` sur la face plantaire du ligament métatarsien transverse profond : 75 % (il faut 90), mm de -0.4 à 1.9, n=4
- **Deep fibular nerve**, droite
  - `nerf` ne se confond avec aucun autre nerf : 2/93 points ; Superficial fibular nerve.r (2)
  - `sous` passe d'abord sous le long fibulaire : 33 % (il faut 60), mm de 0.0 à 1.0, n=3
  - `passe` sur le premier métatarsien, en surface du premier interosseux dorsal : 2.2 mm
- **Dorsal digital branches of deep fibular nerve**, gauche
  - `pli` sans coude ni zigzag : coude de 172° en (93, 16, 119), sinuosité 0.14
  - `cote` jusqu'au bord latéral de la phalange distale de l'hallux : 87 % (il faut 90), mm de 3.1 à 5.9, n=8
- **Dorsal digital branches of deep fibular nerve**, droite
  - `pli` sans coude ni zigzag : coude de 52° en (-83, 28, 91), sinuosité 0.84
  - `cote` jusqu'au bord latéral de la phalange distale de l'hallux : 87 % (il faut 90), mm de 2.0 à 6.8, n=8
- **Dorsal digital branches of superficial fibular nerve**, gauche
  - `hors` sous-cutané sur le dos du pied : 95 % (il faut 97), mm de -1.8 à 2.5, n=20
  - `cote` bord médial du quatrième orteil : 66 % (il faut 90), mm de 5.1 à 6.4, n=3
  - `cote` bord latéral du quatrième orteil : 88 % (il faut 90), mm de 0.7 à 5.0, n=9
- **Dorsal digital branches of superficial fibular nerve**, droite
  - `hors` sous-cutané sur le dos du pied : 95 % (il faut 97), mm de -5.0 à 2.7, n=22
  - `cote` bord latéral du quatrième orteil : 88 % (il faut 90), mm de 0.7 à 5.8, n=9
- **Intermediate dorsal cutaneous nerve of foot**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 2/44 points ; Inferior fibular retinaculum.l (2, 1.0 mm)
  - `hors` sous-cutané sur le dos du pied : 92 % (il faut 97), mm de -2.4 à 3.8, n=14
  - `sur` en surface du rétinaculum des extenseurs : 69 % (il faut 90), mm de 3.0 à 13.0, n=13
- **Intermediate dorsal cutaneous nerve of foot**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 2/47 points ; Tendon of extensor digitorum longus.r (2, 1.6 mm)
  - `vaisseau` n'entre dans aucun vaisseau : 1/47 points ; Dorsal metatarsal arteries.r (1)
  - `pli` sans coude ni zigzag : coude de 66° en (-112, 42, 5), sinuosité 0.79
  - `hors` sous-cutané sur le dos du pied : 92 % (il faut 97), mm de -1.9 à 3.1, n=14
  - `sur` en surface du rétinaculum des extenseurs : 69 % (il faut 90), mm de 1.0 à 9.0, n=13
  - `passe` rameau médial : sur le dos latéral du pied, vers le troisième espace : 3.7 mm
  - `passe` rameau latéral : vers le quatrième espace : 3.1 mm
  - `hors` ne traverse ni le court extenseur des orteils ni les tendons : 95 % (il faut 97), mm de -1.6 à 9.9, n=47
  - `sur` en surface du court extenseur des orteils, sur le dos latéral du pied : 80 % (il faut 90), mm de 1.0 à 3.0, n=10
- **Lateral plantar nerve**, gauche
  - `hors` en surface du tendon du long fléchisseur des orteils : 96 % (il faut 97), mm de -1.3 à 4.4, n=25
- **Lateral plantar nerve**, droite
  - `vaisseau` n'entre dans aucun vaisseau : 1/26 points ; Posterior tibial artery.r (1)
  - `hors` en surface du carré plantaire et du long fléchisseur de l'hallux : 96 % (il faut 97), mm de -1.2 à 6.8, n=26
- **Medial dorsal cutaneous nerve of foot**, gauche
  - `passe` en surface du rétinaculum des extenseurs : 3.9 mm
  - `passe` sur le dos du premier métatarsien : 3.1 mm
- **Medial plantar nerve**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 2/27 points ; Flexor hallucis longus.l (2, 1.3 mm)
  - `pli` sans coude ni zigzag : coude de 47° en (71, 40, -4), sinuosité 0.77
  - `calibre` épaisseur demandée (± 15 %) : 2.1 à 2.6 mm, voulu 2.6
  - `cote` contourne le calcanéus par son côté médial, sous le sustentaculum tali : 60 % (il faut 90), mm de -0.7 à 3.3, n=5
  - `hors` ne traverse pas les fléchisseurs de l'hallux : 95 % (il faut 97), mm de -1.1 à 7.1, n=21
  - `cote` latéral à l'artère plantaire médiale : 75 % (il faut 90), mm de 1.2 à 8.7, n=8
- **Medial plantar nerve**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 3/27 points ; Lateral head of flexor hallucis brevis.r (2, 1.8 mm), Flexor hallucis longus.r (1, 2.0 mm)
  - `pli` sans coude ni zigzag : coude de 57° en (-67, 38, 1), sinuosité 0.82
  - `hors` ne traverse pas les fléchisseurs de l'hallux : 95 % (il faut 97), mm de -2.0 à 8.7, n=21
  - `entre` entre l'abducteur de l'hallux et le court fléchisseur des orteils : 66 % (il faut 80), mm de 0.3 à 7.1, n=6
- **Medial sural cutaneous nerve**, droite
  - `nerf` ne se confond avec aucun autre nerf : 2/8 points ; Tibial nerve.r (1), Common fibular nerve.r (1)
  - `passe` dans le sillon des deux chefs, au bord de la petite veine saphène : 4.2 mm
  - `couvert` trajet décrit par ses règles : 75 % du tronc
- **Proper plantar digital branches of medial plantar nerve**, gauche
  - `vaisseau` n'entre dans aucun vaisseau : 1/69 points ; Plantar digital veins.l (1)
- **Proper plantar digital branches of medial plantar nerve**, droite
  - `vaisseau` n'entre dans aucun vaisseau : 1/71 points ; Medial plantar veins.r (1)
- **Superficial fibular nerve**, gauche
  - `sur` en surface du rétinaculum des extenseurs : 80 % (il faut 90), mm de 3.0 à 7.0, n=5
- **Superficial fibular nerve**, droite
  - `sur` en surface du rétinaculum des extenseurs : 83 % (il faut 90), mm de 2.0 à 3.0, n=6
- **Sural nerve**, droite
  - `cote` longe le bord latéral du tendon calcanéen : 88 % (il faut 90), mm de -0.8 à 6.9, n=17
- **Tibial nerve**, gauche
  - `cote` au bas de la fosse, passé au côté médial de l'artère poplitée, en arrière d'elle : 66 % (il faut 90), mm de -2.2 à 1.2, n=3
  - `passe` en avant du soléaire, en arrière de l'artère tibiale postérieure : 5.0 mm
  - `passe` passe sous l'arcade du soléaire, entre elle et les vaisseaux : 3.7 mm
  - `sous` sous le rétinaculum des fléchisseurs : 66 % (il faut 90), mm de 7.0 à 11.0, n=3
- **Tibial nerve**, droite
  - `nerf` ne se confond avec aucun autre nerf : 2/57 points ; Medial sural cutaneous nerve.r (2)
  - `passe` débouche sous le soléaire, en arrière de l'artère : 4.1 mm
  - `passe` passe sous l'arcade du soléaire, entre elle et les vaisseaux : 3.5 mm

## Échecs déjà expliqués par une limite du modèle (52)


### `tete`

- **Abducens nerve (VI)**, droite
  - `hors` monte devant le pont, entre lui et le clivus : 87 % (il faut 97), mm de -2.3 à 45.2, n=16 — limite : le pont du modèle touche le clivus : pas d'espace pré-pontique pour le nerf
- **Facial nerve (VII)**, gauche
  - `pli` sans coude ni zigzag : coude de 133° en (2, 1582, -15), sinuosité 0.50 — limite : genou et coude du canal facial, puis division en V dans la parotide : tournants réels
- **Facial nerve (VII)**, droite
  - `pli` sans coude ni zigzag : coude de 124° en (-3, 1581, -16), sinuosité 0.59 — limite : genou et coude du canal facial, puis division en V dans la parotide : tournants réels
- **Hypoglossal nerve (XII)**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 4/63 points ; Sternocleidomastoid muscle.l (3, 3.2 mm), Stylohyoid muscle.l (1, 1.2 mm) — limite : les carotides du modèle sont elles-mêmes dans le bord du sterno-cléido-mastoïdien : un nerf en dehors d'elles y passe forcément
- **Hypoglossal nerve (XII)**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 5/62 points ; Sternocleidomastoid muscle.r (4, 2.8 mm), Stylohyoid muscle.r (1, 1.2 mm) — limite : les carotides du modèle sont elles-mêmes dans le bord du sterno-cléido-mastoïdien : un nerf en dehors d'elles y passe forcément
- **Inferior alveolar nerve**, gauche
  - `pli` sans coude ni zigzag : coude de 105° en (20, 1507, 59), sinuosité 0.54 — limite : mesure prolongée dans un rameau dentaire, qui monte à angle droit dans l'incisive
- **Inferior alveolar nerve**, droite
  - `pli` sans coude ni zigzag : coude de 109° en (-21, 1507, 59), sinuosité 0.56 — limite : mesure prolongée dans un rameau dentaire, qui monte à angle droit dans l'incisive
- **Maxillary nerve**, gauche
  - `pli` sans coude ni zigzag : coude de 53° en (29, 1566, 70), sinuosité 0.63 — limite : coude réel au foramen infra-orbitaire : les rameaux labiaux descendent presque à angle droit
- **Maxillary nerve**, droite
  - `pli` sans coude ni zigzag : coude de 78° en (-29, 1566, 71), sinuosité 0.62 — limite : coude réel au foramen infra-orbitaire : les rameaux labiaux descendent presque à angle droit
- **Meningeal branch of maxillary nerve**, gauche
  - `pli` sans coude ni zigzag : coude de 67° en (74, 1647, -7), sinuosité 0.74 — limite : mesure prolongée dans un rameau temporal qui part en arrière, à angle droit du tronc
- **Meningeal branch of maxillary nerve**, droite
  - `pli` sans coude ni zigzag : coude de 53° en (-39, 1559, 7), sinuosité 0.74 — limite : mesure prolongée dans un rameau temporal qui part en arrière, à angle droit du tronc
- **Olfactory nerve (I)**, gauche
  - `pli` sans coude ni zigzag : coude de 102° en (2, 1601, 67), sinuosité 0.42 — limite : mesure prolongée dans un filet olfactif, qui descend à angle droit du bulbe
- **Olfactory nerve (I)**, droite
  - `pli` sans coude ni zigzag : coude de 146° en (-2, 1602, 65), sinuosité 0.25 — limite : mesure prolongée dans un filet olfactif, qui descend à angle droit du bulbe
- **Ophthalmic nerve**, droite
  - `pli` sans coude ni zigzag : coude de 68° en (-29, 1615, 81), sinuosité 0.76 — limite : coude réel : le nerf supra-orbitaire contourne le bord de l'orbite et remonte sur le front
- **Trigeminal nerve (V)**, gauche
  - `pli` sans coude ni zigzag : coude de 76° en (16, 1590, -6), sinuosité 0.77 — limite : angle réel au ganglion : la partie V3 du maillage descend presque à la verticale vers le foramen ovale
  - `cote` passe sous le sinus pétreux supérieur, au-dessus du bord du rocher : 0 % (il faut 60), mm de -0.8 à -0.2, n=2 — limite : le sinus pétreux supérieur du modèle longe le côté latéral du nerf, au même niveau que lui
- **Trigeminal nerve (V)**, droite
  - `cote` passe sous le sinus pétreux supérieur, au-dessus du bord du rocher : 0 % (il faut 60), mm de -1.5 à -1.4, n=2 — limite : le sinus pétreux supérieur du modèle longe le côté latéral du nerf, au même niveau que lui
- **Trochlear nerve (IV)**, gauche
  - `pli` sans coude ni zigzag : coude de 66° en (7, 1606, -22), sinuosité 0.73 — limite : fait réellement demi-tour derrière le mésencéphale pour venir en avant
- **Trochlear nerve (IV)**, droite
  - `pli` sans coude ni zigzag : coude de 69° en (-9, 1606, -22), sinuosité 0.72 — limite : fait réellement demi-tour derrière le mésencéphale pour venir en avant
- **Vestibular nerve**, gauche
  - `pli` sans coude ni zigzag : coude de 103° en (38, 1580, -4), sinuosité 0.39 — limite : mesure prolongée dans un rameau ampullaire, qui repart en arrière
- **Vestibular nerve**, droite
  - `pli` sans coude ni zigzag : coude de 82° en (-38, 1580, -4), sinuosité 0.52 — limite : mesure prolongée dans un rameau ampullaire, qui repart en arrière

### `cou-tronc`

- **Great auricular nerve**, gauche
  - `pli` sans coude ni zigzag : coude de 85° en (36, 1490, -5), sinuosité 0.56 — limite : demi-tour vrai autour du bord postérieur du sterno-cléido-mastoïdien : le contrôle de sinuosité (0,8 sur 30 mm) ne se règle pas par nerf
- **Great auricular nerve**, droite
  - `pli` sans coude ni zigzag : coude de 83° en (-36, 1490, -5), sinuosité 0.58 — limite : demi-tour vrai autour du bord postérieur du sterno-cléido-mastoïdien : le contrôle de sinuosité (0,8 sur 30 mm) ne se règle pas par nerf
- **Intercostal nerves**, gauche
  - `continu` d'un seul tenant, chaque morceau attaché : 11 morceau(x), 5 sans attache — limite : chaque nerf touche bien son ganglion spinal ou sa racine, que le moteur ne compte pas parmi les nerfs
- **Intercostal nerves**, droite
  - `continu` d'un seul tenant, chaque morceau attaché : 11 morceau(x), 5 sans attache — limite : chaque nerf touche bien son ganglion spinal ou sa racine, que le moteur ne compte pas parmi les nerfs
- **Lesser occipital nerve**, gauche
  - `pli` sans coude ni zigzag : coude de 76° en (41, 1511, -21), sinuosité 0.62 — limite : crochet vrai autour du nerf accessoire et du bord postérieur du muscle : le contrôle de sinuosité (0,8 sur 30 mm) ne se règle pas par nerf
- **Lesser occipital nerve**, droite
  - `pli` sans coude ni zigzag : coude de 78° en (-42, 1511, -21), sinuosité 0.61 — limite : crochet vrai autour du nerf accessoire et du bord postérieur du muscle : le contrôle de sinuosité (0,8 sur 30 mm) ne se règle pas par nerf
- **Recurrent laryngeal nerve**, gauche
  - `pli` sans coude ni zigzag : coude de 52° en (13, 1361, -23), sinuosité 0.73 — limite : boucle vraie sous l'arc aortique ou l'artère subclavière : le contrôle de sinuosité (0,8 sur 30 mm) ne se règle pas par nerf
- **Sympathetic trunk**, gauche
  - `cote` croise la face antérieure des vaisseaux intercostaux postérieurs : 4 % (il faut 70), mm de -1.4 à 3.6, n=22 — limite : les artères intercostales du modèle coupent tout droit de l'aorte à l'espace intercostal, 5 à 8 mm devant la colonne et les têtes costales, au lieu d'épouser le corps vertébral derrière la chaîne
- **Sympathetic trunk**, droite
  - `cote` croise la face antérieure des vaisseaux intercostaux postérieurs : 0 % (il faut 70), mm de -0.7 à 3.4, n=24 — limite : les artères intercostales du modèle coupent tout droit de l'aorte à l'espace intercostal, 5 à 8 mm devant la colonne et les têtes costales, au lieu d'épouser le corps vertébral derrière la chaîne
- **Transverse cervical nerve**, gauche
  - `pli` sans coude ni zigzag : coude de 70° en (32, 1468, 30), sinuosité 0.79 — limite : contourne vraiment le bord postérieur du muscle puis se divise en T : le contrôle de sinuosité (0,8 sur 30 mm) ne se règle pas par nerf
- **Transverse cervical nerve**, droite
  - `pli` sans coude ni zigzag : coude de 73° en (-32, 1468, 30), sinuosité 0.75 — limite : contourne vraiment le bord postérieur du muscle puis se divise en T : le contrôle de sinuosité (0,8 sur 30 mm) ne se règle pas par nerf
- **Vagus nerve (X)**, gauche
  - `entre` au-dessus de la bifurcation, entre la carotide interne (en dedans) et la veine jugulaire interne (en dehors) : 36 % (il faut 80), mm de 2.9 à 10.0, n=19 — limite : de y 1484 à 1530 la veine jugulaire interne du modèle passe en avant et en dedans de la carotide interne (x 28, contre 33), des deux côtés : aucun trajet n'est entre les deux vaisseaux et derrière la veine
- **Vagus nerve (X)**, droite
  - `entre` au-dessus de la bifurcation, entre la carotide interne (en dedans) et la veine jugulaire interne (en dehors) : 40 % (il faut 80), mm de 3.0 à 9.9, n=20 — limite : de y 1484 à 1530 la veine jugulaire interne du modèle passe en avant et en dedans de la carotide interne (x 28, contre 33), des deux côtés : aucun trajet n'est entre les deux vaisseaux et derrière la veine
  - `cote` droite : en dedans de la crosse de la veine azygos : 0 % (il faut 90), mm de -1.0 à 2.5, n=4 — limite : de y 1352 à 1368 la crosse azygos du modèle (x 6 à 15) est enfoncée dans la trachée et la bronche droite (x jusqu'à 14 et 17) : pas de place en dedans d'elle

### `ms-haut`

- **Radial nerve**, gauche
  - `muscle` ne traverse aucun muscle non déclaré : 19/70 points ; Coracobrachialis muscle.l (5, 1.9 mm), Medial head of triceps brachii.l (4, 4.5 mm), Lateral head of triceps brachii.l (4, 2.5 mm), Latissimus dorsi muscle.l (3, 2.5 mm), Brachialis muscle.l (2, 1.1 mm) — limite : le chef médial du triceps du modèle monte jusqu'à y = 1313 mm, collé au coraco-brachial et à l'humérus, alors que le bord inférieur du grand dorsal est à y = 1288 : sous ce tendon, aucun passage libre vers le sillon radial
- **Radial nerve**, droite
  - `muscle` ne traverse aucun muscle non déclaré : 16/69 points ; Coracobrachialis muscle.r (5, 2.2 mm), Medial head of triceps brachii.r (4, 5.2 mm), Lateral head of triceps brachii.r (4, 2.3 mm), Latissimus dorsi muscle.r (2, 2.4 mm), Brachialis muscle.r (1, 1.2 mm) — limite : le chef médial du triceps du modèle monte jusqu'à y = 1313 mm, collé au coraco-brachial et à l'humérus, alors que le bord inférieur du grand dorsal est à y = 1288 : sous ce tendon, aucun passage libre vers le sillon radial
- **Roots of brachial plexus**, gauche
  - `pli` sans coude ni zigzag : coude de 161° en (53, 1432, -10), sinuosité 0.15 — limite : éventail de cinq racines : le plus long chemin mesuré remonte d'une racine à l'autre, le coude n'existe sur aucune
- **Roots of brachial plexus**, droite
  - `pli` sans coude ni zigzag : coude de 162° en (-52, 1432, -9), sinuosité 0.15 — limite : éventail de cinq racines : le plus long chemin mesuré remonte d'une racine à l'autre, le coude n'existe sur aucune
- **Suprascapular nerve**, gauche
  - `pli` sans coude ni zigzag : coude de 79° en (141, 1383, -57), sinuosité 0.64 — limite : virage réel : le nerf contourne le bord latéral de l'épine de la scapula (incisure spino-glénoïdienne) et revient vers le bord médial dans la fosse infra-épineuse
- **Suprascapular nerve**, droite
  - `pli` sans coude ni zigzag : coude de 81° en (-141, 1382, -58), sinuosité 0.62 — limite : virage réel : le nerf contourne le bord latéral de l'épine de la scapula (incisure spino-glénoïdienne) et revient vers le bord médial dans la fosse infra-épineuse

### `ms-bas`

- **Anterior interosseous nerve of forearm**, gauche
  - `longe` accompagne l'artère interosseuse antérieure : 82 % (il faut 90), mm de -0.1 à 6.3, n=17 — limite : dans le modèle, l'artère est serrée entre membrane et fléchisseurs : à moins de 5 mm d'elle, aucun passage libre de plus de 0,1 mm pour un nerf de 1 mm de rayon (tiers moyen)
- **Anterior interosseous nerve of forearm**, droite
  - `longe` accompagne l'artère interosseuse antérieure : 82 % (il faut 90), mm de 0.7 à 6.9, n=17 — limite : dans le modèle, l'artère est serrée entre membrane et fléchisseurs : à moins de 5 mm d'elle, aucun passage libre de plus de 0,1 mm pour un nerf de 1 mm de rayon (tiers moyen)
- **Common palmar digital branches of ulnar nerve**, gauche
  - `calibre` épaisseur demandée (± 15 %) : 1.6 à 2.4 mm, voulu 1.7 — limite : erreur de mesure : la pièce est faite de deux tubes, et la mesure (surface / longueur) compte double celui du quatrième espace ; la distance de la surface à l'axe donne 1,8 mm
- **Common palmar digital branches of ulnar nerve**, droite
  - `calibre` épaisseur demandée (± 15 %) : 1.6 à 2.4 mm, voulu 1.7 — limite : erreur de mesure : la pièce est faite de deux tubes, et la mesure (surface / longueur) compte double celui du quatrième espace ; la distance de la surface à l'axe donne 1,8 mm
- **Deep branch of ulnar nerve**, gauche
  - `pli` sans coude ni zigzag : coude de 61° en (249, 838, 34), sinuosité 0.72 — limite : boucle réelle : le nerf descend entre pisiforme et hamulus, contourne celui-ci et repart à angle droit dans la paume, sur moins de 3 cm
- **Deep branch of ulnar nerve**, droite
  - `pli` sans coude ni zigzag : coude de 54° en (-247, 839, 35), sinuosité 0.71 — limite : boucle réelle : le nerf descend entre pisiforme et hamulus, contourne celui-ci et repart à angle droit dans la paume, sur moins de 3 cm
- **Posterior interosseous nerve of forearm**, gauche
  - `longe` avec l'artère interosseuse postérieure : 59 % (il faut 90), mm de 3.3 à 8.9, n=22 — limite : dans le modèle, l'artère colle à la membrane et le long abducteur du pouce la recouvre sans laisser de place ; le nerf passe en surface du muscle
- **Posterior interosseous nerve of forearm**, droite
  - `longe` avec l'artère interosseuse postérieure : 69 % (il faut 90), mm de 3.5 à 8.9, n=23 — limite : dans le modèle, l'artère colle à la membrane et le long abducteur du pouce la recouvre sans laisser de place ; le nerf passe en surface du muscle

### `mi-haut`

- **Medial crural cutaneous branches of saphenous nerve**, gauche
  - `fin` atteint : Tibia : à 317.8 mm de la limite — limite : nom faux dans le modèle : ce maillage est à la cuisse, c'est le rameau cutané antérieur médial du nerf fémoral ; les rameaux cruraux médiaux sont dans le maillage du nerf saphène. À renommer
- **Medial crural cutaneous branches of saphenous nerve**, droite
  - `fin` atteint : Tibia : à 318.2 mm de la limite — limite : nom faux dans le modèle : ce maillage est à la cuisse, c'est le rameau cutané antérieur médial du nerf fémoral ; les rameaux cruraux médiaux sont dans le maillage du nerf saphène. À renommer

### `mi-bas`

- **Proper plantar digital branches of medial plantar nerve**, droite
  - `pli` sans coude ni zigzag : coude de 81° en (-81, 5, 119), sinuosité 0.52 — limite : rameaux en V d'un seul tenant, et les deux rameaux de l'hallux se rejoignent en arcade sous la pulpe dans le modèle : la mesure passe par la pointe du V et par l'arcade et y lit un coude qui n'est pas un pli du nerf

## Nerfs entièrement conformes

- `tete` : Motor root of trigeminal nerve, Anterior division of mandibular nerve, Buccal nerve, Lingual nerve, Nerve to mylohyoid muscle (gauche seulement), Cochlear nerve, Glossopharyngeal nerve (IX) (droite seulement).
- `cou-tronc` : Superior laryngeal nerve, Phrenic nerve (gauche seulement), Sympathetic nerves, Lesser splanchnic nerve (gauche seulement).
- `cou-tronc-ganglions` : Ganglia of sympathetic trunk.
- `ms-haut` : Superior lateral brachial cutaneous nerve, Inferior lateral brachial cutaneous nerve, Medial cord of brachial plexus, Anterior division of superior trunk of brachial plexus (gauche seulement), Posterior division of superior trunk of brachial plexus, Posterior division of middle trunk of brachial plexus, Anterior division of inferior trunk of brachial plexus (gauche seulement), Posterior division of inferior trunk of brachial plexus, Superior trunk of brachial plexus (gauche seulement), Inferior trunk of brachial plexus (droite seulement), Subclavian nerve (gauche seulement), Superior subscapular nerve.
- `ms-bas` : Deep branch of radial nerve, Superficial branch of radial nerve (gauche seulement), Dorsal digital branches of radial nerve (gauche seulement), Muscular branches of median nerve, Common palmar digital branches of median nerve, Proper palmar digital branches of median nerve, Proper palmar digital branches of ulnar nerve (gauche seulement), (Communicating branch of median nerve with ulnar nerve) (droite seulement), Muscular branches of ulnar nerve, Dorsal digital branches of ulnar nerve, Palmar branch of ulnar nerve (gauche seulement), Lateral antebrachial cutaneous nerve, Medial antebrachial cutaneous nerve, Anterior branch of medial antebrachial cutaneous nerve, Posterior branch of medial antebrachial cutaneous nerve.
- `mi-haut` : Genitofemoral nerve (droite seulement), Femoral branch of genitofemoral nerve (gauche seulement), Cutaneous branch of obturator nerve, Anterior root of posterior femoral cutaneous nerve, Superior clunial nerves, Middle clunial nerves (gauche seulement).
- `mi-bas` : Common fibular nerve (gauche seulement), Deep fibular nerve (gauche seulement), Muscular branches of deep fibular nerve, Medial dorsal cutaneous nerve of foot (droite seulement), Medial sural cutaneous nerve (gauche seulement), Lateral sural cutaneous nerve, Sural communicating branch of common fibular nerve, Sural nerve (gauche seulement), Common plantar digital branches of medial plantar nerve (gauche seulement), Proper plantar digital branches of lateral plantar nerve.

## Méthode et réserves

- Extraction : 2968 structures, comme attendu. Correction à 80 tours : `cou-tronc` puis `cou-tronc-ganglions`, `tete`, `ms-haut,ms-bas`, `mi-haut,mi-bas`,
  chaque calcul dans sa copie du dépôt, deux à la fois. Aucune erreur.
- Chaque calcul lisait les autres régions à leur place de départ : un nerf de `tete` ou de `ms-haut` n'a pas vu le nouveau tracé de `cou-tronc`.
- `data/nerfs.json` : 236 clés avant et après, aucune disparue, aucune pour un nerf « fige », 74 changées.
- Pas regardé à l'écran : le mode d'emploi demande de voir chaque nerf corrigé de face et de profil, cela reste à faire.
- `data/calculs/` n'a pas été refait (hors de la demande). Il faut lancer `node outils/precalcul.mjs && node outils/versions.mjs` avant la mise en ligne :
  l'atlas lit ces fichiers, pas `data/nerfs.json`.
