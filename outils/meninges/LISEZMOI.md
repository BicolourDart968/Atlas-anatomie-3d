# Méninges : tente du cervelet et sinus droit

`meninges.py` reconstruit la tente du cervelet (« Tentorium cerebelli.l/.r », `nervous-2.json`) et le
sinus droit (« Straight sinus », `cardiovascular-3.json`) dans `models/` et `lite/`.

    python -X utf8 outils/meninges/meninges.py --essai   # calcule et affiche les contrôles, n'écrit rien
    python -X utf8 outils/meninges/meninges.py           # écrit les quatre fichiers

Il faut `node` (décodage Draco par `outils/reliefs/decoder.cjs`), numpy et scipy. Les couches décodées
sont mises en cache dans `outils/meninges/cache/` (ignoré par git).

Relançable à volonté : les maillages remplacés ne servent pas d'entrée, toutes les autres primitives sont
recopiées octet pour octet. Après écriture, reporter les tailles GLB affichées dans `data/index.json`
(champ `bytes` des systèmes nerveux et cardiovasculaire).

Les repères (clinoïdes, bord du rocher, gouttière du sinus transverse, confluent, bord libre) sont en tête
du script, mesurés sur les maillages ; la construction est décrite dans sa docstring. Le contrôle affiche,
pour chaque structure voisine, la profondeur maximale de pénétration au-delà de 0,5 mm.
