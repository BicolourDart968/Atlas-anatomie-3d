"""Limite entre artère axillaire et artère brachiale au bord inférieur du grand rond : le tube de l'axillaire s'allonge, celui de la brachiale se
raccourcit d'autant, sur la même ligne et au même calibre. Aucune autre structure ne bouge.

    python outils/vaisseaux/limite.py DOSSIER DOSSIER_FLUIDE     (mêmes dossiers que aligner.py)

À relancer après aligner.py, ou après une fusion qui réécrit ces deux artères. Corrige data/vaisseaux-*.json sur place ; si la limite est déjà en
place, ne change rien."""
import sys
from aligner import *
Y = 1296      # hauteur (mm) du bord inférieur du grand rond derrière l'artère
FIXE, RACCORD, BAS = 12, 5, 60  # mm : début de l'axillaire qui ne bouge pas ; bouts déplacés d'un bloc ; fin de la brachiale qui ne bouge pas

def anneaux(G, i, g):
    k, w, f, T, cc = G.tubes(i); V = G.m[i][1][k] * 1e3; t = max((t for t in T if t), key=lambda t: len(t['R'])); R = V[t['R']] * [g, 1, 1]; return R if R[0, 0, 0] < R[-1, 0, 0] and R[0].mean(0)[1] > R[-1].mean(0)[1] else R[::-1]

def ligne(G, c):
    """ligne commune des deux artères tous les 0,2 mm, rayon, et les abscisses : bas de l'axillaire, haut de la brachiale, limite voulue"""
    g = 1 if c == 'l' else -1; a, b = (anneaux(G, i + '.' + c, g) for i in ('Axillary artery', 'Brachial artery')); A, B = a.mean(1), b.mean(1); ra, rb = rayon_anneau(a), rayon_anneau(b)
    m = B[:, 1] < A[-1, 1] - 1; n = m.argmax(); P = np.vstack([A, B[n:]]); r = np.r_[ra, rb[n:]]; s = abscisse(P); t = np.arange(0, s[-1], .2)
    C = gaussian_filter1d(np.stack([np.interp(t, s, P[:, k]) for k in range(3)], 1), 5, axis=0, mode='nearest'); r = gaussian_filter1d(np.interp(t, s, r), 10, mode='nearest'); K = cKDTree(C)
    return C, r, t, t[K.query(A[-1])[1]], t[K.query(B[0])[1]], t[np.argmax(C[:, 1] < Y)]

def glisser(V, C, r, t, X, Z):
    """sommets V : leur abscisse passe de X à Z (points de contrôle), leur écart à la ligne tourne avec elle et suit le calibre"""
    j = cKDTree(C).query(V)[1]; T = tangente(C); s = t[j] + ((V - C[j]) * T[j]).sum(1); z = PchipInterpolator(X, Z, extrapolate=True)(s); q = np.clip(np.round(z / .2).astype(int), 0, len(t) - 1)
    v = V - C[j]; v = v - (v * T[j]).sum(1)[:, None] * T[j]; a, b = T[j], T[q]
    # rotation de la ligne d'un point à l'autre, par petits pas : la direction change de plus de quelques degrés sur 7 cm
    for e in np.linspace(0, 1, 13)[1:]:
        n = T[np.clip(np.round(j + (q - j) * e).astype(int), 0, len(t) - 1)]; x = np.cross(a, n); v = v + np.cross(x, v) + np.cross(x, np.cross(x, v)) / (1 + (a * n).sum(1))[:, None]; a = n
    return C[q] + (z - t[q])[:, None] * b + v * (r[q] / r[j])[:, None]

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8'); G = GeoV(sys.argv[1]); L = {c: ligne(G, c) for c in 'lr'}
    for dossier, qualite in zip(sys.argv[1:3], ('detaille', 'fluide')):
        H = G if qualite == 'detaille' else GeoV(dossier); f = os.path.join(ROOT, 'data/vaisseaux-%s.json' % qualite); J = json.load(open(f, encoding='utf8')); change = False
        for c, (C, r, t, bas, haut, but) in L.items():
            g = 1 if c == 'l' else -1; e = but - bas; print(qualite, c, 'limite à y %.1f, à déplacer de %.1f mm' % (np.interp(bas, t, C[:, 1]), e))
            if abs(e) < 2: continue
            F = t[-1] - BAS
            for i, X, Z in (('Axillary artery', (-20, 0, FIXE, bas - RACCORD, bas, bas + 20), (-20, 0, FIXE, but - RACCORD, but, but + 20)), ('Brachial artery', (haut - 20, haut, haut + RACCORD, F, F + BAS, F + BAS + 20), (haut + e - 20, haut + e, haut + e + RACCORD, F, F + BAS, F + BAS + 20))):
                i += '.' + c; V = H.m[i][1] * 1e3 * [g, 1, 1]; D = (glisser(V, C, r, t, X, Z) - V) * [g, 1, 1]
                a = np.frombuffer(base64.b64decode(J[i]), '<i2').reshape(-1, 3).astype(float) if i in J else np.zeros_like(V); assert len(a) == len(V), i
                n = np.round(a + D * 50); assert np.abs(n).max() < 32767; J[i] = base64.b64encode(n.astype('<i2').tobytes()).decode(); change = True; print('  %s : %.1f mm au plus' % (i, np.linalg.norm(D, axis=1).max()))
        if change: open(f, 'w', encoding='utf8', newline='\n').write('{' + ',\n'.join(json.dumps(k) + ':' + json.dumps(J[k]) for k in sorted(J)) + '}\n')
