"""Coupes du modèle en couleurs et légendées, pour les comparer à de vraies coupes anatomiques ou IRM.
   python -X utf8 outils/snc/coupe.py DOSSIER SORTIE.png frontale:3 horizontale:22 sagittale:2 [--cadre x0,x1,y0,y1] [--sans "White matter of telencephalon"]
frontale:z, horizontale:y (axiale, y - 1600), sagittale:x, en mm ; acpc:h = parallèle à CA-CP, h mm au-dessus. Traits : les vrais bords des maillages."""
import sys, json, argparse
from pathlib import Path
import numpy as np
import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
from matplotlib.collections import LineCollection
p = argparse.ArgumentParser(); p.add_argument('dossier'); p.add_argument('sortie'); p.add_argument('plans', nargs='+'); p.add_argument('--cadre'); p.add_argument('--sans', default=''); p.add_argument('--seul', default=''); p.add_argument('--muet', action='store_true')
A = p.parse_args()
from commun import lire
X = json.load(open('data/index.json', encoding='utf8')); N = X['names']; G = X['groups']; g = lire(A.dossier)
def anc(k):
    while k >= 0: yield N[G[k][0]][0]; k = G[k][1]
OK = {'Central nervous system', 'Dural venous sinuses', 'Deep cerebral arteries', 'Deep cerebral veins', 'Cerebral arterial circle'}; PLUS = ('cerebral artery', 'cerebellar artery', 'Basilar artery', 'Vertebral artery', 'Pericallosal', 'Callosomarginal', 'Internal carotid')
L = [s for s in X['structs'] if s[0] in g.m and (set(anc(s[4])) & OK or any(k in s[0] for k in PLUS)) and not any(k and k in s[0] for k in A.sans.split(';')) and (not A.seul or any(k in s[0] for k in A.seul.split(';')))]
def couleur(s):
    h = (s[1] * .618034) % 1; a = set(anc(s[4]))
    if g.m[s[0]][0]['sys'] == 'arteries': return (.8, .05, .05)
    if g.m[s[0]][0]['sys'] == 'veins': return (.1, .2, .7)
    if 'White matter' in s[0]: return (.93, .9, .84)
    if 'entricle' in s[0] or 'queduct' in s[0]: return (.35, .65, .95)
    c = plt.cm.hsv(h)[:3]; return tuple(.35 + .55 * x for x in c)
def segments(V, F, n, d):
    s = V @ n - d; t = s[F]; m = (t.min(1) < 0) & (t.max(1) >= 0); F = F[m]; t = t[m]; P = V[F]; o = []
    e = [(0, 1), (1, 2), (2, 0)]; pts = np.zeros((len(F), 2, 3)); k = np.zeros(len(F), int)
    for a, b in e:
        c = ((t[:, a] < 0) != (t[:, b] < 0)) & (k < 2); w = np.flatnonzero(c); u = (t[w, a] / (t[w, a] - t[w, b]))[:, None]; pts[w, k[w]] = P[w, a] + u * (P[w, b] - P[w, a]); k[w] += 1
    return pts[k == 2]
def remplir(sg, ex, h=.35):
    """Points de la grille à l'intérieur, par parité le long des lignes (deux directions doivent s'accorder)."""
    x0, x1, y0, y1 = ex; nx, ny = int((x1 - x0) / h), int((y1 - y0) / h); R = []
    for ax in (0, 1):
        a, b = sg[:, 0], sg[:, 1]; o = [y0, x0][ax]; q0 = [x0, y0][ax]; n = [ny, nx][ax]; m = [nx, ny][ax]; I = np.zeros((n, m + 1), int); va, vb = (a[:, 1 - ax] - o) / h - .5013, (b[:, 1 - ax] - o) / h - .5013
        for i in np.flatnonzero(np.ceil(np.minimum(va, vb)) < np.maximum(va, vb)):
            r = np.arange(max(0, int(np.ceil(min(va[i], vb[i])))), min(n, int(np.ceil(max(va[i], vb[i])))))
            if len(r): t = (r - va[i]) / (vb[i] - va[i]); q = (a[i, ax] + t * (b[i, ax] - a[i, ax]) - q0) / h - .5; np.add.at(I, (r, np.clip(np.ceil(q).astype(int), 0, m)), 1)
        M = np.cumsum(I, 1)[:, :-1] & 1; R.append(M if ax == 0 else M.T)
    return (R[0] & R[1]).astype(bool)
plans = [x.split(':') for x in A.plans]; fig, axs = plt.subplots(1, len(plans), figsize=(11 * len(plans), 11), squeeze=False)
for ax, (t, v) in zip(axs[0], plans):
    v = float(v); u, w, n = {'f': ([1, 0, 0], [0, 1, 0], [0, 0, 1]), 'h': ([1, 0, 0], [0, 0, 1], [0, 1, 0]), 's': ([0, 0, 1], [0, 1, 0], [1, 0, 0]), 'a': ([1, 0, 0], [0, .292, .956], [0, .956, -.292])}[t[0]]
    u, w, n = map(np.array, (u, w, n)); d = v if t[0] != 'a' else np.array([0, 20.4, -.6]) @ n + v; S = []
    for s in L:
        V = g.V(s[0]) * 1000 - [0, 1600, 0]; z = V @ n
        if z.min() < d < z.max():
            q = segments(V, g.F(s[0]), n, d)
            if len(q): S.append((s, np.stack([q @ u, q @ w], -1)))
    ex = [float(x) for x in A.cadre.split(',')] if A.cadre else [f(np.concatenate([q[..., k].ravel() for _, q in S])) + e for k in (0, 1) for f, e in ((np.min, -2), (np.max, 2))]
    S.sort(key=lambda z: -np.prod(np.ptp(z[1].reshape(-1, 2), axis=0))); h = max(.12, (ex[1] - ex[0]) / 520); img = np.ones((int((ex[3] - ex[2]) / h), int((ex[1] - ex[0]) / h), 3)); leg = []
    for s, q in S:
        c = couleur(s); m = remplir(q, ex, h)[:img.shape[0], :img.shape[1]]; img[:m.shape[0], :m.shape[1]][m] = c; ax.add_collection(LineCollection(q, colors=[tuple(.55 * x for x in c)], linewidths=.7)); c0 = q.reshape(-1, 2)
        yy, xx = np.nonzero(m)
        if len(yy) and (ex[1] - ex[0]) * (ex[3] - ex[2]) / 1500 < len(yy) * h * h: k = np.argmin((yy - yy.mean()) ** 2 + (xx - xx.mean()) ** 2); leg.append((ex[0] + (xx[k] + .5) * h, ex[2] + (yy[k] + .5) * h, (N[s[1]][1] or N[s[1]][0])))
    ax.imshow(img, origin='lower', extent=ex, interpolation='nearest')
    if not A.muet:
        for x, y, tx in leg: ax.text(x, y, tx[:26], fontsize=6.5, ha='center', va='center')
    ax.set_title(f'{t} {v:g}'); ax.set_xlim(ex[0], ex[1]); ax.set_ylim(ex[2], ex[3]); ax.set_aspect('equal')
fig.tight_layout(); fig.savefig(A.sortie, dpi=80); print(A.sortie)
