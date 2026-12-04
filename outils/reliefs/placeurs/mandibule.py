"""Mandibule (os médian, décrite des deux côtés) : menton, foramens, lignes oblique et mylo-hyoïdienne,
fosses de la face médiale, condyle et col, processus coronoïde, incisure, angle, lingula, canal.

Repères tirés du maillage (moitié gauche, x > 0) : cartilage du condyle, sommet du coronoïde, bord
supérieur de la branche, gonion, creux des deux foramens. La ligne mylo-hyoïdienne suit l'arête
médiale déjà présente ; la ligne oblique suit le renflement latéral du corps."""
import numpy as np

import geo
from osmod import Os, courbe, zone
from placeurs._face import distincts, lisse, mx, tir

LAT, MED, AVANT, BAS = (1, 0, 0), (-1, 0, 0), (0, 0, 1), (0, -1, 0)


def placer(js, b):
    o = Os(js, b, 'Mandible')
    P = o.P
    gauche = P[:, 0] > .002
    cart = o.cartilage()
    os_ = ~cart & (o.prim == 0)
    cav = geo.cavite(P, o.S.vn, .004)
    out = {}

    def creux_pres(p, r=.005):
        """Sommet le plus creux de l'os près de p (fond d'un foramen)."""
        i = np.flatnonzero(os_ & gauche & (np.linalg.norm(P - p, axis=1) < r))
        return P[i[cav[i].argmax()]]

    def med(y, z):
        return o.tir([0., y, z], [1, 0, 0])  # face médiale de la moitié gauche, tirée depuis le plan médian

    def lat(y, z):
        return o.tir([.2, y, z], [-1, 0, 0])

    # ---- menton ----
    def avant(x, y):
        return tir(o, [x, y, .06], AVANT, .06)
    # une seule bosse large : plusieurs sphères feraient autant de bosses
    out['protuberance_mentonniere'] = zone([(avant(0, 1.502), .009)], hauteur=.001)
    tm = tir(o, [.011, 1.4995, .07], (.35, -.15, 1))
    out['tubercule_mentonnier'] = zone([(tm, .0035)], hauteur=.0008, symetrique=True)
    fm = creux_pres(lat(1.5104, .0684))
    out['foramen_mentonnier'] = zone([(fm, .003)], hauteur=-.002, symetrique=True)

    # ---- bord basilaire : un seul tracé continu d'un angle à l'autre par le menton ----
    gon = o.extreme(os_ & gauche, geo.unit(np.array([0, -1, -1.])))
    bas = []
    for z in np.linspace(gon[2] + .008, .072, 9):
        m = os_ & gauche & (np.abs(P[:, 2] - z) < .0015)
        bas.append(P[np.flatnonzero(m)[P[m, 1].argmin()]])
    # un grand triangle du bord laisse des tranches sans sommet sur le bord : on écarte ces points trop hauts
    bas = [bas[0]] + [p for a, p, c in zip(bas, bas[1:], bas[2:]) if p[1] < (a[1] + c[1]) / 2 + .003] + [bas[-1]]
    menton = o.extreme(os_ & (np.abs(P[:, 0]) < .003), np.array([0, -1, 0.]))
    base = [mx(p) for p in bas] + [menton] + bas[::-1]  # angle droit -> menton -> angle gauche
    out['base_mandibule'] = courbe(o.projeter(base), largeur=.009, hauteur=.0007)

    # ---- processus alvéolaire : bord supérieur du corps, de la dernière molaire à l'incisive (sélection) ----
    # en arrière de z .050 le point le plus haut serait déjà sur la branche et le coronoïde
    alv = []
    for z in np.linspace(.052, .080, 7):
        m = os_ & gauche & (np.abs(P[:, 2] - z) < .0015) & (P[:, 1] > 1.512) & (P[:, 1] < 1.535)
        alv.append(P[np.flatnonzero(m)[P[m, 1].argmax()]])
    out['processus_alveolaire_mandibule'] = zone([(p, .006) for p in alv], hauteur=0, symetrique=True)

    # ---- face latérale : ligne oblique, du tubercule mentonnier au bord antérieur de la branche ----
    yz = [(1.5005, .072), (1.5045, .066), (1.511, .060), (1.5165, .056), (1.520, .052), (1.5255, .048),
          (1.532, .046), (1.540, .0452)]
    lo = lisse(o, o.suivre([lat(y, z) for y, z in yz], .0025))
    out['ligne_oblique'] = courbe(distincts(lo), largeur=.0055, hauteur=.001, symetrique=True)

    # ---- face médiale : ligne mylo-hyoïdienne sur l'arête déjà présente, fosses de part et d'autre ----
    yz = [(1.531, .032), (1.529, .036), (1.527, .040), (1.525, .044), (1.522, .048), (1.520, .052),
          (1.517, .056), (1.511, .060), (1.5055, .064), (1.5035, .067)]
    lm = lisse(o, o.suivre([med(y, z) for y, z in yz], .002))
    out['ligne_mylo_hyoidienne'] = courbe(distincts(lm), largeur=.005, hauteur=.0008, symetrique=True)
    out['fosse_sublinguale'] = zone([(med(1.5175, .0615), .005)], hauteur=-.0006, symetrique=True)
    out['fosse_submandibulaire'] = zone([(med(1.515, .0435), .0075)], hauteur=-.0006, symetrique=True)
    fd = tir(o, [.009, 1.4985, .071], (0, -1, -.6))
    out['fosse_digastrique'] = zone([(fd, .0045)], hauteur=-.001, symetrique=True)
    # épines géni : supérieures et inférieures, sur la ligne médiane derrière la symphyse
    gs, gi = (o.tir([0, y, .02], [0, 0, 1]) for y in (1.5095, 1.5035))
    out['epines_geni'] = zone([(gs, .0025), (gi, .0025)], hauteur=.0015)

    # ---- branche : foramen mandibulaire, lingula, sillon mylo-hyoïdien ----
    fmd = creux_pres(med(1.541, .023), .006)
    out['foramen_mandibulaire'] = zone([(fmd, .003)], hauteur=-.002, symetrique=True)
    li = med(fmd[1] + .0035, fmd[2] + .003)
    out['lingula'] = zone([(li, .0028)], hauteur=.0014, symetrique=True)
    sm = [med(y, z) for y, z in ((fmd[1] - .004, fmd[2] + .001), (1.531, .029), (1.5265, .034), (1.522, .039))]
    out['sillon_mylo_hyoidien'] = courbe(distincts(o.suivre(sm, .0015, signe=-1)), largeur=.003, hauteur=-.0006, symetrique=True)

    # ---- condyle, col, fovéa ptérygoïdienne ----
    C = P[cart & gauche]
    c0 = C.mean(0)
    ax = np.linalg.svd(C - c0)[2][0]  # grand axe de la tête (transversal)
    e = float(np.percentile(np.abs((C - c0) @ ax), 90))
    out['condyle'] = zone([(c0 - ax * e * .55, .006), (c0, .0065), (c0 + ax * e * .55, .006)], hauteur=0, symetrique=True)
    col = []
    for y in (c0[1] - .007, c0[1] - .012, c0[1] - .017):
        m = os_ & gauche & (np.abs(P[:, 1] - y) < .001) & (P[:, 2] < .022)
        col.append(P[m].mean(0))
    out['col_condyle'] = courbe(distincts(col), largeur=.012, hauteur=0, symetrique=True)
    dfo = geo.unit(np.array([-.55, 0, 1.]))
    fo = tir(o, col[0] + np.array([0, -.001, 0]), dfo)
    out['fovea_pterygoidienne'] = zone([(fo, .0035)], hauteur=-.0012, symetrique=True)

    # ---- processus coronoïde, incisure mandibulaire, angle ----
    cor = o.extreme(os_ & gauche & (P[:, 2] > .035), np.array([0, 1., 0]))
    out['processus_coronoide'] = zone([(cor, .005), (cor + np.array([0, -.007, -.002]), .006)], hauteur=0, symetrique=True)
    inc = []
    for z in np.linspace(c0[2] + .010, cor[2] - .006, 7):
        m = os_ & gauche & (np.abs(P[:, 2] - z) < .0012) & (P[:, 1] > 1.55)
        inc.append(P[np.flatnonzero(m)[P[m, 1].argmax()]])
    out['incisure_mandibulaire'] = courbe(distincts(inc), largeur=.008, hauteur=0, symetrique=True)
    # angle : bord de la mandibule autour du gonion, du bord postérieur de la branche au bord basilaire
    pres = os_ & gauche & (np.linalg.norm(P[:, 1:] - gon[1:], axis=1) < .015)
    ang = []
    for f in np.linspace(-.8, .8, 7):
        d = geo.unit(np.array([0, -1, -1.]) + f * np.array([0, -1, 1.]))
        ang.append(o.extreme(pres, d))
    out['angle_mandibule'] = courbe(distincts(o.projeter(ang)), largeur=.008, hauteur=.0006, rugosite=.4, symetrique=True)

    # ---- canal mandibulaire : dans l'os, du foramen mandibulaire au foramen mentonnier (sélection) ----
    can = []
    for y, z in ((fmd[1], fmd[2] + .002), (1.528, .033), (1.519, .043), (1.5115, .053), (1.5095, .062)):
        a, b_ = med(y, z), lat(y, z)
        can.append((a + b_) / 2)
    can.append(fm - o.S.projeter(fm[None])[2][0] * .0015)
    out['canal_mandibulaire'] = courbe(distincts(can), largeur=.003, hauteur=0, symetrique=True)
    return out
