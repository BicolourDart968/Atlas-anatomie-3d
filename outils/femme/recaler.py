"""Amène les muscles, ligaments, vaisseaux et nerfs du bassin de l'atlas (un homme) sur les os d'un bassin de femme. Une minute et demie.

    python -X utf8 outils/femme/recaler.py DOSSIER     DOSSIER : géométrie affichée (outils/hors-os/extraire.mjs DOSSIER "" detaille …, toutes couches)
                                                       et DOSSIER/hra/*.glb (sources, voir LISEZMOI.md)
Écrit DOSSIER/homme.pkl : {structure: (sommets, triangles)}, en mm dans le repère des sources. Chaque os de l'atlas est recalé sur le même os de la
femme (affine, puis un champ de plus en plus fin) ; une seule déformation lisse (plaque mince), calée sur ces os, emporte tout le reste : les
attaches restent sur les mêmes reliefs."""
import os, pickle, re, sys
import numpy as np
from scipy.interpolate import RBFInterpolator
from scipy.spatial import cKDTree
sys.path[:0] = [os.path.dirname(os.path.abspath(__file__)), os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'hors-os')]
from hors_os import Geo
from sources import lire

OS = [('Hip bone.l', ['ilium_compact_bone_L', 'ischium_compact_bone_L', 'pubis_compact_bone_L']), ('Hip bone.r', ['ilium_compact_bone_R', 'ischium_compact_bone_R', 'pubis_compact_bone_R']),
      ('Sacrum', ['sacrum']), ('Coccyx', ['coccyx'])]
PRIS = re.compile(r"^(Obturator internus|Piriformis muscle|Coccygeus muscle|Iliococcygeus muscle|Pubococcygeus muscle|External anal sphincter|Sacrospinous lig|Sacrotuberous lig|Pubic symphysis|Interpubic disc|"
                  r"(Superior|Inferior) pubic lig|Anterior sacro-iliac|Common iliac|External iliac (artery|vein)|Internal iliac (artery|vein)|(Anterior|Posterior) division of internal|Internal pudendal|"
                  r"Tendinous arch of lev|Superficial transverse perineal|Deep transverse perineal|Ischiocavernosus|Perineal body|Pudendal nerve|Abdominal aorta|Inferior vena cava|Hip bone|Sacrum|Coccyx|Obturator membrane)(.*)$")
def fusion(R, ks):
    V, F, n = [], [], 0
    for k in ks: V.append(R[k][0]); F.append(R[k][1] + n); n += len(R[k][0])
    return np.concatenate(V), np.concatenate(F)
def semis(V, F, n, r):
    T = V[F]; c = np.cross(T[:, 1] - T[:, 0], T[:, 2] - T[:, 0]); a = np.linalg.norm(c, axis=1); i = r.choice(len(F), n, p=a / a.sum()); u = r.random((n, 2)); m = u.sum(1) > 1; u[m] = 1 - u[m]
    return T[i, 0] + u[:, :1] * (T[i, 1] - T[i, 0]) + u[:, 1:] * (T[i, 2] - T[i, 0]), c[i] / a[i, None]

if __name__ == '__main__':
    D = sys.argv[1]; G, R, r = Geo(D), lire(D), np.random.default_rng(1); mm = lambda k: G.V(k) * 1e3; NB = 9000
    P = [(*semis(mm(h), G.F(h), NB, r), *semis(*fusion(R, f), 30000, r)) for h, f in OS]
    M, N, lab = np.concatenate([p[0] for p in P]), np.concatenate([p[1] for p in P]), np.repeat(range(len(P)), NB); X = np.c_[M, np.ones(len(M))]
    caler = lambda Q: np.linalg.lstsq(X, Q, rcond=None)[0]; arbres = [cKDTree(np.c_[p[2], p[3] * 12]) for p in P]
    def proche(Y):  # le point de l'os de la femme le plus proche, de même orientation
        n = N @ np.linalg.inv(caler(Y)[:3]).T; n /= np.linalg.norm(n, axis=1)[:, None]; Q = Y.copy()
        for k, p in enumerate(P): m = lab == k; Q[m] = p[2][arbres[k].query(np.c_[Y[m], n[m] * 12], workers=4)[1]]
        return Q
    ecart = lambda Y: [round(float(np.median(cKDTree(p[2]).query(Y[lab == k])[0])), 2) for k, p in enumerate(P)]
    Y = X @ caler(np.concatenate([p[0] - p[0].mean(0) + p[2].mean(0) for p in P]))
    for _ in range(40): B = caler(proche(Y)); Y = X @ B
    print('affine : écart médian par os (mm)', ecart(Y)); K = cKDTree(M)
    for s in (60, 45, 35, 28, 22, 17, 13, 10, 8):
        d, i = K.query(M, 160 if s > 20 else 80, workers=4); w = np.exp(-(d / np.maximum(4, d[:, -1:] * .6)) ** 2) * (lab[i] == lab[:, None]); w /= w.sum(1)[:, None]
        for _ in range(4):
            E = proche(Y) - Y
            for _ in range(max(1, int((s / 8) ** 2 / 3))): E = np.einsum('ij,ijk->ik', w, E[i])
            Y = Y + .7 * E
    print('champ  : écart médian par os (mm)', ecart(Y))
    i = np.concatenate([r.choice(np.flatnonzero(lab == k), n, replace=False) for k, n in enumerate((700, 700, 350, 120))])
    f = RBFInterpolator(M[i] / 100, (Y - X @ B)[i], smoothing=1e-3, kernel='thin_plate_spline'); O = {}
    for k in G.m:
        if PRIS.match(k) and not re.search(r'\.(o|e)[lr]?$', k): V = mm(k); O[k] = (V @ B[:3] + B[3] + f(V / 100), G.F(k))
    pickle.dump(dict(formes=O, symphyse=mm('Pubic symphysis').mean(0)), open(os.path.join(D, 'homme.pkl'), 'wb')); print(len(O), 'structures')
