"""Audit des artères et des veines contre leurs règles (outils/vaisseaux/LISEZMOI.md).

    python outils/vaisseaux/mesurer.py DOSSIER [--region thorax] [--vaisseau "Azygos vein"] [--cote l|r|lr] [--tout] [--sans] [--resume] [--json f]
    python outils/vaisseaux/mesurer.py DOSSIER --formes [--region thorax]   # sans fiches : défauts de forme de tous les vaisseaux

DOSSIER : extraction faite avec "?avant-vaisseaux" ; les vaisseaux refaits (deplacements/) y sont posés, sauf --sans."""
import argparse, glob, json, os, sys, time
from commun import *
import refaire as RF
import audit as AN
from audit import Ligne
LIB = {'nerf': "n'entre dans aucun autre vaisseau", 'vaisseau': "n'entre dans aucun nerf", 'continu': "d'un seul tenant, chaque morceau attaché", 'origine': 'rejoint son tronc'}
AN.UNIV.update(LIB)

def anneaux(G, i):
    k, w, f, T, cc = G.tubes(i); V = G.m[i][1][k]; return [(q, V[t['R']]) for q, t in enumerate(T) if t]

def formes(G, i, r={}):
    """défauts de la surface : [(règle, tient, mesure, énoncé)]"""
    out = []; pire = []; n = m = 0
    for q, A in anneaux(G, i):
        C = A.mean(1); d = np.linalg.norm(A - C[:, None], axis=2); r0 = d.mean(1); u = A - C[:, None]; s = np.linalg.svd(u, compute_uv=False); plat = s[:, 1] / np.maximum(s[:, 0], 1e-9); b = slice(4, -4) if len(A) > 12 else slice(0, None); n += len(plat[b]); z = plat[b] < .6; m += z.sum()
        pire += [(plat[b][j], C[b][j]) for j in np.where(z)[0]]
    if n: out.append(('ecrase', m <= .02 * n, '%d/%d sections aplaties' % (m, n) + (' ; la pire en (%.0f, %.0f, %.0f)' % tuple(min(pire, key=lambda x: x[0])[1] * 1e3) if pire else ''), 'section ronde partout'))
    n = m = 0; w = None
    for q, A in anneaux(G, i):
        C = A.mean(1); r0 = RF_ray(A); b = slice(5, -5) if len(A) > 14 else slice(1, -1); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]
        if len(r0) < 15: continue
        med = np.array([np.median(r0[np.abs(s - x) < max(.006, 3 * r0[j])]) for j, x in enumerate(s)]); e = np.abs(r0 / np.maximum(med, 1e-6) - 1)[b]; n += len(e); m += (e > .35).sum()
        if len(e) and (w is None or e.max() > w[0]): w = (e.max(), C[b][e.argmax()])
    if n: out.append(('regulier', m <= .02 * n, '%d/%d sections étranglées ou renflées' % (m, n) + (' ; la pire en (%.0f, %.0f, %.0f)' % tuple(w[1] * 1e3) if m else ''), 'épaisseur régulière'))
    return out
RF_ray = rayon_anneau

def bouts(G, L, tous):
    """chaque bout : (nœud, rayon, tronc touché ou None, distance d'axe à axe, bout à bout ?, rayon du tronc, angle)"""
    out = []; G.squelette(L.i); ends = {b for o, n, q, g in G.morceaux[L.i] if g is not None for b in (o, o + n - 1)} | {b for b in range(len(L.P)) if len(G.sk[L.i][2][b]) <= 1}
    for b in sorted(ends):
        p = L.P[b]; best = None; nb = list(G.sk[L.i][2][b]); d0 = RG.unit(p - L.P[nb[0]]) if nb else np.zeros(3)
        for j in tous:
            if (p < G.boite[j][0] - .003).any() or (p > G.boite[j][1] + .003).any(): continue
            Q, R, E, dgr, ci = G.aretes(j)
            if j == L.i: E = E[ci[E[:, 0]] != ci[b]]  # un autre morceau du même vaisseau
            if not len(E): continue
            a, c = Q[E[:, 0]], Q[E[:, 1]]; u = c - a; t = np.clip(((p - a) * u).sum(1) / np.maximum((u * u).sum(1), 1e-12), 0, 1); d = np.linalg.norm(a + t[:, None] * u - p, axis=1); k = d.argmin(); r = R[E[k, 0]] + t[k] * (R[E[k, 1]] - R[E[k, 0]])
            if d[k] - r - L.R[b] < .0015 and (best is None or d[k] - r < best[0]): dg = (t[k] in (0, 1)) and dgr[E[k, int(t[k])]] == 1; best = (d[k] - r, j, d[k], dg, r, np.degrees(np.arccos(np.clip(abs(d0 @ RG.unit(u[k])), 0, 1))))
        out.append((b, L.R[b]) + (best[1:] if best else (None, None, False, None, None)))
    return out

def auditer(G, cote, J, filtre=None, univ=True):
    J = {n: r for n, r in J.items() if (not filtre or any(q == n for q in filtre.split(';')) or filtre.lower() in n.lower()) and (cote == 'l' or n + '.r' in G.m or n not in G.m)}
    tous = [i for i in G.vaisseaux()]; res = [q for q in AN.auditer(G, cote, J, tous) if q['regle'] != 'nerf' and not (q['regle'] == 'couvert' and J[q['nerf']].get('mineur'))]; K = RG.pour(J, cote); K_ = RG.pour(RG.charger(), cote); X = RG.Contexte(G, cote)
    for n, r in K.items():
        try: i = X.id(n)
        except KeyError: continue
        def note(regle, ok, mes, txt): res.append({'nerf': n, 'cote': cote, 'region': r['region'], 'regle': regle, 'ok': bool(ok), 'limite': '' if ok else r.get('limites', {}).get(regle, ''), 'mesure': mes, 'src': '', 'txt': txt})
        for q in formes(G, i, r): note(*q)
        # croisements : loin de tout point où les deux vaisseaux se rejoignent (près de là, ils se recouvrent forcément)
        L = Ligne(G, i); P, R = L.P, L.R; ex = {z for t in r.get('traverse', []) if t != '*' for z in X.ids(t)}; T = []; lo, hi = G.boite[i]
        for j in tous:
            if j == i or j in ex or (G.boite[j][0] > hi).any() or (G.boite[j][1] < lo).any(): continue
            k = G.proche(j, P)[0] < -.0002
            if not k.any(): continue
            if G.vrai[j] == G.vrai[i]:
                M = Ligne(G, j); a, b = P[L.bouts], M.P[M.bouts]; ra, rb = R[L.bouts], M.R[M.bouts]; D = np.linalg.norm(a[:, None] - b[None], axis=2); m = D < 1.5 * np.maximum(ra[:, None], rb[None]); J_ = [a[G.proche(j, a)[0] < ra * .5 + .0005], b[G.proche(i, b)[0] < rb * .5 + .0005], a[m.any(1)]]; J_ = np.vstack(J_)
                if len(J_): k &= cKDTree(J_).query(P)[0] > np.maximum(.012, 2.5 * (R + np.median(M.R)))
            if k.any(): T.append((int(k.sum()), j, P[k][0] * 1e3))
        s_ = sum(x[0] for x in T); note('croise', s_ <= 1, '%d/%d points ; ' % (s_, len(P)) + ', '.join('%s (%d, vers (%.0f, %.0f, %.0f))' % (j, k, *p) for k, j, p in sorted(T, key=lambda x: -x[0])[:5]), "n'entre dans aucun autre vaisseau")
        B = bouts(G, L, [j for j in tous if G.vrai[j] == G.vrai[i]])
        fils = {z for m, q in K_.items() if any(n in RG.liste(o.get('a', [])) for o in q.get('origine', [])) and (m + '.' + cote in G.m or m in G.m) for z in [X.id(m)]}  # ses branches : lui peut être plus gros
        mal = ['(%.0f, %.0f, %.0f) dans %s : axes à %.1f mm, rayons %.1f et %.1f' % (*(L.P[b] * 1e3), j, d * 1e3, rb * 1e3, rt * 1e3) for b, rb, j, d, bb, rt, an in B if j and (d > max(.35 * rt, .0008) or (rb > 1.12 * rt and j not in fils))]
        note('raccord', not mal, '%d raccord(s) mal ajusté(s) ; ' % len(mal) + ' | '.join(mal[:4]), "chaque bout entre dans l'axe de son tronc, sans être plus gros que lui")
        fins = [X.ids(o['a']) if 'a' in o else [] for o in r.get('fin', [])]; fp = [X.point(o['par']) for o in r.get('fin', []) if 'par' in o]
        lib = [(b, rb) for b, rb, j, *_ in B if j is None and not any(G.proche(k, L.P[b])[0][0] < .004 for z in fins for k in z) and not any(np.linalg.norm(L.P[b] - q) < .01 for q in fp)]
        note('bouts', len(lib) <= r.get('libres', 0), '%d bout(s) dans le vide (%d admis) : ' % (len(lib), r.get('libres', 0)) + ' '.join('(%.0f, %.0f, %.0f) r %.1f' % (*(L.P[b] * 1e3), rb * 1e3) for b, rb in lib[:12]), "chaque bout rejoint un vaisseau ou l'organe de `fin`")
    return res

def poser(G):
    for f in sorted(glob.glob(RF.DEP + '/*.npz')): RF.appliquer(G, f)

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('dossier'); a.add_argument('--region'); a.add_argument('--vaisseau'); a.add_argument('--cote', default='l'); a.add_argument('--tout', action='store_true'); a.add_argument('--json'); a.add_argument('--sans', action='store_true'); a.add_argument('--resume', action='store_true'); a.add_argument('--formes', action='store_true')
    o = a.parse_args(); tour('calcul'); sys.stdout.reconfigure(encoding='utf8'); t = time.time(); G = GeoV(o.dossier)
    if not o.sans: poser(G)
    if o.formes: J = {(i[:-2] if i[-2:] in ('.l', '.r') else i): {'region': '-', 'regles': [], 'libre': True, 'pli': 80} for i in G.vaisseaux()}
    else: J = RG.charger(o.region)
    for r in J.values():
        if r.get('calibre') == 'modele': del r['calibre']  # la valeur par défaut
    res = [r for c in o.cote for r in auditer(G, c, J, o.vaisseau)]; der = None
    for r in res:
        if (r['ok'] and not o.tout) or o.resume: continue
        if (r['nerf'], r['cote']) != der: der = (r['nerf'], r['cote']); print('\n%s (%s)' % der)
        print('  %s %-8s %s%s : %s' % ('ok ' if r['ok'] else 'lim' if r['limite'] else 'NON', r['regle'], r['txt'], ' [' + r['src'] + ']' if r['src'] else '', r['mesure'] + (' — limite : ' + r['limite'] if r['limite'] else '')))
    N = {}; Q = {}
    for r in res: x = N.setdefault((r['nerf'], r['cote']), [0, 0]); x[0] += r['ok']; x[1] += 1; y = Q.setdefault(r['regle'], [0, 0]); y[0] += not r['ok']; y[1] += 1
    print('\n' + ', '.join('%s %d/%d' % (k, *v) for k, v in Q.items() if v[0]), '(écarts)')
    print('%d règles sur %d tiennent ; %d vaisseaux sur %d tout à fait conformes (%.0f s)' % (sum(r['ok'] for r in res), len(res), sum(a == b for a, b in N.values()), len(N), time.time() - t))
    print('%d écarts expliqués par une limite du modèle, %d sans explication' % (sum(bool(r['limite']) for r in res), sum(not r['ok'] and not r['limite'] for r in res)))
    if o.json: json.dump(res, open(o.json, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
