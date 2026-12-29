"""Images rapides (2 à 5 s, sans navigateur, plusieurs à la fois) des vaisseaux tels que deplacements/ les met, à côté du modèle.

    python outils/vaisseaux/image.py DOSSIER SORTIE.png --montre "Azygos vein;Thoracic aorta;skeletal" [--cadre "Azygos vein" | --centre x,y,z --champ 80]
        [--vues av,g,45:10] [--cote l|r] [--vif "Azygos vein"] [--avant] [--taille 520] [--calque skeletal] [--coupe z<20]

--montre : noms (sans côté : les deux, ou celui de --cote), couches entières (skeletal, muscular, arteries, veins, nervous, visceral…), « !nom » retire ;
--vif : en jaune vif ; --avant : ajoute la rangée du modèle non corrigé ; --telquel : dessine le dossier comme il est, sans y poser
les déplacements actuels (à mettre pour comparer un avant et un après) ; --champ : hauteur visible en mm ; vues av, ar, g, d, h, b ou « azimut:élévation »."""
import argparse, struct, sys, zlib
from commun import *
from mesurer import poser
COUL = {'skeletal': (222, 208, 180), 'joints': (190, 208, 216), 'muscular': (150, 70, 62), 'arteries': (214, 60, 60), 'veins': (52, 92, 220), 'nervous': (235, 200, 70), 'visceral': (190, 130, 110), 'heart': (170, 60, 60), 'fascia': (200, 200, 190), 'lymphoid': (120, 170, 110)}
VUES = {'av': (0, 0), 'ar': (180, 0), 'g': (90, 0), 'd': (-90, 0), 'h': (0, 89), 'b': (0, -89)}

def rendre(M, vue, centre, champ, t):
    """M : [(V, F, couleur)] -> image t x t"""
    a, e = np.radians(VUES[vue] if vue in VUES else [float(x) for x in vue.split(':')]); z = np.array([np.sin(a) * np.cos(e), np.sin(e), np.cos(a) * np.cos(e)]); x = np.array([np.cos(a), 0, -np.sin(a)]); y = np.cross(z, x); B = np.c_[x, y, z]; prof = np.full(t * t, -1e9); img = np.tile(np.array([18., 22, 26]), (t * t, 1)); ech = t / champ
    for V, F, c in M:
        P = (V - centre) @ B; P[:, 0] = P[:, 0] * ech + t / 2; P[:, 1] = t / 2 - P[:, 1] * ech; T = P[F]; lo = T.min(1); hi = T.max(1); k = (hi[:, 0] > 0) & (hi[:, 1] > 0) & (lo[:, 0] < t) & (lo[:, 1] < t); T = T[k]; f = F[k]
        if not len(T): continue
        k_, w, f_ = unir(V, F); u = V[k_][f_]; n = np.cross(u[:, 1] - u[:, 0], u[:, 2] - u[:, 0]); N = np.zeros((len(k_), 3)); [np.add.at(N, f_[:, j], n) for j in range(3)]; N = RG.unit(N[w] @ B)[f]
        x0 = np.clip(np.ceil(T[:, :, 0].min(1)), 0, t - 1).astype(int); x1 = np.clip(np.floor(T[:, :, 0].max(1)), 0, t - 1).astype(int); y0 = np.clip(np.ceil(T[:, :, 1].min(1)), 0, t - 1).astype(int); y1 = np.clip(np.floor(T[:, :, 1].max(1)), 0, t - 1).astype(int); nx = np.maximum(x1 - x0 + 1, 0); ny = np.maximum(y1 - y0 + 1, 0); ct = nx * ny; cs = np.cumsum(ct)
        for d in range(0, int(cs[-1]) // 4000000 + 1):
            S = np.where((cs - 1) // 4000000 == d)[0]; S = S[ct[S] > 0]
            if not len(S): continue
            q = np.repeat(S, ct[S]); h = np.arange(len(q)) - np.repeat(np.cumsum(ct[S]) - ct[S], ct[S]); px = x0[q] + h % nx[q]; py = y0[q] + h // nx[q]; A, Bb, C = T[q, 0], T[q, 1], T[q, 2]; det = (Bb[:, 0] - A[:, 0]) * (C[:, 1] - A[:, 1]) - (C[:, 0] - A[:, 0]) * (Bb[:, 1] - A[:, 1]); g = np.abs(det) > 1e-9; det = np.where(g, det, 1); b = ((px - A[:, 0]) * (C[:, 1] - A[:, 1]) - (C[:, 0] - A[:, 0]) * (py - A[:, 1])) / det; r = ((Bb[:, 0] - A[:, 0]) * (py - A[:, 1]) - (px - A[:, 0]) * (Bb[:, 1] - A[:, 1])) / det
            g &= (b >= -1e-6) & (r >= -1e-6) & (b + r <= 1 + 1e-6); q, b, r, px, py = q[g], b[g], r[g], px[g], py[g]; Z = T[q, 0, 2] * (1 - b - r) + T[q, 1, 2] * b + T[q, 2, 2] * r; i = py * t + px; o = np.argsort(Z, kind='stable'); i, Z, q, b, r = i[o], Z[o], q[o], b[o], r[o]; m = Z > prof[i]; i, Z, q, b, r = i[m], Z[m], q[m], b[m], r[m]; prof[i] = Z
            nn = RG.unit(N[q, 0] * (1 - b - r)[:, None] + N[q, 1] * b[:, None] + N[q, 2] * r[:, None]); nn *= np.where(nn[:, 2:] < 0, -1, 1); l = .32 + .68 * np.clip(nn @ RG.unit(np.array([-.35, .45, .82])), 0, 1); img[i] = np.array(c) * l[:, None] + 60 * np.clip(nn @ RG.unit(np.array([-.2, .3, .93])), 0, 1)[:, None] ** 40
    return np.clip(img, 0, 255).astype(np.uint8).reshape(t, t, 3)

def png(f, I):
    h, w = I.shape[:2]; d = b''.join(b'\0' + I[y].tobytes() for y in range(h)); c = lambda t, b: struct.pack('>I', len(b)) + t + b + struct.pack('>I', zlib.crc32(t + b)); open(f, 'wb').write(b'\x89PNG\r\n\x1a\n' + c(b'IHDR', struct.pack('>IIBBBBB', w, h, 8, 2, 0, 0, 0)) + c(b'IDAT', zlib.compress(d, 6)) + c(b'IEND', b''))

if __name__ == '__main__':
    a = argparse.ArgumentParser(); a.add_argument('dossier'); a.add_argument('sortie'); a.add_argument('--telquel', action='store_true'); a.add_argument('--montre', required=True); a.add_argument('--cadre'); a.add_argument('--centre'); a.add_argument('--champ', type=float); a.add_argument('--vues', default='av'); a.add_argument('--cote'); a.add_argument('--vif', default=''); a.add_argument('--avant', action='store_true'); a.add_argument('--taille', type=int, default=520); o = a.parse_args(); tour('image'); sys.stdout.reconfigure(encoding='utf8')
    def liste(G, s):
        L = []
        for n in filter(None, (x.strip() for x in s.split(';'))):
            r = n[0] == '!'; n = n.lstrip('!'); T = [i for i in G.m if i in G.boite and (G.vrai[i] == n or i == n or i in [n + e for e in (['.' + o.cote] if o.cote else ['.l', '.r'])] + [n + ' muscle' + e for e in ('.l', '.r')])]
            if not T: print('inconnu :', n)
            L = [i for i in L if i not in T] if r else L + [i for i in T if i not in L]
        return L
    R = []
    for av in ([True] if o.avant else []) + [False]:
        G = GeoV(o.dossier)
        if not av and not o.telquel: poser(G)
        vif = set(liste(G, o.vif)); I = liste(G, o.montre + ';' + o.vif); K = liste(G, o.cadre) if o.cadre else list(vif) or I
        if o.centre: c = np.array([float(x) for x in o.centre.split(',')]) / 1e3; h = (o.champ or 100) / 1e3
        elif not R: lo = np.min([G.boite[i][0] for i in K], 0); hi = np.max([G.boite[i][1] for i in K], 0); c = (lo + hi) / 2; h = (o.champ / 1e3) if o.champ else np.linalg.norm(hi - lo) * 1.02
        M = [(G.m[i][1], G.m[i][2], (250, 225, 40) if i in vif else COUL.get(G.vrai[i], (170, 170, 170))) for i in I]; R.append(np.hstack([np.pad(rendre(M, v, c, h, o.taille), ((0, 4), (0, 4), (0, 0)), constant_values=90) for v in o.vues.split(',')]))
    png(o.sortie, np.vstack(R)); print(o.sortie, '(haut : modèle ; bas : corrigé)' if o.avant else '')
