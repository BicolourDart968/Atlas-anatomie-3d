"""Règles des trajets de nerfs : lecture (regles/<région>.json), mesure (audit.py) et cible de correction (corriger.py) de chaque type.
Format et liste des types : outils/nerfs/LISEZMOI.md. Distances des fichiers en millimètres."""
import glob, json, os, re
import numpy as np
from geo import AX, ICI, TUBES

COS = .5       # « du côté k » : à moins de 60° de cette direction
PROF = .001    # un muscle n'est « traversé » qu'à plus de 1 mm sous sa surface : dans le modèle les voisins se recouvrent d'autant
liste = lambda a: a if isinstance(a, list) else [a]

def charger(region=None):
    """{nerf: règle}, avec la région d'où elle vient ; une clé qui commence par _ est un commentaire"""
    J = {}
    for f in sorted(glob.glob(os.path.join(ICI, 'regles', '*.json'))):
        r = os.path.basename(f)[:-5]
        if region and r not in region.split(','): continue
        for k, v in json.load(open(f, encoding='utf8')).items():
            if k[0] == '_': continue
            if k in J: raise ValueError(f'{k} est dans deux régions : {J[k]["region"]} et {r}')
            J[k] = {**v, 'region': r}
    # épaisseurs communes à toutes les régions ; la fiche du nerf l'emporte
    for k, v in json.load(open(os.path.join(ICI, 'calibres.json'), encoding='utf8')).items():
        if k in J: J[k] = {**v, **J[k]}
    return J

def pour(J, c):
    """les fiches telles qu'elles valent pour un côté : règles « seul » de l'autre côté ôtées, champs suivis de _l ou _r mis à la place du champ commun"""
    S = {}
    for n, r in J.items():
        q = {k: v for k, v in r.items() if k[-2:] not in ('_l', '_r')}; q.update({k[:-2]: v for k, v in r.items() if k[-2:] == '_' + c})
        q['regles'] = [g for g in q.get('regles', []) if g.get('seul', c) == c]; S[n] = q
    return S

def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

class Contexte:
    """un côté du corps : résout noms, directions et repères"""
    def __init__(s, G, cote='l'): s.G = G; s.c = cote; s.sg = 1 if cote == 'l' else -1; s.mem = {}
    def id(s, n): return s.G.id(n, s.c)
    def ids(s, n): return [s.id(x) for x in liste(n)]
    def axe(s, k):
        """« ant », « med », ou une somme : « ant+med »"""
        v = sum(np.array(AX[x], float) for x in k.split('+')); v[0] *= s.sg; return v / np.linalg.norm(v)
    def point(s, r):
        """{"bord":[structure, direction]} point extrême ; {"centre":structure(s)} ; {"xyz":[mm, côté gauche]} ; {"entre":[r1, r2, part]}"""
        k = json.dumps(r, sort_keys=True)
        if k in s.mem: return s.mem[k]
        if 'bord' in r: V = np.vstack([s.G.m[i][1] for i in s.ids(r['bord'][0])]); h = V @ s.axe(r['bord'][1]); q = V[h > h.max() - .0015].mean(0)
        elif 'centre' in r: q = np.mean([(s.G.boite[i][0] + s.G.boite[i][1]) / 2 for i in s.ids(r['centre'])], 0)
        elif 'xyz' in r: q = np.array(r['xyz'], float) / 1e3 * [s.sg, 1, 1]
        elif 'entre' in r: a, b = s.point(r['entre'][0]), s.point(r['entre'][1]); q = a + (r['entre'][2] if len(r['entre']) > 2 else .5) * (b - a)
        else: raise ValueError('repère illisible : ' + k)
        s.mem[k] = q; return q
    def fenetre(s, w, P, f):
        """points de P (f : leur position le long du nerf, 0 à l'origine, 1 au bout) dans toutes les conditions de w"""
        m = np.ones(len(P), bool)
        if not w: return m
        for c in ([w] if isinstance(w, dict) or isinstance(w[0], str) else w):
            if isinstance(c, list):  # [os, f0, f1] : part de sa longueur depuis son bout proximal (haut, arrière du pied, dedans)
                lo, hi = s.G.boite[s.id(c[0])]; k = int(np.argmax(hi - lo)); t = (P[:, k] - lo[k]) / (hi[k] - lo[k])
                if k == 1 or (k == 0 and s.sg < 0): t = 1 - t
                m &= (t >= c[1]) & (t <= c[2])
            elif 'soi' in c: m &= (f >= c['soi'][0]) & (f <= c['soi'][1])
            elif 'pres' in c: m &= np.min([s.G.proche(i, P)[0] for i in s.ids(c['pres'])], 0) <= c.get('d', 10) / 1e3
            elif 'niv' in c:
                lo = min(s.G.boite[i][0][1] for i in s.ids(c['niv'])); hi = max(s.G.boite[i][1][1] for i in s.ids(c['niv'])); e = c.get('m', 0) / 1e3; m &= (P[:, 1] >= lo + e) & (P[:, 1] <= hi - e)
            elif 'dela' in c: a = s.axe(c['vers']); m &= (P - s.point(c['dela'])) @ a >= 0  # au-delà du repère, dans la direction « vers »
            else: raise ValueError('fenêtre illisible : ' + json.dumps(c))
        return m
    def plus_proche(s, noms, P):
        D = [s.G.proche(i, P) for i in s.ids(noms)]; k = np.argmin([d[0] for d in D], 0); r = np.arange(len(P)); return tuple(np.stack([d[j] for d in D])[k, r] for j in range(3))
    def rayon(s, M, P, u, R):
        """distance le long de u jusqu'à entrer dans M (inf : pas à moins de R)"""
        T = np.arange(0, R + 1e-9, .001); best = np.full(len(P), np.inf)
        for i in s.ids(M):
            C = s.G.champ(i); X = P[:, None] + T[:, None] * u; d = C(X.reshape(-1, 3)).reshape(len(P), -1) < 0; hit = d.any(1); best[hit] = np.minimum(best[hit], T[d.argmax(1)][hit])
        return best

MIN = {'cote': .9, 'longe': .9, 'loin': 1, 'entre': .8, 'sous': .9, 'sur': .9, 'hors': .97, 'dans': .05, 'frac': .9}

def bons(X, r, P, R):
    """pour chaque point : la règle tient-elle ? (et une mesure en mm)"""
    t = r['t']; A = r.get('avec')
    if t == 'cote': d, e, q = X.plus_proche(A, P); ok = e @ X.axe(r['k']) >= r.get('cos', COS); return ok & (d <= r.get('d', 60) / 1e3), d - R
    if t == 'longe': d = X.plus_proche(A, P)[0] - R; return d <= r.get('d', 5) / 1e3, d
    if t == 'loin': d = X.plus_proche(A, P)[0] - R; return d >= r['d'] / 1e3, d
    if t == 'hors': d = X.plus_proche(A, P)[0]; return d >= -PROF, d
    if t == 'dans': d = X.plus_proche(A, P)[0]; return d < 0, d
    if t == 'entre':
        da, ga, _ = X.plus_proche(A[0], P); db, gb, _ = X.plus_proche(A[1], P); D = r.get('d', 12) / 1e3
        return (da >= -PROF) & (db >= -PROF) & (da <= D) & (db <= D) & (((ga * gb).sum(1) < .5) | (np.minimum(da, db) < PROF)), np.maximum(da, db)
    if t in ('sous', 'sur'):
        u = X.axe(r['k']) * (1 if t == 'sous' else -1); d = X.plus_proche(A, P)[0]; h = X.rayon(A, P + u * 2 * PROF * (d < 0)[:, None], u, r.get('d', 60) / 1e3); return (d >= -PROF) & np.isfinite(h), h
    if t == 'frac':
        a, b = X.point(r['de']), X.point(r['a']); u = b - a
        if 'k' in r: k = X.axe(r['k']); f = (P - a) @ k / (u @ k)
        else: f = (P - a) @ u / (u @ u)
        return (f >= r['f'][0]) & (f <= r['f'][1]), f / 1e3
    raise ValueError('type inconnu : ' + t)

def mesure(X, r, P, R, f):
    """(tient, part, texte) d'une règle sur la ligne centrale d'un nerf"""
    if r['t'] == 'passe':
        q = X.point(r['par']); w = X.fenetre(r.get('ou'), P, f)
        if not w.any(): return False, 0, 'aucun point dans la fenêtre'
        d = np.linalg.norm(P[w] - q, axis=1); i = d.argmin(); c = 'k' not in r or (P[w][i] - q) @ X.axe(r['k']) > 0
        return bool(d[i] <= r.get('d', 8) / 1e3 and c), 1., '%.1f mm%s' % (d[i] * 1e3, '' if c else ', mauvais côté')
    w = X.fenetre(r.get('ou'), P, f); n = int(w.sum())
    if n < 2: return False, 0, 'aucun point dans la fenêtre (n=%d)' % n
    ok, v = bons(X, r, P[w], R[w]); m = r.get('min', MIN[r['t']]); v = v[np.isfinite(v)]
    return bool(ok.mean() >= m), float(ok.mean()), '%d %% (il faut %d), %s de %.1f à %.1f, n=%d' % (100 * ok.mean(), 100 * m, 'part' if r['t'] == 'frac' else 'mm', *((v.min() * 1e3, v.max() * 1e3) if len(v) else (0, 0)), n)

def cible(X, r, P, R):
    """pour chaque point : où aller pour que la règle tienne (nan : rien à faire). Déplacement court, sans glisser le long du nerf."""
    t = r['t']; A = r.get('avec'); T = np.full(P.shape, np.nan); m = R + .0005
    if t == 'cote':
        d, e, q = X.plus_proche(A, P); k = X.axe(r['k']); c = e @ k; rm = r.get('d', 60) / 1e3; i = (c < min(r.get('cos', COS) + .25, .95)) | (d > rm * .9)
        u = unit(e + k * np.maximum(.9 - c, 0)[:, None] * 1.5); L = np.clip(d, m, rm * .8); T[i] = (P - e * d[:, None] + u * L[:, None])[i]
        if X.G.sys(X.ids(A)[0]) in TUBES:  # autour d'un tube : cible sur le bon côté de son axe
            ra = np.linalg.norm(P - q, axis=1) - d; T[i] = (q + u * (ra + L)[:, None])[i]
    elif t == 'longe': d, e, q = X.plus_proche(A, P); D = r.get('d', 5) / 1e3 * .7; i = d - R > D; T[i] = (P - e * (d - R - D)[:, None])[i]
    elif t == 'loin': d, e, q = X.plus_proche(A, P); D = r['d'] / 1e3 * 1.1; i = d - R < D; T[i] = (P + e * (D - d + R)[:, None])[i]
    elif t == 'hors': d, e, q = X.plus_proche(A, P); i = d < m; T[i] = (P + e * (m - d)[:, None])[i]
    elif t == 'dans': d, e, q = X.plus_proche(A, P); i = d > -m; T[i] = (P - e * (d + m + .001)[:, None])[i]
    elif t == 'entre':
        da, ga, qa = X.plus_proche(A[0], P); db, gb, qb = X.plus_proche(A[1], P); far = (ga * gb).sum(1) >= .3
        # à côté des deux : vers leur interstice, par projections alternées
        a, b = qa.copy(), qb.copy()
        for _ in range(4): b = X.plus_proche(A[1], a)[2]; a = X.plus_proche(A[0], b)[2]
        T = np.where((far & (np.minimum(da, db) > PROF))[:, None], (a + b) / 2, P - (ga * da[:, None] + gb * db[:, None]) / 2)
    elif t in ('sous', 'sur'):
        u = X.axe(r['k']) * (1 if t == 'sous' else -1); d, e, q = X.plus_proche(A, P); ins = d < m
        for i in X.ids(A):  # dedans : reculer jusqu'à en sortir
            C = X.G.champ(i); S = P.copy(); g = ins.copy()
            for _ in range(60):
                g = g & (C(S) < m)
                if not g.any(): break
                S[g] -= u * .001
            T[ins] = S[ins]
        h = X.rayon(A, P, u, r.get('d', 60) / 1e3); i = ~ins & ~np.isfinite(h); T[i] = (q - u * m[:, None] - e * .002)[i]
    elif t == 'frac':
        a, b = X.point(r['de']), X.point(r['a']); u = b - a
        if 'k' in r: k = X.axe(r['k']); u = k * (u @ k)
        f = (P - a) @ u / (u @ u); f0, f1 = r['f']; e = .15 * (f1 - f0); g = np.clip(f, f0 + e, f1 - e); i = g != f; T[i] = (P + (g - f)[:, None] * u)[i]
    return T

def est_nerf(i):
    """structures de la couche « nervous » qui sont des nerfs périphériques (le reste : cerveau, moelle, oeil, oreille)"""
    n = re.sub(r'\.[lr]$', '', i); return bool(re.search(r'nerve|plexus|Sympathetic|Chorda tympani|branch(es)? of', n)) and not re.search(r'ucleus|[Cc]horoid|root of spinal', n)

def est_plein(G, i):
    """os et muscles qu'un nerf ne doit pas traverser (les gaines et les bourses sont des enveloppes)"""
    return G.sys(i) in ('skeletal', 'muscular') and i in G.boite and not re.search(r'sheath|[Bb]ursa', i)
