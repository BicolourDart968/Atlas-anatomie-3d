"""Fibula : tête, apex, facette apicale, col, bord interosseux, crête médiale, malléole latérale, incisure
tibiale, facette malléolaire, fosse malléolaire. Repère d'os long : t de 0 (pointe de la malléole) à 1 (apex) ;
0° postérieur, +90° médial, 180° antérieur."""
import numpy as np

from osmod import Os, courbe, zone
from placeurs._jambe_pied import composantes, crete_angle, le_long, sphere_de, t_de, angle_de


def placer(js, b):
    o = Os(js, b, 'Fibula.l').axe_diaphyse()
    P, t = o.P, o.t
    cart = o.cartilage()
    os_ = ~cart
    cs = composantes(o, cart)
    bas = min(cs, key=lambda c: t[c].mean())
    haut = max(cs, key=lambda c: t[c].mean())
    out = {}

    # Bord interosseux : crête médiale (vers le tibia) de la diaphyse, prolongée en bas par l'incisure tibiale.
    th_io = crete_angle(o, np.linspace(.25, .6, 10), 85, 140)
    bio = le_long(o, np.linspace(.82, .24, 12), lambda ti: th_io(min(max(ti, .25), .6)) + max(0, ti - .6) * 120)
    out['bord_interosseux_fibula'] = courbe(o.suivre(bio, .002), largeur=.007, hauteur=.0016)

    # Crête médiale : face postérieure, du col jusqu'au tiers inférieur où elle rejoint le bord interosseux.
    th_cm = crete_angle(o, np.linspace(.45, .78, 9), 15, 85)
    cm = le_long(o, np.linspace(.8, .42, 9), lambda ti: th_cm(min(max(ti, .45), .78)) + max(0, .45 - ti) * 200)
    out['crete_mediale_fibula'] = courbe(o.suivre(cm, .002), largeur=.006, hauteur=.0011)

    # Tête, apex, facette apicale, col.
    t_cart = t[haut].min()
    tete = os_ & (t > t_cart - .02)
    c_tete, r_tete = sphere_de(P[tete], 85)
    out['tete_fibula'] = zone([(c_tete, r_tete)], hauteur=0)
    apex = o.extreme(os_ & (t > .97), o.a)
    out['apex_fibula'] = zone([(apex, .005)], hauteur=.0006, rugosite=.4)
    out['facette_apicale'] = zone([sphere_de(P[haut], 92)], hauteur=0)
    t_col = t_cart - .045
    col = [o.au_angle(t_col, a) for a in np.linspace(-150, 150, 11)]
    out['col_fibula'] = courbe(col, largeur=.010, hauteur=-.0007)

    # Malléole latérale, facette malléolaire, incisure tibiale, fosse malléolaire.
    ml = o.extreme(os_ & (t < .12), -o.med)
    out['malleole_laterale'] = zone([(ml + o.med * .007, .012), (o.centre(.06), .011)], hauteur=0)
    out['facette_malleolaire_laterale'] = zone([sphere_de(P[bas], 92)], hauteur=0)
    t_fa = t[bas].max()
    inc = [o.au_angle(ti, 105) for ti in (t_fa + .02, t_fa + .05, t_fa + .085)]
    out['incisure_tibiale'] = zone([(inc[0], .008), (inc[1], .007), (inc[2], .005)], hauteur=0, rugosite=.3)
    # fosse malléolaire : derrière la facette, en bas et en dedans
    fb = P[bas]
    arr = fb[(fb - o.c0) @ o.post > np.percentile((fb - o.c0) @ o.post, 80)].mean(0)
    f = o.tir(arr + o.post * .03 + o.med * .01, -(o.post + o.med * .4))
    f = o.projeter([f + o.post * .004 - o.a * .003])[0]
    out['gouttiere_malleolaire'] = zone([(f, .007)], hauteur=-.0016)
    return out
