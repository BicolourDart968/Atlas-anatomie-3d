"""Gros troncs du cou et de l'aisselle réguliers, sans nœud ; collatérales plus fines et mieux attachées au bras, à la cuisse et à la fesse.

    python outils/vaisseaux/calibrer.py DOSSIER DOSSIER_FLUIDE [--essai SORTIE] [--voir]

DOSSIER, DOSSIER_FLUIDE : géométrie affichée (outils/hors-os/extraire.mjs DOSSIER "" detaille …, puis "" fluide …). Passe après aligner.py et corrige
data/vaisseaux-*.json sur place. À ne lancer qu'une fois sur la sortie d'aligner.py : relancé sur son résultat, il adoucirait un peu plus les axes.
Ensuite : outils/tubes/plexus.py (posé sur l'artère axillaire), outils/tubes/affiner.py, puis precalcul.mjs.
--essai : écrit aussi la géométrie obtenue dans SORTIE ; --voir : n'écrit que là."""
import argparse, base64, json, os, shutil, sys
from commun import *
from scipy.ndimage import gaussian_filter1d
sys.path.insert(0, ICI)  # outils/nerfs a aussi un retoucher.py
from retoucher import tourner

# ---- Chaînes : des tubes bout à bout deviennent une seule ligne de rayon continu. (vaisseau, hauteur ou abscisse où il cède la place au suivant)
G_, D_ = 'Left ', 'Right '
SIPHON = (1512, 1545)  # la carotide interne n'est redressée qu'à la fourche : entre ces hauteurs, elle retrouve son axe d'origine
def chaines(c):
    com, sou = (G_ if c == 'l' else D_) + 'common carotid artery', (G_ if c == 'l' else D_) + 'subclavian artery'; bras = [(sou, None), ('Axillary artery.' + c, None), ('Brachial artery.' + c, None)]
    # rayons (mm) à une abscisse comptée depuis chaque raccord : (raccord, distance, rayon)
    r = [(0, 0, 3.7), (1, 0, 3.2), (2, 0, 2.75), (2, 70, 2.45), (2, 260, 2.05), (2, 300, 1.75)]
    if c == 'r': bras = [('Brachiocephalic trunk', None)] + bras; r = [(0, 0, 5.9), (0, 22, 5.6), (1, 0, 4.7), (1, 14, 3.9), (1, 35, 3.6), (2, 0, 3.2), (3, 0, 2.75), (3, 70, 2.45), (3, 260, 2.05), (3, 300, 1.75)]
    return [([(com, 1477), ('Internal carotid artery.' + c, None)], [(0, 0, 4.2), (1, -14, 4.2), (1, 4, 3.9), (1, 16, 3.35), (1, 40, 3.15), (1, 70, 2.9), (1, 95, 2.1)], 9, SIPHON), (bras, r, 6, None)]
EXTERNE = [(1476, 2.6), (1484, 3.1), (1500, 3), (1530, 2.8), (1558, 2.3)]
CHEVAUCHE, RENTRE = 6., .025  # deux tubes d'une chaîne se recouvrent sur ces mm, chacun rentrant dans l'autre de cette part de son rayon
# ---- Collatérales : plus gros rayon (mm), le reste du vaisseau en proportion
COLLATERALES = {
  'Deep brachial artery': 1.1, 'Radial collateral artery': .8, 'Recurrent interosseous artery': .6, 'Middle collateral artery': .75, 'Superior ulnar collateral artery': .6, 'Inferior ulnar collateral artery': .55,
  'Radial recurrent artery': .65, '(Ulnar recurrent artery)': .5,
  'Deep femoral artery': 2.2, 'Deep femoral vein': 2.3, 'Lateral circumflex femoral artery': 1.4, 'Lateral circumflex femoral veins': 1.5, 'Medial circumflex femoral artery': .9,
  'Medial circumflex femoral veins': .95, 'Descending branch of lateral circumflex femoral artery': .85, 'Perforating femoral arteries': .8, 'Perforating veins': .75,
  'Superficial circumflex iliac artery': .5, 'Superficial circumflex iliac vein': .55, 'Superficial epigastric artery': .55, 'Superficial epigastric vein': .6,
  'Superficial external pudendal artery': .42, 'Deep external pudendal artery': .42, 'External pudendal veins': .45,
  'Superior gluteal artery': 1.1, 'Superior gluteal veins': 1.2, 'Inferior gluteal artery': 1, 'Inferior gluteal veins': 1.1, 'Internal pudendal artery': .8, 'Internal pudendal vein': .85}
SOUPLES = {'Deep brachial artery': 8, 'Deep femoral artery': 7, 'Deep femoral vein': 6, 'Femoral artery': 6, 'Femoral vein': 7, 'Radial recurrent artery': 5, 'Superficial epigastric artery': 6}  # axe plus adouci (écart type en mm, 3 pour les autres) : départ coudé dans le modèle
PROPRES = ['Fibular artery', 'Femoral artery', 'Femoral vein']  # calibre gardé, mais départs des branches et axe remis au propre
TRONCS = {'Middle collateral artery': 'Deep brachial artery', 'Recurrent interosseous artery': 'Posterior interosseous artery'}  # elles se rejoignent au coude : chacune part de son tronc
ECARTES = {'Femoral vein': 'Femoral artery'}  # adoucis chacun de leur côté, ils entreraient l'un dans l'autre : le premier s'écarte
BOUTS = {'Femoral artery': 3.93}  # rayon du bout : celui du vaisseau qui le continue (poplitée), atteint sur 40 mm
MINI = .22
FONDU = 28.  # mm sur lesquels une branche qui continue la fin de son tronc passe de l'ancien calibre au sien

def abscisse(P): return np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
def lisse01(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def dense(P, pas=.5): s = abscisse(P); d = np.linspace(0, s[-1], max(2, int(np.ceil(s[-1] / pas)) + 1)); return np.stack([np.interp(d, s, P[:, k]) for k in range(P.shape[1])], 1)
def doux(P, e, pas=.5):
    """ligne adoucie (e : écart type en mm), bouts fixes : prolongée par symétrie centrale"""
    if len(P) < 5: return P
    n = min(len(P) - 1, int(4 * e / pas)); Q = np.vstack([2 * P[0] - P[n:0:-1], P, 2 * P[-1] - P[-2:-n - 2:-1]]); return gaussian_filter1d(Q, e / pas, axis=0, mode='nearest')[n:n + len(P)]

def tubes(G, i):
    k, w, f, T, cc = G.tubes(i); return k, w, [t for t in T if t]
def plus_long(G, i):
    """(anneaux du cœur vers la périphérie, centres, rayons, tube)"""
    k, w, T = tubes(G, i); t = max(T, key=lambda t: len(t['R'])); A = G.m[i][1][k][t['R']] * 1e3; P = A.mean(1); s = 1 if np.linalg.norm(P[0] - [5, 1390, 10]) < np.linalg.norm(P[-1] - [5, 1390, 10]) else -1
    return np.array(t['R'])[::s], P[::s], rayon_anneau(A)[::s], t

def repere(N):
    """repère qui avance sans tourner sur la ligne N : deux tubes d'une chaîne y ont leurs arêtes en face, leur raccord ne fait pas de dents"""
    g = np.gradient(N, axis=0); g /= np.linalg.norm(g, axis=1)[:, None]; a = np.cross(g[0], [0, 0, 1.]); A = []
    for v in g: a = a - v * (a @ v); a = a / np.linalg.norm(a); A.append(a)
    A = np.array(A); return np.hstack([A, np.cross(g, A)])

def poser(V, t, R, P, N, r, F=None):
    """anneaux R (numéros) de centres P -> centres N, rayons r ; les pôles suivent leur bout"""
    r0 = np.maximum(np.linalg.norm(V[R] - P[:, None], axis=2).mean(1), 1e-3); po = []
    for p in t['poles']: e = 0 if np.linalg.norm(V[p] - P[0]) < np.linalg.norm(V[p] - P[-1]) else -1; po.append((p, e, V[p] - P[e]))
    B = tourner(V[R], P, N); g = np.gradient(N, axis=0); g /= np.maximum(np.linalg.norm(g, axis=1), 1e-9)[:, None]; o = B - N[:, None]; o = o - (o * g[:, None]).sum(2, keepdims=True) * g[:, None]; o = o if F is None else aligner(o, F); V[R] = N[:, None] + o / np.maximum(np.linalg.norm(o, axis=2, keepdims=True), 1e-9) * r[:, None, None]
    for p, e, v in po: V[p] = N[e] + v * min(1, r[e] / r0[e])

def aligner(o, F):
    """anneaux o reposés aux angles réguliers du repère F, au plus près de leur place"""
    m = o.shape[1]; a = np.arctan2((o * F[:, None, 3:]).sum(2), (o * F[:, None, :3]).sum(2)); s = np.sign(np.median((np.diff(a, axis=1) + np.pi) % (2 * np.pi) - np.pi)); k = np.arange(m) * s
    d = np.round(np.angle(np.exp(1j * (a - k * 2 * np.pi / m)).sum(1)) * m / 2 / np.pi); d = np.angle(np.exp(2j * np.pi * d / m).sum()); a = (k + np.round(d * m / 2 / np.pi)) * 2 * np.pi / m; return F[:, None, :3] * np.cos(a)[None, :, None] + F[:, None, 3:] * np.sin(a)[None, :, None]

def anneaux(s, a, b, dernier):
    """abscisses des anneaux entre a et b, régulières ; le dôme du dernier tube (4 anneaux) garde ses écarts, sinon il s'étire en pointe"""
    n = len(s); return np.r_[np.linspace(a, b - (s[-1] - s[-5]), n - 4), b - (s[-1] - s[-4:])] if dernier else np.linspace(a, b, n)

def enchainer(H, L, Z, e, garde=None):
    """les tubes de L sur une seule ligne adoucie ; rend, par vaisseau, (anneaux, centres, tube, nouvelle ligne : x, y, z, rayon, repère)"""
    D = [plus_long(H, i) for i, _ in L]; X, bornes = [], [0]
    for q, ((i, y), (R, P, r, t)) in enumerate(zip(L, D)):
        a = np.arange(len(P)); a = a[(r > .5 * np.median(r)) | (a < len(a) / 2)] if q < len(L) - 1 else a  # sans le dôme qui ferme le bout
        Q = dense(P[a]); Q = Q if y is None else Q[:int(np.argmax(Q[:, 1] > y))]
        if X:  # le suivant commence là où il a dépassé le bout du précédent
            u = X[-1][-1] - X[-1][-6]; u /= np.linalg.norm(u); j = np.argmax((Q - X[-1][-1]) @ u > (6 if L[q - 1][1] else 1.5)); Q = Q[j:]; bornes.append(bornes[-1] + abscisse(X[-1])[-1] + np.linalg.norm(Q[0] - X[-1][-1]) / 2 * 2)
        X.append(Q)
    B = dense(np.vstack(X)); N = doux(B, e)
    if garde: N += (doux(B, 1.) - N) * lisse01((N[:, 1] - garde[0]) / (garde[1] - garde[0]))[:, None]
    s = abscisse(N); z = sorted((bornes[a] + b, r) for a, b, r in Z); c = np.interp(s, *zip(*z)); c = gaussian_filter1d(c, 5 / .5, mode='nearest'); N = np.c_[N, c, repere(N)]; out = {}
    for q, ((i, _), (R, P, r, t)) in enumerate(zip(L, D)):
        a, b = bornes[q] - CHEVAUCHE * (q > 0), (bornes[q + 1] + CHEVAUCHE if q < len(L) - 1 else s[-1]); x = anneaux(abscisse(P), a, b, q == len(L) - 1); M = np.stack([np.interp(x, s, N[:, k]) for k in range(10)], 1)
        if q: M[:, 3] *= 1 - RENTRE * np.clip((bornes[q] - x) / CHEVAUCHE, 0, 1)
        if q < len(L) - 1: M[:, 3] *= 1 - RENTRE * np.clip((x - bornes[q + 1]) / CHEVAUCHE, 0, 1)
        else: m = np.arange(len(P))[::-1] < 4; M[m, 3] = np.minimum(M[m, 3], M[~m, 3][-1] * np.minimum(1, r[m] / r[-6]))
        out[i] = (R, P, t, M)
    return out

def suivre(V, C, D, r, portee=13):
    """une branche suit son tronc : tout le déplacement au contact, rien `portee` mm plus loin"""
    d, j = cKDTree(C).query(V); return V + D[j] * (1 - lisse01((d - r - 1) / portee))[:, None]

def attacher(P, r, tr, e=3.):
    """P : du départ au bout. Le départ est ramené sur l'axe du tronc (x, y, z, r, amont), en oblique, et la suite adoucie"""
    s = abscisse(P)
    if tr is not None:
        d, j = cKDTree(tr[:, :3]).query(P); dedans = d < tr[j, 3] + r + .3; a = int(np.argmax(dedans)); a = a if s[a] < 8 else 0; k = a + int(np.argmin(dedans[a:])) if not dedans[a:].all() else 0; q = j[min(k, len(P) - 1)]
        g = np.diff(dense(P)[:31:6], axis=0); g /= np.linalg.norm(g, axis=1)[:, None]; net = d[0] + .7 * r[:6].max() < tr[j[0], 3] and len(g) > 1 and (g[1:] * g[:-1]).sum(1).min() > .93  # départ déjà droit et dans le tronc : il reste
        if not net and 0 < k and s[k] < min(30, .6 * s[-1]) and 3 < q < len(tr) - 4:
            v = tr[min(q + 4, len(tr) - 1), :3] - tr[max(q - 4, 0), :3]; v /= np.linalg.norm(v); g = P[min(k + 4, len(P) - 1)] - P[k]; am = v if g @ v < 0 else -v  # le tronc est rangé du cœur vers la périphérie ; une artère récurrente part vers l'aval et remonte
            but = tr[q, :3] + am * min(d[k], .3 * (s[-1] - s[k])); w = np.linalg.norm(tr[:, :3] - but, axis=1).argmin(); P = np.vstack([tr[w, :3], P[k:]])
        elif not dedans[0] and k == 0 and d[0] < tr[j[0], 3] + r[:6].max() + 2: P = np.vstack([tr[j[0], :3], P[1:]])  # resté à côté du tronc
    B = dense(P); B = doux(B, min(e, abscisse(B)[-1] / 12)); return B

def hors_os(H, os_, M):
    """une ligne M (x, y, z, rayon, …) posée contre un os n'y entre pas"""
    C = H.champ(os_); s = abscisse(M[:, :3]); bord = np.clip(np.minimum(s / 6, 1), 0, 1); M = M.copy()
    for _ in range(8):
        d = C(M[:, :3] / 1e3) * 1e3; f = np.clip(M[:, 3] + .3 - d, 0, 2)
        if (f * bord).max() < .05: break
        D = C.grad(M[:, :3] / 1e3) * f[:, None]; x = np.linspace(0, s[-1], int(s[-1] / .5) + 1); E = np.stack([np.interp(x, s, D[:, k]) for k in range(3)], 1); E = gaussian_filter1d(E, 5, axis=0, mode='nearest'); M[:, :3] += np.stack([np.interp(s, x, E[:, k]) for k in range(3)], 1) * (1.4 * bord)[:, None]
    return M

def ecarter(M, tr, r):
    """la ligne M (rayons r) sort du tube tr ; ses bouts restent"""
    s = abscisse(M); K = cKDTree(tr[:, :3]); x = np.linspace(0, s[-1], int(s[-1] / .5) + 1); N = np.stack([np.interp(x, s, M[:, k]) for k in range(3)], 1); N0 = N.copy(); q = np.interp(x, s, r); bord = np.clip(np.minimum(x, x[-1] - x) / 25, 0, 1)
    for _ in range(12):
        d, j = K.query(N); f = np.clip(q + tr[j, 3] - d, 0, 2)
        if (f * bord).max() < .15: break
        E = (N - tr[j, :3]) / np.maximum(d, .3)[:, None] * f[:, None]; N += gaussian_filter1d(E, 12, axis=0, mode='nearest') * bord[:, None]
    D = gaussian_filter1d(N - N0, 8, axis=0, mode='nearest') * bord[:, None]; return M + np.stack([np.interp(s, x, D[:, k]) for k in range(3)], 1)

def ligne(H, i):
    """axes des tubes d'un vaisseau, du plus gros bout vers le plus fin, avec le rayon"""
    out = []; k, w, T = tubes(H, i); V = H.m[i][1][k] * 1e3
    for t in T:
        A = V[t['R']]; P = np.c_[A.mean(1), rayon_anneau(A)]; n = max(2, len(P) // 6); P = P if np.median(P[:n * 2, 3]) >= np.median(P[-n * 2:, 3]) else P[::-1]; out.append(dense(P))
    return out

def affiner(H, i, rmax, axes, e):
    """collatérale : départs dans l'axe du tronc, axe adouci, rayon réduit et régulier"""
    k, w, T = tubes(H, i); V = H.m[i][1][k] * 1e3; T = sorted(T, key=lambda t: -abscisse(V[t['R']].mean(1))[-1]); R99 = np.percentile(np.concatenate([rayon_anneau(V[t['R']]) for t in T]), 99); q = min(1, rmax / R99) if rmax else 1; faits = []
    for t in T:
        R = np.array(t['R']); A = V[R]; P = A.mean(1); r = rayon_anneau(A); s = abscisse(P); n = len(P)
        if s[-1] < 9: r1 = np.maximum(r * q, np.minimum(r, MINI)); poser(V, t, R, P, P, r1); continue
        best = None  # le bout attaché : le plus près de l'axe d'un tube plus gros
        for sens in (1, -1):
            C, c = P[::sens], r[::sens]; g = np.median(c[1:max(3, n // 5)])
            for a in axes + faits:
                d, j = cKDTree(a[:, :3]).query(C[0]); f = a[j, 3]
                if f > g * q * .95 and d < f + 2 and (best is None or d - f < best[0]): best = (d - f, sens, a)
        sens = best[1] if best else (1 if np.median(r[:n // 3]) > np.median(r[-(n // 3):]) else -1); R, P, r = R[::sens], P[::sens], r[::sens]; N = attacher(P, r * q, best[2] if best else None, e)
        a = abscisse(N); x = s if sens == 1 else s[-1] - s[::-1]; x = x / x[-1] * a[-1]; M = np.stack([np.interp(x, a, N[:, b]) for b in range(3)], 1)
        m = np.arange(n) >= n - 4; libre = r[-1] < .5 * np.median(r[-9:-4]); c = r.copy(); c[:2] = np.maximum(c[:2], c[2]); g = np.maximum.accumulate(c[~m][::-1])[::-1]; g = np.minimum(g, 1.15 * np.median(c)+ 0 * g) if n < 12 else g
        g = gaussian_filter1d(g, max(1, n / 25), mode='nearest'); c = np.r_[g, r[m] * (g[-1] / r[~m][-1] if libre else 1)] if libre else np.r_[g, np.full(m.sum(), g[-1])]; c = np.maximum(c * q, np.minimum(r, MINI))
        rt = best[2][-20:, 3].max() if best else 0
        if best and q < 1 and np.linalg.norm(best[2][-1, :3] - P[0]) < 1.5 + rt: c = np.maximum(c, np.minimum(r, rt) * (1 - lisse01(x / FONDU)))  # le tronc finit là : on part de son calibre
        v = ECARTES.get(i[:-2])
        if v: M = ecarter(M, max(ligne(H, v + i[-2:]), key=len), c)
        bout = BOUTS.get(i[:-2])
        if bout: y = x[-1] - x; c = np.minimum(c, bout + (c - bout) * lisse01(y / 40))
        poser(V, t, R, P, M, c); faits.append(dense(np.c_[M, c]))
    return V[w]

def transferer(a, F, D, b):
    """déplacements D des sommets a (triangles F) portés aux points b de la même surface"""
    C = a[F].mean(1); k = min(12, len(F)); j = cKDTree(C).query(b, k)[1].reshape(len(b), k); T = a[F[j]]; u, v = T[:, :, 1] - T[:, :, 0], T[:, :, 2] - T[:, :, 0]; p = b[:, None] - T[:, :, 0]
    uu, vv, uv, pu, pv = (u * u).sum(2), (v * v).sum(2), (u * v).sum(2), (p * u).sum(2), (p * v).sum(2); de = np.maximum(uu * vv - uv * uv, 1e-12); s = np.clip((vv * pu - uv * pv) / de, 0, 1); t = np.clip((uu * pv - uv * pu) / de, 0, 1); z = np.maximum(s + t, 1); s, t = s / z, t / z
    e = np.linalg.norm(p - s[..., None] * u - t[..., None] * v, axis=2); m = e.argmin(1); I = np.arange(len(b)); s, t = s[I, m, None], t[I, m, None]; f = D[F[j[I, m]]]; return f[:, 0] * (1 - s - t) + f[:, 1] * s + f[:, 2] * t

if __name__ == '__main__':
    o = argparse.ArgumentParser(); o.add_argument('dossier'); o.add_argument('fluide'); o.add_argument('--essai'); o.add_argument('--voir', action='store_true'); o = o.parse_args(); sys.stdout.reconfigure(encoding='utf8')
    G = GeoV(o.dossier); V0 = {i: G.m[i][1] * 1e3 for i in G.vaisseaux()}; dep = []; gros = set()
    for c in 'lr':
        for L, Z, e, garde in chaines(c):
            for i, (R, P, t, M) in enchainer(G, L, Z, e, garde).items(): dep.append((i, R, P, t, M))
        i = 'External carotid artery.' + c; R, P, r, t = plus_long(G, i); com = next(M for j, _, _, _, M in dep if j == chaines(c)[0][0][0][0]); inte = next(M for j, _, _, _, M in dep if j == 'Internal carotid artery.' + c)
        # l'externe part de l'axe de la commune et s'écarte vers l'avant et le dedans
        q = int(np.argmax(P[:, 1] > 1499)); y = np.r_[com[:, 1], inte[:, 1]]; X = np.vstack([com, inte])[:, :4]; d = np.array([X[np.abs(y - h).argmin(), :3] for h in (1470, 1475, 1480)]); B = doux(dense(np.vstack([d, P[q:]])), 4)
        a = abscisse(B); x = anneaux(abscisse(P), 0, a[-1], True); N = np.stack([np.interp(x, a, B[:, b]) for b in range(3)], 1); m = np.arange(len(P))[::-1] < 3; M = np.c_[N, np.interp(N[:, 1], *zip(*EXTERNE))]; M[m, 3] = np.minimum(M[m, 3], r[m] / r[-5] * M[-5, 3]); dep.append((i, R, P, t, M))
    lignes = []
    for i, R, P, t, M in dep:
        k, w, _ = tubes(G, i); V = G.m[i][1][k] * 1e3; C, D = dense(P), None; s, a = abscisse(C), abscisse(M[:, :3]); near = cKDTree(dense(M)[:, :3])
        gros.add(i); lignes.append((i, C, dense(M)[near.query(C)[1], :3] - C, M[:, 3].max(), rayon_anneau(V[t['R']]).max())); poser(V, t, R, P, M[:, :3], M[:, 3], M[:, 4:] if M.shape[1] > 4 else None); G.poser(i, V[w] / 1e3)
    for i, C, D, r, r0 in lignes:  # les branches suivent leur tronc
        if np.linalg.norm(D, axis=1).max() < .15: continue
        for j in G.vaisseaux('arteries'):
            if j in gros or 'ortic' in j or 'aorta' in j or 'cerebral' in j: continue
            k, w, T = tubes(G, j); A = [V0[j][k][t['R']].mean(1)[e] for t in T for e in (0, -1)]
            if len(A) and (cKDTree(C).query(np.array(A))[0] < r0 + 1.5).any(): G.poser(j, suivre(G.m[j][1] * 1e3, C, D, r) / 1e3)
    for n, r in [*((n, None) for n in PROPRES), *COLLATERALES.items()]:
        for i in sorted({n, n + '.l', n + '.r'} & set(G.m)):
            B = [np.min([G.boite[i][0]], 0) - .01, np.max([G.boite[i][1]], 0) + .01]; ax = [a for j in G.vaisseaux(G.vrai[i]) if j != i and j.startswith(TRONCS.get(n, '')) and not ((G.boite[j][0] > B[1]) | (G.boite[j][1] < B[0])).any() for a in ligne(G, j)]; G.poser(i, affiner(G, i, r, ax, SOUPLES.get(n, 3.)) / 1e3)
        if n == 'Radial collateral artery':  # elle continue la profonde du bras
          for c in 'lr':
            for i, (R, P, t, M) in enchainer(G, [('Deep brachial artery.' + c, None), ('Radial collateral artery.' + c, None)], [(0, 0, 1.1), (1, -10, .95), (1, 10, .75), (1, 110, .55)], 5).items(): M = hors_os(G, 'Humerus.' + c, M); k, w, _ = tubes(G, i); V = G.m[i][1][k] * 1e3; poser(V, t, R, P, M[:, :3], M[:, 3], M[:, 4:] if M.shape[1] > 4 else None); G.poser(i, V[w] / 1e3)
    H = GeoV(o.fluide)
    for X, qualite in ((G, 'detaille'), (H, 'fluide')):
        f = os.path.join(ROOT, 'data/vaisseaux-%s.json' % qualite); J = json.load(open(f, encoding='utf8'))
        for i, v in V0.items():
            D = G.m[i][1] * 1e3 - v
            if np.abs(D).max() < .03: continue
            if X is G: print('  %-60s %.2f mm' % (i, np.linalg.norm(D, axis=1).max()))
            else: D = transferer(v, G.m[i][2], D, H.m[i][1] * 1e3)
            a = np.frombuffer(base64.b64decode(J[i]), '<i2').reshape(-1, 3).astype(float) if i in J else np.zeros_like(D); assert len(a) == len(D), i
            J[i] = base64.b64encode(np.round(a + D * 50).astype('<i2').tobytes()).decode()
        if not o.voir: open(f, 'w', encoding='utf8', newline='\n').write('{' + ',\n'.join(json.dumps(k) + ':' + json.dumps(J[k]) for k in sorted(J)) + '}\n')
    if o.essai: os.makedirs(o.essai, exist_ok=True); [shutil.copy(o.dossier + '/' + n, o.essai) for n in ('meta.json', 'i.bin')]; np.vstack([G.m[m['id']][1] for m in G.meta]).astype(np.float32).tofile(o.essai + '/v.bin')
