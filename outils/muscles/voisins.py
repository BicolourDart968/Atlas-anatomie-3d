"""Nerfs et vaisseaux qu'une correction des muscles a gênés ou libérés.

python outils/muscles/voisins.py DOSSIER --md outils/muscles/voisins.md

Le correcteur ne connaît que les os et les muscles. Ce relevé dit, pour chaque nerf, artère ou veine, la surface prise à plus de 1 mm dans
un muscle déplacé, avant et après : c'est la liste à reprendre quand les branches seront réunies.
"""
import argparse, os
import numpy as np
import corps
from corps import MU, AUTRES

NOM = {'nervous': 'nerf', 'arteries': 'artère', 'veins': 'veine'}

def mesure(G, i, b):
    """(surface en mm², part en %, profondeur en mm) de i à plus de 1 mm dans b"""
    if not G.boites(i, b, 0): return 0., 0., 0.
    P, a, _ = G.points(i); d = G.profond(i, b); m = d > .001; return a[m].sum() * 1e6, 100 * a[m].sum() / a.sum(), max(d.max(), 0) * 1e3

def main():
    p = argparse.ArgumentParser(); p.add_argument('dossier'); p.add_argument('--md'); p.add_argument('--seuil', type=float, default=40, help='mm² de différence'); o = p.parse_args()
    G = corps.charger(o.dossier, False, None); G0 = corps.origine(G); G0.kd = {}; R = []
    M = [i for i in G.muscles() if G.m[i][1] is not G.brut[i]]; V = [i for i in G.m if G.sys(i) in NOM]
    for b in M:
        for i in V:
            if not (G.boites(i, b, 0) or G0.boites(i, b, 0)): continue
            x, y = mesure(G0, i, b), mesure(G, i, b)
            if abs(y[0] - x[0]) > o.seuil: R.append((y[0] - x[0], i, b, x, y))
    R.sort(key=lambda r: -abs(r[0])); T = ['# Nerfs et vaisseaux touchés par les corrections des muscles\n', 'Surface à plus de 1 mm dans un muscle déplacé, avant et après sa correction (différence de plus de %d mm²).' % o.seuil,
        'Refaire : `python outils/muscles/voisins.py DOSSIER --md outils/muscles/voisins.md`. À réauditer après la réunion des branches des nerfs, des vaisseaux et des muscles.\n']
    for t, L in (('Plus pris dans un muscle', [r for r in R if r[0] > 0]), ('Dégagés', [r for r in R if r[0] < 0])):
        T += ['## %s (%d)\n' % (t, len(L)), '| Structure | Sorte | Muscle | Avant | Après |', '|---|---|---|---|---|'] + ['| %s | %s | %s | %s | %s |' % (i, NOM[G.sys(i)], b, *('%.1f %%, %.1f mm' % u[1:] for u in (x, y))) for _, i, b, x, y in L] + ['']
    t = '\n'.join(T); print(t) if not o.md else open(o.md, 'w', encoding='utf8').write(t); print('%d de plus, %d dégagés' % (sum(r[0] > 0 for r in R), sum(r[0] < 0 for r in R)))

if __name__ == '__main__': main()
