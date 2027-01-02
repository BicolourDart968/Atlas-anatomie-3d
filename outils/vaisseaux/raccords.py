"""Raccords repris un par un : les marches que jonctions.py laisse, regardées une à une (liste dans raccords.json, avec celles qui sont voulues).

    python outils/vaisseaux/raccords.py DOSSIER DOSSIER_FLUIDE [--essai SORTIE] [--voir]

DOSSIER, DOSSIER_FLUIDE : géométrie affichée (outils/hors-os/extraire.mjs DOSSIER "?calcul" detaille …, puis fluide …). Après jonctions.py, une
seule fois par relevé. Corrige data/vaisseaux-*.json sur place ; --essai : écrit aussi la géométrie obtenue ; --voir : n'écrit que là.

JONCTIONS  bout à bout : un tronc et ses suites, désignés à la main quand jonctions.py les prend pour des rameaux ; même méthode que lui ; sans `suites`, le groupe qu'il trouve.
RAMEAUX    un bout posé contre le flanc de son tronc : on en voyait le bord. Sa ligne entre maintenant jusqu'à l'axe du tronc, son bout y est caché.
           `sur` : longueur de tube froissée, refaite à neuf ; `tube` : numéro, si plusieurs bouts sont au même endroit.
TRACES     lignes redessinées (points du côté gauche, mm, rayon en quatrième ; miroir à droite), sorties des os ; `tient` : bouts qui gardent leur
           place, "suite" : la ligne en place continue après le dernier point ; sans `p` : tube rentré dans son tronc.
ECARTS     un vaisseau qui entrait dans un nerf (ou un os, `de`) s'en écarte sur quelques centimètres ; ses branches le suivent.
BOUTS      bouts libres coupés net : raccourcis et effilés.
VOULUES    marches regardées et laissées, avec la raison (pour mémoire, rien n'est fait)."""
from jonctions import *
import retracer as RT
LISTE = json.load(open(os.path.join(ICI, 'raccords.json'), encoding='utf8'))
TUBES = json.load(open(os.path.join(ROOT, 'data/tubes.json'), encoding='utf8'))
TIENT = .88  # plus gros rayon du bout caché, en part de celui du tronc

def trouver(T, nom, p, q=None):
    """(tube, bout) de `nom` le plus près du point p (mm)"""
    C = [(np.linalg.norm(t.sens(e)[0, :3] - p), a, e) for a, t in enumerate(T) if t.i == nom and not t.court and q in (None, t.q) for e in (0, 1)]; d, a, e = min(C); assert d < 4 + T[a].sens(e)[0, 3], (nom, p, round(d, 1)); return a, e

def tronc_de(T, a, p, r, nom=None):
    """le tube dont p touche le flanc ; de préférence loin de ses bouts"""
    best = None
    for b, t in enumerate(T):
        if b == a or t.c != T[a].c or t.court or (nom and t.i != nom): continue
        d = np.linalg.norm(t.L[:, :3] - p, axis=1) - t.L[:, 3]; k = d.argmin(); s = abscisse(t.L[:, :3]); bord = min(s[k], s[-1] - s[k]) < t.L[k, 3]; z = d[k] + (1.5 if bord else 0) + (1 if t.L[k, 3] < .8 * r else 0)
        if best is None or z < best[0]: best = z, b
    return best[1]

def rentrer(t, e, h, sur=0., le=0.):
    """la ligne du rameau t rejoint l'axe du tronc h ; sur : longueur froissée à remplacer (mm) ; le : longueur du raccord, 0 : automatique"""
    L = t.sens(e); s = abscisse(L[:, :3]); r = np.median(L[int(len(L) * .1):max(4, int(len(L) * .5)), 3]); k = np.linalg.norm(h.L[:, :3] - L[0, :3], axis=1).argmin(); R = h.L[k, 3]
    ecart = np.linalg.norm(h.L[k, :3] - L[0, :3]); x = float(np.clip(le or max(4 * r, 2.5 * ecart, sur), 1, .6 * s[-1])); x = max(x, min(sur, .8 * s[-1])); c = int(np.searchsorted(s, x)); c2 = min(len(L) - 1, c + max(2, int(1.5 * r / PAS_))); u = unit(L[c2, :3] - L[c, :3])
    # où la direction du rameau coupe l'axe du tronc, sans aller loin du bout actuel
    j = np.arange(max(0, k - int(2.5 * R / PAS_)), min(len(h.L), k + int(2.5 * R / PAS_) + 1)); D = h.L[j, :3] - L[c, :3]; f = np.linalg.norm(D - (D @ u)[:, None] * u, axis=1); j = j[f.argmin()]; J = h.L[j, :3]; R = h.L[j, 3]
    v = unit(h.L[min(j + 4, len(h.L) - 1), :3] - h.L[max(j - 4, 0), :3]); d = unit(L[c, :3] - J); d = unit(d + .35 * (u - d)); X = hermite(J, d, L[c, :3], u, max(8, int(np.linalg.norm(L[c, :3] - J) / PAS_) + 1))
    a = abscisse(X); rc = L[c, 3]; rj = min(rc, TIENT * R); z = a[-1]; q = rj + (rc - rj) * lisse01((a - R) / max(z - R, .5)); return np.vstack([np.c_[X, q][:-1], L[c:]]), x

def reposer_rameau(V, t, e, N, x, neuf=False):
    """les anneaux du tube suivent la ligne N : ceux du raccord s'étalent, les autres restent à leur place"""
    R = np.array(t.t['R'])[::-1] if e else np.array(t.t['R']); A = V[R]; P = A.mean(1); r = rayon_anneau(A); s = abscisse(P); m = abscisse(N[:, :3]); x0 = min(x, s[-1]); dx = m[-1] - s[-1]
    k = s < x0; S = s + dx; n = k.sum(); y = np.linspace(0, 1, n + 1)[:-1] if n > 4 else s[k] / x0; S[k] = y * (x0 + dx); S = np.clip(S, 0, m[-1]); M = np.stack([np.interp(S, m, N[:, b]) for b in range(4)], 1)
    c = np.where(k, M[:, 3], r); z = min(2, n // 3); c[:z] *= np.sqrt(1 - (1 - (np.arange(z) + .6) / (z + .6)) ** 2)  # petit dôme, caché dans le tronc
    if neuf: c[z:n + 2] = np.median(r[n:n + 12])
    poser(V, t.t, R, P, M[:, :3], c, repere(M[:, :3]) if neuf else None); return N

def effiler(t, e, ote, sur):
    """bout libre coupé net : raccourci de `ote` mm, puis aminci sur `sur` mm"""
    L = t.sens(e); s = abscisse(L[:, :3]); N = L[int(np.searchsorted(s, ote)):].copy(); N[:, 3] *= .25 + .75 * lisse01((s[-len(N):] - ote) / sur); return N, ote + sur

def tracer(G, T, z, c, g):
    """un tube sur sa nouvelle ligne"""
    i = z['nom'] + c if z['nom'] + c in G.m else z['nom'];  # une branche droite du modèle n'a pas de côté dans son nom
    t = next(t for t in T if t.i == i and t.q == z['tube']); k, w = G.tubes(i)[:2]; V = G.m[i][1][k] * 1e3
    if 'p' not in z:
        h = T[tronc_de(T, T.index(t), t.P.mean(0), .3)]; RT.replier(V, t.t, h.L); return i, V[w], None
    N = RT.N_.courbe(z['p'], .5) * [g, 1, 1, 1]; L = t.L if np.linalg.norm(t.L[0, :3] - N[0, :3]) + np.linalg.norm(t.L[-1, :3] - N[-1, :3]) < np.linalg.norm(t.L[-1, :3] - N[0, :3]) + np.linalg.norm(t.L[0, :3] - N[-1, :3]) else t.L[::-1]
    e = int(np.linalg.norm(t.L[-1, :3] - N[0, :3]) < np.linalg.norm(t.L[0, :3] - N[0, :3]))
    if z.get('suite'): L = t.sens(e); j = np.linalg.norm(L[:, :3] - N[-1, :3], axis=1).argmin()
    s = abscisse(N[:, :3]); d = s[-1] - s
    for b, x, but in ((0, s, L[0]), (1, d, L[j] if z.get('suite') else L[-1])):
        if z.get('tient', (0, 0))[b] or b and z.get('suite'): N[:, :3] += (but[:3] - N[-b, :3]) * (1 - lisse01(x / min(15, .5 * s[-1])))[:, None]
    N = RT.N_.poser(G, N, z['nom'], c, dict(couches=('skeletal',)))
    if z.get('suite'): n = len(N); N = dense(np.vstack([N, L[j + 1:]]), .25); X = doux(N[:, :3], 2, .25); s = abscisse(N[:, :3]); N[:, :3] += (X - N[:, :3]) * (1 - lisse01((s - s[min(n, len(s) - 1) ] - 12) / 10))[:, None]; q = N[:, 3]; N[:, 3] = doux(np.c_[q, q, q], 3, .25)[:, 0]; reposer_rameau(V, t, e, N, abscisse(L[:, :3])[j] + 15)
    else: RT.etirer(V, t.t, N)
    return i, V[w], N

def ecarte(G, T, z, pas=.25, demi=22):
    """le tube de z['nom'] le plus proche du contact s'écarte des structures z['de'], sur `demi` mm de part et d'autre ou `partout`, son bout compris si `bout`"""
    c = np.array(z['en'], float); t = min((t for t in T if t.i == z['nom']), key=lambda t: np.linalg.norm(t.L[:, :3] - c, axis=1).min()); D = dense(np.c_[t.P, t.r], pas); s = abscisse(D[:, :3]); k = np.linalg.norm(D[:, :3] - c, axis=1).argmin()
    w = np.ones(len(s)) if z.get('partout') else 1 - lisse01((np.abs(s - s[k]) - demi * .5) / (demi * .5)); w *= np.clip(np.minimum(s, s[-1] - s) / 5, 0, 1) if not z.get('bout') else 1; E = np.zeros((len(D), 3)); N = []; C = []
    for i in z['de']:
        if i not in TUBES: C.append(G.champ(i)); continue
        for u in TUBES[i]: q = RT.N_.ouvrir(u); n = max(2, int(abscisse(q[:, :3])[-1] / .2)); N.append(np.stack([np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(q)), q[:, b]) for b in range(9)], 1))
    N = np.vstack(N) if N else None; K = cKDTree(N[:, :3]) if N is not None else None
    for _ in range(80):
        P = D[:, :3] + E; M = np.zeros_like(E); pire = 0
        for f in C: d = np.clip(D[:, 3] + z.get('jeu', .1) - f(P / 1e3) * 1e3, 0, 1.5) * w; M += f.grad(P / 1e3) * d[:, None]; pire = max(pire, d.max())
        if K:  # demi-épaisseur du nerf dans la direction du vaisseau : large en travers, mince en face
            x, j = K.query(P); n = N[j]; u = (P - n[:, :3]) / np.maximum(x, 1e-3)[:, None]; co = np.abs((u * n[:, 5:8]).sum(1)); e = n[:, 3] * np.hypot(n[:, 4] * co, np.sqrt(np.clip(1 - co ** 2, 0, 1)) / n[:, 4]); d = np.clip(D[:, 3] + e + z.get('jeu', .1) - x, 0, 1.5) * w; M += u * d[:, None]; pire = max(pire, d.max())
        if pire < .03: break
        E += gaussian_filter1d(M, z.get('doux', 2) / pas, axis=0, mode='nearest') * .8
    E = gaussian_filter1d(E, z.get('doux', 2) * .75 / pas, axis=0, mode='nearest') * np.minimum(1, 4 * w)[:, None]; out = {}
    for j in {u.i for u in T if u.c == t.c}:
        k_, v = G.tubes(j)[:2]; V = G.m[j][1][k_] * 1e3; n = 0
        for u in T:
            if u.i != j: continue
            R = np.array(u.t['R'])
            if u is t: x = np.stack([np.interp(abscisse(u.P), s, E[:, b]) for b in range(3)], 1); V[R] += x[:, None]; n = 1
            else:
                e = [h for h in (0, -1) if (np.linalg.norm(D[:, :3] - u.P[h], axis=1) - D[:, 3]).min() < .6]  # accroché à ce tube
                if e: y = suivre(V[R].reshape(-1, 3), D[:, :3], E, D[:, 3].max(), 9).reshape(V[R].shape); n += np.abs(y - V[R]).max() > .03; V[R] = y
        if n: out[j] = V[v]
    return out, np.linalg.norm(E, axis=1).max()

if __name__ == '__main__':
    o = argparse.ArgumentParser(); o.add_argument('dossier'); o.add_argument('fluide', nargs='?'); o.add_argument('--essai'); o.add_argument('--voir', action='store_true'); o = o.parse_args(); sys.stdout.reconfigure(encoding='utf8')
    G = GeoV(o.dossier); T = lire(G); V0 = {i: G.m[i][1] * 1e3 for i in G.vaisseaux()}; X0 = champ_points(T); bilan(T, ressauts(T, X0)); dit = []; fait = []; groupes = grouper(T, flancs(T, X0))
    for z in LISTE['jonctions']:
        a = trouver(T, z['tronc'], z['en']); q = joindre(T, *((a, [trouver(T, n, z['en']) for n in z['suites']]) if 'suites' in z else next(x for x in groupes if a in [x[0], *x[1]])), dit)
        if q: fait.append(q)
        else: print('non reprise :', z['tronc'], z['en'], dit[-2:])
    print(len(fait), 'jonctions,', accompagner(T, X0), 'rameaux déplacés avec leur tronc')
    for a in range(len(T)): poser_tube(T, a)
    for z in fait: arrondir(T, z)
    F_ = {}
    for i in {t.i for t in T if t.N is not None}:  # comme dans jonctions.py
        k, w = G.tubes(i)[:2]; V = V0[i][k].copy(); U = V.copy()
        for t in T:
            if t.i != i or t.N is None: continue
            V[t.R] = t.N; U[t.R] = alleger(t)
            for p in t.t['poles']: e = 0 if np.linalg.norm(V0[i][k][p] - t.P[0]) < np.linalg.norm(V0[i][k][p] - t.P[-1]) else -1; V[p] = t.N[e].mean(0) + (V0[i][k][p] - t.P[e]) * (0 if t.faits[e] else 1); U[p] = U[t.R[e]].mean(0) if t.faits[e] else V[p]
        G.poser(i, V[w] / 1e3); F_[i] = U[w]
    for z in LISTE['traces']:
        for c, g in (('.l', 1), ('.r', -1)):
            T = lire(G) if 'p' not in z else T; i, V, N = tracer(G, T, z, c, g); D = V - G.m[i][1] * 1e3; F_[i] = F_.get(i, V0[i]) + D; G.poser(i, V / 1e3); print('  %-50s redessinée, %.1f mm' % (i, np.linalg.norm(D, axis=1).max()))
    T = lire(G)
    for z in LISTE['rameaux']:
        a, e = trouver(T, z['nom'], z['en'], z.get('tube')); t = T[a]; h = T[tronc_de(T, a, t.sens(e)[0, :3], t.sens(e)[0, 3], z.get('tronc'))]; k, w = G.tubes(t.i)[:2]; A = G.m[t.i][1] * 1e3; V = A[k].copy()
        N, x = rentrer(t, e, h, z.get('sur', 0), z.get('long', 0)); N = reposer_rameau(V, t, e, N, x, 'sur' in z); t.poser(e, N); D = V[w] - A; F_[t.i] = F_.get(t.i, V0[t.i]) + D; G.poser(t.i, V[w] / 1e3); print('  %-50s dans %-45s %.1f mm' % (t.i, h.i, np.linalg.norm(D, axis=1).max()))
    for z in LISTE['ecarts']:
        T = lire(G); O, m = ecarte(G, T, z); print('  %-50s écarté de %.1f mm : %s' % (z['nom'], m, ', '.join(z['de'])))
        for i, V in O.items(): F_[i] = F_.get(i, V0[i]) + V - G.m[i][1] * 1e3; G.poser(i, V / 1e3)
    T = lire(G)
    for z in LISTE['bouts']:
        a, e = trouver(T, z['nom'], z['en'], z.get('tube')); t = T[a]; k, w = G.tubes(t.i)[:2]; A = G.m[t.i][1] * 1e3; V = A[k].copy(); reposer_rameau(V, t, e, *effiler(t, e, z['ote'], z['sur'])); D = V[w] - A; F_[t.i] = F_.get(t.i, V0[t.i]) + D; G.poser(t.i, V[w] / 1e3)
    T1 = lire(G); bilan(T1, ressauts(T1, champ_points(T1)))
    if o.essai: os.makedirs(o.essai, exist_ok=True); [shutil.copy(o.dossier + '/' + n, o.essai) for n in ('meta.json', 'i.bin')]; np.vstack([G.m[m['id']][1] for m in G.meta]).astype(np.float32).tofile(o.essai + '/v.bin')
    if o.voir: sys.exit()
    H = GeoV(o.fluide)
    for X, qualite in ((G, 'detaille'), (H, 'fluide')):
        f = os.path.join(ROOT, 'data/vaisseaux-%s.json' % qualite); J = json.load(open(f, encoding='utf8'))
        for i, v in V0.items():
            D = G.m[i][1] * 1e3 - v
            if np.abs(D).max() < .03 or i not in X.m: continue
            if X is H: D = transferer(v, G.m[i][2], F_[i] - v, H.m[i][1] * 1e3)
            a = np.frombuffer(base64.b64decode(J[i]), '<i2').reshape(-1, 3).astype(float) if i in J else np.zeros_like(D); assert len(a) == len(D), i
            b = np.round(a + D * 50); assert np.abs(b).max() < 32767, i; J[i] = base64.b64encode(b.astype('<i2').tobytes()).decode()
        open(f, 'w', encoding='utf8', newline='\n').write('{' + ',\n'.join(json.dumps(k) + ':' + json.dumps(J[k]) for k in sorted(J)) + '}\n')
