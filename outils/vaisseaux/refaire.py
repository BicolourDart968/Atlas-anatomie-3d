"""Replace et refait les vaisseaux pour que leurs règles tiennent (outils/vaisseaux/LISEZMOI.md) : écrit deplacements/<région>.npz.

    python outils/vaisseaux/refaire.py DOSSIER thorax [--vaisseau "Azygos vein;Hemi-azygos vein"] [--tours 80] [--cote lr]
    python outils/vaisseaux/refaire.py DOSSIER --assembler DOSSIER_FLUIDE   # réunit les régions dans data/vaisseaux-*.json

La ligne centrale est résolue par le système des nerfs (outils/nerfs/corriger.py : lisse, près de sa place, branche sur l'axe de son tronc,
règles, hors des os, des muscles non déclarés, des nerfs et des autres vaisseaux). Le tube est ensuite refait neuf sur cette ligne : sections
rondes, rayon régulier, bouts arrondis, chaque branche entrant dans son tronc."""
import argparse, base64, glob, json, os, re, sys, time
from commun import *
import corriger as CN, audit as AN  # ceux de outils/nerfs
CN.suivre_f = True  # `soi` se lit sur la ligne en cours de calcul, comme dans l'audit, et non sur celle du modèle
from audit import Ligne
from scipy.interpolate import CubicSpline
DEP = os.path.join(ICI, 'deplacements')
attaches = AN.attaches

def attaches_v(G, L, ids, marge=.0015): return attaches(G, L, [j for j in ids if G.vrai.get(j) == G.vrai.get(L.i)], marge)  # une artère ne tient pas à une veine

def rayons(G, i, r, P):
    """rayon voulu à chaque nœud : `calibre` de la fiche, sinon celui du modèle"""
    L = Ligne(G, i); assert len(L.P) == len(P), i; c = r.get('calibre'); X = RG.Contexte(G, 'l')
    if c in (None, 'modele'): return np.maximum(L.R, r.get('rayon_min', .3) / 1e3)
    for o in r.get('origine', [])[:1]:
        d = np.linalg.norm(L.P - X.point(o['par']), axis=1) if 'par' in o else X.plus_proche(o['a'], L.P)[0]; L.arbre(L.P[L.bouts[int(np.argmin(d[L.bouts]))]])
    R = AN.calibre(r, L.f) / 2e3
    if 'rameaux' in r: d = cKDTree(L.P[L.tronc]).query(L.P)[0]; R *= 1 - (1 - r['rameaux']) * np.clip(d / .006, 0, 1)
    return R
AN.attaches = CN.attaches = attaches_v; CN.rayons = rayons

# ---- Tube neuf
def courbe(x):
    """courbe lisse par les nœuds, longueur c"""
    k = np.r_[True, np.linalg.norm(np.diff(x, axis=0), axis=1) > 1e-5]; x = x[k]; c = np.r_[0, np.cumsum(np.linalg.norm(np.diff(x, axis=0), axis=1))]
    return c, (CubicSpline(np.r_[0, np.cumsum(np.sqrt(np.diff(c)))], x) if len(x) > 2 else None), x, k

def detendre(Q, r, n=60):
    """arrondit la ligne (points tous les pas égaux) là où elle tourne plus court que le rayon du tube : les anneaux s'y croiseraient"""
    Q = Q.copy(); h = np.linalg.norm(np.diff(Q, axis=0), axis=1).mean()
    for _ in range(n):
        d = Q[:-2] - 2 * Q[1:-1] + Q[2:]; k = np.linalg.norm(d, axis=1) / max(h * h, 1e-12) * r[1:-1]; m = k > .7
        if not m.any(): break
        w = np.convolve(m, np.ones(7), 'same')[:, None].clip(0, 1); Q[1:-1] += .25 * d * w
    return Q

def anneaux(A0, x, r, avant, apres, dome, phase=None):
    """A0 (n, m, 3) anneaux du modèle -> anneaux neufs sur la ligne x (nœuds, rayons r). avant/apres : points ajoutés au début/à la fin (entrée
    dans le tronc) ; dome : (début, fin) bout fermé en dôme ; « cone » : à peine resserré, il glisse sous la surface du vaisseau qui le prolonge ; « cache » : dans le tronc. phase : (0 ou -1, vecteur) sommet du tronc en
    face duquel mettre un sommet de cet anneau : deux polygones de même calibre s'emboîtent alors sans se couper en dents de scie"""
    n, m = A0.shape[:2]; x = np.vstack([avant, x, apres]); r = np.r_[np.full(len(avant), r[0]), r, np.full(len(apres), r[-1])]
    c, S, x, k = courbe(x); r = r[k]
    N = max(int(c[-1] / .0005), 40); u = np.linspace(0, 1, N)
    if S is None: Q = x[0] + u[:, None] * (x[-1] - x[0])
    else: Q = S(np.linspace(0, S.x[-1], N))
    cc = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; s = np.linspace(0, cc[-1], N); Q = np.stack([np.interp(s, cc, Q[:, j]) for j in range(3)], 1); rq = np.interp(s / s[-1], c / c[-1], r); Q = detendre(Q, rq)
    cc = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; L = cc[-1]
    # place des anneaux : celle du modèle, sauf quatre à chaque bout pour le dôme
    t0 = np.r_[0, np.cumsum(np.linalg.norm(np.diff(A0.mean(1), axis=0), axis=1))]; t = .5 * t0 / max(t0[-1], 1e-9) + .5 * np.linspace(0, 1, n); f = np.ones(n); a, b = 0., L; nd = 4 if n >= 12 else 3 if n >= 8 else 0
    ra, rb = min(rq[0], L / 4), min(rq[-1], L / 4); D = np.array([0, .12, .42, .8][4 - nd:] if nd == 3 else [0, .1, .35, .7]) if nd else np.zeros(0)
    if nd == 3: D = np.array([0, .2, .6])
    i0, i1 = (nd if dome[0] else 0), (n - nd if dome[1] else n); sa, sb = (ra * .8 if dome[0] and nd else 0), (L - rb * .8 if dome[1] and nd else L); z = np.empty(n); g = t[i0:i1]; z[i0:i1] = sa + (g - g[0]) / max(g[-1] - g[0], 1e-9) * (sb - sa)
    h = lambda d: np.sqrt(np.maximum(1 - (1 - np.maximum(d, .004)) ** 2, 0))
    co = lambda d: np.where(d < .01, .9, 1.); ca = lambda d: .8 + .2 * np.clip(d / .5, 0, 1); pf = {'cone': co, 'cache': ca, True: h}
    if i0: z[:i0] = D * ra * .8; f[:i0] = pf[dome[0]](D)
    if i1 < n: z[i1:] = L - (D * rb * .8)[::-1]; f[i1:] = pf[dome[1]](D)[::-1]
    C = np.stack([np.interp(z, cc, Q[:, j]) for j in range(3)], 1); e = .0004; T = np.stack([np.interp(np.minimum(z + 3 * e, L), cc, Q[:, j]) - np.interp(np.maximum(z - 3 * e, 0), cc, Q[:, j]) for j in range(3)], 1); T = RG.unit(T); R = np.interp(z, cc, rq) * f
    # sens de rotation du modèle, repère transporté sans torsion
    d0 = A0 - A0.mean(1, keepdims=True); nr = np.cross(d0, np.roll(d0, -1, 1)).sum(1); t_ = np.gradient(A0.mean(1), axis=0); sg = np.sign(np.sign((nr * t_).sum(1)).sum()) or 1
    a = d0[0, 0] - T[0] * (d0[0, 0] @ T[0]); a = a if np.linalg.norm(a) > 1e-6 else np.cross(T[0], [0, 0, 1.]); U = [a / np.linalg.norm(a)]
    for j in range(1, n): v = U[-1] - T[j] * (U[-1] @ T[j]); U.append(v / max(np.linalg.norm(v), 1e-9))
    U = np.array(U); W = np.cross(T, U) * sg; th = 2 * np.pi * np.arange(m) / m
    if phase:
        e, v = phase; e = (nd if e == 0 else n - 1 - nd) if n > 2 * nd + 1 else e; a = np.arctan2(v @ W[e], v @ U[e]); q = 2 * np.pi / m; th = th + (a + q / 2) % q - q / 2
    return C[:, None] + R[:, None, None] * (np.cos(th)[None, :, None] * U[:, None] + np.sin(th)[None, :, None] * W[:, None])

def refaire(G, i, r, P, x, ray, lies, suivis=(), phases=None):
    """nouveaux sommets du vaisseau i. suivis : bouts prolongés par un seul autre vaisseau ; lies : nœud -> (point de l'axe du tronc, direction du tronc vers l'intérieur ou None, rayon du tronc)"""
    V, F = G.m[i][1:3]; k, w, f, T, cc = G.tubes(i); V1 = V[k].copy(); N1 = V1.copy(); G.squelette(i); D0 = x - P
    L = Ligne(G, i); lib = [b for b in range(len(P)) if len(L.nb[b]) <= 1]
    for o, n, q, g in G.morceaux[i]:
        t = T[q]; J = np.where(cc == q)[0]
        if not t:
            # pièce branchue : elle se déforme avec sa ligne, sans être refaite
            E = np.array([(a, b) for a in range(o, o + n) for b in G.sk[i][2][a] if a < b], int).reshape(-1, 2) - o; z = np.full(len(k), -1); z[J] = np.arange(len(J)); H = z[f[cc[f[:, 0]] == q]]
            if np.linalg.norm(D0[o:o + n], axis=1).max() < 1e-5: continue
            nn = np.array(CN.noeuds(V1[J], P[o:o + n], x[o:o + n], E, H if len(H) else None)).reshape(-1, 6) / 1e4; N1[J] = V1[J] + nn[cKDTree(nn[:, :3]).query(V1[J])[1], 3:]; continue
        X_, R_ = x[o:o + n].copy(), ray[o:o + n].copy(); av, ap = np.zeros((0, 3)), np.zeros((0, 3)); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(X_, axis=0), axis=1))]
        dm = [True, True]; phase = None
        for b, rev in ((o, False), (o + n - 1, True)):
            if b in suivis: dm[rev] = 'cone'
            l = lies.get(b)
            if not l: continue
            a, dedans, rt = l[:3]; d = s if not rev else s[-1] - s; cap = (.975 if l[4] else .93 - .05 * min(l[5], 4)) * rt
            if R_[-1 if rev else 0] > cap or dedans is not None: R_ = np.where(d < 5 * rt, np.minimum(R_, cap + (np.maximum(R_, cap) - cap) * np.clip((d - rt) / (4 * rt), 0, 1)) if R_[-1 if rev else 0] > cap else R_, R_)
            if dedans is not None:  # bout à bout : un rayon de plus, dans le tronc et dans son axe
                # même calibre au raccord : l'écart se rattrape sur cinq rayons
                R_ = R_ + np.where(R_[-1 if rev else 0] < cap * .999, (min(cap, 1.5 * R_[-1 if rev else 0]) - R_[-1 if rev else 0]) * np.clip(1 - d / (5 * rt), 0, 1), 0) if l[4] else R_
                v = (phases or {}).get(tuple(np.round(a * 1e4).astype(int)))
                if v is not None and l[4]: phase = (-1 if rev else 0, v)
                dm[rev] = 'cache'; e = np.array([a + dedans * rt * .9 * u for u in (.5, 1.)]); av, ap = (av, e) if rev else (e[::-1], ap)
        A0 = V1[t['R']]; A = anneaux(A0, X_, R_, av, ap, tuple(dm), phase); N1[t['R']] = A
        if phases is not None:
            for b, e in ((o, 1), (o + n - 1, -2)): phases[tuple(np.round(x[b] * 1e4).astype(int))] = A[e][0] - A[e].mean(0)
        for p in t['poles']:  # sommet qui ferme un bout
            e = 0 if np.linalg.norm(V1[p] - A0[0].mean(0)) < np.linalg.norm(V1[p] - A0[-1].mean(0)) else -1; N1[p] = A[e].mean(0)
    return N1[w]

def raccords(G, J, S, ray, tenu, nom):
    """{vaisseau: {nœud de bout: (axe du tronc, direction vers l'intérieur si bout à bout, rayon du tronc, 1 s'il en est la seule suite)}}"""
    X = RG.Contexte(G, 'l'); out = {}; suites = {}
    def tronc(j, p, sauf=None):
        """point de la ligne de j au plus près de p : (distance, point, direction vers l'intérieur si c'est un bout, rayon)"""
        if j in S: Q, E, R = S[j][1], S[j][2], ray[j]
        else: L = Ligne(G, j); Q, E, R = L.P, L.E, L.R
        if sauf is not None: E = E[~np.isin(E, sauf).any(1)]
        if not len(E): return None
        a, b = Q[E[:, 0]], Q[E[:, 1]]; u = b - a; t = np.clip(((p - a) * u).sum(1) / np.maximum((u * u).sum(1), 1e-12), 0, 1); d = np.linalg.norm(a + t[:, None] * u - p, axis=1); k = d.argmin(); q = a[k] + t[k] * u[k]; r = R[E[k, 0]] + t[k] * (R[E[k, 1]] - R[E[k, 0]]); dg = np.bincount(E.ravel(), minlength=len(Q)); z = None; nd = None
        for e, o in ((E[k, 0], E[k, 1]), (E[k, 1], E[k, 0])):
            if dg[e] == 1 and np.linalg.norm(q - Q[e]) < 1.2 * r: z = RG.unit(Q[o] - Q[e]); q = Q[e]; nd = int(e)
        return d[k], q, z, r, nd
    for i in S:
        P, x, E = S[i]; L = Ligne(G, i); out[i] = {}; r = J.get(nom(i), {}); G.squelette(i); C = {b: [j] for b, j, d in tenu[i]}; org = [j for o in r.get('origine', []) if 'a' in o for j in X.ids(o['a']) if j in G.vrai and G.vrai[j] in VAIS]
        if r.get('origine'):
            L.arbre(None if not org else P[min(L.bouts, key=lambda b: min(G.proche(j, P[b])[0][0] for j in org))])
        bouts = [b for o, n, q, g in G.morceaux[i] if g is not None for b in (o, o + n - 1)]
        for b in bouts:
            best = None
            for j in set(C.get(b, []) + org):
                t = tronc(j, x[b])
                if t and t[0] < max(1.2 * t[3], .0015) and (best is None or t[0] < best[0]): best = (*t, j)
            if best is None:  # autre morceau du même vaisseau, plus près de l'origine
                m = next((o, o + n) for o, n, q, g in G.morceaux[i] if o <= b < o + n); t = tronc(i, x[b], np.arange(*m))
                if t and t[0] < max(1.2 * t[3], .0015) and (t[2] is None or L.f[t[4]] < L.f[b] - 1e-6 or (abs(L.f[t[4]] - L.f[b]) <= 1e-6 and t[4] < b)): best = (*t, i)
            if best: out[i][b] = (best[1], best[2], best[3]); (suites.setdefault((best[5], best[4]), []).append((i, b)) if best[2] is not None else None)
    # un bout que deux vaisseaux ou plus prolongent (bifurcation) est arrondi ; un seul : il glisse dans sa suite
    seul = {}
    for (j, e), v in suites.items():
        p = S[j][0][e] if j in S else Ligne(G, j).P[e]; rt = (ray[j][e] if j in S else Ligne(G, j).R[e]) * 1.5; k = {i for i, _ in v}
        for q in G.vaisseaux():
            if q != j and q not in k and G.vrai[q] == G.vrai[j] and not (p < G.boite[q][0] - rt).any() and not (p > G.boite[q][1] + rt).any() and np.linalg.norm(Ligne(G, q).P[Ligne(G, q).bouts] - p, axis=1).min() < rt: k.add(q)
        # frères de même calibre au même bout : l'un un peu plus fin que l'autre, sinon leurs surfaces se mêlent
        o = sorted(k, key=lambda q: (-np.median(Ligne(G, q).R), re.sub(r'[lr]$', '', q), q == q[:-1] + 'l' if G.source is None else q == q[:-1] + 'r'))
        for i, b in v: out[i][b] += (j, len(k) == 1 and len(v) == 1, o.index(i))
        if len(k) == 1 and len(v) == 1: seul.setdefault(j, set()).add(e)
    for i in out:
        for b in out[i]: out[i][b] += (None, False, 0)[len(out[i][b]) - 3:]
    return out, seul

def depart(G, i, r):
    """`depart` de la fiche : [{"pres": [x, y, z], "par": [[x, y, z], ...]}] (mm, x > 0 à gauche). Le tube le plus proche de `pres` est posé sur la courbe
    `par` avant tout calcul, pour un vaisseau que le modèle met du mauvais côté d'un os : il n'a plus à le traverser. L'ordre des points est libre."""
    for z in r.get('depart', []):
        P, _, nb = G.squelette(i)[:3]; M = [m for m in G.morceaux[i] if m[3] is not None]; q = np.array(z['pres'], float) / 1e3; Y = np.array(z['par'], float) / 1e3
        assert M and len(Y) >= 2, i; o, n, t, _ = min(M, key=lambda m: np.linalg.norm(P[m[0]:m[0] + m[1]] - q, axis=1).min())
        a, b = P[o], P[o + n - 1]
        if np.linalg.norm(Y[0] - a) + np.linalg.norm(Y[-1] - b) > np.linalg.norm(Y[0] - b) + np.linalg.norm(Y[-1] - a): Y = Y[::-1]
        V = G.m[i][1].copy(); k, w, f, T, cc = G.tubes(i); V1 = V[k].copy(); A0 = V1[T[t]['R']]; h = lambda Z: np.r_[0, np.cumsum(np.linalg.norm(np.diff(Z, axis=0), axis=1))]; u, v = h(Y), h(A0.mean(1)); R = np.interp(u / u[-1], v / v[-1], rayon_anneau(A0)); vide = np.zeros((0, 3))
        A = anneaux(A0, Y, R, vide, vide, (False, False)); V1[T[t]['R']] = A
        for p in T[t]['poles']: V1[p] = A[0 if np.linalg.norm(V[k][p] - A0[0].mean(0)) < np.linalg.norm(V[k][p] - A0[-1].mean(0)) else -1].mean(0)
        G.poser(i, V1[w])

def corriger(c, dossier, regs, seul, tours, deja=None):
    G = GeoV(dossier); G = G.miroir() if c == 'r' else G; J = RG.pour(RG.charger(','.join(regs)), c); seuls = seul.split(';') if seul else list(J); bouge = []; cle = {}; out = {}
    for n in seuls:
        if n not in J: raise SystemExit('pas de fiche : ' + n)
        if J[n].get('fige'): continue
        try: i = G.id(n, 'l')
        except KeyError as e: print(e); continue
        if i.endswith('.l') or c == 'l': bouge.append(n); cle[n] = G.de[i] if c == 'r' else i
    if not bouge: return out
    for n in J: J[n].setdefault('calibre', 'modele')
    ids = {G.id(n, 'l') for n in bouge}; tous = [i for i in G.vaisseaux() if G.m[i][0]['side'] != 2]; fixes = [i for i in tous if i not in ids]; nom = lambda i: i[:-2] if i.endswith('.l') and i[:-2] in J else i
    tronc = {z: {t for q in v.get('origine', []) for t in RG.liste(q.get('a', []))} for k, v in RG.pour(RG.charger(), c).items() for z in (k, k + '.l', k + '.r') if z in G.m}
    for i in ids: depart(G, i, J[nom(i)])
    tenu = {i: [t for t in attaches_v(G, Ligne(G, i), tous) if nom(i) not in tronc.get(t[1], ()) and not any(t[1] == RG.Contexte(G, 'l').id(z) for z in J[nom(i)].get('detache', []))] for i in ids}
    for f in glob.glob(DEP + '/*.npz'): appliquer(G, f, set(cle.values()) if seul or os.path.basename(f)[:-4] not in regs else None if os.path.basename(f)[:-4] not in regs else 'aucun')
    for i, V in (deja or {}).items():  # la gauche et la ligne médiane, déjà refaites : la droite s'y rattache
        j = next((k for k, v in G.de.items() if v == i), None) if G.source else i
        if j: G.poser(j, V.astype(float) * ([-1, 1, 1] if G.source else [1, 1, 1]))
    # deux vaisseaux nés du même point (bifurcation) se recouvrent forcément au départ : ils ne se repoussent pas
    pts = {q: Ligne(G, q) for q in G.vaisseaux()}; fin_ = {q: (l.P[l.bouts], l.R[l.bouts]) for q, l in pts.items()}
    for i in ids:
        P_, R_ = fin_[i]; f = []
        for q, (Q_, r_) in fin_.items():
            if q == i or G.vrai[q] != G.vrai[i]: continue
            d = np.linalg.norm(P_[:, None] - Q_[None], axis=2)
            if (d < 1.5 * np.maximum(R_[:, None], r_[None])).any(): f.append(q)
        J[nom(i)]['libre'] = J[nom(i)].get('libre', []) + f
    S = CN.resoudre(G, J, bouge, fixes, tenu, tours, c == 'l'); ray = {i: rayons(G, i, J[nom(i)], S[i][0]) for i in S}; lies, suivis = raccords(G, J, S, ray, tenu, nom)
    # les troncs avant leurs branches, pour s'aligner sur eux
    rang = {}
    def prof(i, vu=()): rang[i] = rang[i] if i in rang else 1 + max([prof(l[3], vu + (i,)) for l in lies[i].values() if l[3] in S and l[3] != i and l[3] not in vu], default=-1); return rang[i]
    phases = {}
    for n in sorted(bouge, key=lambda n: prof(G.id(n, 'l'))):
        i = G.id(n, 'l'); P, x, E = S[i]; V = refaire(G, i, J[n], P, x, ray[i], lies[i], suivis.get(i, ()), phases); m = np.linalg.norm(x - P, axis=1).max() * 1e3; assert np.isfinite(V).all(), i
        out[J[n]['region'], cle[n]] = (V * ([-1, 1, 1] if c == 'r' else [1, 1, 1])).astype(np.float32)
        if m > 12: print('  %s (%s) : déplacé de %.0f mm au plus' % (n, c, m), flush=True)
    return out

def appliquer(G, f, sauf=None):
    """pose les vaisseaux déjà refaits du fichier f ; sauf : identifiants réels à laisser au modèle (« aucun » : ne rien poser)"""
    if sauf == 'aucun': return
    Z = np.load(f); inv = {v: k for k, v in G.de.items()} if G.source else None
    for i in Z.files:
        if sauf and i in sauf: continue
        j = inv[i] if inv else i; V = Z[i].astype(float) * ([-1, 1, 1] if inv else [1, 1, 1])
        if j in G.m and len(V) == len(G.m[j][1]): G.poser(j, V)
        else: print('géométrie changée, à refaire :', i)

def assembler(dossier, fluide):
    """data/vaisseaux-<qualité>.json : {identifiant: base64 d'Int16 x 3 par sommet du modèle, dans son ordre : déplacement en 1/50 mm}. La qualité
    Fluide a d'autres sommets : chacun suit le sommet le plus proche du même tube (deux tubes peuvent avoir des sommets confondus)."""
    G = GeoV(dossier); H = GeoV(fluide); S = {'detaille': {}, 'fluide': {}}; b64 = lambda D: base64.b64encode(np.round(D * 5e4).astype('<i2').tobytes()).decode()
    for f in sorted(glob.glob(DEP + '/*.npz')):
        Z = np.load(f)
        for i in Z.files:
            V = G.m[i][1]; D = Z[i] - V
            if np.abs(D).max() < 2e-5: continue
            assert np.abs(D).max() < .65, i; S['detaille'][i] = b64(D); U, F = H.m[i][1:3]
            if len(U) == len(V): S['fluide'][i] = S['detaille'][i]; continue
            cv = connected_components(coo_matrix((np.ones(2 * len(G.m[i][2])), (np.r_[G.m[i][2][:, 0], G.m[i][2][:, 1]], np.r_[G.m[i][2][:, 1], G.m[i][2][:, 2]])), (len(V),) * 2), False)[1]; cu = connected_components(coo_matrix((np.ones(2 * len(F)), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), (len(U),) * 2), False)[1]; q = cKDTree(V).query(U)[1]; E = np.zeros_like(U)
            for c in range(cu.max() + 1):
                m = np.where(cu == c)[0]; t = np.where(cv == np.bincount(cv[q[m]]).argmax())[0]; d, k = cKDTree(V[t]).query(U[m], k=min(3, len(t))); w = 1 / (d ** 2 + 1e-9); E[m] = (D[t][k] * w[..., None]).sum(1) / w.sum(1, keepdims=True)
            S['fluide'][i] = b64(E)
    for q, J in S.items():
        f = os.path.join(ROOT, 'data/vaisseaux-%s.json' % q); open(f, 'w', encoding='utf8', newline='\n').write('{' + ',\n'.join(json.dumps(k) + ':' + json.dumps(J[k]) for k in sorted(J)) + '}\n'); print(q, len(J), 'vaisseaux, %.1f Mo' % (os.path.getsize(f) / 1e6))

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('dossier'); a.add_argument('regions', nargs='?'); a.add_argument('--vaisseau'); a.add_argument('--tours', type=int, default=80); a.add_argument('--cote', default='lr'); a.add_argument('--assembler', metavar='DOSSIER_FLUIDE'); o = a.parse_args(); tour('calcul'); sys.stdout.reconfigure(encoding='utf8'); os.makedirs(DEP, exist_ok=True)
    if o.assembler: assembler(o.dossier, o.assembler); sys.exit()
    regs = o.regions.split(','); J = RG.charger(o.regions); t = time.time()
    faits = {}
    for c in o.cote: faits.update(corriger(c, o.dossier, regs, o.vaisseau, o.tours, {k[1]: v for k, v in faits.items()}))  # la droite après la gauche
    for r in regs:
        f = os.path.join(DEP, r + '.npz'); v = {}
        if os.path.exists(f):
            with np.load(f) as Z: v = {k: Z[k] for k in Z.files}
        base = lambda k: k[:-2] if k[-2:] in ('.l', '.r') and k[:-2] in J else k
        fige = lambda k: J[base(k)].get('fige_r' if k.endswith('.r') else 'fige_l', J[base(k)].get('fige'))
        v = {k: q for k, q in v.items() if base(k) in J and not fige(k)}; v.update({k[1]: q for k, q in faits.items() if k[0] == r})
        def w(p):
            with open(p, 'wb') as h: np.savez_compressed(h, **v)
        geo.ecrire(f, w)
    print(len(faits), 'vaisseaux refaits en %.0f s' % (time.time() - t))
