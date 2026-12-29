"""Règles des muscles : lecture (regles/<région>.json) et mesure de chaque type. Format et liste des types : outils/muscles/LISEZMOI.md.
Distances des fichiers en millimètres ; toute coordonnée est lue en x positif (côté gauche), le côté droit est retourné."""
import glob, json, os
import numpy as np
from scipy.spatial import cKDTree
from corps import AX, ICI, ROOT, AUTRES, MU

liste = lambda a: a if isinstance(a, list) else [a]
# Seuils communs. Ils viennent de la précision du modèle (0,6 à 2 mm par voxel, muscles modelés jointifs), jamais des scores obtenus.
PROF, PART, MAXI = .001, 3., .003  # au plus 3 % de la surface à plus de 1 mm dans un voisin, et jamais plus de 3 mm
ATTACHE = 2.   # mm entre le muscle et le relief où il s'attache
MIN = {'cote': .9, 'longe': .9, 'loin': 1., 'sur': .9, 'sous': .9, 'entre': .8}
TYPES = set(MIN) | {'etendue', 'bout', 'passe', 'insere'}

def charger(region=None):
    J = {}
    for f in sorted(glob.glob(os.path.join(ICI, 'regles', '*.json'))):
        r = os.path.basename(f)[:-5]
        if region and r not in region.split(','): continue
        for k, v in json.load(open(f, encoding='utf8')).items():
            if k[0] == '_': continue
            if k in J: raise ValueError(f'{k} est dans deux régions : {J[k]["region"]} et {r}')
            J[k] = {**v, 'region': r}
    return J

_idx = None
def index():
    global _idx
    if _idx is None:
        _idx = json.load(open(os.path.join(ROOT, 'data/index.json'), encoding='utf8'))
    return _idx

class Contexte:
    """un côté du corps"""
    def __init__(s, G, cote='l'): s.G = G; s.c = cote; s.sg = np.array([1 if cote == 'l' else -1, 1, 1.]); s.mem = {}; s.os = {}
    def id(s, n): return s.G.id(n, s.c)
    def ids(s, n): return [s.id(x) for x in liste(n)]
    def axe(s, k):
        """« ant », « ant+med », ou [x, y, z]"""
        if not isinstance(k, str): v = np.array(k, float)
        else: v = sum(AX[x] for x in k.split('+'))
        return v / np.linalg.norm(v)
    def pts(s, noms):
        """points, aires, normales des structures, en x positif"""
        L = [s.G.points(i) for i in s.ids(noms)]; return np.vstack([l[0] for l in L]) * s.sg, np.concatenate([l[1] for l in L]), np.vstack([l[2] for l in L]) * s.sg
    def reperes(s, nom, dans=None):
        """positions (projetées sur leur os) des repères de data/index.json portant ce nom, de ce côté ou médians"""
        I = index(); P = []
        for n, t, x, y, z in (l[:5] for l in I['landmarks']):
            if I['names'][n][0] != nom: continue
            st = I['structs'][t][0]
            if st not in s.G.m or (dans and st != s.id(dans)): continue
            p = np.array([x, y, z], float) * s.sg
            if p[0] < -.002: continue
            Q = s.G.points(st)[0] * s.sg; P.append(Q[np.linalg.norm(Q - p, axis=1).argmin()])
        if not P: raise ValueError(f'repère absent : {nom}' + (f' ({dans})' if dans else ''))
        return np.array(P)
    def point(s, r):
        """{"bord": [structure, direction]} ; {"centre": structure} ; {"entre": [r1, r2, part]} ; {"repere": nom, "dans": os} ; {"xyz": [mm]}"""
        k = json.dumps(r, sort_keys=True)
        if k in s.mem: return s.mem[k]
        if 'bord' in r: V = s.pts(r['bord'][0])[0]; h = V @ s.axe(r['bord'][1]); q = V[h > h.max() - .0015].mean(0)
        elif 'centre' in r: V, a, _ = s.pts(r['centre']); q = (V * a[:, None]).sum(0) / a.sum()
        elif 'entre' in r: a, b = s.point(r['entre'][0]), s.point(r['entre'][1]); q = a + (r['entre'][2] if len(r['entre']) > 2 else .5) * (b - a)
        elif 'repere' in r: q = s.reperes(r['repere'], r.get('dans')).mean(0)
        elif 'xyz' in r: q = np.array(r['xyz'], float) / 1e3
        else: raise ValueError('repère illisible : ' + k)
        s.mem[k] = q; return q
    def part(s, os_, P, k=None):
        """position le long d'un os : 0 à son bout proximal (haut, arrière du pied, dedans pour un os transversal), 1 au bout distal ; k : le long de k, 0 au bord k"""
        V = s.pts(os_)[0]
        if k: h = V @ s.axe(k); return (h.max() - P @ s.axe(k)) / max(np.ptp(h), 1e-9)
        lo, hi = V.min(0), V.max(0); a = int(np.argmax(hi - lo)); t = (P[:, a] - lo[a]) / (hi[a] - lo[a]); return 1 - t if a == 1 else t
    def garder(s, conds, P, N=None, sur=None):
        """points qui remplissent toutes les conditions (fenêtre ou zone)"""
        m = np.ones(len(P), bool)
        if not conds: return m
        for c in ([conds] if isinstance(conds, dict) or isinstance(conds[0], str) else conds):
            if isinstance(c, dict):
                if 'pres' in c: m &= cKDTree(s.pts(c['pres'])[0]).query(P)[0] <= c.get('d', 10) / 1e3
                elif 'niv' in c: y = s.pts(c['niv'])[0][:, 1]; e = c.get('m', 0) / 1e3; m &= (P[:, 1] >= y.min() + e) & (P[:, 1] <= y.max() - e)
                elif 'dela' in c: m &= (P - s.point(c['dela'])) @ s.axe(c['vers']) >= 0
                elif 'soi' in c: raise ValueError('« soi » : utiliser une part d\'os')
                else: raise ValueError('condition illisible : ' + json.dumps(c))
            elif c[0] == 'f': f = s.part(sur, P); m &= (f >= c[1]) & (f <= c[2])
            elif c[0] == 'face': m &= N @ s.axe(c[1]) >= np.cos(np.radians(c[2] if len(c) > 2 else 70))
            elif c[0] == 'pres': q = s.reperes(c[1], sur) if isinstance(c[1], str) else s.point(c[1])[None]; m &= cKDTree(q).query(P)[0] <= c[2] / 1e3
            elif c[0] in AX or '+' in c[0]: f = s.part(sur, P, c[0]); m &= (f >= c[1]) & (f <= c[2])
            else: f = s.part(c[0], P, c[3] if len(c) > 3 else None); m &= (f >= c[1]) & (f <= c[2])  # [os, f0, f1(, direction)]
        return m
    def zone(s, a, conds):
        """points de la surface de a (os ou autre) dans la zone"""
        k = json.dumps([a, conds]); 
        if k not in s.os:
            P, w, N = s.pts(a); m = s.garder(conds, P, N, a)
            if not m.any(): raise ValueError('zone vide : ' + k)
            s.os[k] = (P[m], w[m], N[m])
        return s.os[k]

def texte_part(ok, m): return '%d %% (il faut %d)' % (round(100 * ok), round(100 * m))

def tranches(P, a, axe, pas, Q=None):
    h = P @ axe; k = np.floor(h / pas).astype(int); return k if Q is None else (k, np.floor(Q @ axe / pas).astype(int))

def fusions(X, f):
    """{muscle uni à celui-ci : fenêtre où il l'est, None pour toute sa longueur}"""
    return {X.id(x if isinstance(x, str) else x['avec']): None if isinstance(x, str) else x.get('ou') for x in f.get('fusion', [])}

def M_lat(P): return P[:, 0].min() > -.004

def mesure(X, M, r):
    """(tient, texte) d'une règle pour le muscle M (nom sans côté)"""
    t = r['t']; P, a, N = X.pts(M)
    if t not in TYPES: raise ValueError('type inconnu : ' + t)
    if t == 'etendue':
        f = X.part(r['sur'], P, r.get('k')); o = np.argsort(f); c = np.cumsum(a[o]) / a.sum(); f0, f1 = f[o][np.searchsorted(c, .003)], f[o][min(np.searchsorted(c, .997), len(f) - 1)]; ok = True
        if 'debut' in r: ok &= r['debut'][0] <= f0 <= r['debut'][1]
        if 'fin' in r: ok &= r['fin'][0] <= f1 <= r['fin'][1]
        return bool(ok), 'de %.3f à %.3f (voulu : %s)' % (f0, f1, ', '.join('%s %s' % (k, r[k]) for k in ('debut', 'fin') if k in r))
    w = X.garder(r.get('ou'), P, N)
    if w.sum() < 3: return False, 'aucun point du muscle dans la fenêtre'
    P, a, N = P[w], a[w], N[w]
    if t == 'bout':
        h = P @ X.axe(r['vers']); T = P[h > h.max() - .002]; d = np.median(cKDTree(X.zone(r['a'], r.get('zone'))[0]).query(T)[0]) * 1e3
        return bool(d <= r.get('d', 5)), 'bout à %.1f mm (max %g)' % (d, r.get('d', 5))
    if t == 'passe':
        q = X.zone(r['par']['os'], r['par'].get('zone'))[0] if 'os' in r['par'] else X.point(r['par'])[None]; d = cKDTree(q).query(P)[0].min() * 1e3
        return bool(d <= r.get('d', 5)), 'passe à %.1f mm (max %g)' % (d, r.get('d', 5))
    if t == 'insere':
        q, b, _ = X.zone(r['a'], r.get('zone')); d = cKDTree(P).query(q)[0] <= r.get('d', 4) / 1e3; c = float(b[d].sum() / b.sum()); m = r.get('min', .5)
        return c >= m, 'couvre ' + texte_part(c, m) + ' de la zone'
    A = r['avec']
    if t in ('sur', 'sous'):
        u = X.axe(r['k']); e = np.linalg.svd(u[None])[2][1:]; pas = .003; Q = X.pts(A)[0]
        # structure médiane (mandibule, larynx…) : seule sa moitié du côté mesuré compte, sinon son milieu tombe dans le plan sagittal
        if all(i[-2:] not in ('.l', '.r') and i + '.l' not in X.G.m for i in X.ids(A)) and M_lat(P): Q = Q[Q[:, 0] > -.001]
        def prof(P):
            g = np.floor(P @ e.T / pas).astype(int); h = P @ u; k, i = np.unique(g, axis=0, return_inverse=True); i = i.ravel(); hi = np.full(len(k), -9.); lo = np.full(len(k), 9.); np.maximum.at(hi, i, h); np.minimum.at(lo, i, h)
            return {tuple(c): (x + y) / 2 for c, x, y in zip(k, lo, hi)}
        # de chaque côté, seule la nappe la plus proche de l'autre compte : le reste de A, loin derrière, ne change rien
        p, q = prof(P), prof(Q); C = [c for c in p if c in q]
        if len(C) < 5: return False, 'pas de recouvrement (%d cases)' % len(C)
        d = np.array([p[c] - q[c] for c in C]) * (1 if t == 'sur' else -1); m = r.get('min', MIN[t]); ok = float((d > 0).mean())
        return ok >= m, texte_part(ok, m) + ' du recouvrement, écart médian %.1f mm, %d cases' % (np.median(d) * 1e3, len(C))
    ax = X.axe(r.get('axe', 'sup')); pas = r.get('pas', 5) / 1e3; k = tranches(P, a, ax, pas); m = r.get('min', MIN[t])
    c = {i: (P[k == i] * a[k == i, None]).sum(0) / a[k == i].sum() for i in np.unique(k)}; plat = lambda v: v - ax * (v @ ax)
    if t == 'entre':
        S = []
        for n in A:
            Q, b, _ = X.pts(n); kq = tranches(Q, b, ax, pas); S.append({i: (Q[kq == i] * b[kq == i, None]).sum(0) / b[kq == i].sum() for i in c if (kq == i).any()})
        L = [i for i in c if i in S[0] and i in S[1]]
        if not L: return False, 'jamais au même niveau'
        v = np.array([np.dot(plat(S[0][i] - c[i]), plat(S[1][i] - c[i])) / max(np.linalg.norm(plat(S[0][i] - c[i])) * np.linalg.norm(plat(S[1][i] - c[i])), 1e-9) for i in L]); ok = float((v < 0).mean())
        return ok >= m, texte_part(ok, m) + ' des tranches (%d)' % len(L)
    Q, b, _ = X.pts(A); kq = tranches(Q, b, ax, pas)
    if t in ('longe', 'loin'):
        T = cKDTree(Q); d = np.array([T.query(P[k == i])[0].min() for i in c]) * 1e3; ok = float(((d <= r.get('d', 5)) if t == 'longe' else (d >= r['d'])).mean())
        return ok >= m, texte_part(ok, m) + ' des tranches (%d), de %.1f à %.1f mm' % (len(c), d.min(), d.max())
    L = [i for i in c if (kq == i).any()]  # cote
    if not L: return False, 'jamais au même niveau'
    u = X.axe(r['k']); T = cKDTree(Q) if 'd' in r else None; ok = []; s_ = []
    for i in L:
        v = c[i] - (Q[kq == i] * b[kq == i, None]).sum(0) / b[kq == i].sum(); v = plat(v); s_.append(v @ u * 1e3); g = v @ u >= r.get('cos', .5) * np.linalg.norm(v)
        ok.append(g and (T is None or T.query(P[k == i])[0].min() <= r['d'] / 1e3))
    ok = float(np.mean(ok)); return ok >= m, texte_part(ok, m) + ' des tranches (%d), décalage de %.1f à %.1f mm' % (len(L), min(s_), max(s_))

def attache(X, M, o):
    """distance du muscle à la zone où il s'attache, en mm"""
    P = X.pts(M)[0]; A = X.zone(o['a'], o.get('zone'))[0]; d = cKDTree(P).query(A)[0].min() * 1e3; D = o.get('d', ATTACHE)
    return bool(d <= D), 'à %.1f mm (max %g)' % (d, D)
