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

def ajoutes():
    P = []; R = []; I = []
    for a in json.load(open(ROOT + '/data/ajouts.json', encoding='utf8'))['ajouts']:
        if a['couche'] != 'nervous': continue
        for g in {'m': [1], 'g': [1], 'd': [1]}.get(a.get('cote'), [1, -1]):
            d = a.get('droite') or {}; formes = d['formes'] if g < 0 and 'formes' in d else a['formes']
            for k, f in enumerate(formes):
                if 'tube' not in f: continue
                q = [list(p[:3]) + [p[3] if len(p) > 3 else f.get('r', 1)] for p in f['tube']]
                if g < 0 and 'formes' not in d:
                    q = [[-p[0], *p[1:]] for p in q]
                    for n, p in enumerate(q): c = d.get('points', {}).get(f'{k}.{n}'); p[:len(c or [])] = c or []
                q = np.array(q, float); a1, b1 = pas(q[:, :3], q[:, 3], .5); P.append(a1); R.append(b1); I.append(a['id'] + ('.l' if g > 0 else '.r'))
    return P, R, I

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
    # voisins fixes : les nerfs ajoutés, déjà des tubes
    Fp, Fr, Fi = ajoutes()
    raccorder(L, Fp, Fr, Fi); decrocher(L); finir(L); repousser(L, B); decrocher(L)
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

def repousser(L, B, tours=6):
    """un tube neuf n'entre pas dans un os ou un vaisseau où l'ancien n'entrait pas"""
    O = [i for i, v in B.m.items() if v[0]['sys'] in ('skeletal', 'arteries', 'veins') and i in B.boite]; lo = np.array([B.boite[i][0] for i in O]); hi = np.array([B.boite[i][1] for i in O]); n = 0
    for c in L:
        if not c: continue
        P = c['P'] / 1e3; r = c['r'] / 1e3; V = np.where(((lo - .004 < P.max(0)) & (hi + .004 > P.min(0))).all(1))[0]
        if not len(V): continue
        A = B.squelette(c['id'])[0]; K = cKDTree(A); bouge = False; s = long(c['P']); w = np.clip(np.minimum(s if c['bout'][0] else 1e9, s[-1] - s if c['bout'][1] else 1e9) / 6, 0, 1); w = np.broadcast_to(w, len(P))
        for v in V:
            i = O[v]; q = np.where(((P > lo[v] - .003) & (P < hi[v] + .003)).all(1))[0]
            if not len(q): continue
            os_ = B.sys(i) == 'skeletal'; av = B.proche(i, A[K.query(P[q])[1]])[0]; but = np.minimum(np.maximum(.35 * r[q], .0004) if os_ else .75 * r[q], av + .0002)
            for _ in range(tours):
                d, g, _x = B.proche(i, P[q]); m = np.clip(but - d, 0, .0015)
                if m.max() < .00015: break
                D = np.zeros_like(P); D[q] = g * m[:, None]; f = gaussian_filter1d(D, 3, axis=0); k = np.abs(D).max() / max(np.abs(f).max(), 1e-9); P = P + f * min(k, 3) * w[:, None]; bouge = True
        if bouge: c['P'] = P * 1e3; n += 1
    print(n, 'tubes écartés des os et des vaisseaux')

if __name__ == '__main__':
    L = principal(sys.argv[1]); C = [c for c in L if c]
    print('bouts :', {b: sum(x == b for c in C for x in c['bout']) for b in ('nerf', 'cote', 'tronc', None)})
