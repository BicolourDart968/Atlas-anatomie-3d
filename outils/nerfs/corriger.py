"""Replace les nerfs pour que leurs règles tiennent (outils/nerfs/LISEZMOI.md) : écrit deplacements/<région>.json, réunis dans
data/nerfs.json (sommets de chaque nerf et leur déplacement, en dixièmes de millimètre, x > 0 des deux côtés ; même format que trajets.json).

    python outils/nerfs/corriger.py DOSSIER ms-haut,ms-bas [--nerf "Median nerve;Ulnar nerve"] [--tours 80] [--cote r]

DOSSIER : extraction faite avec "?avant-nerfs". Les régions citées ensemble sont résolues ensemble ; les nerfs des autres régions restent
où leur propre fichier les met. Chaque côté se résout pour lui-même (le corps n'est pas symétrique) et a sa clé : « nerf.l », « nerf.r ». --nerf : ne bouge que ceux-là (et les branches qui en partent), les autres gardent leur dernier résultat.

Un seul système linéaire, résolu à chaque tour : rester lisse, rester près de sa place, bout de branche sur l'axe de son tronc, aller où
chaque règle le demande, sortir des os, des muscles non déclarés, des vaisseaux et des autres nerfs."""
import argparse, glob, json, os, sys, time
import geo  # avant numpy : un seul fil par processus
import numpy as np
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
from concurrent.futures import ProcessPoolExecutor
from geo import Geo, ICI, ROOT, diametres, ecrire
from audit import Ligne, appliquer, attaches, calibre
import regles as RG

DEP = os.path.join(ICI, 'deplacements')

def reprendre():
    """copie neuve du dépôt : deplacements/ (ignoré par git) se refait depuis data/nerfs.json"""
    f = os.path.join(ROOT, 'data/nerfs.json')
    if glob.glob(DEP + '/*.json') or not os.path.exists(f): return
    J = json.load(open(f, encoding='utf8')); reg = {k: v['region'] for k, v in RG.charger().items()}; S = {}
    for k, v in J.items(): S.setdefault(reg.get(base(k), 'autres'), {})[k] = v
    for k, v in S.items(): json.dump(v, open(os.path.join(DEP, k + '.json'), 'w', encoding='utf8'), separators=(',', ':'))

def assembler():
    J = {}
    for f in sorted(glob.glob(DEP + '/*.json')): J.update(json.load(open(f, encoding='utf8')))
    def w(t): open(t, 'w', encoding='utf8').write('{' + ',\n'.join(json.dumps(k) + ':' + json.dumps(J[k], separators=(',', ':')) for k in sorted(J)) + '}\n')
    ecrire(os.path.join(ROOT, 'data/nerfs.json'), w); return len(J)

suivre_f = False  # vaisseaux seulement (outils/vaisseaux/refaire.py)

def position(L, q):
    """part du trajet parcourue à chaque nœud de L, mesurée sur la ligne déplacée q"""
    if not len(L.E): return
    d = np.full(len(q), -1.); d[L.o] = 0; pile = [L.o]
    for a in pile:
        for b in L.nb[a]:
            if d[b] < 0: d[b] = d[a] + np.linalg.norm(q[a] - q[b]); pile.append(b)
    L.f = np.where(d < 0, .5, d / max(d[L.tronc[-1]], 1e-9))

def resoudre(G, J, bouge, fixes, tenu, tours=80, bavard=True):
    """bouge : nerfs à replacer ; fixes : les autres nerfs ; tenu : {nerf: attaches lues avant tout déplacement}. -> {nerf: (x0, x, arêtes)}"""
    X = RG.Contexte(G, 'l'); nom = lambda i: i[:-2] if i.endswith('.l') else i; ids = [X.id(n) for n in bouge]; LL = {i: Ligne(G, i) for i in ids}; tous = ids + fixes
    off = {}; N = 0
    for i in ids: off[i] = N; N += len(LL[i].P)
    # R : le rayon voulu, pas celui du modèle
    x0 = np.vstack([LL[i].P for i in ids]); R = np.concatenate([rayons(G, i, J[nom(i)], LL[i].P) if J.get(nom(i), {}).get('calibre') else np.full(len(LL[i].P), np.median(LL[i].R)) for i in ids]); own = np.concatenate([np.full(len(LL[i].P), k) for k, i in enumerate(ids)])
    # attaches : nœud -> nœud d'un nerf qui bouge aussi (système couplé), ou point fixe
    lie = {}; ancre = {}; sup = []
    def axe(j, p):  # nœuds du tronc et parts, au plus près de p
        L = LL[j]
        if not len(L.E): k = np.linalg.norm(L.P - p, axis=1).argmin(); return (off[j] + k, 1.), (off[j] + k, 0.)  # ganglions : des points sans ligne
        a, b = L.P[L.E[:, 0]], L.P[L.E[:, 1]]; u = b - a; t = np.clip(((p - a) * u).sum(1) / np.maximum((u * u).sum(1), 1e-12), 0, 1); k = np.linalg.norm(a + t[:, None] * u - p, axis=1).argmin(); return (off[j] + L.E[k, 0], 1 - t[k]), (off[j] + L.E[k, 1], t[k])
    for i in ids:
        L = LL[i]; r = J.get(nom(i), {}); mis = set()
        for o in r.get('origine', []):
            if 'par' in o: q = X.point(o['par']); b = min([z for z in L.bouts if not suivre_f or z not in mis] or L.bouts, key=lambda b: np.linalg.norm(L.P[b] - q)); ancre[off[i] + b] = q; mis.add(b); (len(mis) == 1 and L.arbre(L.P[b])); continue
            C = X.ids(o['a']); D = [(float(G.proche(j, L.P[b])[0][0]), b, j) for b in L.bouts for j in C if b not in mis]
            if not D: continue
            _, b, j = min(D)
            if suivre_f and o.get('pres'): b = min({z[1] for z in D}, key=lambda z: np.linalg.norm(L.P[z] - X.point(o['pres']))); j = min(z for z in D if z[1] == b)[2]  # le bout voulu
            mis.add(b); q = G.proche(j, L.P[b])[2][0]
            if o.get('pres'): q = X.point(o['pres'])  # hauteur de naissance imposée
            if len(mis) == 1: L.arbre(L.P[b])
            if j in LL: lie[off[i] + b] = axe(j, q)
            elif G.sys(j) == 'nervous': ancre[off[i] + b] = G.proche(j, q)[2][0]
            else: ancre[off[i] + b] = q
        for b, j, d in tenu[i]:  # attaches du modèle : gardées, sauf un contact de hasard (« detache »)
            if any(j == X.id(n) for n in r.get('detache', [])): continue
            if b in mis or (j in LL and any(k[0] in range(off[j], off[j] + len(LL[j].P)) for k in ())): continue
            if j in LL:
                if off[i] + b in lie or any(own[k] == ids.index(j) and any(own[a[0]] == ids.index(i) for a in v) for k, v in lie.items()): continue
                lie[off[i] + b] = axe(j, L.P[b])
            else: ancre[off[i] + b] = G.proche(j, L.P[b])[2][0]
    att = np.array(sorted(set(lie) | set(ancre)), int); E = np.vstack([LL[i].E + off[i] for i in ids]); nb = [[] for _ in range(N)]
    for a, b in E: nb[a].append(b); nb[b].append(a)
    # forme de référence : la ligne d'origine lissée (le modèle ondule), bouts et fourches tenus par leurs voisins
    A = coo_matrix((np.ones(2 * len(E)), (np.r_[E[:, 0], E[:, 1]], np.r_[E[:, 1], E[:, 0]])), (N, N)).tocsr(); deg = np.asarray(A.sum(1)).ravel(); W = diags(1 / np.maximum(deg, 1)) @ A; xs = x0.copy(); int_ = deg >= 2
    for _ in range(12): xs[int_] = (.5 * xs + .5 * (W @ xs))[int_]
    B = (diags(np.ones(N)) - W)[np.where(int_)[0]]; lap = (B @ xs) * .3; wb = 12.; Q = (B.T @ B) * wb; Qb = B.T @ lap * wb
    # déplacement régulier le long du nerf (une branche suit son tronc)
    e = len(E); S = coo_matrix((np.r_[np.ones(e), -np.ones(e)], (np.r_[np.arange(e), np.arange(e)], np.r_[E[:, 0], E[:, 1]])), (e, N)).tocsr(); ws = .15; Q = Q + S.T @ S * ws; Qb = Qb + S.T @ (S @ x0) * ws
    ra, ca, va, fa = [], [], [], []
    for k, (b, L) in enumerate(lie.items()): ra += [k] * 3; ca += [b, L[0][0], L[1][0]]; va += [1, -L[0][1], -L[1][1]]
    if lie: C = coo_matrix((va, (ra, ca)), (len(lie), N)).tocsr(); Q = Q + C.T @ C * 60
    # soudures entre les morceaux d'un même nerf : tenues aussi fort que les attaches
    U = np.vstack([LL[i].soudes + off[i] for i in ids])
    if len(U):
        k = np.arange(len(U)); C = coo_matrix((np.r_[np.ones(len(U)), -np.ones(len(U))], (np.r_[k, k], np.r_[U[:, 0], U[:, 1]])), (len(U), N)).tocsr(); g_ = C @ x0
        if suivre_f:  # la base d'un rameau vient sur l'axe de son tronc : seul l'écart le long de lui est gardé
            for n_, (z, y) in enumerate(U):
                v_ = [w for w in nb[y] if w != z and own[w] == own[z] and not any((U[:, 0] == y) & (U[:, 1] == w)) and not any((U[:, 1] == y) & (U[:, 0] == w))]
                t_ = RG.unit(x0[v_[0]] - (x0[v_[1]] if len(v_) > 1 else x0[y])) if v_ else np.zeros(3); g_[n_] = t_ * (g_[n_] @ t_) if len(v_) > 1 else 0
        Q = Q + C.T @ C * 60; Qb = Qb + C.T @ g_ * 60
    pa = np.zeros(N)
    for b, q in ancre.items(): pa[b] = 60
    qa = np.zeros((N, 3))
    for b, q in ancre.items(): qa[b] = q
    ex = {i: set() for i in ids}; muscle = {i: True for i in ids}
    for i in ids:
        for t in J.get(nom(i), {}).get('traverse', []) + J.get(nom(i), {}).get('libre', []):
            if t == '*': muscle[i] = False
            else: ex[i] |= set(X.ids(t))
    lo, hi = x0.min(0) - .03, x0.max(0) + .03; solides = [j for j in G.m if RG.est_plein(G, j) and not (G.boite[j][0] > hi).any() and not (G.boite[j][1] < lo).any()]
    vois = {j: np.array([not ((j in ex[i]) or (G.sys(j) == 'muscular' and not muscle[i])) for i in ids]) for j in solides}
    vq, vr, vo = [], [], []; noms_v = [j for j, v in G.m.items() if (v[0]['sys'] in ('arteries', 'veins') or j in fixes) and j in G.boite and not (G.boite[j][0] > hi).any() and not (G.boite[j][1] < lo).any()]
    for k, j in enumerate(noms_v):
        q, r = G.fin(j)[:2]; vq.append(q); vr.append(r); vo.append(np.full(len(q), k))
    KV = cKDTree(np.vstack(vq)) if vq else None; vq, vr, vo = (np.vstack(vq), np.concatenate(vr), np.concatenate(vo)) if vq else (None, None, None); veine = np.array([G.sys(j) == 'veins' for j in noms_v]); exv = np.array([[j in ex[i] for j in noms_v] for i in ids]).reshape(len(ids), -1)
    # distance au plus proche point d'attache, le long du nerf : les règles y montent en puissance
    hop = np.full(N, 99.); hop[att] = 0; q = list(att)
    for a in q:
        for b in nb[a]:
            if hop[b] > hop[a] + 1: hop[b] = hop[a] + 1; q.append(b)
    x = xs.copy(); vit = None; t0 = time.time()
    modele = {i: G.sk[i] for i in ids}
    for it in range(tours):
        if suivre_f and it and it % 10 == 0:
            for i in ids: position(LL[i], x[off[i]:off[i] + len(LL[i].P)])
        if it and it % 10 == 0:  # une règle qui vise un nerf déplacé en même temps lit sa nouvelle place
            for i in ids: q = x[off[i]:off[i] + len(LL[i].P)].copy(); G.sk[i] = (q,) + tuple(modele[i][1:]); G.kd.pop(i, None); G.boite[i] = (q.min(0) - .003, q.max(0) + .003)
        d = np.full(N, .012) + pa; b = x0 * .012 + qa * pa[:, None]; tan = np.zeros((N, 3))
        for a, c in E: v = x[c] - x[a]; tan[a] += v * np.sign(v @ tan[a] or 1); tan[c] += v * np.sign(v @ tan[c] or 1)
        tan = RG.unit(tan)
        def tire(I, T, w, lateral=True):
            ok = np.isfinite(T[:, 0]); I, T = I[ok], T[ok]
            if not len(I): return
            v = T - x[I]
            if lateral: v = v - tan[I] * (v * tan[I]).sum(1, keepdims=True)
            l = np.linalg.norm(v, axis=1, keepdims=True); v = v * np.minimum(1, .006 / np.maximum(l, 1e-9)); w = np.broadcast_to(w, ok.shape)[ok] if np.ndim(w) else np.full(len(I), w); np.add.at(d, I, w); np.add.at(b, I, (x[I] + v) * w[:, None])
        # règles
        for i in ids:
            L = LL[i]; o = off[i]
            for g in J.get(nom(i), {}).get('regles', []):
                K = np.arange(len(L.P)) if g.get('toutes') else L.tronc; P = x[o + K]; r = R[o + K]
                if g['t'] == 'passe':
                    w = np.where(X.fenetre(g.get('ou'), P, L.f[K]))[0]
                    if not len(w): continue
                    q = X.point(g['par']); dd = np.linalg.norm(P[w] - q, axis=1); k = w[dd.argmin()]; D = g.get('d', 8) / 1e3 * .5; T = q + RG.unit(P[k] - q) * min(D, dd.min())
                    if 'k' in g and (P[k] - q) @ X.axe(g['k']) < D * .5: T = q + X.axe(g['k']) * D
                    if dd.min() > D or 'k' in g: tire(o + K[[k]], T[None], g.get('poids', 4.), False)
                    continue
                w = np.where(X.fenetre(g.get('ou'), P, L.f[K]))[0]
                if not len(w): continue
                T = RG.cible(X, g, P[w], r[w])
                if g['t'] == 'dans':  # ne demande qu'une part du trajet : les points les plus proches du muscle
                    c = np.linalg.norm(T - P[w], axis=1); c[np.isnan(c)] = 0; n = int(np.ceil((g.get('min', RG.MIN['dans']) + .1) * len(w))); T[np.argsort(c)[n:]] = np.nan
                I = o + K[w]; tire(I, T, g.get('poids', 1.5) * np.minimum(1, hop[I] / 3))
        # obstacles
        for j in solides:
            a, c = G.boite[j]; m = np.where(((x > a - .002) & (x < c + .002)).all(1) & vois[j][own])[0]
            if not len(m): continue
            C = G.champ(j); s = C(x[m])
            os_ = G.sys(j) == 'skeletal'; mg = R[m] + (.0004 if os_ else .0002); k = s < mg
            if k.any(): g_ = C.grad(x[m[k]]); m = m[k]; tire(m, x[m] + g_ * (mg[k] - s[k])[:, None], (8. if os_ else 2.5) * (np.minimum(1, (hop[m] + 1) / 3) if not os_ else 1.), False)
        if KV:
            D, k = KV.query(x, k=6)
            for c in range(6):
                g = D[:, c] - vr[k[:, c]] - R; m = np.where((g < .0003) & ~exv[own, vo[k[:, c]]] & (hop > 2))[0]
                if len(m): v = RG.unit(x[m] - vq[k[m, c]]); tire(m, x[m] + v * (.0004 - g[m])[:, None], np.where(veine[vo[k[m, c]]], 1.5, 5.))
        mid = (x[E[:, 0]] + x[E[:, 1]]) / 2; Z = np.vstack([x, mid]); zo = np.r_[own, own[E[:, 0]]]; zr = np.r_[R, R[E[:, 0]]]; zh = np.r_[hop, np.minimum(hop[E[:, 0]], hop[E[:, 1]])]; D, k = cKDTree(Z).query(x, k=10)
        for c in range(1, 10):
            q = k[:, c]; g = D[:, c] - zr[q] - R; m = np.where((g < .0002) & (zo[q] != own) & (hop > 3) & (zh[q] > 3))[0]
            if len(m): v = RG.unit(x[m] - Z[q[m]]); tire(m, x[m] + v * (.0003 - g[m])[:, None] / 2, 2.)
        y = splu((Q + diags(d)).tocsc()).solve(Qb + b); dx = y - x; x = x + dx * (.8 if it < tours * .5 else .8 * (tours - it) / (tours * .5) + .1)
        if bavard and it % 20 == 19: print('  tour %d : %.3f mm (%.0f s)' % (it + 1, np.linalg.norm(dx, axis=1).max() * 1e3, time.time() - t0), flush=True)
    for i in ids: G.sk[i] = modele[i]; G.kd.pop(i, None); G.boite[i] = (G.m[i][1].min(0), G.m[i][1].max(0))
    return {i: (LL[i].P, x[off[i]:off[i] + len(LL[i].P)], LL[i].E) for i in ids}

def tourne(v, w):
    """fait tourner chaque v du vecteur rotation w (Rodrigues)"""
    a = np.linalg.norm(w, axis=1, keepdims=True); k = w / np.maximum(a, 1e-12); return v * np.cos(a) + np.cross(k, v) * np.sin(a) + k * (k * v).sum(1, keepdims=True) * (1 - np.cos(a))

def tendre(V, D, F, g, W, u, ech, z, w):
    """Surface sans pli : chaque arête du modèle, tournée comme le nerf (W), étirée de z le long de lui (u) et de ech en travers, donne une
    arête voulue ; on cherche les positions qui les respectent au mieux tout en restant près de V + D (poids w par sommet : fort sur les
    sections nettes, faible aux fourches et aux bouts, où deux sommets voisins suivent deux branches et où la surface se froissait)."""
    e = np.vstack([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); e = np.unique(np.sort(g[e], axis=1), axis=0); e = e[e[:, 0] != e[:, 1]]; a, b = e.T; n = len(V)
    if not len(e): return D
    M = coo_matrix((np.ones(2 * len(e)), (np.r_[a, b], np.r_[b, a])), (n, n)).tocsr(); m = np.maximum(np.asarray(M.sum(1)).ravel(), 1)[:, None]; X = np.c_[W, ech, z]
    for _ in range(12): X = .5 * X + .5 * (M @ X) / m  # la transformation varie doucement sur la surface
    def suit(k, v): t = (v * u[k]).sum(1, keepdims=True) * u[k]; return tourne(v * X[k, 3:4] + t * (X[k, 4:5] - X[k, 3:4]), X[k, :3])
    v = V[b] - V[a]; t = (suit(a, v) + suit(b, v)) / 2; q = 1 / np.maximum(np.linalg.norm(v, axis=1), 1e-4); q /= q.mean()
    B = coo_matrix((np.r_[-q, q], (np.r_[np.arange(len(e)), np.arange(len(e))], np.r_[a, b])), (len(e), n)).tocsr(); S = splu((B.T @ B + diags(w)).tocsc())
    return S.solve(np.asarray(B.T @ (t * q[:, None])) + w[:, None] * (V + D)) - V

def rayons(G, i, r, P):
    """rayon voulu (`calibre` de la fiche) à chaque nœud de la ligne"""
    L = Ligne(G, i); assert len(L.P) == len(P), i
    for o in r.get('origine', [])[:1]:
        d = np.linalg.norm(L.P - RG.Contexte(G, 'l').point(o['par']), axis=1) if 'par' in o else RG.Contexte(G, 'l').plus_proche(o['a'], L.P)[0]; L.arbre(L.P[L.bouts[int(np.argmin(d[L.bouts]))]])
    R = calibre(r, L.f) / 2e3
    if 'rameaux' in r:  # les rameaux s'affinent sur 6 mm en quittant le tronc
        d = cKDTree(L.P[L.tronc]).query(L.P)[0]; R *= 1 - (1 - r['rameaux']) * np.clip(d / .006, 0, 1)
    return R

def noeuds(V, P, x, E, F=None, ray=None):
    """[x, y, z, dx, dy, dz, ...] en dixièmes de millimètre : un nœud par sommet du maillage. Chaque section du tube suit sa ligne centrale ET
    tourne avec elle ; déplacée sans tourner, elle s'aplatissait dans les virages et avançait par paliers entre deux nœuds. ray : rayon voulu à chaque nœud (calibre)."""
    _, k, inv = np.unique(np.round(V * 2e4).astype(int), axis=0, return_index=True, return_inverse=True); V0 = V; V = V[np.sort(k)]; rang = np.empty(len(k), int); rang[np.argsort(k)] = np.arange(len(k)); g = rang[inv.ravel()]
    if not len(E): D = (x - P)[cKDTree(P).query(V)[1]]
    else:
        u, v = RG.unit(P[E[:, 1]] - P[E[:, 0]]), RG.unit(x[E[:, 1]] - x[E[:, 0]]); c = np.cross(u, v); n = np.linalg.norm(c, axis=1, keepdims=True); W = c / np.maximum(n, 1e-9) * np.arctan2(n, (u * v).sum(1, keepdims=True))
        S = np.zeros_like(P); m = np.zeros(len(P))  # rotation par nœud, lissée le long du nerf
        for j in (0, 1): np.add.at(S, E[:, j], W); np.add.at(m, E[:, j], 1)
        S /= np.maximum(m, 1)[:, None]
        for _ in range(3):
            T = np.zeros_like(S)
            for j in (0, 1): np.add.at(T, E[:, j], S[E[:, 1 - j]])
            S = .5 * S + .5 * T / np.maximum(m, 1)[:, None]
        # nouvelle ligne : une courbe (Hermite) par les nœuds, pas une ligne brisée
        nb = [[] for _ in P]
        for a, b in E: nb[a].append(b); nb[b].append(a)
        autre = lambda a, b: next((k for k in nb[a] if k != b), a) if len(nb[a]) == 2 else a
        ta = np.array([(x[b] - x[autre(a, b)]) * (.5 if autre(a, b) != a else 1) for a, b in E]); tb = np.array([(x[autre(b, a)] - x[a]) * (.5 if autre(b, a) != b else 1) for a, b in E])
        L = np.linalg.norm(x[E[:, 1]] - x[E[:, 0]], axis=1, keepdims=True); ta = RG.unit(ta) * L; tb = RG.unit(tb) * L
        best = np.full(len(V), 1e9); seg = np.zeros(len(V), int); T = np.zeros(len(V)); O = np.zeros_like(V); C = np.zeros_like(V); K = np.ones(len(V)); D = np.zeros_like(V); A = P[E[:, 0]]; B = P[E[:, 1]]; l2 = np.maximum(((B - A) ** 2).sum(1), 1e-12)
        ech = np.ones(len(V))
        if ray is not None:
            k = cKDTree(P).query(V)[1]; ech = (2 * ray / np.maximum(diametres(V0, F, P, E, P), 4e-4)).clip(.3, 7)
            for _ in range(2): ech = .5 * ech + .5 * np.bincount(E.ravel(), ech[E[:, ::-1]].ravel(), len(P)) / np.maximum(np.bincount(E.ravel(), minlength=len(P)), 1)
            # un sommet loin de sa ligne (éperon, embranchement non suivi) ne doit pas être projeté encore plus loin
            ech = ech[k]; k0 = k
        cand = cKDTree((A + B) / 2).query(V, k=min(12, len(E)))[1].reshape(len(V), -1)
        for q in cand.T:
            e = E[q]; t = np.clip(((V - A[q]) * (B[q] - A[q])).sum(1) / l2[q], 0, 1)[:, None]; o = V - (A[q] + t * (B[q] - A[q])); d = np.linalg.norm(o, axis=1); h = d < best - 1e-7
            N = (2 * t**3 - 3 * t**2 + 1) * x[e[:, 0]] + (t**3 - 2 * t**2 + t) * ta[q] + (3 * t**2 - 2 * t**3) * x[e[:, 1]] + (t**3 - t**2) * tb[q]; C[h] = N[h]; best[h] = d[h]; seg[h] = q[h]; T[h] = t[h, 0]; O[h] = o[h]
        e = E[seg]; W = S[e[:, 0]] + T[:, None] * (S[e[:, 1]] - S[e[:, 0]]); K = ech
        Q = V - O; dg = np.bincount(E.ravel(), minlength=len(P)); loin = lambda k: cKDTree(P[k]).query(Q)[0] if k.any() else np.full(len(V), 1.)
        f = np.minimum(np.clip((loin(dg > 2) - .003) / .004, 0, 1), np.clip((loin(dg < 2) - .001) / .002, 0, 1)); u = RG.unit(P[e[:, 1]] - P[e[:, 0]])
        u = RG.unit(np.array([(u[k] * np.sign(u[k] @ u[a])[:, None]).mean(0) for a, k in enumerate(cKDTree(Q).query_ball_point(Q, .004))]))
        if ray is not None:
            # loin des fourches et des bouts, chaque section est recentrée et mise au rayon voulu : agrandir l'écart à la ligne agrandissait
            # aussi les zigzags du modèle, et le nerf épaissi avait l'air d'un collier de perles
            # l'anneau d'un sommet : ses voisins à la même hauteur le long du nerf (0,5 mm). La ligne du modèle zigzague d'un anneau à l'autre
            M = np.zeros_like(V); Cm = np.zeros_like(V); la = np.clip(2.4 * ray[k0] / ech, .0025, .012)
            for a, k in enumerate(cKDTree(V).query_ball_point(V, la)): p = np.exp(-(((V[k] - V[a]) @ u[a]) / .0005) ** 2 / 2); M[a] = p @ V[k] / p.sum(); Cm[a] = p @ C[k] / p.sum()
            R = V - M; R -= u * (R * u).sum(1, keepdims=True); R = f[:, None] * R + (1 - f[:, None]) * O; C = f[:, None] * Cm + (1 - f[:, None]) * C; l = np.maximum(np.linalg.norm(R, axis=1), 1e-6); rv = ray[e[:, 0]] + T * (ray[e[:, 1]] - ray[e[:, 0]]); lim = 1.3 * rv
            K = np.where(l * ech > lim, np.maximum(lim / l, np.minimum(ech, 1)), ech); K = f * np.minimum(1.04 * rv / l, 8) + (1 - f) * K; O = R
        D = C + tourne(O, W) * K[:, None] - V
        if F is not None:
            la, lb = np.sqrt(l2), np.linalg.norm(x[E[:, 1]] - x[E[:, 0]], axis=1); c = (A + B) / 2; z = np.array([lb[k].sum() / la[k].sum() for k in cKDTree(c).query_ball_point(c, .006)])[seg].clip(.3, 6)
            D = tendre(V, D, np.asarray(F).reshape(-1, 3).astype(int), g, W, u, ech, z, .02 + np.maximum(f, .6 * np.clip((loin(dg > 2) - .003) / .004, 0, 1)) + .6 * (loin(dg < 2) < .0015))
    return [float(z) if z % 1 else int(z) for z in np.round(np.hstack([V, D]) * 1e4, 1).ravel()]

def base(k): return k[:-2] if k[-2:] in ('.l', '.r') else k

def corriger(c, dossier, regs, nerf, tours):
    """corrige un côté ; -> {(région, clé de data/nerfs.json): nœuds}. Le droit se résout dans le miroir du corps."""
    G = Geo(dossier); G = G.miroir() if c == 'r' else G; J = RG.pour(RG.charger(','.join(regs)), c); seuls = nerf.split(';') if nerf else list(J); bouge = []; out = {}; cle = {}
    for n in seuls:
        if J[n].get('fige'): continue
        try: i = G.id(n, 'l')
        except KeyError as e: print(e); continue
        pair = i.endswith('.l')
        if pair or c == 'l': bouge.append(n); cle[n] = n + '.' + c if pair else n  # un nerf médian n'a qu'une clé
    if not bouge: return out
    # un tronc déplacé avant ses branches les perdrait, ou toucherait un nerf voisin : les attaches se lisent sur le modèle
    ids = {G.id(n, 'l') for n in bouge}; nerfs = [i for i, v in G.m.items() if v[0]['sys'] == 'nervous' and i in G.boite and RG.est_nerf(i) and v[0]['side'] != 2]; fixes = [i for i in nerfs if i not in ids]
    # une branche tient à son tronc, jamais l'inverse : ancrés l'un à l'autre dans deux régions, ils dérivaient à chaque passage
    tronc = {(k if k + '.l' not in G.m else k + '.l'): {t for q in v.get('origine', []) for t in RG.liste(q.get('a', []))} for k, v in RG.pour(RG.charger(), c).items()}
    tenu = {i: [t for t in attaches(G, Ligne(G, i), nerfs) if (i[:-2] if i.endswith('.l') else i) not in tronc.get(t[1], ())] for i in ids}
    for f in glob.glob(DEP + '/*.json'):
        r = os.path.basename(f)[:-5]; v = json.load(open(f, encoding='utf8'))
        if r not in regs: appliquer(G, v)
        elif nerf: appliquer(G, {k: q for k, q in v.items() if base(k) not in seuls})
    S = resoudre(G, J, bouge, fixes, tenu, tours, c == 'l')
    for n in bouge:
        i = G.id(n, 'l'); P, x, E = S[i]; m = np.linalg.norm(x - P, axis=1).max() * 1e3; ray = rayons(G, i, J[n], P) if J[n].get('calibre') else None
        if m > .15 or ray is not None: out[J[n]['region'], cle[n]] = noeuds(G.m[i][1], P, x, E, G.m[i][2], ray)
        if m > 12: print('  %s (%s) : déplacé de %.0f mm au plus' % (n, c, m), flush=True)
    return out

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('dossier'); a.add_argument('regions'); a.add_argument('--nerf'); a.add_argument('--tours', type=int, default=80); a.add_argument('--cote', default='lr'); o = a.parse_args(); sys.stdout.reconfigure(encoding='utf8'); os.makedirs(DEP, exist_ok=True); reprendre()
    regs = o.regions.split(','); J = RG.charger(o.regions); seuls = o.nerf.split(';') if o.nerf else list(J); refaits = {n + '.' + c for n in seuls for c in o.cote} | (set(seuls) if 'l' in o.cote else set())
    with ProcessPoolExecutor(len(o.cote)) as X: R = list(X.map(corriger, o.cote, *([v] * len(o.cote) for v in (o.dossier, regs, o.nerf, o.tours))))
    for r in regs:
        f = os.path.join(DEP, r + '.json'); v = json.load(open(f, encoding='utf8')) if os.path.exists(f) else {}
        # une clé commune laissée par un ancien passage vaut pour les deux côtés : elle devient celle du côté qui n'est pas refait
        for n in seuls:
            if n in v and o.cote == 'l': v[n + '.r'] = v[n]
            if n in v and o.cote == 'r': v[n + '.l'] = v.pop(n)
        v = {k: q for k, q in v.items() if k not in refaits and base(k) in J}; v.update({k[1]: q for d in R for k, q in d.items() if k[0] == r})
        ecrire(f, lambda t: json.dump(v, open(t, 'w', encoding='utf8'), separators=(',', ':')))
    print(assembler(), 'clés dans data/nerfs.json')
