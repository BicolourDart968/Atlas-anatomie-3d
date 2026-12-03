"""Côtes (12 paires, côté gauche) : tête et ses surfaces articulaires, col, tubercule et sa surface articulaire,
angle, sillon costal ; 1re côte : tubercule du scalène antérieur, sillons de l'artère et de la veine subclavières.
Un relief présent sur plusieurs côtes a un élément par côte.

Chaque côte est parcourue par sa ligne centrale : distance géodésique depuis les facettes de la tête (s, m),
centres des tranches de distance, et en chaque point une section plane avec ses axes : e_h (hauteur de la
section, vers le haut), e_t (épaisseur, vers le dehors du thorax). Sur la 1re côte, aplatie, e_t est vers le
haut (face supérieure) et e_h vers le dedans (bord interne). Le cartilage costal n'est pas dans ces maillages ;
les facettes articulaires (cartilage) bloquent les reliefs à leur contact."""
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components, dijkstra

import geo
from osmod import Os, courbe, zone

NOMS = ('First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth',
        'Eleventh', 'Twelfth')


def composantes(idx, n):
    A = coo_matrix((np.ones(idx.size), (idx.ravel(), np.roll(idx, 1, 1).ravel())), shape=(n, n))
    return connected_components(A, directed=False)[1]


class Cote:
    def __init__(self, js, b, rang):
        self.rang = rang
        o = self.o = Os(js, b, NOMS[rang - 1] + ' rib.l')
        P = o.P
        k = np.flatnonzero(o.prim == 1)
        lab = composantes(o.prims[1]['idx'], len(k))
        comps = [P[k[lab == i]] for i in range(lab.max() + 1)]
        # facettes : tête (les plus médiales), tubercule (en arrière, un peu plus latéral), extrémité antérieure
        xm = np.array([c[:, 0].mean() for c in comps])
        self.tete = [c for c, x in zip(comps, xm) if x < xm.min() + .006]
        reste = [c for c, x in zip(comps, xm) if x >= xm.min() + .006]
        self.tub = None
        if rang <= 10:
            self.tub = min(reste, key=lambda c: c[:, 2].mean())
        T0 = np.vstack(self.tete).mean(0)
        # distance géodésique sur l'os depuis la tête
        osv = np.flatnonzero(o.prim == 0)
        idx = o.prims[0]['idx'] + 0
        Pb = P[osv]
        e = np.r_[idx[:, [0, 1]], idx[:, [1, 2]], idx[:, [2, 0]]]
        w = np.linalg.norm(Pb[e[:, 0]] - Pb[e[:, 1]], axis=1)
        G = coo_matrix((w, (e[:, 0], e[:, 1])), shape=(len(Pb), len(Pb))).tocsr()
        src = np.argsort(np.linalg.norm(Pb - T0, axis=1))[:5]
        d = dijkstra(G, directed=False, indices=src).min(0)
        ok = np.isfinite(d)
        self.Pb, self.d = Pb[ok], d[ok]
        self.L = self.d.max()
        ss = np.arange(.002, self.L - .002, .003)
        C = np.array([self.Pb[np.abs(self.d - s) < .0025].mean(0) for s in ss])
        for _ in range(3):
            C[1:-1] = (C[:-2] + C[1:-1] + C[2:]) / 3
        self.ss, self.C = ss, C
        zmid = (P[:, 2].min() + P[:, 2].max()) / 2
        self.axe = np.array([0, 0, zmid])

    def repere(self, s):
        """Centre, tangente, e_h, e_t et demi-étendues de la section à l'abscisse s."""
        i = int(np.clip(np.searchsorted(self.ss, s), 1, len(self.ss) - 2))
        c = self.C[i] + (self.C[i + 1] - self.C[i]) * np.clip((s - self.ss[i]) / .003, -1, 1)
        T = geo.unit(self.C[i + 1] - self.C[i - 1])
        q = self.o.coupe_plan(c, T)
        q = q[np.linalg.norm(q - c, axis=1) < .02]
        c = q.mean(0)
        ax = np.linalg.svd(q - c, full_matrices=False)[2]
        e_h, e_t = ax[0], ax[1]
        dehors = c - self.axe
        dehors[1] = 0
        if self.rang == 1:
            e_t *= np.sign(e_t[1])
            e_h *= -np.sign(e_h @ dehors)
        else:
            e_h *= np.sign(e_h[1])
            e_t *= np.sign(e_t @ dehors)
        return c, T, e_h, e_t, q

    def face(self, s, f, cote):
        """Point de surface de la section s, à la hauteur relative f (-1 bas, +1 haut), face cote (+1 externe)."""
        c, T, e_h, e_t, q = self.repere(s)
        h = (q - c) @ e_h
        hh = (h.min() + h.max()) / 2 + f * (h.max() - h.min()) / 2
        return self.o.tir(c + e_h * hh + e_t * cote * .03, -cote * e_t)

    def bord(self, s, e):
        """Sommet de la section le plus avancé dans la direction e (vecteur, ou 'h'/'t')."""
        c, T, e_h, e_t, q = self.repere(s)
        d = {'h': e_h, 't': e_t, '-h': -e_h, '-t': -e_t}.get(e, e)
        return q[(q @ d).argmax()]

    def abscisse(self, p):
        return float(self.d[np.linalg.norm(self.Pb - p, axis=1).argmin()])


def placer(js, b):
    cotes = [Cote(js, b, r) for r in range(1, 13)]
    E = {k: [] for k in ('tete', 'surf_tete', 'col', 'tub', 'surf_tub', 'angle', 'sillon')}
    for ct in cotes:
        o, r = ct.o, ct.rang
        T0 = np.vstack(ct.tete).mean(0)
        E['tete'].append((o.projeter([ct.repere(.009)[0]])[0], .008))
        for f in ct.tete:
            m = f.mean(0)
            E['surf_tete'].append((m, max(.004, float(np.percentile(np.linalg.norm(f - m, axis=1), 90)))))
        s_tub = .03
        if ct.tub is not None:
            F = ct.tub.mean(0)
            s_tub = ct.abscisse(F)
            E['surf_tub'].append((F, max(.004, float(np.percentile(np.linalg.norm(ct.tub - F, axis=1), 90)))))
            c, T, e_h, e_t, q = ct.repere(s_tub + .004)
            E['tub'].append((o.projeter([F + T * .004 + e_t * .003 - e_h * .002])[0], .006))
            # col : crête supérieure, de la tête au tubercule
            col = [ct.bord(s, 'h' if r > 1 else 't') for s in np.linspace(.007, s_tub - .006, 4)]
            E['col'].append(courbe(o.projeter(col)))
        if 2 <= r <= 11:
            # angle : point le plus postérieur de la face externe au-delà du tubercule
            sa = np.arange(s_tub + .010, min(s_tub + .09, .45 * ct.L), .004)
            zz = [ct.face(s, 0, 1)[2] for s in sa]
            s_a = float(sa[int(np.argmin(zz))])
            s_a = max(s_a, s_tub + .012 + .006 * (r - 2))
            ang = [ct.face(s_a - .003 * f, .75 * f, 1) for f in np.linspace(1, -1, 5)]
            E['angle'].append(courbe(ang))
            # sillon costal : face interne, au-dessus du bord inférieur, de l'angle au tiers antérieur
            s1 = .65 * ct.L if r < 11 else .5 * ct.L
            sil = [ct.face(s, -.62, -1) for s in np.linspace(s_a - .004, s1, 9)]
            E['sillon'].append(courbe(o.suivre(sil, .002, signe=-1)))
    out = {
        'tete_cote': zone(E['tete'], hauteur=0),
        'surfaces_articulaires_tete': zone(E['surf_tete'], hauteur=0),
        'tubercule_costal': zone(E['tub'], hauteur=.0012, rugosite=.4),
        'surface_articulaire_tubercule': zone(E['surf_tub'], hauteur=0),
        'col_cote': {'forme': 'courbe', 'largeur': .006, 'hauteur': .0006, 'elements': E['col']},
        'angle_costal': {'forme': 'courbe', 'largeur': .010, 'hauteur': .001, 'rugosite': .5,
                         'elements': E['angle']},
        'sillon_costal': {'forme': 'courbe', 'largeur': .006, 'hauteur': -.0008, 'elements': E['sillon']},
    }

    # 1re côte : tubercule du scalène antérieur sur le bord interne, sillons de part et d'autre
    ct = cotes[0]
    o = ct.o
    sb = np.linspace(.35 * ct.L, .8 * ct.L, 24)
    bi = np.array([ct.bord(s, 'h') for s in sb])
    c_ = np.array([ct.repere(s)[0] for s in sb])
    rel = np.linalg.norm(bi - c_, axis=1)
    fit = np.polyval(np.polyfit(sb, rel, 2), sb)
    j = int(np.argmax(rel - fit))
    s_sc = float(sb[j])
    c, T, e_h, e_t, q = ct.repere(s_sc)
    sc = o.projeter([bi[j] + e_t * .002 - e_h * .002])[0]
    out['tubercule_scalene'] = zone([(sc, .005)], hauteur=.0012, rugosite=.3)
    for cle, ds in (('sillon_artere_subclaviere', -.011), ('sillon_veine_subclaviere', .010)):
        pts = [ct.face(s_sc + ds, f, 1) for f in (.7, .35, 0, -.35, -.7)]
        out[cle] = courbe(o.suivre(pts, .004, signe=-1), largeur=.009, hauteur=-.0008)
    return out
