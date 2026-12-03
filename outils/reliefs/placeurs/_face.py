"""Aides communes aux os de la face et à la mandibule (pas un os : placer.py ne le charge pas seul)."""
import numpy as np

import geo


def mx(p):
    """Miroir x -> -x (côté droit d'un os médian)."""
    p = np.array(p, float)
    p[..., 0] *= -1
    return p


def tir(o, p, dehors, recul=.04):
    """Point de la face tournée vers `dehors`, au droit de p (rayon tiré depuis l'extérieur)."""
    d = geo.unit(np.asarray(dehors, float))
    return o.tir(np.asarray(p, float) + d * recul, -d)


def lisse(o, pts, passes=2):
    """Tracé adouci : moyenne glissante des points intérieurs (extrémités fixes), reposé sur l'os."""
    p = np.array(pts, float)
    for _ in range(passes):
        p[1:-1] = (p[:-2] + 2 * p[1:-1] + p[2:]) / 4
    return o.projeter(p)


def distincts(pts, ecart=.001):
    """Points de contrôle sans doublons consécutifs (sommets extrêmes répétés)."""
    out = [np.asarray(pts[0], float)]
    for p in pts[1:]:
        if np.linalg.norm(np.asarray(p) - out[-1]) > ecart:
            out.append(np.asarray(p, float))
    return out
