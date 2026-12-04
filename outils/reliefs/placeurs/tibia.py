"""Tibia : crête poplitée (ligne du soléaire) et surface poplitée, petite crête longitudinale, trois bords,
tubérosité tibiale antérieure, tubercule de Gerdy, gouttières, malléole médiale, surfaces articulaires.
Repère d'os long : t de 0 (pointe de la malléole) à 1 (plateaux) ; 0° postérieur, +90° médial, 180° antérieur."""
import numpy as np

import geo
from osmod import Os, courbe, zone
from placeurs._jambe_pied import composantes, crete_angle, le_long, sphere_de, spheres_de, t_de, angle_de


def placer(js, b):
    o = Os(js, b, 'Tibia.l').axe_diaphyse()
    P, t = o.P, o.t
    cart = o.cartilage()
    out = {}

    # cartilages : distal (pilon + malléole), plateau latéral, plateau médial, facette fibulaire
    cs = composantes(o, cart)
    distal = min(cs, key=lambda c: t[c].mean())
    haut = [c for c in cs if t[c].mean() > .85]
    fib = min(haut, key=lambda c: len(c))
    plateaux = [c for c in haut if c is not fib]
    pl_med = max(plateaux, key=lambda c: (P[c] @ o.med).mean())
    pl_lat = [c for c in plateaux if c is not pl_med][0]
    t_fib = t[fib].min()

    # Bords de la diaphyse, sur les crêtes déjà présentes.
    th_ant = crete_angle(o, np.linspace(.3, .86, 15), 160, 220)
    th_io = crete_angle(o, np.linspace(.2, .62, 12), -80, -35)
    th_med = crete_angle(o, np.linspace(.15, .6, 12), 35, 80)

    # crête tibiale : de la TTA vers le bord antérieur de la malléole médiale, qui s'incurve en dedans en bas
    def th_crete(ti):
        return th_ant(max(ti, .3)) - (max(0, .3 - ti) / .22) ** 1.5 * 55
    ct = le_long(o, np.linspace(.83, .1, 12), th_crete)
    out['crete_tibiale'] = courbe(ct, largeur=.008, hauteur=.0017)

    # bord interosseux : de sous la facette fibulaire jusqu'au sommet de l'incisure fibulaire distale
    def th_bio(ti):
        if ti > .62:
            return np.interp(ti, [.62, .86], [th_io(.62), th_io(.62) + 15])
        return th_io(max(ti, .2))
    bio = le_long(o, np.linspace(.85, .17, 12), th_bio)
    out['bord_interosseux_tibia'] = courbe(bio, largeur=.008, hauteur=.0016)

    # bord dorso-médial (bord médial) : de la fin de la crête poplitée au sillon malléolaire
    bm = le_long(o, np.linspace(.625, .14, 10), lambda ti: th_med(min(max(ti, .15), .6)))
    out['bord_dorso_medial'] = courbe(bm, largeur=.007, hauteur=.0011)

    # Crête poplitée (ligne du soléaire) : du bas de la facette fibulaire, oblique en bas et en dedans,
    # jusqu'au bord médial vers le tiers supérieur.
    t0, t1 = t_fib - .025, .67
    a0, a1 = -42., th_med(.6) - 6
    u = np.linspace(0, 1, 8)
    tp = t0 + (t1 - t0) * u
    ap = a0 + (a1 - a0) * (u - .06 * np.sin(np.pi * u))
    pop = [o.au_angle(ti, ai) for ti, ai in zip(tp, ap)]
    pop = o.suivre(pop, .002)
    out['crete_poplitee'] = courbe(pop, largeur=.005, hauteur=.0012, rugosite=.7)

    # Surface poplitée : triangle concave au-dessus de la crête, sous les condyles, en dedans de la facette fibulaire.
    # Sphères entre la crête et la limite médiale, sans recouvrir la crête.
    ligne = geo.catmull_rom(pop, .001)
    a_m = th_med(.6) + 4
    sp = []
    for ti in (.74, .78, .82, .86, t_fib - .01):
        al = np.interp(ti, tp[::-1], ap[::-1]) if ti <= t0 else a0 + 10
        p = o.au_angle(ti, (al + a_m) / 2)
        c = o.centre(ti)
        R = np.linalg.norm((p - c) - ((p - c) @ o.a) * o.a)
        dl = np.linalg.norm(ligne - p, axis=1).min()
        sp.append((p, min(.012, .8 * np.radians(a_m - al) / 2 * R, .8 * dl)))
    out['surface_poplitee_tibia'] = zone(sp, hauteur=-.0013, rugosite=.3)

    # Petite crête longitudinale : du milieu de la crête poplitée, verticale vers le bas.
    k = int(np.argmin([abs(angle_de(o, p) - (-4)) for p in pop]))
    t_dep = t_de(o, pop[k]) - .025
    cl = le_long(o, np.linspace(t_dep, .48, 7), lambda ti: -5 + (ti - .6) * 10)
    out['crete_longitudinale_tibia'] = courbe(o.suivre(cl, .003), largeur=.006, hauteur=.0011)

    # Extrémité proximale.
    out['plateaux'] = zone(spheres_de(P[pl_med], 2) + spheres_de(P[pl_lat], 2), hauteur=0)
    out['incisure_fibulaire_proximale'] = zone([sphere_de(P[fib], 95)], hauteur=0)
    out['condyle_medial_tibia'] = zone([(o.au_angle(.93, 95) - o.direction(95) * .012, .02),
                                       (o.au_angle(.93, 50) - o.direction(50) * .012, .017)], hauteur=0)
    out['condyle_lateral_tibia'] = zone([(o.au_angle(.93, -95) - o.direction(-95) * .012, .02),
                                        (o.au_angle(.93, -140) - o.direction(-140) * .012, .016)], hauteur=0)
    # éminence : sommet osseux entre les deux plateaux ; tubercules : ses deux pointes
    os_ = ~cart
    m = os_ & (t > .97)
    m &= ((P - P[pl_med].mean(0)) @ o.med < 0) & ((P - P[pl_lat].mean(0)) @ o.med > 0)
    i = np.flatnonzero(m)
    i = i[np.argsort(-t[i])]
    t1_ = P[i[0]]
    t2_ = next(P[j] for j in i if np.linalg.norm(P[j] - t1_) > .007)
    em = (t1_ + t2_) / 2
    out['eminence_intercondylaire'] = zone([(em - o.a * .004, .011)], hauteur=0)
    out['tubercules_intercondylaires'] = zone([(t1_, .0045), (t2_, .0045)], hauteur=.0008)

    # TTA : éminence rugueuse allongée (environ 30 × 22 mm, 4 mm de haut), dont le haut est 2 cm sous le rebord
    # antérieur des plateaux ; trois sphères alignées sur l'axe pour une saillie large et non un bouton
    tta = o.extreme(os_ & (t > .84) & (t < .94), -o.post)
    a_tta = angle_de(o, tta)
    ang = np.array([angle_de(o, p) for p in P])
    rebord = t[os_ & (np.abs((ang - a_tta + 180) % 360 - 180) < 12)].max()
    mm = 1e-3 / o.L
    out['tta'] = zone([(o.au_angle(rebord - d_ * mm, a_tta), .011) for d_ in (31, 37, 43)],
                      hauteur=.004, rugosite=.8)

    # Tubercule de Gerdy : face antéro-latérale du condyle latéral
    g = o.au_angle(.945, -128)
    out['tubercule_gerdy'] = zone([(g, .009)], hauteur=.0018, rugosite=.55)

    # Gouttière du semi-membraneux : sillon horizontal de 20 × 5 mm, face postéro-médiale du condyle médial, sous le rebord
    tg = t[pl_med].min() - .016
    R = np.linalg.norm(o.au_angle(tg, 60) - o.centre(tg))
    d = np.degrees(.0075 / R)                   # 15 mm d'axe + 5 mm de largeur = 20 mm
    out['gouttiere_semi_membraneux'] = courbe([o.au_angle(tg, a) for a in np.linspace(60 - d, 60 + d, 5)],
                                              largeur=.008, hauteur=-.0007)  # sillon évasé, pas une fente

    # Extrémité distale.
    nd = o.S.vn[distal]
    Pd = P[distal]
    inf = (nd @ o.a) < -.5
    mal = ((nd @ -o.med) > .5) & ((Pd - o.centre(.05)) @ o.med > .004)
    out['surface_articulaire_inferieure_tibia'] = zone(spheres_de(Pd[inf], 2, 80), hauteur=0)
    out['surface_malleolaire_tibia'] = zone([sphere_de(Pd[mal], 90)], hauteur=0)
    mm = o.extreme(os_ & (t < .1), o.med)
    out['malleole_mediale'] = zone([(mm - o.med * .004, .012)], hauteur=0)
    # incisure fibulaire : face latérale, au-dessus du pilon
    inc = [o.au_angle(ti, -75) for ti in (.07, .11, .15)]
    out['incisure_fibulaire_distale'] = zone([(inc[0], .009), (inc[1], .009), (inc[2], .007)], hauteur=-.0005)
    # sillon malléolaire (gouttière du tubercule postérieur) : face postérieure de la malléole médiale
    gs = [o.au_angle(ti, 52) for ti in np.linspace(.13, .04, 5)]
    out['gouttiere_tubercule_posterieur'] = courbe(o.suivre(gs, .003, signe=-1), largeur=.007, hauteur=-.0013)
    # tubercule postérieur : bord postérieur du pilon, juste au-dessus du cartilage (prioritaire au clic sur ce bord)
    bp = Pd[inf][np.argmax(Pd[inf] @ o.post)]
    out['tubercule_posterieur_tibia'] = zone([(o.au_angle(t_de(o, bp) + 5e-3 / o.L, angle_de(o, bp)), .007)],
                                             hauteur=.0011, rugosite=.35)
    return out
