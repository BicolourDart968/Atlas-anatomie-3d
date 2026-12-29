"""Images de contrôle, sans navigateur (quelques secondes) : avant à gauche, après à droite, une ligne par vue.

    python outils/muscles/voir.py DOSSIER --montre "Soleus muscle;Fibula;Tibia" [--vues av,ar,g,d] [--cadre "Soleus muscle"] [--cote l] [--nom x]
        [--centre x,y,z --champ mm] [--ecart "Soleus muscle"] [--coupe y] [--fichier f] [--taille 700]

Vues : av, ar, g (vu de la gauche du sujet), d, h, b ou « azimut:élévation ». --ecart : ce muscle coloré par son déplacement (bleu 0, rouge 5 mm et
plus). --coupe 430 : en plus, coupe horizontale à y = 430 mm (vue d'en bas, comme un scanner : la gauche du sujet est à droite, l'avant en haut).
Écrit outils/captures/muscles/<nom>.png. La capture dans l'atlas lui-même : outils/ajouts-voir.mjs."""
import argparse, json, os
import corps
import numpy as np
from PIL import Image, ImageDraw
from corps import MU, ROOT, Corps, normales

VUES = {'av': (0, 0), 'ar': (180, 0), 'g': (90, 0), 'd': (-90, 0), 'h': (0, 89.9), 'b': (0, -89.9)}
PAL = [(200, 70, 55), (70, 130, 200), (235, 170, 60), (90, 170, 90), (170, 100, 190), (60, 180, 180), (230, 120, 150), (150, 130, 60), (120, 120, 220), (240, 140, 90)]

def dessiner(L, vue, centre, champ, T):
    """L : [(V, F, N, couleurs par sommet)] ; projection orthographique, tampon de profondeur"""
    az, el = np.radians(vue); f = np.array([np.sin(az) * np.cos(el), np.sin(el), np.cos(az) * np.cos(el)]); r = np.array([np.cos(az), 0, -np.sin(az)]); u = np.cross(f, r); im = np.full((T * T, 3), 245.); z = np.full(T * T, -1e9); e = T / champ
    for V, F, N, C in L:
        P = np.stack([((V - centre) @ r) * e + T / 2, T / 2 - ((V - centre) @ u) * e, (V - centre) @ f], 1); t = P[F]; x0 = np.clip(np.ceil(t[:, :, 0].min(1)), 0, T).astype(int); x1 = np.clip(np.floor(t[:, :, 0].max(1)), -1, T - 1).astype(int); y0 = np.clip(np.ceil(t[:, :, 1].min(1)), 0, T).astype(int); y1 = np.clip(np.floor(t[:, :, 1].max(1)), -1, T - 1).astype(int)
        nx = np.maximum(x1 - x0 + 1, 0); ny = np.maximum(y1 - y0 + 1, 0); n = nx * ny; j = np.repeat(np.arange(len(F)), n); k = np.arange(n.sum()) - np.repeat(np.cumsum(n) - n, n); X = x0[j] + k // np.maximum(ny[j], 1); Y = y0[j] + k % np.maximum(ny[j], 1)
        a, b, c = t[j, 0], t[j, 1], t[j, 2]; D = (b[:, 0] - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (b[:, 1] - a[:, 1]); D = np.where(np.abs(D) < 1e-9, 1e9, D); B = ((X - a[:, 0]) * (c[:, 1] - a[:, 1]) - (c[:, 0] - a[:, 0]) * (Y - a[:, 1])) / D; G = ((b[:, 0] - a[:, 0]) * (Y - a[:, 1]) - (X - a[:, 0]) * (b[:, 1] - a[:, 1])) / D
        ok = (B >= -1e-6) & (G >= -1e-6) & (B + G <= 1 + 1e-6); j, X, Y, B, G = j[ok], X[ok], Y[ok], B[ok], G[ok]; w = np.stack([1 - B - G, B, G], 1); Z = (t[j, :, 2] * w).sum(1); q = Y * T + X; o = np.lexsort((Z, q)); q, j, w, Z = q[o], j[o], w[o], Z[o]; d = np.r_[q[1:] != q[:-1], True] if len(q) else np.zeros(0, bool); q, j, w, Z = q[d], j[d], w[d], Z[d]; g = Z > z[q]; q, j, w, Z = q[g], j[g], w[g], Z[g]
        n = (N[F[j]] * w[:, :, None]).sum(1); n /= np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9); s = .32 + .5 * np.abs(n @ f) + .18 * np.clip(n @ (u * .7 + r * .3 + f * .4), 0, 1); z[q] = Z; im[q] = (C[F[j]] * w[:, :, None]).sum(1) * s[:, None]
    return Image.fromarray(np.clip(im, 0, 255).astype(np.uint8).reshape(T, T, 3))

def coupe(G, ids, coul, y, T):
    Q = np.vstack([V[np.abs(V[:, 1] - y) < .004] for V in (G.m[i][1] for i in ids)] + [G.brut[i][np.abs(G.brut[i][:, 1] - y) < .004] for i in ids if i in G.brut]); centre = (Q.min(0) + Q.max(0)) / 2; champ = max(np.ptp(Q[:, 0]), np.ptp(Q[:, 2])) * 1.08
    im = Image.new('RGB', (T, T), (245, 245, 245)); d = ImageDraw.Draw(im); e = T / champ
    for i in ids:
        V, F = G.m[i][1], G.m[i][2]; h = V[:, 1] - y; t = F[(h[F].min(1) < 0) & (h[F].max(1) >= 0)]
        for f in t:
            p = [V[a] + (V[b] - V[a]) * h[a] / (h[a] - h[b]) for a, b in ((f[0], f[1]), (f[1], f[2]), (f[2], f[0])) if (h[a] < 0) != (h[b] < 0)]
            if len(p) == 2: d.line([((q[0] - centre[0]) * e + T / 2, T / 2 - (q[2] - centre[2]) * e) for q in p], fill=coul[i], width=2)
    return im

if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('dossier')
    for k in ('montre', 'cadre', 'centre', 'champ', 'ecart', 'coupe', 'fichier', 'nom'): p.add_argument('--' + k)
    p.add_argument('--vues', default='av,g'); p.add_argument('--cote', default='l'); p.add_argument('--taille', type=int, default=620); o = p.parse_args()
    f = o.fichier or ROOT + '/data/muscles.json'; depl = json.load(open(f, encoding='utf8')) if os.path.exists(f) else {}; G = Corps(o.dossier, depl); ids = [G.id(x.strip(), o.cote) for x in o.montre.split(';') if x.strip()]
    os_ = [i for i in ids if G.sys(i) == 'skeletal']; mu = [i for i in ids if i not in os_]; coul = {i: (225, 215, 190) for i in os_}; coul.update({i: PAL[k % len(PAL)] for k, i in enumerate(mu)})
    ec = {G.id(x.strip(), o.cote) for x in (o.ecart or '').split(';') if x.strip()}; cad = [G.id(x.strip(), o.cote) for x in o.cadre.split(';')] if o.cadre else ids; A = np.vstack([G.m[i][1] for i in cad]); c = np.array([float(x) for x in o.centre.split(',')]) / 1e3 if o.centre else (A.min(0) + A.max(0)) / 2; champ = float(o.champ) / 1e3 if o.champ else np.ptp(A, axis=0).max() * 1.08; rang = []
    for v in o.vues.split(','):
        v = VUES.get(v) or tuple(float(x) for x in v.split(':')); L = [[], []]
        for i in ids:
            F = G.m[i][2]
            for k, V in enumerate((G.brut.get(i, G.m[i][1]), G.m[i][1])):
                C = np.tile(np.array(coul[i], float), (len(V), 1))
                if i in ec and k: q = np.clip(np.linalg.norm(V - G.brut[i], axis=1) / .005, 0, 1)[:, None]; C = (1 - q) * [70, 120, 220] + q * [225, 50, 40]
                L[k].append((V, F, normales(V, F), C))
        rang.append([dessiner(l, v, c, champ, o.taille) for l in L])
    for y in (o.coupe or '').split(','):
        if y:
            y = float(y) / 1e3; im = coupe(G, ids, coul, y, o.taille); av = {i: G.m[i][1] for i in ids}
            for i in ids: G.m[i][1] = G.brut.get(i, av[i])
            rang.append([coupe(G, ids, coul, y, o.taille), im])
            for i in ids: G.m[i][1] = av[i]
    T = o.taille; I = Image.new('RGB', (2 * T + 6, len(rang) * (T + 6) + 16 * ((len(ids) + 3) // 4)), 'white')
    for k, (a, b) in enumerate(rang): I.paste(a, (0, k * (T + 6))); I.paste(b, (T + 6, k * (T + 6)))
    d = ImageDraw.Draw(I)
    for k, i in enumerate(ids): x = (k % 4) * (2 * T // 4); y = len(rang) * (T + 6) + 16 * (k // 4); d.rectangle([x, y + 2, x + 12, y + 13], fill=coul[i]); d.text((x + 16, y + 1), i[:44], fill='black')
    s = os.path.join(ROOT, 'outils/captures/muscles'); os.makedirs(s, exist_ok=True); n = os.path.join(s, (o.nom or 'vue') + '.png'); I.save(n); print(n)
