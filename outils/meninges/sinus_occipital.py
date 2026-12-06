"""Sinus occipital : régénère « Occipital sinus » (cardiovascular-2.json) dans models/ et lite/.

    python -X utf8 outils/meninges/sinus_occipital.py           # calcule, contrôle, écrit les deux fichiers
    python -X utf8 outils/meninges/sinus_occipital.py --essai   # calcule et contrôle sans rien écrire

Le maillage d'origine flottait au milieu de la fosse postérieure (dans le cervelet et le bulbe). Le sinus
occipital court dans le bord adhérent de la faux du cervelet (absente du modèle), le long de la crête
occipitale interne, du confluent des sinus au bord postérieur du foramen magnum (opisthion), où il se
divise en sinus marginaux (absents eux aussi).

Construction : le profil endocrânien de l'écaille occipitale est mesuré dans le plan médian par des rayons
lancés depuis la fosse postérieure (ORIGINE) vers l'arrière et le bas : premier impact sur « Occipital
bone » = sommet de la crête. L'opisthion est le dernier impact avant que les rayons passent par le foramen
magnum. L'axe du tube part du confluent (CONFLUENT, dans les extrémités du sinus sagittal supérieur, des
sinus transverses et du sinus droit, d'où pas de trou) puis suit le profil, décalé vers l'intérieur de la
demi-épaisseur du tube moins APPUI (tube couché sur la crête). Section elliptique (DEMI_LARGEUR en travers,
DEMI_EPAISSEUR contre l'os), amincie vers l'opisthion (FIN), bouts fermés.

Réutilise meninges.py (lecture des couches, obstacles, contrôle de pénétration, remplacement du nœud en
gardant nom, zid et matériau, accesseurs propres à la pièce remplacée) sans le modifier. Relançable : le
sinus remplacé ne sert pas d'entrée, toutes les autres primitives sont recopiées octet pour octet. Après
écriture, reporter la taille GLB affichée pour models/ dans data/index.json (champ bytes de
cardiovascular-2).
"""
import argparse
import os
import sys

import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, ICI)
import meninges as M  # noqa: E402

NOM = 'Occipital sinus'
QUALITES = {'models': dict(q=(14, 10, 8), ns=34, np=16), 'lite': dict(q=(12, 10, 8), ns=21, np=10)}
ORIGINE = np.array([0., 1.585, -.035])     # fosse postérieure, plan médian (départ des rayons)
CONFLUENT = (0., 1.5818, -.0775)           # point de rencontre du SSS, des transverses et du sinus droit (dans l'os)
ANGLE_HAUT = 266.                          # degrés dans le plan (y, z), 270 = vers l'arrière : haut de la crête
DEMI_LARGEUR, DEMI_EPAISSEUR, FIN = .0019, .0015, .8
APPUI = .0002                              # enfoncement visé du tube dans la crête


def rayon(o, d, P, T):
    """Distances (triées) des intersections de la demi-droite o + t d avec les triangles."""
    A, B, C = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
    e1, e2 = B - A, C - A
    h = np.cross(d, e2)
    a = (e1 * h).sum(1)
    with np.errstate(all='ignore'):
        f = 1 / a
        s = o - A
        u = f * (s * h).sum(1)
        q = np.cross(s, e1)
        v = f * (q @ d)
        t = f * (e2 * q).sum(1)
        ok = (np.abs(a) > 1e-15) & (u >= 0) & (v >= 0) & (u + v <= 1) & (t > 0)
    return np.sort(t[ok])


def profil(P, T):
    """Points de la face endocrânienne sur la crête, du haut (ANGLE_HAUT) à l'opisthion (dernier inclus)."""
    pts = []
    for ang in np.arange(ANGLE_HAUT, 190, -.5):
        a = np.radians(ang)
        d = np.array([0., np.cos(a), np.sin(a)])
        t = rayon(ORIGINE, d, P, T)
        if not len(t):
            break
        pts.append(ORIGINE + d * t[0])
    return np.array(pts)


def tube(axe, ns, npr):
    """Tube elliptique le long de axe (points de contrôle), ns anneaux de npr sommets, bouts fermés."""
    C = M.courbe(axe, np.linspace(0, 1, ns), {0: 0., len(axe) - 1: 1.})
    T = np.gradient(C, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True)
    N = np.cross(T, [1., 0, 0])                         # dans le plan médian, perpendiculaire à l'axe
    N /= np.linalg.norm(N, axis=1, keepdims=True)
    f = np.interp(np.linspace(0, 1, ns), [0, .15, .5, 1], [.6, 1, 1, FIN])   # mince dans le confluent
    phi = np.linspace(0, 2 * np.pi, npr, endpoint=False)
    pos = (C[:, None] + (DEMI_LARGEUR * f)[:, None, None] * np.cos(phi)[None, :, None] * [1., 0, 0]
           + (DEMI_EPAISSEUR * f)[:, None, None] * np.sin(phi)[None, :, None] * N[:, None]).reshape(-1, 3)
    tri = []
    for k in range(ns - 1):
        for i in range(npr):
            a0, a1, b0, b1 = k * npr + i, k * npr + (i + 1) % npr, (k + 1) * npr + i, (k + 1) * npr + (i + 1) % npr
            tri += [[a0, b0, b1], [a0, b1, a1]]
    c0, c1 = len(pos), len(pos) + 1
    pos = np.vstack([pos, C[:1], C[-1:]])
    for i in range(npr):
        tri += [[c0, i, (i + 1) % npr], [c1, (ns - 1) * npr + (i + 1) % npr, (ns - 1) * npr + i]]
    tri = np.array(tri)
    v = np.einsum('ij,ij->i', pos[tri[:, 0]], np.cross(pos[tri[:, 1]], pos[tri[:, 2]])).sum()
    if v < 0:
        tri = tri[:, ::-1]
    a, b, c = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
    nrm = np.zeros_like(pos)
    for i in range(3):
        np.add.at(nrm, tri[:, i], np.cross(b - a, c - a))
    return pos, nrm / np.linalg.norm(nrm, axis=1, keepdims=True), tri, C


def axe_sinus(prof):
    """Profil lissé, décalé vers l'intérieur (vers ORIGINE) de DEMI_EPAISSEUR - APPUI, précédé du confluent."""
    k = np.ones(5) / 5
    lis = np.stack([np.convolve(np.pad(prof[:, c], 2, mode='edge'), k, 'valid') for c in range(3)], 1)
    lis[[0, -1]] = prof[[0, -1]]
    t = np.gradient(lis, axis=0)
    n = np.cross(t, [1., 0, 0])
    n /= np.linalg.norm(n, axis=1, keepdims=True)
    n *= np.sign(((ORIGINE - lis) * n).sum(1))[:, None]
    f = np.interp(np.linspace(0, 1, len(lis)), [0, .5, 1], [1, 1, FIN])
    dec = lis + n * (DEMI_EPAISSEUR * f - APPUI)[:, None]
    return np.vstack([CONFLUENT, dec[np.unique(np.r_[0:len(dec):3, len(dec) - 1])]])


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--essai', action='store_true', help='ne rien écrire')
    a = ap.parse_args()
    for qualite, cfg in QUALITES.items():
        os_ = M.monde(M.brut(qualite, 'skeletal'), 'Occipital bone')
        prof = profil(os_[0], os_[2])
        pos, nrm, tri, C = tube(axe_sinus(prof), cfg['ns'], cfg['np'])
        print(f'{qualite} : {len(tri)} triangles ; haut de la crête {prof[0].round(4)}, opisthion '
              f'{prof[-1].round(4)} ; axe du confluent {C[0].round(4)} à {C[-1].round(4)}')
        c3 = M.brut(qualite, 'cardiovascular-3')
        for z in ('Superior sagittal sinus', 'Transverse sinus.l', 'Transverse sinus.r', 'Straight sinus'):
            P, _, T = M.monde(c3, z)
            print(f'  bout haut dans {z} : {M.penetration(C[:1] + [0, 0, 1e-7], P, T) * 1000:.1f} mm sous sa paroi')
        obs = dict(M.obstacles(qualite), os={'Occipital bone': os_})
        pts = np.vstack([pos, pos[tri].mean(1)])
        res = sorted(((M.penetration(pts, P, T), z) for g in ('os', 'cervelet', 'tronc') for z, (P, _, T) in obs[g].items()), reverse=True)
        print('  pénétrations (mm) : ' + ', '.join(f'{z} {v * 1000:.1f}' for v, z in res if v > 0))
        if not a.essai:
            n = M.remplacer(os.path.join(M.RACINE, qualite, 'cardiovascular-2.json'), {NOM: (pos, nrm, tri)}, cfg['q'])
            print(f'  {qualite}/cardiovascular-2.json : GLB {n} octets')


if __name__ == '__main__':
    main()
