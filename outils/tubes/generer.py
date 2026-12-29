"""Refait les nerfs périphériques en tubes neufs et lisses, le long de leur trajet corrigé : data/tubes.json (LISEZMOI.md).
    python outils/tubes/generer.py <dossier de extraire.mjs>
La géométrie lue est celle SANS tubes (?avant-tubes). Millimètres."""
import json, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nerfs'))
import numpy as np
from geo import Geo, diametres, ROOT
from scipy.ndimage import gaussian_filter1d, median_filter
from scipy.spatial import cKDTree

PAS = 1.0
idx = json.load(open(ROOT + '/data/index.json', encoding='utf8')); N, G = idx['names'], idx['groups']
def groupes(s):
    o = []; k = s[4]
    while k >= 0: o.append(N[G[k][0]][0]); k = G[k][1]
    return o
HORS = {'Cochlear nerve', 'Vestibular nerve', 'Cauda equina', 'Optic nerve (II)', 'Olfactory nerve (I)'}  # ni tubes ni troncs simples
base = lambda i: re.sub(r'\.[lr]$', '', i)
def choisis():
    A = json.load(open(ROOT + '/data/ajouts.json', encoding='utf8'))['ajouts']; deja = {a['id'] for a in A}
    return [s[0] for s in idx['structs'] if 'Peripheral nervous system' in groupes(s) and not set(groupes(s)) & {'Ganglia', 'Roots of nerves'} and 'anglia' not in s[0] and base(s[0]) not in HORS | deja]

SG = {s[0]: groupes(s) for s in idx['structs']}
def famille(i):
    """deux nerfs ne se rejoignent que s'ils sont parents : jamais deux nerfs crâniens différents, ni un plexus et un intercostal"""
    g = SG.get(i, []); b = base(i)
    if re.search('rigemin|phthalm|axillary nerve$|mandib|lveolar|ingual nerve|uccal|ental nerve|mylohyoid', b) and 'Cranial nerves' in g and b != 'Glossopharyngeal nerve (IX)': return 'V'
    if b in ('Chorda tympani', 'Facial nerve (VII)'): return 'VII'
    if 'Cranial nerves' in g or b == 'Accessory nerve (XI)': return b
    for k in ('Brachial plexus', 'Lumbosacral plexus', 'Thoracic nerves', 'Lumbar nerves', 'Autonomic division of peripheral nervous system'):
        if k in g: return k
    return 'autre'
def parents(i, j):
    a, b = famille(i), famille(j); sy = 'Autonomic division of peripheral nervous system'
    return a == b or {a, b} <= {'Lumbar nerves', 'Lumbosacral plexus', 'autre'} or {a, b} <= {sy, 'Thoracic nerves', 'Lumbar nerves', 'autre'} or {a, b} <= {'Brachial plexus', 'autre'}

def ajoutes(cordes=True):
    """nerfs ajoutés à la main (data/ajouts.json) : les faisceaux du plexus restent, les autres sont refaits avec le reste"""
    P = []; R = []; I = []
    for a in json.load(open(ROOT + '/data/ajouts.json', encoding='utf8'))['ajouts']:
        if a['couche'] != 'nervous' or ('cord of brachial plexus' in a['id']) != cordes: continue
        for g in {'m': [1], 'g': [1], 'd': [1]}.get(a.get('cote'), [1, -1]):
            d = a.get('droite') or {}; formes = d['formes'] if g < 0 and 'formes' in d else a['formes']
            for k, f in enumerate(formes):
                if 'tube' not in f: continue
                q = [list(p[:3]) + [p[3] if len(p) > 3 else f.get('r', 1)] for p in f['tube']]
                if g < 0 and 'formes' not in d:
                    q = [[-p[0], *p[1:]] for p in q]
                    for n, p in enumerate(q): c = d.get('points', {}).get(f'{k}.{n}'); p[:len(c or [])] = c or []
                q = np.array(q, float); a1, b1 = pas(*courbe(q), .5); P.append(a1); R.append(b1); I.append(a['id'] + ('.l' if g > 0 else '.r') if a['id'] + '.l' in SG or a.get('cote') not in ('m', 'g', 'd') else a['id'])
    return P, R, I

def axes(i, B):
    """axes d'un nerf ajouté tel que l'atlas l'affiche (corrections de nerfs.json comprises) : le centre de chaque anneau de ses tubes"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    V = B.m[i][1] * 1e3; F = B.m[i][2].reshape(-1, 3); n, c = connected_components(coo_matrix((np.ones(2 * len(F)), (F[:, :2].T.ravel(), F[:, 1:].T.ravel())), (len(V), len(V)))); O = []
    for k in range(n):
        q = np.where(c == k)[0]; m = len(q); nu = int((F == q[-2]).any(1).sum())
        if nu < 5 and m % 9 == 0: nu = 9; q = np.r_[q, q[-2:]]; m += 2  # tube redessiné par nerfs.json : anneaux de 9, sans pointe
        if m < 12 or not (np.diff(q[:-2]) == 1).all() or nu < 3 or (m - 2) % nu: print('  tube illisible', i, m, nu); continue
        A = V[q[:-2]].reshape(-1, nu, 3); P = A.mean(1); r = np.linalg.norm(A - P[:, None], axis=2).mean(1); r[0] = r[1]; r[-1] = r[-2]; O.append(pas(P, r))
    return O

def courbe(q):
    """la courbe que l'atlas fait passer par les points d'un ajout (Catmull-Rom, comme line() d'ajouts.js)"""
    P = q[:, :3]; T = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1) ** .5)]
    if len(P) < 3: return P, q[:, 3]
    x = np.linspace(0, T[-1], max(20, 12 * len(P))); m = np.diff(P, axis=0) / np.diff(T)[:, None]; u = np.diff(T)[:, None]; D = np.vstack([m[:1], (m[:-1] * u[1:] + m[1:] * u[:-1]) / (u[:-1] + u[1:]), m[-1:]])
    from scipy.interpolate import CubicHermiteSpline
    return CubicHermiteSpline(T, P, D)(x), np.interp(x, T, q[:, 3])

long = lambda P: np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
def pas(P, r, h=PAS):
    s = long(P); n = max(int(round(s[-1] / h)), 3); t = np.linspace(0, s[-1], n + 1); return np.stack([np.interp(t, s, P[:, k]) for k in range(3)], 1), np.interp(t, s, r)

def chaines(P, R, nb, comp):
    """squelette -> chaînes : la plus longue d'abord, puis ses branches [(noeuds, parent, noeud d'attache)]"""
    out = []
    for c in np.unique(comp):
        K = [int(a) for a in np.where(comp == c)[0]]
        if len(K) < 2: continue
        # arbre couvrant : les petites boucles d'un tube froissé disparaissent
        E = sorted((np.linalg.norm(P[a] - P[b]), a, b) for a in K for b in nb[a] if a < b); pere = {a: a for a in K}; V = {a: {} for a in K}
        def rac(a):
            while pere[a] != a: a = pere[a]
            return a
        for d, a, b in E:
            x, y = rac(a), rac(b)
            if x != y: pere[x] = y; V[a][b] = V[b][a] = d
        def loin(dep, but):
            D = {dep: (0, None)}; pile = [dep]
            while pile:
                a = pile.pop()
                for b, d in V[a].items():
                    if b not in D and b not in pris: D[b] = (D[a][0] + d, a); pile.append(b)
            f = max(D, key=lambda q: D[q][0]); ch = [f]
            while D[ch[-1]][1] is not None: ch.append(D[ch[-1]][1])
            return D[f][0], ch[::-1]
        pris = set(); _, ch = loin(K[0], None); _, ch = loin(ch[-1], None); prem = len(out); out.append((ch, None, None)); pris |= set(ch); ou = {a: prem for a in ch}
        while True:
            best = None
            for a in list(pris):
                pris.discard(a)
                for b in V[a]:
                    if b in pris: continue
                    pris.add(a); L, q = loin(b, None); L += V[a][b]; pris.discard(a)
                    if L > max(3.2 * R[a], 5) and (best is None or L > best[0]): best = (L, a, q)
                pris.add(a)
            if not best: break
            _, a, q = best; out.append(([a] + q, ou[a], a)); pris |= set(q)
            for b in q: ou[b] = len(out) - 1
    return out

UN_SEUL = {'Medial pectoral nerve', 'Facial nerve (VII)', 'Vagus nerve (X)'}  # leurs virages serrés sont vrais
def couper(P, r):
    """deux branches faites d'un seul tuyau (nerfs des doigts, en V) : coupées à la pointe"""
    n = len(P); ang = np.zeros(n)
    for k in (5, 10):
        if n <= 2 * k: return [(P, r)]
        a = P[2 * k:] - P[k:-k]; b = P[k:-k] - P[:-2 * k]; x = np.zeros(n); x[k:-k] = np.degrees(np.arccos(np.clip((a * b).sum(1) / np.maximum(np.linalg.norm(a, axis=1) * np.linalg.norm(b, axis=1), 1e-9), -1, 1))); ang = x if k == 5 else np.minimum(ang, x)
    j = int(ang.argmax())
    if ang[j] < 62: return [(P, r)]
    return couper(P[:j + 1], r[:j + 1]) + couper(P[j:], r[j:])

def virage(i):
    """rayon de courbure minimal (mm) : les nerfs crâniens tournent court dans leurs canaux"""
    return 5 if 'Cranial nerves' in SG.get(i, []) else 11

def lisse(P, r, vir=9, marge=1):
    """ligne sans zigzag : lissage, puis encore là où le virage est plus serré que ce que le nerf peut faire (bouts fixes)"""
    n = len(P)
    if n < 5: return P
    def g(Q, s):
        a, b = Q[0], Q[-1]; e = np.vstack([2 * a - Q[1:4 * int(s) + 2][::-1], Q, 2 * b - Q[-4 * int(s) - 2:-1][::-1]]) ; m = len(Q[1:4 * int(s) + 2]); return gaussian_filter1d(e, s, axis=0)[m:m + n]
    s0 = min(1.8, n / 8); Q = g(P, s0); angle = np.zeros(n)
    for _ in range(90):
        k = min(3, (n - 1) // 2); T = Q[2 * k:] - Q[k:-k]; U = Q[k:-k] - Q[:-2 * k]; c = np.clip((T * U).sum(1) / np.maximum(np.linalg.norm(T, axis=1) * np.linalg.norm(U, axis=1), 1e-9), -1, 1)
        ray = (np.linalg.norm(U, axis=1) + np.linalg.norm(T, axis=1)) / 2 / np.maximum(np.arccos(c), 1e-6); mal = np.zeros(n); mal[k:-k] = ray < np.maximum(3 * r[k:-k] if vir > 5 else 2.6 * r[k:-k], vir)
        if not mal.any(): break
        w = np.clip(gaussian_filter1d(mal, 5) * 3, 0, 1); angle = np.maximum(angle, w); w = w[:, None]; Q = Q * (1 - w) + g(Q, min(4, n / 6)) * w
    # jamais loin du trajet corrigé ; un peu plus de liberté là où il faisait un angle
    v = Q - P; d = np.linalg.norm(v, axis=1); m = marge * (np.maximum(1 if vir > 5 else .8, .4 * r) + (1.4 if vir > 5 else .9) * gaussian_filter1d(angle, 4)); return P + v * np.minimum(1, m / np.maximum(d, 1e-9))[:, None] if (d > m).any() else Q

def calibre(d, L):
    n = len(d); m = min(n // 2 * 2 - 1, 41); d = median_filter(d, max(m, 3), mode='nearest'); return gaussian_filter1d(d, min(8, n / 5), mode='nearest') / 2

def principal(dossier, sortie=ROOT + '/data/tubes.json'):
    B = Geo(dossier); L = []; ids = [i for i in choisis() if i in B.m and len(B.m[i][1])]
    plus = []
    for i in ids:
        P, R, nb, comp, noeud = B.squelette(i)
        if len(P) < 2: continue
        Vs = B.m[i][1] * 1e3
        E = np.array([(a, b) for a in range(len(P)) for b in nb[a] if a < b]).reshape(-1, 2)
        D = diametres(*B.m[i][1:3], P, E, P) * 1e3 if len(E) else R * 2e3; ok = D > .15; D[~ok] = np.median(D[ok]) if ok.any() else 1; deb = len(L)
        for ch, par, a in chaines(P * 1e3, R * 1e3, nb, comp):
            q = P[ch] * 1e3; d = D[ch]
            for e in (0, -1):  # le squelette s'arrête avant le bout du tube
                if e == 0 and par is not None or len(nb[ch[e]]) != 1: continue
                u = q[e] - q[1 if e == 0 else -2]; u /= max(np.linalg.norm(u), 1e-9); w = Vs[noeud == ch[e]]
                if not len(w): continue
                x = q[e] + u * np.clip(((w - q[e]) @ u).max(), 0, 6); q, d = (np.vstack([x, q]), np.r_[d[0], d]) if e == 0 else (np.vstack([q, x]), np.r_[d, d[-1]])
            Q, r = pas(q, d); s = long(Q)[-1]
            if s < 2.5: L.append(None); continue
            bouts = [(Q, r)] if base(i) in UN_SEUL else couper(Q, r)
            for n, (q, u) in enumerate(bouts):
                u = calibre(u, len(u)); (L if n == 0 else plus).append(dict(id=i, P=lisse(q, u, virage(i)), r=u, par=(None if par is None else deb + par) if n == 0 else None, bout=[None, None]))
        for k in np.where(np.bincount(comp) == 1)[0]:  # un morceau si court que le squelette n'y met qu'un point
            w = Vs[np.isin(noeud, np.where(comp == k)[0])]
            if len(w) < 6: continue
            o = w.mean(0); t = np.linalg.svd(w - o, full_matrices=False)[2][0]; x = (w - o) @ t
            if np.ptp(x) < 4: continue
            q, u = pas(np.array([o + t * x.min(), o + t * x.max()]), np.full(2, max(float(D[comp == k][0]) if ok[comp == k].any() else 1, .8))); plus.append(dict(id=i, P=q, r=u / 2, par=None, bout=[None, None]))
        # une branche dont le parent a été jeté devient libre
        for c in L[deb:]:
            if c and c['par'] is not None and L[c['par']] is None: c['par'] = None
    L += plus
    M = []
    for i in sorted(set(ajoutes(False)[2])):
      if i not in B.m: print('ajout absent', i); continue
      for q, u in axes(i, B):
        M.append(dict(id=i, P=lisse(q, u, 6, .3), r=u, par=None, bout=[None, None]))
    # voisins fixes : les faisceaux ajoutés du plexus
    Fp, Fr, Fi = ajoutes()
    raccorder(L, Fp + [c['P'] for c in M], Fr + [c['r'] for c in M], Fi + [c['id'] for c in M]); jonction(L); poser(L, M, Fp, Fr); decrocher(L); finir(L); prolonger(L, B); A = attaches(L, Fp); dessous(L, B); plaquer(L, B); recoller(L, A, Fp); separer(L, Fp, Fr); repousser(L, B, dossier); separer(L, Fp, Fr, 4); repousser(L, B, dossier, ('skeletal',)); recoller(L, A, Fp); deplier(L); recoller(L, A, Fp); decrocher(L)
    # un bout que rien ne touche plus est un bout libre
    C = [c for c in L if c]; X = [c['P'] for c in C] + Fp; T = cKDTree(np.vstack(X)); ra = np.concatenate([c['r'] for c in C] + Fr); qui = np.concatenate([np.full(len(x), n) for n, x in enumerate(X)]); n = 0
    for a, c in enumerate(C):
        for e in (0, 1):
            p = c['P'][-1 if e else 0]
            if c['bout'][e] and not any(qui[j] != a and np.linalg.norm(X[qui[j]][j - np.searchsorted(qui, qui[j])] - p) < ra[j] + .8 for j in T.query_ball_point(p, 7)): c['bout'][e] = None; n += 1
    print(n, 'bouts rendus libres')
    J = {}
    for c in L:
        if not c: continue
        P, r = c['P'], c['r'].copy(); n = len(P); s = long(P); Lg = s[-1]
        if Lg < 2: continue
        if Lg < 8 and c['bout'] == [None, None]: print('miette ôtée', c['id'], P[0].round(), round(Lg, 1)); continue
        for e in (0, 1):
            if c['bout'][e] is None:  # bout libre : le nerf s'affine
                d = s if e == 0 else Lg - s; f = min(30, .35 * Lg); r *= .4 + .6 * np.clip(d / f, 0, 1) ** .7
        r = np.maximum(r, .22); k = points(P, r); J.setdefault(c['id'], []).append([round(float(v), 2) for a in k for v in (*P[a], r[a])])
    for k, v in ganglions(L, B).items(): J[k] = v
    from retouches import retoucher; retoucher(J, B)
    from coucher import tous; tous(J, B)
    with open(sortie, 'w', encoding='utf8', newline='\n') as f: f.write('{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in J.items()) + '\n}\n')
    print(len(J), 'nerfs', sum(map(len, J.values())), 'tubes', os.path.getsize(sortie) // 1024, 'Ko'); return L

def points(P, r):
    """les points qu'il faut garder : écart de 0,08 mm au plus, 10 mm entre deux"""
    K = {0, len(P) - 1}; pile = [(0, len(P) - 1)]
    while pile:
        a, b = pile.pop()
        if b - a < 2: continue
        t = P[b] - P[a]; l = max(np.linalg.norm(t), 1e-9); q = P[a + 1:b] - P[a]; u = np.clip(q @ t / l / l, 0, 1); d = np.linalg.norm(q - u[:, None] * t, axis=1); m = int(d.argmax())
        k = a + 1 + m if d[m] > .25 else (a + b) // 2 if b - a > 10 else None
        if k: K.add(k); pile += [(a, k), (k, b)]
    K = sorted(K); o = [K[0]]
    for k in K[1:]:
        if k - o[-1] >= 2 or k == K[-1]: o.append(k)
    if len(o) > 2 and o[-1] - o[-2] < 2: o.pop(-2)
    return o

def tirer(c, e, but, sur=None):
    """amène le bout e de la chaîne sur `but`, le déplacement s'éteignant plus loin"""
    P = c['P']; s = long(P); d = s if e == 0 else s[-1] - s; v = but - P[-e if e else 0] if e == 0 else but - P[-1]; f = max(6 * np.linalg.norm(v), 12); f = min(f, s[-1] * (.95 if c['bout'][1 - e] is None else .8))
    w = np.clip(1 - d / f, 0, 1); w = w * w * (3 - 2 * w); c['P'] = P + w[:, None] * v

def sortir(c, e, j, pts, ra, tg, qui):
    """la branche quitte le tronc en biais, dans son sens : elle part de sa ligne centrale, un peu en amont, et n'est pas plus grosse que lui"""
    P = c['P']; n = min(len(P) - 1, 10); v = (P[n] - P[0]) if e == 0 else (P[-1 - n] - P[-1]); t = tg[j]; pas_ = 1 if v @ t < 0 else -1; k = j; f = 0
    while f < 2.2 * ra[j] and 0 <= k + pas_ < len(pts) and qui[k + pas_] == qui[j]: f += np.linalg.norm(pts[k + pas_] - pts[k]); k += pas_
    tirer(c, e, pts[k]); s = long(c['P']); d = s if e == 0 else s[-1] - s; m = .88 * ra[k]
    c['r'] = np.minimum(c['r'], m + (np.maximum(c['r'], m) - m) * np.clip(d / 25, 0, 1))

def raccorder(L, Fp, Fr, Fi, jeu=3.0):
    """chaque bout proche d'un autre nerf le rejoint : bout à bout s'il le continue, sinon sur sa ligne centrale"""
    C = [k for k, c in enumerate(L) if c]
    # 0. sur un nerf ajouté (faisceaux du plexus), qui ne bouge pas
    pts = np.vstack(Fp); ra = np.concatenate(Fr); qui = np.concatenate([np.full(len(x), n) for n, x in enumerate(Fp)]); tg = np.vstack([np.gradient(x, axis=0) for x in Fp]); T = cKDTree(pts)
    for k in C:
        for e in (0, 1):
            c = L[k]; p = c['P'][-1 if e else 0]
            if e == 0 and c['par'] is not None: continue
            V = np.array([j for j in T.query_ball_point(p, 8) if parents(c['id'], Fi[qui[j]])], int)
            if not len(V): continue
            j = V[(np.linalg.norm(pts[V] - p, axis=1) - ra[V]).argmin()]
            # un tronc plus en amont garde son bout, que le nerf ajouté prolonge
            if np.linalg.norm(pts[j] - p) - ra[j] < c['r'][-1 if e else 0] + 1.8: sortir(c, e, j, pts, ra, tg, qui); c['bout'][e] = 'cote'
    # 1. bout à bout : groupes de bouts voisins
    B = [(k, e) for k in C for e in (0, 1) if not L[k]['bout'][e] and not (e == 0 and L[k]['par'] is not None)]; X = np.array([L[k]['P'][-1 if e else 0] for k, e in B]); rr = np.array([L[k]['r'][-1 if e else 0] for k, e in B]); T = cKDTree(X); pere = list(range(len(B)))
    def rac(a):
        while pere[a] != a: a = pere[a]
        return a
    def dehors(a):
        P = L[B[a][0]]['P']; n = min(8, len(P) - 1); v = P[0] - P[n] if B[a][1] == 0 else P[-1] - P[-1 - n]; return v / max(np.linalg.norm(v), 1e-9)
    O = [dehors(a) for a in range(len(B))]; memb = {a: [a] for a in range(len(B))}
    for d, a, b in sorted((np.linalg.norm(X[a] - X[b]), a, b) for a, b in T.query_pairs(9)):
        i, j = L[B[a][0]]['id'], L[B[b][0]]['id']; x, y = rac(a), rac(b)
        if x == y or (X[a][0] > 0) != (X[b][0] > 0) or d > rr[a] + rr[b] + jeu or not parents(i, j): continue
        if d > .6 and O[a] @ O[b] > -.2: continue  # deux racines parallèles restent séparées
        m = memb[x] + memb[y]
        if len({B[q][0] for q in m}) < len(m) or max(np.linalg.norm(X[p] - X[q]) for p in m for q in m) > max(7, 2.5 * rr[m].max()): continue
        pere[x] = y; memb[y] = m
    gr = {}
    for a in range(len(B)): gr.setdefault(rac(a), []).append(a)
    for g in gr.values():
        if len(g) < 2: continue
        w = rr[g] ** 2; m = (X[g] * w[:, None]).sum(0) / w.sum(); R = rr[g].max()
        for a in g: k, e = B[a]; tirer(L[k], e, m); L[k]['bout'][e] = 'nerf'
        if len(g) == 2:  # même calibre des deux côtés du raccord
            q = [L[B[a][0]] for a in g]; r = (rr[g[0]] + rr[g[1]]) / 2
            for a in g:
                k, e = B[a]; c = L[k]; s = long(c['P']); d = s if e == 0 else s[-1] - s; c['r'] = c['r'] + (r - rr[a]) * np.clip(1 - d / 20, 0, 1) ** 2
        else:  # le plus gros se réduit à l'approche de ses branches : pas de marche
            t = sorted(rr[g])[-2] * 1.15
            for a in g:
                if rr[a] > t: k, e = B[a]; c = L[k]; s = long(c['P']); d = s if e == 0 else s[-1] - s; c['r'] = c['r'] + (t - rr[a]) * np.clip(1 - d / min(25, s[-1]), 0, 1) ** 2
    # 2. sur le côté d'un autre
    for tour in (0, 1):  # au second tour, les branches suivent leur tronc, qui a bougé
        X = [L[k]['P'] for k in C] + Fp; pts = np.vstack(X); ra = np.concatenate([L[k]['r'] for k in C] + Fr); qui = np.concatenate([np.full(len(x), C[n] if n < len(C) else -1 - n) for n, x in enumerate(X)]); tg = np.vstack([np.gradient(x, axis=0) for x in X]); T = cKDTree(pts)
        for k in C:
            c = L[k]
            for e in (0, 1):
                p = c['P'][-1 if e else 0]; r = c['r'][-1 if e else 0]; prop = e == 0 and c['par'] is not None
                if prop and c['bout'][e] and tour == 0: continue
                if prop: V = np.where(qui == c['par'])[0]; j = V[np.linalg.norm(pts[V] - p, axis=1).argmin()]; sortir(c, e, j, pts, ra, tg, qui); c['bout'][e] = 'tronc'; continue
                if c['bout'][e] or tour: continue
                V = [j for j in T.query_ball_point(p, 10) if qui[j] != k and (pts[j, 0] > 0) == (p[0] > 0) and parents(c['id'], L[qui[j]]['id'] if qui[j] >= 0 else Fi[-1 - qui[j] - len(C)])]
                if not V: continue
                V = np.array(V); d = np.linalg.norm(pts[V] - p, axis=1) - ra[V]; j = V[d.argmin()]
                n = min(8, len(c['P']) - 1); u = p - c['P'][n if e == 0 else -1 - n]; w = pts[j] - p
                if d.min() > .3 and u @ w < -.2 * np.linalg.norm(u) * np.linalg.norm(w): continue
                if d.min() < r + jeu * .8: sortir(c, e, j, pts, ra, tg, qui); c['bout'][e] = 'cote'
    # 3. le raccord ne doit pas faire un coude : le tronc et sa suite sont lissés comme un seul nerf
    for g in gr.values():
        if len(g) < 2: continue
        m0 = L[B[g[0]][0]]['P'][-1 if B[g[0]][1] else 0].copy(); best = None
        for x in range(len(g)):
            for y in range(x):
                a, b = g[x], g[y]
                if B[a][0] == B[b][0]: continue
                u = dehors(a) @ dehors(b)
                if u < .2 and (best is None or min(rr[a], rr[b]) * (1 - u) > best[0]): best = (min(rr[a], rr[b]) * (1 - u), a, b)
        if not best: continue
        (k, e), (l, f) = B[best[1]], B[best[2]]; p, q = L[k], L[l]; A = p['P'] if e else p['P'][::-1]; Z = q['P'][::-1] if f else q['P']; ra_ = p['r'] if e else p['r'][::-1]; rz = q['r'][::-1] if f else q['r']
        N = lisse(np.vstack([A, Z[1:]]), np.r_[ra_, rz[1:]], max(virage(p['id']), virage(q['id'])) if parents(p['id'], q['id']) else 5, .35); n = len(A)
        A, Z = N[:n], N[n - 1:]; p['P'] = A.copy() if e else A[::-1].copy(); q['P'] = Z[::-1].copy() if f else Z.copy()
        for a in g:
            if a not in best[1:]: k, e = B[a]; tirer(L[k], e, N[n - 1])
    for k in C: c = L[k]; c['P'] = lisse(c['P'], c['r'], virage(c['id']), .35)

def jonction(L):
    """C5 et C6 s'unissent au départ même du tronc supérieur"""
    for t in L:
        if not t or base(t['id']) != 'Superior trunk of brachial plexus': continue
        e = 0 if abs(t['P'][0, 0]) < abs(t['P'][-1, 0]) else 1; but = t['P'][-1 if e else 0].copy(); n = 0
        for c in L:
            if c and base(c['id']) in ('Roots of brachial plexus', 'Suprascapular nerve') and c['id'][-1] == t['id'][-1]:
                for f in (0, 1):
                    if np.linalg.norm(c['P'][-1 if f else 0] - but) < 8: tirer(c, f, but); c['bout'][f] = 'nerf'; n += 1
        t['bout'][e] = 'nerf'; print('  jonction', t['id'], n, 'nerfs')

def poser(L, M, Fp, Fr):
    """les nerfs dessinés à la main gardent leur tracé : leurs bouts suivent seulement le nerf qu'ils touchaient, s'il a bougé"""
    for c in M:
        X = [x['P'] for x in L if x] + [x['P'] for x in M if x is not c] + Fp; ra = np.concatenate([x['r'] for x in L if x] + [x['r'] for x in M if x is not c] + Fr); Q = np.vstack(X); T = cKDTree(Q)
        for e in (0, 1):
            p = c['P'][-1 if e else 0]; V = np.array(T.query_ball_point(p, 8 if e == 0 else 3), int)
            if not len(V): continue
            d = np.linalg.norm(Q[V] - p, axis=1) - ra[V]; j = V[d.argmin()]
            if d.min() < (4 if e == 0 else .6): tirer(c, e, Q[j]); c['bout'][e] = 'cote'; k = np.minimum(c['r'], .88 * ra[j]); s = long(c['P']); w = np.clip((s[-1] - s if e else s) / 20, 0, 1); c['r'] = k * (1 - w) + c['r'] * w
    L += M

def rayons(P):
    """rayon de courbure le long d'une ligne"""
    k = min(2, (len(P) - 1) // 2)
    if k < 1: return np.full(1, 1e9)
    T = P[2 * k:] - P[k:-k]; U = P[k:-k] - P[:-2 * k]; a = np.linalg.norm(T, axis=1); b = np.linalg.norm(U, axis=1)
    return (a + b) / 2 / np.maximum(np.arccos(np.clip((T * U).sum(1) / np.maximum(a * b, 1e-9), -1, 1)), 1e-6)

def decrocher(L):
    """un bout tiré vers son raccord ne doit pas se replier en crochet : on le redessine d'une seule courbe"""
    n = 0
    for c in L:
        if not c or len(c['P']) < 6: continue
        for e in (0, 1):
            P = c['P'][::-1] if e else c['P']; R = c['r'][::-1] if e else c['r']; s = long(P); z = int(np.searchsorted(s, min(18, s[-1] / 2)))
            seuil = 1.3 * R[:z + 1].max() + .4
            if z < 3 or rayons(P[:z + 3]).min() >= seuil: continue
            best = None
            for m in range(3, max(4, min(len(P) - 2, int(np.searchsorted(s, min(30, .7 * s[-1])))))):
                t = P[min(m + 3, len(P) - 1)] - P[m]; t /= max(np.linalg.norm(t), 1e-9); D = np.linalg.norm(P[m] - P[0]); a, b = P[0], P[m]; h = b - t * D / 3; g = a + (h - a) / 2; u = np.linspace(0, 1, m + 1)[:, None]
                N = (1 - u) ** 3 * a + 3 * (1 - u) ** 2 * u * g + 3 * (1 - u) * u ** 2 * h + u ** 3 * b; Q = np.vstack([N, P[m + 1:]]); q = rayons(Q[:max(m, z) + 4]).min()
                if best is None or q > best[0]: best = (q, Q)
                if q >= seuil: break
            if best and best[0] > rayons(P[:z + 3]).min(): c['P'] = best[1][::-1] if e else best[1]; n += 1
    print(n, 'bouts redressés')

def finir(L):
    """un tronc qui se termine en branches se réduit à leur calibre : pas de marche"""
    C = [c for c in L if c]; X = np.array([c['P'][-1 if e else 0] for c in C for e in (0, 1)]); R = np.array([c['r'][-1 if e else 0] for c in C for e in (0, 1)]); T = cKDTree(X)
    for n, c in enumerate(C):
        for e in (0, 1):
            p = X[2 * n + e]; r = R[2 * n + e]; V = [j for j in T.query_ball_point(p, max(3.5 * r, 4)) if j // 2 != n and C[j // 2]['bout'][j % 2] and parents(c['id'], C[j // 2]['id'])]
            if c['bout'][e] and not V: continue
            # une plus grosse au même endroit : c'est elle le tronc
            if not V or max(R[V]) >= r / 1.15: continue
            t = 1.15 * max(R[V]); s = long(c['P']); d = s if e == 0 else s[-1] - s; c['r'] = c['r'] + (t - r) * np.clip(1 - d / min(28, s[-1]), 0, 1) ** 1.5; c['bout'][e] = c['bout'][e] or 'fourche'

# nerfs couchés sur un muscle ou un os : (nerf, plans, écart jusqu'auquel on les y ramène, mm)
COUCHES = [('Long thoracic nerve', ['Serratus anterior'], 9), ('Superior subscapular nerve', ['Subscapularis'], 5), ('Inferior subscapular nerve', ['Subscapularis', 'Teres major'], 5),
  ('Thoracodorsal nerve', ['Subscapularis', 'Teres major', 'Latissimus dorsi'], 6), ('Genitofemoral nerve', ['Psoas major'], 5), ('Suprascapular nerve', ['Scapula'], 5), ('Radial nerve', ['Humerus'], 3),
  ('Superior lateral brachial cutaneous nerve', ['Clavicular part of deltoid', 'Acromial part of deltoid', 'Scapular spinal part of deltoid'], 6), ('Nerve to mylohyoid muscle', ['Mandible'], 4),
  ('Phrenic nerve', ['Scalenus anterior'], 4),
  ('Lateral sural cutaneous nerve', ['Lateral head of gastrocnemius'], 6), ('Sural communicating branch of common fibular nerve', ['Lateral head of gastrocnemius'], 5)]

def plan(B, noms, cote, P):
    """distance signée (mm) et direction du plus proche des plans nommés"""
    M = [i for i in B.m if (i.endswith('.' + cote) or i[-2:-1] != '.') and any(i.startswith(n) for n in noms)]; assert M, noms
    D = [B.proche(i, P / 1e3)[:2] for i in M]; d = np.array([x[0] for x in D]) * 1e3; k = d.argmin(0); return d[k, np.arange(len(P))], np.array([D[k[a]][1][a] for a in range(len(P))])

def plaquer(L, B):
    """un nerf qui court sur un muscle le touche : ni dedans, ni au-dessus"""
    for nom, noms, loin in COUCHES:
        for c in L:
            if not c or base(c['id']) != nom: continue
            P = c['P']; r = c['r']; d, g = plan(B, noms, c['id'][-1], P); w = gaussian_filter1d((np.abs(d - r) < loin).astype(float), 3)
            for t in range(8):
                D = g * ((r + .15 - d) * w)[:, None]; P = P + (gaussian_filter1d(D, 2.5, axis=0, mode='nearest') if t < 6 else gaussian_filter1d(D * (d < r + .15)[:, None], 1.2, axis=0, mode='nearest'))
                if t in (2, 4): P = lisse(P, r, virage(c['id']), .5)
                d, g = plan(B, noms, c['id'][-1], P)
            c['P'] = P; k = w > .5
            if k.any(): print('  couché', c['id'], 'écart médian %.1f, 9 points sur 10 sous %.1f, pire %.1f / %.1f' % (np.median(d[k] - r[k]), np.percentile(d[k] - r[k], 90), (d - r)[k].max(), (d - r)[k].min()))

def deplier(L):
    """les étapes précédentes ont pu plier un tube : on rouvre seulement ces plis"""
    n = 0
    for c in L:
        if not c or len(c['P']) < 8: continue
        for t in range(8):
            if rayons(c['P']).min() >= 1.6 * c['r'].max() + .8: break
            c['P'] = lisse(c['P'], c['r'], 6, 1 if t < 3 else 2.5); n += 1
    print(n, 'plis rouverts')

def enveloppe(e, P, large):
    """un décalage qui s'installe et s'éteint en douceur : pas de bosse"""
    d = long(P); x = np.abs(P[:, 0]); g = np.where(x[None] > x[:, None], min(large, 9), large)  # vers l'épaule, il rejoint vite sa place
    return (np.abs(e)[:, None] * np.exp(-((d[:, None] - d[None]) / g) ** 2)).max(0) * (1 if e.max() >= -e.min() else -1)

def dessous(L, B):
    """au cou, qui est sous quoi : le plexus passe sous le trapèze et le platysma ; les nerfs cutanés percent le platysma une seule fois, puis restent dessus"""
    for c in L:
        if not c: continue
        n = base(c['id']); cote = c['id'][-1]; P = c['P']; sg = 1 if cote == 'l' else -1; cut = n in ('Supraclavicular nerves', 'Transverse cervical nerve')
        if famille(c['id']) != 'Brachial plexus' and not cut: continue
        for m in ['Platysma.' + cote] if cut else ['Ascending part of trapezius muscle.' + cote, 'Platysma.' + cote]:
            b = B.boite[m]; K = np.where((P / 1e3 > b[0] - .006).all(1) & (P / 1e3 < b[1] + .006).all(1) & (P[:, 1] > 1405))[0]
            if not len(K): continue
            # vers la peau, depuis l'axe du cou
            u = np.stack([P[K, 0] - sg * 12, np.full(len(K), 25.), P[K, 2] + 12], 1); u /= np.linalg.norm(u, axis=1, keepdims=True); x = np.arange(-15, 15.1, .5)
            D = B.proche(m, ((P[K][:, None] + x[None, :, None] * u[:, None]) / 1e3).reshape(-1, 3))[0].reshape(len(K), -1) * 1e3
            dehors = P[K, 1] < 1430 if n == 'Supraclavicular nerves' else np.full(len(K), n == 'Transverse cervical nerve' and P[:, 2].min() > 20); e = np.zeros(len(P))
            for a, k in enumerate(K):
                q = np.where(D[a] < .1)[0]; h = c['r'][k] + .3
                if not len(q): continue
                j = q[np.abs(x[q]).argmin()]; lo = hi = j  # la nappe la plus proche
                while lo - 1 in q: lo -= 1
                while hi + 1 in q: hi += 1
                if dehors[a]:
                    z = [i for i in range(hi, len(x)) if D[a, i] > h]
                    if z and x[z[0]] > 0: e[k] = x[z[0]]
                else:
                    z = [i for i in range(lo, -1, -1) if D[a, i] > h]
                    if z and x[z[0]] < 0: e[k] = x[z[0]]
            if np.abs(e).max() < .3: continue
            U = np.zeros_like(P); U[K] = u; U[:K[0]] = u[0]; U[K[-1]:] = u[-1]; v = (enveloppe(np.maximum(e, 0), P, 6 if cut else 32) - enveloppe(np.maximum(-e, 0), P, 6 if cut else 32))[:, None]
            P = c['P'] = lisse(P + gaussian_filter1d(U * v, 2, axis=0, mode='nearest'), c['r'], 8, .5); print('  ', 'sur' if dehors.all() else 'sous', m, c['id'], '%.1f / %.1f mm' % (e.min(), e.max()))

def prolonger(L, B):
    """le thoracique long du modèle s'arrête à mi-hauteur : il descend jusqu'aux digitations basses du dentelé"""
    for c in L:
        if not c or base(c['id']) != 'Long thoracic nerve' or c['P'][:, 1].min() > 1260: continue
        P = c['P']; e = -1 if P[-1, 1] < P[0, 1] else 0
        if e == 0: P = P[::-1]; c['r'] = c['r'][::-1]; c['bout'] = c['bout'][::-1]
        # il suit la face externe du muscle, un point par millimètre de descente
        m = 'Serratus anterior muscle.' + c['id'][-1]; sg = 1 if c['id'][-1] == 'l' else -1; r = c['r'][-1]; x = np.arange(165, 100, -.25); Y = np.arange(P[-1, 1] - 1, 1168, -1); Z = np.linspace(P[-1, 2], -36, len(Y)); X = []
        for y, z in zip(Y, Z): k = np.where(B.proche(m, np.stack([sg * x, np.full(len(x), y), np.full(len(x), z)], 1) / 1e3)[0] * 1e3 < r + .15)[0]; X.append(x[k[0]] if len(k) else np.nan)
        X = np.array(X); k = np.isfinite(X); X = gaussian_filter1d(np.interp(np.arange(len(X)), np.where(k)[0], X[k]), 2, mode='nearest')
        Q, u = pas(np.vstack([P, np.stack([sg * X, Y, Z], 1)]), np.r_[c['r'], np.linspace(r, .3, len(Y))]); print('  prolongé', c['id'], '%.0f mm' % len(Y)); c['P'] = lisse(Q, u, 11, .4); c['r'] = u

def attaches(L, Fp):
    """où tient chaque bout : (nerf, bout, porteur, point du porteur) ; un porteur négatif est un nerf fixe"""
    C = [k for k, c in enumerate(L) if c]; X = [L[k]['P'] for k in C] + Fp; Q = np.vstack(X); q = np.concatenate([np.full(len(x), C[n] if n < len(C) else -1 - (n - len(C))) for n, x in enumerate(X)]); o = np.concatenate([np.arange(len(x)) for x in X]); T = cKDTree(Q); A = []
    for k in C:
        for e in (0, 1):
            if not L[k]['bout'][e] or ' trunk of brachial' in L[k]['id']: continue  # les troncs du plexus mènent, racines et divisions suivent
            p = L[k]['P'][-1 if e else 0]; V = [j for j in T.query_ball_point(p, 1.2) if q[j] != k]
            if V: j = min(V, key=lambda j: np.linalg.norm(Q[j] - p) - 2 * (q[j] >= 0 and ' trunk of brachial' in L[q[j]]['id'])); A.append((k, e, int(q[j]), int(o[j])))
    return A

def recoller(L, A, Fp):
    """les bouts suivent leur porteur, qui a bougé"""
    for _ in range(3):
        for k, e, j, n in A:
            but = L[j]['P'][min(n, len(L[j]['P']) - 1)] if j >= 0 else Fp[-1 - j][n]; p = L[k]['P'][-1 if e else 0]
            if np.linalg.norm(but - p) > .02: tirer(L[k], e, but)

def ganglions(L, B):
    """les ganglions de la chaîne sympathique : des renflements fusiformes enfilés sur elle, au même endroit que ceux du modèle"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    S = {}
    for cote in 'lr':
        i = 'Ganglia of sympathetic trunk.' + cote; V = B.m[i][1] * 1e3; I = B.m[i][2].reshape(-1, 3); u, v = np.unique(V.round(3), axis=0, return_inverse=True); F = v.reshape(-1)[I]
        n, c = connected_components(coo_matrix((np.ones(2 * len(F)), (F[:, :2].T.ravel(), F[:, 1:].T.ravel())), (len(u), len(u)))); t = max((x for x in L if x and x['id'] == 'Sympathetic trunk.' + cote), key=lambda x: len(x['P'])); P = t['P']; K = cKDTree(P); s = long(P)
        a = sorted({int(K.query(u[c == k].mean(0))[1]) for k in range(n)}); S[i] = []
        for m, k in enumerate(a):
            haut = P[k, 1] > 1495; h = 11 if haut else 4.2; v = [abs(s[k] - s[x]) for x in a if x != k]; h = min(h, .48 * min(v)); R = 2.7 if haut else 1.9
            x = np.linspace(max(0, s[k] - h), min(s[-1], s[k] + h), 9); y = np.sqrt(np.clip(1 - ((x - s[k]) / h) ** 2, 0, 1)); w = np.stack([np.interp(x, s, P[:, j]) for j in range(3)], 1); r = np.maximum(R * y, .8 * np.interp(x, s, t['r']))
            S[i].append([round(float(z), 2) for q, b in zip(w, r) for z in (*q, b)])
    return S

def ecarter(B, L, quoi, tours=6):
    """un tube neuf n'entre pas dans un os ou un vaisseau où l'ancien n'entrait pas"""
    O = [i for i, v in B.m.items() if v[0]['sys'] in quoi and i in B.boite]; lo = np.array([B.boite[i][0] for i in O]); hi = np.array([B.boite[i][1] for i in O]); S = []
    for c in L:
        S.append(None)
        P = c['P'] / 1e3; r = c['r'] / 1e3; V = np.where(((lo - .004 < P.max(0)) & (hi + .004 > P.min(0))).all(1))[0]
        if not len(V): continue
        A = B.squelette(c['id'])[0]; K = cKDTree(A); bouge = False; s = long(c['P']); w = np.clip(np.minimum(s if c['bout'][0] else 1e9, s[-1] - s if c['bout'][1] else 1e9) / 6, 0, 1); w = np.broadcast_to(w, len(P))
        X = []
        for v in V:
            i = O[v]; q = np.where(((P > lo[v] - .003) & (P < hi[v] + .003)).all(1))[0]
            if not len(q): continue
            os_ = B.sys(i) == 'skeletal'; but = np.maximum(.35 * r[q], .0004) if os_ else .75 * r[q]; d = B.proche(i, P[q])[0]
            if (d > but + .003).all(): continue
            X.append((i, q, np.minimum(but, B.proche(i, A[K.query(P[q])[1]])[0] + .0002)))
        # tous les voisins à la fois : entre deux muscles, le nerf se pose au milieu au lieu d'être renvoyé de l'un dans l'autre
        for _ in range(2 * tours):
            D = np.zeros_like(P); N = np.zeros(len(P))
            for i, q, but in X:
                d, g, _x = B.proche(i, P[q]); m = np.clip(but - d, 0, .0015); D[q] += g * m[:, None]; N[q] += m > 0
            D /= np.maximum(N, 1)[:, None]
            if np.abs(D).max(initial=0) < .00015: break
            f = gaussian_filter1d(D, 3, axis=0); k = np.abs(D).max() / max(np.abs(f).max(), 1e-9); P = P + f * min(k, 2) * w[:, None]; bouge = True
        if bouge: S[-1] = P * 1e3
    return S

def _ouvrier(dossier): global _B; _B = Geo(dossier)
def _lot(a): return ecarter(_B, *a)

def separer(L, Fp, Fr, tours=10):
    """deux nerfs différents ne passent pas l'un dans l'autre : le plus fin contourne l'autre, sauf près de leur raccord"""
    C = [c for c in L if c]; X = [c['P'] for c in C]; w = []; dep = [x.copy() for x in X]
    for c in C: s = long(c['P']); w.append(np.clip((np.minimum(s if c['bout'][0] else 1e9, s[-1] - s if c['bout'][1] else 1e9) - 3) / 7, 0, 1) * np.ones(len(s)))
    q = np.concatenate([np.full(len(x), n) for n, x in enumerate(X + Fp)]); R = np.concatenate([c['r'] for c in C] + list(Fr)); W = np.concatenate(w + [np.clip((np.minimum(long(x), long(x)[-1] - long(x)) - 3) / 7, 0, 1) for x in Fp]); deb = np.r_[0, np.cumsum([len(x) for x in X])]; M = np.concatenate([np.full(len(c['P']), c['r'].mean()) for c in C] + [np.full(len(x), 9.) for x in Fp])
    for t in range(tours):
        Q = np.vstack(X + Fp); K = cKDTree(Q).query_pairs(2 * min(R.max(), 3.5), output_type='ndarray'); a, b = K.T; k = q[a] != q[b]; a, b = a[k], b[k]; v = Q[a] - Q[b]; d = np.linalg.norm(v, axis=1); jeu = R[a] + R[b] + .1 - d; k = (jeu > 0) & (d > .05); a, b, v, d, jeu = a[k], b[k], v[k], d[k], jeu[k]
        fin = M[a] <= M[b]; i = np.where(fin, a, b); D = np.zeros((len(Q), 3)); G = np.zeros(len(Q)); u = v / d[:, None] * np.where(fin, 1, -1)[:, None]; jeu = jeu * np.minimum(W[a], W[b]) * (i < deb[-1]); np.maximum.at(G, i, jeu); np.add.at(D, i, u * jeu[:, None]); D *= (np.minimum(G, 1) / np.maximum(np.linalg.norm(D, axis=1), 1e-9))[:, None]
        if t == 0: print('  points où deux nerfs se pénètrent : %d' % (G > .3).sum(), end='')
        for n in range(len(X)): X[n] = X[n] + gaussian_filter1d(D[deb[n]:deb[n + 1]], 3, axis=0) * 1.6 * w[n][:, None]
    print(' -> %d' % (G > .3).sum())
    for c, x in zip(C, X): c['P'] = x

def repousser(L, B, dossier, quoi=('skeletal', 'arteries', 'veins', 'muscular')):
    """trois processus, pas plus : le PC de travail a 8 coeurs et sert en même temps"""
    from multiprocessing import Pool
    C = sorted((c for c in L if c), key=lambda c: -len(c['P'])); lots = [C[k::24] for k in range(24)]; n = 0
    with Pool(3, _ouvrier, (dossier,)) as p:
        for lot, S in zip(lots, p.imap(_lot, [(x, quoi) for x in lots])):
            for c, P in zip(lot, S):
                if P is not None: c['P'] = P; n += 1
    print(n, 'tubes écartés de', ', '.join(quoi))

if __name__ == '__main__':
    L = principal(sys.argv[1]); C = [c for c in L if c]
    print('bouts :', {b: sum(x == b for c in C for x in c['bout']) for b in ('nerf', 'cote', 'tronc', None)})
