"""Pose les artères subclavière (fin), axillaire et brachiale (début) sur un seul arc régulier, sans plateau ni coude sous la clavicule.

    python outils/vaisseaux/aligner.py DOSSIER DOSSIER_FLUIDE [--essai SORTIE]

DOSSIER, DOSSIER_FLUIDE : géométrie affichée (outils/hors-os/extraire.mjs DOSSIER "" detaille …, puis "" fluide …). À relancer après
`refaire.py --assembler`, qui repart de deplacements/ et ne connaît pas cet arc. Corrige data/vaisseaux-*.json sur place ; relancé sur son
résultat, il ne bouge plus l'artère, et les deux veines circonflexes de 1 mm. --essai : n'écrit que la géométrie déplacée, dans SORTIE. Ensuite : outils/tubes/plexus.py (les nerfs du
plexus sont posés sur cette artère), puis precalcul.mjs."""
import argparse, base64, json, os, shutil, sys
from commun import *
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d

# points de passage (mm, x > 0 des deux côtés), du haut de la première côte au bras ; les deux bouts sont pris sur l'artère elle-même
ARC = [(70, 1419, -.3), (79, 1412.2, -3), (87, 1407.3, -4.8), (95, 1403, -4.5), (103, 1397.6, -5.4), (111, 1391.1, -7.2), (119, 1383.7, -9.2), (127, 1375.4, -11.1), (134, 1366.8, -12.5), (140, 1357, -13.6), (144.3, 1345.8, -14.6)]
HAUT, BAS = 61, 1328  # x où l'arc quitte la subclavière, y où il rejoint la brachiale
# branches qui suivent leur tronc : tout le déplacement au contact, rien à PORTEE mm
BRANCHES = ('Thoraco-acromial artery', 'Pectoral branches of thoraco-acromial artery', 'Lateral thoracic artery', 'Subscapular artery', 'Circumflex scapular artery',
  'Thoracodorsal artery', 'Anterior circumflex humeral artery', 'Posterior circumflex humeral artery',
  'Anterior circumflex humeral vein', 'Posterior circumflex humeral vein')
CROISENT = {'Anterior circumflex humeral vein', 'Posterior circumflex humeral vein'}  # elles passent en dedans de l'artère, et du nerf ulnaire posé contre elle
PORTEE = 30

def abscisse(P): return np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
def reparti(P, n): s = abscisse(P); t = np.linspace(0, s[-1], n); return np.stack([np.interp(t, s, P[:, k]) for k in range(3)], 1)
def tangente(P): g = np.gradient(P, axis=0); return g / np.maximum(np.linalg.norm(g, axis=1), 1e-9)[:, None]

def troncs(c): return (('Left' if c == 'l' else 'Right') + ' subclavian artery', 'Axillary artery.' + c, 'Brachial artery.' + c)

def axe(G, i, g):
    k, w, f, T, cc = G.tubes(i); V = G.m[i][1][k] * 1e3; t = max((t for t in T if t), key=lambda t: len(t['R'])); P = V[t['R']].mean(1) * [g, 1, 1]; return P if P[0, 0] < P[-1, 0] else P[::-1]

def lignes(G, c):
    """axe actuel et axe voulu, point par point (mm, x > 0)"""
    g = 1 if c == 'l' else -1; s, a, b = (axe(G, i, g) for i in troncs(c)); s = s[s[:, 0] > 20]
    # les trois tubes se recouvrent de quelques millimètres à leurs raccords
    a = a[a[:, 0] > s[-1, 0] + .5]; b = b[b[:, 1] < a[-1, 1] - 1]; P = reparti(np.vstack([s, a, b]), 3000)
    h = int(np.argmax(P[:, 0] > HAUT)); q = int(np.argmax((P[:, 1] < BAS) & (P[:, 0] > 120))); X = P[h:q + 1]
    # tangentes des bouts gardées : l'arc est tracé avec un peu de l'artère de part et d'autre, puis adouci
    Z = np.vstack([P[h - 300:h + 1:60], ARC, P[q:q + 300:60]]); u = abscisse(Z); d = np.linspace(0, u[-1], 3000); B = PchipInterpolator(u, Z)(d); B = gaussian_filter1d(B, 7 / d[1], axis=0, mode='nearest')
    i, j = (np.linalg.norm(B - p, axis=1).argmin() for p in (X[0], X[-1])); B = B[i:j + 1]; t = np.linspace(0, 1, len(B))[:, None]; f = lambda v: 1 - np.clip(v / .12, 0, 1) ** 2 * (3 - 2 * np.clip(v / .12, 0, 1))
    B = B + (X[0] - B[0]) * f(t) + (X[-1] - B[-1]) * f(1 - t); N = P.copy(); N[h:q + 1] = reparti(B, q + 1 - h); return P, N

def deplacer(V, P, N, tronc):
    """déplacement (mm) des sommets V (mm, x > 0)"""
    d, j = cKDTree(P).query(V); D = N[j] - P[j]
    if not tronc: w = np.clip((d - 4) / (PORTEE - 4), 0, 1); return D * (1 - w * w * (3 - 2 * w))[:, None]
    a, b = tangente(P)[j], tangente(N)[j]; v = V - P[j]; x = np.cross(a, b); k = 1 / (1 + (a * b).sum(1))[:, None]; tourne = np.cross(x, v) + np.cross(x, np.cross(x, v)) * k; return D + tourne

def contourner(G, i, g, N):
    """axe d'une veine qui croise l'artère en dedans, et ce qu'il faut l'écarter (mm, x > 0) pour laisser la place du nerf ulnaire"""
    k, w, f, T, cc = G.tubes(i); V = G.m[i][1][k] * 1e3 * [g, 1, 1]; A, E = [], []
    for t in T:
        if not t: continue
        R = V[t['R']]; P = R.mean(1); r = rayon_anneau(R); d, j = cKDTree(N).query(P); u = (P - N[j]) / np.maximum(d, 1e-6)[:, None]; m = u[:, 0] < -.35
        e = np.where(m, np.maximum(2.5 + 3.4 + r - d, 0), 0); s = max(1., 3 / max(np.linalg.norm(np.diff(P, axis=0), axis=1).mean(), .2)); e = np.minimum(gaussian_filter1d(e, s, mode='constant') * 1.25, e.max()); A.append(P); E.append(np.c_[-e * .75, 0 * e, e * .66 * (u[:, 2] > 0) - e * .4 * (u[:, 2] <= 0)])
    return np.vstack(A), np.vstack(E)

if __name__ == '__main__':
    o = argparse.ArgumentParser(); o.add_argument('dossier'); o.add_argument('fluide'); o.add_argument('--essai'); o = o.parse_args(); sys.stdout.reconfigure(encoding='utf8')
    G = GeoV(o.dossier); L = {c: lignes(G, c) for c in 'lr'}
    for c, (P, N) in L.items():
        T = tangente(N[::60]); v = np.degrees(np.arccos(np.clip((T[1:] * T[:-1]).sum(1), -1, 1))); print('%s : %.1f mm au plus' % (c, np.linalg.norm(N - P, axis=1).max()))
    veines = {}
    for dossier, qualite in ((o.dossier, 'detaille'), (o.fluide, 'fluide')):
        H = G if dossier == o.dossier else GeoV(dossier); f = os.path.join(ROOT, 'data/vaisseaux-%s.json' % qualite); J = json.load(open(f, encoding='utf8'))
        for c in 'lr':
            g = 1 if c == 'l' else -1
            for i in troncs(c) + tuple(n + '.' + c for n in BRANCHES):
                if i not in H.m: print('absent :', i, qualite); continue
                V = H.m[i][1] * 1e3 * [g, 1, 1]; D = deplacer(V, *L[c], i in troncs(c)) * [g, 1, 1]
                if i[:-2] in CROISENT:
                    if i not in veines: k = H.m[i][1]; G.poser(i, k + D / 1e3); veines[i] = contourner(G, i, g, L[c][1]); G.poser(i, k)
                    a, e = veines[i]; D = D + e[cKDTree(a).query(V + D * [g, 1, 1])[1]] * [g, 1, 1]
                if np.abs(D).max() < .02: continue
                a = np.frombuffer(base64.b64decode(J[i]), '<i2').reshape(-1, 3).astype(float) if i in J else np.zeros_like(V); assert len(a) == len(V), i
                J[i] = base64.b64encode(np.round(a + D * 50).astype('<i2').tobytes()).decode(); H.m[i][1] = H.m[i][1] + D / 1e3
                if qualite == 'detaille': print('  %-50s %.1f mm' % (i, np.linalg.norm(D, axis=1).max()))
        if not o.essai: open(f, 'w', encoding='utf8', newline='\n').write('{' + ',\n'.join(json.dumps(k) + ':' + json.dumps(J[k]) for k in sorted(J)) + '}\n')
        elif qualite == 'detaille':
            os.makedirs(o.essai, exist_ok=True); [shutil.copy(o.dossier + '/' + n, o.essai) for n in ('meta.json', 'i.bin')]; np.vstack([H.m[m['id']][1] for m in H.meta]).astype(np.float32).tofile(o.essai + '/v.bin')
