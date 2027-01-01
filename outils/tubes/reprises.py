"""Nerfs repris un par un d'après les captures de Maxime, par-dessus data/tubes.json fini (après affiner.py) : les autres nerfs ne bougent pas.
    python outils/tubes/reprises.py <dossier de extraire.mjs> [nom anglais…]
Obturateur en un seul tronc, ilio-inguinal séparé de l'iliohypogastrique, fémoral terminé en éventail, suprascapulaire, petit occipital.
TRACES : points du côté gauche (mm, rayon en quatrième), miroir à droite ; chaque côté est ensuite posé contre ses propres os, vaisseaux et muscles.
Lignes absolues : relancé, il redonne la même chose (à géométrie égale)."""
import json, os, re, sys
ICI = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(ICI, '..', 'vaisseaux'))
from commun import GeoV
sys.path.insert(0, ICI)
from affiner import fermer, ouvrir
import numpy as np
from scipy.interpolate import PchipInterpolator
from scipy.ndimage import gaussian_filter1d, grey_closing
ROOT = os.path.dirname(os.path.dirname(ICI)); PS, IL = 'Psoas major', 'Iliacus muscle'
TA, OI, OE = 'Transversus abdominis muscle', 'Internal abdominal oblique muscle', 'External abdominal oblique muscle'

# un tube : points ; `libre` : ce qu'il a le droit de traverser ; `tenir` : au-dessous de ce y, la ligne est gardée telle quelle ; `entre` : [deux muscles, y du haut, y du bas] il reste à mi-chemin ; `vers` : muscle où il finit
TRACES = {
  'Obturator nerve': [  # les racines L2, L3 et L4 passent devant celles du fémoral et font un seul tronc au bord médial du grand psoas
    dict(p=[[17, 1067, -23.3, .35], [25, 1063.5, -20.3, .42], [30.5, 1053.5, -14.5, .5], [33.5, 1040, -11.2, .55], [35.5, 1022, -12.3, .65], [37.3, 1004, -15.2, .75], [39, 986, -20, .8], [40.5, 966, -22.5, .8], [44, 946, -20, .8], [48, 930, -13.5, .8], [50, 912, -6, .8], [48, 893, -2, .8], [42.8, 875, 1, .8], [42, 857, 9, .75]], libre=[PS]),
    dict(p=[[16.9, 1040.4, -18.4, .35], [23, 1040, -16.5, .42], [28.5, 1036, -13.8, .5], [33, 1027, -12, .5], [35.9, 1015, -13.1, .5], [37.2, 1005, -15, .4]], libre=[PS]),
    dict(p=[[26, 1010.3, -17.2, .4], [31, 1006.5, -15.2, .5], [35.5, 998, -16, .5], [38.2, 988, -18, .5], [39.4, 979, -19.3, .4]], libre=[PS])],
  'Iliohypogastric nerve': [  # le plus haut des deux : dernière côte, puis entre transverse et oblique interne jusqu'au-dessus de l'anneau inguinal
    dict(p=[[13, 1099, -27, .35], [27, 1104.5, -31, .4], [43, 1101, -34.5, .4], [58, 1092, -36, .4], [72, 1080, -38, .4], [82.5, 1064.5, -37.5, .4], [93, 1049, -31, .4], [103.5, 1034, -15, .4], [111, 1020.5, 5, .4], [115.5, 1006, 28, .4], [115, 987, 50, .4], [107, 966, 63, .38], [94, 944, 68, .36], [78, 925, 68, .34], [60, 909, 68, .3], [43, 899, 70, .18]], libre=[PS, TA, OI, OE, 'Rectus sheath'], entre=[TA, OI, 1030, 925]),
    dict(p=[[14, 1132, -38, .35], [23, 1119, -36.5, .35], [30, 1106, -32.3, .35]], libre=[PS])],
  'Ilio-inguinal nerve': [  # même racine L1, puis plus bas et plus en dedans : carré des lombes, iliaque, crête, canal inguinal
    dict(p=[[26, 1104.3, -30.8, .33], [37, 1097, -34.5, .38], [50, 1085, -37, .38], [62, 1070, -39, .38], [74, 1054.5, -40, .38], [85, 1038, -36.5, .38], [96.5, 1020, -24, .38], [107, 1008, -6, .38], [114, 999, 13, .38], [116, 983, 38, .38], [113, 953, 57, .38], [97, 923, 57, .38], [76, 896, 53, .36], [60, 882, 53, .34], [47, 872, 54, .3], [38.5, 866, 54.3, .28], [31.5, 859.5, 56, .25], [27, 848, 59, .18]], libre=[PS, TA, OI, OE], entre=[TA, OI, 1000, 950], tenir=940)],
  'Suprascapular nerve': [  # un tronc régulier : incisure de la scapula, bord de l'épine, fosse infra-épineuse ; rameaux fins des deux muscles
    dict(p=[[46, 1451, -9, .55], [54, 1441.5, -16, .55], [65, 1434, -22, .55], [75, 1426, -29, .55], [83, 1416, -35, .55], [91.5, 1404.5, -40.5, .55], [101.5, 1394.2, -46, .52], [113, 1387.6, -50.8, .5], [127, 1385.5, -52.5, .48], [137.5, 1383.5, -56, .45], [139, 1377, -60, .42], [132, 1369, -62.5, .4], [125, 1359, -64, .36], [118.5, 1347, -70, .32], [112, 1337, -78.5, .28], [104, 1328.5, -88, .18]], libre=['Supraspinatus', 'Infraspinatus']),
    dict(p=[[121, 1386.6, -51.6, .3], [116, 1385, -59, .3], [111, 1383.8, -67, .26], [105, 1382, -75, .16]], libre=['Supraspinatus'], libre_os=True),
    dict(p=[[131, 1384.9, -53.6, .28], [127, 1385, -60, .26], [122, 1384.3, -66.5, .16]], libre=['Supraspinatus'], libre_os=True),
    dict(p=[[133.5, 1370.7, -62, .28], [124, 1366, -65, .26], [114, 1358, -73, .16]], libre=['Infraspinatus']),
    dict(p=[[116, 1342.5, -73.5, .26], [112.8, 1331, -79.5, .24], [108, 1319, -86, .16]], libre=['Infraspinatus'])],
  'Lesser occipital nerve': [  # le crochet sous le nerf accessoire reste, en une courbe large
    dict(p=[[21.5, 1529.3, -26.5, .32], [30, 1521.5, -24.5, .33], [37.5, 1517.5, -22.8, .33], [44.5, 1518.5, -22.8, .33], [49, 1526, -25, .33], [51.3, 1538, -29.6, .33], [53.8, 1552, -36, .33], [56, 1565, -43, .32], [58, 1577, -51, .3], [60, 1589, -59, .26], [62, 1600, -67, .16]], libre=[])],
  'Mental nerve': [  # quatre rameaux fins au lieu de quatre cônes
    dict(p=[[20, 1508, 60, .4], [21, 1510.5, 64, .5], [22, 1512, 69, .5]], libre_os=True),
    dict(p=[[22, 1511.8, 68.5, .36], [22.2, 1514.8, 73.6, .3], [19.5, 1518, 77.8, .25], [15.8, 1521, 81.8, .14]]),
    dict(p=[[22, 1511.8, 68.5, .34], [23.2, 1516, 71.8, .28], [22.5, 1521.5, 73.8, .14]]),
    dict(p=[[22, 1511.8, 68.5, .36], [20.8, 1510.4, 74, .3], [16.5, 1508, 77.5, .25], [10.5, 1504.5, 80.5, .14]])],
}
# nerf fémoral : le tronc garde sa ligne jusqu'à COUPE, puis s'ouvre en rameaux terminaux (S p.320 : il se divise juste sous le ligament inguinal)
COUPE, FIN = 884., 866.
EVENTAIL = [  # (muscle où le rameau finit, points après le tronc, rayon au départ, place sur la largeur du tronc : -1 en dedans, 1 en dehors)
  ('Sartorius muscle', [[86, 857, 43], [94, 841, 41], [100, 824, 39]], .5, .95), ('Rectus femoris muscle', [[83, 853, 36], [98, 831, 27], [110, 806, 23]], .62, .75),
  ('Vastus lateralis muscle', [[82, 849, 33], [98, 830, 23.5], [114, 804, 15], [127, 768, 7]], .68, .5), ('Vastus intermedius muscle', [[78, 843, 35], [90, 815, 23], [103, 786, 17], [109, 756, 15.5]], .62, .25),
  ('Vastus medialis muscle', [[76, 843, 42], [79.5, 813, 40.5], [81.5, 779, 37.5], [82, 740, 36.5], [81.5, 702, 37]], .68, -.1), ('Sartorius muscle', [[74, 850, 47], [81, 826, 46], [86, 797, 43]], .42, .1),
  ('Pectineus muscle', [[61, 860, 32], [57, 848, 30], [53, 836, 33]], .4, -.95)]
CONTINUES = {'Saphenous nerve': (.62, -.6), 'Anterior cutaneous branches of femoral nerve': (.38, -.3), 'Medial cutaneous branch of femoral nerve': (.38, -.8)}  # nés du même point

DENTS = 'Inferior alveolar nerve'
FACE = {'Maxillary nerve': (60, .42), 'Ophthalmic nerve': (75, .4)}  # rameaux infra-orbitaires et supra-orbitaires, en avant de ce z (mm) : rayon au départ, puis fins jusqu'au bout

abscisse = lambda P: np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1))]
def courbe(p, pas=1.):
    """par les points, adoucie, un point par `pas` mm"""
    q = np.array(p, float); s = abscisse(q); n = max(8, int(s[-1] / pas) + 1); x = PchipInterpolator(s, q)(np.linspace(0, s[-1], n)); return lisser(x, min(5, s[-1] / 9) / pas)
def lisser(x, e):
    m = min(len(x) - 1, int(4 * e) + 1); v = np.vstack([2 * x[0] - x[m:0:-1], x, 2 * x[-1] - x[-2:-m - 2:-1]]); y = gaussian_filter1d(v, e, axis=0)[m:m + len(x)]; y[:, 3] = np.clip(y[:, 3], x[:, 3].min(), x[:, 3].max()); return y

def obstacles(G, P, nom, c, t):
    """os, muscles, artères et veines à moins de 6 mm de la ligne"""
    a, b = P[:, :3].min(0) - 6, P[:, :3].max(0) + 6; libre = {n + s for n in t.get('libre', []) for s in ('', c)}; O = []
    for i, (u, v) in G.boite.items():
        k = G.vrai[i]
        if k not in t.get('couches', ('skeletal', 'muscular', 'arteries', 'veins')) or i in libre or (k == 'skeletal' and t.get('libre_os')) or ((u * 1e3 > b) | (v * 1e3 < a)).any(): continue
        if k != 'skeletal' and (i.endswith('.l') if c == '.r' else i.endswith('.r')): continue
        O.append((G.champ(i), .5 if k == 'skeletal' else .25, t.get('fond', 1.5) if k == 'muscular' else 9))  # un muscle traversé de plus de 1,5 mm est un passage voulu ou un autre problème : il ne pousse plus
    return O

def poser(G, P, nom, c, t, garder=(1, 1)):
    """la ligne sort de ses obstacles, reste entre ses deux muscles, et s'adoucit ; les bouts tiennent"""
    O = obstacles(G, P, nom, c, t); s = abscisse(P); L = s[-1]; w = np.ones(len(P))
    if garder[0]: w = np.minimum(w, np.clip(s / 6, 0, 1))
    if garder[1]: w = np.minimum(w, np.clip((L - s) / 6, 0, 1))
    if 'tenir' in t: w = np.minimum(w, np.clip((P[:, 1] - t['tenir']) / 15, 0, 1))
    P0 = P.copy(); e = t.get('entre'); N = P.copy(); D = np.zeros((len(P), 3))
    for _ in range(120):
        q = N[:, :3] / 1e3; M = np.zeros((len(P), 3))
        for C, j, fond in O:
            d = C(q) * 1e3; f = np.where(d > -fond, np.clip(P[:, 3] + j - d, 0, 1.2), 0)
            if f.any(): M += C.grad(q) * f[:, None]
        if e:
            A, B = G.champ(e[0] + c), G.champ(e[1] + c); u, v = A(q) * 1e3, B(q) * 1e3; z = np.clip((e[2] + 12 - N[:, 1]) / 12, 0, 1) * np.clip((N[:, 1] - e[3] + 12) / 12, 0, 1); M += ((B.grad(q) - A.grad(q)) * np.clip((u - v) / 4, -1, 1)[:, None]) * z[:, None]
        D += gaussian_filter1d(M * w[:, None], 2.5, axis=0, mode='nearest') * .5; D = gaussian_filter1d(D, 1.2, axis=0, mode='nearest') * np.minimum(1, w * 3)[:, None]; N[:, :3] = P0[:, :3] + D
    return N

def ecrire(q, g, pas=3.):
    s = abscisse(q); n = max(4, int(round(s[-1] / pas)) + 1); x = np.stack([np.interp(np.linspace(0, s[-1], n), s, q[:, k]) for k in range(4)], 1); return [round(float(v), 2) for p in x for v in p]

def finir(G, P, muscle, c):
    """le bout du rameau entre de 0,5 mm dans le muscle"""
    C = G.champ(muscle + c); p = P[-1, :3].copy()
    for _ in range(40): d = C(p[None] / 1e3)[0] * 1e3; p -= np.clip(d + .5, -2, 2) * C.grad(p[None] / 1e3)[0] * .7
    f = np.clip(abscisse(P) / abscisse(P)[-1], 0, 1) ** 2; P = P.copy(); P[:, :3] += (p - P[-1, :3]) * f[:, None]; return P

def femoral(G, J, c):
    """le tronc, à plat sur l'iliaque et le psoas, garde sa ligne jusqu'à COUPE et s'efface à FIN ; les rameaux naissent côte à côte sur sa largeur"""
    g = 1 if c == '.l' else -1; n = 'Femoral nerve' + c; M = np.r_[g, np.ones(4), g, 1, 1, 1]; lu = [ouvrir(t) * M for t in J[n]]
    k = next(j for j, q in enumerate(lu) if q[:, 1].max() > 1060); q = lu[k]; q = q if q[0, 1] > q[-1, 1] else q[::-1]; a = lambda h: np.array([np.interp(-h, -q[:, 1], q[:, j]) for j in range(9)])
    h = q[q[:, 1] > COUPE]; b = np.array([a(v) for v in np.linspace(COUPE, FIN, 7)]); b[:, 3] = np.interp(b[:, 1], [FIN, COUPE], [.35, b[0, 3]]); b[:, 5:8] /= np.linalg.norm(b[:, 5:8], axis=1)[:, None]
    tronc = np.vstack([h, b]); racines = [t for j, t in enumerate(lu) if j != k and t[:, 1].max() > 950]; u = b[0, 5:8] * np.sign(b[0, 5]); large = b[0, 3] * b[0, 4]
    def depart(v, r): d = a(COUPE - 1)[:3] + u * v * .7 * (large - r); return d, a(COUPE - 9)[:3] + u * v * .7 * (large - r)
    fan = []
    for m, p, r, v in EVENTAIL:
        d, e = depart(v, r); p = np.array(p, float); z = r * np.linspace(1, .32, len(p)) ** .6; P = np.vstack([[*d, r], [*(e * .75 + p[0] * .25), r], *[[*x, w] for x, w in zip(p, z)]]); P = courbe(P) * [g, 1, 1, 1]
        fan.append(poser(G, finir(G, P, m, c), n, c, dict(fond=9)))
    J[n] = [fermer(t * M) for t in [tronc, *racines]] + [ecrire(t, g) for t in fan]
    for m, (r, v) in CONTINUES.items():  # les nerfs cutanés partent du même éventail
        for j, t in enumerate(J.get(m + c, [])):
            x = ouvrir(t)[:, :4] * [g, 1, 1, 1]; s = 1 if x[0, 1] > x[-1, 1] else -1; x = x[::s]
            if not 850 < x[0, 1] < 890: continue
            d, e = depart(v, r); f = x[x[:, 1] < 835].copy(); f[:, 3] = np.minimum(f[:, 3], r); h = np.vstack([[*d, r], [*(e * .75 + f[0, :3] * .25), r], f[:3]]); h = courbe(h); h[:, 3] = np.minimum(h[:, 3], r); h = poser(G, h * [g, 1, 1, 1], m, c, dict(fond=4)) * [g, 1, 1, 1]; h = h[h[:, 1] > f[1, 1] + 2]
            x = courbe(np.vstack([h[::3], f[1:]])); x[:, 3] = np.minimum(grey_closing(x[:, 3], 120), r); k = x[:, 1] > 690; x[k] = poser(G, x[k] * [g, 1, 1, 1], m, c, dict(couches=('arteries', 'veins'))) * [g, 1, 1, 1]; J[m + c][j] = ecrire(x[::s] * [g, 1, 1, 1], g, 4)

def face(J, n, c):
    g = 1 if c == '.l' else -1
    z, r = FACE[n]
    for j, t in enumerate(J[n + c]):
        q = ouvrir(t)[:, :4]
        if q[:, 2].min() < z: continue
        q = q if q[0, 3] >= q[-1, 3] else q[::-1]; x = courbe(q); a = abscisse(x) / abscisse(x)[-1]; x[:, 3] = np.minimum(x[:, 3], r * (1 - .65 * a)); J[n + c][j] = ecrire(x, 1)

def dents(G, J, c):
    """rameaux dentaires de l'alvéolaire inférieur : fins, et dans l'os jusqu'à la racine ; gros comme le tronc, ils perçaient la mandibule devant"""
    H = G.champ('Mandible'); L = [ouvrir(t)[:, :4] for t in J[DENTS + c]]; m = max(range(len(L)), key=lambda j: abscisse(L[j])[-1]); K = courbe(L[m], .5)
    for j, q in enumerate(L):
        if j == m: continue
        s = abscisse(q); e, d = (0, s) if q[0, 3] >= q[-1, 3] else (-1, s[-1] - s); v = K[np.linalg.norm(K[:, :3] - q[e, :3], axis=1).argmin(), :3] - q[e, :3]
        if np.linalg.norm(v) < 3: q[:, :3] += v * np.clip(1 - d / (.6 * s[-1]), 0, 1)[:, None]; J[DENTS + c][j] = ecrire(courbe(q, .5), 1, 2)  # il naît sur l'axe du tronc
        if q[:, 3].min() > .45 or len(q) > 15: continue
        q = q if q[0, 3] >= q[-1, 3] else q[::-1]; x = courbe(q, .5); a = abscisse(x) / abscisse(x)[-1]; x[:, 3] = .36 - .22 * a; w = np.clip(np.minimum(a / .2, (1 - a) / .25), 0, 1)
        for _ in range(30):
            d = H(x[:, :3] / 1e3) * 1e3; f = np.clip(d + x[:, 3] + .2, 0, .4) * w
            x[:, :3] -= gaussian_filter1d(H.grad(x[:, :3] / 1e3) * f[:, None], 3, axis=0, mode='nearest') * np.minimum(1, 2 * w)[:, None]
        J[DENTS + c][j] = ecrire(x, 1, 2)

def suivre(avant, J, noms):
    """les autres nerfs qui naissaient d'un nerf retracé y restent accrochés : leurs 15 premiers millimètres rejoignent sa nouvelle ligne"""
    axes = lambda D, c: np.vstack([ouvrir(t)[:, :4] if len(ouvrir(t)) < 2 else courbe(ouvrir(t)[:, :4], .5) for n in noms for t in D[n + c]])
    for c in ('.l', '.r'):
        A, B = axes(avant, c), axes(J, c)
        for n in J:
            if not n.endswith(c) or n[:-2] in noms or re.search('root|trunk|alveolar', n) or n[:-2] in CONTINUES: continue
            for j, t in enumerate(J[n]):
                if not isinstance(t, list): continue
                x = np.array(t).reshape(-1, 4); s = abscisse(x); ok = False
                for e, d in ((0, s), (-1, s[-1] - s)):
                    p = x[e, :3].copy(); u = np.linalg.norm(A[:, :3] - p, axis=1); k = u.argmin(); w = np.linalg.norm(B[:, :3] - p, axis=1); m = w.argmin()
                    if u[k] < A[k, 3] + .6 and 1.2 < w[m] < 14 and x[e, 3] < .5 and s[-1] > 12: x[:, :3] += (B[m, :3] - p) * (np.clip(1 - d / min(15, s[-1] / 2), 0, 1) ** 2 * (1 + 2 * np.clip(d / min(15, s[-1] / 2), 0, 1)))[:, None]; ok = True; print('    suit : %s, %.1f mm' % (n, w[m]))
                if ok: J[n][j] = [round(float(v), 2) for p in x for v in p]

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8'); f = ROOT + '/data/tubes.json'; J = json.load(open(f, encoding='utf8')); avant = json.loads(json.dumps(J)); G = GeoV(sys.argv[1]); noms = sys.argv[2:] or [*TRACES, 'Femoral nerve', *FACE, DENTS]
    for c, g in (('.l', 1), ('.r', -1)):
        for n in noms:
            if n == 'Femoral nerve': femoral(G, J, c); continue
            if n in FACE: face(J, n, c); continue
            if n == DENTS: dents(G, J, c); continue
            T = []
            for t in TRACES[n]:
                P = courbe(t['p']) * [g, 1, 1, 1]; N = poser(G, P, n, c, t); e = np.linalg.norm((N - P)[:, :3], axis=1).max(); print('%-26s %s %d mm, posé de %.1f mm' % (n, c[1], abscisse(N)[-1], e)); T.append(ecrire(N, g))
            for a in T[1:]:  # le départ d'un rameau revient sur l'axe de son tronc, qui a pu bouger
                K = np.array(T[0]).reshape(-1, 4); K = courbe(K, .5); x = np.array(a).reshape(-1, 4); s = abscisse(x)
                for e, d in ((0, s), (-1, s[-1] - s)):
                    v = K[np.linalg.norm(K[:, :3] - x[e, :3], axis=1).argmin(), :3] - x[e, :3]
                    if np.linalg.norm(v) < 4: x[:, :3] += v * np.clip(1 - d / min(8, s[-1] / 2), 0, 1)[:, None] ** 2
                a[:] = [round(float(v), 2) for p in x for v in p]
            J[n + c] = T
    suivre(avant, J, noms)
    with open(f, 'w', encoding='utf8', newline='\n') as o: o.write('{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in J.items()) + '\n}\n')
