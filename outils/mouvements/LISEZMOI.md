# Mouvements par région

`data/mouvements.json` contient les 10 mouvements d'origine, puis ceux des fichiers `<région>.json` de ce dossier. On travaille dans le
fichier de sa région, jamais dans `data/mouvements.json`, que l'outil assemble.

```
node outils/mouvements.mjs <région>                      contrôle tout le fichier (aussi : « base », les mouvements d'origine)
node outils/mouvements.mjs <région> id1 id2              seulement ces mouvements
      --profil                                           seconde rangée d'images, vue tournée de 90°
      --sans-captures  --temps                           sans images ; durée de chaque étape
node outils/mouvements.mjs <région> --recaler id:2       cherche l'axe du segment 2 par congruence
node outils/mouvements.mjs --assembler                   réécrit la partie « régions » de data/mouvements.json
```

Le contrôle assemble la région en mémoire et n'écrit que dans `outils/captures/mouvements-<région>/` (une planche par mouvement, à 0,
50 et 100 %, à regarder vraiment). Plusieurs agents peuvent donc travailler en même temps, un par région. `--assembler` se lance une
fois à la fin, ou après une fusion : une ligne par mouvement, triée par nom de fichier, donc un conflit se règle en le relançant.
Il faut Playwright (voir CLAUDE.md, « Lancer et tester »). Compter 10 à 60 s d'ouverture selon la charge de la machine, puis 5 à 15 s
par mouvement : environ une minute pour 2 mouvements, deux ou trois pour 6 à 10. Pendant la mise au point, ne donner que les `id`
en cours.

## Format

```json
{
 "listes": {"Doigt 2": ["Proximal phalanx of second finger of hand.l", "…"]},
 "mouvements": [
  {
   "id": "main-majeur-flexion", "zone": "Poignet et main", "fr": "Flexion d'un doigt long", "articulation": "…",
   "amplitude": [0, 80], "phases": [["Fléchir le majeur", 0.4], ["Tenir", 0.2], ["Étendre", 0.4]],
   "segments": [{"os": ["…"], "axe": {"centre": [0.27, 0.77, 0.04], "direction": [-1, 0, 0]}, "facteur": 1.15}],
   "region": ["Muscular system of upper limb"],
   "moteurs": ["…"], "synergistes": ["…"], "antagonistes": ["…"]
  }
 ]
}
```

| Champ | Sens |
|---|---|
| `id` | Unique dans tout l'atlas. Préfixe conseillé : l'articulation (`doigt-`, `cou-`…). |
| `zone` | Rubrique du menu, une des `zones` de `data/mouvements.json`. |
| `amplitude` | Angle au début et à la fin, en degrés. `unite` remplace « ° » si besoin. |
| `phases` | Nom et durée ; la somme fait 1. Nom court : au-delà de 16 lettres environ, il est coupé sur téléphone. La première va d'un bout à l'autre, la dernière revient. |
| `region` | Groupes dont les muscles sont affichés (noms anglais de `index.json`). Le squelette entier est toujours là, et un muscle listé est toujours montré : ne donner un groupe que pour le contexte (`Muscles of neck` amène le platysma, qui cache tout le cou). `[]` = les muscles listés seuls. |
| `moteurs`, `synergistes`, `antagonistes` | Identifiants de muscles, avec `.l`. 23 au plus en tout (une paire gauche et droite compte pour un). |
| `aussi` | Muscles qui font aussi ce mouvement mais ne sont ni colorés ni mesurés : caché dessous, ou longueur sans variation dans le modèle. La fiche du muscle cite le mouvement (« aide ») et le quiz ne compte pas ce muscle comme une erreur, ni ce mouvement comme une fausse réponse. |
| `discute` | Muscles dont le rôle est faible, ou contredit d'une source à l'autre (long extenseur des orteils, inversion ou éversion) : ni cités dans la fiche, ni comptés au quiz, ni proposés comme fausse réponse. |
| `bilateral` | `true` pour un mouvement médian (rachis, mandibule) : les muscles droits sont gardés. Il faut alors nommer `.l` **et** `.r`. |
| `terminaisons`, `origines` | Bouts d'un muscle quand ceux de `attach.json` ne vont pas : nom de repère, `[x, y, z]` (ramené sur l'os), `{"os": id, "vers": …}` sommet extrême, ou `{"os": id}` le point du muscle le plus proche de cet os. |
| `droits` | Muscles dont la longueur se mesure en ligne droite (voir plus bas). |
| `fixes` | Muscles, listes ou groupes qui restent avec le corps (demande `segments`). |
| `tendus` | Muscles qui ne touchent les os que par leurs deux bouts (sterno-cléido-mastoïdien) : chaque point suit sa place entre les bouts d'`attach.json` (le premier fixe, le second sur le dernier segment), et non les vertèbres voisines. Demande `segments`. |
| `cadre` | Rayon cadré, en mètres. À donner presque toujours : sans lui, on cadre tout ce que les os balaient, donc de trop loin. |
| `vue` | Direction de la caméra, de la cible vers l'œil (`[1, 0, 0]` = côté gauche, `[0, 0, 1]` = face). |

### Segments

Chaque segment est un groupe d'os qui tourne d'un bloc autour de son axe, porté par le segment précédent.

| Champ | Sens |
|---|---|
| `os` | Identifiants, listes (`Main`, `Pied`, `Tête`, `Dents du bas`, `Au-dessus des lombaires`, ou les vôtres dans `listes`) ou groupes d'os. Vide : le segment ne fait que porter le suivant (deux rotations à la même articulation). |
| `axe` | `{centre, direction}` ou `{de, a}` : deux repères ou deux points, avec `decalage` facultatif. Position de repos du modèle. |
| `facteur` | Part de l'angle (1 par défaut). La somme des parts du rachis fait 1. |
| `parent` | Numéro du segment porteur, compté à partir de 1 ; 0 = le corps. Par défaut le précédent. Plusieurs doigts : le premier os de chaque doigt a `"parent": 0`. |
| `debut` | Angle du mouvement à partir duquel ce segment bouge. |
| `glisse` | Translation `[x, y, z]` en mètres à pleine amplitude, proportionnelle à l'angle. |
| `chair` | Muscles, listes ou groupes qui suivent ce segment d'un bloc, sans se déformer : ceux dont les deux bouts sont sur lui. |
| `direct` | `true` : la chair plus loin du segment porteur que des os fixes et de celui-ci passe directement du corps à lui. Pour la scapula, que porte la clavicule. |
| `torsion` | Pour un os qui tourne le long d'un autre (pronation) : la chair se tord progressivement de `de` à `a`. Demande `{de, a}`. |

L'ancien format (`os`, `axe`, `secondaire`, sans `segments`) marche toujours et garde son calcul : ne convertissez pas les 10
mouvements d'origine.

## Recettes essayées

Coordonnées en mètres : x > 0 à gauche du sujet, y en haut, z > 0 en avant. Toutes mesurées sur le modèle Fluide, côté gauche. Seules
les deux premières sont livrées ; les autres ont servi à éprouver le moteur et restent à finir.

- **Doigt** (`avantbras-main.json`) : trois segments, facteurs 1, 1,15 et 0,75. Au repos le majeur est déjà fléchi d'environ 12°, 8° et 15°.
- **Pronation** (`avantbras-main.json`) : tête radiale vers tête ulnaire, `torsion`. Le repos est proche de la supination complète :
  135° au plus, au-delà le radius entre dans l'ulna.
- **Cou, flexion** : axe `[1, 0, 0]`, bilatéral. C7 `[0, 1.438, -0.018]` 0,1 ; C6 `[0, 1.4533, -0.013]` 0,15 ; C5 `[0, 1.4695, -0.0105]` 0,17
  (avec `Laryngeal cartilages`) ; C4 `[0, 1.4866, -0.009]` 0,16 ; C3 `[0, 1.5026, -0.008]` 0,12 ; C2 `[0, 1.518, -0.008]` 0,1 ;
  C1 `[0, 1.545, -0.012]` 0,05 ; Tête `[0, 1.56, -0.012]` 0,15. À 45° : écart de 0,1 à 0,8 mm, tous les signes justes.
- **Lombes, flexion** : L5 `[0, 0.9607, -0.0128]` 0,2 ; L4 `[0, 0.9927, -0.002]` 0,25 ; L3 `[0, 1.03, 0.0017]` 0,2 ; L2 `[0, 1.0665, 0.0014]` 0,15 ;
  L1 `[0, 1.1017, -0.002]` 0,1 ; `Au-dessus des lombaires` `[0, 1.1357, -0.009]` 0,1. À 50° : écart de 0,5 à 1,4 mm. Les
  obliques demandent leurs deux bouts (côtes et os coxal).
- **Hanche, rotation médiale** : centre `[0.0826, 0.8591, -0.0058]`, direction `[-0.0063, -0.4132, -0.0267]`, 35° : écart 0,5 mm.
- **Épaule** (`epaule.json`) : le centre de la tête humérale est `[0.1674, 1.3816, -0.0268]` (sphère de 22,9 mm ajustée sur la surface
  articulaire, à 0,4 mm près). Écart de 0,3 à 1,1 mm, aucune pénétration. La flexion et
  l'abduction d'origine tournent autour du même centre. Pour un mouvement qui plie le bras à l'épaule, l'ancien format (`os`,
  `axe`) est plus propre que les segments : le biceps et l'avant-bras, près des côtes au repos, n'y sont pas retenus par elles.
- **Scapula** (`epaule.json`) : la clavicule tourne autour de `[0.0145, 1.3989, 0.0328]`, la scapula autour de `[0.1504, 1.4167, -0.0349]`
  en sens inverse pour l'élévation (−0,7), presque avec elle pour la protraction (0,1), avec `direct`, `chair` et `fixes`.
  Pour la rétraction, l'axe `[-1, 0, -1]` (0,38) ajoute une bascule postérieure : l'écart entre scapula et côtes passe de 14 à 18 mm, et non 24.
- **Mandibule** : centre `[0, 1.5727, 0.0067]`, axe `[1, 0, 0]`, 25°, `glisse` `[0, -0.004, 0.011]`, os `Mandible` et `Dents du bas`.
- **Bras et scapula** (bras au-dessus de l'horizontale) : essayé avant `direct` et `chair`, pas propre ; à reprendre avec le centre et la
  chaîne ci-dessus.

## Méthode

1. **Rôles** : cours et TP d'abord, `data/facts.json` ensuite. Un muscle sans certitude ne se liste pas.
2. **Axe** : partir d'un centre anatomique (centre de la tête, milieu des condyles, centre du disque), lancer le contrôle, puis
   `--recaler`. Le recalage part de votre axe et n'explore que quelques millimètres : il corrige, il ne trouve pas. Refusez-le s'il
   s'éloigne d'un axe connu pour gagner quelques dixièmes.
3. **Contrôle** : lire tous les `!!`, corriger ou réduire l'amplitude.
4. **Images** : `--profil`, et ouvrir chaque planche. Aucun chiffre ne remplace ce regard : un défaut du moteur (la gaine d'un doigt
   tirée en pointes par le doigt voisin) n'apparaissait dans aucune mesure. Regarder aussi **ce qui ne doit pas bouger**, avec un
   `cadre` serré le temps du contrôle.

Ce que mesure le contrôle :

- *écart moyen* : de combien l'écart entre les surfaces en regard varie pendant le mouvement. Moins de 1 mm est bon, plus de 2,5 mm est signalé.
- *pénétration* : point le plus profond d'un os d'un segment dans un os d'un autre, au début, à la moitié et à la fin. Signalée à partir
  de 1,5 mm de plus qu'au début (le modèle a déjà des os qui se touchent).
- *longueur* : variation à la fin de la première phase. Moteurs et synergistes doivent raccourcir, antagonistes s'allonger, de 0,5 % au
  moins. `cadres` dit sur quelles pièces sont ses deux bouts : deux numéros égaux = le muscle est mal accroché.
- *étirement* : part des arêtes du maillage qui triplent et dépassent 8 mm. Signalée à partir de 2 %. Sous ce seuil, regarder quand même.

## Pièges

- **Sens de rotation** : règle de la main droite autour de `direction`. Si tous les muscles sont signalés, l'axe est à l'envers.
- **Repères** (`landmarks`) : ce sont des positions d'étiquette, parfois à plusieurs centimètres de l'os. Ne pas en faire un axe sans
  regarder ; préférer un point mesuré.
- **Longueur** : elle suit la surface du muscle de l'origine à la terminaison, donc un extenseur s'allonge bien en passant derrière une
  articulation. Pour un muscle large qui s'enroule (rond pronateur), le chemin peut se tromper de face : `droits` revient à la ligne
  droite. Un maillage en plusieurs morceaux (lombricaux, multifides) est toujours mesuré en ligne droite. Ne choisissez pas entre les
  deux pour obtenir le bon signe : choisissez celle qui ressemble au trajet du muscle.
- **Terminaison trop courte** : si le maillage s'arrête avant l'os (court biceps), donner un repère ou un point ; le trajet est prolongé.
- **Muscle à plusieurs tendons** (fléchisseurs et extenseurs des doigts) : donner `{"os": phalange}` pour le doigt qui bouge.
- **Deux os voisins qui s'écartent beaucoup** (bras au-dessus de l'horizontale) : la chair entre eux s'étire en voile. Réduire
  l'amplitude plutôt que d'accepter un muscle faux.
- **Muscles profonds** : le quiz demande de toucher les moteurs ; un moteur caché par d'autres muscles ne peut pas être touché :
  retirer de `region` le groupe qui le couvre (le trapèze pour les rhomboïdes, le grand pectoral pour le petit).
- **Côté** : tout se décrit à gauche ; le côté droit reste au repos, sauf `bilateral`.
- **Coût** : rien par image de plus qu'un mouvement simple. La préparation, une fois par mouvement, va de 0,3 s (doigt) à plusieurs
  secondes (rachis) : n'élargissez pas `region` sans besoin. 48 cadres au plus, un par tranche de 30° et par segment ; au-delà, les
  tranches s'élargissent.
- **Trapèze** : les identifiants des deux parties extrêmes sont croisés dans le modèle. `Ascending part of trapezius muscle.l` est la
  partie descendante (celle qui monte à l'occiput) et `Descending part…` la partie ascendante. Les noms affichés, eux, sont justes.
- **Pronation** : à 135°, de petits plis et un bord de muscle dentelé se voient de très près. Accepté.
