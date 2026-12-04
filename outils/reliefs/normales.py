"""Normale de surface de chaque point de courbe et de chaque centre de sphère des reliefs : champ
"normales" (parallèle à "points" ou "spheres"), lu par l'application pour le test de face au clic (une zone
de la face interne d'une lame mince ne répond pas sur la face externe). placer.py l'écrit ; ce script
l'ajoute aux fichiers existants sans rien replacer :

    python outils/reliefs/normales.py            # tous les os de data/reliefs-geo/
    python outils/reliefs/normales.py scapula    # quelques os"""
import json
import os
import sys

import numpy as np

import geo
from osmod import Os, RACINE, cache_glb

DOSSIER = os.path.join(RACINE, 'data', 'reliefs-geo')
_surfaces = {}


def surface(js, b, noms):
    """Surface (repère monde, côté gauche) de l'union des maillages nommés (les .r sont des miroirs)."""
    cle = tuple(sorted(n for n in noms if not n.endswith('.r'))) or tuple(sorted(noms))
    if cle not in _surfaces:
        oss = [Os(js, b, n) for n in cle]
        P = np.vstack([o.P for o in oss])
        I = np.vstack([o.I + k for o, k in zip(oss, np.cumsum([0] + [len(o.P) for o in oss[:-1]]))])
        _surfaces[cle] = geo.Surface(P, I)
    return _surfaces[cle]


def ajouter(d, js, b):
    """Ajoute "normales" à chaque relief (et à chacun de ses éléments) du fichier d'os d (en place)."""
    for r in d['reliefs'].values():
        S = surface(js, b, r.get('maillages') or d.get('maillages_os') or d['maillages'])
        for e in r.get('elements') or [r]:
            pts = e.get('points') or [s[:3] for s in e.get('spheres') or []]
            if pts:
                _, _, n = S.projeter(np.array(pts, float))
                e['normales'] = [[round(float(x), 3) for x in v] for v in n]
    return d


def main():
    js, b = cache_glb('models')
    noms = sys.argv[1:] or sorted(f[:-5] for f in os.listdir(DOSSIER) if f.endswith('.json') and f != 'index.json')
    for k in noms:
        chemin = os.path.join(DOSSIER, k + '.json')
        d = ajouter(json.load(open(chemin, encoding='utf8')), js, b)
        with open(chemin, 'w', encoding='utf8', newline='\n') as f:
            json.dump(d, f, ensure_ascii=False, indent=1)
        print(k, ':', len(d['reliefs']), 'reliefs')


if __name__ == '__main__':
    main()
