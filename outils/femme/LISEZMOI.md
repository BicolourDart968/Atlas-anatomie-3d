# Bassin féminin

Écrit `data/bassin.json` (formes) et `data/femme.json` (noms, groupes, structures, origine de chaque forme). Jamais modifiés à la main.

## Sources

Les sources ne sont pas dans le dépôt. Placer dans `DOSSIER/hra/` onze fichiers du Human Reference Atlas (HuBMAP, CC BY 4.0), pris sous
`https://cdn.humanatlas.io/digital-objects/ref-organ/` (environ 24 Mo) :

| Objet | Fichier (dans `assets/`) |
|---|---|
| `pelvis-female/v1.3` | `3d-vh-f-pelvis.glb` |
| `uterus-female/v1.2` | `3d-vh-f-uterus.glb` |
| `ovary-female-left/v1.3`, `ovary-female-right/v1.3` | `3d-vh-f-ovary-l.glb`, `3d-vh-f-ovary-r.glb` |
| `fallopian-tube-female-left/v1.2`, `fallopian-tube-female-right/v1.2` | `3d-vh-f-fallopian-tube-l.glb`, `3d-vh-f-fallopian-tube-r.glb` |
| `ureter-female-left/v1.2`, `ureter-female-right/v1.2` | `3d-vh-f-ureter-l.glb`, `3d-vh-f-ureter-r.glb` |
| `urinary-bladder-female/v1.2` | `3d-vh-f-urinary-bladder.glb` |
| `blood-vasculature-female/v1.3` | `3d-vh-f-blood-vasculature.glb` |
| `large-intestine-female/v1.3` | `3d-sbu-f-large-intestine.glb` |

Les formes masculines viennent de l'atlas : voir l'en-tête de `recaler.py`.

## Refaire

```
python -X utf8 outils/femme/recaler.py DOSSIER    # os, muscles, vaisseaux et nerfs de l'atlas amenés sur les os féminins
python -X utf8 outils/femme/generer.py DOSSIER    # une minute
python outils/femme/vaisseaux.py                  # aorte, veine cave, vaisseaux iliaques et uretères redessinés en tubes continus (--voir : ce qui se touche)
node outils/modeles.mjs && node outils/versions.mjs
node outils/femme-test.mjs                        # mode, thèmes, coupes, quiz, recherche ; captures à regarder
```

Un nom ajouté ou changé : sa fiche dans `data/fiches/femme.json`, ses thèmes dans `data/femme-etude.json`.

## Trois origines

- `hra` : reconstruit sur le corps d'une femme de 59 ans (Visible Human). Os, utérus, trompes, ovaires, vessie, uretères ; le gros intestin vient d'un autre corps.
- `atlas` : forme de l'atlas, amenée sur ces os. Plancher pelvien, ligaments, nerfs.
  Les vaisseaux iliaques en viennent aussi, mais leur ligne est redessinée d'un seul tenant par `vaisseaux.py` : pliés morceau par morceau, ils faisaient des bourrelets.
- `schema` : dessiné d'après les ouvrages entre les repères des deux autres. Vagin, vulve, ligaments de l'utérus et de l'ovaire, artère utérine, cul-de-sac.

Les sources ne sont nécessaires que pour `recaler.py` et `generer.py` ; `vaisseaux.py` repart de `data/bassin.json`.

## Limites

- Utérus (61 mm) et ovaires (33 × 12 × 9 mm) d'une femme ménopausée : plus petits que chez une jeune adulte. Les fiches le disent.
- L'ovaire et le bout de la trompe droits sont rapprochés du plan médian de 8 mm au plus : dans la source, ils ne laissent pas la place des vaisseaux iliaques externes.
- Muscles et ligaments entrent jusqu'à 3,6 mm dans l'os à leurs attaches ; l'artère pudendale interne touche les vaisseaux iliaques à son origine.
- L'artère utérine passe à 0,4 mm au-dessus de l'uretère.
- Le sein n'est pas fait.
