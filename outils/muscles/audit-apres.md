# Audit des muscles

Commande : `python outils/muscles/audit.py DOSSIER --md …` (règles : `outils/muscles/LISEZMOI.md`).

## Scores

| Région | Côté | Règles tenues | Muscles conformes | Échecs expliqués par une limite | Échecs sans explication |
|---|---|---|---|---|---|
| avant-bras-main | gauche | 650/693 | 21/41 | 43 | 0 |
| avant-bras-main | droite | 648/693 | 21/41 | 42 | 3 |
| bassin-cuisse | gauche | 624/644 | 29/43 | 16 | 4 |
| bassin-cuisse | droite | 624/644 | 29/43 | 15 | 5 |
| epaule-bras | gauche | 512/533 | 15/28 | 21 | 0 |
| epaule-bras | droite | 510/533 | 14/28 | 20 | 3 |
| jambe-pied | gauche | 582/604 | 26/38 | 21 | 1 |
| jambe-pied | droite | 581/604 | 26/38 | 20 | 3 |
| tete-cou | gauche | 1038/1109 | 36/81 | 62 | 9 |
| tete-cou | droite | 1025/1099 | 35/80 | 65 | 9 |
| tronc-dos | gauche | 805/856 | 14/39 | 28 | 23 |
| tronc-dos | droite | 800/849 | 15/38 | 27 | 22 |
| **Total** |  | 8399/8861 | 281/538 | 380 | 82 |

## Par règle

| Règle | Tenues |
|---|---|
| continu (d'un seul tenant (ou le nombre de pièces voulu)) | 530/538 |
| fiche (a une fiche complète (origine, terminaison, au moins deux rapports)) | 493/493 |
| fusion (la correction ne mêle pas davantage deux muscles unis) | 118/118 |
| muscle (n'entre dans aucun autre muscle) | 466/493 |
| nom (porte le bon nom) | 536/536 |
| origine | 1198/1268 |
| os (n'entre dans aucun os) | 518/538 |
| rapport:bout | 30/38 |
| rapport:cote | 719/753 |
| rapport:entre | 8/8 |
| rapport:etendue | 93/97 |
| rapport:insere | 48/54 |
| rapport:loin | 18/34 |
| rapport:longe | 80/90 |
| rapport:passe | 107/121 |
| rapport:sous | 576/652 |
| rapport:sur | 780/847 |
| surface (surface sans pli ni triangle retourné après correction) | 216/216 |
| symetrie (même forme à gauche et à droite) | 529/530 |
| terminaison | 1008/1066 |
| volume (volume plausible) | 328/371 |

## Écarts, côté gauche

### avant-bras-main

- **Flexor carpi radialis** : 16/17
  - terminaison : languette pour la face palmaire de la base du 3e métacarpien — à 5.8 mm (max 2) (limite : languette non modélisée : le tendon ne finit que sur le 2e métacarpien, à 5,8 mm du 3e)
- **Palmaris longus muscle** : 12/15
  - volume : volume plausible — 20.1 cm³ (voulu : 2 à 20) (limite : la pièce contient un éventail palmaire, en double de l'aponévrose)
  - rapport:sur : son tendon passe en avant du rétinaculum des fléchisseurs — 0 % (il faut 90) du recouvrement, écart médian -2.7 mm, 30 cases (limite : le rétinaculum du modèle est trop haut de 1 à 2 cm : la gaine des nerfs voisins est réglée sur sa place, à descendre avec eux après la réunion des branches)
  - rapport:etendue : son tendon s'arrête à la base de la paume, au bord distal du rétinaculum : la suite est l'aponévrose — de -4.108 à 0.780 (voulu : fin [-0.6, 0.2]) (limite : la pièce contient un éventail palmaire, en double de l'aponévrose)
- **Ulnar head of flexor carpi ulnaris** : 15/16
  - os : n'entre dans aucun os — Ulna.l 4.2 mm sur 1.6 % (y 1089) (limite : la pointe postérieure de l'origine reste enfoncée de 4 mm dans l'olécrâne (6 mm sur 10 % de la surface avant correction) : la sortir laissait deux cornes en l'air)
- **Humero-ulnar head of flexor digitorum superficialis** : 28/34
  - rapport:sous : chiasma de l'index : ses deux bandelettes finissent derrière et de part et d'autre du tendon profond qui les perfore — 56 % (il faut 90) du recouvrement, écart médian 1.3 mm, 16 cases (limite : la fente du tendon est modelée trop loin, à l'interphalangienne : une déformation ne la déplace pas sans tordre le tendon)
  - rapport:sous : chiasma de l'annulaire : ses deux bandelettes finissent derrière et de part et d'autre du tendon profond qui les perfore — 53 % (il faut 90) du recouvrement, écart médian 1.5 mm, 15 cases (limite : la fente du tendon est modelée trop loin, à l'interphalangienne : une déformation ne la déplace pas sans tordre le tendon)
  - rapport:sous : division de l'index en regard de la phalange proximale : à l'interphalangienne le tendon profond est déjà devant — 25 % (il faut 90) du recouvrement, écart médian -1.3 mm, 12 cases (limite : la fente du tendon est modelée trop loin, à l'interphalangienne : une déformation ne la déplace pas sans tordre le tendon)
  - rapport:sous : division du majeur en regard de la phalange proximale : à l'interphalangienne le tendon profond est déjà devant — 25 % (il faut 90) du recouvrement, écart médian -0.4 mm, 12 cases (limite : la fente du tendon est modelée trop loin, à l'interphalangienne : une déformation ne la déplace pas sans tordre le tendon)
  - rapport:sous : division de l'annulaire en regard de la phalange proximale : à l'interphalangienne le tendon profond est déjà devant — 17 % (il faut 90) du recouvrement, écart médian -1.2 mm, 12 cases (limite : la fente du tendon est modelée trop loin, à l'interphalangienne : une déformation ne la déplace pas sans tordre le tendon)
  - rapport:sous : division du petit doigt en regard de la phalange proximale : à l'interphalangienne le tendon profond est déjà devant — 0 % (il faut 90) du recouvrement, écart médian -1.1 mm, 9 cases (limite : la fente du tendon est modelée trop loin, à l'interphalangienne : une déformation ne la déplace pas sans tordre le tendon)
- **Flexor digitorum profundus** : 28/29
  - rapport:longe : après le chiasma, appliqué devant la phalange moyenne de l'annulaire, dans la gaine fibreuse — 83 % (il faut 90) des tranches (6), de 0.3 à 4.8 mm (limite : le tendon de l'annulaire tend la corde devant l'interphalangienne sur une tranche)
- **Flexor pollicis longus** : 17/19
  - volume : volume plausible — 6.5 cm³ (voulu : 8 à 30) (limite : ventre du modèle trop maigre : le gonfler inventerait une forme)
  - rapport:sur : … et devant le profond — 34 % (il faut 90) du recouvrement, écart médian -1.6 mm, 29 cases (limite : le tendon du modèle passe derrière les deux chefs : l'échange perce et plisse le chef profond)
- **Brachioradialis muscle** : 14/15
  - rapport:sous : son tendon est croisé par le long abducteur du pouce, qui passe par-dessus — 75 % (il faut 90) du recouvrement, écart médian 0.2 mm, 8 cases (limite : les deux tendons sont côte à côte sur le styloïde dans le modèle, sans pénétration)
- **Extensor digitorum** : 29/33
  - terminaison : bandelettes latérales : base de la phalange distale de l'index — à 15.2 mm (max 2) (limite : les bandelettes latérales manquent dans le modèle : le tendon s'arrête à la phalange moyenne)
  - terminaison : bandelettes latérales : base de la phalange distale du majeur — à 22.8 mm (max 2) (limite : les bandelettes latérales manquent dans le modèle : le tendon s'arrête à la phalange moyenne)
  - terminaison : bandelettes latérales : base de la phalange distale de l'annulaire — à 20.7 mm (max 2) (limite : les bandelettes latérales manquent dans le modèle : le tendon s'arrête à la phalange moyenne)
  - terminaison : bandelettes latérales : base de la phalange distale du petit doigt — à 11.0 mm (max 2) (limite : les bandelettes latérales manquent dans le modèle : le tendon s'arrête à la phalange moyenne)
- **Humeral head of extensor carpi ulnaris** : 16/17
  - terminaison : tubercule médial de la base du 5e métacarpien, par le tendon commun aux deux chefs — à 8.1 mm (max 2) (limite : le tendon du modèle s'arrête sur le triquétrum ; il y rejoint maintenant celui du chef ulnaire, qui atteint le métacarpien)
- **Extensor indicis** : 15/16
  - rapport:loin : n'a pas d'insertion propre au-delà de la dossière : ne va pas seul jusqu'à la phalange distale — 95 % (il faut 100) des tranches (43), de 0.1 à 227.0 mm (limite : dans le modèle ce tendon tient lieu de la bandelette terminale de l'index)
- **Deep head of flexor pollicis brevis** : 13/14
  - origine : rétinaculum des fléchisseurs — à 2.8 mm (max 2) (limite : le rétinaculum du modèle est trop haut de 1 à 2 cm : la gaine des nerfs voisins est réglée sur sa place, à descendre avec eux après la réunion des branches)
- **Superficial head of flexor pollicis brevis** : 14/16
  - origine : rétinaculum des fléchisseurs — à 6.0 mm (max 2) (limite : le rétinaculum du modèle est trop haut de 1 à 2 cm : la gaine des nerfs voisins est réglée sur sa place, à descendre avec eux après la réunion des branches)
  - origine : tubercule du trapèze — à 5.7 mm (max 2) (limite : le chef du modèle naît en dedans du tubercule ; le tirer de 5,5 mm découvrait le chef profond et l'amincissait)
- **Opponens pollicis muscle** : 15/16
  - rapport:sous : derrière le tendon du long fléchisseur du pouce — 34 % (il faut 90) du recouvrement, écart médian -1.6 mm, 29 cases (limite : le tendon du modèle passe derrière les deux chefs : l'échange perce et plisse le chef profond)
- **Flexor digiti minimi of hand** : 13/14
  - origine : rétinaculum des fléchisseurs — à 8.5 mm (max 2) (limite : le rétinaculum du modèle est trop haut de 1 à 2 cm : la gaine des nerfs voisins est réglée sur sa place, à descendre avec eux après la réunion des branches)
- **Opponens digiti minimi muscle of hand** : 13/14
  - origine : rétinaculum des fléchisseurs — à 9.4 mm (max 2) (limite : le rétinaculum du modèle est trop haut de 1 à 2 cm : la gaine des nerfs voisins est réglée sur sa place, à descendre avec eux après la réunion des branches)
- **Lumbrical muscles of hand** : 18/19
  - rapport:sur : passent devant le ligament métacarpien transverse profond — 0 % (il faut 90) du recouvrement, écart médian -3.2 mm, 20 cases (limite : le passage serait à refaire pour chaque lombrical autour d'un ligament de 1 mm : tendons trop fins pour une déformation lisse)
- **Palmar interossei muscles** : 9/17
  - continu : d'un seul tenant (ou le nombre de pièces voulu) — 1 morceau(x), 3 voulu(s) (limite : deux des trois interosseux palmaires manquent dans le modèle)
  - volume : volume plausible — 0.3 cm³ (voulu : 1 à 8) (limite : deux des trois manquent dans le modèle)
  - origine : face médiale du 2e métacarpien — à 28.7 mm (max 2) (limite : interosseux de l'index et de l'annulaire absents, celui du petit doigt trop grêle dans le modèle)
  - origine : face latérale du 4e métacarpien — à 9.4 mm (max 2) (limite : interosseux de l'index et de l'annulaire absents, celui du petit doigt trop grêle dans le modèle)
  - terminaison : premier : côté ulnaire de la base de la phalange proximale de l'index — à 47.0 mm (max 2) (limite : interosseux de l'index et de l'annulaire absents, celui du petit doigt trop grêle dans le modèle)
  - terminaison : deuxième : côté radial de la phalange proximale de l'annulaire — à 7.9 mm (max 2) (limite : interosseux de l'index et de l'annulaire absents, celui du petit doigt trop grêle dans le modèle)
  - rapport:sous : en arrière des lombricaux — 86 % (il faut 90) du recouvrement, écart médian 3.0 mm, 28 cases (limite : interosseux de l'index et de l'annulaire absents, celui du petit doigt trop grêle dans le modèle)
  - rapport:sous : passent derrière le ligament métacarpien transverse profond — pas de recouvrement (4 cases) (limite : interosseux de l'index et de l'annulaire absents, celui du petit doigt trop grêle dans le modèle)
- **Flexor retinaculum of wrist** : 8/13
  - rapport:passe : attaché au tubercule du scaphoïde — passe à 6.1 mm (max 2) (limite : le rétinaculum du modèle est trop haut de 1 à 2 cm : la gaine des nerfs voisins est réglée sur sa place, à descendre avec eux après la réunion des branches)
  - rapport:passe : attaché au tubercule du trapèze — passe à 3.1 mm (max 2) (limite : le rétinaculum du modèle est trop haut de 1 à 2 cm : la gaine des nerfs voisins est réglée sur sa place, à descendre avec eux après la réunion des branches)
  - rapport:passe : attaché au crochet de l'os crochu — passe à 8.1 mm (max 2) (limite : le rétinaculum du modèle est trop haut de 1 à 2 cm : la gaine des nerfs voisins est réglée sur sa place, à descendre avec eux après la réunion des branches)
  - rapport:sous : derrière le tendon du long palmaire — 0 % (il faut 90) du recouvrement, écart médian -2.7 mm, 30 cases (limite : le rétinaculum du modèle est trop haut de 1 à 2 cm : la gaine des nerfs voisins est réglée sur sa place, à descendre avec eux après la réunion des branches)
  - rapport:etendue : en regard du carpe, du pisiforme et du scaphoïde au crochet de l'os crochu : ne remonte pas sur l'avant-bras — de -0.971 à 0.742 (voulu : debut [-0.5, 0.4], fin [0.4, 1.3]) (limite : le rétinaculum du modèle est trop haut de 1 à 2 cm : la gaine des nerfs voisins est réglée sur sa place, à descendre avec eux après la réunion des branches)
- **Extensor retinaculum of wrist** : 16/17
  - rapport:passe : attaché au pisiforme — passe à 11.0 mm (max 2) (limite : la nappe du modèle s'arrête au triquétrum, 11 mm avant le pisiforme)
- **Common flexor tendon sheath** : 8/9
  - rapport:passe : se prolonge en règle jusqu'à la phalange distale du petit doigt (gaine digito-carpienne ulnaire) — passe à 24.1 mm (max 2) (limite : la gaine du petit doigt manque dans le modèle au-delà de la phalange proximale)

### bassin-cuisse

- **Psoas major** : 26/27
  - os : n'entre dans aucun os — Femur.l 7.1 mm sur 1.3 % (y 787) (limite : bout rond enfoncé dans le petit trochanter : le sortir entièrement l'écrase en lame)
- **Iliacus muscle** : 15/16
  - origine : aile du sacrum — à 9.0 mm (max 2) (limite : le faisceau né de l'aile du sacrum manque au modèle ; le tirer de 9 mm ferait une languette)
- **Superior gemellus muscle** : 13/14
  - rapport:longe : accolé au tendon de l'obturateur interne — 85 % (il faut 90) des tranches (13), de 0.1 à 9.5 mm (limite : une seule tranche sur treize s'écarte, à l'épine ischiatique)
- **Adductor magnus** : 18/20
  - rapport:insere : se fixe sur presque toute la hauteur de la ligne âpre — couvre 32 % (il faut 50) de la zone (limite : la lame du modèle ne touche l'os que sur une partie de la ligne âpre ; l'étirer changerait l'hiatus et les perforantes)
  - rapport:loin : hiatus de l'adducteur : une fente entre le tendon et le fémur, au tiers inférieur — 50 % (il faut 100) des tranches (10), de 0.1 à 12.9 mm (limite : la lame du modèle descend trop bas (y 503, 0,84 du fémur) : le hiatus s'ouvre au quart inférieur)
- **Sartorius muscle** : 16/17
  - rapport:sur : patte d'oie : recouvre le semi-tendineux — pas de recouvrement (4 cases)
- **Rectus femoris muscle** : 17/19
  - os : n'entre dans aucun os — Tibia.l 3.5 mm sur 0.3 % (y 377), Patella.l 3.2 mm sur 2.0 % (y 440) (limite : tendon modélisé en lame dans la face postérieure de la patella)
  - rapport:sur : son tendon passe devant la patella — 3 % (il faut 90) du recouvrement, écart médian -4.3 mm, 157 cases (limite : tendon modélisé derrière la patella : le faire passer devant lui ferait traverser l'os)
- **Long head of biceps femoris** : 16/17
  - volume : volume plausible — 374.8 cm³ (voulu : 80 à 320) (limite : chef trop gros dans le modèle ; l'amincir laisserait un vide entre les ischio-jambiers)
- **Semitendinosus muscle** : 16/17
  - rapport:sous : patte d'oie : en profondeur du sartorius — pas de recouvrement (4 cases)
- **Semimembranosus muscle** : 17/19
  - origine : tubérosité ischiatique, facette supéro-latérale — à 2.3 mm (max 2)
  - terminaison : ligament poplité oblique (tendon récurrent) — à 10.1 mm (max 3) (limite : le tendon récurrent n'est pas modélisé)
- **External anal sphincter** : 12/13
  - volume : volume plausible — 0.5 cm³ (voulu : 2 à 15) (limite : le modèle n'a qu'un mince anneau, pas les trois faisceaux)
- **Ischiocavernosus muscle** : 11/13
  - symetrie : même forme à gauche et à droite — écart maximal 6.5 mm (limite : asymétrie du modèle, muscle trop mince pour être déplacé)
  - rapport:sur : recouvre par-dessous le pilier du corps caverneux — 89 % (il faut 90) du recouvrement, écart médian 3.9 mm, 72 cases
- **Iliopectineal arch** : 7/8
  - terminaison : éminence ilio-pubienne — à 13.5 mm (max 2) (limite : l'arcade du modèle s'arrête à 13,5 mm ; l'allonger serait l'inventer)
- **Medial patellar retinaculum** : 6/8
  - terminaison : condyle médial du tibia, en dedans du ligament patellaire — à 16.3 mm (max 2) (limite : le modèle ne montre que les fibres transversales du rétinaculum, sans la bande qui descend au tibia)
  - rapport:longe : expansion du vaste médial — 67 % (il faut 90) des tranches (3), de 2.0 à 8.4 mm (limite : nappe courte et mince : toute correction la plisse)
- **Lateral patellar retinaculum** : 6/8
  - os : n'entre dans aucun os — Femur.l 2.3 mm sur 3.6 % (y 456) (limite : nappe mince : toute correction la plisse)
  - terminaison : condyle latéral du tibia, près du tubercule de Gerdy — à 13.6 mm (max 2) (limite : le modèle ne montre que les fibres transversales du rétinaculum, sans la bande qui descend au tibia)

### epaule-bras

- **Transverse part of trapezius muscle** : 15/17
  - os : n'entre dans aucun os — Clavicle.l 4.5 mm sur 1.5 % (y 1418) (limite : son bord entre dans la clavicule ; soulevé, il flotte au-dessus de l'acromion)
  - muscle : n'entre dans aucun autre muscle — Descending part of trapezius muscle.l 4.3 mm sur 12.6 % (y 1397), Ascending part of trapezius muscle.l 2.3 mm sur 3.2 % (y 1438) (limite : les nappes du modèle se superposent au lieu de se toucher bord à bord)
- **Descending part of trapezius muscle** : 22/23
  - muscle : n'entre dans aucun autre muscle — Transverse part of trapezius muscle.l 4.5 mm sur 5.0 % (y 1400) (limite : les nappes du modèle se superposent au lieu de se toucher bord à bord)
- **Latissimus dorsi muscle** : 29/31
  - terminaison : fond du sillon intertuberculaire de l'humérus — à 3.6 mm (max 2) (limite : tendon trop court dans le modèle ; tiré, il se déchire sur le grand rond)
  - rapport:sur : son tendon passe en avant de celui du grand rond — 58 % (il faut 90) du recouvrement, écart médian 0.2 mm, 60 cases (limite : dans le modèle, le grand rond est pris dans un repli du grand dorsal ; séparer les deux tendons arrache celui du grand dorsal de l'os ou fait percer le grand rond)
- **Sternocostal head of pectoralis major muscle** : 24/25
  - volume : volume plausible — 439.8 cm³ (voulu : 100 à 350) (limite : muscle trop épais dans le modèle ; on ne change pas les volumes)
- **(Abdominal part of pectoralis major muscle)** : 14/16
  - muscle : n'entre dans aucun autre muscle — Rectus abdominis muscle.l 3.1 mm sur 2.8 % (y 1190) (limite : le bout naît derrière l'oblique dans le modèle ; le pousser davantage le replie en sabot, un coin reste donc dessous)
  - rapport:sur : en avant de l'oblique externe — 86 % (il faut 90) du recouvrement, écart médian 7.4 mm, 375 cases (limite : le bout naît derrière l'oblique dans le modèle ; le pousser davantage le replie en sabot, un coin reste donc dessous)
- **Clavicular part of deltoid muscle** : 15/16
  - os : n'entre dans aucun os — Clavicle.l 4.2 mm sur 4.9 % (y 1416), Scapula.l 3.1 mm sur 1.3 % (y 1401) (limite : son origine est enfouie dans la clavicule et l'acromion ; l'en sortir fait une bosse)
- **Scapular spinal part of deltoid muscle** : 17/18
  - volume : volume plausible — 182.8 cm³ (voulu : 40 à 180) (limite : muscle un peu trop épais dans le modèle ; on ne change pas les volumes)
- **Supraspinatus muscle** : 19/20
  - muscle : n'entre dans aucun autre muscle — Acromial part of deltoid muscle.l 3.0 mm sur 3.4 % (y 1399) (limite : passage trop étroit dans le modèle entre la tête humérale et le deltoïde)
- **Teres minor muscle** : 16/17
  - rapport:bout : finit sur la facette inférieure du tubercule majeur — bout à 6.1 mm (max 4) (limite : son bout est posé sur le tubercule majeur, quelques millimètres en avant de la facette)
- **Teres major muscle** : 13/17
  - os : n'entre dans aucun os — Humerus.l 5.1 mm sur 5.1 % (y 1327) (limite : son bout est enfoui dans l'humérus ; l'en sortir le fait passer devant le grand dorsal)
  - muscle : n'entre dans aucun autre muscle — Latissimus dorsi muscle.l 3.8 mm sur 20.2 % (y 1312) (limite : dans le modèle, le grand rond est pris dans un repli du grand dorsal ; séparer les deux tendons arrache celui du grand dorsal de l'os ou fait percer le grand rond)
  - volume : volume plausible — 14.6 cm³ (voulu : 15 à 70) (limite : muscle trop mince dans le modèle ; on ne le gonfle pas)
  - rapport:sous : son tendon est juste derrière celui du grand dorsal — 47 % (il faut 90) du recouvrement, écart médian -0.1 mm, 62 cases (limite : dans le modèle, le grand rond est pris dans un repli du grand dorsal ; séparer les deux tendons arrache celui du grand dorsal de l'os ou fait percer le grand rond)
- **Subscapularis muscle** : 17/20
  - volume : volume plausible — 37.5 cm³ (voulu : 70 à 300) (limite : muscle trop mince dans le modèle, faute de place entre la scapula et le thorax)
  - rapport:loin : le dentelé antérieur le sépare partout des côtes — 79 % (il faut 100) des tranches (24), de 0.2 à 51.7 mm (limite : moins de 5 mm entre la scapula et le thorax par endroits : pas la place des deux muscles)
  - rapport:loin : le dentelé antérieur le sépare partout de la paroi thoracique — 42 % (il faut 100) des tranches (24), de 0.1 à 7.2 mm (limite : moins de 5 mm entre la scapula et le thorax par endroits : pas la place des deux muscles)
- **Coracobrachialis muscle** : 19/20
  - muscle : n'entre dans aucun autre muscle — Latissimus dorsi muscle.l 3.5 mm sur 3.2 % (y 1304) (limite : il reste 3 mm dans le bord du grand dorsal, dont le repli autour du grand rond n'a pas pu être défait)
- **Long head of biceps brachii** : 18/19
  - rapport:sous : son tendon passe sous le ligament coraco-huméral, entre le supra-épineux et le subscapulaire — 83 % (il faut 90) du recouvrement, écart médian 4.1 mm, 18 cases (limite : le ligament du modèle est trop étroit pour couvrir le tendon)

### jambe-pied

- **Plantaris muscle** : 12/14
  - os : n'entre dans aucun os — Femur.l 9.9 mm sur 7.6 % (y 491), Calcaneus.l 3.7 mm sur 1.0 % (y 34) (limite : muscle figé : son extrémité haute entre dans le fémur, la sortir fait un éperon sur la face latérale ; le bout du tendon entre dans le calcanéus, son attache)
  - volume : volume plausible — 32.7 cm³ (voulu : 1 à 12) (limite : ventre trop gros dans le modèle ; le correcteur déplace la surface, il n'amincit pas)
- **Popliteus muscle** : 16/17
  - rapport:sous : son tendon passe sous le ligament collatéral fibulaire — 29 % (il faut 90) du recouvrement, écart médian -0.7 mm, 7 cases (limite : ligament du modèle collé au condyle : pas la place du tendon)
- **Fibularis longus muscle** : 21/23
  - rapport:cote : sur le calcanéus, au-dessous du court fibulaire (trochlée fibulaire entre les deux) — 67 % (il faut 90) des tranches (9), décalage de 1.3 à 3.9 mm (limite : tendons côte à côte dans le modèle ; les étager fait percer le rétinaculum par le long fibulaire)
  - rapport:sous : recouvert par le chef oblique de l'adducteur, qui naît de sa gaine — 38 % (il faut 90) du recouvrement, écart médian -0.4 mm, 8 cases (limite : le bout du chef oblique s'arrête sur le bord du tendon, à son niveau, dans le modèle)
- **Fibularis brevis muscle** : 15/16
  - rapport:cote : sur le calcanéus, au-dessus du long fibulaire — 73 % (il faut 90) des tranches (11), décalage de -5.6 à 4.8 mm (limite : muscle figé : tendons côte à côte dans le modèle ; les étager fait percer le rétinaculum par le long fibulaire)
- **Extensor digitorum brevis** : 15/16
  - muscle : n'entre dans aucun autre muscle — Tendon of extensor digitorum longus.l 1.8 mm sur 3.0 % (y 56) (limite : muscle figé : frottement de moins de 2 mm sous le tendon du long extenseur, juste au seuil)
- **Lumbrical muscles of foot** : 10/15
  - continu : d'un seul tenant (ou le nombre de pièces voulu) — 1 morceau(x), 4 voulu(s) (limite : le modèle ne contient que le premier lombrical (2e orteil) ; les trois autres manquent)
  - terminaison : côté médial de la base de la phalange proximale et expansion de l'extenseur, 3e orteil — à 14.8 mm (max 3) (limite : lombrical absent du modèle)
  - terminaison : côté médial de la base de la phalange proximale et expansion de l'extenseur, 4e orteil — à 28.7 mm (max 3) (limite : lombrical absent du modèle)
  - terminaison : côté médial de la base de la phalange proximale et expansion de l'extenseur, 5e orteil — à 41.1 mm (max 3) (limite : lombrical absent du modèle)
  - rapport:sur : plantaires par rapport au ligament métatarsien transverse profond — 0 % (il faut 90) du recouvrement, écart médian -3.7 mm, 10 cases (limite : ligament métatarsien transverse profond placé trop plantaire dans le modèle, sous le lombrical)
- **Medial head of flexor hallucis brevis** : 13/15
  - origine : cuboïde, partie médiale de la face plantaire — à 23.3 mm (max 2) (limite : chef trop court dans le modèle : l'étirer jusque-là ferait un fil)
  - origine : cunéiforme latéral, face plantaire — à 21.4 mm (max 2) (limite : chef trop court dans le modèle : tirer de 21 mm ferait un fil)
- **Lateral head of flexor hallucis brevis** : 12/14
  - origine : cuboïde, partie médiale de la face plantaire — à 13.7 mm (max 2) (limite : chef trop court dans le modèle : tirer de 14 mm ferait un fil)
  - origine : cunéiforme latéral, face plantaire — à 9.6 mm (max 2) (limite : chef trop court dans le modèle : tirer de 10 mm ferait un fil)
- **Oblique head of adductor hallucis** : 17/19
  - terminaison : bord latéral de la base de la phalange proximale de l'hallux — à 13.0 mm (max 2) (limite : s'arrête au sésamoïde latéral ; tendon commun absent du modèle)
  - rapport:sur : croise en dessous le tendon du long fibulaire — 38 % (il faut 90) du recouvrement, écart médian -0.4 mm, 8 cases (limite : le bout du muscle s'arrête sur le bord du tendon, à son niveau : l'abaisser le décollerait de ses origines osseuses)
- **Transverse head of adductor hallucis** : 14/16
  - terminaison : bord latéral de la base de la phalange proximale de l'hallux — à 7.5 mm (max 2) (limite : s'arrête au sésamoïde latéral ; tendon commun absent du modèle)
  - rapport:sur : sous les têtes des métatarsiens — 77 % (il faut 90) du recouvrement, écart médian 5.8 mm, 13 cases (limite : muscle figé : dans le modèle son bord distal remonte entre les têtes)
- **Superior fibular retinaculum** : 11/12
  - origine : tige : face supérieure de la partie antérieure du calcanéus, à l'entrée du sinus du tarse — à 4.6 mm (max 2) (limite : la tige du modèle s'arrête en dehors du calcanéus ; elle est écartée de 2 mm de plus pour que les tendons fibulaires ne la percent pas)
- **Plantar aponeurosis** : 12/13
  - terminaison : se divise vers la base des orteils, près de la tête du 2e métatarsien — à 10.5 mm (max 10)

### tete-cou

- **Anterior belly of digastric muscle** : 14/15
  - volume : volume plausible — 0.6 cm³ (voulu : 1 à 6) (limite : volume de la forme d'origine : changer l'épaisseur inventerait une forme)
- **Posterior belly of digastric muscle** : 14/16
  - rapport:sur : croise en dehors les artères carotides — 77 % (il faut 90) du recouvrement, écart médian 2.6 mm, 13 cases (limite : trois cases sur 13 où la carotide interne du modèle passe trop en dehors : à voir avec les vaisseaux)
  - rapport:sur : l'artère carotide externe passe en dedans de lui — 0 % (il faut 90) du recouvrement, écart médian -7.0 mm, 15 cases (limite : c'est l'artère du modèle qui passe en dehors : à corriger avec les vaisseaux)
- **Mylohyoid muscle** : 17/18
  - rapport:sur : latéral à l'hyo-glosse, dont le séparent le conduit submandibulaire et le nerf hypoglosse — 76 % (il faut 90) du recouvrement, écart médian 4.6 mm, 33 cases (limite : les fibres postérieures de l'hyo-glosse manquent : les bords des deux lames se comparent mal)
- **Geniohyoid muscle** : 11/13
  - muscle : n'entre dans aucun autre muscle — Genioglossus muscle.l 3.5 mm sur 9.1 % (y 1507)
  - volume : volume plausible — 0.9 cm³ (voulu : 1 à 6) (limite : volume de la forme d'origine : changer l'épaisseur inventerait une forme)
- **Hyoglossus muscle** : 11/17
  - volume : volume plausible — 0.6 cm³ (voulu : 1 à 6) (limite : volume de la forme d'origine : changer l'épaisseur inventerait une forme)
  - origine : moitié antérieure de la grande corne — à 8.8 mm (max 2) (limite : le modèle n'a pas les fibres nées de la grande corne)
  - origine : extrémité postérieure de la grande corne : il naît de toute sa longueur — à 21.0 mm (max 2) (limite : le modèle n'a pas les fibres nées de la grande corne)
  - rapport:sous : en dedans du mylo-hyoïdien — 76 % (il faut 90) du recouvrement, écart médian 4.6 mm, 33 cases (limite : les fibres postérieures de l'hyo-glosse manquent : les bords des deux lames se comparent mal)
  - rapport:sur : l'artère linguale passe à sa face profonde — 78 % (il faut 90) du recouvrement, écart médian 1.1 mm, 18 cases (limite : bord postérieur de l'hyo-glosse absent ; tracé de l'artère à voir avec les vaisseaux)
  - rapport:insere : origine étalée sur toute la grande corne — couvre 0 % (il faut 40) de la zone (limite : le modèle n'a pas les fibres nées de la grande corne)
- **Palatopharyngeus muscle** : 15/16
  - origine : bord postérieur du palais osseux — à 23.2 mm (max 2) (limite : faisceau osseux absent du modèle, qui s'arrête à l'aponévrose du voile)
- **Levator veli palatini muscle** : 10/11
  - rapport:sous : passe au-dessus puis en dedans du bord supérieur du constricteur supérieur — 73 % (il faut 90) du recouvrement, écart médian 9.2 mm, 26 cases (limite : bord des lames : 27 % des cases où l'élévateur est au-dessus du constricteur trop court)
- **Superior pharyngeal constrictor** : 14/17
  - origine : hamulus ptérygoïdien — à 10.0 mm (max 2) (limite : le modèle s'arrête à 10 mm de l'hamulus)
  - rapport:passe : naît du raphé ptérygo-mandibulaire, tendu de l'hamulus à la mandibule — passe à 6.8 mm (max 5) (limite : le modèle s'arrête avant le raphé)
  - rapport:sous : en dedans du ptérygoïdien médial — 65 % (il faut 90) du recouvrement, écart médian 3.3 mm, 71 cases (limite : le constricteur supérieur du modèle est trop court (10 mm de l'hamulus) et mal placé contre ses voisins)
- **Middle pharyngeal constrictor** : 17/19
  - rapport:sous : son origine est en dedans de l'hyo-glosse — pas de recouvrement (2 cases) (limite : le modèle n'a pas les fibres nées de la grande corne)
  - rapport:sur : le stylo-pharyngien passe à sa face profonde — 80 % (il faut 90) du recouvrement, écart médian 1.4 mm, 10 cases
- **Inferior pharyngeal constrictor** : 16/17
  - rapport:sur : en avant du long du cou — 81 % (il faut 90) du recouvrement, écart médian 1.0 mm, 102 cases (limite : pris entre le cricoïde et le long du cou, collé aux vertèbres : il n'a pas la place dans le modèle)
- **Stylopharyngeus muscle** : 15/16
  - rapport:sous : s'engage sous le constricteur moyen, entre celui-ci et le supérieur — 80 % (il faut 90) du recouvrement, écart médian 1.4 mm, 10 cases
- **Straight part of cricothyroid muscle** : 12/13
  - rapport:cote : en avant de la partie oblique — 50 % (il faut 90) des tranches (2), décalage de 4.1 à 7.2 mm
- **Transverse arytenoid muscle** : 8/10
  - rapport:sur : en arrière de l'aryténoïde gauche — 38 % (il faut 90) du recouvrement, écart médian -0.1 mm, 8 cases (limite : à fleur du cartilage (0,1 mm), sur 8 cases : sous la précision du modèle)
  - rapport:sur : en arrière de l'aryténoïde droit — 62 % (il faut 90) du recouvrement, écart médian 0.0 mm, 8 cases (limite : à fleur du cartilage (0 mm), sur 8 cases : sous la précision du modèle)
- **Ary-epiglottic part of oblique arytenoid muscle** : 10/11
  - rapport:cote : monte en arrière de l'épiglotte, vers son bord latéral — 80 % (il faut 90) des tranches (5), décalage de 3.0 à 17.3 mm (limite : une tranche sur 5 est surtout en dehors, au bord latéral de l'épiglotte où il se termine)
- **Omohyoid muscle** : 14/15
  - rapport:sur : son tendon intermédiaire passe devant la veine jugulaire interne — 0 % (il faut 90) du recouvrement, écart médian -4.2 mm, 22 cases (limite : la veine du modèle est trop en avant, elle entre aussi dans le sterno-cléido-mastoïdien : à voir avec les vaisseaux)
- **Longus capitis muscle** : 15/16
  - rapport:cote : en dedans des scalènes — 88 % (il faut 90) des tranches (8), décalage de 1.3 à 8.5 mm (limite : une tranche sur 8, la plus haute, où le scalène antérieur du modèle est surtout en avant)
- **Longus colli muscle** : 18/19
  - rapport:sous : en arrière du pharynx — 81 % (il faut 90) du recouvrement, écart médian 1.0 mm, 102 cases (limite : collé aux vertèbres ; le constricteur du modèle affleure ses fibres médiales)
- **Scalenus anterior muscle** : 16/18
  - origine : tubercule antérieur du processus transverse de C3 — à 10.4 mm (max 2) (limite : chef de C3 absent du modèle)
  - rapport:cote : en avant du scalène moyen : l'espace interscalénique les sépare — 88 % (il faut 90) des tranches (16), décalage de 3.0 à 14.3 mm (limite : les deux scalènes divergent surtout de côté dans deux tranches sur 16, l'ordre d'avant en arrière reste juste)
- **Scalenus medius muscle** : 18/19
  - rapport:cote : en arrière du scalène antérieur — 88 % (il faut 90) des tranches (16), décalage de 3.0 à 14.3 mm (limite : les deux scalènes divergent surtout de côté dans deux tranches sur 16, l'ordre d'avant en arrière reste juste)
- **Scalenus posterior muscle** : 12/13
  - origine : tubercule postérieur du processus transverse de C4 — à 11.6 mm (max 2) (limite : chef de C4 absent du modèle)
- **Platysma** : 18/19
  - rapport:bout : descend plus bas que la clavicule, jusque devant la 2e côte — bout à 11.1 mm (max 4) (limite : la partie thoracique du platysma manque dans le modèle)
- **Rectus posterior minor capitis muscle** : 11/12
  - rapport:sous : en partie recouvert par le grand droit postérieur — 0 % (il faut 90) du recouvrement, écart médian -3.3 mm, 7 cases (limite : les deux muscles ne se recouvrent que sur 6 ou 7 cases, au bord : trop peu pour mesurer)
- **Obliquus superior capitis muscle** : 12/13
  - rapport:sous : recouvert par le longissimus de la tête — 69 % (il faut 90) du recouvrement, écart médian 1.6 mm, 13 cases (limite : au bord des deux muscles ; le longissimus a cédé la place à ses voisins)
- **Superficial part of masseter** : 14/18
  - volume : volume plausible — 6.2 cm³ (voulu : 8 à 30) (limite : volume de la forme d'origine : changer l'épaisseur inventerait une forme)
  - rapport:sous : recouvert par le platysma — 70 % (il faut 90) du recouvrement, écart médian 0.1 mm, 73 cases
  - rapport:sous : croisé en surface par le conduit parotidien — 88 % (il faut 90) du recouvrement, écart médian 3.1 mm, 16 cases
  - rapport:insere : s'étale sur la moitié inférieure de la face latérale du ramus — couvre 38 % (il faut 50) de la zone (limite : le modèle laisse libre l'angle de la mandibule)
- **Temporalis muscle** : 20/21
  - rapport:sous : couvert par le fascia temporal — 87 % (il faut 90) du recouvrement, écart médian 2.0 mm, 824 cases (limite : nappes du modèle qui s'entrecroisent sur leurs bords ; le fascia n'est pas corrigé ici)
- **Temporoparietalis muscle** : 11/13
  - volume : volume plausible — 23.1 cm³ (voulu : 0.5 à 8) (limite : volume de la forme d'origine : changer l'épaisseur inventerait une forme)
  - rapport:sur : superficiel au fascia temporal — 77 % (il faut 90) du recouvrement, écart médian 2.2 mm, 591 cases (limite : nappes du modèle qui s'entrecroisent sur leurs bords ; le fascia n'est pas corrigé ici)
- **Medial pterygoid muscle** : 14/16
  - volume : volume plausible — 2.8 cm³ (voulu : 5 à 16) (limite : volume de la forme d'origine : changer l'épaisseur inventerait une forme)
  - rapport:sur : en dehors du constricteur supérieur — 65 % (il faut 90) du recouvrement, écart médian 3.3 mm, 71 cases (limite : le constricteur supérieur du modèle est trop court (10 mm de l'hamulus) et mal placé contre ses voisins)
- **Inferior head of lateral pterygoid muscle** : 13/14
  - volume : volume plausible — 0.4 cm³ (voulu : 2.5 à 11) (limite : volume de la forme d'origine : changer l'épaisseur inventerait une forme)
- **Bucinator** : 15/17
  - origine : raphé ptérygo-mandibulaire, qui l'unit au constricteur supérieur — à 5.8 mm (max 2) (limite : le modèle s'arrête avant le raphé)
  - rapport:passe : naît du raphé ptérygo-mandibulaire — passe à 12.2 mm (max 5) (limite : le modèle s'arrête à 12 mm du raphé)
- **Zygomaticus major muscle** : 13/14
  - rapport:sur : superficiel au masséter — 75 % (il faut 90) du recouvrement, écart médian 1.2 mm, 8 cases
- **Levator labii superioris** : 12/14
  - muscle : n'entre dans aucun autre muscle — Orbital part of orbicularis oculi.l 1.5 mm sur 4.1 % (y 1571) (limite : nappes minces du modèle entrecroisées ; les séparer plisse le muscle profond ; seuil dépassé à gauche seulement)
  - rapport:sous : couvert en haut par l'orbiculaire de l'œil — 62 % (il faut 90) du recouvrement, écart médian 0.3 mm, 16 cases (limite : nappes minces du modèle entrecroisées ; les séparer plisse le muscle profond)
- **Levator nasolabialis** : 9/12
  - terminaison : aile du nez — à 4.7 mm (max 4) (limite : le modèle s'arrête à 4,7 mm ; l'étirer retourne son extrémité)
  - terminaison : lèvre supérieure — à 5.9 mm (max 3) (limite : le modèle s'arrête à 5,9 mm ; l'étirer retourne son extrémité)
  - rapport:sur : superficiel au muscle nasal — 43 % (il faut 90) du recouvrement, écart médian -0.1 mm, 14 cases (limite : nappes minces du modèle entrecroisées (0,1 mm) ; les séparer retourne l'élévateur nasolabial)
- **Levator anguli oris** : 11/12
  - terminaison : modiolus, à la commissure des lèvres — à 2.5 mm (max 2) (limite : il manque 0,5 mm ; l'étirer plisse la surface)
- **Depressor anguli oris** : 14/15
  - rapport:sur : superficiel au buccinateur — 90 % (il faut 90) du recouvrement, écart médian 3.5 mm, 29 cases
- **Mentalis muscle** : 12/13
  - volume : volume plausible — 0.2 cm³ (voulu : 0.2 à 2.5) (limite : volume de la forme d'origine : changer l'épaisseur inventerait une forme)
- **Nasalis muscle** : 9/12
  - rapport:sous : en profondeur de l'élévateur nasolabial — 43 % (il faut 90) du recouvrement, écart médian -0.1 mm, 14 cases (limite : nappes minces du modèle entrecroisées (0,1 mm) ; les séparer retourne l'élévateur nasolabial)
  - rapport:sur : sur le côté et le dos du nez — 85 % (il faut 90) du recouvrement, écart médian 0.8 mm, 20 cases (limite : 3 cases sur 20 au bord du cartilage, nappe de moins de 1 mm)
  - rapport:cote : en dedans de l'élévateur de la lèvre supérieure — 75 % (il faut 90) des tranches (4), décalage de 5.8 à 12.6 mm (limite : une tranche sur 4, la plus basse, où il est surtout en profondeur)
- **Procerus muscle** : 10/11
  - os : n'entre dans aucun os — Frontal bone 1.7 mm sur 7.6 % (y 1622) (limite : 1,7 mm dans l'os frontal, caché sous le muscle frontal ; l'en sortir déchiquette son éventail)
- **Corrugator supercilii** : 12/13
  - rapport:sous : en profondeur de l'orbiculaire de l'œil — 76 % (il faut 90) du recouvrement, écart médian 0.9 mm, 17 cases (limite : nappes minces du modèle entrecroisées ; les séparer plisse le muscle profond)
- **Occipitalis muscle** : 13/14
  - origine : partie mastoïdienne de l'os temporal — à 3.2 mm (max 2)
- **Orbital part of orbicularis oculi** : 14/16
  - rapport:sur : superficiel au corrugateur — 76 % (il faut 90) du recouvrement, écart médian 0.9 mm, 17 cases (limite : nappes minces du modèle entrecroisées ; les séparer plisse le muscle profond)
  - rapport:sur : recouvre l'origine de l'élévateur de la lèvre supérieure — 62 % (il faut 90) du recouvrement, écart médian 0.3 mm, 16 cases (limite : nappes minces du modèle entrecroisées ; les séparer plisse le muscle profond)
- **Palpebral part of orbicularis oculi** : 10/13
  - rapport:sur : devant le tarse supérieur — 67 % (il faut 90) du recouvrement, écart médian 0.7 mm, 24 cases (limite : nappes minces confondues dans le modèle, à moins de 1 mm : les séparer plisse les tarses)
  - rapport:sur : devant le tarse inférieur — 70 % (il faut 90) du recouvrement, écart médian 0.6 mm, 23 cases (limite : nappes minces confondues dans le modèle, à moins de 1 mm : les séparer plisse les tarses)
  - rapport:sur : devant l'aponévrose de l'élévateur de la paupière — 70 % (il faut 90) du recouvrement, écart médian 0.7 mm, 23 cases (limite : nappes minces confondues dans le modèle, à moins de 1 mm : les séparer plisse les tarses)
- **Superior oblique muscle** : 13/14
  - rapport:loin : s'insère sur la sclère sans atteindre le droit latéral — 50 % (il faut 100) des tranches (2), de 0.1 à 2.6 mm (limite : son tendon s'étale jusqu'au droit latéral dans le modèle)
- **Levator palpebrae superioris** : 12/13
  - rapport:sous : en arrière de l'orbiculaire de l'œil — 73 % (il faut 90) du recouvrement, écart médian 10.7 mm, 30 cases (limite : son bout antérieur arrive au bord supérieur de l'orbiculaire et le traverse dans le modèle ; nappe figée)
- **Superior tarsus** : 6/7
  - rapport:sous : en arrière de la partie palpébrale de l'orbiculaire — 67 % (il faut 90) du recouvrement, écart médian 0.7 mm, 24 cases (limite : nappes minces confondues dans le modèle, à moins de 1 mm : les séparer plisse les tarses)
- **Inferior tarsus** : 6/7
  - rapport:sous : en arrière de la partie palpébrale de l'orbiculaire — 70 % (il faut 90) du recouvrement, écart médian 0.6 mm, 23 cases (limite : nappes minces confondues dans le modèle, à moins de 1 mm : les séparer plisse les tarses)

### tronc-dos

- **External abdominal oblique muscle** : 23/24
  - rapport:sur : recouvre en dehors les dernières côtes et leurs intercostaux externes — 85 % (il faut 90) du recouvrement, écart médian 3.6 mm, 1122 cases
- **Rectus abdominis muscle** : 17/19
  - os : n'entre dans aucun os — Costal cartilage of sixth rib.l 3.2 mm sur 0.7 % (y 1228)
  - muscle : n'entre dans aucun autre muscle — Sternocostal head of pectoralis major muscle.l 3.3 mm sur 0.7 % (y 1236)
- **Pyramidalis muscle** : 13/14
  - muscle : n'entre dans aucun autre muscle — Rectus abdominis muscle.l 1.7 mm sur 4.7 % (y 876)
- **Internal intercostal muscles** : 31/33
  - continu : d'un seul tenant (ou le nombre de pièces voulu) — 10 morceau(x), 11 voulu(s) (limite : premier espace vide dans le modèle)
  - origine : sillon costal, côte 1 — à 26.3 mm (max 2) (limite : premier espace vide dans le modèle)
- **Transversus thoracis muscle** : 16/17
  - rapport:sous : les vaisseaux thoraciques internes passent devant lui — 12 % (il faut 90) du recouvrement, écart médian -1.7 mm, 48 cases
- **Diaphragm** : 20/24
  - volume : volume plausible — 639.1 cm³ (voulu : 150 à 450) (limite : nappe trop épaisse dans le modèle : un déplacement ne l'amincit pas)
  - rapport:loin : l'œsophage passe dans un orifice : la surface du muscle ne le coupe pas — 80 % (il faut 100) des tranches (45), de 0.1 à 150.2 mm (limite : le modèle n'a pas d'orifice œsophagien : l'œsophage traverse la nappe vers y 1225, et un déplacement ne perce pas de trou)
  - rapport:loin : l'aorte passe derrière le muscle, entre les piliers : elle n'est pas coupée — 62 % (il faut 100) des tranches (45), de 0.2 à 61.6 mm (limite : l'aorte et la veine cave du modèle se touchent presque à ce niveau : pas la place d'une nappe de 5 mm entre elles ; à revoir avec les vaisseaux)
  - rapport:loin : la veine cave passe dans un orifice du centre tendineux : elle n'est pas coupée — 62 % (il faut 100) des tranches (45), de 0.2 à 16.8 mm (limite : l'aorte et la veine cave du modèle se touchent presque à ce niveau : pas la place d'une nappe de 5 mm entre elles ; à revoir avec les vaisseaux)
- **Levatores longi costarum** : 16/18
  - continu : d'un seul tenant (ou le nombre de pièces voulu) — 6 morceau(x), 4 voulu(s) (limite : longs élévateurs dessinés à tous les étages dans le modèle, au lieu des quatre derniers)
  - rapport:bout : seulement au bas du thorax : quatre faisceaux nés de T7 à T10 — bout à 150.0 mm (max 12) (limite : le modèle dessine des longs élévateurs à tous les étages depuis C7 ; un déplacement ne supprime pas des faisceaux)
- **Serratus posterior inferior muscle** : 18/19
  - volume : volume plausible — 63.6 cm³ (voulu : 5 à 35) (limite : lame trop épaisse dans le modèle)
- **Serratus posterior superior muscle** : 20/21
  - rapport:sur : en arrière de l'iliocostal — 89 % (il faut 90) du recouvrement, écart médian 4.8 mm, 173 cases
- **Iliocostalis lumborum muscle** : 21/22
  - terminaison : angle, côte 6 — à 28.0 mm (max 2) (limite : faisceau absent du modèle : le tirer jusque-là en ferait un fil)
- **Iliocostalis thoracis muscle** : 22/24
  - terminaison : processus transverse de C7 — à 16.8 mm (max 2) (limite : faisceau absent du modèle : le tirer jusque-là en ferait un fil)
  - rapport:sous : sous le dentelé postéro-supérieur — 89 % (il faut 90) du recouvrement, écart médian 4.8 mm, 173 cases
- **Longissimus capitis muscle** : 18/21
  - origine : processus transverse de T4 — à 20.4 mm (max 2) (limite : faisceau absent du modèle : le tirer jusque-là en ferait un fil)
  - origine : processus transverse de T5 — à 45.2 mm (max 2) (limite : faisceau absent du modèle : le tirer jusque-là en ferait un fil)
  - rapport:cote : latéral au semi-épineux de la tête — 31 % (il faut 90) des tranches (26), décalage de -1.1 à 38.4 mm
- **Spinalis thoracis muscle** : 20/21
  - terminaison : processus épineux de T1 — à 13.5 mm (max 2) (limite : faisceau absent du modèle : le tirer jusque-là en ferait un fil)
- **Spinalis colli muscle** : 13/14
  - origine : ligament nuchal — à 3.3 mm (max 2)
- **Semispinalis thoracis muscle** : 18/20
  - terminaison : processus épineux de C6 — à 26.5 mm (max 2) (limite : faisceau absent du modèle : le tirer jusque-là en ferait un fil)
  - terminaison : processus épineux de C7 — à 11.6 mm (max 2) (limite : faisceau absent du modèle : le tirer jusque-là en ferait un fil)
- **Semispinalis colli muscle** : 16/19
  - origine : processus transverse de T6 — à 23.7 mm (max 2) (limite : faisceau absent du modèle : le tirer jusque-là en ferait un fil)
  - terminaison : processus épineux de C2 — à 9.5 mm (max 2) (limite : faisceau absent du modèle : le tirer jusque-là en ferait un fil)
  - rapport:sous : recouvert par le semi-épineux de la tête — 54 % (il faut 90) du recouvrement, écart médian 1.1 mm, 24 cases
- **Spinalis capitis muscle** : 16/24
  - volume : volume plausible — 8.4 cm³ (voulu : 20 à 60) (limite : muscle trop court et trop mince dans le modèle)
  - origine : processus transverse de T2 — à 15.5 mm (max 2) (limite : muscle trop court dans le modèle : il s'arrête à T1)
  - origine : processus transverse de T3 — à 39.8 mm (max 2) (limite : muscle trop court dans le modèle : il s'arrête à T1)
  - origine : processus transverse de T4 — à 58.9 mm (max 2) (limite : muscle trop court dans le modèle : il s'arrête à T1)
  - origine : processus transverse de T5 — à 84.3 mm (max 2) (limite : muscle trop court dans le modèle : il s'arrête à T1)
  - origine : processus transverse de T6 — à 120.2 mm (max 2) (limite : muscle trop court dans le modèle : il s'arrête à T1)
  - rapport:sur : en arrière du semi-épineux du cou — 54 % (il faut 90) du recouvrement, écart médian 1.1 mm, 24 cases
  - rapport:cote : en dedans du longissimus de la tête — 31 % (il faut 90) des tranches (26), décalage de -1.1 à 38.4 mm
- **Rotatores** : 57/60
  - muscle : n'entre dans aucun autre muscle — Iliocostalis lumborum muscle.l 3.5 mm sur 3.2 % (y 916)
  - origine : épine iliaque postéro-supérieure — à 4.0 mm (max 4)
  - origine : processus articulaires de C4 — à 5.8 mm (max 2) (limite : le tirer sur C4 le fait passer devant les rotateurs)
- **Multifidus colli muscle** : 18/19
  - rapport:bout : le plus haut s'arrête à la lame de l'axis : il n'y a pas de rotateur sur l'atlas — bout à 13.2 mm (max 5) (limite : le modèle dessine un faisceau jusqu'à l'atlas)
- **Interspinales colli muscles** : 17/21
  - muscle : n'entre dans aucun autre muscle — Splenius capitis muscle.l 1.7 mm sur 7.0 % (y 1472)
  - origine : processus épineux de T1 — à 11.6 mm (max 2) (limite : paire C7-T1 absente du modèle, qui en dessine une entre l'atlas et l'axis)
  - rapport:longe : entre les processus épineux voisins — 84 % (il faut 90) des tranches (19), de 0.1 à 10.5 mm
  - rapport:cote : en dedans du semi-épineux du cou — 83 % (il faut 90) des tranches (12), décalage de 0.0 à 14.0 mm
- **Interspinales thoracis muscles** : 10/12
  - muscle : n'entre dans aucun autre muscle — Splenius capitis muscle.l 2.4 mm sur 29.4 % (y 1404)
  - rapport:cote : en dedans du semi-épineux du thorax — 30 % (il faut 90) des tranches (10), décalage de 1.0 à 8.7 mm
- **Interspinales lumborum muscles** : 19/20
  - rapport:longe : entre les processus épineux voisins — 87 % (il faut 90) des tranches (31), de 0.0 à 6.0 mm
- **Ventral parts of lateral intertransversarii lumborum muscles** : 15/17
  - rapport:cote : en avant des parties dorsales — 68 % (il faut 90) des tranches (22), décalage de 6.0 à 12.5 mm
  - rapport:cote : en avant et en dehors des transversaires-épineux — 87 % (il faut 90) des tranches (23), décalage de 1.1 à 19.0 mm
- **Linea alba** : 7/8
  - volume : volume plausible — 69.9 cm³ (voulu : 5 à 40) (limite : bande trop épaisse dans le modèle)
- **Inguinal ligament** : 9/10
  - rapport:sur : les vaisseaux fémoraux passent derrière lui — 90 % (il faut 90) du recouvrement, écart médian 2.3 mm, 39 cases

## Écarts, côté droit

Mêmes écarts qu'à gauche, sauf :.
- **Humeral head of extensor carpi ulnaris**, rapport:sous : faux à droite seulement, 88 % (il faut 90) du recouvrement, écart médian 2.7 mm, 25 cases
- **Opponens pollicis muscle**, terminaison : faux à droite seulement, à 2.1 mm (max 2)
- **Lumbrical muscles of hand**, rapport:cote : faux à droite seulement, 75 % (il faut 90) des tranches (4), décalage de 2.8 à 6.3 mm
- **Palmar interossei muscles**, rapport:sous : juste à droite seulement, 100 % (il faut 90) du recouvrement, écart médian 2.4 mm, 5 cases
- **Semimembranosus muscle**, os : faux à droite seulement, Hip bone.r 3.1 mm sur 0.3 % (y 802)
- **Coccygeus muscle**, rapport:sous : faux à droite seulement, 69 % (il faut 90) du recouvrement, écart médian 3.2 mm, 49 cases
- **Coccygeus muscle**, rapport:longe : faux à droite seulement, 86 % (il faut 90) des tranches (7), de 0.1 à 3.2 mm
- **Ischiocavernosus muscle**, symetrie : juste à droite seulement, écart maximal 1.2 mm
- **Ischiocavernosus muscle**, rapport:sur : juste à droite seulement, 97 % (il faut 90) du recouvrement, écart médian 4.4 mm, 63 cases
- **Lateral patellar retinaculum**, os : juste à droite seulement, rien au-delà du seuil
- **Descending part of trapezius muscle**, origine : faux à droite seulement, à 3.0 mm (max 3)
- **(Abdominal part of pectoralis major muscle)**, muscle : juste à droite seulement, rien au-delà du seuil
- **Clavicular part of deltoid muscle**, rapport:cote : faux à droite seulement, 87 % (il faut 90) des tranches (31), décalage de 3.0 à 35.9 mm
- **Acromial part of deltoid muscle**, rapport:cote : faux à droite seulement, 87 % (il faut 90) des tranches (31), décalage de 3.0 à 35.9 mm
- **Tibialis posterior muscle**, rapport:cote : faux à droite seulement, 86 % (il faut 90) des tranches (7), décalage de 2.6 à 16.4 mm
- **Extensor digitorum brevis**, muscle : juste à droite seulement, rien au-delà du seuil
- **Plantar aponeurosis**, terminaison : faux à droite seulement, à 10.1 mm (max 10)
- **Posterior belly of digastric muscle**, rapport:sous : faux à droite seulement, 89 % (il faut 90) du recouvrement, écart médian 1.3 mm, 9 cases
- **Scalenus anterior muscle**, rapport:sous : faux à droite seulement, 78 % (il faut 90) du recouvrement, écart médian 3.6 mm, 18 cases
- **Scalenus medius muscle**, rapport:sous : faux à droite seulement, pas de recouvrement (4 cases)
- **Inferior head of lateral pterygoid muscle**, rapport:cote : faux à droite seulement, 75 % (il faut 90) des tranches (4), décalage de 0.9 à 13.7 mm
- **Superior head of lateral pterygoid muscle**, rapport:cote : faux à droite seulement, 75 % (il faut 90) des tranches (4), décalage de 0.9 à 13.7 mm
- **Levator labii superioris**, muscle : juste à droite seulement, rien au-delà du seuil
- **Superior tarsus**, rapport:sur : faux à droite seulement, 86 % (il faut 90) du recouvrement, écart médian 1.1 mm, 7 cases
- **Diaphragm**, rapport:passe : juste à droite seulement, passe à 0.1 mm (max 4)
- **Rotatores**, origine : juste à droite seulement, à 3.9 mm (max 4)
- **Multifidus colli muscle**, muscle : faux à droite seulement, Obliquus inferior capitis muscle.r 3.3 mm sur 2.0 % (y 1524)
- **Interspinales lumborum muscles**, muscle : faux à droite seulement, Serratus posterior inferior muscle.r 2.6 mm sur 3.4 % (y 1131)
- **Interspinales lumborum muscles**, rapport:longe : juste à droite seulement, 90 % (il faut 90) des tranches (31), de 0.1 à 5.3 mm
- **Inguinal ligament**, rapport:sur : juste à droite seulement, 95 % (il faut 90) du recouvrement, écart médian 3.0 mm, 39 cases
