"""Nerfs redessinés à la main par-dessus data/tubes.json : naissances, unions et bifurcations que la ligne centrale du modèle donne mal.
    python outils/tubes/retouches.py <dossier de extraire.mjs>     (generer.py l'appelle aussi, à la fin)
Points écrits pour le côté gauche, en millimètres, rayon en quatrième ; le droit est leur miroir, posé sur ses propres muscles.
Relancé sur un fichier déjà retouché, il ne bouge rien de plus de 0,05 mm."""
import json, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nerfs'))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'snc'))
import numpy as np
import moelle_axe as M
from geo import Geo, ROOT
from scipy.ndimage import gaussian_filter1d
from scipy.interpolate import PchipInterpolator

# rayon médian voulu (mm) : les faisceaux plus gros que leurs branches, les branches cutanées et pectorales nettement plus fines
RAYONS = {'Superior trunk of brachial plexus': 2.3, 'Middle trunk of brachial plexus': 2.15, 'Inferior trunk of brachial plexus': 2.6,
  'Ulnar nerve': 1.75, 'Medial antebrachial cutaneous nerve': .72, 'Medial brachial cutaneous nerve': .45, 'Lateral pectoral nerve': .5, 'Medial pectoral nerve': .5}
# rayon (mm) selon la hauteur y, du haut vers le bas ; proportions relevées sur des coupes réelles (Visible Human, un seul corps)
PROFILS = {'Musculocutaneous nerve': ([1392, 1383, 1350, 1300, 1240, 1180, 1096], [1.4, 1.35, 1.15, 1, .9, .8, .72]),
  'Lateral antebrachial cutaneous nerve': ([1096, 1000, 940, 900, 878], [.72, .62, .52, .42, .22]), 'Axillary nerve': ([1391, 1380, 1350], [1.15, 1.1, 1.05])}
UNION = 275  # hauteur où le sural médial et la branche communicante forment le nerf sural : le milieu du mollet

def lire(t, g): q = np.array(t['axe'] if isinstance(t, dict) else t, float).reshape(-1, 4); q[:, 0] *= g; return q
def ecrire(q, g): q = q.copy(); q[:, 0] *= g; return [round(float(v), 2) for p in q for v in p]
def descend(q): return q if q[0, 1] > q[-1, 1] else q[::-1]
def souple(q, pas=4):
    """courbe douce par les points, un point tous les `pas` mm"""
    q = np.array(q, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1))]; f = np.linspace(0, s[-1], int(s[-1]) + 1); x = PchipInterpolator(s, q)(f); n = len(x)
    e = np.vstack([2 * x[0] - x[12:0:-1], x, 2 * x[-1] - x[-2:-14:-1]]) if n > 14 else x
    if n > 14: x = gaussian_filter1d(e, 3, axis=0)[12:12 + n]; x[:, 3] = np.interp(f, s, q[:, 3])
    k = np.unique(np.r_[np.arange(0, n - 2, pas), n - 1]); return x[k]
def long(t): q = lire(t, 1); return np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1).sum()

def jambe(J, B, c, g):
    """bifurcation du sciatique, puis nerf sural : médial (du tibial) + communicante (du fibulaire commun) = sural"""
    T = {n: J[n + '.' + c] for n in ('Sciatic nerve', 'Tibial nerve', 'Common fibular nerve', 'Medial sural cutaneous nerve', 'Sural nerve')}
    def tronc(n): k = max(range(len(T[n])), key=lambda k: long(T[n][k])); return k, descend(lire(T[n][k], g))
    k, q = tronc('Sciatic nerve'); q = q[q[:, 1] > 575]; T['Sciatic nerve'][k] = ecrire(np.vstack([q, [[74.9, 570, -36.1, 4.3], [75.4, 562, -37.2, 3.9], [76.3, 554, -39.2, 3.2], [77.6, 545, -42, 2.2], [78.5, 539, -44.2, 1.2]]]), g)
    k, q = tronc('Tibial nerve'); q = q[q[:, 1] < 492]; T['Tibial nerve'][k] = ecrire(np.vstack([souple([[74.4, 569, -36.2, 2.8], [74.9, 555, -38.6, 2.85], [76.6, 540, -42.4, 2.9], [78.6, 523, -47.6, 2.9], [80.4, 508, -52.8, 2.87], q[0]]), q[1:]]), g)
    k, q = tronc('Common fibular nerve'); q = q[q[:, 1] < 496]; T['Common fibular nerve'][k] = ecrire(np.vstack([souple([[76.4, 569, -36.6, 2.1], [78.8, 555, -40.6, 2.1], [80.9, 540, -45.8, 2.1], [82.8, 524, -51.2, 2.1], [85.4, 508, -55.6, 2.1], q[0]]), q[1:]]), g)
    tib = lire(T['Tibial nerve'][tronc('Tibial nerve')[0]], g); fib = lire(T['Common fibular nerve'][tronc('Common fibular nerve')[0]], g)
    axe = lambda q, y: [np.interp(-y, -q[:, 1], q[:, a]) for a in range(3)]
    # le sural médial descend entre les deux chefs jusqu'à l'union, puis le nerf sural prend la suite
    m = tronc('Medial sural cutaneous nerve')[1]; ks, s = tronc('Sural nerve'); m = np.vstack([m[(m[:, 1] < 495) & (m[:, 1] > s[0, 1] + 2)], s]); m = m[np.argsort(-m[:, 1], kind='stable')] if m[0, 1] > UNION and (np.diff(m[m[:, 1] > UNION - 40][:, 1]) < 0).all() else m
    h = m[m[:, 1] > UNION]; b = s[s[:, 1] < UNION - 1]; u = np.array([*axe(m[m[:, 1] > 200], UNION), 1.]); h[:, 3] = .95
    b[:, 3] = np.where(b[:, 1] > 100, np.maximum(b[:, 3], 1.05), b[:, 3])
    T['Medial sural cutaneous nerve'] = [ecrire(np.vstack([souple([[*axe(tib, 533), .95], [76.9, 519, -52.4, .95], [76.7, 507, -58.6, .95], h[0]]), h[1:], [u]]), g)]
    T['Sural nerve'][ks] = ecrire(np.vstack([[[*u[:3], 1.05]], b]), g)
    # la branche communicante : posée sur le chef latéral, en dehors du sural médial, qu'elle rejoint en biais
    r = .75; y = np.arange(465, UNION + 11, -5.); x = np.interp(-y, [-465, -440, -420, -395, -370, -345, -320, -300, -(UNION + 10)], [89.6, 92.2, 93.4, 93.4, 92.3, 90.2, 87.2, 84.2, u[0] + 2.4]); z = np.arange(-125, -40, .25); Z = []
    for a, b_ in zip(x, y):
        P = np.stack([np.full(len(z), g * a), np.full(len(z), b_), z], 1) / 1e3; d = np.minimum(*[B.proche(f'{n} head of gastrocnemius.{c}', P)[0] for n in ('Lateral', 'Medial')]) * 1e3; k = np.where(d < r + .2)[0]; Z.append(z[k[0]] if len(k) else np.nan)
    Z = np.array(Z); f = gaussian_filter1d(Z, 1.5, mode='nearest'); Z = np.minimum(f, Z + .3); q = np.stack([x, y, Z, np.full(len(x), r)], 1)
    J['Sural communicating branch of common fibular nerve.' + c] = [ecrire(souple(np.vstack([[[*axe(fib, 522), .8], [83.6, 505, -60, r], [86, 487, -66, r]], q, [[*u[:3], r]]])), g)]
    for n, t in T.items(): J[n + '.' + c] = t

def cuisse(J, c, g):
    """le rameau cutané médial naît sur l'axe du nerf fémoral et le quitte par son bord médial"""
    n = 'Medial crural cutaneous branches of saphenous nerve.' + c; q = descend(lire(J[n][0], g)); q = q[q[:, 1] < 855]
    q[:, 3] = np.maximum(.55 * np.clip((q[:, 1] - 745) / 40, .4, 1), .22); J[n] = [ecrire(np.vstack([souple([[71.7, 872, 42.6, .55], [70.4, 866.5, 45.1, .55], [67.3, 860, 48.8, .55], q[0]], 3), q[1:]]), g)]

def plexus(J, c, g):
    """les faisceaux finissent là où leurs branches se séparent, sans bout qui dépasse"""
    J['Lateral cord of brachial plexus.' + c] = [ecrire(souple([[105, 1402.7, -14.8, 1.5], [111, 1399.7, -15.1, 2.6], [114, 1398.2, -15.6, 2.65], [117, 1396.5, -15.6, 2.65], [122, 1392.7, -14.6, 2.6], [126, 1388.7, -13.2, 2.2]], 2), g)]
    for n in ('superior', 'middle'):  # leurs divisions antérieures finissent dans son axe
        n = f'Anterior division of {n} trunk of brachial plexus.{c}'; q = lire(J[n][0], g); q = q[np.argsort(q[:, 0])]; q = q[q[:, 0] < 101]
        J[n] = [ecrire(np.vstack([q[:-1], souple([q[-1], [106.5, 1402, -14.7, 1.7], [111, 1399.7, -14.7, 1.7], [114, 1398.2, -15.1, 1.4]], 2)]), g)]
    J['Medial cord of brachial plexus.' + c] = [ecrire(souple([[98.3, 1402.3, -10.4, 1.4], [102, 1398.9, -9, 2.2], [107.5, 1394, -7.3, 2.5], [109, 1392.2, -7.3, 2.5], [113, 1387.5, -7.5, 2.5], [117, 1382.4, -7.8, 2]], 2), g),
      ecrire(souple([[114.2, 1386, -7.5, 1.45], [119, 1380.6, -7.4, 1.45], [126, 1374, -7.2, 1.45], [133, 1365.5, -7.3, 1.45], [138.5, 1358.6, -7.6, 1.45], [141.4, 1354.2, -7.9, 1.45], [143.3, 1349.3, -8.1, 1.4], [144.7, 1344.6, -8.4, 1.2]], 3), g)]
    J['Posterior cord of brachial plexus.' + c] = [ecrire(souple([[103.3, 1400.6, -22.7, 1.9], [107.5, 1396.2, -21.6, 2.4], [111.5, 1391.8, -20.9, 2.4], [115, 1388, -20.8, 2.35], [116.6, 1386.2, -20.8, 1.9]], 2), g)]
    for n, y, D in (('Radial nerve', 1381, [[112.5, 1390.7, -20.8, 1.9], [117, 1385.6, -20.8, 2.1]]), ('Axillary nerve', 1380, [[112.5, 1390.7, -20.9, 1.5], [118.6, 1386.2, -22.3, 1.5]]), ('Musculocutaneous nerve', 1378, [[122.4, 1392.3, -13.8, 1.5], [126.4, 1388.4, -14.1, 1.5], [130.6, 1383.8, -14.2, 1.45]]), ('Median nerve', 1378, [[122.4, 1392.2, -13.2, 1.5], [126.4, 1387.8, -11.3, 1.5], [129.6, 1383.2, -9.8, 1.5]])):
        k = max(range(len(J[n + '.' + c])), key=lambda k: long(J[n + '.' + c][k])); q = descend(lire(J[n + '.' + c][k], g)); q = q[q[:, 1] < y]; q[:, 3] = np.where((q[:, 1] > 1355) & (n[0] == 'M'), np.minimum(q[:, 3], 1.55), q[:, 3]); J[n + '.' + c][k] = ecrire(np.vstack([souple(D + [q[0]], 2), q[1:]]), g)

def ramollir(q, pas=2.5):
    """courbe régulière par les points (x, y, z, rayon), sans dépasser"""
    q = np.array(q, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1))]; n = max(4, int(round(s[-1] / pas)))
    return PchipInterpolator(s, q)(np.linspace(0, s[-1], n + 1))
def sorties(J, n, c, g):
    """Bout externe (x, y, z, rayon) de chaque racine n (Anterior, Posterior), de haut en bas."""
    T = [lire(t, g) - [0, 1600, 0, 0] for t in J[f'{n} root of spinal nerve.{c}']]; T = [q[0] if q[0, 0] > q[-1, 0] else q[-1] for q in T]
    T = sorted({tuple(q[:3].round(1)): q for q in T if q[0] > 9}.values(), key=lambda q: -q[1]); assert len(T) == len(M.RACINES), (n, c, len(T)); return T
def memes_racines(J):
    """Le modèle donne aux racines droites un calibre plus fin qu'aux gauches : la moyenne des deux côtés, racine par racine."""
    return {n: [(a[3] + b[3]) / 2 for a, b in zip(sorties(J, n, 'l', 1), sorties(J, n, 'r', -1))] for n in ('Anterior', 'Posterior')}
def racines(J, c, g, R):
    """Racines des nerfs spinaux. Le modèle les fait sortir de la moelle en face de leur foramen ; en vrai la moelle est plus courte que le canal : elles
    descendent dans le sac dural, d'autant plus que le nerf est bas. Naissance au segment de outils/snc/moelle_axe.py, sortie inchangée (ganglion)."""
    for n, a0, a1 in (('Anterior', 42, 12), ('Posterior', -46, -14)):
        k = f'{n} root of spinal nerve.{c}'; L = []
        for seg, e, r in zip(M.RACINES, sorties(J, n, c, g), R[n]):
            y0 = float(M.niveau(seg)); e = np.r_[e[:3], r]; y1 = min(e[1] + 5.5, y0 - 1.5) if e[1] < y0 else y0 - .8 * (y0 - e[1])  # y1 : où elle perce la dure-mère
            P = [np.r_[M.bord(y0 + (y1 - y0) * u, a0 + (a1 - a0) * u ** .7) * (1 - u ** 1.6) + M.bord(y0 + (y1 - y0) * u, a1, -.9, True) * u ** 1.6, r * (.62 + .38 * u)] for u in np.linspace(.12, 1, 8 if y0 - y1 > 25 else 4)]
            P[0][:3] = M.bord(P[0][1], a0 + (a1 - a0) * .2, .55); long = max(1.6, (y0 - y1) * .1)
            for d in (-1, 0, 1):  # trois radicelles se réunissent
                h = y0 + (d * min(3.2, 6 * abs(M.SEGMENTS[seg] - .5) + 2)) * (.5 if y0 < -430 else 1)
                f = [np.r_[M.bord(h, a0, -.25), .2], np.r_[M.bord(h - long * .5, a0 * .95, .3), .24]]
                if d == 0: L.append(ramollir(np.vstack([f, P, [e]])[::-1]))
                else: L.append(np.vstack([f, [np.r_[P[0][:3], .26]]]))
        J[k] = [ecrire(q + [0, 1600, 0, 0], g) for q in L]
def bulbe(J, c, g):
    """Le nerf hypoglosse sort entre la pyramide et l'olive, les IX, X et XI derrière l'olive : le modèle les fait traverser l'olive."""
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bulbe.json')
    J.update({n: T for n, T in json.load(open(f, encoding='utf8')).items() if n.endswith('.' + c)})
def calibres(J, c):
    for n, (y, r) in PROFILS.items():
        T = [lire(t, 1) for t in J[n + '.' + c]]
        for t in T: t[:, 3] = np.interp(-t[:, 1], -np.array(y, float), r)
        J[n + '.' + c] = [ecrire(t, 1) for t in T]
    T = [lire(t, 1) for t in J['Ulnar nerve.' + c]]  # il quitte le faisceau à son calibre, sans s'amincir
    for t in T: t[:, 3] = np.where(t[:, 1] > 1335, np.maximum(t[:, 3], 1.6), t[:, 3])
    J['Ulnar nerve.' + c] = [ecrire(t, 1) for t in T]

def retoucher(J, B):
    R = memes_racines(J)
    for c, g in (('l', 1), ('r', -1)):
        jambe(J, B, c, g); cuisse(J, c, g); plexus(J, c, g); racines(J, c, g, R); bulbe(J, c, g)
        for n, r in RAYONS.items():
            T = [lire(t, 1) for t in J[n + '.' + c]]; f = r / np.median(np.concatenate([t[:, 3] for t in T]))
            for t in T: t[:, 3] = np.maximum(t[:, 3] * f, .22)
            J[n + '.' + c] = [ecrire(t, 1) for t in T]
        calibres(J, c)
    return J

def sauver(J, f):
    with open(f, 'w', encoding='utf8', newline='\n') as o: o.write('{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in J.items()) + '\n}\n')

if __name__ == '__main__':  # --moelle : seulement les racines et les nerfs du bulbe, sans géométrie à lire
    f = ROOT + '/data/tubes.json'; J = json.load(open(f, encoding='utf8'))
    if '--moelle' in sys.argv:
        R = memes_racines(J)
        for c, g in (('l', 1), ('r', -1)): racines(J, c, g, R); bulbe(J, c, g)
    else: J = retoucher(J, Geo(sys.argv[1]))
    sauver(J, f); print(len(J), 'nerfs')
