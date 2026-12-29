"""Écarte un vaisseau déjà refait de ce qu'il touche encore (muscle, os, nerf, autre vaisseau), sans refaire sa région.

    python outils/vaisseaux/retoucher.py DOSSIER [--sec] [--fiches]    # après refaire.py, avant --assembler ; --sec : dit les gains, n'écrit rien

À relancer après chaque refaire.py d'une région de LIGNES : il repart de ce que refaire.py a écrit, une seule fois (le relancer seul déplace encore un
peu). Pour chaque tronçon de LIGNES, tranche par tranche, il cherche la ligne la plus proche de l'actuelle qui soit libre, la lisse, garde ses deux
bouts en place, et déplace les sommets d'autant. Les branches attachées suivent : tout le déplacement au contact du tronc, rien à 16 mm.
--traces : pose les troncs de TRACES sur leur ligne écrite, seulement eux (peut se relancer sans rien changer). Chaque anneau garde sa taille et se tourne
avec la ligne ; les branches attachées suivent.
--fiches : décale aussi, dans regles/, les points de passage de ces vaisseaux et de leurs branches (une fois, après un changement voulu)."""
import argparse, glob, json, os, re, sys
from commun import *
import refaire as RF
from mesurer import poser, Ligne

# tronc, y du haut, y du bas (mm), vaisseaux qui le prolongent
LIGNES = [
    ('Femoral vein', 850, 592, ()), ('Femoral artery', 850, 592, ()), ('Popliteal vein', 592, 400, ('Femoral vein',)),
    ('Deep femoral vein', 815, 612, ()), ('Deep femoral artery', 825, 640, ()), ('Superior epigastric artery', 1160, 1000, ()),
]
# tronc, ligne (mm, x > 0 des deux côtés) de bas en haut : le premier point rejoint le trajet déjà refait, le dernier est le bout du tronc
TRACES = [
    # sous la peau et devant le fascia lata, dans l'axe de l'orifice saphène : plus en dedans, la peau est trop près
    ('Great saphenous vein', [
        (35.8, 630, 0), (36, 654, 27.4), (36.3, 670, 30.4), (37.5, 700, 36.4), (40, 724, 41.4), (42.5, 748, 45.5),
        (44, 772, 49.4), (44.8, 790, 52.1), (44.7, 804, 53.8), (44.2, 813, 55.4), (43.8, 819, 57), (43.6, 825, 58.8),
        (43.7, 830, 59.9), (43.9, 836, 59.6), (44, 843, 55.5), (44, 850, 49.2), (44, 855, 43.7)]),
]
PAS, PORTEE = 6, 12  # mm entre deux tranches ; plus grand déplacement
g_ = np.arange(-PORTEE, PORTEE + .1, 1.0); O = np.array([(a, b) for a in g_ for b in g_ if a * a + b * b <= PORTEE ** 2 + 1]); ICI_ = (O == 0).all(1)

def axes(G, i):
    k, w, f, T, cc = G.tubes(i); V = G.m[i][1][k]; return [(V[t['R']].mean(1) * 1e3, rayon_anneau(V[t['R']]) * 1e3) for t in T if t]

def coupe(A, y):
    """centre et rayon du plus gros tube à la hauteur y"""
    b = None
    for C, r in A:
        for j in np.where((C[:-1, 1] - y) * (C[1:, 1] - y) <= 0)[0]:
            u = (y - C[j, 1]) / ((C[j + 1, 1] - C[j, 1]) or 1)
            if b is None or r[j] > b[1]: b = (C[j] + u * (C[j + 1] - C[j]), r[j])
    return b

def chercher(G, n, y0, y1, sauf):
    A = axes(G, n); L = [(y, coupe(A, y)) for y in np.arange(y0, y1, -PAS)]; L = [(y, *b) for y, b in L if b]; C = np.array([c for _, c, _ in L]); r = np.array([q for *_, q in L]); m = len(L)
    P = np.repeat(C, len(O), 0); P[:, 0] += np.tile(O[:, 0], m); P[:, 2] += np.tile(O[:, 1], m); R = np.repeat(r, len(O)); lo, hi = (P.min(0) - 5) / 1e3, (P.max(0) + 5) / 1e3; c = np.zeros(len(P)); obst = {}
    for j in G.m:
        s = G.vrai.get(j) or G.m[j][0]['sys']
        if s not in ('nervous', 'arteries', 'veins', 'muscular', 'skeletal') or j == n or j in sauf or (G.boite[j][0] > hi).any() or (G.boite[j][1] < lo).any(): continue
        if s == G.vrai[n] and G.proche(j, C / 1e3)[0].min() * 1e3 < r.max() and max(np.median(q) for _, q in axes(G, j)) < .9 * r.mean(): continue  # une de ses branches
        d = G.proche(j, P / 1e3)[0] * 1e3; e = np.where(d < R + .3 * (s != 'muscular'), (R + .3 * (s != 'muscular') - d) ** 2 * (1.5 if s == 'muscular' else 3), 0); c += e
        if e.any(): obst[j] = 1.5 if s == 'muscular' else 3
    c = c.reshape(m, -1); avant = c[:, ICI_].sum(); c = c + .04 * (O ** 2).sum(1); c[[0, -1]] += 20 * (O ** 2).sum(1); D2 = .6 * ((O[:, None] - O[None]) ** 2).sum(2); tot = c[0]; dos = []
    for k in range(1, m): e = D2 + tot; b = e.argmin(1); dos.append(b); tot = e[np.arange(len(b)), b] + c[k]
    J = [tot.argmin()]
    for b in dos[::-1]: J.append(b[J[-1]])
    D = np.zeros((m, 3)); D[:, [0, 2]] = O[J[::-1]]; D[0] = D[-1] = 0
    for _ in range(3): D[1:-1] = .25 * D[:-2] + .5 * D[1:-1] + .25 * D[2:]
    apres = sum((np.maximum(0, r - G.proche(j, (C + D) / 1e3)[0] * 1e3) ** 2).sum() * p for j, p in obst.items()); return C, D, r, avant, apres

def dense(A, k=10): return np.vstack([A[i] + (A[i + 1] - A[i]) * u for i in range(len(A) - 1) for u in np.linspace(0, 1, k, endpoint=False)] + [A[-1]])

def champ(C, D, P, r, plein):
    """déplacement (mm) aux points P (mm) ; plein : le tronc lui-même, sinon une branche"""
    c, d = dense(C), dense(D); e, k = cKDTree(c).query(P); w = 1 if plein else np.clip(1 - (e - r - 2) / 12, 0, 1)[:, None]; return w * d[k]

def attaches_a(G, n, C, r):
    """vaisseaux du même système dont un bout entre dans le tronçon"""
    out = []; T = cKDTree(dense(C))
    for j in G.vaisseaux():
        if j == n or G.vrai[j] != G.vrai[n]: continue
        L = Ligne(G, j); B = L.P[L.bouts] * 1e3
        if len(B) and (T.query(B)[0] < r + 1.5).any(): out.append(j)
    return out

def tourner(A, P, N):
    """anneaux A de centres P posés sur les centres N : même taille, tournés avec la ligne"""
    tg = lambda X: (lambda g: g / np.maximum(np.linalg.norm(g, axis=1), 1e-9)[:, None])(np.gradient(X, axis=0)); a0, a1 = tg(P), tg(N); B = A.copy()
    for m in range(len(P)):
        x = np.cross(a0[m], a1[m]); K = np.array([[0, -x[2], x[1]], [x[2], 0, -x[0]], [-x[1], x[0], 0]]); B[m] = (A[m] - P[m]) @ (np.eye(3) + K + K @ K / (1 + a0[m] @ a1[m])).T + N[m]
    return B

def raccorder(G, i, C, D, r, long=13):
    """bouts de la branche i qui entraient dans le tronc (centres C, rayon r) : ramenés dans son axe après son déplacement D ; le reste suit
    sur `long` mm, moins vite en profondeur (dessous, il y a le muscle)"""
    k, w, f, T, cc = G.tubes(i); V = G.m[i][1][k].copy() * 1e3; c, d = dense(C), dense(D); neuf = cKDTree(c + d); vieux = cKDTree(c); fait = 0
    for t in T:
        if not t: continue
        for e in (0, -1):
            A = V[t['R']]; P = A.mean(1); q, j = vieux.query(P[e])
            if q > r + 3 or np.linalg.norm(d[j]) < 1: continue
            but = c[j] + d[j]; u = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]; u = u if e == 0 else u[-1] - u; z = np.clip(1 - u / min(long, u.max()), 0, 1); z = (z * z * (3 - 2 * z))[:, None]
            N = P + np.hstack([z, z, z ** 3]) * (but - P[e]); B = tourner(A, P, N); V[t['R']] = B
            for p in t['poles']:
                if np.linalg.norm(V[p] - P[e]) < np.linalg.norm(V[p] - P[-1 - e]): V[p] = B[e].mean(0)
            fait += 1
    if fait: G.poser(i, V[w] / 1e3)
    return fait

def tracer(G, i, L, s):
    """pose le haut du tronc i sur la ligne L ; rend les centres d'avant et leur déplacement (mm)"""
    from scipy.interpolate import PchipInterpolator
    k, w, f, T, cc = G.tubes(i); V = G.m[i][1][k].copy() * 1e3; t = max((t for t in T if t), key=lambda t: len(t['R'])); A = V[t['R']]; C = A.mean(1); L = np.array(L, float) * [s, 1, 1]; haut = 0 if C[0, 1] > C[-1, 1] else -1
    I = np.arange(len(C)) if haut else np.arange(len(C))[::-1]; I = I[I.tolist().index(next(j for j in I if C[j:, 1].min() >= L[0, 1] - 1e-6 or C[j, 1] >= L[0, 1])):]  # du bas de la ligne au bout
    P = C[I]; L = np.vstack([P[0], L[1:-1], P[-1]]); h = lambda Z: np.r_[0, np.cumsum(np.linalg.norm(np.diff(Z, axis=0), axis=1))]
    if len(P) < 8: raise SystemExit(i + ' : tronçon trop court')
    av = C[I[0] - (1 if haut else -1) * np.arange(1, 9)][::-1]; Z = np.vstack([av, L]); u = h(Z); q = PchipInterpolator(u, Z); d = np.linspace(u[8], u[-1], 2000); Q = q(d)
    from scipy.ndimage import gaussian_filter1d
    B = np.vstack([q(np.linspace(0, u[8], 200))[:-1], Q]); pas = h(B)[-1] / 3000; x = np.linspace(0, h(B)[-1], 3001); B = np.stack([np.interp(x, h(B), B[:, j]) for j in range(3)], 1); D = gaussian_filter1d(B, 4 / pas, axis=0, mode='nearest')
    b = np.clip(np.minimum((x - x[np.linalg.norm(B - P[0], axis=1).argmin()]) / 12, (x[-1] - x) / 6), 0, 1)[:, None]; B = B * (1 - b) + D * b; j0 = np.linalg.norm(B - P[0], axis=1).argmin(); B = B[j0:]; v = h(B); a = h(P); N = np.stack([np.interp(a / a[-1] * v[-1], v, B[:, j]) for j in range(3)], 1)
    V[np.asarray(t['R'])[I]] = tourner(A[I], P, N)
    G.poser(i, V[w] / 1e3); return P, N - P

NUM = r'(-?\d+(?:\.\d+)?)'; TRI = re.compile(r'\[\s*' + NUM + r',\s*' + NUM + r',\s*' + NUM + r'\s*\]')
def fiches(faits):
    for f in sorted(glob.glob(os.path.join(ICI, 'regles', '*.json'))):
        t = open(f, encoding='utf8').read(); J = json.loads(t); neuf = t
        for n in J:
            L = [(C, D, r, i == n or i[:-2] == n) for i, C, D, r, suite in faits for q in [suite] if n in (i, i[:-2]) or n in q or n + '.l' in q]
            if not L: continue
            i = neuf.index('\n' + json.dumps(n, ensure_ascii=False) + ': ') + 1; m = re.search(r'\n"[^"]+": ', neuf[i:]); j = i + m.start() if m else len(neuf)
            def rep(m):
                p = np.array([[float(m[k]) for k in (1, 2, 3)]]); q = p + sum(np.clip(1 - (cKDTree(dense(C)).query(p)[0] - r - 2) / 12, 0, 1)[:, None] * champ(C, D, p, r, True) for C, D, r, s in L)
                return m[0] if np.abs(q - p).max() < .05 else '[%s, %s, %s]' % (round(float(q[0, 0]), 1), m[2], round(float(q[0, 2]), 1))
            neuf = neuf[:i] + TRI.sub(rep, neuf[i:j]) + neuf[j:]
        if neuf != t: json.loads(neuf); open(f, 'w', encoding='utf8', newline='').write(neuf); print('fiche décalée :', os.path.basename(f))

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('dossier'); a.add_argument('--sec', action='store_true'); a.add_argument('--fiches', action='store_true'); a.add_argument('--traces', action='store_true'); o = a.parse_args(); tour('calcul'); sys.stdout.reconfigure(encoding='utf8')
    G = GeoV(o.dossier); poser(G); Z = {}; faits = []; touche = set()
    for f in glob.glob(RF.DEP + '/*.npz'):
        with np.load(f) as z: Z[f] = {k: z[k] for k in z.files}
    for n, L in TRACES if o.traces else ():
        for c in 'lr':
            i = n + '.' + c; r = float(np.median(max(axes(G, i), key=lambda q: len(q[0]))[1])); C, D = tracer(G, i, L, 1 if c == 'l' else -1); touche.add(i)
            suite = [j for j in G.vaisseaux() if j != i and G.vrai[j] == G.vrai[i] and max(np.median(q) for _, q in axes(G, j)) < .8 * r and raccorder(G, j, C, D, r)]; touche |= set(suite)
            print('%s : %.1f mm au plus ; suivent %s' % (i, np.linalg.norm(D, axis=1).max(), suite))
    for n, y0, y1, sauf in () if o.traces else LIGNES:
        for c in 'lr':
            i = n + '.' + c; C, D, r, avant, apres = chercher(G, i, y0, y1, {s + '.' + c for s in sauf}); suite = attaches_a(G, i, C, r.max())
            print('%s : gêne %.0f, puis %.0f ; %.1f mm au plus ; suivent %d' % (i, avant, apres, np.linalg.norm(D, axis=1).max(), len(suite)))
            for j in [i] + suite: V = G.m[j][1]; G.poser(j, V + champ(C, D, V * 1e3, r.max(), j == i) / 1e3); touche.add(j)
            if c == 'l': faits.append((i, C, D, r.max(), suite))
    if not o.sec:
        for f, v in Z.items():
            if touche & set(v): v.update({k: G.m[k][1].astype(np.float32) for k in touche & set(v)}); np.savez_compressed(f, **v)
        reste = touche - {k for v in Z.values() for k in v}
        if reste: print('sans npz, non écrits :', sorted(reste))
        if o.fiches: fiches(faits)
