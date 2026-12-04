"""Scapula : épine et tubercule scapulaire, acromion et angle acromial, processus coracoïde, bords, angles et
incisure, fosses supra- et infra-épineuse, fosse subscapulaire et ses crêtes, surfaces du dentelé, cavité
glénoïdale (rebord, col, tubercules supra- et infra-glénoïdaux).

Repère propre de la lame : n normale de la face postérieure, v vers le haut dans le plan de la lame,
u vers le dehors (côté de la glène) ; coordonnées pu, pv, pn depuis le centre de la lame."""
import numpy as np
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components

import geo
from osmod import Os, courbe, zone


def composantes(idx, n):
    A = coo_matrix((np.ones(idx.size), (idx.ravel(), np.roll(idx, 1, 1).ravel())), shape=(n, n))
    return connected_components(A, directed=False)[1]


def lisse(pts, k=3):
    """Moyenne glissante des points intérieurs d'une polyligne (extrémités conservées)."""
    p = np.asarray(pts, float)
    if len(p) <= k:
        return p
    q = p.copy()
    h = k // 2
    for i in range(h, len(p) - h):
        q[i] = p[i - h:i + h + 1].mean(0)
    return q


def placer(js, b):
    o = Os(js, b, 'Scapula.l')
    P = o.P
    car = o.cartilage()
    os_ = ~car

    # cartilages : cavité glénoïdale (le plus grand) et surface articulaire de l'acromion pour la clavicule
    k_car = np.flatnonzero(o.prim == 1)
    lab = composantes(o.prims[1]['idx'], len(k_car))
    grand = np.argmax(np.bincount(lab))
    gl, fa = k_car[lab == grand], k_car[lab != grand]
    G = P[gl].mean(0)

    # repère de la lame (sommets d'os sous la glène)
    c, ax = o.axes(os_ & (P[:, 1] < G[1] - .015))
    n = ax[2] * np.sign(ax[2] @ [0, 0, -1.])
    v = geo.unit(np.array([0, 1., 0]) - n[1] * n)
    u = np.cross(v, n)
    u *= np.sign((G - c) @ u)
    pu, pv, pn = (P - c) @ u, (P - c) @ v, (P - c) @ n
    X = lambda a, b_, d=0.: c + u * a + v * b_ + n * d
    Gu, Gv = (G - c) @ u, (G - c) @ v

    def bande(m, axe, val, larg=.0015):
        return m & (np.abs(axe - val) < larg)

    def tir_post(a, b_):
        return o.tir(X(a, b_, .06), -n)

    def tir_ant(a, b_):
        return o.tir(X(a, b_, -.06), n)

    out = {}

    # ---- angles
    i_inf = np.flatnonzero(os_)[pv[os_].argmin()]
    lame_med = os_ & (pu < .01)
    i_sup = np.flatnonzero(lame_med)[(pv - .6 * pu)[lame_med].argmax()]
    A_inf, A_sup = P[i_inf], P[i_sup]
    v_inf, v_sup = pv[i_inf], pv[i_sup]
    out['angle_inferieur_scapula'] = zone([(A_inf + v * .006, .013)], hauteur=0)
    out['angle_superieur_scapula'] = zone([(A_sup - v * .004, .011)], hauteur=0)

    # ---- bord médial : sommet le plus médial de chaque bande horizontale
    plat = os_ & (np.abs(pn) < .012)
    med = []
    for lv in np.linspace(v_inf + .010, v_sup - .008, 15):
        m = bande(plat & (pu < Gu - .04), pv, lv)
        med.append(P[np.flatnonzero(m)[pu[m].argmin()]])
    med = lisse(med)
    out['bord_medial_scapula'] = courbe(o.projeter(med), largeur=.007, hauteur=.001)

    # ---- bord latéral : sommet le plus latéral, de l'angle inférieur au tubercule infra-glénoïdal
    lat = []
    for lv in np.linspace(v_inf + .012, Gv - .026, 12):
        m = bande(os_ & (np.abs(pn) < .02), pv, lv)
        lat.append(P[np.flatnonzero(m)[pu[m].argmax()]])
    lat = lisse(lat)
    out['bord_lateral_scapula'] = courbe(o.projeter(lat), largeur=.009, hauteur=.0015)

    # ---- bord supérieur et incisure : profil haut de la lame (hors épine et coracoïde)
    us = np.arange(pu[i_sup] + .004, Gu - .005, .002)
    prof = []
    for lu in us:
        m = bande(os_ & (np.abs(pn) < .009), pu, lu, .001)
        prof.append(np.flatnonzero(m)[pv[m].argmax()] if m.any() else -1)
    prof = np.array(prof)
    ok = prof >= 0
    us, prof = us[ok], prof[ok]
    hv = pv[prof]
    # incisure : point le plus bas du profil dans sa moitié latérale, avant la remontée vers la coracoïde
    lat_h = us > us[0] + .5 * (us[-1] - us[0])
    j_inc = np.flatnonzero(lat_h)[hv[lat_h].argmin()]
    I_inc = P[prof[j_inc]]
    sup = [P[i] for i in prof[:j_inc + 1:max(1, j_inc // 8)]]
    out['bord_superieur_scapula'] = courbe(o.projeter(lisse(sup)), largeur=.005, hauteur=.0007)
    out['incisure_scapulaire'] = zone([(I_inc - v * .002, .006)], hauteur=0)

    # ---- épine : crête postérieure (sommet le plus postérieur de chaque bande verticale)
    haut = os_ & (pv > .035) & (pn > .006)
    crete = []
    for lu in np.arange(pu[lame_med].min() + .008, Gu + .002, .006):
        m = bande(haut, pu, lu, .002)
        if m.sum() > 3:
            crete.append(P[np.flatnonzero(m)[pn[m].argmax()]])
    crete = np.array(crete)
    # angle acromial : coin postéro-latéral de l'acromion
    acro = os_ & (pu > Gu - .012) & (pv > Gv + .010) & (pn > -.004)
    d_ang = geo.unit(n + u - .4 * v)
    i_ang = np.flatnonzero(acro)[(P[acro] @ d_ang).argmax()]
    A_ang = P[i_ang]
    crete = crete[(crete - c) @ u < pu[i_ang] - .010]
    ep = o.suivre(lisse(crete, 5), .004)
    out['epine_scapula'] = courbe(ep, largeur=.014, hauteur=.002, rugosite=.35)
    mil = ep[len(ep) // 2]
    out['tubercule_scapulaire'] = zone([(mil, .007)], hauteur=.0012, rugosite=.5)
    # angle : du bord de l'épine au bord latéral de l'acromion
    av = geo.unit(ep[-1] - ep[-3])
    lat_acro = geo.unit(v + .3 * u)
    out['angle_acromial'] = courbe(o.projeter([A_ang - av * .010, A_ang, A_ang + lat_acro * .010]),
                                   largeur=.008, hauteur=.001)

    # ---- acromion : sommets latéraux à l'angle, au-dessus de la glène, chaîne de sphères jusqu'à la facette
    F = P[fa].mean(0)
    mac = os_ & (pv > Gv + .012) & (pn > -.012) & ((P - A_ang) @ u > -.012)
    q = P[mac]
    t = (q - A_ang) @ geo.unit(F - A_ang)
    sph = []
    for t0 in np.linspace(.15, .85, 4) * t.max():
        s = q[np.abs(t - t0) < .006]
        if len(s):
            sph.append((s.mean(0), .013))
    out['acromion'] = zone(sph, hauteur=0)
    out['surface_articulaire_claviculaire'] = zone([(F, max(.005, float(np.linalg.norm(P[fa] - F, axis=1).max())))],
                                                   hauteur=0)

    # ---- processus coracoïde : en avant de la lame, au-dessus de la glène
    mco = os_ & (pn < -.010) & (pv > Gv + .004)
    q = P[mco]
    base = I_inc + u * .008
    dco = np.linalg.norm(q - base, axis=1)
    sph = []
    for d0 in np.linspace(.1, .9, 5) * dco.max():
        s = q[np.abs(dco - d0) < .005]
        if len(s):
            sph.append((s.mean(0), .009))
    out['processus_coracoide'] = zone(sph, hauteur=0)

    # ---- cavité glénoïdale, rebord, col, tubercules
    Q = P[gl]
    cg, axg = o.axes(np.isin(np.arange(len(P)), gl))
    nG = axg[2] * np.sign(axg[2] @ (cg - P[os_].mean(0)))
    out['cavite_glenoide'] = zone([(cg, float(np.percentile(np.linalg.norm(Q - cg, axis=1), 85)))], hauteur=0)
    # bord du cartilage, ordonné par angle dans le plan de la glène (0 = haut)
    bord = np.flatnonzero(geo.sommets_de_bord(o.prims[1]['idx']))
    bord = k_car[bord]
    bord = bord[np.isin(bord, gl)]
    e1 = geo.unit(v - (v @ nG) * nG)
    e2 = np.cross(nG, e1)
    B = P[bord] - cg
    ang = np.degrees(np.arctan2(B @ e2, B @ e1))

    def anneau(dist, a0, a1, pas=20):
        pts = []
        for a in np.arange(a0, a1 + .1, pas):
            dd = (ang - a + 180) % 360 - 180
            j = np.abs(dd) < 12
            r = np.linalg.norm(B[j] - (B[j] @ nG)[:, None] * nG, axis=1).mean()
            ra = np.radians(a)
            dirr = np.cos(ra) * e1 + np.sin(ra) * e2
            pts.append(cg + dirr * (r + dist) - nG * dist * .5)
        return o.projeter(pts)
    out['bourrelet_glenoidal'] = courbe(anneau(.0035, 25, 335), largeur=.004, hauteur=.0007)
    # col : deux arcs, avant et arrière ; en haut la racine de la coracoïde et le tubercule supra-glénoïdal, en bas
    # le tubercule infra-glénoïdal le recouvrent
    out['col_scapula'] = {'forme': 'courbe', 'largeur': .006, 'hauteur': -.0006, 'elements': [
        courbe(anneau(.011, 70, 150)), courbe(anneau(.011, 210, 270))]}
    top = cg + e1 * (np.linalg.norm(B, axis=1).max())
    bas = cg - e1 * (np.linalg.norm(B, axis=1).max())
    out['tubercule_supraglenoidal'] = zone([(o.projeter([top + e1 * .005 - nG * .003])[0], .005)],
                                           hauteur=.0009, rugosite=.3)
    out['tubercule_infraglenoidal'] = zone([(o.projeter([bas - e1 * .009 - nG * .004])[0], .007)],
                                           hauteur=.0015, rugosite=.6)
    out['angle_lateral_scapula'] = zone([(cg - nG * .024, .016)], hauteur=0)

    # ---- fosses de la face postérieure
    def haut_lame(lu):
        m = bande(os_ & (np.abs(pn) < .009), pu, lu, .0015)
        return pv[m].max()

    def crete_v(lu):
        return np.interp(lu, (ep - c) @ u, (ep - c) @ v)

    # fosse supra-épineuse : fond de la gouttière entre le bord supérieur et l'épine (l'épine la surplombe,
    # d'où une recherche parmi les sommets tournés vers le haut et l'arrière plutôt qu'un tir)
    vn = o.S.vn
    fs = []
    for lu in np.linspace(pu[i_sup] + .008, Gu - .028, 7):
        m = bande(os_ & (vn @ geo.unit(n + v) > .3) & (pn < .010), pu, lu, .002)
        vm = (crete_v(lu) + haut_lame(lu)) / 2
        if m.sum() > 2:
            i = np.flatnonzero(m)
            fs.append(P[i[np.argsort(np.abs(pv[i] - vm))[:3]]].mean(0))
    out['fosse_supra_epineuse'] = courbe(o.suivre(lisse(fs), .004, signe=-1), largeur=.014, hauteur=-.0009)

    fi_a = [tir_post(-.022, .036), tir_post(-.014, .012), tir_post(-.012, -.012), tir_post(-.016, -.034)]
    fi_b = [tir_post(.030, .032), tir_post(.018, .008), tir_post(.004, -.016)]
    out['fosse_infra_epineuse'] = {'forme': 'courbe', 'hauteur': -.0009, 'elements': [
        courbe(fi_a, largeur=.036), courbe(fi_b, largeur=.016)]}

    # ---- face antérieure
    # tenue à distance du bord médial, où sont les surfaces du dentelé
    fa_a = [tir_ant(-.010, .068), tir_ant(-.012, .045), tir_ant(-.012, .010), tir_ant(-.014, -.024)]
    fa_b = [tir_ant(.034, .040), tir_ant(.020, .012), tir_ant(.004, -.018)]
    out['fosse_subscapulaire'] = {'forme': 'courbe', 'hauteur': -.0009, 'elements': [
        courbe(fa_a, largeur=.028), courbe(fa_b, largeur=.016)]}
    cr = []
    # crêtes : du voisinage du bord médial vers le col, en éventail, légèrement arquées, longueurs inégales
    for v0, a_fin, v_fin in ((.056, .020, .066), (.030, .026, .050), (.004, .028, .034)):
        a0 = np.interp(v0, (med - c) @ v, (med - c) @ u) + .012
        mi = ((a0 + a_fin) / 2, (v0 + v_fin) / 2 - .004)
        cr.append(courbe(o.drape([X(a0, v0, -.03), X(*mi, -.03), X(a_fin, v_fin, -.03)], dehors=-n, pas=.008)))
    out['cretes_face_anterieure'] = {'forme': 'courbe', 'largeur': .008, 'hauteur': .0005,
                                     'elements': cr}
    ds = []
    for va, vb in ((v_sup - .006, v_sup - .030), (v_inf + .030, v_inf + .008)):
        ls = [X(np.interp(vv, (med - c) @ v, (med - c) @ u) + .007, vv, -.03) for vv in np.linspace(va, vb, 4)]
        ds.append(courbe(o.drape(ls, dehors=-n, pas=.006), largeur=.012))
    out['surfaces_dentele'] = {'forme': 'courbe', 'hauteur': 0, 'rugosite': .4, 'elements': ds}
    return out
