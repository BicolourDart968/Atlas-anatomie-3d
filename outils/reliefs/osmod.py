"""Chargement d'un os du modèle dans le repère monde de son côté gauche, et repère anatomique propre
à un os long (axe de la diaphyse, directions postérieure et médiale) pour les aides de placement."""
import json
import os

import numpy as np

import geo
import glb

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.normpath(os.path.join(ICI, '..', '..'))


def cache_glb(qualite):
    """GLB non compressé de l'origine (décodé une fois par decoder.cjs)."""
    import subprocess
    src = os.path.join(ICI, 'origine', qualite + '-skeletal.json')
    dst = os.path.join(ICI, 'cache', qualite + '.glb')
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        subprocess.run(['node', os.path.join(ICI, 'decoder.cjs'), src, dst], check=True)
    return glb.lire_glb(dst)


def fiche_os(cle):
    d = json.load(open(os.path.join(RACINE, 'data', 'reliefs.json'), encoding='utf8'))
    for o in d['os']:
        if o['cle'] == cle:
            return o
    raise KeyError('os inconnu dans data/reliefs.json : ' + cle)


class Os:
    """Surface d'un os (toutes ses primitives) dans le repère monde du nœud `zid`.
    P, I : sommets et triangles (orientés vers l'extérieur) ; prim : numéro de primitive par sommet."""

    def __init__(self, js, bin_, zid, miroir=False):
        W = glb.matrices_monde(js)
        z = glb.noeuds_par_zid(js)
        self.noeud = z[zid]
        self.mesh = js['nodes'][self.noeud]['mesh']
        self.M = W[self.noeud].copy()
        if miroir:
            self.M = np.diag([-1., 1, 1, 1]) @ self.M
        self.inverse = np.linalg.det(self.M[:3, :3]) < 0
        self.prims = glb.primitives(js, bin_, self.mesh)
        self.mats = [js['materials'][p['mat']]['name'] if p['mat'] is not None else '' for p in self.prims]
        P, I, pr, n0 = [], [], [], 0
        for k, p in enumerate(self.prims):
            P.append(glb.appliquer(self.M, p['pos']))
            I.append((p['idx'][:, ::-1] if self.inverse else p['idx']) + n0)
            pr.append(np.full(len(p['pos']), k))
            n0 += len(p['pos'])
        self.P, self.I, self.prim = np.vstack(P), np.vstack(I), np.concatenate(pr)
        self.S = geo.Surface(self.P, self.I)

    def cartilage(self):
        return np.array([('artilage' in self.mats[k]) for k in self.prim])

    # ---- repère d'os long ----
    def axe_diaphyse(self, f0=.3, f1=.7, mediale=(-1, 0, 0)):
        """Axe ajusté sur les centres des coupes de la diaphyse entre f0 et f1 de la longueur.
        mediale : direction médiale approximative dans le monde (côté gauche : -x)."""
        P, I = self.P, self.I
        a = np.array([0, 1., 0])
        c0 = P.mean(0)
        for _ in range(3):
            s = (P - c0) @ a
            cs = [geo.coupe(P, I, c0 + a * (s.min() + f * (s.max() - s.min())), a).mean(0)
                  for f in np.linspace(f0, f1, 9)]
            cs = np.array(cs)
            c0 = cs.mean(0)
            a = np.linalg.svd(cs - c0)[2][0]
            a *= np.sign(a[1]) or 1
        s = (P - c0) @ a
        self.a, self.smin, self.L = a, s.min(), s.max() - s.min()
        self.c0 = c0
        self.t = (s - self.smin) / self.L
        self.post = geo.unit(np.array([0, 0, -1.]) - a * (-a[2]))
        self.med = geo.unit(np.cross(a, self.post))
        if self.med @ np.asarray(mediale, float) < 0:
            self.med = -self.med
        return self

    def centre(self, t):
        return self.c0 + self.a * (self.smin + t * self.L)

    def direction(self, theta):
        """Direction perpendiculaire à l'axe : 0° postérieure, +90° médiale, 180° antérieure, -90° latérale."""
        r = np.radians(theta)
        return np.cos(r) * self.post + np.sin(r) * self.med

    def coupe(self, t):
        c = self.centre(t)
        q = geo.coupe(self.P, self.I, c, self.a)
        d = q - c
        d -= np.outer(d @ self.a, self.a)
        ang = np.degrees(np.arctan2(d @ self.med, d @ self.post))
        return q, ang, np.linalg.norm(d, axis=1)

    def rayon_angle(self, t, pas=2.0):
        """Rayon de la coupe t en fonction de l'angle (grille de `pas` degrés, -180..180), coupe étoilée supposée."""
        q, ang, r = self.coupe(t)
        o = np.argsort(ang)
        ang, r = ang[o], r[o]
        g = np.arange(-180, 180, pas)
        rg = np.interp(g, np.r_[ang - 360, ang, ang + 360], np.r_[r, r, r])
        return g, rg

    def au_angle(self, t, theta):
        """Point de surface de la coupe t dans la direction theta (tir depuis l'extérieur vers l'axe)."""
        c = self.centre(t)
        d = self.direction(theta)
        return self.tir(c + d * 0.2, -d)

    def tir(self, orig, d):
        """Premier point de surface touché par le rayon orig + s d."""
        s = self.S.rayons(orig, d)[0]
        if not np.isfinite(s):
            raise ValueError('rayon sans impact')
        return orig + s * geo.unit(d)

    def extreme(self, masque, direction):
        """Sommet le plus avancé dans `direction` parmi ceux du masque."""
        i = np.flatnonzero(masque)
        return self.P[i[(self.P[i] @ direction).argmax()]]

    def suivre(self, pts, rayon=0.005, signe=1, n=11):
        """Suit un relief déjà présent dans le maillage : chaque point glisse en travers de la courbe
        (jusqu'à ± rayon) vers le point le plus saillant (signe +1) ou le plus creux (-1) par rapport au
        plan tangent local ; les décalages sont lissés le long de la courbe pour garder un tracé régulier."""
        pts = self.S.projeter(np.asarray(pts, float))[0]
        _, _, nrm = self.S.projeter(pts)
        tg = np.gradient(pts, axis=0)
        e = geo.unit(np.cross(nrm, tg))
        ks = np.linspace(-rayon, rayon, n)
        off = []
        for p, ni, ei in zip(pts, nrm, e):
            q = self.S.projeter(p + np.outer(ks, ei))[0]
            h = (q - p) @ ni
            # préférer le décalage le plus faible à saillie égale
            off.append(ks[np.argmax(signe * h - 0.02 * np.abs(ks) / rayon * np.ptp(h))])
        off = np.array(off)
        if len(off) >= 5:
            off = np.convolve(np.r_[off[:2], off, off[-2:]], np.ones(5) / 5, 'valid')
        return self.S.projeter(pts + off[:, None] * e)[0]

    # ---- os plats et irréguliers (crâne, coxal, vertèbres) ----
    def axes(self, masque=None):
        """Repère propre : centre et axes principaux (lignes, du plus long au plus court) des sommets du masque."""
        P = self.P if masque is None else self.P[masque]
        c = P.mean(0)
        return c, np.linalg.svd(P - c, full_matrices=False)[2]

    def projeter(self, pts):
        """Point de surface le plus proche de chaque point (repère placé à la main, point d'un autre os…)."""
        return self.S.projeter(np.asarray(pts, float))[0]

    def coupe_plan(self, origine, normale):
        """Points de la coupe de l'os par un plan quelconque (non ordonnés)."""
        return geo.coupe(self.P, self.I, np.asarray(origine, float), geo.unit(np.asarray(normale, float)))

    def drape(self, pts, dehors=None, pas=.002):
        """Polyligne reposée sur la surface, rééchantillonnée tous les `pas` mètres. Sans `dehors`, chaque
        point va au plus proche ; avec `dehors` (direction vers l'extérieur de la face voulue : un vecteur, ou
        un par point de contrôle), il est tiré depuis l'extérieur. Utile sur un os mince (pariétal, aile
        iliaque), où le plus proche peut tomber sur l'autre face."""
        pts = np.asarray(pts, float)
        s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(pts, axis=0), axis=1))]
        u = np.linspace(0, s[-1], max(2, int(np.ceil(s[-1] / pas)) + 1))
        q = np.array([np.interp(u, s, pts[:, k]) for k in range(3)]).T
        if dehors is None:
            return self.projeter(q)
        d = np.asarray(dehors, float)
        d = np.array([np.interp(u, s, d[:, k]) for k in range(3)]).T if d.ndim == 2 else np.tile(d, (len(q), 1))
        d = geo.unit(d)
        return np.array([self.tir(p + di * .03, -di) for p, di in zip(q, d)])


def r3(p):
    return [round(float(x), 5) for x in p]


def courbe(pts, **profil):
    """Primitive « courbe » (points de contrôle, lissés en Catmull-Rom à la cuisson)."""
    return dict(forme='courbe', points=[r3(p) for p in pts], **profil)


def zone(spheres, **profil):
    """Primitive « zone » : union de sphères [(centre, rayon), ...]."""
    return dict(forme='zone', spheres=[r3(c) + [round(float(r), 4)] for c, r in spheres], **profil)
