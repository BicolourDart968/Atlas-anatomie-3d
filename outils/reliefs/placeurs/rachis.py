"""Analyse commune des vertèbres C3-L5 pour les placeurs du rachis (vertebre_type, vertebres_cervicales,
vertebres_thoraciques, vertebres_lombaires) : repère du corps, canal, pédicules, processus, facettes.

Chaque vertèbre a son propre maillage, dans sa position du squelette : les reliefs sont des « elements »
(un par vertèbre et par côté), en coordonnées monde. Les vertèbres sont médianes : les deux côtés sont
décrits (le côté droit est le miroir en x du gauche, le maillage étant symétrique)."""
import functools

import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

import geo
from osmod import Os, zone

CERVICALES = ['C3', 'C4', 'C5', 'C6', 'C7']
THORACIQUES = ['T%d' % i for i in range(1, 13)]
LOMBAIRES = ['L1', 'L2', 'L3', 'L4', 'L5']
TOUTES = CERVICALES + THORACIQUES + LOMBAIRES
X = np.array([1., 0, 0])
MX = np.array([-1., 1, 1])


def nom(v):
    return 'Vertebra ' + v


def composantes(o, masque_tri):
    """Morceaux connexes (sommets soudés) des triangles du masque : aire, centre, normale moyenne, sommets."""
    I = o.I[masque_tri]
    if not len(I):
        return []
    rep = geo.souder(o.P, 1e-6)
    J = rep[I]
    n = len(o.P)
    g = coo_matrix((np.ones(3 * len(J)), (np.r_[J[:, 0], J[:, 1], J[:, 2]], np.r_[J[:, 1], J[:, 2], J[:, 0]])),
                   shape=(n, n))
    _, lab = connected_components(g, directed=False)
    tl = lab[J[:, 0]]
    out = []
    for v in np.unique(tl):
        T = I[tl == v]
        t = o.P[T]
        fn = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0])
        aire = np.linalg.norm(fn, axis=1).sum() / 2
        w = np.linalg.norm(fn, axis=1)
        out.append(dict(aire=aire, c=(t.mean(1) * w[:, None]).sum(0) / w.sum(), n=geo.unit(fn.sum(0)), P=o.P[np.unique(T)]))
    return sorted(out, key=lambda d: -d['aire'])


class Vertebre:
    """Repère et points caractéristiques d'une vertèbre. Côté gauche (x > 0) pour les éléments pairs.
    a : axe du corps (vers le haut) ; ant : vers l'avant, perpendiculaire à a ; x : vers la gauche."""

    def __init__(self, js, b, v):
        self.v = v
        self.o = o = Os(js, b, nom(v))
        self.P = o.P
        cart = o.cartilage()
        self.cart = cart
        self.comps = [c for c in composantes(o, cart[o.I].all(1)) if c['aire'] > 8e-6]
        self.plateaux = [c for c in self.comps if abs(c['c'][0]) < .003 and abs(c['n'][1]) > .7 and c['aire'] > 1.2e-4]

    def repere(self, sup=None, inf=None, hw=None):
        """Repère du corps à partir des plateaux (cartilage), ou des centres sup, inf et de la demi-largeur hw
        donnés (vertèbre sans cartilage)."""
        if sup is None:
            ps = next(c for c in self.plateaux if c['n'][1] > 0)
            pi = next(c for c in self.plateaux if c['n'][1] < 0)
            self.pl_sup, self.pl_inf = ps, pi
            sup, inf = ps['c'], pi['c']
            n = ps['n'] - pi['n']
            hw = float(np.abs(np.r_[ps['P'][:, 0], pi['P'][:, 0]]).max())
        else:
            n = sup - inf
        sup, inf = np.array(sup, float), np.array(inf, float)
        sup[0] = inf[0] = 0
        a = geo.unit(np.array([0, n[1], n[2]]))
        ant = geo.unit(np.array([0, 0, 1.]) - a * a[2])
        self.a, self.ant = a, ant
        self.cb = (sup + inf) / 2
        self.sup, self.inf = sup, inf
        self.h = float(abs((sup - inf) @ a))
        self.hw = hw
        self.fa = float(self.o.S.rayons(self.cb, ant)[0])          # face antérieure du corps
        self.fb = -float(self.o.S.rayons(self.cb, -ant)[0])        # mur postérieur
        self.mb = self.cb + ant * (self.fa + self.fb) / 2           # milieu du corps
        self.d = self.fa - self.fb
        self._canal()
        return self

    def _canal(self):
        """Foramen vertébral dans le plan médian : du mur postérieur du corps à la face antérieure des lames,
        à plusieurs hauteurs ; largeur par des tirs latéraux (pédicules)."""
        a, ant = self.a, self.ant
        mil = []
        for s in np.linspace(-.45, .45, 9) * self.h:
            p = self.cb + a * s
            e = self.o.S.rayons(p, -ant)[0]
            if not np.isfinite(e):
                continue
            q = p - ant * e
            d = self.o.S.rayons(q - ant * 1e-4, -ant)[0]
            if np.isfinite(d) and .006 < d < .035:
                mil.append((q - ant * d / 2, d))
        self.cc = np.mean([m for m, _ in mil], 0)
        self.prof = float(np.mean([d for _, d in mil]))
        larg = []
        for s in np.linspace(-.45, .45, 9) * self.h:
            d = self.o.S.rayons(self.cc + a * s, X)[0]
            if np.isfinite(d) and d < .02:
                larg.append(d)
        self.lc = float(np.median(larg)) if larg else self.prof / 2
        self.rc = (self.prof / 2 + self.lc) / 2

    # ---- aides ----
    def tir(self, orig, d):
        s = self.o.S.rayons(orig, d)[0]
        return orig + s * geo.unit(d) if np.isfinite(s) else None

    def epaisseur(self, p, d):
        """Distance de sortie depuis un point de surface p, en avançant selon d (à travers l'os)."""
        s = self.o.S.rayons(p + geo.unit(d) * 2e-5, d)[0]
        return float(s) if np.isfinite(s) else 0.

    def processus(self, r0, r1, n=6, rmax=.012, marge=.0015, masque=None):
        """Zone en chapelet de sphères le long d'un processus, de r0 (racine) à r1 (extrémité) : à chaque
        pas, coupe perpendiculaire à l'axe, centre et rayon de la section (sommets proches)."""
        ax = geo.unit(r1 - r0)
        sph = []
        for f in np.linspace(.08, .95, n):
            q = r0 + (r1 - r0) * f
            c = self.o.coupe_plan(q, ax)
            c = c[np.linalg.norm(c - q, axis=1) < rmax]
            if masque is not None:
                c = c[masque(c)]
            if len(c) < 4:
                continue
            m = c.mean(0)
            r = float(np.percentile(np.linalg.norm(c - m, axis=1), 85)) + marge
            sph.append((m, r))
        return sph

    def arc(self, cotes=None):
        """Pédicule, incisures, facettes articulaires, extrémités des processus (côté gauche).
        cotes : sommets des côtes gauches (pour écarter les facettes costales du cartilage)."""
        a, ant, P = self.a, self.ant, self.P
        # pédicule : tirs latéraux juste derrière le corps, à plusieurs hauteurs
        o0 = self.cb + ant * (self.fb - .3 * self.prof)
        ss = np.linspace(-.7, .7, 15) * self.h
        dx = np.array([self.o.S.rayons(o0 + a * s, X)[0] for s in ss])
        ok = np.isfinite(dx) & (dx < self.lc * 1.5)
        # plus longue suite de hauteurs touchées
        best, cur = [], []
        for k in range(len(ss)):
            cur = cur + [k] if ok[k] else []
            if len(cur) > len(best):
                best = cur
        sm = float(np.mean(ss[best]))
        dm = float(np.interp(sm, ss[best], dx[best]))
        pm = o0 + a * sm + X * dm
        ep = min(self.epaisseur(pm, X), .008)
        c = pm + X * ep / 2
        # incisures : dessus et dessous du pédicule (tirs verticaux) ; centre recalé entre les deux
        self.inc_sup = self._bord(c, a, self.h)
        self.inc_inf = self._bord(c, -a, self.h)
        self.ped_h = float((self.inc_sup - self.inc_inf) @ a)
        self.ped = c + a * (((self.inc_sup + self.inc_inf) / 2 - c) @ a)
        self.ped_r = max(ep / 2, self.ped_h / 2) + .001
        # facettes articulaires : cartilage hors plateaux et hors contact costal, côté gauche
        fac = [c for c in self.comps if not any(c is p for p in self.plateaux) and c['c'][0] > .004]
        if cotes is not None and len(cotes):
            from scipy.spatial import cKDTree
            arbre = cKDTree(cotes)
            fac = [c for c in fac if arbre.query(c['c'])[0] > .004]
        self.fac_sup = [c for c in fac if (c['c'] - self.cc) @ a > 0]
        self.fac_inf = [c for c in fac if (c['c'] - self.cc) @ a <= 0]
        # extrémités : processus transverse (le plus latéral), processus épineux (le plus loin du canal)
        self.tr_tip = P[P[:, 0].argmax()]
        med = (np.abs(P[:, 0]) < .004) & ((P - self.cc) @ ant < -self.prof / 2)
        i = np.flatnonzero(med)
        self.ep_tip = P[i[np.linalg.norm(P[i] - self.cc, axis=1).argmax()]]
        # racine du processus épineux : face antérieure des lames sur la ligne médiane, plus demi-épaisseur
        q = self.tir(self.cc, -ant)
        self.ep_rac = q - ant * self.epaisseur(q, -ant) / 2 if q is not None else self.cc - ant * self.prof
        return self

    def _bord(self, c, d, haut):
        """Point du bord du pédicule dans la direction d (tir depuis l'extérieur vers c)."""
        q = self.tir(c + d * .02, -d)
        if q is None or np.linalg.norm(q - c) > haut:
            q = c + d * haut / 2
        return q

    def facette(self, c, enfonce=.003, marge=.003):
        """Zone d'un processus articulaire autour de sa facette (composante de cartilage)."""
        r = np.sqrt(c['aire'] / np.pi)
        return (c['c'] - c['n'] * enfonce, r + marge)


    # ---- particularités régionales ----
    def colonne(self):
        """Pilier articulaire gauche : entre les facettes supérieure et inférieure, un peu dans l'os."""
        fs, fi = self.fac_sup[0], self.fac_inf[0]
        return (fs['c'] - fs['n'] * .003 + fi['c'] - fi['n'] * .003) / 2

    def corps(self):
        """Sphères qui couvrent le corps (milieu et deux côtés), rayon pris sur les sommets du corps."""
        P = self.P
        q = P - self.cb
        m = (np.abs(q @ self.a) < self.h * .65) & (q @ self.ant > self.fb + .001)
        cs = [self.mb, self.mb + X * self.hw * .45, self.mb - X * self.hw * .45]
        Q = P[m]
        k = np.argmin([np.linalg.norm(Q - c, axis=1) for c in cs], 0)
        return [(c, float(np.percentile(np.linalg.norm(Q[k == j] - c, axis=1), 90)) + .001) for j, c in enumerate(cs)]

    def foramen_transversaire(self):
        """Centre et rayon du foramen transversaire gauche (cervicales) : trou de la silhouette du processus
        transverse vue selon l'axe du corps ; None s'il n'y en a pas."""
        a, ant = self.a, self.ant
        q = self.P - self.cb
        garde = (self.P[:, 0] > self.hw * .6) & (np.abs(q @ a) < self.h * 1.2) & (q @ ant > self.fb - .012)
        t = trous(self.P, self.o.I, garde, X, ant)
        if not t:
            return None
        (u, v), r = max(t, key=lambda h: h[1])
        c = self.cb + X * (u - self.cb[0]) + ant * (v - self.cb @ ant)
        voisins = (np.linalg.norm(np.c_[self.P[:, 0], self.P @ ant] - [u, v], axis=1) < r + .003) & garde
        if voisins.any():
            c = c + a * float(np.median(q[voisins] @ a) - (c - self.cb) @ a)
        return c, r

    def costales(self, cotes):
        """Contacts avec les côtes gauches (thoraciques) : liste (point, rayon, genre, cartilage) avec genre
        'corps' ou 'transverse'. cotes : {numéro: Os}."""
        n = int(self.v[1:])
        out = []
        for k in (n, n + 1):
            if k not in cotes:
                continue
            R = cotes[k].P
            q, _, _ = self.o.S.projeter(R)
            d = np.linalg.norm(q - R, axis=1)
            for genre in ('corps', 'transverse'):
                rel = q - self.cb
                pres_corps = (rel @ self.ant > self.fb - .004) & (q[:, 0] < self.hw + .004)
                m = pres_corps if genre == 'corps' else (~pres_corps & (q[:, 0] > self.hw))
                if not m.any() or d[m].min() > .006:
                    continue
                sel = m & (d < d[m].min() + .0025)
                c = q[sel].mean(0)
                c = self.o.projeter([c])[0]
                cart = bool((np.linalg.norm(self.P[self.cart] - c, axis=1) < .004).any()) if self.cart.any() else False
                out.append((c, genre, k, cart))
        return out

    def autour(self, c, rayon, direction, cart=False):
        """Sommet d'os le plus avancé dans `direction` à moins de `rayon` de c."""
        m = np.linalg.norm(self.P - c, axis=1) < rayon
        if not cart:
            m &= ~self.cart
        return self.o.extreme(m, geo.unit(direction))


def trous(P, I, garde, e1, e2, pas=.00025, aire_min=3e-6):
    """Trous de la silhouette des triangles (sommets du masque `garde`) projetés sur le plan (e1, e2) :
    pixels vides non reliés au bord. Renvoie [((u, v), rayon équivalent), ...] dans ce plan."""
    from scipy import ndimage
    uv = np.c_[P @ e1, P @ e2]
    T = I[garde[I].all(1)]
    lo = uv[garde].min(0) - 2 * pas
    n = np.ceil((uv[garde].max(0) + 2 * pas - lo) / pas).astype(int)
    plein = np.zeros(n, bool)
    gx, gy = np.meshgrid(np.arange(n[0]), np.arange(n[1]), indexing='ij')
    for t in uv[T]:
        t = (t - lo) / pas
        i0, j0 = np.floor(t.min(0)).astype(int)
        i1, j1 = np.ceil(t.max(0)).astype(int) + 1
        px, py = gx[i0:i1, j0:j1] + .5, gy[i0:i1, j0:j1] + .5
        (x0, y0), (x1, y1), (x2, y2) = t
        den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(den) < 1e-12:
            continue
        l0 = ((y1 - y2) * (px - x2) + (x2 - x1) * (py - y2)) / den
        l1 = ((y2 - y0) * (px - x2) + (x0 - x2) * (py - y2)) / den
        plein[i0:i1, j0:j1] |= (l0 >= -.01) & (l1 >= -.01) & (l0 + l1 <= 1.02)
    lab, k = ndimage.label(~plein)
    bord = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
    out = []
    for j in range(1, k + 1):
        nb = int((lab == j).sum())
        if j in bord or nb * pas * pas < aire_min:
            continue
        ij = np.argwhere(lab == j).mean(0)
        out.append((tuple(lo + (ij + .5) * pas), float(np.sqrt(nb / np.pi) * pas)))
    return out


def paire(sph, **profil):
    """Deux éléments « zone » : côté gauche tel quel, côté droit en miroir."""
    return [zone(sph, **profil), zone([(np.asarray(c) * MX, r) for c, r in sph], **profil)]


_CACHE = {}


def vertebres(js, b):
    """Toutes les vertèbres C3-L5 analysées (une fois par processus) et les côtes gauches {numéro: Os}."""
    if 'v' in _CACHE:
        return _CACHE['v']
    noms = ('First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth',
            'Eleventh', 'Twelfth')
    cotes = {k + 1: Os(js, b, n + ' rib.l') for k, n in enumerate(noms)}
    pc = np.vstack([c.P for c in cotes.values()])
    V = {v: Vertebre(js, b, v) for v in TOUTES}
    for v in TOUTES:
        if v != 'C7':
            V[v].repere()
    # C7 sans cartilage : plateaux pris au contact de C6 et de T1
    c6, t1, c7 = V['C6'], V['T1'], V['C7']
    c7.repere(c7.o.projeter([c6.pl_inf['c']])[0], c7.o.projeter([t1.pl_sup['c']])[0], (c6.hw + t1.hw) / 2)
    for v in TOUTES:
        V[v].arc(pc)
    # C7 : facettes au contact de celles de C6 (dessus) et de T1 (dessous)
    for nb, cle, dst in ((c6, 'fac_inf', 'fac_sup'), (t1, 'fac_sup', 'fac_inf')):
        f = getattr(nb, cle)[0]
        p = c7.o.projeter([f['c']])[0]
        setattr(c7, dst, [dict(aire=f['aire'], c=p, n=-f['n'], P=c7.o.projeter(f['P']))])
    _CACHE['v'] = (V, cotes)
    return _CACHE['v']
