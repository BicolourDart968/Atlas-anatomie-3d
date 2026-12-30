"""Audit des trajets des nerfs contre leurs règles (outils/nerfs/LISEZMOI.md).

    python outils/nerfs/audit.py DOSSIER [--region ms-haut,ms-bas] [--nerf "Median nerve"] [--cote l|r|lr] [--tout] [--json f] [--sans]

DOSSIER : extraction de la géométrie SANS cette étape (extraire.mjs DOSSIER "?avant-nerfs"). Les déplacements de data/nerfs.json y sont
appliqués avant la mesure, sauf --sans. --deja : la géométrie est déjà celle de l'atlas (extraction sans "?avant-nerfs"), ne rien ajouter."""
import argparse, json, os, sys, time
import geo  # avant numpy : un seul fil par processus
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components, dijkstra, minimum_spanning_tree
from geo import Geo, ROOT, TUBES, aplati, diametres
import regles as RG

UNIV = {'continu': "d'un seul tenant, chaque morceau attaché", 'origine': 'naît de son tronc', 'fin': 'atteint sa cible', 'os': "n'entre dans aucun os",
        'muscle': "ne traverse aucun muscle non déclaré", 'vaisseau': "n'entre dans aucun vaisseau", 'nerf': "ne se confond avec aucun autre nerf", 'pli': 'sans coude ni zigzag', 'calibre': 'épaisseur demandée (± 15 %)', 'suite': "se prolonge sans coupure ni saut d'épaisseur", 'couvert': 'trajet décrit par ses règles'}

def souder(P, R, e):
    """beaucoup de nerfs sont faits de plusieurs maillages qui se touchent : relie chaque bout au morceau qu'il touche. -> arêtes, composantes"""
    n = len(P); e = [tuple(x) for x in e]
    while True:
        E = np.array(e, int).reshape(-1, 2); c = connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (n, n)), False)[1]; d = np.bincount(E.ravel(), minlength=n); best = None
        if c.max() == 0: return E, c
        for b in np.where(d <= 1)[0]:
            o = np.where(c != c[b])[0]; g = np.linalg.norm(P[o] - P[b], axis=1) - np.maximum(R[o], R[b]); i = g.argmin()
            if g[i] < .0015 and (best is None or g[i] < best[0]): best = (g[i], b, o[i])
        if best is None: return E, c
        e.append((best[1], best[2]))

class Ligne:
    """ligne centrale d'un nerf : arbre, tronc (du bout d'origine au bout le plus lointain), position f le long du trajet"""
    def __init__(s, G, i, pres=None):
        s.i = i; s.P, s.R, nb, s.comp, _ = G.squelette(i); n = len(s.P); e = np.array([(a, b) for a in range(n) for b in nb[a] if a < b], int).reshape(-1, 2); n0 = len(e); e, s.comp = souder(s.P, s.R, e); s.soudes = e[n0:]
        w = np.linalg.norm(s.P[e[:, 0]] - s.P[e[:, 1]], axis=1) + 1e-6; T = minimum_spanning_tree(coo_matrix((w, (e[:, 0], e[:, 1])), (n, n))); s.M = T + T.T; T = T.tocoo(); s.E = np.c_[T.row, T.col]
        s.nb = [[] for _ in range(n)]
        for a, b in s.E: s.nb[a].append(b); s.nb[b].append(a)
        s.bouts = [a for a in range(n) if len(s.nb[a]) <= 1]; s.bouts += s.racines(); s.arbre(pres)
    def racines(s):
        """nœuds d'où toutes les branches partent du même côté (V, éventail) : la racine d'un nerf, donc un bout, bien qu'elle ait
        plusieurs voisins. Vrai à 2 et à 5 nœuds de distance : une crosse (nerf laryngé récurrent) n'en est pas une."""
        def loin(p, q, m):
            for _ in range(m - 1):
                n = [k for k in s.nb[q] if k != p]
                if len(n) != 1: break
                p, q = q, n[0]
            return s.P[q]
        def eventail(a, m):
            # branches vues depuis a ; un voisin très proche (soudure) est ouvert à son tour
            V, vus, pile = [], {a}, [a]
            while pile:
                c = pile.pop()
                for k in s.nb[c]:
                    if k in vus: continue
                    vus.add(k)
                    if np.linalg.norm(s.P[k] - s.P[a]) < .002: pile.append(k)
                    else: V.append(loin(c, k, m) - s.P[a])
            if len(V) < 2: return False
            U = np.array(V) / np.linalg.norm(V, axis=1, keepdims=True); return (U @ U.T).min() > .3
        return [a for a in range(len(s.P)) if len(s.nb[a]) > 1 and eventail(a, 2) and eventail(a, 5)]
    def arbre(s, pres=None):
        """pres : point près duquel est l'origine"""
        p = s.P[s.bouts]; h = np.linalg.norm(p - pres, axis=1) if pres is not None else np.linalg.norm(p - [0, np.clip(p[:, 1].mean(), .95, 1.45), -.05], axis=1)
        s.o = s.bouts[int(np.argmin(h))]; d, pr = dijkstra(s.M, False, s.o, return_predecessors=True); d[~np.isfinite(d)] = -1; k = int(np.argmax(d)); s.f = np.where(d < 0, .5, d / max(d[k], 1e-9)); s.long = d[k]; L = [k]
        while L[-1] != s.o: L.append(pr[L[-1]])
        s.tronc = np.array(L[::-1])

def calibre(r, f):
    """diamètre voulu (mm) à la position f : un nombre, ou plusieurs valeurs également espacées du début à la fin"""
    c = np.atleast_1d(np.array(r['calibre'], float)); return np.interp(f, np.linspace(0, 1, len(c)), c) if len(c) > 1 else np.full(len(f), c[0])

def milieu(Q, d=.004):
    """points d'un trajet à plus de 4 mm de ses bouts : la surface qui ferme un bout compte dans l'aire et fausse le diamètre"""
    c = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; k = (c > d) & (c < c[-1] - d); return k if k.any() else np.abs(c - c[-1] / 2) <= np.abs(c - c[-1] / 2).min() + 1e-9

def jonction(G, L, K):
    """où deux nerfs se prolongent : écart entre les deux lignes (mm), et diamètre de chacun entre 3 et 15 mm de là"""
    D = np.linalg.norm(L.P[:, None] - K.P[None], axis=2); a, b = np.unravel_index(D.argmin(), D.shape)
    def diam(Q, p):
        d = np.linalg.norm(Q.P - p, axis=1); k = (d > .003) & (d < .015); return 1e3 * float(np.median(diametres(G.m[Q.i][1], G.m[Q.i][2], Q.P, Q.E, Q.P[k] if k.any() else Q.P)))
    return D[a, b] * 1e3, diam(L, L.P[a]), diam(K, K.P[b])

def attaches(G, L, ids, marge=.0015):
    """bouts de L au contact d'un autre nerf : (noeud, nerf, distance d'axe à axe)"""
    A = []
    for b in L.bouts:
        best = None
        for j in ids:
            if j == L.i or (L.P[b] < G.boite[j][0] - .004).any() or (L.P[b] > G.boite[j][1] + .004).any(): continue
            d = G.proche(j, L.P[b])[0][0] - L.R[b]
            if d < marge and (best is None or d < best[2]): best = (b, j, d)
        if best: A.append(best)
    return A

def auditer(G, cote, J, nerfs_ids, filtre=None):
    J = RG.pour(J, cote)
    X = RG.Contexte(G, cote); res = []; solides = [i for i in G.m if RG.est_plein(G, i)]; vaiss = [i for i, v in G.m.items() if v[0]['sys'] in ('arteries', 'veins') and i in G.boite]
    for n, r in J.items():
        if filtre and filtre.lower() not in n.lower(): continue
        def note(regle, ok, mes, src='', txt='', src_regle=False, lim_=''): res.append({'nerf': n, 'cote': cote, 'region': r['region'], 'regle': regle, 'ok': bool(ok), 'limite': '' if ok else r.get('limites', {}).get(regle, '') if not src_regle else lim_, 'mesure': mes, 'src': src, 'txt': txt or UNIV.get(regle, '')})
        try: i = X.id(n)
        except KeyError as e: note('origine', False, str(e)); continue
        L = Ligne(G, i); P, R, f = L.P, L.R, L.f; A = attaches(G, L, nerfs_ids); lo, hi = G.boite[i]
        # origine : chaque tronc déclaré reçoit un bout du nerf ; le premier donne le bout proximal
        for k, o in enumerate(r.get('origine', [])):
            try:
                if 'par' in o: d = np.linalg.norm(P - X.point(o['par']), axis=1); d = d - o.get('d', 8) / 1e3 + .0015; b = np.array(L.bouts)[np.argmin(d[L.bouts])]
                else: d = X.plus_proche(o['a'], P)[0] - R; b = np.array(L.bouts)[np.argmin(d[L.bouts])]; d = d - o.get('d', 1.5) / 1e3 + .0015
                # un tronc qui naît d'une racine modélisée à part : c'est elle qui le touche
                note('origine', d[b] <= .0015, 'bout à %.1f mm de la limite' % ((d[b] - .0015) * 1e3), o.get('src', ''), 'naît de : ' + str(o.get('a') or o['par']))
                if k == 0: L.arbre(P[b]); f = L.f
            except KeyError as e: note('origine', False, str(e), '', str(o))
        for o in r.get('fin', []):
            try: d = (np.linalg.norm(P - X.point(o['par']), axis=1) - o.get('d', 8) / 1e3) if 'par' in o else X.plus_proche(o['a'], P)[0] - R - o.get('d', 2) / 1e3; b = d.argmin(); note('fin', d[b] <= 0, 'à %.1f mm de la limite' % (d[b] * 1e3), o.get('src', ''), 'atteint : ' + str(o.get('a') or o['par']))
            except KeyError as e: note('fin', False, str(e), '', str(o))
        cs = set(L.comp); att = {a[0] for a in A}; seul = [c for c in cs if not any(L.comp[b] == c for b in att)]
        note('continu', len(cs) == 1 or not seul, '%d morceau(x), %d sans attache' % (len(cs), len(seul)))
        # obstacles
        tr = r.get('traverse', []); tous = '*' in tr; ex = set()
        for t in tr:
            if t != '*': ex |= set(X.ids(t))
        pire = {'os': [], 'muscle': []}
        for j in solides:
            a, b = G.boite[j]
            if j in ex or (a > hi).any() or (b < lo).any() or (tous and G.sys(j) == 'muscular'): continue
            m = ((P > a) & (P < b)).all(1)
            if not m.any(): continue
            d = G.champ(j)(P[m]); os_ = G.sys(j) == 'skeletal'; k = (d < 0 if os_ else d < -RG.PROF).sum()
            if k: pire['os' if os_ else 'muscle'].append((int(k), j, -d.min() * 1e3))
        for q in ('os', 'muscle'):
            s = sum(x[0] for x in pire[q]); lim = 0 if q == 'os' else max(1, .03 * len(P)); note(q, s <= lim, '%d/%d points ; ' % (s, len(P)) + ', '.join('%s (%d, %.1f mm)' % (j, k, d) for k, j, d in sorted(pire[q], reverse=True)[:5]))
        for q, S in (('vaisseau', vaiss), ('nerf', nerfs_ids)):
            T = []; proche_att = np.zeros(len(P), bool)
            for b, j, d in A: proche_att |= np.linalg.norm(P - P[b], axis=1) < .012
            for j in S:
                if j == i or j in ex or (G.boite[j][0] > hi).any() or (G.boite[j][1] < lo).any(): continue
                d = G.proche(j, P)[0]; k = d < -.0002  # l'axe du nerf entre dans l'autre tube
                if q == 'nerf':
                    k &= ~proche_att  # une branche se détache de son tronc : ils se touchent là
                    if k.any():
                        Lj = Ligne(G, j)
                        for b, jj, _ in attaches(G, Lj, [i]): k &= np.linalg.norm(P - Lj.P[b], axis=1) > .012
                if k.any(): T.append((int(k.sum()), j))
            s = sum(x[0] for x in T); note(q, s <= (0 if q == 'vaisseau' else 1), '%d/%d points ; ' % (s, len(P)) + ', '.join('%s (%d)' % (j, k) for k, j in sorted(T, reverse=True)[:5]))
        # plis : angle entre les directions des 8 mm d'avant et des 8 mm d'après, sur le tronc ; un coude voulu se déclare ("pli": degrés)
        Q = P[L.tronc]; c = np.r_[0, np.cumsum(np.linalg.norm(np.diff(Q, axis=0), axis=1))]; lim = r.get('pli', 50)
        if c[-1] > .02:
            s = np.arange(0, c[-1], .002); q = np.c_[[np.interp(s, c, Q[:, k]) for k in range(3)]].T; w = 4; u = RG.unit(q[w:] - q[:-w]); an = np.degrees(np.arccos(np.clip((u[:-w] * u[w:]).sum(1), -1, 1))); k = int(an.argmax()); x = q[k + w] * 1e3
            corde = np.array([np.linalg.norm(q[min(a + 15, len(q) - 1)] - q[a]) / (.002 * (min(a + 15, len(q) - 1) - a)) for a in range(0, len(q) - 5, 3)]) if len(q) > 6 else np.ones(1)
            note('pli', an.max() <= lim and corde.min() >= .8, 'coude de %d° en (%.0f, %.0f, %.0f), sinuosité %.2f' % (an.max(), *x, corde.min()))
        if r.get('calibre'):
            z = L.tronc[milieu(P[L.tronc])]; v = calibre(r, f[z]); d = 1e3 * diametres(G.m[i][1], G.m[i][2], P, L.E, P[z]) * aplati(i, P[z]); e = np.abs(d / v - 1); note('calibre', (e <= .15).mean() >= .85, '%.1f à %.1f mm, voulu %s' % (*np.percentile(d, [10, 90]), r['calibre']))
        # un tronc et son prolongement (faisceau -> nerf) : même ligne, épaisseurs voisines
        for t in r.get('suite', []):
            try: d, a, b = jonction(G, L, Ligne(G, X.id(t))); note('suite', d <= 1.5 and max(a, b) / min(a, b) <= 1.35, 'écart %.1f mm, diamètres %.1f et %.1f mm' % (d, a, b), '', 'se prolonge par : ' + t)
            except KeyError as e: note('suite', False, str(e))
        # règles propres
        vu = np.zeros(len(P), bool); T = np.zeros(len(P), bool); T[L.tronc] = True
        for g in r.get('regles', []):
            K = np.arange(len(P)) if g.get('toutes') else L.tronc
            try:
                ok, part, mes = RG.mesure(X, g, P[K], R[K], f[K])
                if g['t'] == 'passe': vu |= np.linalg.norm(P - X.point(g['par']), axis=1) < .015
                else: vu[K] |= X.fenetre(g.get('ou'), P[K], f[K])
            except KeyError as e: ok, mes = False, str(e)
            note(g['t'], ok, mes, g.get('src', ''), g['txt'], True, g.get('limite', ''))
        note('couvert', vu[L.tronc].mean() >= .8, '%d %% du tronc' % (100 * vu[L.tronc].mean()))
    return res

def appliquer(G, D):
    """déplacements de data/nerfs.json : « nerf.l » et « nerf.r » pour un côté, « nerf » pour les deux (ou pour le côté qui n'a pas le sien)"""
    for n, v in D.items():
        N = np.array(v, float).reshape(-1, 6) / 1e4
        if n[-2:] in ('.l', '.r'):
            b = n[:-2]; c = n[-1] if not G.source else 'lr'['rl'.index(n[-1])]; T = {b + '.' + c if b + '.' + c in G.m else b}
        else: T = {n, n + '.l', n + '.r'}; T -= {n + '.' + (c if not G.source else 'lr'['rl'.index(c)]) for c in 'lr' if n + '.' + c in D}
        for i in T & set(G.m): G.deplacer(i, N)

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('dossier'); a.add_argument('--region'); a.add_argument('--nerf'); a.add_argument('--cote', default='l'); a.add_argument('--tout', action='store_true'); a.add_argument('--json'); a.add_argument('--sans', action='store_true'); a.add_argument('--deja', action='store_true'); a.add_argument('--resume', action='store_true')
    o = a.parse_args(); sys.stdout.reconfigure(encoding='utf8'); t = time.time(); G = Geo(o.dossier); f = os.path.join(ROOT, 'data/nerfs.json')
    if not o.sans and not o.deja and os.path.exists(f): appliquer(G, json.load(open(f, encoding='utf8')))
    J = RG.charger(o.region); ids = [i for i, v in G.m.items() if v[0]['sys'] == 'nervous' and i in G.boite and RG.est_nerf(i)]; res = []
    for c in o.cote: res += auditer(G, c, J, ids, o.nerf)
    der = None
    for r in res:
        if r['ok'] and not o.tout or o.resume: continue
        if (r['nerf'], r['cote']) != der: der = (r['nerf'], r['cote']); print('\n%s (%s)' % der)
        print('  %s %-8s %s%s : %s' % ('ok ' if r['ok'] else 'lim' if r['limite'] else 'NON', r['regle'], r['txt'], ' [' + r['src'] + ']' if r['src'] else '', r['mesure'] + (' — limite : ' + r['limite'] if r['limite'] else '')))
    N = {}
    for r in res: x = N.setdefault((r['nerf'], r['cote']), [0, 0]); x[0] += r['ok']; x[1] += 1
    print('\n%d règles sur %d tiennent ; %d nerfs sur %d tout à fait conformes (%.0f s)' % (sum(r['ok'] for r in res), len(res), sum(a == b for a, b in N.values()), len(N), time.time() - t))
    print('%d écarts expliqués par une limite du modèle, %d sans explication' % (sum(bool(r['limite']) for r in res), sum(not r['ok'] and not r['limite'] for r in res)))
    if o.json: json.dump(res, open(o.json, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
