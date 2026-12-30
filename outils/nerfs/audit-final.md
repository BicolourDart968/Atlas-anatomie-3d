# Audit final des nerfs

29 décembre 2026, qualité Détaillée. Remplace l'audit d'avant les quatre lots de corrections (`git show 19e33e9:outils/nerfs/audit-final.md`).

**5021 règles tenues sur 5354 ; 63 échecs expliqués par une limite du modèle, 270 non expliqués.** Un échec n'est pas toujours une erreur visible :
la relecture de l'audit précédent en jugeait environ 210 sur 499 négligeables (moins de 1,5 mm dans un voisin, point manqué de moins de 3 mm). À l'inverse, une règle
tenue ne prouve pas que le trajet est juste : le nerf radial était du mauvais côté du musculo-cutané sans que l'audit le voie, parce que les règles l'imposaient.

Mesuré avec les vaisseaux et les muscles corrigés de la même branche, sur ce que l'atlas affiche.

## Défauts connus

- Vague droit : traverse le diaphragme, qui n'a pas d'orifice dans le modèle. Vague gauche : la suite manquait dans le modèle, elle est dessinée dans `outils/tubes/retouches.py` ; contre l'œsophage il touche l'oreillette gauche (2,6 mm), où l'œsophage du modèle est déjà enfoncé.
- Vague, des deux côtés : au-dessus de y 1492, plutôt derrière la jugulaire, à cause de la place de la veine ; de y 1492 à 1466, entre les deux vaisseaux et non derrière la veine, parce que les scalènes occupent la place.
- Tronc sympathique : devant les vaisseaux intercostaux sur 10 à 14 % du trajet seulement ; ce sont les artères intercostales du modèle qu'il faudrait reprendre.
- Sciatique : entre de 3 mm dans le piriforme et de 2,5 mm dans le jumeau supérieur au foramen infra-piriforme, où la place manque.
- Glosso-pharyngien : passe devant le stylo-pharyngien au lieu de contourner son bord, où la carotide externe est enfoncée.
- Cutané médial du bras : à 5 à 9 mm du fascia brachial, contre la veine basilique. Radial : 3 mm au plus dans le bord du grand dorsal.
- Fémoral : la gouttière entre psoas et iliaque n'est tenue qu'à 62 %, les deux muscles du modèle étant trop écartés.
- Ce qui a été fait, regardé et laissé, lot par lot : `notes/tete-cou.md`, `notes/cou-thorax.md`, `notes/membre-sup.md`, `notes/membre-inf.md`.
- Surface contre surface, environ 410 couples nerf/vaisseau se pénètrent de plus de 1 mm (mesure de la session des vaisseaux), presque tous anciens ; mesuré avant les dernières corrections des nerfs.

À règles identiques, les quatre lots et la fourche des carotides font passer de 4876 à 5021 règles tenues. Les autres gains depuis les 4847 du départ viennent de règles corrigées, listées dans les notes des lots.

## Scores

| Région | Côté | Règles tenues | Nerfs conformes | Échecs expliqués | Échecs sans explication |
|---|---|---|---|---|---|
| `tete` | gauche | 416/442 | 13/25 | 10 | 16 |
| `tete` | droite | 415/444 | 14/25 | 9 | 20 |
| `cou-tronc` | gauche | 239/262 | 6/15 | 9 | 14 |
| `cou-tronc` | droite | 257/280 | 9/15 | 14 | 9 |
| `cou-tronc-ganglions` | gauche | 25/25 | 1/1 | 0 | 0 |
| `cou-tronc-ganglions` | droite | 25/25 | 1/1 | 0 | 0 |
| `ms-haut` | gauche | 524/561 | 15/33 | 7 | 30 |
| `ms-haut` | droite | 528/561 | 17/33 | 5 | 28 |
| `ms-bas` | gauche | 461/475 | 14/22 | 3 | 11 |
| `ms-bas` | droite | 460/475 | 13/22 | 3 | 12 |
| `mi-haut` | gauche | 465/509 | 10/28 | 1 | 43 |
| `mi-haut` | droite | 469/509 | 8/28 | 1 | 39 |
| `mi-bas` | gauche | 373/393 | 10/19 | 0 | 20 |
| `mi-bas` | droite | 364/393 | 7/19 | 1 | 28 |
| **Total** | | 5021/5354 | 138/286 | 63 | 270 |

## Échecs, par nerf

### `tete`

- **Olfactory nerve (I)** (gauche) : `vaisseau` n'entre dans aucun vaisseau — 1/52 points ; Recurrent artery of Heubner.l (1) ; *(limite)* `pli` sans coude ni zigzag — coude de 102° en (2, 1601, 67), sinuosité 0.42 ; `cote` le tractus chemine sous le lobe frontal, dans le sillon olfactif — 83 % (il faut 90), mm de 4.0 à 6.5, n=6
- **Optic nerve (II)** (gauche) : `couvert` trajet décrit par ses règles — 71 % du tronc
- **Trochlear nerve (IV)** (gauche) : *(limite)* `pli` sans coude ni zigzag — coude de 66° en (9, 1606, -21), sinuosité 0.73 ; `sur` croise le releveur par-dessus, sous le toit de l'orbite — 33 % (il faut 60), mm de 2.0 à 2.0, n=3
- **Trigeminal nerve (V)** (gauche) : *(limite)* `pli` sans coude ni zigzag — coude de 76° en (16, 1590, -6), sinuosité 0.77 ; `dans` chemine dans le pont depuis ses noyaux — 75 % (il faut 90), mm de -2.5 à 0.7, n=4 ; `passe` émerge à la face antéro-latérale du pont, à la limite du pédoncule cérébelleux moyen — 3.4 mm ; `passe` ganglion trigéminal dans la fossette trigéminale, à l'apex du rocher — 2.3 mm
- **Sensory root of trigeminal nerve** (gauche) : `dans` colonne sensitive du trijumeau : occupe toute la hauteur du tronc cérébral — 94 % (il faut 95), mm de -8.6 à 1.9, n=19
- **Maxillary nerve** (gauche) : *(limite)* `pli` sans coude ni zigzag — coude de 173° en (29, 1567, 69), sinuosité 0.60
- **Meningeal branch of maxillary nerve** (gauche) : *(limite)* `pli` sans coude ni zigzag — coude de 69° en (74, 1648, -7), sinuosité 0.80
- **Posterior division of mandibular nerve** (gauche) : `os` n'entre dans aucun os — 1/10 points ; Mandible (1, 0.2 mm)
- **Inferior alveolar nerve** (gauche) : *(limite)* `pli` sans coude ni zigzag — coude de 71° en (2, 1502, 70), sinuosité 0.76 ; `calibre` épaisseur demandée (± 15 %) — 1.5 à 1.9 mm, voulu 1.9
- **Mental nerve** (gauche) : `os` n'entre dans aucun os — 1/15 points ; Lower second premolar.l (1, 0.1 mm) ; `pli` sans coude ni zigzag — coude de 52° en (22, 1513, 69), sinuosité 0.64
- **Chorda tympani** (gauche) : `pli` sans coude ni zigzag — coude de 55° en (26, 1565, 7), sinuosité 0.79
- **Facial nerve (VII)** (gauche) : *(limite)* `pli` sans coude ni zigzag — coude de 134° en (2, 1582, -16), sinuosité 0.48 ; `cote` en dehors de la carotide externe dans la parotide — 50 % (il faut 90), mm de 8.1 à 9.7, n=2
- **Vestibulocochlear nerve (VIII)** (gauche) : `passe` ses deux racines (vestibulaire et cochléaire) se rejoignent — 2.2 mm
- **Vestibular nerve** (gauche) : *(limite)* `pli` sans coude ni zigzag — coude de 103° en (38, 1580, -4), sinuosité 0.39
- **Glossopharyngeal nerve (IX)** (gauche) : *(limite)* `passe` contourne le bord latéral du stylo-pharyngien — 5.3 mm
- **Hypoglossal nerve (XII)** (gauche) : *(limite)* `muscle` ne traverse aucun muscle non déclaré — 4/62 points ; Sternocleidomastoid muscle.l (3, 1.6 mm), Stylohyoid muscle.l (1, 1.3 mm) ; `cote` croise la face latérale de la carotide externe — 66 % (il faut 90), mm de 3.2 à 6.7, n=3
- **Olfactory nerve (I)** (droite) : *(limite)* `pli` sans coude ni zigzag — coude de 146° en (-2, 1602, 65), sinuosité 0.25 ; `cote` le tractus chemine sous le lobe frontal, dans le sillon olfactif — 83 % (il faut 90), mm de 4.7 à 7.0, n=6
- **Optic nerve (II)** (droite) : `cote` en dedans et au-dessus de la carotide interne, devant l'hypophyse — 50 % (il faut 70), mm de 2.2 à 3.1, n=2 ; `couvert` trajet décrit par ses règles — 76 % du tronc
- **Trochlear nerve (IV)** (droite) : `nerf` ne se confond avec aucun autre nerf — 2/26 points ; Oculomotor nerve (III).r (2) ; *(limite)* `pli` sans coude ni zigzag — coude de 68° en (-9, 1607, -21), sinuosité 0.73 ; `sur` croise le releveur par-dessus, sous le toit de l'orbite — 50 % (il faut 60), mm de 1.0 à 1.0, n=2
- **Trigeminal nerve (V)** (droite) : `calibre` épaisseur demandée (± 15 %) — 3.5 à 4.6 mm, voulu 4 ; `passe` émerge à la face antéro-latérale du pont, à la limite du pédoncule cérébelleux moyen — 3.0 mm ; `hors` libre dans la citerne après son émergence — 87 % (il faut 97), mm de -1.3 à 19.2, n=8
- **Sensory root of trigeminal nerve** (droite) : `dans` colonne sensitive du trijumeau : occupe toute la hauteur du tronc cérébral — 73 % (il faut 95), mm de -10.5 à 2.2, n=19
- **Maxillary nerve** (droite) : *(limite)* `pli` sans coude ni zigzag — coude de 43° en (-29, 1566, 71), sinuosité 0.65
- **Meningeal branch of maxillary nerve** (droite) : *(limite)* `pli` sans coude ni zigzag — coude de 57° en (-33, 1564, 9), sinuosité 0.79
- **Posterior division of mandibular nerve** (droite) : `os` n'entre dans aucun os — 1/10 points ; Mandible (1, 0.6 mm) ; `cote` en dehors du ligament sphéno-mandibulaire — 50 % (il faut 60), mm de -0.0 à 1.0, n=4
- **Inferior alveolar nerve** (droite) : *(limite)* `pli` sans coude ni zigzag — coude de 67° en (-3, 1502, 70), sinuosité 0.75 ; `calibre` épaisseur demandée (± 15 %) — 1.4 à 1.9 mm, voulu 1.9 ; `cote` sous les racines des molaires — 85 % (il faut 90), mm de 1.2 à 9.5, n=7
- **Mental nerve** (droite) : `os` n'entre dans aucun os — 1/15 points ; Lower second premolar.r (1, 0.2 mm) ; `pli` sans coude ni zigzag — coude de 61° en (-22, 1513, 70), sinuosité 0.63
- **Nerve to mylohyoid muscle** (droite) : `os` n'entre dans aucun os — 1/20 points ; Mandible (1, 0.0 mm) ; `cote` au-dessus et en dedans de la glande submandibulaire — 33 % (il faut 70), mm de -1.8 à 0.8, n=3
- **Chorda tympani** (droite) : `pli` sans coude ni zigzag — coude de 56° en (-26, 1565, 7), sinuosité 0.79
- **Abducens nerve (VI)** (droite) : *(limite)* `hors` monte devant le pont, entre lui et le clivus — 87 % (il faut 97), mm de -2.4 à 45.2, n=16
- **Facial nerve (VII)** (droite) : *(limite)* `pli` sans coude ni zigzag — coude de 125° en (-3, 1581, -16), sinuosité 0.56
- **Vestibulocochlear nerve (VIII)** (droite) : `origine` naît de : Posterior cochlear nucleus — bout à 0.6 mm de la limite ; `pli` sans coude ni zigzag — coude de 67° en (-19, 1580, -12), sinuosité 0.60
- **Vestibular nerve** (droite) : *(limite)* `pli` sans coude ni zigzag — coude de 82° en (-38, 1580, -4), sinuosité 0.52
- **Glossopharyngeal nerve (IX)** (droite) : *(limite)* `passe` contourne le bord latéral du stylo-pharyngien — 5.3 mm

### `cou-tronc`

- **Vagus nerve (X)** (gauche) : `nerf` ne se confond avec aucun autre nerf — 2/103 points ; Roots of brachial plexus.l (1), Phrenic nerve.l (1) ; *(limite)* `entre` au-dessus de la bifurcation, entre la carotide interne (en dedans) et la veine jugulaire interne (en dehors) — 76 % (il faut 80), mm de 2.7 à 6.1, n=21 ; `cote` en arrière de la bronche principale, donc du hile du poumon — 66 % (il faut 90), mm de -1.1 à 2.7, n=3 ; `cote` gauche : en arrière du phrénique sur l'arc aortique — 75 % (il faut 90), mm de 12.4 à 33.2, n=8
- **Superior laryngeal nerve** (gauche) : `cote` en dedans de l'artère carotide externe — 80 % (il faut 90), mm de 1.6 à 2.8, n=5
- **Recurrent laryngeal nerve** (gauche) : `vaisseau` n'entre dans aucun vaisseau — 1/28 points ; Aortic arch (1) ; *(limite)* `pli` sans coude ni zigzag — coude de 52° en (17, 1359, -22), sinuosité 0.73 ; `longe` finit au contact des muscles intrinsèques du larynx — 50 % (il faut 90), mm de 0.4 à 4.6, n=2
- **Greater occipital nerve** (gauche) : `cote` contourne le bord inférieur de l'oblique inférieur de la tête — 66 % (il faut 90), mm de -0.8 à 0.7, n=3
- **Lesser occipital nerve** (gauche) : *(limite)* `pli` sans coude ni zigzag — coude de 76° en (41, 1511, -21), sinuosité 0.62
- **Great auricular nerve** (gauche) : *(limite)* `pli` sans coude ni zigzag — coude de 63° en (39, 1491, -12), sinuosité 0.68
- **Transverse cervical nerve** (gauche) : `cote` passe en dedans de la veine jugulaire externe — 66 % (il faut 90), mm de -0.9 à 4.0, n=6 ; `cote` croise d'arrière en avant la face latérale du sterno-cléido-mastoïdien — 80 % (il faut 90), mm de -2.5 à 0.1, n=5
- **Supraclavicular nerves** (gauche) : *(limite)* `cote` émerge au bord postérieur du sterno-cléido-mastoïdien, au point nerveux — 50 % (il faut 90), mm de 4.5 à 10.2, n=6
- **Phrenic nerve** (gauche) : *(limite)* `cote` en arrière et en dehors de la veine jugulaire interne — 60 % (il faut 90), mm de -0.0 à 4.1, n=10 ; `cote` passe en arrière de la veine subclavière, entre elle et l'artère — 66 % (il faut 90), mm de 1.5 à 6.3, n=3
- **Intercostal nerves** (gauche) : *(limite)* `continu` d'un seul tenant, chaque morceau attaché — 11 morceau(x), 5 sans attache ; `os` n'entre dans aucun os — 1/934 points ; Costal cartilage of tenth rib.l (1, 0.2 mm)
- **Sympathetic trunk** (gauche) : *(limite)* `cote` devant les muscles longs de la tête et du cou — 86 % (il faut 90), mm de -2.1 à 5.4, n=15 ; `cote` le ganglion stellaire est devant le col de la première côte et C7-T1 — 80 % (il faut 90), mm de 3.6 à 6.9, n=5 ; *(limite)* `cote` croise la face antérieure des vaisseaux intercostaux postérieurs — 10 % (il faut 70), mm de -0.8 à 3.3, n=29
- **Greater splanchnic nerve** (gauche) : `os` n'entre dans aucun os — 1/53 points ; Vertebra T7 (1, 0.7 mm) ; `cote` descend en avant et en dedans sur la face latérale des corps vertébraux T6 à T11 — 85 % (il faut 90), mm de -1.6 à 2.1, n=28
- **Vagus nerve (X)** (droite) : *(limite)* `muscle` ne traverse aucun muscle non déclaré — 13/310 points ; Diaphragm (10, 5.1 mm), Scalenus anterior muscle.r (2, 1.5 mm), Scalenus medius muscle.r (1, 1.1 mm) ; *(limite)* `pli` sans coude ni zigzag — coude de 44° en (-19, 1575, -13), sinuosité 0.78 ; *(limite)* `entre` au-dessus de la bifurcation, entre la carotide interne (en dedans) et la veine jugulaire interne (en dehors) — 75 % (il faut 80), mm de 2.6 à 6.0, n=20 ; *(limite)* `cote` en avant de l'artère subclavière à l'entrée du thorax — 16 % (il faut 90), mm de -1.1 à 4.0, n=6 ; *(limite)* `cote` droite : croise la face antérieure de l'artère subclavière droite — 25 % (il faut 90), mm de -1.1 à 0.8, n=4 ; *(limite)* `cote` droite : en dedans de la crosse de la veine azygos — 40 % (il faut 90), mm de 0.3 à 3.0, n=5
- **Recurrent laryngeal nerve** (droite) : `fin` atteint : Lateral crico-arytenoid muscle — à 0.6 mm de la limite ; `longe` finit au contact des muscles intrinsèques du larynx — aucun point dans la fenêtre (n=1)
- **Greater occipital nerve** (droite) : `cote` contourne le bord inférieur de l'oblique inférieur de la tête — aucun point dans la fenêtre (n=1)
- **Lesser occipital nerve** (droite) : *(limite)* `pli` sans coude ni zigzag — coude de 78° en (-42, 1511, -21), sinuosité 0.61
- **Great auricular nerve** (droite) : *(limite)* `pli` sans coude ni zigzag — coude de 59° en (-38, 1491, -12), sinuosité 0.67
- **Transverse cervical nerve** (droite) : *(limite)* `pli` sans coude ni zigzag — coude de 68° en (-32, 1467, 29), sinuosité 0.79 ; `cote` passe en dedans de la veine jugulaire externe — 66 % (il faut 90), mm de -1.4 à 5.0, n=6 ; `cote` croise d'arrière en avant la face latérale du sterno-cléido-mastoïdien — 66 % (il faut 90), mm de -3.1 à 1.8, n=6
- **Supraclavicular nerves** (droite) : *(limite)* `cote` émerge au bord postérieur du sterno-cléido-mastoïdien, au point nerveux — 0 % (il faut 90), mm de 6.6 à 13.7, n=3
- **Phrenic nerve** (droite) : *(limite)* `cote` en arrière et en dehors de la veine jugulaire interne — 66 % (il faut 90), mm de -2.5 à 3.6, n=9
- **Intercostal nerves** (droite) : *(limite)* `continu` d'un seul tenant, chaque morceau attaché — 11 morceau(x), 5 sans attache ; `os` n'entre dans aucun os — 3/934 points ; Costal cartilage of tenth rib.r (2, 0.9 mm), Body of sternum (1, 0.1 mm) ; `cote` au-dessous de l'artère intercostale postérieure (ordre veine, artère, nerf) — 81 % (il faut 90), mm de -1.6 à 5.8, n=474
- **Sympathetic trunk** (droite) : *(limite)* `cote` devant les muscles longs de la tête et du cou — 78 % (il faut 90), mm de -2.1 à 5.4, n=14 ; *(limite)* `cote` croise la face antérieure des vaisseaux intercostaux postérieurs — 14 % (il faut 70), mm de -0.5 à 3.5, n=27
- **Greater splanchnic nerve** (droite) : `vaisseau` n'entre dans aucun vaisseau — 1/49 points ; Inferior vena cava (abdominal part) (1)
- **Lesser splanchnic nerve** (droite) : `cote` gagne la partie basse du ganglion coeliaque, en dehors de l'aorte — 75 % (il faut 90), mm de 16.2 à 24.6, n=4

### `cou-tronc-ganglions`


### `ms-haut`

- **Median nerve** (gauche) : `passe` descend sans ressaut devant le brachial, au-dessus du pli du coude (haut) — 3.1 mm ; `sous` passe sous l'arcade puis à la face profonde du fléchisseur superficiel des doigts — 86 % (il faut 90), mm de 0.0 à 2.0, n=15 ; `sous` passe dans le canal carpien, sous le rétinaculum des fléchisseurs — 75 % (il faut 90), mm de 4.0 à 5.0, n=4 ; `cote` juste derrière le rétinaculum, élément le plus superficiel du canal carpien — 80 % (il faut 90), mm de 0.6 à 4.5, n=5
- **Ulnar nerve** (gauche) : `passe` jambe médiale du M : s'écarte de la racine médiale du médian — 3.6 mm ; `cote` dans le sillon du nerf ulnaire, contre la face postérieure de l'épicondyle médial — 66 % (il faut 90), mm de 0.2 à 2.2, n=3 ; `passe` encore en avant du septum intermusculaire médial, qu'il va traverser — 4.3 mm ; `passe` entre le fléchisseur ulnaire du carpe et le fléchisseur profond (tiers inférieur, haut) — 5.9 mm ; `cote` médial à l'artère ulnaire dans le tiers inférieur de l'avant-bras — 75 % (il faut 90), mm de -1.5 à 0.0, n=8
- **Radial nerve** (gauche) : `cote` croise par devant les tendons du grand dorsal et du grand rond (il ne passe pas au-dessus d'eux : c'est la voie du nerf axillaire) — 85 % (il faut 90), mm de -1.1 à 7.2, n=7 ; `cote` derrière le septum intermusculaire latéral, au-dessus du tiers inférieur du bras — 75 % (il faut 90), mm de 1.1 à 7.0, n=4
- **Musculocutaneous nerve** (gauche) : `cote` latéral à l'artère axillaire — 87 % (il faut 90), mm de 1.5 à 4.4, n=8
- **Axillary nerve** (gauche) : `cote` devant puis sous le bord inférieur du subscapulaire — 70 % (il faut 90), mm de -1.0 à 5.3, n=10 ; `longe` avec l'artère circonflexe postérieure de l'humérus — 66 % (il faut 90), mm de 1.4 à 5.7, n=9 ; `cote` espace axillaire latéral : latéral au chef long du triceps — 85 % (il faut 90), mm de 9.2 à 19.4, n=7
- **Muscular branches of axillary nerve** (gauche) : `sous` à la face profonde du deltoïde — 88 % (il faut 90), mm de 0.0 à 29.0, n=9
- **Medial brachial cutaneous nerve** (gauche) : `cote` médial à l'artère axillaire, entre elle et la veine (placée en avant dans le modèle) — 80 % (il faut 90), mm de 2.0 à 11.6, n=5 ; *(limite)* `longe` perce le fascia au milieu du bras et devient sous-cutané : au contact du fascia — 41 % (il faut 90), mm de -3.5 à 8.7, n=12
- **Posterior antebrachial cutaneous nerve** (gauche) : `cote` derrière le septum intermusculaire latéral — 71 % (il faut 90), mm de 1.0 à 5.0, n=7
- **Muscular branches of radial nerve** (gauche) : `pli` sans coude ni zigzag — coude de 61° en (246, 1125, -49), sinuosité 0.79 ; `longe` rameaux au contact des muscles innervés : triceps, anconé, brachio-radial, long extenseur radial du carpe — 88 % (il faut 90), mm de -8.9 à 6.7, n=51
- **Lateral cord of brachial plexus** (gauche) : `cote` se divise sur le côté latéral de l'artère — 66 % (il faut 90), mm de 1.4 à 1.8, n=3
- **Medial cord of brachial plexus** (gauche) : `cote` sa racine du nerf médian croise l'artère par devant (branche médiale du M) — 75 % (il faut 90), mm de 0.4 à 2.2, n=4
- **Anterior division of middle trunk of brachial plexus** (gauche) : *(limite)* `muscle` ne traverse aucun muscle non déclaré — 2/9 points ; Omohyoid muscle.l (2, 1.4 mm)
- **Superior trunk of brachial plexus** (gauche) : *(limite)* `muscle` ne traverse aucun muscle non déclaré — 3/12 points ; Ascending part of trapezius muscle.l (2, 1.6 mm), Platysma.l (1, 1.1 mm)
- **Middle trunk of brachial plexus** (gauche) : *(limite)* `muscle` ne traverse aucun muscle non déclaré — 3/10 points ; Omohyoid muscle.l (3, 1.8 mm)
- **Inferior trunk of brachial plexus** (gauche) : `cote` sur la première côte — 83 % (il faut 90), mm de -0.2 à 3.6, n=6
- **Roots of brachial plexus** (gauche) : *(limite)* `pli` sans coude ni zigzag — coude de 177° en (52, 1433, -8), sinuosité 0.04
- **Dorsal scapular nerve** (gauche) : `dans` traverse le scalène moyen — 8 % (il faut 15), mm de -1.4 à 10.9, n=12
- **Long thoracic nerve** (gauche) : `cote` descend derrière les troncs du plexus — 86 % (il faut 90), mm de -2.7 à 12.0, n=22
- **Suprascapular nerve** (gauche) : *(limite)* `muscle` ne traverse aucun muscle non déclaré — 4/76 points ; Serratus anterior muscle.l (1, 1.1 mm), Platysma.l (1, 1.2 mm), External intercostal muscles.l (1, 1.4 mm), Ascending part of trapezius muscle.l (1, 1.9 mm) ; *(limite)* `pli` sans coude ni zigzag — coude de 80° en (141, 1384, -57), sinuosité 0.66
- **Lateral pectoral nerve** (gauche) : `cote` croise l'artère axillaire par devant — 75 % (il faut 90), mm de 1.6 à 10.5, n=4
- **Medial pectoral nerve** (gauche) : `pli` sans coude ni zigzag — coude de 88° en (120, 1389, 2), sinuosité 0.67
- **Inferior subscapular nerve** (gauche) : `fin` atteint : Teres major — à 1.5 mm de la limite
- **Thoracodorsal nerve** (gauche) : `pli` sans coude ni zigzag — coude de 60° en (137, 1301, -63), sinuosité 0.80 ; `longe` contre les muscles subscapulaire, grand rond et grand dorsal — 77 % (il faut 90), mm de -1.8 à 9.8, n=36
- **Median nerve** (droite) : `muscle` ne traverse aucun muscle non déclaré — 4/104 points ; Radial head of flexor digitorum superficialis.r (2, 2.7 mm), Humero-ulnar head of flexor digitorum superficialis.r (1, 1.3 mm), Flexor digitorum profundus.r (1, 1.0 mm) ; `passe` racine latérale : du faisceau latéral à la pointe du M, devant l'artère — 2.7 mm ; `sous` passe dans le canal carpien, sous le rétinaculum des fléchisseurs — 75 % (il faut 90), mm de 4.0 à 6.0, n=4
- **Ulnar nerve** (droite) : `cote` sur la face antéro-médiale du fléchisseur profond des doigts — 81 % (il faut 90), mm de -0.3 à 3.6, n=11 ; `cote` médial à l'artère ulnaire et un peu plus profond, à la jonction des tiers moyen et inférieur de l'avant-bras — 66 % (il faut 90), mm de -1.1 à 1.5, n=6 ; `passe` entre le fléchisseur ulnaire du carpe et le fléchisseur profond (tiers inférieur, haut) — 4.7 mm ; `passe` entre le fléchisseur ulnaire du carpe et le fléchisseur profond (tiers inférieur, bas) — 3.6 mm ; `cote` médial à l'artère ulnaire dans le tiers inférieur de l'avant-bras — 87 % (il faut 90), mm de -1.5 à 1.0, n=8
- **Radial nerve** (droite) : `cote` croise par devant les tendons du grand dorsal et du grand rond (il ne passe pas au-dessus d'eux : c'est la voie du nerf axillaire) — 85 % (il faut 90), mm de -1.0 à 7.2, n=7 ; `cote` devant le septum intermusculaire latéral au tiers inférieur (il l'a traversé) — 71 % (il faut 90), mm de -2.8 à 0.6, n=7
- **Musculocutaneous nerve** (droite) : `cote` sur la face antérieure du muscle brachial — 86 % (il faut 90), mm de -2.8 à -0.3, n=37
- **Axillary nerve** (droite) : `cote` devant puis sous le bord inférieur du subscapulaire — 87 % (il faut 90), mm de -1.7 à 4.4, n=8 ; `longe` avec l'artère circonflexe postérieure de l'humérus — 70 % (il faut 90), mm de 2.6 à 6.0, n=10 ; `cote` espace axillaire latéral : latéral au chef long du triceps — 85 % (il faut 90), mm de 9.9 à 18.8, n=7
- **Muscular branches of axillary nerve** (droite) : `sous` à la face profonde du deltoïde — 80 % (il faut 90), mm de 0.0 à 30.0, n=10
- **Medial brachial cutaneous nerve** (droite) : *(limite)* `longe` perce le fascia au milieu du bras et devient sous-cutané : au contact du fascia — 33 % (il faut 90), mm de -2.4 à 8.4, n=12
- **Muscular branches of radial nerve** (droite) : `pli` sans coude ni zigzag — coude de 63° en (-245, 1125, -50), sinuosité 0.78 ; `longe` rameaux au contact des muscles innervés : triceps, anconé, brachio-radial, long extenseur radial du carpe — 86 % (il faut 90), mm de -8.0 à 6.3, n=51
- **Lateral cord of brachial plexus** (droite) : `cote` se divise sur le côté latéral de l'artère — 66 % (il faut 90), mm de 1.6 à 2.7, n=3
- **Anterior division of superior trunk of brachial plexus** (droite) : `cote` arrive derrière la clavicule — 75 % (il faut 90), mm de -1.9 à 5.0, n=4
- **Anterior division of inferior trunk of brachial plexus** (droite) : `cote` arrive derrière la clavicule — 66 % (il faut 90), mm de -0.7 à 1.5, n=3
- **Middle trunk of brachial plexus** (droite) : *(limite)* `muscle` ne traverse aucun muscle non déclaré — 3/10 points ; Omohyoid muscle.r (3, 1.6 mm)
- **Inferior trunk of brachial plexus** (droite) : `cote` sur la première côte — 83 % (il faut 90), mm de -0.3 à 4.6, n=6
- **Roots of brachial plexus** (droite) : *(limite)* `pli` sans coude ni zigzag — coude de 176° en (-53, 1433, -8), sinuosité 0.06
- **Dorsal scapular nerve** (droite) : `dans` traverse le scalène moyen — 0 % (il faut 15), mm de 0.8 à 12.1, n=12
- **Suprascapular nerve** (droite) : *(limite)* `muscle` ne traverse aucun muscle non déclaré — 3/82 points ; Ascending part of trapezius muscle.r (2, 1.7 mm), Platysma.r (1, 1.5 mm) ; *(limite)* `pli` sans coude ni zigzag — coude de 79° en (-141, 1383, -57), sinuosité 0.64
- **Lateral pectoral nerve** (droite) : `pli` sans coude ni zigzag — coude de 47° en (-112, 1373, 23), sinuosité 0.77 ; `cote` croise l'artère axillaire par devant — 66 % (il faut 90), mm de 3.2 à 10.2, n=3
- **Medial pectoral nerve** (droite) : `pli` sans coude ni zigzag — coude de 81° en (-120, 1389, 3), sinuosité 0.69
- **Inferior subscapular nerve** (droite) : `fin` atteint : Teres major — à 1.9 mm de la limite
- **Thoracodorsal nerve** (droite) : `pli` sans coude ni zigzag — coude de 72° en (-135, 1304, -64), sinuosité 0.70 ; `longe` contre les muscles subscapulaire, grand rond et grand dorsal — 83 % (il faut 90), mm de 0.1 à 8.8, n=36

### `ms-bas`

- **Anterior interosseous nerve of forearm** (gauche) : *(limite)* `longe` accompagne l'artère interosseuse antérieure — 57 % (il faut 90), mm de 1.1 à 8.3, n=19
- **Posterior interosseous nerve of forearm** (gauche) : `muscle` ne traverse aucun muscle non déclaré — 3/42 points ; Extensor pollicis longus.l (2, 1.0 mm), Abductor pollicis longus.l (1, 1.2 mm) ; `vaisseau` n'entre dans aucun vaisseau — 1/42 points ; Posterior interosseous artery.l (1)
- **Palmar branch of median nerve** (gauche) : `muscle` ne traverse aucun muscle non déclaré — 3/27 points ; Flexor carpi radialis.l (2, 1.6 mm), Humero-ulnar head of flexor digitorum superficialis.l (1, 1.5 mm)
- **(Communicating branch of median nerve with ulnar nerve)** (gauche) : `sur` en avant des tendons fléchisseurs — 50 % (il faut 60), mm de 1.0 à 2.0, n=4
- **Dorsal branch of ulnar nerve** (gauche) : `cote` superficiel aux tendons extenseurs — 77 % (il faut 90), mm de -2.1 à 1.2, n=9
- **Superficial branch of ulnar nerve** (gauche) : `os` n'entre dans aucun os — 1/10 points ; Pisiform bone.l (1, 0.5 mm) ; `cote` médial à l'artère ulnaire — 50 % (il faut 90), mm de -0.4 à 1.4, n=4 ; `cote` dans le canal de Guyon, médial aux vaisseaux — 75 % (il faut 90), mm de -0.8 à -0.4, n=4
- **Deep branch of ulnar nerve** (gauche) : *(limite)* `pli` sans coude ni zigzag — coude de 60° en (249, 838, 34), sinuosité 0.73 ; `cote` naît au bord latéral du pisiforme — 50 % (il faut 90), mm de 0.8 à 2.6, n=2
- **Common palmar digital branches of ulnar nerve** (gauche) : *(limite)* `calibre` épaisseur demandée (± 15 %) — 1.6 à 2.4 mm, voulu 1.7 ; `cote` croise la convexité de l'arcade palmaire superficielle en passant derrière elle — aucun point dans la fenêtre (n=1)
- **Lateral antebrachial cutaneous nerve** (gauche) : `vaisseau` n'entre dans aucun vaisseau — 1/36 points ; Ulnar artery.l (1)
- **Anterior interosseous nerve of forearm** (droite) : *(limite)* `longe` accompagne l'artère interosseuse antérieure — 47 % (il faut 90), mm de 2.2 à 8.8, n=19 ; `cote` au bord interosseux du radius, jamais au-devant de lui — 83 % (il faut 90), mm de -1.1 à 0.4, n=6
- **Posterior interosseous nerve of forearm** (droite) : `muscle` ne traverse aucun muscle non déclaré — 3/40 points ; Extensor pollicis longus.r (2, 1.0 mm), Abductor pollicis longus.r (1, 1.1 mm) ; `vaisseau` n'entre dans aucun vaisseau — 1/40 points ; Posterior interosseous artery.r (1)
- **Superficial branch of radial nerve** (droite) : `cote` latéral à l'artère radiale, au tiers moyen — 85 % (il faut 90), mm de -0.5 à 1.5, n=20
- **Palmar branch of median nerve** (droite) : `muscle` ne traverse aucun muscle non déclaré — 3/28 points ; Flexor carpi radialis.r (2, 1.7 mm), Humero-ulnar head of flexor digitorum superficialis.r (1, 1.5 mm)
- **(Communicating branch of median nerve with ulnar nerve)** (droite) : `vaisseau` n'entre dans aucun vaisseau — 1/6 points ; Superficial venous palmar arch.r (1)
- **Dorsal branch of ulnar nerve** (droite) : `muscle` ne traverse aucun muscle non déclaré — 3/36 points ; Pronator quadratus.r (2, 1.3 mm), Humeral head of flexor carpi ulnaris.r (1, 1.3 mm) ; `cote` superficiel aux tendons extenseurs — 81 % (il faut 90), mm de -2.5 à 1.1, n=11
- **Superficial branch of ulnar nerve** (droite) : `cote` médial à l'artère ulnaire — 50 % (il faut 90), mm de -0.5 à 0.6, n=4 ; `hors` à côté du tendon du fléchisseur ulnaire du carpe — 90 % (il faut 97), mm de -1.4 à 4.9, n=10
- **Deep branch of ulnar nerve** (droite) : *(limite)* `pli` sans coude ni zigzag — coude de 54° en (-247, 839, 35), sinuosité 0.71
- **Common palmar digital branches of ulnar nerve** (droite) : *(limite)* `calibre` épaisseur demandée (± 15 %) — 1.6 à 2.4 mm, voulu 1.7 ; `cote` en avant des tendons fléchisseurs, jamais derrière eux — 80 % (il faut 90), mm de 0.4 à 2.0, n=5
- **Lateral antebrachial cutaneous nerve** (droite) : `vaisseau` n'entre dans aucun vaisseau — 2/34 points ; Ulnar artery.r (1), Radial artery.r (1)

### `mi-haut`

- **Iliohypogastric nerve** (gauche) : `origine` naît de : {'xyz': [14, 1099, -28]} — bout à 0.1 mm de la limite ; `pli` sans coude ni zigzag — coude de 58° en (30, 1107, -33), sinuosité 0.89 ; `cote` émerge au bord latéral du grand psoas, en haut — 80 % (il faut 90), mm de -4.5 à 8.4, n=5
- **Ilio-inguinal nerve** (gauche) : `sous` sous l'aponévrose de l'oblique externe — 62 % (il faut 90), mm de 1.0 à 5.0, n=16
- **Genitofemoral nerve** (gauche) : `muscle` ne traverse aucun muscle non déclaré — 2/21 points ; Ventral parts of lateral intertransversarii lumborum muscles.l (2, 1.5 mm)
- **Femoral branch of genitofemoral nerve** (gauche) : `cote` dans la gaine fémorale, en dehors et en avant de l'artère fémorale — 80 % (il faut 90), mm de 3.1 à 11.2, n=10
- **Lateral femoral cutaneous nerve** (gauche) : `cote` descend sur la face antérieure du muscle iliaque vers l'épine iliaque antéro-supérieure — 87 % (il faut 90), mm de -1.5 à 5.1, n=8 ; `cote` croise la face antérieure du sartorius — 83 % (il faut 90), mm de -0.8 à 12.6, n=6 ; `passe` passe sous le ligament inguinal, contre le muscle iliaque, puis devant le sartorius — 4.3 mm ; `passe` passe sous le ligament inguinal, contre le muscle iliaque, puis devant le sartorius — 4.2 mm
- **Femoral nerve** (gauche) : `entre` dans la gouttière entre le grand psoas et l'iliaque — 63 % (il faut 80), mm de 3.0 à 13.8, n=22 ; `cote` son rameau pour le vaste médial descend en dehors de l'artère fémorale — 86 % (il faut 90), mm de 3.2 à 7.8, n=22 ; `sous` sous le sartorius — 88 % (il faut 90), mm de 3.0 à 6.0, n=18
- **Saphenous nerve** (gauche) : `passe` sa branche postérieure s'en détache au tiers supérieur de la jambe — 1.9 mm ; `passe` son rameau du mollet part du tronc sous le condyle médial du tibia — 0.9 mm
- **Infrapatellar branch of saphenous nerve** (gauche) : `cote` contourne la face médiale du genou d'arrière en avant — 85 % (il faut 90), mm de -0.6 à 4.6, n=7
- **Medial crural cutaneous branches of saphenous nerve** (gauche) : *(limite)* `fin` atteint : Tibia — à 317.8 mm de la limite ; `cote` devant le pectiné — 80 % (il faut 90), mm de -0.7 à 6.7, n=5 ; `cote` puis devant le long adducteur, sous la peau — 83 % (il faut 90), mm de -0.1 à 3.7, n=6 ; `longe` près de la veine grande saphène — 77 % (il faut 90), mm de -1.4 à 16.8, n=9 ; `passe` croise l'artère puis la veine fémorale en avant — 4.1 mm
- **Obturator nerve** (gauche) : `cote` contre l'obturateur interne — 75 % (il faut 90), mm de -3.2 à 1.2, n=4 ; `cote` au-dessus de l'artère obturatrice — 71 % (il faut 90), mm de -0.5 à 3.6, n=7
- **Superior gluteal nerve** (gauche) : `loin` à côté de l'artère glutéale supérieure, sans y entrer — 91 % (il faut 100), mm de -0.9 à 25.3, n=57
- **Inferior gluteal nerve** (gauche) : `sous` sort par le foramen infra-piriforme, sous le piriforme — 75 % (il faut 90), mm de 1.0 à 11.0, n=4 ; `sous` sous le grand fessier — 88 % (il faut 90), mm de 0.0 à 22.0, n=9
- **Nerve to quadratus femoris muscle** (gauche) : `vaisseau` n'entre dans aucun vaisseau — 2/85 points ; Superior gluteal artery.l (1), Medial circumflex femoral veins.l (1) ; `cote` descend contre l'ischium — 88 % (il faut 90), mm de -0.1 à 1.4, n=9 ; `cote` en avant du nerf sciatique — 66 % (il faut 90), mm de 2.7 à 15.7, n=9 ; `cote` descend en dehors du corps de L5 — 55 % (il faut 90), mm de -0.3 à 6.6, n=9
- **Sciatic nerve** (gauche) : `cote` dans le bassin, devant le piriforme — aucun point dans la fenêtre (n=1) ; `sous` sort par le foramen infra-piriforme, sous le piriforme — 50 % (il faut 90), mm de 6.0 à 6.0, n=2 ; `cote` en arrière des jumeaux, de l'obturateur interne et du carré fémoral — 75 % (il faut 90), mm de -0.6 à 10.4, n=8 ; `passe` se termine au sommet de la fosse poplitée, dans l'axe du nerf tibial — 3.6 mm
- **Posterior root of posterior femoral cutaneous nerve** (gauche) : `vaisseau` n'entre dans aucun vaisseau — 1/52 points ; Inferior gluteal veins.l (1) ; `pli` sans coude ni zigzag — coude de 73° en (39, 920, -37), sinuosité 0.81 ; `sur` devant le sacrum — 82 % (il faut 90), mm de 0.0 à 31.0, n=52 ; `cote` devant le piriforme — 66 % (il faut 90), mm de 0.5 à 6.9, n=21
- **Pudendal nerve** (gauche) : `calibre` épaisseur demandée (± 15 %) — 2.4 à 2.7 mm, voulu 2.8 ; `sur` sort des foramens — 80 % (il faut 90), mm de 2.0 à 5.0, n=5 ; `cote` dans le canal pudendal, contre la face médiale de l'obturateur interne — 88 % (il faut 90), mm de 2.2 à 5.8, n=17 ; `sous` en dedans de la branche ischio-pubienne — 80 % (il faut 90), mm de 5.0 à 11.0, n=15
- **Middle clunial nerves** (gauche) : `cote` perce l'origine du grand fessier et devient sous-cutané — 83 % (il faut 90), mm de -1.9 à 4.2, n=6
- **Inferior clunial nerves** (gauche) : `passe` ses rameaux partent du même point — 1.2 mm
- **Iliohypogastric nerve** (droite) : `origine` naît de : {'xyz': [14, 1099, -28]} — bout à 0.5 mm de la limite ; `pli` sans coude ni zigzag — coude de 65° en (-30, 1106, -33), sinuosité 0.87
- **Ilio-inguinal nerve** (droite) : `cote` dans le canal inguinal, au-dessus du ligament inguinal — 85 % (il faut 90), mm de 0.0 à 4.3, n=21 ; `sous` sous l'aponévrose de l'oblique externe — 75 % (il faut 90), mm de 1.0 à 6.0, n=16
- **Genital branch of genitofemoral nerve** (droite) : `cote` dans le canal inguinal, au-dessus du ligament inguinal — 83 % (il faut 90), mm de 1.8 à 10.4, n=6
- **Lateral femoral cutaneous nerve** (droite) : `muscle` ne traverse aucun muscle non déclaré — 4/110 points ; Iliotibial tract.r (3, 1.6 mm), Transversus abdominis muscle.r (1, 1.7 mm) ; `cote` croise la face antérieure du sartorius — 80 % (il faut 90), mm de 0.8 à 11.4, n=5
- **Femoral nerve** (droite) : `entre` dans la gouttière entre le grand psoas et l'iliaque — 62 % (il faut 80), mm de 2.7 à 13.9, n=24 ; `sous` sous le sartorius — 83 % (il faut 90), mm de 3.0 à 6.0, n=18
- **Anterior cutaneous branches of femoral nerve** (droite) : `passe` en dehors de l'artère, puis devant elle et le sartorius — 4.3 mm
- **Saphenous nerve** (droite) : `passe` son rameau du mollet part du tronc sous le condyle médial du tibia — 0.7 mm
- **Infrapatellar branch of saphenous nerve** (droite) : `cote` contourne la face médiale du genou d'arrière en avant — 75 % (il faut 90), mm de -0.5 à 5.2, n=8
- **Medial crural cutaneous branches of saphenous nerve** (droite) : *(limite)* `fin` atteint : Tibia — à 318.2 mm de la limite ; `cote` puis devant le long adducteur, sous la peau — 83 % (il faut 90), mm de -1.5 à 3.7, n=6 ; `longe` près de la veine grande saphène — 77 % (il faut 90), mm de -1.6 à 15.1, n=9 ; `passe` croise l'artère puis la veine fémorale en avant — 5.0 mm
- **Obturator nerve** (droite) : `cote` contre l'obturateur interne — 75 % (il faut 90), mm de -3.0 à 0.8, n=4 ; `cote` au-dessus de l'artère obturatrice — 71 % (il faut 90), mm de -0.6 à 3.9, n=7
- **Posterior branch of obturator nerve** (droite) : `dans` perfore l'obturateur externe — 14 % (il faut 15), mm de -3.5 à 17.2, n=7
- **Superior gluteal nerve** (droite) : `pli` sans coude ni zigzag — coude de 49° en (-87, 911, -39), sinuosité 0.79 ; `loin` à côté de l'artère glutéale supérieure, sans y entrer — 87 % (il faut 100), mm de -1.2 à 25.6, n=57
- **Inferior gluteal nerve** (droite) : `sous` sous le grand fessier — 88 % (il faut 90), mm de 0.0 à 24.0, n=9
- **Nerve to piriformis muscle** (droite) : `nerf` ne se confond avec aucun autre nerf — 2/25 points ; Sciatic nerve.r (2)
- **Nerve to quadratus femoris muscle** (droite) : `vaisseau` n'entre dans aucun vaisseau — 1/86 points ; Iliolumbar artery.r (1) ; `cote` dans le bassin, devant le piriforme — 88 % (il faut 90), mm de 1.7 à 11.4, n=9 ; `cote` en avant du nerf sciatique — 77 % (il faut 90), mm de 2.0 à 15.7, n=9 ; `passe` aborde le carré fémoral par sa face antérieure — 3.7 mm ; `cote` descend en dehors du corps de L5 — 50 % (il faut 90), mm de -0.4 à 6.9, n=8
- **Sciatic nerve** (droite) : `cote` dans le bassin, devant le piriforme — aucun point dans la fenêtre (n=1) ; `sous` sort par le foramen infra-piriforme, sous le piriforme — aucun point dans la fenêtre (n=1) ; `cote` en arrière des jumeaux, de l'obturateur interne et du carré fémoral — 75 % (il faut 90), mm de -0.7 à 8.8, n=8 ; `passe` se termine au sommet de la fosse poplitée, dans l'axe du nerf tibial — 3.6 mm
- **Posterior root of posterior femoral cutaneous nerve** (droite) : `sur` devant le sacrum — 79 % (il faut 90), mm de 0.0 à 19.0, n=49 ; `cote` devant le piriforme — 75 % (il faut 90), mm de 0.4 à 5.7, n=20
- **Pudendal nerve** (droite) : `calibre` épaisseur demandée (± 15 %) — 2.2 à 2.7 mm, voulu 2.8 ; `sur` sort des foramens — 83 % (il faut 90), mm de 2.0 à 5.0, n=6 ; `cote` dans le canal pudendal, contre la face médiale de l'obturateur interne — 82 % (il faut 90), mm de 2.1 à 5.8, n=17 ; `sous` en dedans de la branche ischio-pubienne — 80 % (il faut 90), mm de 3.0 à 12.0, n=15
- **Middle clunial nerves** (droite) : `cote` perce l'origine du grand fessier et devient sous-cutané — 85 % (il faut 90), mm de -1.1 à 5.7, n=7
- **Inferior clunial nerves** (droite) : `passe` ses rameaux partent du même point — 1.9 mm

### `mi-bas`

- **Tibial nerve** (gauche) : `passe` arrive à l'arcade du soléaire en arrière du tronc tibio-fibulaire — 3.7 mm ; `passe` en avant du soléaire, en arrière de l'artère tibiale postérieure — 3.3 mm ; `passe` passe sous l'arcade du soléaire, entre elle et les vaisseaux — 4.6 mm ; `sous` sous le rétinaculum des fléchisseurs — 66 % (il faut 90), mm de 7.0 à 11.0, n=3
- **Deep fibular nerve** (gauche) : `sous` passe d'abord sous le long fibulaire — 33 % (il faut 60), mm de 0.0 à 2.0, n=3
- **Dorsal digital branches of deep fibular nerve** (gauche) : `cote` rameau du bord latéral de l'hallux — aucun point dans la fenêtre (n=0)
- **Medial dorsal cutaneous nerve of foot** (gauche) : `sur` croise en surface les tendons extenseurs de l'hallux — 66 % (il faut 80), mm de 2.0 à 2.0, n=6
- **Intermediate dorsal cutaneous nerve of foot** (gauche) : `hors` sous-cutané sur le dos du pied — 92 % (il faut 97), mm de -2.5 à 3.6, n=14 ; `sur` en surface du rétinaculum des extenseurs — 61 % (il faut 90), mm de 0.0 à 13.0, n=13
- **Dorsal digital branches of superficial fibular nerve** (gauche) : `hors` sous-cutané sur le dos du pied — 95 % (il faut 97), mm de -1.8 à 2.5, n=20 ; `cote` bord médial du quatrième orteil — 66 % (il faut 90), mm de 5.1 à 6.4, n=3 ; `cote` bord latéral du quatrième orteil — 88 % (il faut 90), mm de 0.7 à 5.0, n=9
- **Medial plantar nerve** (gauche) : `muscle` ne traverse aucun muscle non déclaré — 2/27 points ; Flexor hallucis longus.l (2, 1.2 mm) ; `pli` sans coude ni zigzag — coude de 44° en (71, 40, -4), sinuosité 0.77 ; `calibre` épaisseur demandée (± 15 %) — 2.2 à 2.6 mm, voulu 2.6 ; `cote` contourne le calcanéus par son côté médial, sous le sustentaculum tali — 60 % (il faut 90), mm de -0.7 à 3.3, n=5 ; `hors` ne traverse pas les fléchisseurs de l'hallux — 95 % (il faut 97), mm de -1.1 à 7.1, n=21
- **Lateral plantar nerve** (gauche) : `hors` en surface du tendon du long fléchisseur des orteils — 96 % (il faut 97), mm de -1.3 à 4.4, n=25
- **Common plantar digital branches of lateral plantar nerve** (gauche) : `muscle` ne traverse aucun muscle non déclaré — 4/45 points ; Plantar aponeurosis.l (4, 1.6 mm) ; `sous` rameau commun du quatrième espace sous l'aponévrose plantaire — 86 % (il faut 90), mm de 0.0 à 5.0, n=30
- **Tibial nerve** (droite) : `cote` médial au fibulaire commun dès la division du sciatique — 85 % (il faut 90), mm de -0.8 à 14.7, n=7 ; `passe` débouche sous le soléaire, en arrière de l'artère — 4.3 mm ; `passe` passe sous l'arcade du soléaire, entre elle et les vaisseaux — 3.7 mm ; `cote` derrière la malléole médiale, en arrière et latéral à l'artère (ordre : tibial postérieur, long fléchisseur des orteils, artère, nerf, long fléchisseur de l'hallux) — 83 % (il faut 90), mm de 0.2 à 1.4, n=6
- **Deep fibular nerve** (droite) : `sous` sous le rétinaculum supérieur des extenseurs — 33 % (il faut 90), mm de 2.0 à 2.0, n=3
- **Dorsal digital branches of deep fibular nerve** (droite) : `cote` rameau du bord latéral de l'hallux — aucun point dans la fenêtre (n=0)
- **Superficial fibular nerve** (droite) : `sur` en surface du rétinaculum des extenseurs — 66 % (il faut 90), mm de 1.0 à 2.0, n=6
- **Medial dorsal cutaneous nerve of foot** (droite) : `sur` croise en surface les tendons extenseurs de l'hallux — 66 % (il faut 80), mm de 1.0 à 3.0, n=6
- **Intermediate dorsal cutaneous nerve of foot** (droite) : `muscle` ne traverse aucun muscle non déclaré — 2/47 points ; Tendon of extensor digitorum longus.r (2, 1.4 mm) ; `pli` sans coude ni zigzag — coude de 68° en (-112, 43, 6), sinuosité 0.78 ; `hors` sous-cutané sur le dos du pied — 85 % (il faut 97), mm de -1.4 à 3.1, n=14 ; `sur` en surface du rétinaculum des extenseurs — 69 % (il faut 90), mm de 1.0 à 8.0, n=13 ; `passe` rameau médial : sur le dos latéral du pied, vers le troisième espace — 3.4 mm ; `hors` ne traverse ni le court extenseur des orteils ni les tendons — 95 % (il faut 97), mm de -1.4 à 9.9, n=47 ; `sur` en surface du court extenseur des orteils, sur le dos latéral du pied — 77 % (il faut 90), mm de 1.0 à 3.0, n=9
- **Dorsal digital branches of superficial fibular nerve** (droite) : `vaisseau` n'entre dans aucun vaisseau — 1/84 points ; Dorsal digital veins of foot.r (1) ; `hors` sous-cutané sur le dos du pied — 95 % (il faut 97), mm de -5.0 à 2.7, n=22 ; `cote` bord latéral du quatrième orteil — 88 % (il faut 90), mm de 0.7 à 5.8, n=9
- **Sural nerve** (droite) : `cote` longe le bord latéral du tendon calcanéen — 88 % (il faut 90), mm de -0.8 à 6.9, n=17
- **Medial plantar nerve** (droite) : `muscle` ne traverse aucun muscle non déclaré — 3/27 points ; Lateral head of flexor hallucis brevis.r (2, 1.8 mm), Flexor hallucis longus.r (1, 1.3 mm) ; `pli` sans coude ni zigzag — coude de 57° en (-67, 38, 1), sinuosité 0.82 ; `hors` ne traverse pas les fléchisseurs de l'hallux — 95 % (il faut 97), mm de -1.3 à 8.7, n=21 ; `entre` entre l'abducteur de l'hallux et le court fléchisseur des orteils — 66 % (il faut 80), mm de 0.9 à 7.7, n=6
- **Lateral plantar nerve** (droite) : `hors` en surface du carré plantaire et du long fléchisseur de l'hallux — 96 % (il faut 97), mm de -1.2 à 6.8, n=26
- **Common plantar digital branches of medial plantar nerve** (droite) : `sous` sous l'aponévrose plantaire — 77 % (il faut 85), mm de 3.0 à 9.0, n=18 ; `sur` du côté plantaire des métatarsiens et des muscles profonds — 80 % (il faut 90), mm de 0.0 à 18.0, n=31 ; `cote` sur la face plantaire du ligament métatarsien transverse profond — 75 % (il faut 90), mm de -0.4 à 1.9, n=4
- **Proper plantar digital branches of medial plantar nerve** (droite) : `vaisseau` n'entre dans aucun vaisseau — 1/71 points ; Medial plantar veins.r (1) ; *(limite)* `pli` sans coude ni zigzag — coude de 81° en (-81, 5, 119), sinuosité 0.52
