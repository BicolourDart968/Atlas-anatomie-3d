# Audit des muscles avant correction

Commande : `python outils/muscles/audit.py DOSSIER --sans --md …` (règles : `outils/muscles/LISEZMOI.md`).

## Scores

| Région | Côté | Règles tenues | Muscles conformes | Échecs expliqués par une limite | Échecs sans explication |
|---|---|---|---|---|---|
| avant-bras-main | gauche | 599/674 | 10/41 | 0 | 75 |
| avant-bras-main | droite | 599/674 | 10/41 | 0 | 75 |
| bassin-cuisse | gauche | 579/622 | 17/43 | 2 | 41 |
| bassin-cuisse | droite | 582/622 | 18/43 | 2 | 38 |
| epaule-bras | gauche | 439/493 | 3/28 | 0 | 54 |
| epaule-bras | droite | 440/493 | 3/28 | 0 | 53 |
| jambe-pied | gauche | 531/578 | 11/38 | 4 | 43 |
| jambe-pied | droite | 529/578 | 11/38 | 4 | 45 |
| tete-cou | gauche | 964/1064 | 32/81 | 1 | 99 |
| tete-cou | droite | 954/1054 | 31/80 | 1 | 99 |
| tronc-dos | gauche | 752/830 | 5/39 | 2 | 76 |
| tronc-dos | droite | 747/823 | 5/38 | 2 | 74 |
| **Total** |  | 7715/8505 | 156/538 | 18 | 772 |

## Par règle

| Règle | Tenues |
|---|---|
| continu (d'un seul tenant (ou le nombre de pièces voulu)) | 530/538 |
| fiche (a une fiche complète (origine, terminaison, au moins deux rapports)) | 493/493 |
| muscle (n'entre dans aucun autre muscle) | 369/493 |
| nom (porte le bon nom) | 445/526 |
| origine | 1162/1260 |
| os (n'entre dans aucun os) | 446/538 |
| rapport:bout | 20/38 |
| rapport:cote | 727/753 |
| rapport:entre | 6/8 |
| rapport:etendue | 91/97 |
| rapport:insere | 48/54 |
| rapport:loin | 18/34 |
| rapport:longe | 74/90 |
| rapport:passe | 107/121 |
| rapport:sous | 576/652 |
| rapport:sur | 769/847 |
| symetrie (même forme à gauche et à droite) | 529/530 |
| terminaison | 979/1062 |
| volume (volume plausible) | 326/371 |

## Écarts, côté gauche

### avant-bras-main

- **Deep head of pronator teres** : 11/12
  - muscle : n'entre dans aucun autre muscle — Brachialis muscle.l 3.1 mm sur 3.0 % (y 1074)
- **Flexor carpi radialis** : 15/16
  - nom : porte le bon nom — fr « Fléchisseur radial du carpe » ; la « Flexor radialis carpi » au lieu de « Flexor carpi radialis »
- **Palmaris longus muscle** : 13/15
  - volume : volume plausible — 20.1 cm³ (voulu : 2 à 20)
  - rapport:sur : son tendon passe en avant du rétinaculum des fléchisseurs — 0 % (il faut 90) du recouvrement, écart médian -2.7 mm, 30 cases
- **Humeral head of flexor carpi ulnaris** : 15/16
  - nom : porte le bon nom — fr « Chef huméral du fléchisseur ulnaire du carpe » ; la « Caput humerale flexoris ulnaris carpi » au lieu de « Caput humerale flexoris carpi ulnaris »
- **Ulnar head of flexor carpi ulnaris** : 12/14
  - nom : porte le bon nom — fr « Chef ulnaire du fléchisseur ulnaire du carpe » ; la « Caput ulnare flexoris ulnaris carpi » au lieu de « Caput ulnare flexoris carpi ulnaris »
  - os : n'entre dans aucun os — Ulna.l 6.0 mm sur 9.9 % (y 1053)
- **Humero-ulnar head of flexor digitorum superficialis** : 27/34
  - nom : porte le bon nom — fr « Chef huméro-ulnaire du fléchisseur superficiel des doigts » ; la « Caput humeroulnare flexoris superficialis digitorum » au lieu de « Caput humeroulnare flexoris digitorum superficialis »
  - rapport:sous : chiasma de l'index : ses deux bandelettes finissent derrière et de part et d'autre du tendon profond qui les perfore — 56 % (il faut 90) du recouvrement, écart médian 1.3 mm, 16 cases
  - rapport:sous : chiasma de l'annulaire : ses deux bandelettes finissent derrière et de part et d'autre du tendon profond qui les perfore — 53 % (il faut 90) du recouvrement, écart médian 1.5 mm, 15 cases
  - rapport:sous : division de l'index en regard de la phalange proximale : à l'interphalangienne le tendon profond est déjà devant — 25 % (il faut 90) du recouvrement, écart médian -1.3 mm, 12 cases
  - rapport:sous : division du majeur en regard de la phalange proximale : à l'interphalangienne le tendon profond est déjà devant — 25 % (il faut 90) du recouvrement, écart médian -0.4 mm, 12 cases
  - rapport:sous : division de l'annulaire en regard de la phalange proximale : à l'interphalangienne le tendon profond est déjà devant — 17 % (il faut 90) du recouvrement, écart médian -1.2 mm, 12 cases
  - rapport:sous : division du petit doigt en regard de la phalange proximale : à l'interphalangienne le tendon profond est déjà devant — 0 % (il faut 90) du recouvrement, écart médian -1.1 mm, 9 cases
- **Radial head of flexor digitorum superficialis** : 13/14
  - nom : porte le bon nom — fr « Chef radial du fléchisseur superficiel des doigts » ; la « Caput radiale flexoris superficialis digitorum » au lieu de « Caput radiale flexoris digitorum superficialis »
- **Flexor digitorum profundus** : 27/29
  - nom : porte le bon nom — fr « Fléchisseur profond des doigts » ; la « Flexor profundus digitorum » au lieu de « Flexor digitorum profundus »
  - rapport:longe : après le chiasma, appliqué devant la phalange moyenne de l'annulaire, dans la gaine fibreuse — 83 % (il faut 90) des tranches (6), de 0.3 à 4.8 mm
- **Flexor pollicis longus** : 16/19
  - nom : porte le bon nom — fr « Muscle long fléchisseur du pouce » ; la « Flexor longus pollicis » au lieu de « Flexor pollicis longus »
  - volume : volume plausible — 6.5 cm³ (voulu : 8 à 30)
  - rapport:sur : … et devant le profond — 28 % (il faut 90) du recouvrement, écart médian -2.0 mm, 29 cases
- **Brachioradialis muscle** : 14/15
  - rapport:sous : son tendon est croisé par le long abducteur du pouce, qui passe par-dessus — 50 % (il faut 90) du recouvrement, écart médian 0.0 mm, 8 cases
- **Extensor carpi radialis longus** : 16/17
  - nom : porte le bon nom — fr « Long extenseur radial du carpe » ; la « Extensor radialis longus carpi » au lieu de « Extensor carpi radialis longus »
- **Extensor carpi radialis brevis** : 17/18
  - nom : porte le bon nom — fr « Court extenseur radial du carpe » ; la « Extensor radialis brevis carpi » au lieu de « Extensor carpi radialis brevis »
- **Anconeus muscle** : 13/15
  - os : n'entre dans aucun os — Ulna.l 2.4 mm sur 12.5 % (y 1049)
  - muscle : n'entre dans aucun autre muscle — Humeral head of extensor carpi ulnaris.l 2.0 mm sur 5.0 % (y 1079)
- **Extensor digitorum** : 29/33
  - terminaison : bandelettes latérales : base de la phalange distale de l'index — à 15.2 mm (max 2)
  - terminaison : bandelettes latérales : base de la phalange distale du majeur — à 22.8 mm (max 2)
  - terminaison : bandelettes latérales : base de la phalange distale de l'annulaire — à 20.7 mm (max 2)
  - terminaison : bandelettes latérales : base de la phalange distale du petit doigt — à 11.0 mm (max 2)
- **Humeral head of extensor carpi ulnaris** : 10/15
  - nom : porte le bon nom — fr « Chef huméral de l'extenseur ulnaire du carpe » ; la « Caput humerale extensoris ulnaris carpi » au lieu de « Caput humerale extensoris carpi ulnaris »
  - os : n'entre dans aucun os — Humerus.l 3.1 mm sur 1.3 % (y 1121)
  - muscle : n'entre dans aucun autre muscle — Extensor digitorum.l 2.7 mm sur 4.3 % (y 1058), Anconeus muscle.l 2.4 mm sur 4.0 % (y 1067)
  - terminaison : tubercule médial de la base du 5e métacarpien, par le tendon commun aux deux chefs — à 8.1 mm (max 2)
  - rapport:longe : un seul tendon au poignet avec le chef ulnaire — 27 % (il faut 90) des tranches (11), de 0.3 à 12.1 mm
- **Ulnar head of extensor carpi ulnaris** : 10/14
  - nom : porte le bon nom — fr « Chef ulnaire de l'extenseur ulnaire du carpe » ; la « Caput ulnare extensoris ulnaris carpi » au lieu de « Caput ulnare extensoris carpi ulnaris »
  - os : n'entre dans aucun os — Ulna.l 5.7 mm sur 42.5 % (y 965)
  - muscle : n'entre dans aucun autre muscle — Flexor digitorum profundus.l 2.2 mm sur 6.0 % (y 995)
  - rapport:longe : s'unit au chef huméral le long de l'avant-bras puis par un seul tendon — 12 % (il faut 90) des tranches (34), de 0.3 à 12.2 mm
- **Abductor pollicis longus** : 16/18
  - nom : porte le bon nom — fr « Long abducteur du pouce » ; la « Abductor longus pollicis » au lieu de « Abductor pollicis longus »
  - os : n'entre dans aucun os — Ulna.l 1.8 mm sur 5.3 % (y 993)
- **Extensor pollicis brevis** : 17/18
  - nom : porte le bon nom — fr « Court extenseur du pouce » ; la « Extensor brevis pollicis » au lieu de « Extensor pollicis brevis »
- **Extensor pollicis longus** : 17/19
  - nom : porte le bon nom — fr « Long extenseur du pouce » ; la « Extensor longus pollicis » au lieu de « Extensor pollicis longus »
  - os : n'entre dans aucun os — Ulna.l 2.0 mm sur 9.5 % (y 957)
- **Extensor indicis** : 15/16
  - rapport:loin : n'a pas d'insertion propre au-delà de la dossière : ne va pas seul jusqu'à la phalange distale — 95 % (il faut 100) des tranches (43), de 0.1 à 227.0 mm
- **Abductor pollicis brevis** : 13/15
  - nom : porte le bon nom — fr « Court abducteur du pouce » ; la « Abductor brevis pollicis » au lieu de « Abductor pollicis brevis »
  - terminaison : côté radial de la base de la phalange proximale du pouce — à 5.2 mm (max 2)
- **Deep head of flexor pollicis brevis** : 13/14
  - origine : rétinaculum des fléchisseurs — à 2.8 mm (max 2)
- **Superficial head of flexor pollicis brevis** : 10/14
  - nom : porte le bon nom — fr « Chef superficiel du court fléchisseur du pouce » ; la « Caput superficiale flexoris brevis pollicis » au lieu de « Caput superficiale flexoris pollicis brevis »
  - origine : rétinaculum des fléchisseurs — à 6.3 mm (max 2)
  - origine : tubercule du trapèze — à 5.5 mm (max 2)
  - terminaison : côté radial de la base de la phalange proximale du pouce, avec le sésamoïde — à 3.1 mm (max 2)
- **Opponens pollicis muscle** : 11/14
  - nom : porte le bon nom — fr « Chef profond du court fléchisseur du pouce » ; en « Deep head of flexor pollicis brevis » ; la « Caput profundum flexoris brevis pollicis » au lieu de « Caput profundum flexoris pollicis brevis »
  - terminaison : base de la phalange proximale du pouce, sésamoïde radial — à 2.7 mm (max 2)
  - rapport:sous : derrière le tendon du long fléchisseur du pouce — 28 % (il faut 90) du recouvrement, écart médian -2.0 mm, 29 cases
- **Flexor digiti minimi of hand** : 12/14
  - nom : porte le bon nom — fr « Fléchisseur du petit doigt de la main » au lieu de « Court fléchisseur du petit doigt de la main » ; la « Flexor digiti minimi manus » au lieu de « Flexor digiti minimi brevis manus »
  - origine : rétinaculum des fléchisseurs — à 8.5 mm (max 2)
- **Opponens digiti minimi muscle of hand** : 13/14
  - origine : rétinaculum des fléchisseurs — à 9.4 mm (max 2)
- **Lumbrical muscles of hand** : 18/19
  - rapport:sur : passent devant le ligament métacarpien transverse profond — 0 % (il faut 90) du recouvrement, écart médian -3.2 mm, 20 cases
- **Palmar interossei muscles** : 9/17
  - continu : d'un seul tenant (ou le nombre de pièces voulu) — 1 morceau(x), 3 voulu(s)
  - volume : volume plausible — 0.3 cm³ (voulu : 1 à 8)
  - origine : face médiale du 2e métacarpien — à 28.7 mm (max 2)
  - origine : face latérale du 4e métacarpien — à 9.4 mm (max 2)
  - terminaison : premier : côté ulnaire de la base de la phalange proximale de l'index — à 47.0 mm (max 2)
  - terminaison : deuxième : côté radial de la phalange proximale de l'annulaire — à 7.9 mm (max 2)
  - rapport:sous : en arrière des lombricaux — 86 % (il faut 90) du recouvrement, écart médian 3.0 mm, 28 cases
  - rapport:sous : passent derrière le ligament métacarpien transverse profond — pas de recouvrement (4 cases)
- **Flexor retinaculum of wrist** : 7/13
  - nom : porte le bon nom — fr « Rétinaculum des fléchisseurs du poignet » ; la « Retinaculum flexorium carpi » au lieu de « Retinaculum musculorum flexorum manus »
  - rapport:passe : attaché au tubercule du scaphoïde — passe à 6.1 mm (max 2)
  - rapport:passe : attaché au tubercule du trapèze — passe à 3.1 mm (max 2)
  - rapport:passe : attaché au crochet de l'os crochu — passe à 8.1 mm (max 2)
  - rapport:sous : derrière le tendon du long palmaire — 0 % (il faut 90) du recouvrement, écart médian -2.7 mm, 30 cases
  - rapport:etendue : en regard du carpe, du pisiforme et du scaphoïde au crochet de l'os crochu : ne remonte pas sur l'avant-bras — de -0.971 à 0.742 (voulu : debut [-0.5, 0.4], fin [0.4, 1.3])
- **Extensor retinaculum of wrist** : 15/17
  - nom : porte le bon nom — fr « Retinaculum des extenseurs du poignet » au lieu de « Rétinaculum des extenseurs du poignet » ; la « Retinaculum extensorium carpi » au lieu de « Retinaculum musculorum extensorum manus »
  - rapport:passe : attaché au pisiforme — passe à 11.0 mm (max 2)
- **Common flexor tendon sheath** : 8/9
  - rapport:passe : se prolonge en règle jusqu'à la phalange distale du petit doigt (gaine digito-carpienne ulnaire) — passe à 24.1 mm (max 6)

### bassin-cuisse

- **Psoas major** : 24/25
  - os : n'entre dans aucun os — Femur.l 9.1 mm sur 2.0 % (y 788)
- **Iliacus muscle** : 15/16
  - origine : aile du sacrum — à 9.0 mm (max 2)
- **Gluteus maximus muscle** : 19/20
  - muscle : n'entre dans aucun autre muscle — Vastus lateralis muscle.l 5.3 mm sur 1.0 % (y 738), Long head of biceps femoris.l 3.5 mm sur 0.8 % (y 778)
- **Superior gemellus muscle** : 13/14
  - rapport:longe : accolé au tendon de l'obturateur interne — 85 % (il faut 90) des tranches (13), de 0.1 à 9.5 mm
- **Inferior gemellus muscle** : 13/14
  - rapport:cote : longe le bord inférieur du tendon de l'obturateur interne — 55 % (il faut 90) des tranches (11), décalage de -2.7 à 12.3 mm
- **Obturator internus** : 15/16
  - rapport:entre : son tendon passe entre les deux jumeaux — 73 % (il faut 80) des tranches (11)
- **Obturator externus** : 15/16
  - os : n'entre dans aucun os — Femur.l 3.3 mm sur 1.2 % (y 840)
- **Quadratus femoris muscle** : 13/14
  - os : n'entre dans aucun os — Femur.l 3.7 mm sur 5.4 % (y 823)
- **Pectineus muscle** : 14/15
  - muscle : n'entre dans aucun autre muscle — Adductor brevis.l 3.9 mm sur 6.1 % (y 769)
- **Adductor longus** : 14/16
  - muscle : n'entre dans aucun autre muscle — Vastus medialis muscle.l 8.0 mm sur 14.6 % (y 663)
  - terminaison : tiers moyen de la lèvre médiale de la ligne âpre — à 6.3 mm (max 2)
- **Adductor brevis** : 11/14
  - os : n'entre dans aucun os — Femur.l 2.3 mm sur 5.0 % (y 711)
  - muscle : n'entre dans aucun autre muscle — Pectineus muscle.l 3.6 mm sur 5.9 % (y 774), Adductor longus.l 2.8 mm sur 4.3 % (y 772)
  - terminaison : ligne pectinée et tiers supérieur de la ligne âpre — à 4.6 mm (max 2)
- **Adductor magnus** : 17/19
  - os : n'entre dans aucun os — Femur.l 5.7 mm sur 9.3 % (y 604)
  - rapport:insere : se fixe sur presque toute la hauteur de la ligne âpre — couvre 37 % (il faut 50) de la zone
- **(Adductor minimus)** : 11/12
  - os : n'entre dans aucun os — Femur.l 2.2 mm sur 4.4 % (y 748)
- **Rectus femoris muscle** : 17/19
  - os : n'entre dans aucun os — Tibia.l 3.5 mm sur 0.3 % (y 377), Patella.l 3.2 mm sur 2.0 % (y 440)
  - rapport:sur : son tendon passe devant la patella — 3 % (il faut 90) du recouvrement, écart médian -4.3 mm, 157 cases
- **Vastus lateralis muscle** : 14/16
  - muscle : n'entre dans aucun autre muscle — Gluteus maximus muscle.l 4.5 mm sur 0.8 % (y 748), Short head of biceps femoris.l 4.1 mm sur 1.8 % (y 622)
  - terminaison : base et bord latéral de la patella — à 2.5 mm (max 2)
- **Vastus medialis muscle** : 13/16
  - os : n'entre dans aucun os — Femur.l 1.9 mm sur 5.3 % (y 549)
  - muscle : n'entre dans aucun autre muscle — Adductor longus.l 6.6 mm sur 7.2 % (y 662)
  - origine : lèvre médiale de la ligne âpre — à 3.7 mm (max 2)
- **Long head of biceps femoris** : 13/15
  - muscle : n'entre dans aucun autre muscle — Gluteus maximus muscle.l 3.6 mm sur 1.2 % (y 778), Vastus lateralis muscle.l 3.1 mm sur 1.3 % (y 666)
  - volume : volume plausible — 392.4 cm³ (voulu : 80 à 320)
- **Short head of biceps femoris** : 12/14
  - os : n'entre dans aucun os — Femur.l 3.1 mm sur 7.5 % (y 630)
  - muscle : n'entre dans aucun autre muscle — Vastus lateralis muscle.l 6.0 mm sur 8.2 % (y 634), Lateral head of gastrocnemius.l 3.5 mm sur 2.6 % (y 463)
- **Semitendinosus muscle** : 14/15
  - os : n'entre dans aucun os — Tibia.l 3.5 mm sur 2.1 % (y 394)
- **Semimembranosus muscle** : 13/18
  - os : n'entre dans aucun os — Femur.l 5.2 mm sur 1.3 % (y 454), Tibia.l 3.8 mm sur 1.7 % (y 404)
  - origine : tubérosité ischiatique, facette supéro-latérale — à 9.7 mm (max 2)
  - terminaison : ligament poplité oblique (tendon récurrent) — à 19.4 mm (max 3)
  - rapport:bout : son tendon descend derrière le condyle médial, non sur la face médiale du tibia — bout à 24.2 mm (max 8)
  - rapport:cote : à l'origine, en dehors et en avant du tendon commun du biceps et du semi-tendineux — 0 % (il faut 90) des tranches (6), décalage de 1.6 à 3.4 mm
- **Coccygeus muscle** : 14/15
  - rapport:sous : en avant du ligament sacro-épineux — 0 % (il faut 90) du recouvrement, écart médian -3.1 mm, 45 cases
- **External anal sphincter** : 12/13
  - volume : volume plausible — 0.5 cm³ (voulu : 2 à 15)
- **Ischiocavernosus muscle** : 11/13
  - symetrie : même forme à gauche et à droite — écart maximal 6.5 mm
  - rapport:sur : recouvre par-dessous le pilier du corps caverneux — 89 % (il faut 90) du recouvrement, écart médian 3.9 mm, 72 cases
- **Iliopectineal arch** : 7/8
  - terminaison : éminence ilio-pubienne — à 13.5 mm (max 2)
- **Medial patellar retinaculum** : 6/8
  - terminaison : condyle médial du tibia, en dedans du ligament patellaire — à 16.3 mm (max 2) (limite : le modèle ne montre que les fibres transversales du rétinaculum, sans la bande qui descend au tibia)
  - rapport:longe : expansion du vaste médial — 67 % (il faut 90) des tranches (3), de 2.1 à 8.1 mm
- **Lateral patellar retinaculum** : 6/8
  - os : n'entre dans aucun os — Femur.l 2.3 mm sur 3.6 % (y 456)
  - terminaison : condyle latéral du tibia, près du tubercule de Gerdy — à 13.6 mm (max 2) (limite : le modèle ne montre que les fibres transversales du rétinaculum, sans la bande qui descend au tibia)

### epaule-bras

- **Ascending part of trapezius muscle** : 15/16
  - muscle : n'entre dans aucun autre muscle — Ascending part of trapezius muscle.r 3.1 mm sur 2.4 % (y 1496)
- **Transverse part of trapezius muscle** : 16/17
  - os : n'entre dans aucun os — Clavicle.l 4.5 mm sur 1.5 % (y 1418)
- **Descending part of trapezius muscle** : 16/22
  - muscle : n'entre dans aucun autre muscle — Scapular spinal part of deltoid muscle.l 3.3 mm sur 0.6 % (y 1379)
  - origine : processus épineux de T5 (par le ligament supra-épineux, d'où 3 mm) — à 5.7 mm (max 3)
  - origine : processus épineux de T6 (par le ligament supra-épineux, d'où 3 mm) — à 7.2 mm (max 3)
  - origine : processus épineux de T7 (par le ligament supra-épineux, d'où 3 mm) — à 8.9 mm (max 3)
  - origine : processus épineux de T8 (par le ligament supra-épineux, d'où 3 mm) — à 3.6 mm (max 3)
  - origine : processus épineux de T9 (par le ligament supra-épineux, d'où 3 mm) — à 3.0 mm (max 3)
- **Latissimus dorsi muscle** : 25/29
  - os : n'entre dans aucun os — Humerus.l 4.4 mm sur 0.6 % (y 1325)
  - muscle : n'entre dans aucun autre muscle — Coracobrachialis muscle.l 3.9 mm sur 0.6 % (y 1295), Serratus posterior inferior muscle.l 3.3 mm sur 2.1 % (y 1105)
  - terminaison : fond du sillon intertuberculaire de l'humérus — à 3.2 mm (max 2)
  - rapport:sur : son tendon passe en avant de celui du grand rond — 26 % (il faut 90) du recouvrement, écart médian -0.8 mm, 62 cases
- **Levator scapulae** : 18/19
  - nom : porte le bon nom — fr « Muscle élévateur de la scapula » ; la « Levator scapulae » au lieu de « Musculus levator scapulae »
- **Rhomboid minor muscle** : 13/14
  - muscle : n'entre dans aucun autre muscle — Ascending part of trapezius muscle.l 3.4 mm sur 12.8 % (y 1446)
- **Sternocostal head of pectoralis major muscle** : 21/23
  - muscle : n'entre dans aucun autre muscle — Rectus abdominis muscle.l 3.0 mm sur 1.2 % (y 1233)
  - volume : volume plausible — 448.9 cm³ (voulu : 100 à 350)
- **(Abdominal part of pectoralis major muscle)** : 10/14
  - muscle : n'entre dans aucun autre muscle — Rectus abdominis muscle.l 3.6 mm sur 4.6 % (y 1190), External abdominal oblique muscle.l 2.7 mm sur 8.2 % (y 1219)
  - terminaison : tendon commun du grand pectoral, lèvre latérale du sillon intertuberculaire — à 4.2 mm (max 2)
  - rapport:sur : en avant de l'oblique externe — 49 % (il faut 90) du recouvrement, écart médian -0.0 mm, 376 cases
  - rapport:sur : comme tout le tendon du grand pectoral, passe en avant du tendon du long biceps — 58 % (il faut 90) du recouvrement, écart médian 0.6 mm, 24 cases
- **Pectoralis minor muscle** : 15/17
  - os : n'entre dans aucun os — Scapula.l 4.0 mm sur 1.7 % (y 1396)
  - muscle : n'entre dans aucun autre muscle — Sternocostal head of pectoralis major muscle.l 2.6 mm sur 8.3 % (y 1328)
- **Subclavius muscle** : 14/15
  - muscle : n'entre dans aucun autre muscle — Clavicular head of pectoralis major muscle.l 3.0 mm sur 10.5 % (y 1394)
- **Serratus anterior muscle** : 23/24
  - muscle : n'entre dans aucun autre muscle — Subscapularis muscle.l 3.8 mm sur 3.8 % (y 1359)
- **Clavicular part of deltoid muscle** : 14/15
  - os : n'entre dans aucun os — Clavicle.l 4.2 mm sur 4.9 % (y 1416), Scapula.l 3.1 mm sur 1.3 % (y 1401)
- **Acromial part of deltoid muscle** : 15/16
  - os : n'entre dans aucun os — Humerus.l 4.3 mm sur 2.3 % (y 1285)
- **Scapular spinal part of deltoid muscle** : 14/16
  - muscle : n'entre dans aucun autre muscle — Lateral head of triceps brachii.l 6.5 mm sur 4.5 % (y 1292), Infraspinatus muscle.l 5.7 mm sur 5.0 % (y 1368)
  - volume : volume plausible — 192.1 cm³ (voulu : 40 à 180)
- **Supraspinatus muscle** : 16/18
  - os : n'entre dans aucun os — Humerus.l 3.5 mm sur 5.8 % (y 1397)
  - muscle : n'entre dans aucun autre muscle — Acromial part of deltoid muscle.l 2.9 mm sur 4.7 % (y 1403)
- **Infraspinatus muscle** : 15/16
  - muscle : n'entre dans aucun autre muscle — Scapular spinal part of deltoid muscle.l 5.7 mm sur 5.9 % (y 1368)
- **Teres minor muscle** : 15/16
  - rapport:bout : finit sur la facette inférieure du tubercule majeur — bout à 6.1 mm (max 4)
- **Teres major muscle** : 13/17
  - os : n'entre dans aucun os — Humerus.l 5.1 mm sur 5.1 % (y 1327)
  - muscle : n'entre dans aucun autre muscle — Latissimus dorsi muscle.l 4.8 mm sur 19.0 % (y 1313)
  - volume : volume plausible — 14.6 cm³ (voulu : 15 à 150)
  - rapport:sous : son tendon est juste derrière celui du grand dorsal — 16 % (il faut 90) du recouvrement, écart médian -1.2 mm, 63 cases
- **Subscapularis muscle** : 15/19
  - muscle : n'entre dans aucun autre muscle — Serratus anterior muscle.l 2.8 mm sur 17.3 % (y 1346)
  - volume : volume plausible — 39.2 cm³ (voulu : 70 à 300)
  - rapport:loin : le dentelé antérieur le sépare partout des côtes — 79 % (il faut 100) des tranches (24), de 0.2 à 65.6 mm
  - rapport:loin : le dentelé antérieur le sépare partout de la paroi thoracique — 25 % (il faut 100) des tranches (24), de 0.1 à 23.5 mm
- **Coracobrachialis muscle** : 15/18
  - os : n'entre dans aucun os — Humerus.l 3.1 mm sur 3.8 % (y 1255)
  - muscle : n'entre dans aucun autre muscle — Latissimus dorsi muscle.l 4.5 mm sur 8.2 % (y 1300)
  - rapport:sur : croise en avant le tendon du grand dorsal — 86 % (il faut 90) du recouvrement, écart médian 10.0 mm, 104 cases
- **Long head of biceps brachii** : 17/18
  - rapport:sous : son tendon passe sous le ligament coraco-huméral, entre le supra-épineux et le subscapulaire — 83 % (il faut 90) du recouvrement, écart médian 4.1 mm, 18 cases
- **Short head of biceps brachii** : 16/17
  - muscle : n'entre dans aucun autre muscle — Clavicular part of deltoid muscle.l 4.2 mm sur 1.0 % (y 1393)
- **Long head of triceps brachii** : 13/15
  - os : n'entre dans aucun os — Ulna.l 5.3 mm sur 1.2 % (y 1097), Scapula.l 5.1 mm sur 1.8 % (y 1355)
  - rapport:bout : monte jusqu'au tubercule infraglénoïdal — bout à 4.8 mm (max 4)
- **Lateral head of triceps brachii** : 12/15
  - os : n'entre dans aucun os — Ulna.l 3.6 mm sur 0.6 % (y 1098)
  - muscle : n'entre dans aucun autre muscle — Scapular spinal part of deltoid muscle.l 6.6 mm sur 6.1 % (y 1295)
  - rapport:loin : laisse au nerf radial et à l'artère profonde du bras leur place contre l'os : décollé de l'humérus au droit du nerf — 31 % (il faut 100) des tranches (13), de 0.2 à 4.2 mm
- **Medial head of triceps brachii** : 12/16
  - nom : porte le bon nom — fr « Chef médial du triceps brachial » ; la « Caput mediale musculi tricipitis caput brachii » au lieu de « Caput mediale musculi tricipitis brachii »
  - os : n'entre dans aucun os — Ulna.l 6.5 mm sur 3.4 % (y 1097), Humerus.l 2.5 mm sur 9.6 % (y 1153)
  - rapport:etendue : commence sous le sillon du nerf radial (part comptée en travers du sillon, qui est oblique : le nerf est à 0,41) — de 0.321 à 0.924 (voulu : debut [0.4, 0.52])
  - rapport:etendue : commence sous l'attache du grand rond, au tiers supérieur de l'humérus — de 0.275 à 0.994 (voulu : debut [0.33, 0.48])

### jambe-pied

- **Medial head of gastrocnemius** : 13/14
  - os : n'entre dans aucun os — Tibia.l 4.7 mm sur 1.2 % (y 408)
- **Lateral head of gastrocnemius** : 13/14
  - muscle : n'entre dans aucun autre muscle — Short head of biceps femoris.l 6.0 mm sur 2.9 % (y 466)
- **Soleus muscle** : 17/18
  - muscle : n'entre dans aucun autre muscle — Fibularis longus muscle.l 7.7 mm sur 3.9 % (y 304)
- **Plantaris muscle** : 12/14
  - os : n'entre dans aucun os — Femur.l 9.9 mm sur 7.6 % (y 491), Calcaneus.l 3.7 mm sur 1.0 % (y 34)
  - volume : volume plausible — 32.7 cm³ (voulu : 1 à 20)
- **Popliteus muscle** : 12/16
  - os : n'entre dans aucun os — Tibia.l 4.8 mm sur 11.1 % (y 393)
  - muscle : n'entre dans aucun autre muscle — Short head of biceps femoris.l 3.0 mm sur 3.1 % (y 450), Medial head of gastrocnemius.l 2.8 mm sur 3.7 % (y 364)
  - origine : ménisque latéral — à 6.2 mm (max 3)
  - rapport:sous : son tendon passe sous le ligament collatéral fibulaire — 0 % (il faut 90) du recouvrement, écart médian -1.9 mm, 5 cases
- **Tibialis posterior muscle** : 24/26
  - os : n'entre dans aucun os — Tibia.l 3.1 mm sur 8.3 % (y 308)
  - terminaison : expansions plantaires : base du 4e métatarsien — à 4.0 mm (max 2)
- **Flexor hallucis longus** : 20/21
  - os : n'entre dans aucun os — Fibula.l 2.7 mm sur 10.5 % (y 216)
- **Fibularis longus muscle** : 18/22
  - muscle : n'entre dans aucun autre muscle — Soleus muscle.l 7.7 mm sur 8.5 % (y 303)
  - rapport:cote : derrière la malléole, en arrière du court fibulaire — 22 % (il faut 90) des tranches (9), décalage de -1.8 à 3.1 mm
  - rapport:cote : sur le calcanéus, au-dessous du court fibulaire (trochlée fibulaire entre les deux) — 67 % (il faut 90) des tranches (9), décalage de 1.1 à 3.9 mm
  - rapport:sous : recouvert par le chef oblique de l'adducteur, qui naît de sa gaine — 44 % (il faut 90) du recouvrement, écart médian -0.3 mm, 9 cases
- **Fibularis brevis muscle** : 14/16
  - rapport:cote : derrière la malléole latérale, en avant du long fibulaire — 22 % (il faut 90) des tranches (9), décalage de -1.8 à 3.0 mm
  - rapport:cote : sur le calcanéus, au-dessus du long fibulaire — 73 % (il faut 90) des tranches (11), décalage de -6.0 à 3.9 mm
- **Tibialis anterior muscle** : 17/18
  - os : n'entre dans aucun os — Tibia.l 3.6 mm sur 12.6 % (y 277)
- **Extensor hallucis longus** : 15/17
  - os : n'entre dans aucun os — Tibia.l 3.6 mm sur 2.9 % (y 130)
  - terminaison : face dorsale de la base de la phalange distale de l'hallux — à 11.7 mm (max 2)
- **Extensor hallucis brevis** : 11/12
  - os : n'entre dans aucun os — Calcaneus.l 4.3 mm sur 4.8 % (y 52)
- **Abductor hallucis** : 13/14
  - origine : processus médial de la tubérosité du calcanéus — à 3.1 mm (max 2)
- **Abductor digiti minimi of foot** : 11/12
  - rapport:sur : plus superficiel que le carré plantaire — 85 % (il faut 90) du recouvrement, écart médian 1.5 mm, 60 cases
- **Lumbrical muscles of foot** : 10/15
  - continu : d'un seul tenant (ou le nombre de pièces voulu) — 1 morceau(x), 4 voulu(s) (limite : le modèle ne contient que le premier lombrical (2e orteil) ; les trois autres manquent)
  - terminaison : côté médial de la base de la phalange proximale et expansion de l'extenseur, 3e orteil — à 14.8 mm (max 3) (limite : lombrical absent du modèle)
  - terminaison : côté médial de la base de la phalange proximale et expansion de l'extenseur, 4e orteil — à 28.7 mm (max 3) (limite : lombrical absent du modèle)
  - terminaison : côté médial de la base de la phalange proximale et expansion de l'extenseur, 5e orteil — à 41.1 mm (max 3) (limite : lombrical absent du modèle)
  - rapport:sur : plantaires par rapport au ligament métatarsien transverse profond — 0 % (il faut 90) du recouvrement, écart médian -3.7 mm, 10 cases
- **Medial head of flexor hallucis brevis** : 13/14
  - origine : cunéiforme latéral, face plantaire — à 21.4 mm (max 2)
- **Lateral head of flexor hallucis brevis** : 12/14
  - origine : cuboïde, partie médiale de la face plantaire — à 13.7 mm (max 2)
  - origine : cunéiforme latéral, face plantaire — à 9.6 mm (max 2)
- **Oblique head of adductor hallucis** : 17/19
  - terminaison : bord latéral de la base de la phalange proximale de l'hallux — à 13.0 mm (max 2)
  - rapport:sur : croise en dessous le tendon du long fibulaire — 44 % (il faut 90) du recouvrement, écart médian -0.3 mm, 9 cases
- **Transverse head of adductor hallucis** : 14/16
  - terminaison : bord latéral de la base de la phalange proximale de l'hallux — à 7.5 mm (max 2)
  - rapport:sur : sous les têtes des métatarsiens — 77 % (il faut 90) du recouvrement, écart médian 5.8 mm, 13 cases
- **Flexor digiti minimi of foot** : 11/12
  - nom : porte le bon nom — fr « Fléchisseur du petit doigt » au lieu de « Court fléchisseur du petit orteil »
- **(Opponens digiti minimi muscle of foot)** : 12/13
  - nom : porte le bon nom — fr « (Opposant du petit doigt) » au lieu de « (Opposant du petit orteil) »
- **Superior extensor retinaculum of ankle** : 9/10
  - os : n'entre dans aucun os — Tibia.l 2.7 mm sur 4.6 % (y 130)
- **Inferior extensor retinaculum of ankle** : 9/10
  - nom : porte le bon nom — fr « Rétinaculum inférieur des extenseurs » au lieu de « Rétinaculum supérieur des extenseurs (partie inférieure) » ; en « Inferior extensor retinaculum of ankle » au lieu de « Superior extensor retinaculum of ankle (lower part) »
- **Superior fibular retinaculum** : 7/11
  - nom : porte le bon nom — fr « Rétinaculum supérieur des fibulaires » au lieu de « Rétinaculum inférieur des extenseurs » ; en « Superior fibular retinaculum » au lieu de « Inferior extensor retinaculum of ankle »
  - os : n'entre dans aucun os — Navicular bone.l 3.2 mm sur 1.1 % (y 55)
  - origine : tige : face supérieure de la partie antérieure du calcanéus, à l'entrée du sinus du tarse — à 2.7 mm (max 2)
  - rapport:sur : recouvre le troisième fibulaire — 83 % (il faut 90) du recouvrement, écart médian 1.9 mm, 18 cases
- **Inferior fibular retinaculum** : 7/8
  - nom : porte le bon nom — fr « Rétinaculum inférieur des fibulaires » au lieu de « Bandelette latérale du fascia dorsal du pied » ; en « Inferior fibular retinaculum » au lieu de « Lateral band of dorsal fascia of foot »
- **Plantar aponeurosis** : 11/12
  - terminaison : se divise vers la base des orteils, près de la tête du 2e métatarsien — à 10.2 mm (max 10)
- **Superficial transverse metatarsal ligament** : 8/9
  - nom : porte le bon nom — fr « Ligament métatarsien superficiel transverse » au lieu de « Ligament métatarsien transverse superficiel »

### tete-cou

- **Anterior belly of digastric muscle** : 11/13
  - muscle : n'entre dans aucun autre muscle — Mylohyoid muscle.l 1.4 mm sur 6.8 % (y 1502)
  - volume : volume plausible — 0.7 cm³ (voulu : 1 à 6)
- **Posterior belly of digastric muscle** : 13/15
  - rapport:sur : croise en dehors les artères carotides — 77 % (il faut 90) du recouvrement, écart médian 2.6 mm, 13 cases
  - rapport:sur : l'artère carotide externe passe en dedans de lui — 0 % (il faut 90) du recouvrement, écart médian -7.0 mm, 15 cases (limite : c'est l'artère du modèle qui passe en dehors : à corriger avec les vaisseaux)
- **Mylohyoid muscle** : 16/18
  - muscle : n'entre dans aucun autre muscle — Genioglossus muscle.l 2.4 mm sur 3.8 % (y 1503), Anterior belly of digastric muscle.l 1.9 mm sur 4.1 % (y 1501)
  - rapport:sur : latéral à l'hyo-glosse, dont le séparent le conduit submandibulaire et le nerf hypoglosse — 76 % (il faut 90) du recouvrement, écart médian 4.6 mm, 33 cases
- **Geniohyoid muscle** : 10/12
  - muscle : n'entre dans aucun autre muscle — Genioglossus muscle.l 3.3 mm sur 29.6 % (y 1507)
  - volume : volume plausible — 0.9 cm³ (voulu : 1 à 6)
- **Hyoglossus muscle** : 11/17
  - volume : volume plausible — 0.6 cm³ (voulu : 1 à 6)
  - origine : moitié antérieure de la grande corne — à 8.8 mm (max 2)
  - origine : extrémité postérieure de la grande corne : il naît de toute sa longueur — à 21.0 mm (max 2)
  - rapport:sous : en dedans du mylo-hyoïdien — 76 % (il faut 90) du recouvrement, écart médian 4.6 mm, 33 cases
  - rapport:sur : l'artère linguale passe à sa face profonde — 78 % (il faut 90) du recouvrement, écart médian 1.1 mm, 18 cases
  - rapport:insere : origine étalée sur toute la grande corne — couvre 0 % (il faut 40) de la zone
- **Palatopharyngeus muscle** : 12/15
  - muscle : n'entre dans aucun autre muscle — Superior pharyngeal constrictor.l 1.4 mm sur 3.0 % (y 1542)
  - origine : bord postérieur du palais osseux — à 24.8 mm (max 2)
  - origine : aponévrose palatine — à 2.2 mm (max 2)
- **Levator veli palatini muscle** : 9/10
  - rapport:sous : passe au-dessus puis en dedans du bord supérieur du constricteur supérieur — 73 % (il faut 90) du recouvrement, écart médian 9.2 mm, 26 cases
- **Superior pharyngeal constrictor** : 14/17
  - origine : hamulus ptérygoïdien — à 10.0 mm (max 2)
  - rapport:passe : naît du raphé ptérygo-mandibulaire, tendu de l'hamulus à la mandibule — passe à 6.8 mm (max 5)
  - rapport:sous : en dedans du ptérygoïdien médial — 65 % (il faut 90) du recouvrement, écart médian 3.3 mm, 71 cases
- **Middle pharyngeal constrictor** : 16/18
  - rapport:sous : son origine est en dedans de l'hyo-glosse — pas de recouvrement (3 cases)
  - rapport:sur : le stylo-pharyngien passe à sa face profonde — 70 % (il faut 90) du recouvrement, écart médian 0.1 mm, 10 cases
- **Inferior pharyngeal constrictor** : 13/16
  - muscle : n'entre dans aucun autre muscle — Middle pharyngeal constrictor.l 1.5 mm sur 3.1 % (y 1512)
  - rapport:sur : en avant du long du cou — 90 % (il faut 90) du recouvrement, écart médian 1.4 mm, 105 cases
  - rapport:sur : en arrière du larynx et du crico-aryténoïdien postérieur — 0 % (il faut 90) du recouvrement, écart médian -3.0 mm, 20 cases
- **Stylopharyngeus muscle** : 13/15
  - terminaison : bord postérieur du cartilage thyroïde — à 2.5 mm (max 2)
  - rapport:sous : s'engage sous le constricteur moyen, entre celui-ci et le supérieur — 60 % (il faut 90) du recouvrement, écart médian 0.1 mm, 10 cases
- **Straight part of cricothyroid muscle** : 8/12
  - os : n'entre dans aucun os — Cricoid cartilage 1.4 mm sur 5.6 % (y 1468)
  - origine : face antéro-latérale de l'arc du cricoïde, près de la ligne médiane — à 3.4 mm (max 2)
  - terminaison : bord inférieur de la lame du cartilage thyroïde — à 4.2 mm (max 2)
  - rapport:cote : en avant de la partie oblique — 50 % (il faut 90) des tranches (2), décalage de -1.8 à 1.8 mm
- **Lateral crico-arytenoid muscle** : 8/12
  - nom : porte le bon nom — fr « Muscle crico-aryténoïdien latéral » ; la « Musculus cricoarytendoideus lateralis » au lieu de « Musculus cricoarytenoideus lateralis »
  - muscle : n'entre dans aucun autre muscle — Longus colli muscle.l 1.5 mm sur 7.8 % (y 1477), Inferior pharyngeal constrictor.l 1.5 mm sur 4.7 % (y 1479), Palatopharyngeus muscle.l 1.5 mm sur 8.1 % (y 1476)
  - rapport:cote : au-dessous du thyro-aryténoïdien — 50 % (il faut 90) des tranches (2), décalage de 0.2 à 4.7 mm
  - rapport:bout : son bout postérieur s'arrête au processus musculaire, sans dépasser l'aryténoïde — bout à 4.7 mm (max 2.5)
- **Posterior crico-arytenoid muscle** : 5/12
  - os : n'entre dans aucun os — Vertebra C5 2.1 mm sur 9.5 % (y 1473)
  - muscle : n'entre dans aucun autre muscle — Longus colli muscle.l 1.9 mm sur 16.2 % (y 1472)
  - origine : face postérieure de la lame du cricoïde — à 5.6 mm (max 2)
  - terminaison : processus musculaire de l'aryténoïde — à 4.3 mm (max 2)
  - rapport:longe : plaqué contre la lame du cricoïde — 0 % (il faut 90) des tranches (3), de 5.6 à 6.3 mm
  - rapport:sous : en avant du constricteur inférieur et de la paroi du pharynx — 0 % (il faut 90) du recouvrement, écart médian -3.0 mm, 20 cases
  - rapport:bout : son bout supérieur est au processus musculaire de l'aryténoïde — bout à 6.7 mm (max 2.5)
- **Transverse arytenoid muscle** : 7/10
  - nom : porte le bon nom — fr « Muscle aryténoïdien » au lieu de « Muscle aryténoïdien transverse »
  - rapport:sur : en arrière de l'aryténoïde gauche — 38 % (il faut 90) du recouvrement, écart médian -0.1 mm, 8 cases
  - rapport:sur : en arrière de l'aryténoïde droit — 62 % (il faut 90) du recouvrement, écart médian 0.0 mm, 8 cases
- **Omohyoid muscle** : 14/15
  - rapport:sur : son tendon intermédiaire passe devant la veine jugulaire interne — 0 % (il faut 90) du recouvrement, écart médian -4.2 mm, 22 cases
- **Sternocleidomastoid muscle** : 18/19
  - nom : porte le bon nom — fr « Muscle sternocléïdomastoïdien » au lieu de « Muscle sternocléidomastoïdien »
- **Longus capitis muscle** : 15/16
  - rapport:cote : en dedans des scalènes — 88 % (il faut 90) des tranches (8), décalage de 1.3 à 8.5 mm
- **Longus colli muscle** : 18/19
  - rapport:sous : en arrière du pharynx — 90 % (il faut 90) du recouvrement, écart médian 1.4 mm, 105 cases
- **Scalenus anterior muscle** : 17/18
  - origine : tubercule antérieur du processus transverse de C3 — à 10.4 mm (max 2)
- **Scalenus posterior muscle** : 12/13
  - origine : tubercule postérieur du processus transverse de C4 — à 11.6 mm (max 2)
- **Platysma** : 14/17
  - os : n'entre dans aucun os — Clavicle.l 2.8 mm sur 3.6 % (y 1414)
  - rapport:sur : en dehors du fascia cervical — 67 % (il faut 90) du recouvrement, écart médian 0.5 mm, 681 cases
  - rapport:bout : descend plus bas que la clavicule, jusque devant la 2e côte — bout à 9.9 mm (max 4)
- **Rectus posterior major capitis muscle** : 12/13
  - muscle : n'entre dans aucun autre muscle — Spinalis capitis muscle.l 2.0 mm sur 8.6 % (y 1535)
- **Rectus posterior minor capitis muscle** : 11/12
  - rapport:sous : en partie recouvert par le grand droit postérieur — 0 % (il faut 90) du recouvrement, écart médian -1.8 mm, 7 cases
- **Obliquus superior capitis muscle** : 12/13
  - rapport:sous : recouvert par le longissimus de la tête — 79 % (il faut 90) du recouvrement, écart médian 3.0 mm, 14 cases
- **Superficial part of masseter** : 11/16
  - muscle : n'entre dans aucun autre muscle — Platysma.l 1.6 mm sur 4.7 % (y 1522)
  - volume : volume plausible — 5.4 cm³ (voulu : 8 à 30)
  - rapport:sous : recouvert par le platysma — 76 % (il faut 90) du recouvrement, écart médian 0.6 mm, 71 cases
  - rapport:sous : croisé en surface par le conduit parotidien — 81 % (il faut 90) du recouvrement, écart médian 3.3 mm, 16 cases
  - rapport:insere : s'étale sur la moitié inférieure de la face latérale du ramus — couvre 36 % (il faut 50) de la zone
- **Deep part of masseter** : 12/13
  - os : n'entre dans aucun os — Mandible 2.1 mm sur 9.5 % (y 1524)
- **Temporalis muscle** : 20/21
  - rapport:sous : couvert par le fascia temporal — 87 % (il faut 90) du recouvrement, écart médian 2.0 mm, 824 cases
- **Temporoparietalis muscle** : 11/13
  - volume : volume plausible — 23.1 cm³ (voulu : 0.5 à 8)
  - rapport:sur : superficiel au fascia temporal — 77 % (il faut 90) du recouvrement, écart médian 2.2 mm, 591 cases
- **Medial pterygoid muscle** : 14/16
  - volume : volume plausible — 2.8 cm³ (voulu : 5 à 16)
  - rapport:sur : en dehors du constricteur supérieur — 65 % (il faut 90) du recouvrement, écart médian 3.3 mm, 71 cases
- **Inferior head of lateral pterygoid muscle** : 12/13
  - volume : volume plausible — 0.4 cm³ (voulu : 2.5 à 11)
- **Bucinator** : 14/16
  - origine : raphé ptérygo-mandibulaire, qui l'unit au constricteur supérieur — à 5.8 mm (max 2)
  - rapport:passe : naît du raphé ptérygo-mandibulaire — passe à 12.2 mm (max 5)
- **Zygomaticus major muscle** : 11/12
  - rapport:sur : superficiel au masséter — 73 % (il faut 90) du recouvrement, écart médian 0.3 mm, 11 cases
- **Levator labii superioris** : 12/14
  - muscle : n'entre dans aucun autre muscle — Orbital part of orbicularis oculi.l 1.5 mm sur 4.1 % (y 1571)
  - rapport:sous : couvert en haut par l'orbiculaire de l'œil — 62 % (il faut 90) du recouvrement, écart médian 0.3 mm, 16 cases
- **Levator nasolabialis** : 8/12
  - nom : porte le bon nom — fr « Musclé élévateur nasolabial » au lieu de « Muscle élévateur nasolabial »
  - terminaison : aile du nez — à 4.7 mm (max 4)
  - terminaison : lèvre supérieure — à 5.9 mm (max 3)
  - rapport:sur : superficiel au muscle nasal — 43 % (il faut 90) du recouvrement, écart médian -0.1 mm, 14 cases
- **Levator anguli oris** : 11/12
  - terminaison : modiolus, à la commissure des lèvres — à 2.5 mm (max 2)
- **Depressor anguli oris** : 11/13
  - rapport:sur : recouvre en partie l'abaisseur de la lèvre inférieure — 80 % (il faut 90) du recouvrement, écart médian 1.3 mm, 41 cases
  - rapport:sur : superficiel au buccinateur — 87 % (il faut 90) du recouvrement, écart médian 3.3 mm, 30 cases
- **Depressor labii inferioris** : 12/13
  - rapport:sous : recouvert en partie par l'abaisseur de l'angle — 80 % (il faut 90) du recouvrement, écart médian 1.3 mm, 41 cases
- **Mentalis muscle** : 11/12
  - volume : volume plausible — 0.2 cm³ (voulu : 0.2 à 2.5)
- **Nasalis muscle** : 10/12
  - rapport:sous : en profondeur de l'élévateur nasolabial — 43 % (il faut 90) du recouvrement, écart médian -0.1 mm, 14 cases
  - rapport:sur : sur le côté et le dos du nez — 85 % (il faut 90) du recouvrement, écart médian 0.8 mm, 20 cases
- **Procerus muscle** : 10/11
  - os : n'entre dans aucun os — Frontal bone 1.7 mm sur 7.6 % (y 1622)
- **Corrugator supercilii** : 11/12
  - rapport:sous : en profondeur de l'orbiculaire de l'œil — 76 % (il faut 90) du recouvrement, écart médian 0.9 mm, 17 cases
- **Occipitalis muscle** : 12/13
  - origine : partie mastoïdienne de l'os temporal — à 7.2 mm (max 2)
- **Orbital part of orbicularis oculi** : 12/15
  - nom : porte le bon nom — fr « Partie orbitaire du muscle orbiculaire de l'oeil » au lieu de « Partie orbitaire du muscle orbiculaire de l'œil »
  - rapport:sur : superficiel au corrugateur — 76 % (il faut 90) du recouvrement, écart médian 0.9 mm, 17 cases
  - rapport:sur : recouvre l'origine de l'élévateur de la lèvre supérieure — 62 % (il faut 90) du recouvrement, écart médian 0.3 mm, 16 cases
- **Palpebral part of orbicularis oculi** : 9/13
  - nom : porte le bon nom — fr « Partie palpébrale du muscle orbiculaire de l'oeil » au lieu de « Partie palpébrale du muscle orbiculaire de l'œil »
  - rapport:sur : devant le tarse supérieur — 67 % (il faut 90) du recouvrement, écart médian 0.7 mm, 24 cases
  - rapport:sur : devant le tarse inférieur — 70 % (il faut 90) du recouvrement, écart médian 0.6 mm, 23 cases
  - rapport:sur : devant l'aponévrose de l'élévateur de la paupière — 70 % (il faut 90) du recouvrement, écart médian 0.7 mm, 23 cases
- **Superior oblique muscle** : 13/14
  - rapport:loin : s'insère sur la sclère sans atteindre le droit latéral — 50 % (il faut 100) des tranches (2), de 0.1 à 2.6 mm
- **Levator palpebrae superioris** : 12/13
  - rapport:sous : en arrière de l'orbiculaire de l'œil — 73 % (il faut 90) du recouvrement, écart médian 10.7 mm, 30 cases
- **Superior tarsus** : 6/7
  - rapport:sous : en arrière de la partie palpébrale de l'orbiculaire — 67 % (il faut 90) du recouvrement, écart médian 0.7 mm, 24 cases
- **Inferior tarsus** : 6/7
  - rapport:sous : en arrière de la partie palpébrale de l'orbiculaire — 70 % (il faut 90) du recouvrement, écart médian 0.6 mm, 23 cases

### tronc-dos

- **External abdominal oblique muscle** : 20/23
  - terminaison : tubercule pubien — à 13.9 mm (max 2)
  - rapport:sur : recouvre en dehors les dernières côtes et leurs intercostaux externes — 77 % (il faut 90) du recouvrement, écart médian 1.5 mm, 1120 cases
  - rapport:longe : son bord inférieur forme le ligament inguinal, de l'épine iliaque antéro-supérieure au tubercule pubien — 74 % (il faut 90) des tranches (19), de 0.1 à 21.0 mm
- **Internal abdominal oblique muscle** : 18/19
  - terminaison : crête pubienne, par le tendon conjoint — à 3.0 mm (max 2)
- **Transversus abdominis muscle** : 19/23
  - os : n'entre dans aucun os — Hip bone.l 4.9 mm sur 1.9 % (y 977)
  - muscle : n'entre dans aucun autre muscle — Quadratus lumborum muscle.l 3.0 mm sur 0.4 % (y 1031)
  - volume : volume plausible — 322.6 cm³ (voulu : 50 à 220)
  - rapport:bout : en arrière du 10e cartilage il s'attache aux cartilages costaux et aux deux dernières côtes : il ne remonte pas à la face interne du thorax, tapissée là par le diaphragme — bout à 190.3 mm (max 30)
- **Rectus abdominis muscle** : 16/18
  - os : n'entre dans aucun os — Costal cartilage of sixth rib.l 3.6 mm sur 1.6 % (y 1223), Costal cartilage of fifth rib.l 3.3 mm sur 0.9 % (y 1250), Costal cartilage of seventh rib.l 3.1 mm sur 1.6 % (y 1212)
  - muscle : n'entre dans aucun autre muscle — Sternocostal head of pectoralis major muscle.l 7.4 mm sur 2.4 % (y 1236)
- **Pyramidalis muscle** : 12/13
  - muscle : n'entre dans aucun autre muscle — Rectus abdominis muscle.l 2.6 mm sur 16.7 % (y 880)
- **Quadratus lumborum muscle** : 16/17
  - muscle : n'entre dans aucun autre muscle — Iliocostalis lumborum muscle.l 3.5 mm sur 5.8 % (y 996), Longissimus thoracis muscle.l 3.3 mm sur 2.3 % (y 1076)
- **External intercostal muscles** : 31/32
  - muscle : n'entre dans aucun autre muscle — External abdominal oblique muscle.l 2.7 mm sur 3.9 % (y 1142)
- **Internal intercostal muscles** : 29/32
  - continu : d'un seul tenant (ou le nombre de pièces voulu) — 10 morceau(x), 11 voulu(s)
  - muscle : n'entre dans aucun autre muscle — Sternocostal head of pectoralis major muscle.l 3.9 mm sur 1.2 % (y 1236), Rectus abdominis muscle.l 3.2 mm sur 0.7 % (y 1236)
  - origine : sillon costal, côte 1 — à 26.2 mm (max 2)
- **Innermost intercostal muscles** : 24/25
  - muscle : n'entre dans aucun autre muscle — Transversus abdominis muscle.l 3.1 mm sur 11.8 % (y 1172)
- **Transversus thoracis muscle** : 16/17
  - rapport:sous : les vaisseaux thoraciques internes passent devant lui — 12 % (il faut 90) du recouvrement, écart médian -1.7 mm, 48 cases
- **Diaphragm** : 19/24
  - muscle : n'entre dans aucun autre muscle — Transversus abdominis muscle.r 3.1 mm sur 8.5 % (y 1131)
  - volume : volume plausible — 639.1 cm³ (voulu : 150 à 450)
  - rapport:loin : l'œsophage passe dans un orifice : la surface du muscle ne le coupe pas — 80 % (il faut 100) des tranches (45), de 0.1 à 150.2 mm
  - rapport:loin : l'aorte passe derrière le muscle, entre les piliers : elle n'est pas coupée — 62 % (il faut 100) des tranches (45), de 0.2 à 61.6 mm
  - rapport:loin : la veine cave passe dans un orifice du centre tendineux : elle n'est pas coupée — 62 % (il faut 100) des tranches (45), de 0.2 à 16.8 mm
- **Levatores longi costarum** : 16/18
  - continu : d'un seul tenant (ou le nombre de pièces voulu) — 6 morceau(x), 4 voulu(s) (limite : longs élévateurs dessinés à tous les étages dans le modèle, au lieu des quatre derniers)
  - rapport:bout : seulement au bas du thorax : quatre faisceaux nés de T7 à T10 — bout à 150.0 mm (max 12) (limite : le modèle dessine des longs élévateurs à tous les étages depuis C7 ; un déplacement ne supprime pas des faisceaux)
- **Serratus posterior inferior muscle** : 15/18
  - muscle : n'entre dans aucun autre muscle — Latissimus dorsi muscle.l 2.6 mm sur 12.7 % (y 1106)
  - volume : volume plausible — 68.1 cm³ (voulu : 5 à 35)
  - origine : processus épineux de T11 — à 7.8 mm (max 2)
- **Serratus posterior superior muscle** : 18/20
  - muscle : n'entre dans aucun autre muscle — Serratus anterior muscle.l 2.8 mm sur 5.8 % (y 1365)
  - origine : processus épineux de T3 — à 14.9 mm (max 2)
- **Iliocostalis lumborum muscle** : 18/20
  - muscle : n'entre dans aucun autre muscle — Quadratus lumborum muscle.l 4.0 mm sur 3.3 % (y 994), Rotatores.l 3.0 mm sur 1.8 % (y 924)
  - terminaison : angle, côte 6 — à 27.8 mm (max 2)
- **Iliocostalis thoracis muscle** : 21/23
  - muscle : n'entre dans aucun autre muscle — Serratus anterior muscle.l 2.1 mm sur 6.2 % (y 1326)
  - terminaison : processus transverse de C7 — à 17.6 mm (max 2)
- **Longissimus thoracis muscle** : 39/40
  - muscle : n'entre dans aucun autre muscle — Quadratus lumborum muscle.l 3.2 mm sur 1.1 % (y 1074)
- **Longissimus colli muscle** : 18/19
  - terminaison : processus transverse de C6 — à 2.5 mm (max 2)
- **Longissimus capitis muscle** : 14/20
  - muscle : n'entre dans aucun autre muscle — Splenius capitis muscle.l 2.0 mm sur 3.0 % (y 1558)
  - origine : processus transverse de T4 — à 20.3 mm (max 2)
  - origine : processus transverse de T5 — à 45.1 mm (max 2)
  - origine : processus articulaires de C4 — à 2.8 mm (max 2)
  - origine : processus articulaires de C6 — à 3.0 mm (max 2)
  - rapport:cote : latéral au semi-épineux de la tête — 62 % (il faut 90) des tranches (26), décalage de -1.2 à 39.2 mm
- **Spinalis colli muscle** : 13/14
  - origine : ligament nuchal — à 3.3 mm (max 2)
- **Semispinalis thoracis muscle** : 18/20
  - terminaison : processus épineux de C6 — à 26.5 mm (max 2)
  - terminaison : processus épineux de C7 — à 11.6 mm (max 2)
- **Semispinalis colli muscle** : 16/19
  - origine : processus transverse de T6 — à 23.7 mm (max 2)
  - terminaison : processus épineux de C2 — à 9.5 mm (max 2)
  - rapport:sous : recouvert par le semi-épineux de la tête — 57 % (il faut 90) du recouvrement, écart médian 1.3 mm, 23 cases
- **Spinalis capitis muscle** : 13/23
  - nom : porte le bon nom — fr « Muscle semi-épineux de la tête » ; en « Spinalis capitis muscle » au lieu de « Semispinalis capitis muscle » ; la « Musculus semispinalis capitis »
  - muscle : n'entre dans aucun autre muscle — Ascending part of trapezius muscle.l 2.9 mm sur 13.3 % (y 1551)
  - volume : volume plausible — 9.4 cm³ (voulu : 20 à 60)
  - origine : processus transverse de T2 — à 15.3 mm (max 2)
  - origine : processus transverse de T3 — à 39.6 mm (max 2)
  - origine : processus transverse de T4 — à 58.8 mm (max 2)
  - origine : processus transverse de T5 — à 84.1 mm (max 2)
  - origine : processus transverse de T6 — à 120.0 mm (max 2)
  - rapport:sur : en arrière du semi-épineux du cou — 57 % (il faut 90) du recouvrement, écart médian 1.3 mm, 23 cases
  - rapport:cote : en dedans du longissimus de la tête — 62 % (il faut 90) des tranches (26), décalage de -1.2 à 39.2 mm
- **Rotatores** : 55/59
  - nom : porte le bon nom — fr « Muscles rotateurs » au lieu de « Muscles multifides »
  - muscle : n'entre dans aucun autre muscle — Iliocostalis lumborum muscle.l 3.6 mm sur 3.7 % (y 914)
  - origine : épine iliaque postéro-supérieure — à 5.8 mm (max 4)
  - origine : processus articulaires de C4 — à 5.5 mm (max 2)
- **Multifidus lumborum muscle** : 17/18
  - nom : porte le bon nom — fr « Muscles multifides lombaire » au lieu de « Muscles rotateurs des lombes »
- **Multifidus thoracis muscle** : 29/31
  - nom : porte le bon nom — fr « Muscles multifides du thorax » au lieu de « Muscles rotateurs du thorax »
  - muscle : n'entre dans aucun autre muscle — Rotatores.l 1.9 mm sur 3.5 % (y 1251)
- **Multifidus colli muscle** : 17/19
  - nom : porte le bon nom — fr « Muscles multifides du cou » au lieu de « Muscles rotateurs du cou »
  - rapport:bout : le plus haut s'arrête à la lame de l'axis : il n'y a pas de rotateur sur l'atlas — bout à 13.2 mm (max 5)
- **Interspinales colli muscles** : 18/21
  - muscle : n'entre dans aucun autre muscle — Splenius capitis muscle.l 1.7 mm sur 7.0 % (y 1472)
  - origine : processus épineux de T1 — à 11.6 mm (max 2)
  - rapport:longe : entre les processus épineux voisins — 84 % (il faut 90) des tranches (19), de 0.1 à 10.5 mm
- **Interspinales thoracis muscles** : 11/12
  - muscle : n'entre dans aucun autre muscle — Splenius capitis muscle.l 2.4 mm sur 29.4 % (y 1404)
- **Interspinales lumborum muscles** : 18/19
  - muscle : n'entre dans aucun autre muscle — Serratus posterior inferior muscle.l 2.5 mm sur 7.4 % (y 1121)
- **Dorsal parts of lateral intertransversarii lumborum muscles** : 15/17
  - nom : porte le bon nom — fr « Parties dorsales des muscles intertransv. lat. des lombes » au lieu de « Parties dorsales des muscles intertransversaires latéraux des lombes »
  - muscle : n'entre dans aucun autre muscle — Quadratus lumborum muscle.l 3.1 mm sur 2.0 % (y 1133)
- **Ventral parts of lateral intertransversarii lumborum muscles** : 15/17
  - nom : porte le bon nom — fr « Parties ventrales des muscles intertransv. lat. des lombes » au lieu de « Parties ventrales des muscles intertransversaires latéraux des lombes »
  - rapport:cote : en avant et en dehors des transversaires-épineux — 87 % (il faut 90) des tranches (23), décalage de 1.1 à 19.0 mm
- **Linea alba** : 7/8
  - volume : volume plausible — 69.9 cm³ (voulu : 5 à 40)
- **Inguinal ligament** : 8/9
  - rapport:sur : les vaisseaux fémoraux passent derrière lui — 66 % (il faut 90) du recouvrement, écart médian 1.7 mm, 38 cases

## Écarts, côté droit

Mêmes écarts qu'à gauche, sauf :.
- **Lumbrical muscles of hand**, rapport:cote : faux à droite seulement, 75 % (il faut 90) des tranches (4), décalage de 2.8 à 6.3 mm
- **Palmar interossei muscles**, rapport:sous : juste à droite seulement, 100 % (il faut 90) du recouvrement, écart médian 2.4 mm, 5 cases
- **Ischiocavernosus muscle**, symetrie : juste à droite seulement, écart maximal 1.2 mm
- **Ischiocavernosus muscle**, rapport:sur : juste à droite seulement, 97 % (il faut 90) du recouvrement, écart médian 4.4 mm, 63 cases
- **Lateral patellar retinaculum**, os : juste à droite seulement, rien au-delà du seuil
- **Sternocostal head of pectoralis major muscle**, muscle : juste à droite seulement, rien au-delà du seuil
- **Abductor digiti minimi of foot**, os : faux à droite seulement, Calcaneus.r 2.3 mm sur 3.1 % (y 18)
- **Plantar aponeurosis**, terminaison : faux à droite seulement, à 10.1 mm (max 10)
- **Posterior belly of digastric muscle**, rapport:sous : faux à droite seulement, 89 % (il faut 90) du recouvrement, écart médian 1.3 mm, 9 cases
- **Palatopharyngeus muscle**, muscle : juste à droite seulement, rien au-delà du seuil
- **Longus capitis muscle**, rapport:cote : juste à droite seulement, 100 % (il faut 90) des tranches (8), décalage de 1.5 à 7.8 mm
- **Scalenus anterior muscle**, rapport:sous : faux à droite seulement, 78 % (il faut 90) du recouvrement, écart médian 3.6 mm, 18 cases
- **Scalenus medius muscle**, rapport:sous : faux à droite seulement, pas de recouvrement (4 cases)
- **Inferior head of lateral pterygoid muscle**, rapport:cote : faux à droite seulement, 75 % (il faut 90) des tranches (4), décalage de 0.9 à 13.7 mm
- **Superior head of lateral pterygoid muscle**, rapport:cote : faux à droite seulement, 75 % (il faut 90) des tranches (4), décalage de 0.9 à 13.7 mm
- **Levator labii superioris**, muscle : juste à droite seulement, rien au-delà du seuil
- **Superior tarsus**, rapport:sur : faux à droite seulement, 86 % (il faut 90) du recouvrement, écart médian 1.1 mm, 7 cases
- **Transversus abdominis muscle**, muscle : juste à droite seulement, rien au-delà du seuil
- **Diaphragm**, rapport:passe : juste à droite seulement, passe à 0.1 mm (max 4)
- **Multifidus colli muscle**, muscle : faux à droite seulement, Obliquus inferior capitis muscle.r 3.3 mm sur 2.0 % (y 1524)
- **Dorsal parts of lateral intertransversarii lumborum muscles**, muscle : juste à droite seulement, rien au-delà du seuil
