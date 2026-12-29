"""Retouche locale des nerfs, à partir de leur tracé actuel : écarte un nerf d'un vaisseau, d'un muscle, d'un os ou d'un autre nerf là où il y
entre, sans refaire le reste (corriger.py, lui, repart du modèle). À passer quand un voisin a bougé.

    python outils/nerfs/retoucher.py DOSSIER [--nerf "Vagus nerve (X);Accessory nerve (XI)"] [--cote lr] [--max 9] [--essai]

DOSSIER : extraction faite avec "?avant-nerfs" (LISEZMOI.md). Sans --nerf : tous ceux dont l'audit signale un contact. Une retouche n'est
gardée que si l'audit de ce nerf gagne une règle, ou perd un quart de ses points en contact, sans perdre aucune règle ni
plier le nerf de plus de 8° nulle part ; puis tous ensemble : celles
qui font perdre une règle à un voisin sont rendues. Écrit data/nerfs.json et deplacements/, ou les tubes de P3_NERFS (calculs.js). --essai : n'écrit rien."""
import argparse, hashlib, json, os, pickle, re, sys, time
import geo
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
from geo import Geo, ICI, ROOT
from audit import Ligne, appliquer, attaches, auditer
import regles as RG

JSON = os.path.join(ROOT, 'data/nerfs.json'); CALC = os.path.join(ROOT, 'calculs.js'); CONTACT = ('os', 'muscle', 'vaisseau', 'nerf')

def etat(res): return {(r['regle'], r['src'], r['txt'], k): r for k, r in enumerate(res)}
def points(res): return sum(int(m[1]) for r in res if r['regle'] in CONTACT and (m := re.match(r'(\d+)/', r['mesure'])))
def tenues(res):
    N = {}
    for r in res: N.setdefault((r['regle'], r['txt']), []).append(r['ok'])
    return N
def compare(a, b):
    """-> (règles gagnées, perdues)"""
    A, B = tenues(a), tenues(b); return sum(max(sum(B.get(k, [])) - sum(A.get(k, [])), 0) for k in A | B), [k[1][:60] for k in A if sum(B.get(k, [])) < sum(A[k])]

def champ_ligne(P, E, d):
    """-> f(V) : le déplacement d (par nœud) au point de la ligne le plus proche de chaque sommet"""
    k = np.maximum(np.ceil(np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1) / 3e-4).astype(int), 1); e = np.repeat(np.arange(len(E)), k); t = ((np.concatenate([np.arange(q) for q in k]) + .5) / k[e])[:, None]
    Q = P[E[e, 0]] * (1 - t) + P[E[e, 1]] * t; D = d[E[e, 0]] * (1 - t) + d[E[e, 1]] * t; K = cKDTree(Q); return lambda V: D[K.query(V)[1]]

class Obstacles:
    def __init__(s, G, i, r, X, L, nerfs, vaiss, solides, A, marge):
        s.G = G; s.L = []; P = L.P; lo, hi = G.boite[i]; lo, hi = lo - marge, hi + marge; tr = r.get('traverse', []); ex = {j for t in tr if t != '*' for j in X.ids(t)}; pres = np.zeros(len(P), bool)
        for b, j, d in A: pres |= np.linalg.norm(P - P[b], axis=1) < .012
        s.fixe = {b for b, _, _ in A} | set(L.bouts); s.tenus = set()
        for q, S in (('solide', solides), ('vaisseau', vaiss), ('nerf', nerfs)):
            for j in S:
                if j == i or j in ex or (G.boite[j][0] > hi).any() or (G.boite[j][1] < lo).any(): continue
                m = np.ones(len(P), bool); cible = np.zeros(len(P))
                if q == 'solide':
                    if G.sys(j) == 'skeletal': cible += np.minimum(L.R * .6, 8e-4) + 2e-4
                    elif '*' in tr: continue
                    else: cible += -RG.PROF + 3e-4
                elif q == 'vaisseau': cible += np.minimum(L.R * .5, 6e-4) + 1e-4
                else:
                    m &= ~pres; Lj = Ligne(G, j)
                    for b, _, _ in attaches(G, Lj, [i]): v = np.linalg.norm(P - Lj.P[b], axis=1); m &= v > .012; s.fixe.add(int(v.argmin()))
                    cible += 1e-4
                s.L.append((q, j, m, cible))
    def manques(s, x):
        """[(nœuds, vecteur qui les sort, combien il manque)] à la position x"""
        out = []
        for q, j, m, cible in s.L:
            a, b = s.G.boite[j]; k = np.where(m & ((x > a - .002) & (x < b + .002)).all(1))[0]
            if not len(k): continue
            if q == 'solide': C = s.G.champ(j); d = C(x[k]); g = None
            else: d, g, _ = s.G.proche(j, x[k])
            h = cible[k] - d; z = h > 0
            if z.any(): out.append((k[z], C.grad(x[k[z]]) if g is None else g[z], h[z]))
        return out

class Regles:
    """où chaque règle du nerf demande d'aller, dans la fenêtre qu'elle avait au départ"""
    def __init__(s, X, r, L):
        s.X = X; s.R = L.R; s.g = []; s.p = []; F = np.linalg.norm
        for g in r.get('regles', []):
            try:
                w = np.where(X.fenetre(g.get('ou'), L.P, L.f))[0]
                if not len(w): continue
                if g['t'] == 'passe': q = X.point(g['par']); k = w[F(L.P[w] - q, axis=1).argmin()]; s.p.append((int(k), q, g.get('d', 8) / 1e3 * .6))
                else: s.g.append((g, w))
            except KeyError: pass
    def cibles(s, x, tout=True):
        """tout : toutes les règles ; sinon les seuls points de passage (autour d'un carrefour, les autres tirent trop)"""
        out = []
        for g, w in s.g if tout else ():
            T = RG.cible(s.X, g, x[w], s.R[w]); k = np.isfinite(T).all(1)
            if k.any(): v = T[k] - x[w[k]]; l = np.linalg.norm(v, axis=1, keepdims=True); out.append((w[k], v * np.minimum(1, .002 / np.maximum(l, 1e-9)), 1.5))
        for k, q, d in s.p:
            v = q - x[k]; l = np.linalg.norm(v)
            if l > d: out.append((np.array([k]), (v * (l - d) / l)[None], 15.))
        return out

def resoudre(P, E, O, germe, raid, maxi, RR, tout, tours=45):
    """déplacement lisse le long du nerf, bouts et attaches fixes, qui sort des obstacles"""
    n = len(P); h = np.maximum(np.linalg.norm(P[E[:, 0]] - P[E[:, 1]], axis=1) * 1e3, .4); W = coo_matrix((np.r_[1 / h, 1 / h], (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (n, n)).tocsr(); g = np.asarray(W.sum(1)).ravel()
    lap = diags(2 / np.maximum(g, 1e-9)) @ (diags(g) - W); Q = raid * (lap.T @ lap) + .4 * (diags(g) - W); f = np.full(n, .02); f[list(O.fixe)] = 200; d = germe.copy()
    for t in range(tours):
        w = f.copy(); b = np.zeros((n, 3))
        if t % 3 == 0: C = RR.cibles(P + d, tout); d0 = d.copy()
        for k, v, p in C: np.add.at(b, k, p * (d0[k] + v)); np.add.at(w, k, p)
        for k, v, m in O.manques(P + d): b[k] += 12 * (d[k] + v * np.minimum(m, .0012)[:, None]); w[k] += 12
        y = splu((Q + diags(w)).tocsc()).solve(b); d += (y - d) * (.7 if t < tours * .6 else .4); l = np.linalg.norm(d, axis=1, keepdims=True); d *= np.minimum(1, maxi / np.maximum(l, 1e-9))
    return d, sum(float(m.sum()) for _, _, m in O.manques(P + d)) * 1e3

def chaines(L):
    """le tronc, puis le chemin de chaque bout jusqu'au tronc, en points régulièrement espacés : [(nœuds a, b, part t)]"""
    pere = {}
    for o in [L.o] + L.bouts:  # un nerf peut être en plusieurs morceaux
        if o in pere: continue
        pere[o] = None; pile = [o]
        while pile:
            a = pile.pop()
            for b in L.nb[a]:
                if b not in pere: pere[b] = a; pile.append(b)
    for k in L.bouts:
        c = [k]
        while pere[c[-1]] is not None: c.append(pere[c[-1]])
        c = np.array(c); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(L.P[c], axis=0), axis=1))] if len(c) > 1 else np.zeros(1)
        if s[-1] > .012: x = np.linspace(0, s[-1], int(s[-1] / .002) + 1); i = np.clip(np.searchsorted(s, x, 'right') - 1, 0, len(c) - 2); yield c[i], c[i + 1], ((x - s[i]) / np.maximum(s[i + 1] - s[i], 1e-9))[:, None]
def courbure(CH, P):
    """angle (degrés) entre les 6 mm d'avant et les 6 mm d'après, le long de chaque chemin"""
    out = [np.zeros(1)]
    for a, b, t in CH:
        Q = P[a] * (1 - t) + P[b] * t
        if len(Q) > 6: u, v = RG.unit(Q[3:-3] - Q[:-6]), RG.unit(Q[6:] - Q[3:-3]); out.append(np.degrees(np.arccos(np.clip((u * v).sum(1), -1, 1))))
    return np.concatenate(out)

def germes(P, O, maxi):
    """départs : aucun, puis chaque zone de contact poussée d'un côté ou de l'autre (un nerf qui croise l'axe d'une veine serait tiré des deux)"""
    out = [np.zeros_like(P)]; M = O.manques(P)
    if not M: return out
    pire = max(M, key=lambda m: m[2].sum()); k = pire[0]; c = P[k].mean(0); u = np.linalg.svd(P[k] - c)[2][0] if len(k) > 2 else np.array([0, 1., 0]); a = np.cross(u, [1, 0, 0]); a = np.cross(u, [0, 0, 1]) if np.linalg.norm(a) < .3 else a; a /= np.linalg.norm(a); b = np.cross(u, a)
    f = np.exp(-(np.maximum(np.linalg.norm(P[:, None] - P[k][None], axis=2).min(1), 0) / .012) ** 2)
    for q in np.arange(8) * np.pi / 4: out.append(f[:, None] * (np.cos(q) * a + np.sin(q) * b) * min(.0045, maxi))
    return out

COURS = {}
def un(arg):
    """un nerf, un côté -> sa retouche, ou None ; gardée dans DOSSIER/retouches, pour reprendre une passe interrompue"""
    dossier, N, c, n, maxi, cle = arg; garde = os.path.join(dossier, 'retouches', cle, re.sub(r'\W+', '_', n) + '.' + c + '.pkl')
    if os.path.exists(garde): return pickle.load(open(garde, 'rb'))
    if 'G' not in COURS: COURS['G'] = Geo(dossier); appliquer(COURS['G'], N)
    out = chercher(COURS['G'], c, n, maxi); os.makedirs(os.path.dirname(garde), exist_ok=True); geo.ecrire(garde, lambda t: pickle.dump(out, open(t, 'wb'))); return out

def chercher(G, c, n, maxi):
    J = RG.charger(); X = RG.Contexte(G, c)
    nerfs = [i for i, v in G.m.items() if v[0]['sys'] == 'nervous' and i in G.boite and RG.est_nerf(i)]; vaiss = [i for i, v in G.m.items() if v[0]['sys'] in ('arteries', 'veins') and i in G.boite]; solides = [i for i in G.m if RG.est_plein(G, i)]
    t0 = time.time(); r = RG.pour(J, c)[n]; i = X.id(n); seul = {n: J[n]}; juge = lambda: auditer(G, c, seul, nerfs); av = juge()
    if not any(not q['ok'] and q['regle'] in CONTACT for q in av): return None
    L = Ligne(G, i)
    if not len(L.E): return None  # réduit à un point
    O = Obstacles(G, i, r, X, L, nerfs, vaiss, solides, attaches(G, L, nerfs), maxi); RR = Regles(X, r, L); V0 = G.m[i][1]; b0 = G.boite[i]
    CH = list(chaines(L)); K0 = courbure(CH, L.P); plus = lambda d: float((courbure(CH, L.P + d) - np.maximum(K0, 12)).max())
    S = germes(L.P, O, maxi); S = S if len(L.P) < 150 else S[:1]; best = None; p0 = points(av)
    for tout in (True, False):
        E = []
        for g in S:
            for raid in (30., 200.) if not g.any() else (60.,): d, m = resoudre(L.P, L.E, O, g, raid, maxi, RR, tout); E.append((m + .25 * float(np.abs(d).max()) * 1e3 + plus(d), len(E), d))
        E = [e for e in E if plus(e[2]) <= 8]  # une retouche ne plie pas le nerf
        for _, _, d in sorted(E, key=lambda e: e[:2])[:4]:
            G.m[i][1] = V0 + champ_ligne(L.P, L.E, d)(V0); G.boite[i] = (G.m[i][1].min(0), G.m[i][1].max(0)); G.oublie(i); ap = juge(); gagne, perdu = compare(av, ap); p = points(ap)
            if not perdu and (gagne or p <= .75 * p0) and (best is None or (gagne, -p) > best[:2]): best = (gagne, -p, d)
    G.m[i][1] = V0; G.boite[i] = b0; G.oublie(i)
    print('%-60s %s' % (n + ' ' + c, 'rien' if best is None else '+%d règle(s), %d -> %d points, %.1f mm' % (best[0], p0, -best[1], np.linalg.norm(best[2], axis=1).max() * 1e3)), '%.0f s' % (time.time() - t0), flush=True)
    return (n, c, i, L.P, L.E, best[2]) if best else None

def tubes(s):
    i = s.index('var P3_NERFS = {'); return i, s.index('\n};', i)

def deux_cotes(s, n):
    """un tube écrit une fois pour les deux côtés, « "nerf": [...] », devient « "nerf": { l: [...], r: [...] } » : une retouche n'en change qu'un"""
    a, b = tubes(s); a = s.find('\n  "%s": [' % n, a, b)
    if a < 0: return s
    a = s.index('[', a); k = a; p = 0
    while True:
        p += (s[k] == '[') - (s[k] == ']'); k += 1
        if not p: break
    nl = '\r\n' if '\r\n' in s else '\n'; t = s[a:k]; return s[:a] + '{' + nl + '    l: ' + t + ',' + nl + '    r: ' + t + ',' + nl + '  }' + s[k:]

def poser(R, N):
    """retouches -> data/nerfs.json (N, modifié) et texte de calculs.js"""
    s = open(CALC, encoding='utf8', newline='').read()
    for n, c, i, P, E, d in R:
        f = champ_ligne(P, E, d); sg = np.array([1 if c == 'l' else -1, 1, 1.]); k = n + '.' + c
        if k in N or n in N:
            v = np.array(N[k if k in N else n], float).reshape(-1, 6) / 1e4; v[:, 3:] += f((v[:, :3] + v[:, 3:]) * sg) * sg
            if k not in N: N[n + ('.r' if c == 'l' else '.l')] = N.pop(n)
            N[k] = [float(z) if z % 1 else int(z) for z in np.round(v * 1e4, 1).ravel()]; continue
        s = deux_cotes(s, n); a, b = tubes(s); a = s.index('\n  "%s": {' % n, a); fin = s.index('\n  }', a); a = s.index('    %s: [' % c, a); assert a < fin < b, n; z = s.find('\n    r: [', a) if c == 'l' else -1; z = z if 0 < z < fin else fin
        def pt(m):
            q = [float(x) for x in m[1].split(',')]; p = np.array(q[:3]) * sg; p = (p + f(p[None])[0]) * sg; return '[' + ', '.join(['%.4f' % x for x in p] + ['%.5f' % x for x in q[3:]]) + ']'
        s = s[:a] + re.sub(r'\[(-?\d+\.\d+(?:, -?\d+\.\d+){2,3})\]', pt, s[a:z]) + s[z:]
    return s

def tout(arg): d, N, c, J, R = arg; G = Geo(d); appliquer(G, N); bouge(G, R); return [r for r in auditer(G, c, J, [i for i, v in G.m.items() if v[0]['sys'] == 'nervous' and i in G.boite and RG.est_nerf(i)])]
def bouge(G, R):
    for n, c, i, P, E, d in R: G.m[i][1] = G.m[i][1] + champ_ligne(P, E, d)(G.m[i][1]); G.boite[i] = (G.m[i][1].min(0), G.m[i][1].max(0)); G.oublie(i)

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('dossier'); a.add_argument('--nerf'); a.add_argument('--cote', default='lr'); a.add_argument('--max', type=float, default=9); a.add_argument('--essai', action='store_true'); o = a.parse_args(); sys.stdout.reconfigure(encoding='utf8')
    N = json.load(open(JSON, encoding='utf8')); J = RG.charger(); regions = sorted({v['region'] for v in J.values()}); par = lambda R: [(o.dossier, N, c, {k: v for k, v in J.items() if v['region'] == q}, R) for q in regions for c in 'lr']
    G = Geo(o.dossier); la = lambda n, c: any(k in G.m for k in (n + '.' + c, n + ' muscle.' + c))
    with ProcessPoolExecutor(3) as X:
        avant = [r for L in X.map(tout, par([])) for r in L]; faux = sorted({(r['nerf'], r['cote']) for r in avant if not r['ok'] and r['regle'] in CONTACT and la(r['nerf'], r['cote'])})
        if o.nerf: faux = [k for k in faux if k[0] in o.nerf.split(';')]
        cle = hashlib.sha1(b''.join(open(p, 'rb').read() for p in (JSON, CALC, __file__)) + str(o.max).encode()).hexdigest()[:10]
        faux = [k for k in faux if k[1] in o.cote]; print(len(faux), 'nerfs à retoucher', flush=True)
        R = [r for r in X.map(un, [(o.dossier, N, c, n, o.max / 1e3, cle) for n, c in faux]) if r]
        for tour in range(4):
            apres = [r for L in X.map(tout, par(R)) for r in L]; g = {}
            for S, w in ((avant, 0), (apres, 1)):
                for r in S: g.setdefault((r['nerf'], r['cote']), ([], []))[w].append(r)
            mal = {k: compare(*v)[1] for k, v in g.items()}; mal = {k: v for k, v in mal.items() if v}; print('ensemble : %d règles tenues -> %d ; perdues : %s' % (sum(r['ok'] for r in avant), sum(r['ok'] for r in apres), mal), flush=True)
            if not mal: break
            # rendues : la retouche du nerf qui perd, sinon celles de ses voisins les plus proches
            jete = {k for k in mal if any(r[:2] == k for r in R)}
            for n, c in set(mal) - jete:
                p = Ligne(G, G.id(n, c)).P; jete |= {r[:2] for r in R if r[1] == c and cKDTree(r[3]).query(p)[0].min() < .015}
            if not jete: break
            R = [r for r in R if r[:2] not in jete]; print('rendues :', sorted(jete), flush=True)
    if not o.essai:
        s = poser(R, N); geo.ecrire(JSON, lambda t: open(t, 'w', encoding='utf8').write('{' + ',\n'.join(json.dumps(k) + ':' + json.dumps(N[k], separators=(',', ':')) for k in sorted(N)) + '}\n')); open(CALC, 'w', encoding='utf8', newline='').write(s)
        D = os.path.join(ICI, 'deplacements')
        for f in os.listdir(D) if os.path.isdir(D) else []: os.remove(os.path.join(D, f))  # copie de travail, refaite depuis data/nerfs.json par corriger.py
        print(len(R), 'retouches écrites')
