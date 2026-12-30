"""Mesure chaque structure du système nerveux central contre ses fiches (outils/snc/regles/*.json ; format : LISEZMOI.md).
   python -X utf8 outils/snc/audit.py DOSSIER [--region noyaux] [--nom "Thalamus;Pulvinar"] [--tout] [--json sortie.json]
DOSSIER : extraction de outils/hors-os/extraire.mjs. Les champs de distance y sont gardés (sdf-<empreinte>.npz), une fois par forme.
Coordonnées de travail : mm, x vers la gauche, y - 1600, z vers l'avant."""
import sys, os, json, glob, hashlib, argparse
from pathlib import Path
import numpy as np
from scipy.ndimage import distance_transform_edt as edt, map_coordinates, binary_fill_holes
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

ICI = Path(__file__).parent
ARG = argparse.ArgumentParser()
ARG.add_argument('dossier'); ARG.add_argument('--region'); ARG.add_argument('--nom'); ARG.add_argument('--tout', action='store_true'); ARG.add_argument('--json'); ARG.add_argument('--regles', default=str(ICI / 'regles'))
A = ARG.parse_args()
from commun import lire
g = lire(A.dossier)
from hors_os import par

X = json.load(open('data/index.json', encoding='utf8')); N = X['names']; G = X['groups']
AXE = {'lr': 0, 'si': 1, 'ap': 2}
SENS = {'lat': (0, 1), 'med': (0, -1), 'sup': (1, 1), 'inf': (1, -1), 'ant': (2, 1), 'post': (2, -1)}

# ---- Noms : anglais -> identifiants, par côté
IDS = {}
for s in X['structs']:
    if s[0] in g.m: IDS.setdefault(N[s[1]][0], {}).setdefault({0: 'm', 1: 'l', 2: 'r'}[s[2]], []).append(s[0])
def descend(k, but):
    while k >= 0:
        if N[G[k][0]][0] == but: return True
        k = G[k][1]
    return False
def groupe(nom): return sorted({N[s[1]][0] for s in X['structs'] if descend(s[4], nom)})
GROUPES = {N[x[0]][0] for x in G}
def ids(nom, cote):
    """Identifiants d'un nom (ou d'une liste) du côté demandé ; les médianes valent des deux côtés."""
    if isinstance(nom, list): return [i for n in nom for i in ids(n, cote)]
    if nom.startswith('@'): return ids(nom[1:], 'r' if cote == 'l' else 'l')
    if nom.startswith('groupe:'): return [i for n in groupe(nom[7:]) for i in ids(n, cote)]
    d = IDS.get(nom)
    if d is None: return [i for n in groupe(nom) for i in ids(n, cote)] if nom in GROUPES else []
    return d.get('m', []) + d.get(cote, [])

# Sac dural et arachnoïde spinale : doubles parois, mesurées pleines par « dans ». Voiles : ce qu'ils contiennent n'est pas un chevauchement
# (une fiche de citerne dit elle-même qu'elle est hors du cerveau).
CREUX = {'Spinal dura', 'Spinal arachnoid mater'}; MINCES = CREUX | {'Cranial dura mater', 'Cranial arachnoid mater', 'Liliequist membrane', 'Denticulate ligament.l', 'Denticulate ligament.r'} # plus minces que la grille : mesurées sur leur surface
VOILES = set(X['snc'].get('veils', []))
# ---- Formes : surface, volume et champ de distance signé
class Forme:
    def __init__(s, i):
        s.id = i; s.V = g.V(i) * 1000 - np.array([0, 1600, 0]); s.F = g.F(i); a, b, c = s.V[s.F[:, 0]], s.V[s.F[:, 1]], s.V[s.F[:, 2]]
        ar = np.linalg.norm(np.cross(b - a, c - a), axis=1); s.aire = ar.sum() / 2; s.vol = abs(np.einsum('ij,ij->i', a, np.cross(b, c)).sum()) / 6
        rng = np.random.default_rng(1); k = int(np.clip(s.aire / .6, 400, 40000 if i in MINCES else 4000)); t = rng.choice(len(s.F), k, p=ar / ar.sum()); u = rng.random((k, 2)); u = np.where(u.sum(1, keepdims=True) > 1, 1 - u, u)
        s.P = a[t] + (b - a)[t] * u[:, :1] + (c - a)[t] * u[:, 1:]; s.lo, s.hi = s.V.min(0), s.V.max(0); s._d = s._t = s._q = None
    def topo(s):
        _, w = np.unique(np.round(s.V * 50).astype(np.int64), axis=0, return_inverse=True); f = w.ravel()[s.F]
        f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]; E = np.sort(np.concatenate([f[:, [0, 1]], f[:, [1, 2]], f[:, [2, 0]]]), 1)
        _, n = np.unique(E, axis=0, return_counts=True); _, lab = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (w.max() + 1,) * 2), False)
        return len(np.unique(lab[f.ravel()])), float((n == 1).mean())
    def touchent(s, m=.5):
        """Morceaux après avoir réuni ceux qui se touchent (moins de m mm)."""
        _, w = np.unique(np.round(s.V * 50).astype(np.int64), axis=0, return_inverse=True); f = w.ravel()[s.F]; E = np.concatenate([f[:, :2], f[:, 1:]])
        _, lab = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (w.max() + 1,) * 2), False); lab = lab[f[:, 0]]; T = []
        for k in np.unique(lab): a, b, c = (s.V[s.F[lab == k, i]] for i in range(3)); T.append(np.concatenate([a * u + b * v + c * (1 - u - v) for u in (0, .25, .5, .75, 1) for v in (0, .25, .5, .75, 1) if u + v <= 1]))
        if len(T) > 80: return len(T)
        K = [cKDTree(t) for t in T]; return connected_components(np.array([[i != j and K[j].query(T[i], distance_upper_bound=m)[0].min() < m for j in range(len(T))] for i in range(len(T))]), False)[0]
    @property
    def tree(s):
        if s._t is None: s._t = cKDTree(s.P)
        return s._t
    def champ(s):
        """Champ signé (négatif dedans), pas choisi d'après la taille, gardé sur le disque."""
        if s._d is None:
            h = float(np.clip((s.hi - s.lo).min() / 14, .2, .9)); pad = 3 * h
            while np.prod((s.hi - s.lo + 2 * pad) / h) > 1.2e7: h *= 1.25; pad = 3 * h
            f = Path(A.dossier) / f'sdf-{hashlib.md5(s.V.tobytes() + s.F.tobytes() + (b'plein2' if s.id in CREUX else b'')).hexdigest()[:16]}.npz'
            if f.exists(): z = np.load(f); s._d = (z['d'].astype(np.float32), z['lo'], float(z['h']))
            else:
                lo = s.lo - pad; n = np.ceil((s.hi + pad - lo) / h).astype(int) + 1; m = sum(par(s.V, s.F, lo, h, n, a) for a in range(3)) >= 2
                if s.id in CREUX: rng = np.random.default_rng(3); a, b, c = (s.V[s.F[:, k]] for k in range(3)); ar = np.linalg.norm(np.cross(b - a, c - a), axis=1); t = rng.choice(len(s.F), int(s.aire / h ** 2 * 12), p=ar / ar.sum()); u = rng.random((len(t), 2)); u = np.where(u.sum(1, keepdims=True) > 1, 1 - u, u); q = np.round((a[t] + (b - a)[t] * u[:, :1] + (c - a)[t] * u[:, 1:] - lo) / h).astype(int); m[tuple(q.T)] = True; m = np.stack([binary_fill_holes(m[:, k]) for k in range(m.shape[1])], 1) # l'enveloppe et ce qu'elle contient
                s._d = (((edt(~m) - edt(m)) * h).astype(np.float32), lo, h); np.savez_compressed(f, d=s._d[0].astype(np.float16), lo=lo, h=h)
        return s._d
    def dist(s, p):
        """Distance signée ; hors de la boîte : loin."""
        d, lo, h = s.champ(); q = (p - lo) / h; ok = ((q >= 0) & (q <= np.array(d.shape) - 1)).all(1); o = np.full(len(p), 99., np.float32)
        if ok.any(): o[ok] = map_coordinates(d, q[ok].T, order=1)
        return o
    @property
    def Q(s):
        """Points de l'intérieur, au plus 3000."""
        if s._q is None:
            if s.id in MINCES: s._q = s.P; return s._q
            d, lo, h = s.champ(); w = np.argwhere(d < 0)
            if len(w) > 3000: w = w[np.random.default_rng(2).choice(len(w), 3000, replace=False)]
            s._q = w * h + lo if len(w) else s.P
        return s._q
FORMES = {}
def forme(i): return FORMES.setdefault(i, None) or FORMES.__setitem__(i, Forme(i)) or FORMES[i]
def tous(L): return [forme(i) for i in L]
def dmin(L, p): return np.min([f.tree.query(p)[0] for f in L], 0)
def dedans(L, p): return np.min([f.dist(p) for f in L], 0) < 0

# ---- Repère CA-CP : origine au milieu, axe vers l'avant et le haut
def commissure(n):
    V = np.concatenate([f.V for f in tous(ids(n, 'l'))]); return np.r_[0, V[np.abs(V[:, 0]) < 1.5][:, 1:].mean(0)]
CA, CP = commissure('Anterior commissure'), commissure('Posterior commissure'); MIL = (CA + CP) / 2; AV = (CA - CP) / np.linalg.norm(CA - CP); HAUT = np.cross(AV, [1, 0, 0])

# ---- Mesures. Rendent (tient, valeur en clair) ou None si une structure manque
def fenetre(r, p, S, cote):
    o = r.get('ou')
    if not o: return p
    a = AXE[o['axe']]; v = p[:, a] * (sgn(cote) if a == 0 else 1)
    if 'soi' in o: t = np.concatenate([f.V[:, a] * (sgn(cote) if a == 0 else 1) for f in S]); lo, hi = t.min(), t.max(); m = (v >= lo + o['soi'][0] * (hi - lo)) & (v <= lo + o['soi'][1] * (hi - lo))
    else:
        L = tous(ids(o['niv'], cote))
        if not L: return p[:0]
        t = np.concatenate([f.V[:, a] * (sgn(cote) if a == 0 else 1) for f in L]); m = (v >= t.min()) & (v <= t.max())
    return p[m]
def sgn(c): return 1 if c == 'l' else -1
def moitie(p, med, cote): return p[p[:, 0] * sgn(cote) > 0] if med else p
def face(p, q, k, cote):
    """Part des colonnes (2 mm) contenant p et q où p est du côté k ; sinon d'après le point voisin le plus proche."""
    a, s = SENS[k]; s *= sgn(cote) if a == 0 else 1; o = [i for i in range(3) if i != a]
    for pas in (2., 4.):
        cp, cq = (np.floor(x[:, o] / pas).astype(int) @ [10007, 1] for x in (p, q)); u, i = np.unique(cp, return_inverse=True); v, j = np.unique(cq, return_inverse=True)
        mp = np.bincount(i, p[:, a]) / np.bincount(i); mq = np.bincount(j, q[:, a]) / np.bincount(j); c, x, y = np.intersect1d(u, v, return_indices=True)
        w = np.bincount(i)[x]
        if len(c) >= 4 and w.sum() > .08 * len(p): return float((w * ((mp[x] - mq[y]) * s > 0)).sum() / w.sum()), 'colonnes'
    d = q[cKDTree(q).query(p)[1]]; e = (p - d); e = e[:, a] * s / np.maximum(np.linalg.norm(e, axis=1), 1e-6); return float((e > .5).mean()), 'plus proche'
def etages(p, q, k, cote):
    """Pour deux gyri qui s'engrènent : part des tranches de 4 mm où la moyenne de p est du côté k de celle de q (la meilleure des deux coupes)."""
    a, s = SENS[k]; s *= sgn(cote) if a == 0 else 1; R = []
    for o in (i for i in range(3) if i != a):
        cp, cq = (np.floor(x[:, o] / 4).astype(int) for x in (p, q)); c = [u for u in np.intersect1d(cp, cq) if (cp == u).sum() > 4 and (cq == u).sum() > 4]
        w = np.array([(cp == u).sum() for u in c], float)
        if len(c) >= 3 and w.sum() > .3 * len(p): R.append(float((w * [(p[cp == u, a].mean() - q[cq == u, a].mean()) * s > 0 for u in c]).sum() / w.sum()))
    return (max(R), 'tranches') if R else (0., 'tranches')
def mesure(r, S, cote, med, plisse=False):
    t = r['t']; P = moitie(np.concatenate([f.P for f in S]), med, cote); Q = moitie(np.concatenate([f.Q for f in S]), med, cote)
    if t == 'oeil': return None
    if t in ('volume', 'rapport'): vol = sum(f.vol for f in S)
    if t == 'volume': return r.get('min', 0) <= vol <= r.get('max', 1e9), f'{vol:.4g} mm³'
    if t == 'taille':
        V = np.concatenate([f.V for f in S]); V = V if not med or r['axe'] != 'lr' else V
        if r['axe'] in AXE: v = np.ptp(fenetre(r, V, S, cote)[:, AXE[r['axe']]])
        else: c = V - V.mean(0); e = np.linalg.svd(c, full_matrices=False)[2]; v = sorted(np.ptp(c @ e.T, axis=0))[['petit', 'moyen', 'grand'].index(r['axe'])]
        return r.get('min', 0) <= v <= r.get('max', 1e9), f'{v:.1f} mm'
    if t == 'acpc':
        c = Q.mean(0) - MIL; v = np.array([c[0] * sgn(cote), c @ AV, c @ HAUT]); e = np.linalg.norm([v[i] - r[k] for i, k in enumerate(('lat', 'ant', 'sup')) if k in r])
        return e <= r['tol'], f'{v[0]:.1f} / {v[1]:.1f} / {v[2]:.1f} (écart {e:.1f} mm)'
    if t == 'croise':
        n = float((np.concatenate([f.P for f in S])[:, 0] * sgn(cote) < -r.get('d', 1)).mean()); return (n > .02) == r.get('vrai', True), f'{n:.0%} au-delà de la ligne médiane'
    if t == 'entre': listes = [tous(ids(n, cote)) for n in r['avec']]
    elif t == 'relie': listes = [tous(ids(n, cote)) for n in r['avec']]
    else: listes = [tous(ids(r['avec'], cote))]
    if not all(listes): return 'manque', 'structure voisine absente du modèle'
    P, Q = fenetre(r, P, S, cote), fenetre(r, Q, S, cote); L = listes[0]
    if len(P) < 5 or len(Q) < 1: return 'manque', 'fenêtre vide'
    if t == 'rapport': v = vol / sum(f.vol for f in L); return r.get('min', 0) <= v <= r.get('max', 1e9), f'{v:.3f}'
    if t == 'cote':
        q = np.concatenate([moitie(f.P, f.id[-2:] not in ('.l', '.r') and r['k'] in ('med', 'lat') and med, cote) for f in L])
        if len(q) < 5: return 'manque', 'voisine absente de ce côté'
        v, how = face(P, q, r['k'], cote)
        if plisse and v < r.get('min', .9): v, how = max((v, how), etages(P, q, r['k'], cote))
        return v >= r.get('min', .9), f'{v:.0%} ({how})'
    if t in ('contact', 'loin'):
        d = np.where(dedans(L, P), 0, dmin(L, P)); lim = r.get('d', 1.5)
        if t == 'loin': return d.min() >= lim, f'au plus près {d.min():.1f} mm'
        v = float((d <= lim).mean()); return v >= max(r.get('min', 0), 1e-9), f'{v:.0%} de la surface, au plus près {d.min():.1f} mm'
    if t in ('dans', 'hors'): v = float(dedans(L, Q).mean()); return (v >= r.get('min', .9)) if t == 'dans' else (v <= r.get('max', .03)), f'{v:.0%} dedans'
    if t == 'entre':
        u = []
        for K in listes:
            q = np.concatenate([f.P for f in K]); d, i = cKDTree(q).query(Q); u.append((d, (q[i] - Q) / np.maximum(d, 1e-6)[:, None], dedans(K, Q)))
        ok = (u[0][0] <= r.get('d', 8)) & (u[1][0] <= r.get('d', 8)) & (plisse | ((u[0][1] * u[1][1]).sum(1) < -.2)) & ~u[0][2] & ~u[1][2]; return ok.mean() >= r.get('min', .8), f'{ok.mean():.0%}'
    if t == 'relie':
        d = [float(np.where(dedans(K, P), 0, dmin(K, P)).min()) for K in listes]; return max(d) <= r.get('d', 2), ' ; '.join(f'{x:.1f}' for x in d) + ' mm'
    return 'manque', f'type inconnu {t}'

# ---- Vérifications d'office
SNC = {s[0] for s in X['structs'] if s[0] in g.m and (descend(s[4], 'Brain') or descend(s[4], 'Spinal cord') or descend(s[4], 'Meninges')) and s[0] != 'Spinal dura'}   # la dure-mère spinale contient toute la moelle
def office(nom, fiche, S, cote, med):
    o = []; n, trou = zip(*[f.topo() for f in S]); att = fiche.get('morceaux', 1); att = [att, att] if isinstance(att, int) else att
    if sum(n) > att[1]: n = [f.touchent() for f in S] # les brins d'un éventail se touchent sans partager leurs sommets
    o.append(('morceaux', att[0] <= sum(n) <= att[1], f'{sum(n)} morceau(x), {att[1]} attendu(s)')); o.append(('ferme', max(trou) < .01, f'{max(trou):.1%} de bords ouverts'))
    if not med:
        R = tous(IDS[nom].get('r', []))
        if cote == 'l' and R:
            a, b = sum(f.vol for f in S), sum(f.vol for f in R); ca, cb = (np.concatenate([f.Q for f in K]).mean(0) for K in (S, R)); e = np.linalg.norm(ca - cb * [-1, 1, 1])
            if e >= 3: e = min(e, np.linalg.norm(np.concatenate([f.P for f in S]).mean(0) - np.concatenate([f.P for f in R]).mean(0) * [-1, 1, 1])) # un nerf plus fin que la grille n'a pas de volume mesurable
            o.append(('symetrie', abs(a - b) <= .15 * max(a, b) and e < 3, f'volumes {a:.4g} et {b:.4g} mm³, centres à {e:.1f} mm près'))
    permis = {j for n_ in fiche.get('dans', []) for c in ('lr' if med else cote) for j in ids(n_, c)} | set(IDS.get(nom, {}).get(cote, [])) | {f.id for f in S}; Q = np.concatenate([f.Q for f in S]); lo, hi = Q.min(0), Q.max(0); C = []
    for j in SNC - permis - VOILES if S[0].id not in VOILES else ():
        f = forme(j)
        if (f.lo > hi).any() or (f.hi < lo).any(): continue
        v = float((f.dist(Q) < -.4).mean())                           # au-delà de 0,4 mm : le bruit des surfaces en contact ne compte pas
        if v > .03: C.append((v, j))
    C.sort(reverse=True); o.append(('chevauche', not C, ', '.join(f'{j} {v:.0%}' for v, j in C[:6]) or 'rien')); return o

def preparer(i): forme(i).champ()
def main():
    if not A.nom:                                                     # champs manquants : trois processus au plus
        from concurrent.futures import ProcessPoolExecutor
        if len(glob.glob(A.dossier + '/sdf-*.npz')) < 200:
            with ProcessPoolExecutor(3) as e: list(e.map(preparer, sorted(SNC | {i for d in IDS.values() for L in d.values() for i in L if g.m[i][0]['sys'] in ('arteries', 'veins') and forme(i).lo[1] > -30}), chunksize=6))
    fiches = {}
    for f in sorted(glob.glob(A.regles + '/*.json')):
        if not A.region or Path(f).stem in A.region.split(','):
            for k, v in json.load(open(f, encoding='utf8')).items():
                if not k.startswith('_'): fiches[k] = (Path(f).stem, v)
    if A.nom: fiches = {k: v for k, v in fiches.items() if k in A.nom.split(';')}
    out = []; T = {}
    for nom, (reg, F) in fiches.items():
        if nom not in IDS: out.append(dict(region=reg, nom=nom, fr=F.get('fr'), absente=F.get('absente') or True)); continue
        med = 'm' in IDS[nom]
        for cote in ('l',) if med else ('l', 'r'):
            S = tous(IDS[nom].get('m', []) + IDS[nom].get(cote, []))
            if not S: continue
            L = [('office', a, bool(ok), v, '') for a, ok, v in office(nom, F, S, cote, med)]
            for r in F.get('regles', []):
                try: m = mesure(r, S, cote, med, reg == 'cortex')
                except Exception as e: m = ('manque', f'erreur : {type(e).__name__} {e}')
                if m: L.append((r['t'], r.get('txt', ''), m[0] if m[0] == 'manque' else bool(m[0]), m[1], r.get('src', '')))
            for x in L: T.setdefault(reg, [0, 0, 0])[2 if x[2] == 'manque' else 0 if x[2] else 1] += 1
            out.append(dict(region=reg, nom=nom, fr=F.get('fr'), cote='m' if med else cote, mesures=L))
            bad = [x for x in L if x[2] is not True]
            if A.tout or bad:
                print(f"\n{nom} [{'m' if med else cote}] : {sum(x[2] is True for x in L)}/{len(L)}")
                for x in L if A.tout else bad: print(f"  {'ok ' if x[2] is True else '?  ' if x[2] == 'manque' else 'NON'} {x[0]:8} {x[1][:110]} -> {x[3]}")
    print('\nCA-CP : %.1f mm ; CA %s, CP %s' % (np.linalg.norm(CA - CP), CA.round(1), CP.round(1)))
    for k, (a, b, c) in T.items(): print(f'{k:12} {a} tiennent, {b} non, {c} non mesurables')
    if A.json: json.dump(out, open(A.json, 'w', encoding='utf8'), ensure_ascii=False, indent=0, default=str)
if __name__ == '__main__': main()
