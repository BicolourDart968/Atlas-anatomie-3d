"""Déforme les muscles d'une région pour que leurs règles tiennent (outils/muscles/LISEZMOI.md) : écrit deplacements/<région>.json, puis les
réunit dans data/muscles.json.

    python outils/muscles/corriger.py DOSSIER tout              # toutes les régions ensemble : les voisins se partagent le chemin
    python outils/muscles/corriger.py DOSSIER jambe-pied [--muscle "Soleus;Plantaris"] [--tours 25] [--sec]
    python outils/muscles/corriger.py DOSSIER --suivre        # gaines et bourses, une fois les régions finies
    python outils/muscles/corriger.py --reunir

Méthode. La surface d'un muscle suit des nœuds (un tous les 2 à 6 mm) : chaque sommet prend le déplacement lissé des nœuds voisins, de position
et d'orientation proches. À chaque tour, les points entrés dans un os ou dans un voisin reçoivent une cible juste dehors (deux muscles se partagent le
chemin), une attache décollée est tirée vers son relief, et un système linéaire trouve le champ le plus lisse qui y répond. Les points déjà
posés contre l'os sont retenus. Muscles et os du modèle sont symétriques : le calcul se fait à gauche et vaut pour les deux côtés."""
import argparse, functools, glob, json, os, sys, time
from concurrent.futures import ThreadPoolExecutor
import corps
import numpy as np
from scipy.interpolate import RBFInterpolator
from scipy.sparse import coo_matrix, csr_matrix, diags, identity, vstack
from scipy.sparse.linalg import splu
from scipy.spatial import cKDTree
from corps import AUTRES, ICI, MU, ROOT, Corps, normales, poids, souder
import regles as RG

DEP = os.path.join(ICI, 'deplacements'); MIROIR = np.array([-1, 1, 1.])
FILS = 2
MARGE_OS, MARGE_MU = .0002, .0002  # on vise juste dehors : ces muscles se touchent dans le corps

class Piece:
    """un muscle à déformer (en x positif) : points de contrôle S = B V, déplacement W D"""
    def __init__(s, G, i, f, lisse=1.):
        s.i = i; s.f = f; s.V = G.brut[i]; s.F = G.m[i][2]; c = f.get('corrige', {}); A = np.linalg.norm(np.cross(s.V[s.F[:, 1]] - s.V[s.F[:, 0]], s.V[s.F[:, 2]] - s.V[s.F[:, 0]]), axis=1) / 2
        s.pas = c.get('pas', float(np.clip(np.sqrt(A.sum()) / 14 * 1e3, 1.5, 6))) / 1e3; s.h = round(c.get('portee', 2.6) * s.pas * 1e3, 1) / 1e3; N = normales(s.V, s.F)
        # points de contrôle : sommets, puis triangles recoupés tous les 2 mm
        t = np.where(A > 4e-6)[0]; k = np.minimum(np.ceil(A[t] / 4e-6).astype(int), 400); j = np.repeat(t, k); m = np.arange(len(j)) - np.repeat(np.cumsum(k) - k, k); r1 = np.sqrt((m + .5) / np.repeat(k, k)); r2 = m * .6180339887 % 1; b = np.stack([1 - r1, r1 * (1 - r2), r1 * r2], 1)
        w, n = souder(s.V); un = np.unique(w, return_index=True)[1]; un = un[np.isin(un, s.F) | True]; I = np.concatenate([np.arange(len(un)), np.repeat(np.arange(len(j)) + len(un), 3)]); J = np.concatenate([un, s.F[j].ravel()]); s.B = csr_matrix((np.concatenate([np.ones(len(un)), b.ravel()]), (I, J)), (len(un) + len(j), len(s.V)))
        s.S = s.B @ s.V; a = np.bincount(cKDTree(s.S).query(G.points(i)[0])[1], G.points(i)[1], len(s.S)); s.a = np.minimum(a / s.pas ** 2, 1) + .02
        # nœuds : sous-ensemble espacé de `pas` dans l'espace (position, normale)
        Q = np.hstack([s.S, (s.B @ N) * corps.POIDS_N]); o = np.random.default_rng(1).permutation(len(Q)); T = cKDTree(Q); pris = np.zeros(len(Q), bool); L = []
        for q in o:
            if not pris[q]: L.append(q); pris[T.query_ball_point(Q[q], s.pas)] = True
        L = np.array(L); n = s.B[L] @ N; n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)
        # arrondis comme dans le fichier : le champ calculé est exactement celui de l'atlas
        s.K = np.hstack([np.round(s.S[L] * 1e4) / 1e4, np.round(n * 100) / 100]); s.Wv = poids(s.V, N, s.K, s.h); s.W = (s.B @ s.Wv).tocsr(); K = len(s.K); s.D = np.zeros((K, 3)); s.U = np.zeros((len(s.S), 3))
        R = np.hstack([s.K[:, :3], s.K[:, 3:] * corps.POIDS_N]); P = cKDTree(R).query_pairs(s.h * .75, output_type='ndarray'); g = np.exp(-(np.linalg.norm(R[P[:, 0]] - R[P[:, 1]], axis=1) / s.pas) ** 2 / 2) if len(P) else np.zeros(0)
        M = coo_matrix((g, (P[:, 0], P[:, 1])), (K, K)); M = M + M.T; d = np.asarray(M.sum(1)).ravel(); Lp = diags(d) - M; Ln = diags(1 / np.maximum(d, 1e-6)) @ Lp
        s.raide = (.25 * Lp + 12 * (Ln.T @ Ln)).tocsc(), .004 * identity(K).tocsc(); s.lisser(c.get('lisse', 1.) * lisse); s.actif = np.zeros(len(s.S)); s.but = np.zeros((len(s.S), 3)); s.fixe = np.zeros(len(s.S))
    def lisser(s, l): s.l = l; s.reg = (s.raide[0] * l + s.raide[1]).tocsc()
    def X(s): return s.S + s.U
    def resoudre(s, w, T):
        """w : poids des points, T : déplacement voulu"""
        w = w * s.a; A = s.W.T @ diags(w + s.fixe * s.a) @ s.W + s.reg; return splu(A.tocsc()).solve(s.W.T @ (T * w[:, None]))
    def fiche(s):
        D = np.round(s.D * 1e5); T = cKDTree(np.hstack([s.K[:, :3], s.K[:, 3:] * corps.POIDS_N])); fort = np.linalg.norm(D, axis=1) >= 3
        if not fort.any(): return None
        garde = np.zeros(len(D), bool)
        for q in T.query_ball_point(T.data[fort], 2 * s.h): garde[q] = True
        D[~fort] = 0; return {'h': round(s.h * 1e3, 1), 'n': [int(x) for x in np.hstack([np.round(s.K[:, :3] * 1e4), np.round(s.K[:, 3:] * 100), D])[garde].ravel()]}

class Voisin:
    """un obstacle : son champ d'origine, lu à la place qu'il a après son propre déplacement"""
    def __init__(s, G, i, X, piece=None, miroir=False):
        s.i = i; s.C = G.champ(i); s.p = piece; s.m = miroir
        if piece is not None: s.C = X.brut_champ(piece.i); s.T = cKDTree(piece.S)
    def retour(s, P):
        if s.p is None: return P, 0
        P = P * MIROIR if s.m else P; U = s.p.U
        # point fixe : x0 + u(x0) = x
        q = P
        for _ in range(2): d, k = s.T.query(q, k=4); w = 1 / (d + 5e-4) ** 2; u = (U[k] * w[:, :, None]).sum(1) / w.sum(1, keepdims=True); q = P - u
        return q, u
    def __call__(s, P):
        return s.C(s.retour(P)[0])
    def dehors(s, P, marge):
        """(points plus près que la marge, leur distance, la direction de la sortie)"""
        q = s.retour(P)[0]; d = s.C(q); m = d < marge; g = s.C.grad(q[m]) if m.any() else np.zeros((0, 3)); return m, d[m], g * MIROIR if s.m else g
    def boite(s, G):
        lo, hi = (s.p.X().min(0), s.p.X().max(0)) if s.p is not None else G.boite[s.i]
        return (np.array([-hi[0], *lo[1:]]), np.array([-lo[0], *hi[1:]])) if s.m else (lo, hi)

class Calcul:
    def __init__(s, d, J, noms, fichier=None, dire=functools.partial(print, flush=True)):
        s.dire = dire; depl = json.load(open(fichier or ROOT + '/data/muscles.json', encoding='utf8')) if os.path.exists(fichier or ROOT + '/data/muscles.json') else {}
        s.G = G = Corps(d, depl); s.G0 = Corps.__new__(Corps); s.G0.__dict__.update({**G.__dict__, 'ch': {}, 'pt': {}, 'kd': {}, 'm': {k: [v[0], G.brut.get(k, v[1]), v[2]] for k, v in G.m.items()}}); s.C = RG.Contexte(G, 'l'); s.J = J; s.noms = noms; s.P = {}
        for n in noms:
            i = s.C.id(n); s.G0.boite = {**s.G0.boite}; s.G0.boite[i] = (G.brut[i].min(0), G.brut[i].max(0)); s.P[n] = Piece(s.G0, i, J[n], s.J[n].get('_lisse', 1.))
        s.parid = {p.i: p for p in s.P.values()}; s.obst = {}
        for n, p in s.P.items(): s.obst[n] = s.obstacles(n, p)
    def brut_champ(s, i): return s.G0.champ(i)
    def obstacles(s, n, p):
        G = s.G; O = []; V = p.S; lo, hi = V.min(0) - .012, V.max(0) + .012; fus = RG.fusions(s.C, p.f); lib = {s.C.id(x) for x in p.f.get('corrige', {}).get('libre', [])}
        for b in G.m:
            y = G.sys(b)
            if y not in ('skeletal', MU) or b == p.i or (y == MU and AUTRES.search(b)) or b in lib: continue
            A, B = G.boite[b]
            if (A > hi).any() or (B < lo).any(): continue
            jumeau = b[:-2] + '.l' if b.endswith('.r') else None; q = s.parid.get(b) or s.parid.get(jumeau)
            v = Voisin(G, b, s, q, q is not None and b.endswith('.r')); f2 = q.f if q is not None else s.J.get(G.base(b), {}); r1, r2 = p.f.get('corrige', {}).get('cede', 1.), f2.get('corrige', {}).get('cede', 1.)
            v.k = np.where(((V >= A - .012) & (V <= B + .012)).all(1))[0]; d0 = v(V[v.k]) if len(v.k) else np.zeros(0); q0 = d0 < .012; v.k = v.k[q0]; d0 = d0[q0]
            if not len(v.k): continue
            v.marge = np.full(len(v.k), MARGE_OS if y == 'skeletal' else MARGE_MU)
            # deux muscles unis : leur recouvrement d'origine est admis, pas davantage
            if b in fus: m = s.C.garder(fus[b], V[v.k]); v.marge[m] = np.minimum(v.marge[m], d0[m])
            v.part = 1. if y == 'skeletal' or q is None else r1 / max(r1 + r2, 1e-6); v.os = y == 'skeletal'; O.append(v)
        return O
    def bords(s, n, p):
        """retient les points posés contre un os"""
        d = np.full(len(p.S), 9.)
        for v in s.obst[n]:
            if v.os: d = np.minimum(d, v(p.S))
        p.fixe = np.where((d > -.0008) & (d < .0012), .25, 0.)
    def ordres(s, n, p):
        """déplacements demandés à la main par la fiche (corrige.ordres), une fois pour toutes : [(points, déplacement, poids)]"""
        L = []; C = s.C
        for o in p.f.get('corrige', {}).get('ordres', []):
            m = C.garder(o.get('ou'), p.S)
            if not m.any(): raise ValueError(n + ' : ordre sans point : ' + json.dumps(o))
            T = np.zeros((len(p.S), 3)); w = np.zeros(len(p.S)); w[m] = o.get('poids', 1.)
            if o['t'] == 'pousse': T[m] = np.array(o['mm'], float) / 1e3  # [x, y, z] en mm
            elif o['t'] == 'etire':  # le long d'un os (ou de k) : la part « de » vient en « a », la part « fixe » ne bouge pas
                V = C.pts(o['sur'])[0]; f = C.part(o['sur'], p.S, o.get('k')); ax = C.axe(o['k']) if 'k' in o else None
                if ax is None: j = int(np.argmax(np.ptp(V, axis=0))); ax = np.eye(3)[j] * (1 if j == 1 else -1); L_ = np.ptp(V[:, j])
                else: L_ = np.ptp(V @ ax)
                g = (o['fixe'] - f) / (o['fixe'] - o['de']); m &= g > 0; T[m] = (-ax * (o['a'] - o['de']) * L_)[None] * g[m, None]; w = np.where(m, o.get('poids', 1.), 0)
            elif o['t'] == 'vers':  # amène les points de la fenêtre contre une structure (sa zone), à `d` mm au plus
                Q = C.zone(o['a'], o.get('zone'))[0]; d, k = cKDTree(Q).query(p.S[m]); e = Q[k] - p.S[m]; T[m] = e * np.maximum(1 - o.get('d', 0) / 1e3 / np.maximum(d, 1e-9), 0)[:, None]
                if o.get('ensemble'): T[m] = T[m][np.argmin(d)]
            elif o['t'] == 'champ':  # déplacement donné en quelques points [x, y, z, dx, dy, dz] (mm, côté gauche), interpolé entre eux
                K = np.array(o['pts'], float) / 1e3; T[m] = RBFInterpolator(K[:, :3], K[:, 3:], neighbors=min(24, len(K)), kernel='linear')(p.S[m])
            else: raise ValueError('ordre inconnu : ' + o['t'])
            L.append((m, T, w))
        return L
    def attaches(s, p):
        """points à tirer vers une attache décollée : le bout le plus proche, d'un bloc"""
        X = p.X(); L = []
        for o in p.f.get('origine', []) + p.f.get('fin', []):
            if o.get('tire') is False: continue
            try: Q = s.C.zone(o['a'], o.get('zone'))[0]
            except (KeyError, ValueError): continue
            if s.C.id(RG.liste(o['a'])[0]) in s.parid: continue
            D = o.get('d', RG.ATTACHE) / 1e3; d, k = cKDTree(Q).query(X); j = d.argmin()
            # trop loin, c'est la forme du modèle qui manque : la tirer jusque-là ferait un fil (à demander par « tire »: true ou par un ordre)
            if d[j] > .008 and not o.get('tire'): continue
            if d[j] > D * .6: m = np.linalg.norm(X - X[j], axis=1) < max(.004, p.pas); L.append((m, (Q[k[j]] - X[j]) * (1 - D * .3 / d[j])))
        return L
    def lancer(s, tours=16, seuls=None):
        """seuls : ces muscles repartent de zéro, les autres restant où ils sont"""
        ici = {n: p for n, p in s.P.items() if seuls is None or n in seuls}; O = {n: s.ordres(n, p) for n, p in ici.items()}
        for n, p in ici.items(): s.bords(n, p); p.actif[:] = 0; p.D[:] = 0; p.U[:] = 0
        def un(n):
            """les cibles d'un muscle, les autres étant là où le tour précédent les a laissés, puis son nouveau champ"""
            p = s.P[n]; X = p.X(); U = p.U; c = np.zeros_like(X); w = np.zeros(len(X)); mx = 0
            for v in s.obst[n]:
                k = v.k; q, d, e = v.dehors(X[k], v.marge)
                if not q.any(): continue
                k = k[q]; y = (v.marge[q] - d) * (1 if v.os else v.part) * 1.5
                # plusieurs obstacles : on additionne ce qui n'est pas déjà fait dans cette direction
                dej = np.maximum((c[k] * e).sum(1), 0); c[k] += e * np.maximum(y - dej, 0)[:, None]; w[k] = np.maximum(w[k], 4. if v.os else 2.); mx = max(mx, float(np.quantile(-d, .98)) if len(d) > 5 else 0)
            p.actif = np.maximum(p.actif * .97, w); T = U + c; wt = p.actif.copy()
            for m, u in s.attaches(p): T[m] = U[m] + u; wt[m] = 6
            for m, u, q in O[n]: r = q > 0; T[r] = u[r] + np.where(w[r, None] > 0, c[r], 0); wt[r] = np.maximum(wt[r], q[r] * 2)
            return n, p.resoudre(wt, T), mx
        for t in range(tours):
            with ThreadPoolExecutor(FILS) as Q: L = list(Q.map(un, ici))
            for n, D, mx in L: p = s.P[n]; p.D = D; p.U = p.W @ D
            profs = {n: mx * 1e3 for n, _, mx in L}; pire = max(profs.values()) / 1e3
            if t % 5 == 4 or t == tours - 1: s.dire('tour %d : entrée maximale %.1f mm ; %s' % (t + 1, pire * 1e3, ', '.join('%s %.1f' % x for x in sorted(profs.items(), key=lambda x: -x[1])[:4])))
    def resultat(s): return {n: p.fiche() for n, p in s.P.items()}

# bourses laissées à leur place : le tendon du semi-membraneux, déplacé de 3 cm, les mettrait du mauvais côté
RESTE = {'Anserine bursa', 'Semimembranosus bursa'}

def suivre(d):
    """gaines, bourses et rétinaculums : ils suivent les muscles qu'ils touchent (deplacements/suites.json)"""
    J = json.load(open(ROOT + '/data/muscles.json', encoding='utf8')); R = RG.charger(); f = DEP + '/suites.json'; vieux = [k for k in J if AUTRES.search(k) and k not in R]
    for k in vieux: J.pop(k)
    G = Corps(d, J); G0 = corps.origine(G); S = {}; L = [i for i in G.muscles('l') if G.brut[i] is not G.m[i][1]]
    for i in [i for i in G.m if G.sys(i) == MU and AUTRES.search(i) and not i.endswith('.r') and G.base(i) not in J and G.base(i) not in RESTE and not R.get(G.base(i), {}).get('fige')]:
        V, F = G.brut[i], G.m[i][2]; lo, hi = V.min(0) - .004, V.max(0) + .004; Q, D = [], []
        for m in G.muscles():
            v = G.brut[m]; k = ((v >= lo) & (v <= hi)).all(1)
            if k.any():
                b = csr_matrix((np.ones(3 * len(G.m[m][2])) / 3, (np.repeat(np.arange(len(G.m[m][2])), 3), G.m[m][2].ravel())), (len(G.m[m][2]), len(v))); Q += [v[k], b @ v]; D += [(G.m[m][1] - v)[k], b @ (G.m[m][1] - v)]
        if not Q or max(np.abs(x).max() if len(x) else 0 for x in D) < 5e-4: continue
        Q, D = np.vstack(Q), np.vstack(D); p = Piece(G, i, {'corrige': {'lisse': 2}}); e, k = cKDTree(Q).query(p.S, k=6); w = 1 / (e + 5e-4) ** 2; T = (D[k] * w[:, :, None]).sum(1) / w.sum(1, keepdims=True); m = e[:, 0] < .004
        if not m.any(): continue
        if 'bursa' in i.lower(): T = np.repeat(np.median(T[m], 0)[None], len(T), 0); m[:] = True  # une bourse glisse d'un bloc, sans se déformer
        p.D = p.resoudre(np.where(m, 1., 0), T)
        if 'bursa' not in i.lower():  # une gaine reste hors du tendon comme à l'origine
            VO = [(G0.champ(k), G.champ(k)) for k in L if G.boites(i, k, .004)]
            for _ in range(4):
                X = p.S + p.W @ p.D; U = p.W @ p.D
                for a, b in VO:
                    c = b(X); e = np.clip(np.minimum(a(p.S), .002) - c, 0, .002); q = (e > 5e-5) & (c < .002)
                    if q.any(): g = b.grad(X[q]); U[q] += g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9) * e[q, None]
                p.D = p.resoudre(np.where(m, 1., 0), U)
        r = p.fiche()
        if r and np.linalg.norm(p.W @ p.D, axis=1).max() > 5e-4: S[G.base(i)] = r; print('  %-60s max %.1f mm' % (i, np.linalg.norm(p.W @ p.D, axis=1).max() * 1e3))
    ecrire(f, S); reunir()

def ecrire(f, J):
    os.makedirs(os.path.dirname(f), exist_ok=True); t = f + '.%d.tmp' % os.getpid()
    open(t, 'w', encoding='utf8').write('{\n' + ',\n'.join(json.dumps(k, ensure_ascii=False) + ':' + json.dumps(v, separators=(',', ':')) for k, v in sorted(J.items())) + '\n}\n'); os.replace(t, f)
def reunir():
    f = ROOT + '/data/muscles.json'; J = json.load(open(f, encoding='utf8')) if os.path.exists(f) else {}; R = RG.charger()
    for f in sorted(glob.glob(DEP + '/*.json')):
        r = os.path.basename(f)[:-5]; J = {k: v for k, v in J.items() if R.get(k, {}).get('region') != r and not (r == 'suites' and k not in R)}; J.update(json.load(open(f, encoding='utf8')))
    ecrire(ROOT + '/data/muscles.json', J); return J

if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('dossier', nargs='?'); p.add_argument('region', nargs='?'); p.add_argument('--muscle'); p.add_argument('--tours', type=int, default=16); p.add_argument('--sec', action='store_true', help='ne rien écrire'); p.add_argument('--reunir', action='store_true'); p.add_argument('--fils', type=int, default=2); p.add_argument('--suivre', action='store_true', help='gaines et bourses, après les régions'); o = p.parse_args(); FILS = o.fils; print = functools.partial(print, flush=True)
    if o.reunir: print(len(reunir()), 'muscles déplacés dans data/muscles.json'); sys.exit()
    if o.suivre: suivre(o.dossier); sys.exit()
    corps.creneau(); t = time.time(); T = RG.charger(); RS = sorted({v['region'] for v in T.values()}) if o.region == 'tout' else o.region.split(','); J = {k: v for k, v in T.items() if v['region'] in RS}
    g = ROOT + '/data/muscles.json'; deja = json.load(open(g, encoding='utf8')) if os.path.exists(g) else {}
    # sans le fichier de la région (nouvelle copie du dépôt), ses déplacements se lisent dans data/muscles.json
    ancien = {r: json.load(open(f'{DEP}/{r}.json', encoding='utf8')) if os.path.exists(f'{DEP}/{r}.json') else {k: v for k, v in deja.items() if k in J and J[k]['region'] == r} for r in RS}
    q = [x.strip().lower() for x in o.muscle.split(';')] if o.muscle else None; noms = [k for k in J if not J[k].get('fige') and (q is None or any(x in k.lower() for x in q))]
    import audit
    C = Calcul(o.dossier, {**T}, noms); C.lancer(o.tours); voir = noms
    for essai in range(4):
        R = C.resultat(); mal = []
        for n in voir:
            i = C.C.id(n); C.G.poser(i, {n: R[n]} if R[n] else None)
            if R[n]:
                a, b = audit.surface(C.G, i)
                if a > 2 or b > .2: mal.append(n); print('  pli : %s, %.1f %% tourné, %.2f %% retourné' % (n, a, b))
        if not mal or essai == 3: break
        # une surface plissée est refaite avec un champ plus lisse, ses voisins restant en place
        for n in mal: C.P[n].lisser(C.P[n].l * 3)
        C.lancer(max(o.tours // 2, 6), mal); voir = mal
    if not o.sec:
        for r in RS:
            A = {k: v for k, v in ancien[r].items() if k in J and k not in noms and not J[k].get('fige')}; A.update({n: R[n] for n in noms if R[n] and J[n]['region'] == r}); ecrire(f'{DEP}/{r}.json', A)
        reunir()
    for n in noms:
        if R[n]: p_ = C.P[n]; print('  %-55s max %.1f mm' % (n, np.linalg.norm(C.G.m[p_.i][1] - C.G.brut[p_.i], axis=1).max() * 1e3))
    print('%.0f s' % (time.time() - t))
