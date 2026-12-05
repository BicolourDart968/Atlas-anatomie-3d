# Méninges : tente du cervelet, sinus droit, bord de la faux

`meninges.py` reconstruit la tente du cervelet (« Tentorium cerebelli.l/.r », `nervous-2.json`) et le
sinus droit (« Straight sinus », `cardiovascular-3.json`), et relève le bord inférieur postérieur de la faux
du cerveau (« Falx cerebri », `nervous-1.json`) jusqu'au faîte de la tente, dans `models/` et `lite/`.

    python -X utf8 outils/meninges/meninges.py --essai   # calcule et affiche les contrôles, n'écrit rien
    python -X utf8 outils/meninges/meninges.py           # écrit les six fichiers

Il faut `node` (décodage Draco par `outils/reliefs/decoder.cjs`), numpy et scipy. Les couches décodées
sont mises en cache dans `outils/meninges/cache/` (ignoré par git).

Relançable à volonté : la tente et le sinus droit ne servent pas d'entrée ; la faux en sert, mais seuls ses
sommets passés sous la tente sont remontés et un sommet remonté ne bouge plus (deux lancements de suite
donnent les mêmes fichiers). Si l'on abaisse un jour le faîte de la tente, repartir de la faux d'origine
(`git show 507c62b:models/nervous-1.json`, idem `lite/`). Toutes les autres primitives sont recopiées octet
pour octet. Après écriture, reporter les tailles GLB affichées dans `data/index.json` (champ `bytes` des
systèmes nerveux et cardiovasculaire).

Les repères (clinoïdes, pli pétroclinoïdien, bord du rocher, gouttière du sinus transverse, confluent, bord
libre et sa hauteur) sont en tête du script, mesurés sur les maillages ; la construction est décrite dans
sa docstring. Le contrôle affiche, pour chaque structure voisine (cervelet, tronc cérébral, cerveau, os,
sinus caverneux), la profondeur maximale de pénétration au-delà de 0,5 mm, puis les sommets des artères
cérébrale postérieure et cérébelleuse supérieure du mauvais côté de la tente, et le bord libre (hauteur,
largeur de l'incisure, distance au tronc cérébral, enfoncement dans le cerveau).

## Conflits du modèle que la tente ne peut pas résoudre

- **Uncus et gyrus parahippocampique.** Le bord libre est tenu à 1,600-1,6025 (base du mésencéphale,
  1,601-1,602) du clinoïde antérieur à z = −14 mm. Or, de z = +4 à −6 mm, le dessous du gyrus
  parahippocampique du modèle descend à 1,597 à 2,5 mm en dehors du tronc cérébral : le bord libre y entre
  de 3,5 mm (models, 3,7 en lite) à la verticale. On a gardé la hauteur demandée et le minimum de
  l'intervalle (1,600) là où le cerveau est trop bas ; en dehors du bord libre, la nappe repasse sous le
  gyrus.
- **Largeur de l'incisure** : 43,6 mm. Elle est fixée par le tronc cérébral du modèle à la hauteur du bord
  libre : avec les pédoncules (« Base of peduncle ») et le pont, il mesure 2 × 17,6 mm à z = −4 mm (le seul
  « Midbrain » fait 28,6 mm) ; le bord libre en est à 2,1-2,5 mm.
- **Artère cérébrale postérieure** (au-dessus de la tente) : ajoutée comme contrainte, mais sur
  z = −12 à −68 mm son tracé passe sous le dessus du cervelet (jusqu'à 3,6 mm) : environ 3000 de ses sommets
  restent sous la tente (jusqu'à 3,3 mm). C'est le tracé d'origine de l'artère qui est faux, pas la tente.
- **Artère cérébelleuse supérieure** (au-dessous) : respectée sauf une vingtaine de sommets près de l'apex du
  rocher (z = −4 à +4 mm, x = 16-19 mm), où elle passe au-dessus du dessous du cerveau (il manquerait
  2,3 mm) ; la tente forme là un toit au-dessus d'elle avant de descendre vers l'apex du rocher.
- **Bord latéral du rocher** (x = 36-57 mm) : le gyrus temporal inférieur du modèle entre dans l'os ; le
  bord adhérent ne monte pas dans le cerveau, il reste à ≤ 0,6 mm dans l'os temporal.
- **Confluent** : les sinus sagittal supérieur et transverses d'origine se terminent ~2 mm dans
  l'occipital. La tente et le sinus droit sont dégagés de l'os : l'extrémité postérieure du sinus droit
  s'arrête à la surface de l'occipital, à 2,0 mm du sinus sagittal supérieur et 4,3 mm du transverse
  (`lite/` : 3,6 et 5,2 mm), sans entrer dans l'os ; la faux suit le sinus sagittal supérieur jusqu'au
  confluent et entre dans l'occipital comme lui (2,6 mm, faux d'origine inchangée là).
- **Faux devant l'apex** : la faux d'origine y pend en languette sous une fenêtre (y 1,609-1,615 sur
  ~10 mm, cachée par la tente) et plongeait dans le culmen ; elle n'est remontée qu'au-dessus du cervelet.
  La relever jusqu'à l'apex ou la rabattre sur le bord libre la montrait en ruban ou en poteau.
