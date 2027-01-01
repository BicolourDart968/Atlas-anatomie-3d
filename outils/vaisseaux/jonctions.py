"""Jonctions bout à bout : là où un tube finit et où d'autres le continuent (bifurcation, confluence, changement de nom), une seule surface continue.

    python outils/vaisseaux/jonctions.py DOSSIER DOSSIER_FLUIDE [--essai SORTIE] [--voir] [--mesure] [--liste]

DOSSIER, DOSSIER_FLUIDE : géométrie affichée (outils/hors-os/extraire.mjs DOSSIER "?calcul" detaille …, puis fluide …). En tout dernier, après
retracer.py et passages.py. Corrige data/vaisseaux-*.json sur place ; une jonction déjà juste n'est pas touchée.
--mesure : seulement le relevé des ressauts ; --liste : avec leurs noms ; --essai : écrit aussi la géométrie obtenue ; --voir : n'écrit que là.

Chaque tube du modèle finit en dôme, posé contre le dôme du suivant : on voyait une marche, des dents, un bout rond. Ici :
1. le vaisseau qui continue quitte l'axe du tronc sans angle, avec le rayon du tronc, et rejoint sa propre ligne et son propre calibre plus loin ;
2. le tronc s'arrête où ils se séparent, les deux bouts cachés l'un dans l'autre, sommets en face ;
3. entre deux branches, le creux est arrondi (raccord de surfaces implicites)."""
from calibrer import *
SEUIL, MINIMUM = .03, .05  # ressaut admis : part du rayon, et mm
RENTRE, AMONT, AVAL = .06, .8, .7  # bouts cachés : de combien ils rentrent, où ils commencent et finissent (en rayons du tronc)
RAMEAU = .3               # plus fin que cette part du tronc : un rameau, il sort du flanc et ne continue rien
CREUX = 1.1                # arrondi entre deux branches, en rayons de la plus fine
PAS_ = .125
VIRAGE = 100  # degrés
OREILLETTE = (-15, 1310, -11)  # plusieurs veines pulmonaires y entrent ensemble : leurs bouts restent ouverts dans le cœur

def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)

class Tube:
    """un tube du modèle ; L : ligne (x, y, z, rayon) sans ses dômes ; faits[e] : (rôle, abscisse de la jonction comptée depuis ce bout, rayon)"""
    def __init__(s, G, i, q, t):
        s.i, s.q, s.t, s.R = i, q, t, np.array(t['R']); s.A = G.m[i][1][G.tubes(i)[0]][s.R] * 1e3; s.P = s.A.mean(1); s.r = rayon_anneau(s.A); s.n, s.m = s.A.shape[:2]
        s.c = G.vrai[i]; s.rb = s.r.copy(); s.dome = [0, 0]; z = max(1, min(5, s.n // 4))
        for e in (0, 1):
            r = s.rb[::-1] if e else s.rb; b = np.median(r[z:2 * z + 1]); j = 0
            while j < z and r[j] < .96 * b: j += 1
            s.dome[e] = j; r[:j] = r[j]
        s.L = dense(np.c_[s.P, s.rb], PAS_); s.L0 = s.L; s.faits = [None, None]; s.N = None
        s.court = abscisse(s.P)[-1] < max(2., 1.2 * np.median(s.r))  # tube rentré dans son tronc (retracer.py)
    def sens(s, e): return s.L[::-1] if e else s.L         # ligne qui part du bout e
    def poser(s, e, L): s.L = L[::-1] if e else L

def lire(G):
    return [Tube(G, i, q, t) for i in G.vaisseaux() for q, t in enumerate(G.tubes(i)[3]) if t]

def champ_points(T):
    """points de toutes les lignes d'une couche : arbre, points, numéro du tube"""
    X = {}
    for c in VAIS: I = [a for a, t in enumerate(T) if t.c == c]; Q = np.vstack([T[a].L for a in I]); X[c] = (cKDTree(Q[:, :3]), Q, np.repeat(I, [len(T[a].L) for a in I]))
    return X

def ressauts(T, X):
    """pour chaque bout attaché : de combien son dernier anneau plein dépasse des vaisseaux qui devraient le continuer (mm), rayon"""
    out = {}
    for a, t in enumerate(T):
        if t.court: continue
        K, Q, I = X[t.c]; V = t.A if t.N is None else t.N; r = rayon_anneau(V); z = max(1, min(5, t.n // 4))
        for e in (0, 1):
            W, q = (V[::-1], r[::-1]) if e else (V, r); b = np.median(q[z:2 * z + 1]); j = 0
            while j < z and q[j] < .95 * b: j += 1
            J = np.array(K.query_ball_point(W[j].mean(0), 2.5 * b + 9)); J = J[I[J] != a] if len(J) else J
            if not len(J): continue
            tip = (np.linalg.norm(Q[J, :3] - W[0].mean(0), axis=1) - Q[J, 3]).min()
            if tip > .3 + .2 * b: continue   # bout libre
            d = (np.linalg.norm(W[j][:, None] - Q[J, :3], axis=2) - Q[J, 3]).min(1); out[a, e] = (max(0, d.max()), b)
    return out

def flancs(T, X):
    """pour chaque bout, les tubes plus gros dont il quitte le flanc (loin de leurs propres bouts)"""
    out = {}; D = {a: abscisse(t.L[:, :3]) for a, t in enumerate(T)}; deb = {c: {a: k for k, a in reversed(list(enumerate(X[c][2])))} for c in VAIS}
    for a, t in enumerate(T):
        K, Q, I = X[t.c]
        for e in (0, 1):
            p = t.sens(e)[0]; S = set()
            for j in K.query_ball_point(p[:3], 2 * p[3] + 9):
                b = I[j]
                if b == a or b in S or Q[j, 3] < p[3] or np.linalg.norm(Q[j, :3] - p[:3]) > .6 * Q[j, 3]: continue
                x = D[b][j - deb[t.c][b]]
                if 1.5 * Q[j, 3] < x < D[b][-1] - 1.5 * Q[j, 3]: S.add(b)
            out[a, e] = S
    return out

def grouper(T, F):
    """jonctions : [(tube, bout) du tronc, [(tube, bout) des suites]]"""
    E = [(a, e) for a in range(len(T)) for e in (0, 1)]; p = np.array([T[a].sens(e)[0] for a, e in E]); R = np.array([np.median(T[a].sens(e)[:max(3, int(T[a].rb.max() * 2 / PAS_)), 3]) for a, e in E]); lg = np.array([abscisse(T[a].L[:, :3])[-1] for a, e in E])
    K = {c: np.array([k for k, (a, e) in enumerate(E) if T[a].c == c and not T[a].court]) for c in VAIS}; A = {c: cKDTree(p[K[c], :3]) for c in VAIS}; pris = set(); out = []
    for k in np.argsort(-R, kind='stable'):
        if k in pris or T[E[k][0]].court or F[E[k]]: continue
        a, e = E[k]; c = T[a].c; L = T[a].sens(e); s = abscisse(L[:, :3]); z = s < min(2.2 * R[k] + .5, .5 * s[-1]); S = {}
        for h in K[c][A[c].query_ball_point(p[k, :3], 2.6 * R[k] + 1)]:
            b = E[h][0]
            if h == k or h in pris or b == a or F[E[h]] - {a}: continue
            if np.linalg.norm(L[z, :3] - p[h, :3], axis=1).min() < 1.1 * R[k] + .3 and (b not in S or np.linalg.norm(p[h, :3] - p[k, :3]) < np.linalg.norm(p[S[b], :3] - p[k, :3])): S[b] = h
        S = list(S.values())
        if not S: continue
        # le tronc : parmi les gros, celui que les autres prolongent le mieux
        def dehors(h): L = T[E[h][0]].sens(E[h][1]); return unit(L[min(len(L) - 1, int(3 * max(R[h], .4 * R[k]) / PAS_)), :3] - L[0, :3])
        M = [k] + S; g = [h for h in M if R[h] > .8 * R[k]]; u = {h: dehors(h) for h in M}; w = {h: R[h] ** 2 for h in M}
        tr = min(g, key=lambda h: sum(w[x] * (u[h] @ u[x]) for x in M if x != h) / sum(w[x] for x in M if x != h)) if len(M) > 2 else k
        pris.update(M); out.append((E[tr], [E[h] for h in M if h != tr]))
    return out

def hermite(a, ta, b, tb, n):
    h = np.linalg.norm(b - a); t = np.linspace(0, 1, n)[:, None]; return (2 * t ** 3 - 3 * t ** 2 + 1) * a + (t ** 3 - 2 * t ** 2 + t) * h * ta + (3 * t ** 2 - 2 * t ** 3) * b + (t ** 3 - t ** 2) * h * tb

def redresser(T, tronc, suites):
    """le tronc et sa plus grosse suite : une ligne adoucie de part et d'autre, sans crochet à la jonction ; les autres suites accompagnent"""
    L = T[tronc[0]].sens(tronc[1]); a, e = max(suites, key=lambda x: np.median(T[x[0]].L[:, 3])); M = T[a].sens(e); R = np.median(L[:max(3, int(2 * L[0, 3] / PAS_)), 3]); s, x = abscisse(L[:, :3]), abscisse(M[:, :3]); u = unit(L[min(len(L) - 1, int(2 * R / PAS_)), :3] - L[0, :3])
    k = min(len(L) - 1, int(np.linalg.norm(L[:len(L) // 2 + 1, :3] - M[0, :3], axis=1).argmin())); q = min(int(min(7 * R, .45 * s[-1]) / PAS_) + k, int(.6 * len(L))); v = int(min(7 * R, .45 * x[-1]) / PAS_)
    c = int(np.argmax((M[:v + 1, :3] - L[k, :3]) @ -u > .5 * R)); B = np.vstack([L[k:q + 1, :3][::-1], M[c:v + 1, :3]])
    if q - k < 8 or v - c < 8 or unit(M[v, :3] - M[c, :3]) @ -u < .2: return
    B = dense(B, PAS_); N = doux(B, min(1.3 * R, abscisse(B)[-1] / 9), PAS_); D = N - B; D *= np.minimum(1, min(.5 * R, 2) / np.maximum(np.linalg.norm(D, axis=1), 1e-9))[:, None]; K = cKDTree(B)
    for b, f in [tronc, *suites]:
        X = T[b].sens(f).copy(); z = abscisse(X[:, :3]); d, j = K.query(X[:, :3]); X[:, :3] += D[j] * ((1 - lisse01((d - .5 * R) / (3 * R))) * (1 - lisse01((z - 7 * R) / (3 * R))) * (1 - lisse01(z / (.8 * z[-1]))) ** .5)[:, None]; T[b].poser(f, np.c_[dense(X, PAS_)])

def joindre(T, tronc, suites, dit):
    """refait les lignes autour d'une jonction ; rend la jonction pour l'arrondi du creux, ou None"""
    A = T[tronc[0]]; L = A.sens(tronc[1]); s = abscisse(L[:, :3]); R = np.median(L[:max(3, int(2 * L[0, 3] / PAS_)), 3]); lt = s[-1]
    q = {x: np.median(T[x[0]].sens(x[1])[:, 3][int(min(2 * R / PAS_, len(T[x[0]].L) * .4)):][:20]) / R for x in suites}; m = max(q.values())
    gros = [x for x in suites if q[x] > max(RAMEAU, .55 * m)]  # les plus fins sortent du flanc
    if not gros: return None
    avant = {a: T[a].L for a, _ in [tronc, *gros]}; redresser(T, tronc, gros); L = A.sens(tronc[1]); s = abscisse(L[:, :3]); lt = s[-1]; j = np.mean([s[np.linalg.norm(L[:int(len(L) * .5) + 1, :3] - T[a].sens(e)[0, :3], axis=1).argmin()] for a, e in gros]); j = float(np.clip(j, min(.5 * R, .2 * lt), min(1.5 * R, .35 * lt)))
    k = int(np.searchsorted(s, j)); k2 = min(len(L) - 1, k + max(2, int(R / PAS_))); J = L[k, :3].copy(); R = L[k, 3]; tp = unit(L[k, :3] - L[k2, :3]); rest = []; am = min(AMONT * R, .4 * (lt - j)); ka = min(len(L) - 1, int(np.searchsorted(s, j + am)))
    for a, e in gros:
        B = T[a]; M = B.sens(e); q = abscisse(M[:, :3]); l = q[-1]
        loin = np.linalg.norm(M[:, :3] - J, axis=1); c = int(np.argmax(loin > 2.2 * R)) if (loin > 2.2 * R).any() else len(M) - 1; c = max(2, min(c, int(.45 * len(M)), len(M) - 3)); c2 = min(len(M) - 1, c + max(2, int(M[c, 3] / PAS_))); tc = unit(M[c2, :3] - M[c, :3])
        if tp @ tc < -.25 or c < 2 or tp @ unit(M[c, :3] - J) < -.1: dit.append('%s -> %s : repart en arrière, laissée' % (A.i, B.i)); continue
        X = hermite(J, tp, M[c, :3], tc, max(6, int(np.linalg.norm(M[c, :3] - J) / PAS_) + 1)); X = np.vstack([X[:-1], M[c:, :3]]); x = abscisse(X); rc = np.r_[np.full(len(X) - len(M) + c, M[c, 3]), M[c:, 3]]
        rest.append((a, e, X, x, rc, M[c, 3]))
    if not rest: return None
    # chaque branche garde du rayon du tronc tant qu'elle n'est pas séparée des autres, sinon la jonction s'étrangle
    X_ = [x[2] for x in rest]
    for u, (a, e, X, x, rc, rf) in enumerate(rest):
        loin = np.max([cKDTree(Y).query(X)[0] for v, Y in enumerate(X_) if v != u], 0) > .9 * R if len(rest) > 1 else np.ones(len(X), bool)
        sep = x[np.argmax(loin)] if loin.any() else 7 * R; lo = float(np.clip(max(8 * abs(R - rf), 1.2 * sep), 1.5 * R, max(min(.45 * x[-1], 8 * R), 1e-3)))
        rc = np.where(x < lo, np.interp(lo, x, rc), rc); rest[u] = (a, e, np.c_[X, R + (rc - R) * lisse01(x / lo)])
    # virage de chaque suite : plus grand angle entre deux directions prises à un rayon et demi d'écart
    def virage(N):
        g = max(2, int(1.5 * R / PAS_)); n = min(len(N), int(7 * R / PAS_)); P = N[:n, :3]
        if n < 2 * g + 1: return 0.
        u = P[g:] - P[:-g]; u = u / np.maximum(np.linalg.norm(u, axis=1, keepdims=True), 1e-9); return float(np.degrees(np.arccos(np.clip((u[:-g] * u[g:]).sum(1), -1, 1).min())))
    plis = [x for x in rest if virage(x[2]) > VIRAGE]
    if plis:  # virage plus serré que le tube : il se replierait sur lui-même
        dit.append('%s : virage trop serré, laissée' % A.i)
        for a, x in avant.items(): T[a].L = x
        return None
    coude = min(tp @ unit(N[min(len(N) - 1, int(3 * R / PAS_)), :3] - J) for _, _, N in rest) < .5
    # le tronc s'arrête à la séparation, un peu plus loin sous ses suites ; une suite commence un peu avant, dans le tronc
    av = AVAL * R; n = max(2, int(av / PAS_)); d = np.linspace(av, 0, n + 1)[:-1]; N = max((x[2] for x in rest), key=lambda N: np.median(N[-len(N) // 2:, 3]))  # le bout caché suit la plus grosse suite
    A.poser(tronc[1], np.vstack([np.stack([np.interp(d, abscisse(N[:, :3]), N[:, b]) for b in range(4)], 1), L[k:]])); A.faits[tronc[1]] = ('tronc', av, R, min(T[x[0]].m for x in rest), coude)
    for a, e, N in rest: T[a].poser(e, np.vstack([L[k + 1:ka + 1][::-1], N]) if ka > k else N); T[a].faits[e] = ('suite', s[ka] - s[k] if ka > k else 0., R, tronc, coude)
    zone = s < j + 6 * R; return dict(J=J, R=R, amont=L[(s >= s[k]) & zone][::-1], tronc=tronc, suites=[(a, e) for a, e, _ in rest])

def etager(t):
    """abscisses et rayons des anneaux sur la nouvelle ligne : serrés près d'une jonction, dôme caché au bout"""
    s = abscisse(t.L[:, :3]); l = s[-1]; z = max(1, min(3, t.n // 6)); a0 = abscisse(t.P); b = [0., l]; nb = [0, 0]; bouts = [None, None]
    for e in (0, 1):
        f = t.faits[e]
        if f: nb[e] = z; h = min(.22 * f[2], .1 * l); u = np.array([0, .25, .6])[3 - z:] if z < 3 else np.array([0, .2, .6]); bouts[e] = (u * h, np.sqrt(np.clip(1 - (1 - np.maximum(u, .01)) ** 2, 0, 1))); b[e] = h if e == 0 else l - h
        else:
            nb[e] = t.dome[e]
            if nb[e]: x = a0[:nb[e] + 1] if e == 0 else (a0[-1] - a0[::-1])[:nb[e] + 1]; r = t.r[:nb[e] + 1] if e == 0 else t.r[::-1][:nb[e] + 1]; bouts[e] = (x[:-1], r[:-1] / r[-1]); b[e] = x[-1] if e == 0 else l - x[-1]
    k = t.n - nb[0] - nb[1]; x = np.linspace(b[0], b[1], 2000); pas = np.interp((x - b[0]) / max(b[1] - b[0], 1e-9), np.linspace(0, 1, len(a0) - 1), np.maximum(np.diff(a0), 1e-3)); ro = 1 / np.maximum(pas, 1e-3); ro = np.minimum(ro, 4 * np.median(ro))
    for e in (0, 1):
        if t.faits[e]: d = x if e == 0 else l - x; R = t.faits[e][2]; ro = np.maximum(ro, 1 / (.25 * R) * (1 - lisse01((d - 2.5 * R) / (2 * R))))
    c = np.r_[0, np.cumsum((ro[1:] + ro[:-1]) / 2)]; y = np.interp(np.linspace(0, c[-1], k), c, x); f = np.ones(k)
    for e in (0, 1):  # un anneau juste à la jonction : les deux tubes y ont les mêmes sommets
        if t.faits[e] and k > 4: v = t.faits[e][1] if e == 0 else l - t.faits[e][1]; y[1 + np.abs(y[1:-1] - v).argmin()] = v
    S = np.r_[bouts[0][0] if nb[0] else [], y, (l - bouts[1][0])[::-1] if nb[1] else []]; F = np.r_[bouts[0][1] if nb[0] else [], f, bouts[1][1][::-1] if nb[1] else []]
    N = np.stack([np.interp(S, s, t.L[:, j]) for j in range(4)], 1)
    for e in (0, 1):  # rentré sous l'autre tube
        if t.faits[e]: d = S if e == 0 else l - S; q = t.faits[e][1]; N[:, 3] *= 1 - RENTRE * np.clip(1 - d / max(q, 1e-6), 0, 1) ** 3  # au cube : les deux surfaces se croisent sans angle
    N[:, 3] *= F; return S, N, l

def poser_tube(T, a, vus=()):
    t = T[a]
    if t.N is not None or t.faits == [None, None] and not getattr(t, 'suit', False): return
    S, N, l = etager(t); B = tourner(t.A, t.P, N[:, :3]); g = unit(np.gradient(N[:, :3], axis=0)); o = B - N[:, None, :3]; o = o - (o * g[:, None]).sum(2, keepdims=True) * g[:, None]; o = unit(o)
    for e in (0, 1):  # sommets en face de ceux du tronc
        f = t.faits[e]
        if not f or f[0] != 'suite' or f[3][0] in vus: continue
        p = f[3][0]; poser_tube(T, p, (*vus, a)); M = T[p].A if T[p].N is None else T[p].N; d = S if e == 0 else l - S; k = int(np.abs(d - f[1]).argmin()); j = np.linalg.norm(M.mean(1) - N[k, :3], axis=1).argmin(); v = (M[j][::2] if len(M[j]) == 2 * t.m else M[j]) - M[j].mean(0)
        v = unit(v - (v @ g[k])[:, None] * g[k]); q = np.cross(g[k], o[k, 0]); an = lambda w: np.arctan2(w @ q, w @ o[k, 0]); pas = 2 * np.pi / max(t.m, len(v)); x = an(v); x = (x + pas / 2) % pas - pas / 2; fi = np.median(x)
        h = fi * (1 - lisse01((d - f[1] - AVAL * f[2]) / (4 * f[2]))); o = o * np.cos(h)[:, None, None] + np.cross(g[:, None], o) * np.sin(h)[:, None, None]
    for e in (0, 1):  # la partie cachée garde les directions de l'anneau de la jonction : arêtes superposées, rien ne perce
        f = t.faits[e]
        if not f: continue
        d = S if e == 0 else l - S; k = int(np.abs(d - f[1]).argmin())
        for j in (range(k - 1, -1, -1) if e == 0 else range(k + 1, t.n)): v = o[j + 1 if e == 0 else j - 1]; o[j] = unit(v - (v @ g[j])[:, None] * g[j])
    t.N = N[:, None, :3] + o * N[:, 3][:, None, None]; t.M = N; t.S = S
    for e in (0, 1):  # un bout qui n'a pas de jonction à reprendre garde ses anneaux : il peut être posé bord à bord contre un autre
        if not t.faits[e]:
            z = t.dome[e] + 1; q = slice(0, z) if e == 0 else slice(t.n - z, t.n); c = 0 if e == 0 else t.n - 1; t.N[q] = t.A[q] + (N[c, :3] - t.P[c])
    for e in (0, 1):  # à la jonction, les mêmes sommets que le tronc
        f = t.faits[e]
        if not f: continue
        d = S if e == 0 else l - S; k = int(np.abs(d - f[1]).argmin())
        if f[0] == 'tronc':
            if t.m == 2 * f[3]: aplatir(t.N, 1, d, f)
            continue
        M = T[f[3][0]].N
        if M is None: continue
        M = M[np.linalg.norm(M.mean(1) - N[k, :3], axis=1).argmin()]; M = M[::2] if len(M) == 2 * t.m else M; D, q = cKDTree(t.N[k]).query(M); ok = len(set(q)) == len(M) and D.max() < .2 * f[2]
        if ok and t.m in (len(M), 2 * len(M)):
            t.N[k][q] = M
            if t.m == 2 * len(M) and len(set(q % 2)) == 1: aplatir(t.N, 1 - q[0] % 2, d, f)
        elif t.m != len(M): t.N[k] = N[k, :3] + (t.N[k] - N[k, :3]) * .992

def alleger(t):
    """la même surface pour le maillage de la qualité Fluide : il n'a gardé que quelques sommets par anneau, et seul l'anneau du bout est entier.
    Les sommets restent donc répartis comme dans le modèle, et l'anneau du bout vient juste à la jonction, sur les sommets de l'autre tube : rien ne se recouvre"""
    a = abscisse(t.P); l = abscisse(t.L[:, :3])[-1]; b = [0., l]
    for e in (0, 1):
        f = t.faits[e]
        if f: b[e] = f[1] if e == 0 else l - f[1]
    S = b[0] + a / a[-1] * (b[1] - b[0]); k = np.clip(np.searchsorted(t.S, S) - 1, 0, t.n - 2); w = np.clip((S - t.S[k]) / np.maximum(t.S[k + 1] - t.S[k], 1e-9), 0, 1)[:, None, None]; V = t.N[k] * (1 - w) + t.N[k + 1] * w
    for e in (0, 1):
        c = 0 if e == 0 else t.n - 1
        if t.faits[e]:
            k_ = int(np.abs(t.S - b[e]).argmin()); V[c] = t.N[k_]
            if t.faits[e][0] == 'suite': V[c] += unit(t.M[k_, :3] - t.M[k_ + (1 if e == 0 else -1), :3]) * .04 * t.faits[e][2]  # mord d'un cheveu dans le tronc : pas de fente d'un pixel
        else: z = t.dome[e] + 1; q = slice(0, z) if e == 0 else slice(t.n - z, t.n); V[q] = t.N[q]
    return V

def morceaux(F, n):
    """tubes d'une structure ajoutée : sommets numérotés anneau par anneau, puis les deux pôles ; rend (premier sommet, anneaux, côtés)"""
    from scipy.sparse import coo_matrix; from scipy.sparse.csgraph import connected_components
    c = connected_components(coo_matrix((np.ones(len(F) * 2), (np.r_[F[:, 0], F[:, 1]], np.r_[F[:, 1], F[:, 2]])), (n, n)), False)[1]; out = []
    for q in np.unique(c):
        v = np.flatnonzero(c == q); m = int((F == v[-1]).any(1).sum())
        if v[-1] - v[0] + 1 != len(v) or m < 3 or (len(v) - 2) % m: return []
        out.append((v[0], (len(v) - 2) // m, m))
    return out

def reposer(t, X, m):
    """une structure ajoutée a en Fluide ses propres anneaux, très espacés sauf dans ses dômes : chacun est reposé sur le nouveau tube, à la même
    place le long du vaisseau ; ceux d'un dôme devenu jonction s'étalent sur le virage"""
    Y = X[:-2].reshape(-1, m, 3); C = Y.mean(1); L = dense(np.c_[t.P, t.rb], .05); s = abscisse(L[:, :3]); x = s[cKDTree(L[:, :3]).query(C)[1]]; l = s[-1]; n = abscisse(t.L[:, :3])[-1]
    envers = x[-1] < x[0]
    if envers: x = x[::-1]
    S = x / l * n; r = np.linalg.norm(Y - C[:, None], axis=2).mean(1); r = r[::-1] if envers else r; r = np.minimum(1, r / np.interp(x, s, L[:, 3]))
    for e in (0, 1):
        if not t.faits[e]: continue
        R, f = t.faits[e][2], t.faits[e][1]; d = x if e == 0 else (l - x)[::-1]; c = max(2, int((d[:len(d) // 2] < 2.5 * R).sum())); v = np.minimum(f + np.linspace(0, 1, c) * min(4 * R, .3 * n), .45 * n)
        if e == 0: S[:c] = v; r[:c] = 1
        else: S[len(S) - c:] = (n - v)[::-1]; r[len(S) - c:] = 1
    S = np.maximum.accumulate(S); k = np.clip(np.searchsorted(t.S, S) - 1, 0, t.n - 2); z = np.clip((S - t.S[k]) / np.maximum(t.S[k + 1] - t.S[k], 1e-9), 0, 1)[:, None, None]; N = t.N[k] * (1 - z) + t.N[k + 1] * z
    if envers: N, r = N[::-1], r[::-1]
    sens = lambda V: np.sign((np.cross(V[:, 0] - V.mean(1), V[:, 1] - V.mean(1)) * np.gradient(V.mean(1), axis=0)).sum(1)[1:-1].sum()); y = np.arange(m) * t.m / m
    if sens(N) != sens(Y): y = (t.m - y) % t.m
    j = y.astype(int); y = (y - j)[None, :, None]; V = N[:, j] * (1 - y) + N[:, (j + 1) % t.m] * y; V = N.mean(1)[:, None] + (V - N.mean(1)[:, None]) * np.maximum(r, .05)[:, None, None]
    a, b = X[-2], X[-1]; c = V.mean(1); P = [c[0], c[-1]] if np.linalg.norm(a - C[0]) < np.linalg.norm(a - C[-1]) else [c[-1], c[0]]
    return np.vstack([V.reshape(-1, 3), P])

def aplatir(V, impair, d, f):
    """un tube à deux fois plus de côtés que son voisin : près de la jonction, un sommet sur deux vient sur la corde, les deux polygones se confondent"""
    m = (V[:, (np.arange(impair, V.shape[1], 2) - 1)] + V[:, (np.arange(impair, V.shape[1], 2) + 1) % V.shape[1]]) / 2; w = 1 - lisse01((d - f[1]) / (1.5 * f[2])); V[:, impair::2] += (m - V[:, impair::2]) * w[:, None, None]

def distance(X, L):
    """distance signée (négative dedans) de X au tube L, et direction"""
    K = cKDTree(L[:, :3]); d, j = K.query(X, 12 if len(L) > 12 else 1); d, j = d.reshape(len(X), -1), j.reshape(len(X), -1); f = d - L[j, 3]; k = f.argmin(1); I = np.arange(len(X)); return f[I, k], unit(X - L[j[I, k], :3]), L[j[I, k], 3]

def arrondir(T, Z):
    """le creux entre les branches d'une jonction : les surfaces y rejoignent une seule surface lisse"""
    S = Z['suites']
    if len(S) < 2: return
    lignes = []
    for a, e in S:
        L = T[a].sens(e); s = abscisse(L[:, :3]); lignes.append(dense(np.vstack([Z['amont'], L[(s > T[a].faits[e][1]) & (s < .55 * s[-1] + 2)]]), .12 * max(.5, Z['R'] / 3)))
    def union(X):
        D = [distance(X, L) for L in lignes]; F, N, Q = D[0]; k_ = np.zeros(len(X))
        for f, n, q in D[1:]: k = np.maximum(CREUX * np.minimum(Q, q) * (1 - (N * n).sum(1)) / 2, 1e-6); h = np.clip(.5 + .5 * (f - F) / k, 0, 1); G_ = f * (1 - h) + F * h - k * h * (1 - h); N = unit(n * (1 - h)[:, None] + N * h[:, None]); Q = q * (1 - h) + Q * h; F = G_; k_ = np.maximum(k_, k)
        return F, N, k_
    for u, (a, e) in enumerate(S):
        t = T[a]; C = t.M[:, :3]; L = t.sens(e); s = abscisse(L[:, :3]); fin = L[min(len(L) - 1, int(np.searchsorted(s, .5 * s[-1]))), :3]; rg = np.arange(t.n)[::-1] if e else np.arange(t.n); m = np.zeros(t.n, bool); m[rg[:int(.6 * t.n)]] = True; m &= np.linalg.norm(C - Z['J'], axis=1) < 7 * Z['R']; m[rg[:3]] = False
        X0 = t.N[m].reshape(-1, 3)
        if not len(X0): continue
        X = X0.copy(); autres = np.min([distance(X0, L)[0] for v, L in enumerate(lignes) if v != u], 0); _, _, k = union(X0); w = lisse01(1 + autres / np.maximum(.6 * k, 1e-3))
        for _ in range(6): F, N, _ = union(X); X = X - N * np.clip(F, -.4 * Z['R'], 0)[:, None]   # seulement vers l'extérieur
        t.N[m] = (X0 + (X - X0) * w[:, None]).reshape(-1, t.m, 3)

def accompagner(T, X0):
    """un rameau attaché au flanc d'un vaisseau déplacé le suit"""
    n = 0
    for a, t in enumerate(T):
        K, Q, I = X0[t.c]; Y = None
        for e in (0, 1):
            if t.faits[e]: continue
            L = t.sens(e); J = [j for j in K.query_ball_point(L[0, :3], L[0, 3] + 12) if I[j] != a and np.linalg.norm(Q[j, :3] - L[0, :3]) < Q[j, 3] + 1.5]
            if not J: continue
            j = min(J, key=lambda j: np.linalg.norm(Q[j, :3] - L[0, :3]) - Q[j, 3]); h = T[I[j]]
            if h.faits == [None, None]: continue
            N = h.L; k = np.linalg.norm(N[:, :3] - Q[j, :3], axis=1).argmin(); D = N[k, :3] - Q[j, :3]
            if np.linalg.norm(D) < .12: continue
            s = abscisse(L[:, :3]); M = L.copy(); M[:, :3] += D * (1 - lisse01(s / min(13, .6 * s[-1])))[:, None]; t.poser(e, M); t.suit = True; n += 1
    return n

def bilan(T, r, liste=False):
    mal = {k: v for k, v in r.items() if v[0] > max(SEUIL * v[1], MINIMUM)}; print('%d bouts attachés, %d ressauts (%d sur des vaisseaux de plus de 2 mm), le plus haut %.1f mm' % (len(r), len(mal), sum(v[1] > 1 for v in mal.values()), max([v[0] for v in mal.values()] or [0])))
    if liste:
        for (a, e), v in sorted(mal.items(), key=lambda x: -x[1][0] * x[1][1]): print('  %5.2f mm, rayon %4.1f  %-52s %s' % (*v, T[a].i, T[a].sens(e)[0, :3].round(0)))
    return mal

if __name__ == '__main__':
    o = argparse.ArgumentParser(); o.add_argument('dossier'); o.add_argument('fluide', nargs='?'); o.add_argument('--essai'); [o.add_argument('--' + x, action='store_true') for x in ('voir', 'mesure', 'liste')]; o = o.parse_args(); sys.stdout.reconfigure(encoding='utf8')
    G = GeoV(o.dossier); T = lire(G); X0 = champ_points(T); r0 = ressauts(T, X0); mal = bilan(T, r0, o.liste)
    if o.mesure: sys.exit()
    V0 = {i: G.m[i][1] * 1e3 for i in G.vaisseaux()}; dit = []; Z = [(tr, su) for tr, su in grouper(T, flancs(T, X0)) if (tr not in r0 or any(x in mal for x in [tr, *su])) and np.linalg.norm(T[tr[0]].sens(tr[1])[0, :3] - OREILLETTE) > 9]; fait = [z for z in (joindre(T, tr, su, dit) for tr, su in Z) if z]; n = accompagner(T, X0)
    for a in range(len(T)): poser_tube(T, a)
    for z in fait: arrondir(T, z)
    print(len(Z), 'jonctions à reprendre,', len(fait), 'reprises,', n, 'rameaux déplacés avec leur tronc'); [print('  ', d) for d in dit] if o.liste else None
    F_ = {}  # sommets du modèle détaillé, à la place que doit prendre le maillage allégé
    for i in {t.i for t in T if t.N is not None}:
        k, w = G.tubes(i)[:2]; V = V0[i][k].copy(); U = V.copy()
        for t in T:
            if t.i != i or t.N is None: continue
            V[t.R] = t.N; U[t.R] = alleger(t)
            for p in t.t['poles']: e = 0 if np.linalg.norm(V0[i][k][p] - t.P[0]) < np.linalg.norm(V0[i][k][p] - t.P[-1]) else -1; V[p] = t.N[e].mean(0) + (V0[i][k][p] - t.P[e]) * (0 if t.faits[e] else 1); U[p] = U[t.R[e]].mean(0) if t.faits[e] else V[p]
        G.poser(i, V[w] / 1e3); F_[i] = U[w]
    T1 = lire(G); bilan(T1, ressauts(T1, champ_points(T1)), o.liste)
    if o.essai: os.makedirs(o.essai, exist_ok=True); [shutil.copy(o.dossier + '/' + n, o.essai) for n in ('meta.json', 'i.bin')]; np.vstack([G.m[m['id']][1] for m in G.meta]).astype(np.float32).tofile(o.essai + '/v.bin')
    if o.voir: sys.exit()
    H = GeoV(o.fluide); repose = []
    for X, qualite in ((G, 'detaille'), (H, 'fluide')):
        f = os.path.join(ROOT, 'data/vaisseaux-%s.json' % qualite); J = json.load(open(f, encoding='utf8'))
        for i, v in V0.items():
            D = G.m[i][1] * 1e3 - v
            if np.abs(D).max() < .03 or i not in X.m: continue
            if X is H: D = transferer(v, G.m[i][2], F_[i] - v, H.m[i][1] * 1e3)
            if X is H:
                Y = H.m[i][1] * 1e3; ts = [t for t in T if t.i == i]
                for v0, n, m in morceaux(np.asarray(H.m[i][2]), len(Y)) if all(t.m < 12 for t in ts) and len(Y) < .7 * len(v) else []:  # structure ajoutée
                    q = slice(v0, v0 + n * m + 2); c = Y[q][:-2].reshape(n, m, 3).mean(1); t = min(ts, key=lambda t: cKDTree(t.L0[:, :3]).query(c)[0].mean())
                    if t.N is not None and t.faits != [None, None]: D[q] = reposer(t, Y[q], m) - Y[q]; repose.append(i)
            a = np.frombuffer(base64.b64decode(J[i]), '<i2').reshape(-1, 3).astype(float) if i in J else np.zeros_like(D); assert len(a) == len(D), i
            b = np.round(a + D * 50); assert np.abs(b).max() < 32767, i; J[i] = base64.b64encode(b.astype('<i2').tobytes()).decode()
        open(f, 'w', encoding='utf8', newline='\n').write('{' + ',\n'.join(json.dumps(k) + ':' + json.dumps(J[k]) for k in sorted(J)) + '}\n')
    print('structures ajoutées reposées en Fluide :', ', '.join(repose))
