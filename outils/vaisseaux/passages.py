"""Passages repris à la main : là où une artère ou une veine traversait un os, un rétinaculum ou un organe à côté de son vrai passage.

    python outils/vaisseaux/passages.py DOSSIER DOSSIER_FLUIDE [nom…]     (mêmes dossiers que aligner.py ; nom : une clé de TRAJETS sans .l ni .r)

TRAJETS donne la ligne voulue (mm, coordonnées réelles, un côté par clé) ; ses deux bouts rejoignent la ligne en place. Les branches accrochées
suivent au contact et ne bougent plus à PORTEE mm. À relancer après `refaire.py --assembler`, aligner.py, ou une fusion qui réécrit ces lignes.
Corrige data/vaisseaux-*.json sur place ; relancé sur son résultat, ne change rien."""
import sys
from aligner import *
PORTEE = 18  # mm
TRAJETS = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'passages.json'), encoding='utf8'))

def ligne(G, i, but):
    """axe en place et axe voulu, point par point"""
    P = axe(G, i, 1); B = np.array(but, float)
    if np.linalg.norm(P[0] - B[0]) + np.linalg.norm(P[-1] - B[-1]) > np.linalg.norm(P[0] - B[-1]) + np.linalg.norm(P[-1] - B[0]): P = P[::-1]
    P = reparti(P, 3000); K = cKDTree(P); a, b = K.query(B[0])[1], K.query(B[-1])[1]; assert a < b, i
    s = abscisse(B); t = np.linspace(0, s[-1], b - a + 1); X = PchipInterpolator(s, B)(t); X = gaussian_filter1d(X, 1.5 / t[1], axis=0, mode='nearest')
    f = lambda v: 1 - np.clip(v / .15, 0, 1) ** 2 * (3 - 2 * np.clip(v / .15, 0, 1)); u = np.linspace(0, 1, len(X))[:, None]; X = X + (P[a] - X[0]) * f(u) + (P[b] - X[-1]) * f(1 - u)
    N = P.copy(); N[a:b + 1] = reparti(X, b - a + 1); return P, N

def suivre(V, L):
    """déplacement d'une branche accrochée à une ou plusieurs lignes déplacées"""
    D, W = np.zeros_like(V), np.zeros(len(V))
    for P, N in L:
        d, j = cKDTree(P).query(V); w = np.clip((d - 3) / (PORTEE - 3), 0, 1); w = 1 - w * w * (3 - 2 * w); m = w > W; D[m] = (N[j] - P[j])[m] * w[m, None]; W = np.maximum(W, w)
    return D

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8'); G = GeoV(sys.argv[1]); noms = [k for k in TRAJETS if not sys.argv[3:] or k[:-2] in sys.argv[3:]]; L = {}
    for i in noms:
        P, N = ligne(G, i, TRAJETS[i]['ligne']); e = np.linalg.norm(N - P, axis=1).max(); print('%-32s %.1f mm au plus' % (i, e)); assert e < 15, 'ligne à l\'envers ou loin de la place actuelle'
        if e > .5: L[i] = P, N
    B = {}  # branche : troncs déplacés
    for i in L:
        for b in TRAJETS[i].get('branches', []): B.setdefault(b, []).append(L[i])
    if L:
        for dossier, qualite in zip(sys.argv[1:3], ('detaille', 'fluide')):
            H = G if qualite == 'detaille' else GeoV(dossier); f = os.path.join(ROOT, 'data/vaisseaux-%s.json' % qualite); J = json.load(open(f, encoding='utf8'))
            for i in [*L, *B]:
                if i not in H.m: print('absent :', i, qualite); continue
                V = H.m[i][1] * 1e3; D = deplacer(V, *L[i], True) if i in L else suivre(V, B[i])
                if np.abs(D).max() < .02: continue
                a = np.frombuffer(base64.b64decode(J[i]), '<i2').reshape(-1, 3).astype(float) if i in J else np.zeros_like(V); assert len(a) == len(V), i
                J[i] = base64.b64encode(np.round(a + D * 50).astype('<i2').tobytes()).decode()
                if qualite == 'detaille' and i in B: print('  suit : %-50s %.1f mm' % (i, np.linalg.norm(D, axis=1).max()))
            open(f, 'w', encoding='utf8', newline='\n').write('{' + ',\n'.join(json.dumps(k) + ':' + json.dumps(J[k]) for k in sorted(J)) + '}\n')
