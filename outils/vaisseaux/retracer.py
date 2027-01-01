"""Artères reprises une par une d'après les captures de Maxime : moignons retirés, bouts raccrochés, plus rien qui perce un os et en ressort.
    python outils/vaisseaux/retracer.py <dossier de extraire.mjs> <dossier en fluide> [--essai <dossier>]
TRACES : ligne voulue de chaque tube (points du côté gauche, mm, rayon en quatrième ; miroir à droite), None : tube rentré dans son tronc.
AMINCIS : même chemin, adouci et plus fin. RENTREES : artères du cerveau repoussées sous la voûte. SORTIES : vaisseaux dégagés d'un os.
À lancer après calibrer.py, sur des dossiers extraits avec ?calcul. Corrige data/vaisseaux-*.json sur place ; les numéros de tube viennent du maillage, qui ne change pas."""
import importlib.util, itertools
from calibrer import *
from scipy.ndimage import maximum_filter1d
_s = importlib.util.spec_from_file_location('reprises_nerfs', os.path.join(ROOT, 'outils/tubes/reprises.py')); N_ = importlib.util.module_from_spec(_s); _s.loader.exec_module(N_)

TRACES = {
  # mâchoire et lèvres : l'artère mentale sort par son foramen et monte vers la lèvre, la submentale reste sous la mandibule
  'Mental branch of inferior alveolar artery': {0: [[20.6, 1508.6, 66.5, .3], [22.5, 1510.3, 70.8, .36], [22.3, 1513.2, 74.6, .34], [19.8, 1515.7, 77.8, .28], [15.4, 1517, 79.6, .2]], 1: [[21.8, 1509.4, 69, .28], [22.6, 1509, 71.8, .3], [20.4, 1506.3, 76, .26], [15.5, 1503, 79.8, .16]]},
  'Submental artery': {0: None, 1: [[31, 1510, 36, .7], [27, 1506.5, 42, .7], [23, 1503, 49, .65], [19, 1500, 55.5, .55], [14, 1498, 61, .5], [9, 1496.5, 67, .4], [3, 1496, 72, .25]], 2: None},
  'Inferior labial artery': {0: [[3, 1519.5, 88.5, .2], [10, 1517.5, 84.5, .32], [16, 1516.5, 78.5, .38], [21.5, 1517, 72.5, .43], [26, 1521, 67, .48], [30, 1528, 64, .52], [34.8, 1535.6, 61.2, .55]]},
  'Superior labial artery': {0: [[2.5, 1543.5, 93, .2], [8, 1543.5, 91.5, .3], [13.5, 1543, 88.5, .38], [19, 1543, 84, .42], [24, 1543.5, 78, .48], [29, 1544.5, 71.5, .52], [33.7, 1545.3, 65.2, .55]]},
  # l'angulaire finit à l'angle médial de l'œil ; le front revient à la supratrochléaire, qui ne croise plus l'autre côté
  'Angular artery': {**{k: None for k in range(6)}, 6: [[31, 1553, 68, .78], [24, 1560, 74, .7], [18, 1569, 78.5, .6], [14.5, 1580, 81.5, .5], [11.2, 1591, 83, .42], [8.6, 1600, 83, .34], [6.6, 1607, 83.6, .2]]},
  'Supratrochlear artery': {0: None, 1: None, 2: None, 3: [[17, 1600, 44, .28], [14, 1600, 51, .3], [14, 1603, 60, .3], [14, 1606, 70, .3], [13.6, 1609.5, 79.5, .3], [11.8, 1616, 86.5, .3], [11.3, 1627, 89.5, .28], [12, 1640, 88.5, .25], [14, 1653, 85.5, .2], [16, 1664, 81, .14]]},
  'Frontal branch of superficial temporal artery': {0: [[58, 1645, 42, .35], [57, 1647.5, 49, .48], [55, 1649, 55.5, .48], [51.5, 1650, 62, .45], [47, 1650.5, 67, .42], [41.5, 1651, 71.5, .38], [35.5, 1651.5, 75.5, .32], [29.5, 1652, 78.5, .2]]},
  # derrière l'oreille : une seule artère, fine, à la place de deux qui se doublaient
  'Superficial temporal artery': {k: None for k in (0, 2, 3, 4, 5, 7, 8, 9, 10, 11)},
  'Posterior auricular artery': {0: [[42, 1556, 3, .6], [47, 1559, -2, .6], [53, 1562.5, -7.5, .6], [59, 1566, -13, .58], [64, 1570.5, -18.5, .55], [67.5, 1576.5, -23.5, .5], [70, 1584, -27, .45], [72, 1592, -29.5, .4], [74, 1600, -31, .32], [75, 1608, -31.5, .2]], 1: [[67.2, 1576, -23.2, .4], [68.5, 1581, -28.5, .42], [68.3, 1585.5, -35, .4], [67, 1588.5, -42.5, .36], [65, 1590.5, -50.5, .3], [62, 1592, -59, .18]]},
  'Occipital artery': {0: None, 2: None, 4: None},
  # cou et épaule
  'Transverse cervical artery': {0: [[51, 1451, -12, .32], [50.6, 1451, -17, .32], [50.4, 1451, -22, .28], [50.1, 1450.7, -28, .16]], 1: [[41.3, 1478, -20.5, .16], [42.7, 1471, -19, .28], [45, 1464, -18, .32], [48, 1457, -16, .36], [51, 1451, -12, .4], [53, 1445, -8, .42], [52.2, 1439.5, -4, .42]], 2: [[52.2, 1439, -4, .62], [49, 1438.2, 3, .65], [44, 1436, 7.7, .7], [38, 1431, 7, .72]]},
  '(Deep branch of transverse cervical artery)': {0: None, 1: None},
  'Thoraco-acromial artery': {0: [[96, 1399.8, 4.2, .86], [95.9, 1400.7, 1.5, .9], [96, 1402, -4.5, .95]]},
  # genou : l'artère naît de la poplitée, contourne le fémur au-dessus du condyle et se divise une fois
  'Superior medial genicular artery': {0: [[60, 461.3, 8, .32], [53, 462, 3, .42], [46.8, 466, -3.5, .5], [42.8, 474, -10.5, .58], [42.8, 484, -16, .62], [46.5, 493.5, -21.5, .66], [54, 501, -28.5, .7], [65, 503, -30.5, .72], [75.5, 503, -32, .72]], 1: [[67, 431, 0, .3], [64.5, 435, 5.5, .34], [60, 441, 8.5, .38], [55.5, 450, 6.5, .42], [50.5, 458.5, -.5, .46], [46, 467, -4.5, .45]], 2: None},
  'Superior thyroid artery': {1: None},
  # petits bouts posés au milieu du trajet
  'Anterior deep temporal artery': {0: None, 1: None}, 'Posterior deep temporal artery': {0: None, 1: None},
}
COUPES = {'Superficial temporal artery': {13: [57.6, 1645.4, 44]}}  # le tube s'arrête là, à gauche comme à droite : il doublait le début de son rameau frontal
AMINCIS = {'(Deep branch of transverse cervical artery)': (.6, 4), '(Superficial branch of transverse cervical artery)': (.6, 4), 'Suprascapular artery': (.68, 2), 'Circumflex scapular artery': (.7, 5), 'Pectoral branches of thoraco-acromial artery': (.65, 4),
  'Superior lateral genicular artery': (.75, 2), 'Inferior alveolar artery': (.75, 2), 'Patellar anastomosis': (.8, 3),
  'Inferior lateral genicular artery': (.75, 2), 'Inferior medial genicular artery': (.75, 2)}  # (rayon, adoucissement en mm)
RENTREES = ('Lateral frontobasal artery', 'Prefrontal artery', 'Anterior temporal branch', 'Posterior temporal branch', 'Branch to angular gyrus', 'Artery of precentral sulcus', 'Callosomarginal artery')
VOUTE = ('Frontal bone', 'Parietal bone.l', 'Parietal bone.r', 'Temporal bone.l', 'Temporal bone.r', 'Sphenoid bone', 'Occipital bone'); CENTRE = np.array([0, 1630, -10.])
SORTIES = {'Anterior interosseous artery': 'Radius'}
CRANE = re.compile('cerebral|mening|sulcus|gyrus|frontobasal|Calloso|Prefrontal|ethmoid|alveolar|Maxillary|etina|phthalmic|temporal branch|cerebell|asilar|ertebral|oroid|iliary|hyrocerv|nferior thyroid')  # leurs bouts restent
EFFILE, GARDE = 24, .4  # au-dessus du cou, le bout libre d'une artère fine s'amincit sur 24 mm jusqu'à 40 % de son rayon
# deux artères sur une seule ligne, sans anneau ni marche au raccord : rayon selon (numéro, distance), adoucissement
RACCORDS = [(('Femoral artery', 'Popliteal artery'), [(0, 0, 4.7), (0, 150, 4.5), (0, 300, 4.3), (1, 0, 4.05), (1, 45, 3.6), (1, 190, 2.9)], 3),
  (('Facial artery', 'Angular artery'), [(0, 0, 1.35), (0, 50, 1.1), (0, 90, .85), (1, 0, .78), (1, 20, .62), (1, 40, .45), (1, 62, .22)], 2)]
SUIVIS = {'Femoral artery': 10}  # adouci (mm) ; ses branches suivent
ECARTES = {'Femoral vein': ('Pectineus muscle', 'Adductor longus')}  # a suivi son artère trop près de ces muscles

def replier(V, t, K):
    """le tube tient dans 1,2 mm, au cœur du tronc K (x, y, z, rayon) le plus proche"""
    R = np.array(t['R']); P = V[R].mean(1); G_ = K[K[:, 3] >= min(.3, np.percentile(K[:, 3], 80))]; j = int(np.clip(np.linalg.norm(G_[:, :3] - P.mean(0), axis=1).argmin(), 1, len(G_) - 2)); u = G_[j + 1, :3] - G_[j - 1, :3]; u /= np.linalg.norm(u)
    N = G_[j, :3] + np.linspace(-.6, .6, len(R))[:, None] * u; poser(V, t, R, P, N, np.full(len(R), min(.15, .55 * G_[j, 3])), repere(N))

def etirer(V, t, N):
    """le tube t sur la ligne N (x, y, z, rayon), dans le sens de ses anneaux ; un bout libre est arrondi"""
    R = np.array(t['R']); P = V[R].mean(1); r = rayon_anneau(V[R]); N = N if np.linalg.norm(P[0] - N[0, :3]) + np.linalg.norm(P[-1] - N[-1, :3]) < np.linalg.norm(P[0] - N[-1, :3]) + np.linalg.norm(P[-1] - N[0, :3]) else N[::-1]
    a = abscisse(N[:, :3]); n = len(R); m = min(3, n // 4); x = np.linspace(0, a[-1], n); u = np.array([1., .9, .6, .2])[-m - 1:][::-1] if n > 12 else None; M = np.stack([np.interp(x, a, N[:, k]) for k in range(4)], 1)
    if u is not None:  # les deux dômes : anneaux serrés sur un rayon
        for s in (1, -1): q = M[::s]; e = q[0, 3]; w = np.arange(m + 1); d = e * (1 - np.sqrt(np.clip(1 - (1 - w / (m + .3)) ** 2, 0, 1))); g = np.r_[a[-1] * 0 + e * (w / (m + .3))]; z = g if s == 1 else a[-1] - g; q[:m + 1, :3] = np.stack([np.interp(z, a, N[:, k]) for k in range(3)], 1); q[:m + 1, 3] = e * np.sqrt(np.clip(1 - (1 - (w + .3) / (m + .3)) ** 2, .02, 1))
        y = np.linspace(M[m, 3] * 0 + (m + .3) / (m + .3) * M[m, 3], a[-1] - M[-m - 1, 3], n - 2 * m); M[m:n - m] = np.stack([np.interp(y, a, N[:, k]) for k in range(4)], 1)
    poser(V, t, R, P, M[:, :3], M[:, 3], repere(M[:, :3]))

def rentrer(G, P, r):
    """de combien avancer chaque point vers le centre du crâne pour ne plus toucher la voûte, même s'il est déjà dehors"""
    u = CENTRE - P; u /= np.linalg.norm(u, axis=1)[:, None]; T = np.arange(0, 7.1, .2); D = np.stack([np.min([G.champ(o)((P + u * t) / 1e3) * 1e3 for o in VOUTE], 0) for t in T]); mal = D < r + .05
    fin = mal & ~np.vstack([mal[1:], np.zeros((1, len(P)), bool)]); k = fin.argmax(0); dehors = mal.any(0) & fin.any(0) & (k < len(T) - 1); return u, np.where(dehors, T[np.minimum(k + 1, len(T) - 1)], 0)

if __name__ == '__main__':
    o = argparse.ArgumentParser(); o.add_argument('dossier'); o.add_argument('fluide'); o.add_argument('--essai'); o = o.parse_args(); sys.stdout.reconfigure(encoding='utf8'); G = GeoV(o.dossier); V0 = {i: G.m[i][1] * 1e3 for i in G.vaisseaux()}
    def ouvre(i): k, w, T = tubes(G, i); return V0[i][k].copy(), w, T
    for c, g in (('.l', 1), ('.r', -1)):
        for n in {**TRACES, **{k: 0 for k in AMINCIS}}:
            i = n + c; V, w, T = ouvre(i); S = TRACES.get(n, {}); lignes = []
            for q, t in enumerate(T):
                if S.get(q) is not None: L = N_.courbe(S[q], .5) * [g, 1, 1, 1]; L = N_.poser(G, L, n, c, dict(couches=('skeletal',))); etirer(V, t, L); lignes.append(L)
                elif q not in S and n in AMINCIS:
                    f, e = AMINCIS[n]; R = np.array(t['R']); P = V[R].mean(1); r = rayon_anneau(V[R]); D = dense(P); s = abscisse(P); X = doux(D, min(e, s[-1] / 12)); a = abscisse(D); M = np.c_[np.stack([np.interp(s, a, X[:, k]) for k in range(3)], 1), r * f]
                    M = hors_os(G, next(b for b in ('Scapula' + c, 'Femur' + c, 'Mandible') if (b == 'Mandible') == ('alveolar' in n) and ((b[:5] == 'Femur') == ('genic' in n))), M) if 'alveolar' not in n else M
                    if 'alveolar' in n:  # elle finit au foramen mentonnier, où l'artère mentale la continue ; sa pointe ressortait sous les dents
                        q = np.linalg.norm(M[:, :3] - [21.4 * g, 1509.2, 68], axis=1).argmin(); M = M[q:] if P[0, 2] > P[-1, 2] else M[:q + 1]; etirer(V, t, M); continue
                    poser(V, t, R, P, M[:, :3], M[:, 3])
            for q, x in COUPES.get(n, {}).items():
                D = dense(np.c_[V[np.array(T[q]['R'])].mean(1), rayon_anneau(V[np.array(T[q]['R'])])]); k = np.linalg.norm(D[:, :3] - np.multiply(x, [g, 1, 1]), axis=1).argmin(); D = D[k:] if k < len(D) / 2 else D[:k + 1]; etirer(V, T[q], D)
            autres = lignes or [dense(np.c_[V[np.array(t['R'])].mean(1), rayon_anneau(V[np.array(t['R'])])]) for q, t in enumerate(T) if q not in S]
            for q, t in enumerate(T):
                if q in S and S[q] is None: C = V[np.array(t['R'])].mean((0, 1)); replier(V, t, min(autres, key=lambda a: np.linalg.norm(a[:, :3] - C, axis=1).min()))
            G.poser(i, V[w] / 1e3); print('%-58s %.1f mm' % (i, np.linalg.norm(V[w] - V0[i], axis=1).max()))
    for n in RENTREES:
        for i in (n + '.l', n + '.r'):
            V, w, T = ouvre(i); X, U = [], []
            for t in T: R = np.array(t['R']); P = V[R].mean(1); D = dense(P); u, d = rentrer(G, D, np.interp(abscisse(D), abscisse(P), rayon_anneau(V[R]))); X.append(D); U.append(u * maximum_filter1d(d, 9)[:, None])
            X, U = np.vstack(X), np.vstack(U); mx = np.linalg.norm(U, axis=1).max(); K = cKDTree(X)
            if not mx: continue
            for t in T:  # un seul champ pour tous les tubes : les branches restent accrochées
                R = np.array(t['R']); P = V[R].mean(1); N = P.copy()
                for a, p in enumerate(P): j = K.query_ball_point(p, 9) or [K.query(p)[1]]; q = np.exp(-(np.linalg.norm(X[j] - p, axis=1) / 3) ** 2); N[a] += (U[j] * q[:, None]).sum(0) / q.sum()
                poser(V, t, R, P, N, rayon_anneau(V[R]))
            G.poser(i, V[w] / 1e3); print('%-58s rentrée de %.1f mm' % (i, mx))
    for n, b in SORTIES.items():
        for i in {n, n + '.l', n + '.r'} & set(G.m):
            V, w, T = ouvre(i)
            for t in T:
                R = np.array(t['R']); P = V[R].mean(1); r = rayon_anneau(V[R]); M = hors_os(G, b + i[-2:] if b == 'Radius' else b, np.c_[P, np.maximum(r, .3)]); poser(V, t, R, P, M[:, :3], r)
            G.poser(i, V[w] / 1e3); print('%-58s dégagée de %.1f mm' % (i, np.linalg.norm(V[w] - V0[i], axis=1).max()))
    for n, e in SUIVIS.items():
        for c in ('.l', '.r'):
            i = n + c; V, w, T = ouvre(i); t = T[0]; R = np.array(t['R']); P = V[R].mean(1); r = rayon_anneau(V[R]); D = dense(P); s, a = abscisse(P), abscisse(D); X = doux(D, e); b = np.clip(np.minimum(a, a[-1] - a) / 30, 0, 1)[:, None]; X = D + (X - D) * b
            poser(V, t, R, P, np.stack([np.interp(s, a, X[:, k]) for k in range(3)], 1), r); G.poser(i, V[w] / 1e3); print('%-58s adoucie de %.1f mm' % (i, np.linalg.norm(X - D, axis=1).max()))
            for j in G.vaisseaux():
                if j == i or j[:-2] in TRACES or (G.boite[j][0] * 1e3 > D.max(0) + 15).any() or (G.boite[j][1] * 1e3 < D.min(0) - 15).any(): continue
                v = suivre(G.m[j][1] * 1e3, D, X - D, r.max(), 20)
                if np.abs(v - G.m[j][1] * 1e3).max() > .05: G.poser(j, v / 1e3); print('    suit : %s' % j)
        for n, c in itertools.product(ECARTES, ('.l', '.r')):
            i = n + c; V, w, T = ouvre(i); V = G.m[i][1][tubes(G, i)[0]] * 1e3
            for t in T[:1]:
                R = np.array(t['R']); P = V[R].mean(1); r = rayon_anneau(V[R]); M = np.c_[P, np.full(len(P), .5)]
                for b in ECARTES[n]: M = hors_os(G, b + c, M)
                poser(V, t, R, P, M[:, :3], r)
            A, D = P.copy(), M[:, :3] - P; G.poser(i, V[w] / 1e3)
            for j in G.vaisseaux('veins'):  # ses affluents la suivent
                v = suivre(G.m[j][1] * 1e3, A, D, r.max(), 15)
                if j != i and j.endswith(c) and np.abs(v - G.m[j][1] * 1e3).max() > .05: G.poser(j, v / 1e3)
            print('%-58s écartée de %.1f mm' % (i, np.linalg.norm(M[:, :3] - P, axis=1).max()))
        for c, (L, Z, e) in itertools.product(('.l', '.r'), RACCORDS):
            for i, (R, P, t, M) in enchainer(G, [(x + c, None) for x in L], Z, e).items(): k, w, _ = tubes(G, i); V = G.m[i][1][k] * 1e3; poser(V, t, R, P, M[:, :3], M[:, 3], M[:, 4:]); G.poser(i, V[w] / 1e3); print('%-58s raccord, axe déplacé de %.1f mm' % (i, cKDTree(M[:, :3]).query(P)[0].max()))
    L = {i: [(t, V) for V in [G.m[i][1][tubes(G, i)[0]] * 1e3] for t in tubes(G, i)[2]] for i in G.vaisseaux('arteries') if G.boite[i][1][1] > 1.44}; E = [dense(np.c_[V[t['R']].mean(1), rayon_anneau(V[t['R']])]) for X in L.values() for t, V in X]; Q = np.vstack(E); a_ = np.repeat(np.arange(len(E)), [len(e) for e in E]); K = cKDTree(Q[:, :3]); m = 0
    for i, X in L.items():  # bouts libres
        for t, V in X:
            R = np.array(t['R']); P = V[R].mean(1); r = rayon_anneau(V[R]); s = abscisse(P); c = r.copy()
            for e, d in ((0, s), (-1, s[-1] - s)):
                v = [j for j in K.query_ball_point(P[e], 6) if np.linalg.norm(Q[j, :3] - P[e]) < Q[j, 3] + 1.2]; seul = len({a_[j] for j in v}) == 1; z = np.median(r[1:8] if e == 0 else r[-8:-1])
                q = min(EFFILE, .5 * s[-1]); ici = a_[K.query(P[e])[1]] if seul else -1
                if not seul or CRANE.search(i) or P[e][1] < 1440 or s[-1] < 12 or not .24 < z < 1.3 or z > 1.05 * np.median(r): continue
                if any(a_[j] != ici and np.linalg.norm(Q[j, :3] - x) < y + .6 for x, y in zip(P[d < q], r[d < q]) for j in K.query_ball_point(x, 2.5)): continue  # une branche naît là
                c *= 1 - (1 - GARDE) * (1 - lisse01(d / q)); m += 1
            if (c != r).any(): poser(V, t, R, P, P, c)
        G.poser(i, X[0][1][tubes(G, i)[1]] / 1e3) if X else None
    print(m, 'bouts effilés')
    H = GeoV(o.fluide)
    for X, qualite in ((G, 'detaille'), (H, 'fluide')):
        f = os.path.join(ROOT, 'data/vaisseaux-%s.json' % qualite); J = json.load(open(f, encoding='utf8'))
        for i, v in V0.items():
            D = G.m[i][1] * 1e3 - v
            if np.abs(D).max() < .03: continue
            if X is H: D = transferer(v, G.m[i][2], D, H.m[i][1] * 1e3)
            a = np.frombuffer(base64.b64decode(J[i]), '<i2').reshape(-1, 3).astype(float) if i in J else np.zeros_like(D); assert len(a) == len(D), i
            J[i] = base64.b64encode(np.round(a + D * 50).astype('<i2').tobytes()).decode()
        open(f, 'w', encoding='utf8', newline='\n').write('{' + ',\n'.join(json.dumps(k) + ':' + json.dumps(J[k]) for k in sorted(J)) + '}\n')
    if o.essai: os.makedirs(o.essai, exist_ok=True); [shutil.copy(o.dossier + '/' + n, o.essai) for n in ('meta.json', 'i.bin')]; np.vstack([G.m[m['id']][1] for m in G.meta]).astype(np.float32).tofile(o.essai + '/v.bin')
