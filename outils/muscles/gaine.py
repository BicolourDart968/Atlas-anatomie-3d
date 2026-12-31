"""Gaine commune des fléchisseurs : son toit passe sous le rétinaculum des fléchisseurs et sous le tendon du long palmaire, qui était dedans.
    python outils/muscles/gaine.py DOSSIER     (extraire.mjs "?calcul&avant-muscles" detaille …) ; écrit sa ligne dans data/muscles.json
Le rétinaculum est tracé par outils/tubes/passages.py. Au-dessous de y 812 (paume) la gaine garde sa forme."""
import json, os, sys
import numpy as np
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nerfs'))
from geo import Geo, ROOT
NOM, SOL = 'Common flexor tendon sheath', 31.  # sous z = SOL (mm), rien ne bouge
# hauteur (z, mm) du toit selon y : au-dessus des fléchisseurs superficiels, sous le long palmaire puis sous le rétinaculum
Y, Z = [812, 826, 833, 838, 844, 850, 856, 862, 868, 874, 880], [37.2, 36.6, 35.6, 35, 34.9, 34.9, 34.8, 34.3, 33, 32.2, 32]
MEDIAN = 1.7  # le toit remonte d'autant devant le nerf médian
doux = lambda t: np.clip(t, 0, 1) ** 2 * (3 - 2 * np.clip(t, 0, 1))
if __name__ == '__main__':
    V, F = Geo(sys.argv[1]).m[NOM + '.l'][1:3]; P = np.asarray(V) * 1e3; F = np.asarray(F).reshape(-1, 3)
    x, y, z = P.T; toit = np.interp(y, Y, Z) + MEDIAN * doux((x - 262.5) / 3) * doux((y - 826) / 8) * doux((868 - y) / 8)
    haut = np.array([z[np.abs(y - h) < 4].max() for h in y]); k = np.clip((toit - SOL) / np.maximum(haut - SOL, 1e-3), 0, 1)
    D = np.zeros_like(P); D[:, 2] = np.where(z > SOL, (z - SOL) * (k - 1), 0) * doux((y - 812) / 14)
    # la normale par sommet, comme muscleMove (calculs.js)
    _, w = np.unique(np.round(P * 20).astype(int), axis=0, return_inverse=True); w = w.ravel(); n = np.cross(P[F[:, 1]] - P[F[:, 0]], P[F[:, 2]] - P[F[:, 0]]); N = np.zeros((w.max() + 1, 3))
    for a in range(3): np.add.at(N, w[F[:, a]], n)
    N = N[w] / np.maximum(np.linalg.norm(N[w], axis=1), 1e-9)[:, None]; _, u = np.unique(w, return_index=True)
    L = [int(round(v)) for i in u for v in (*(P[i] * 10), *(N[i] * 100), *(D[i] * 100))]
    f = os.path.join(ROOT, 'data/muscles.json'); J = json.load(open(f, encoding='utf8')); J[NOM] = {'h': 4, 'n': L}
    open(f, 'w', encoding='utf8', newline='\n').write('{\n' + ',\n'.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(v, separators=(',', ':')) for k, v in sorted(J.items())) + '\n}\n')
    print(len(u), 'nœuds, %.1f mm au plus' % np.abs(D).max())
