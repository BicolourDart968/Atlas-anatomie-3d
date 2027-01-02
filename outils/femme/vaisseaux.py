"""Aorte, veine cave, vaisseaux iliaques et uretères du bassin féminin, redessinés dans data/bassin.json : à lancer après generer.py.

    python outils/femme/vaisseaux.py          refait data/bassin.json ; puis node outils/modeles.mjs et node outils/versions.mjs
    python outils/femme/vaisseaux.py --voir   dit seulement ce qui se touche

Les formes venues de l'atlas avaient été pliées morceau par morceau : chacune finissait en bourrelet contre la suivante. Ici un arbre, des tubes continus :
l'iliaque externe prolonge la commune (même ligne, même anneau au raccord), les branches naissent dans l'axe de leur tronc et en sortent en biseau.
Rapports : l'artère iliaque commune droite croise devant la veine iliaque commune gauche ; les veines sont en dedans et en arrière des artères ; l'uretère
croise les vaisseaux par devant, à leur bifurcation, puis descend devant l'artère iliaque interne.
Points en mm dans le repère de l'atlas (x > 0 à gauche, plan médian x = 0) : [x, y, z, rayon]. Lignes absolues : relancé, il redonne la même chose."""
import base64, json, os, struct, sys
import numpy as np
from scipy.interpolate import PchipInterpolator, splev, splprep
from scipy.spatial import cKDTree
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))); F_BASSIN, F_FEMME = ROOT + '/data/bassin.json', ROOT + '/data/femme.json'

# une ligne : ses points, puis les structures qu'elle porte, chacune jusqu'à un y donné
LIGNES = [
  (['Abdominal aorta (female)'], [[5.5, 1056, 23.5, 9.6], [4.6, 1043, 25.3, 9.3], [3.8, 1034, 26.4, 9], [3.5, 1028.5, 26.9, 8.3], [3.3, 1024, 27.2, 6.6], [3.2, 1020.5, 27.1, 3.6]], []),
  (['Common iliac artery (female).l', 'External iliac artery (female).l'], [[4.2, 1040, 25.8, 6.2], [5.4, 1031.5, 26.4, 6.5], [7.6, 1021, 25.8, 6.2], [11.7, 1010.3, 22.6, 5.8], [17, 1000.5, 17.5, 5.5], [23, 991.5, 14, 5.3], [29.5, 981.5, 12.2, 5], [37, 969.5, 10.5, 4.8],
    [45.5, 957.5, 7, 4.7], [54, 946.5, 5, 4.6], [62, 935, 7, 4.5], [67.5, 925, 14, 4.5], [70.8, 914.5, 25, 4.4], [72, 905, 34, 4.3], [72.2, 900, 38.5, 4.2]], [988.]),
  (['Common iliac artery (female).r', 'External iliac artery (female).r'], [[3.6, 1040, 25.9, 6.2], [2, 1031.5, 26.9, 6.5], [-1.2, 1021, 28.3, 6.2], [-7, 1010.3, 28.4, 5.8], [-14, 1001.5, 24.5, 5.5], [-21.5, 992, 18.2, 5.3], [-29, 982, 13.8, 5], [-37.5, 971, 10.8, 4.8],
    [-46.5, 960, 7, 4.7], [-55, 949, 5, 4.6], [-62, 937, 8.5, 4.5], [-67.3, 925.5, 16, 4.5], [-70.3, 914.5, 24, 4.4], [-71.8, 905, 30, 4.3], [-72.3, 900, 33, 4.2]], [988.]),
  (['Internal iliac artery (female).l'], [[20.5, 995, 15.5, 3.8], [26, 987, 9.5, 3.7], [33.5, 979, 1, 3.5], [40.3, 970.3, -8.6, 3.3], [41.3, 961, -16.8, 3.1], [38.5, 950, -22.5, 2.9], [36.3, 940, -26, 2.5]], []),
  (['Internal iliac artery (female).l'], [[41.2, 962.5, -15.3, 2.5], [39.5, 957, -22, 2.5], [36.5, 952.5, -27.5, 2.3], [33, 949.5, -30.5, 2]], []),
  (['Internal iliac artery (female).r'], [[-19, 995, 20.5, 3.8], [-28, 988, 12.3, 3.6], [-36, 979.3, 1.4, 3.4], [-40.6, 970.3, -8.6, 3.3], [-40.3, 961.5, -15.5, 3.1], [-35.5, 952, -20.5, 2.9], [-32.5, 944, -24, 2.5]], []),
  (['Internal iliac artery (female).r'], [[-40.3, 962.5, -14.5, 2.5], [-38, 957, -21, 2.5], [-34.5, 952.5, -27, 2.3], [-31, 949.5, -30, 2]], []),
  (['Inferior vena cava (female)'], [[-20.5, 1056, 21.5, 9.7], [-19, 1043, 22.5, 9.4], [-17.3, 1031, 20.3, 8.9], [-16.3, 1024, 18, 8.1], [-15.3, 1017.5, 15.6, 6.8], [-14.6, 1011, 13.2, 4.4]], []),
  (['Common iliac vein (female).l', 'External iliac vein (female).l'], [[-17.5, 1035, 21, 6.2], [-15.2, 1026, 18.8, 6.6], [-12, 1016.5, 15, 6.5], [-6, 1007.3, 11.3, 6.3], [2, 999.5, 8.8, 6], [11, 991, 6.5, 5.8], [19, 982.5, 3, 5.6], [27, 973.5, -1, 5.4], [35, 964, -5.5, 5.3],
    [43.5, 954, -8.5, 5.2], [51.5, 943.5, -9, 5.1], [57.5, 933, -4.5, 5], [62, 923, 5, 4.6], [64, 913, 17, 4.3], [63.6, 903, 29.5, 4.3], [63.5, 893, 40.5, 4.3], [63.8, 886, 47.5, 4.3]], [981.]),
  (['Common iliac vein (female).r', 'External iliac vein (female).r'], [[-18, 1035, 21, 6.2], [-18, 1026, 18.5, 6.6], [-18, 1016.5, 14.6, 6.5], [-18.8, 1006.3, 10, 6.2], [-20.5, 996, 6, 5.9], [-23.5, 985.5, 2.5, 5.6], [-28.5, 975, -1.5, 5.4], [-35, 964.5, -5.5, 5.3],
    [-42.5, 953.5, -8, 5.2], [-50, 942.5, -7.5, 5.1], [-56, 931.5, -2, 5], [-61, 921, 7, 4.5], [-63.6, 911, 17.3, 4.2], [-64.2, 901, 27, 4.3], [-65.2, 891, 38, 4.3], [-66, 885, 44, 4.3]], [985.]),
  (['Internal iliac vein (female).l'], [[13, 988.5, 5.5, 4], [18.5, 982, .5, 3.9], [23.5, 975, -7.5, 3.6], [29.4, 967, -15, 3.2], [30.8, 958, -23, 2.9], [31.5, 952, -26.5, 2.5]], []),
  (['Internal iliac vein (female).r'], [[-21, 993.5, 5, 4], [-22.5, 985.5, .5, 3.9], [-24.8, 977, -7, 3.6], [-29.6, 968.5, -13, 3.2], [-29.3, 960, -20.5, 2.9], [-28.5, 954.5, -23.5, 2.5]], []),
  (['Ureter (female).l'], [[38, 1036, 14, 1.1], [36.5, 1020, 19, 1.1], [32.5, 1004, 23, 1.1], [27.5, 990, 22.5, 1.1], [24.5, 979, 16, 1.1], [24.5, 967.5, 5.5, 1.1], [27, 954, -6, 1.1], [34, 939, -17, 1.1], [45.5, 926, -18.8, 1.05], [55, 913, -19.3, 1], [57.3, 906, -22.1, 1], [57.6, 900, -23.2, 1], [57.3, 894, -23.4, 1], [55.7, 888, -22.7, 1], [52.2, 882, -20, 1], [45.4, 876, -13.4, 1], [36.1, 870, -3.4, 1], [25.3, 864, 6.5, 1], [22, 862, 9.4, 1]]),
  (['Ureter (female).r'], [[-39.5, 1036, 14, 1.1], [-38, 1020, 20, 1.1], [-33, 1004, 25.5, 1.1], [-27, 990, 25.5, 1.1], [-24.5, 979, 17, 1.1], [-24.5, 967.5, 5.5, 1.1], [-26.5, 954, -6, 1.1], [-35, 939, -14.5, 1.1], [-47, 927.5, -16.5, 1.05], [-57, 915.5, -21, 1], [-59.4, 904, -23.5, 1], [-57.9, 898, -23.1, 1], [-55.3, 892, -22.4, 1], [-51.9, 886, -20.9, 1], [-47.8, 880, -17.8, 1], [-42, 874, -12.9, 1], [-33.8, 868, -4.1, 1], [-28.2, 864, 3.9, 1]]),
]

def lire(chemin=F_BASSIN):
    b = base64.b64decode(json.load(open(chemin))['glb']); n = struct.unpack('<I', b[12:16])[0]; return json.loads(b[20:20 + n]), b[28 + n:]
def sommets(j, B, k):
    a = j['accessors'][k]; v = j['bufferViews'][a['bufferView']]; c = {'VEC3': 3, 'SCALAR': 1}[a['type']]; t = {5122: '<i2', 5120: 'i1', 5123: '<u2', 5125: '<u4'}[a['componentType']]; z = np.dtype(t).itemsize; s = v.get('byteStride') or z * c
    return np.ndarray((a['count'], c), t, B[v['byteOffset']:v['byteOffset'] + v['byteLength']] + b'\0' * 8, a.get('byteOffset', 0), (s, z)).copy()
def forme(j, B, d): p = j['meshes'][d['mesh']]['primitives'][0]; return (sommets(j, B, p['attributes']['POSITION']) * np.array(d['scale']) + d['translation']) * 1e3, sommets(j, B, p['indices']).reshape(-1, 3).astype(int)

abscisse = lambda P: np.r_[0, np.cumsum(np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1))]
def courbe(p, pas):
    q = np.array(p, float); u = np.r_[0, np.cumsum(np.sqrt(np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1)))]; u /= u[-1]; w = np.linspace(0, 1, 600); x = np.stack(splev(w, splprep(q[:, :3].T, u=u, k=3, s=0)[0]), 1)
    a = abscisse(x); k = np.interp(u, w, a); v = np.linspace(0, a[-1], int(a[-1] / pas) + 1); return np.c_[np.stack([np.interp(v, a, x[:, i]) for i in range(3)], 1), PchipInterpolator(k, q[:, 3])(v)]
def anneaux(P, n):
    """anneaux sans torsion, normales exactes (calibre qui varie compris)"""
    T = np.gradient(P[:, :3], axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; u = np.cross(T[0], [0, 0, 1.]); U = []
    for t in T: u = u - t * (u @ t); u /= np.linalg.norm(u); U.append(u)
    U = np.array(U); W = np.cross(T, U); a = np.linspace(0, 2 * np.pi, n, endpoint=False); D = U[:, None] * np.cos(a)[None, :, None] + W[:, None] * np.sin(a)[None, :, None]
    dr = np.gradient(P[:, 3]) / np.maximum(np.gradient(abscisse(P)), 1e-6); N = D - T[:, None] * dr[:, None, None]; return P[:, None, :3] + D * P[:, None, 3:], N / np.linalg.norm(N, axis=2, keepdims=True), T
def tube(A, N, T, P, debut, fin):
    """debut, fin : 'plat' (coupé net), 'rond', ou None (l'anneau est partagé avec la structure suivante)"""
    m, n = A.shape[:2]; i = np.arange(m - 1)[:, None] * n + np.arange(n); j = np.arange(m - 1)[:, None] * n + (np.arange(n) + 1) % n; V, M, F = [A.reshape(-1, 3)], [N.reshape(-1, 3)], [np.stack([i, j, j + n], -1).reshape(-1, 3), np.stack([i, j + n, i + n], -1).reshape(-1, 3)]; o = m * n
    for e, s, b in ((0, -1, debut), (m - 1, 1, fin)):
        if not b: continue
        c, r, t, k = P[e, :3], P[e, 3], T[e] * s, np.arange(n); d = (A[e] - c) / r
        if b == 'plat': V += [A[e], c[None]]; M += [np.tile(t, (n, 1)), t[None]]; q = np.stack([k + o, (k + 1) % n + o, k * 0 + o + n], -1); F.append(q if s > 0 else q[:, ::-1]); o += n + 1
        else:
            bas = e * n
            for w in (.5, .85): V.append(c + r * (d * np.cos(w * np.pi / 2) + t * np.sin(w * np.pi / 2))); M.append(d * np.cos(w * np.pi / 2) + t * np.sin(w * np.pi / 2)); q = np.vstack([np.stack([bas + k, bas + (k + 1) % n, o + (k + 1) % n], -1), np.stack([bas + k, o + (k + 1) % n, o + k], -1)]); F.append(q if s > 0 else q[:, ::-1]); bas = o; o += n
            V.append((c + t * r)[None]); M.append(t[None]); q = np.stack([bas + k, bas + (k + 1) % n, k * 0 + o], -1); F.append(q if s > 0 else q[:, ::-1]); o += 1
    return np.vstack(V), np.vstack(M), np.vstack(F)

def dessiner(j, B):
    N = {d['name']: d for d in j['nodes']}; S, L = {}, []
    for noms, p, *c in LIGNES:
        g = max(q[3] for q in p) > 2; P = courbe(p, 2.6 if g else 2.); n = 18 if g and p[0][3] > 5 else 14 if g else 9; A, M, T = anneaux(P, n); k = [0, *[int(np.argmin(abs(P[:, 1] - y))) for y in (c[0] if c else [])], len(P) - 1]; haut = P[0, 1] > 1050 or not g
        for i, nom in enumerate(noms):
            a, b = k[i], k[i + 1] + 1; S.setdefault(nom, []).append(tube(A[a:b], M[a:b], T[a:b], P[a:b], ('plat' if haut else 'rond') if i == 0 else None, None if i < len(noms) - 1 else 'rond')); L.append((nom, P[a:b]))
    return {k: (np.vstack([v[0] for v in V]), np.vstack([v[1] for v in V]), np.vstack([v[2] + o for v, o in zip(V, np.cumsum([0] + [len(v[0]) for v in V[:-1]]))])) for k, V in S.items()}, L

def voir(j, B, S, L):
    """ce qui se touche : les lignes entre elles, et leurs surfaces contre les autres formes du bassin"""
    import trimesh
    for a in range(len(L)):
        for b in range(a + 1, len(L)):
            (m, P), (n, Q) = L[a], L[b]; d, k = cKDTree(Q[:, :3]).query(P[:, :3]); e = P[:, 3] + Q[k, 3] - d; i = e.argmax()
            if e[i] > .2: print('%.1f mm : %s / %s vers %s' % (e[i], m, n, P[i, :3].round()))
    for d in j['nodes']:
        if d['name'] in S: continue
        V, F = forme(j, B, d); lo, hi = V.min(0) - 1, V.max(0) + 1; t = None
        for n, P in L:
            z = ((P[:, :3] > lo - 6) & (P[:, :3] < hi + 6)).all(1)
            if not z.any(): continue
            t = t or trimesh.Trimesh(V, F, process=True); p, e, _ = trimesh.proximity.closest_point(t, P[z, :3]); 
            try: s = np.where(t.contains(P[z, :3]), -1, 1)
            except Exception: s = 1
            x = P[z, 3] - e * s; i = x.argmax()
            if x[i] > .2: print('%.1f mm : %s dans %s vers %s' % (x[i], n, d['name'], P[z][i, :3].round()))

def sauver(j, B, S):
    """mêmes noms, mêmes matériaux ; seules les formes de S changent"""
    R = bytearray(); vues, acc = [], []
    def vue(b, v, a): R.extend(b'\0' * (-len(R) % 4)); vues.append(dict(buffer=0, byteOffset=len(R), byteLength=len(b), **v)); R.extend(b); acc.append(dict(a, bufferView=len(vues) - 1)); return len(acc) - 1
    def garde(k): a = dict(j['accessors'][k]); v = j['bufferViews'][a.pop('bufferView')]; return vue(B[v['byteOffset']:v['byteOffset'] + v['byteLength']], {x: y for x, y in v.items() if x not in ('buffer', 'byteOffset', 'byteLength')}, a)
    for d in j['nodes']:
        p = j['meshes'][d['mesh']]['primitives'][0]
        if d['name'] not in S: p['attributes'] = {k: garde(v) for k, v in p['attributes'].items()}; p['indices'] = garde(p['indices']); continue
        V, N, F = S[d['name']]; o = (V.min(0) + V.max(0)) / 2; q = max(.004, np.ptp(V, axis=0).max() / 2 / 32000); I = np.round((V - o) / q).astype('<i2'); z = np.zeros((len(V), 4), 'i1'); z[:, :3] = np.round(N * 127); x = np.zeros((len(V), 4), '<i2'); x[:, :3] = I
        d.update(scale=[q / 1000] * 3, translation=(o / 1000).tolist())
        p['attributes'] = dict(POSITION=vue(x.tobytes(), dict(target=34962, byteStride=8), dict(componentType=5122, count=len(V), type='VEC3', min=I.min(0).tolist(), max=I.max(0).tolist())), NORMAL=vue(z.tobytes(), dict(target=34962, byteStride=4), dict(componentType=5120, normalized=True, count=len(V), type='VEC3')))
        p['indices'] = vue(F.astype('<u2').tobytes(), dict(target=34963), dict(componentType=5123, count=F.size, type='SCALAR'))
    R.extend(b'\0' * (-len(R) % 4)); j.update(bufferViews=vues, accessors=acc, buffers=[dict(byteLength=len(R))]); J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
    b = struct.pack('<III', 0x46546C67, 2, 28 + len(J) + len(R)) + struct.pack('<II', len(J), 0x4E4F534A) + J + struct.pack('<II', len(R), 0x004E4942) + bytes(R); return b

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf8'); j, B = lire(); S, L = dessiner(j, B)
    if '--voir' in sys.argv: voir(j, B, S, L); sys.exit()
    b = sauver(j, B, S); json.dump(dict(format='glb', glb=base64.b64encode(b).decode()), open(F_BASSIN, 'w', newline='\n'))
    f = json.load(open(F_FEMME, encoding='utf8')); f['bytes'] = len(b); f['ouvertes'] = [n for n in f['ouvertes'] if n not in S]  # ces tubes-là sont fermés
    json.dump(f, open(F_FEMME, 'w', encoding='utf8', newline='\n'), ensure_ascii=False, separators=(',', ':')); print(len(S), 'structures refaites')
