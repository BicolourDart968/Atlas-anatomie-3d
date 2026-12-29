"""Écarte un vaisseau déjà refait de ce qu'il touche encore (muscle, os, nerf, autre vaisseau), sans refaire sa région.

    python outils/vaisseaux/retoucher.py DOSSIER [--sec] [--fiches]    # après refaire.py, avant --assembler ; --sec : dit les gains, n'écrit rien

À relancer après chaque refaire.py d'une région de LIGNES : il repart de ce que refaire.py a écrit, une seule fois (le relancer seul déplace encore un
peu). Pour chaque tronçon de LIGNES, tranche par tranche, il cherche la ligne la plus proche de l'actuelle qui soit libre, la lisse, garde ses deux
bouts en place, et déplace les sommets d'autant. Les branches attachées suivent : tout le déplacement au contact du tronc, rien à 16 mm.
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
    a = argparse.ArgumentParser(); a.add_argument('dossier'); a.add_argument('--sec', action='store_true'); a.add_argument('--fiches', action='store_true'); o = a.parse_args(); tour('calcul'); sys.stdout.reconfigure(encoding='utf8')
    G = GeoV(o.dossier); poser(G); Z = {}; faits = []; touche = set()
    for f in glob.glob(RF.DEP + '/*.npz'):
        with np.load(f) as z: Z[f] = {k: z[k] for k in z.files}
    for n, y0, y1, sauf in LIGNES:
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
