"""Radius : tête (cupule, circonférence), col, tubérosité, crête supinatrice (ligne oblique antérieure),
bord interosseux, tubercule dorsal et gouttières des extenseurs, processus styloïde, surfaces articulaires distales."""
import numpy as np

import geo
from osmod import Os, courbe, zone
from placeurs._bras import angle_de, anneau, arete, couvrir, ilots, t_de


def placer(js, b):
    o = Os(js, b, 'Radius.l').axe_diaphyse()
    t, P = o.t, o.P
    cart = o.cartilage()
    os_ = ~cart
    lat = -o.med
    nrm = o.S.vn
    out = {}
    au = lambda pts: [o.au_angle(ti, a) for ti, a in pts]

    # ---- Tête ----
    tete = ilots(o, cart & (t > .6))[0]
    cup = tete & (nrm @ o.a > .6)
    circ = tete & ~cup
    out['fossette_tete_radius'] = zone(couvrir(o, cup, 1, mini=.008), hauteur=0)
    out['circonference_tete_radius'] = zone(couvrir(o, circ, 1, mini=.010), hauteur=0)
    t_tete = float(t[tete].min())
    out['col_radius'] = zone(anneau(o, t_tete - .03, .006), hauteur=-.0004)

    # Tubérosité : saillie antéro-médiale sous le col (sommet du rayon de la coupe dans cette direction).
    tub = arete(o, np.linspace(t_tete - .13, t_tete - .07, 4), 160, 35, degre=0)
    a_tb = tub(0)
    t_tb = t_tete - .10
    out['tuberosite_radiale'] = courbe(au([(t_tb + .035, a_tb), (t_tb, a_tb), (t_tb - .035, a_tb - 5)]),
                                       largeur=.013, hauteur=.0016, rugosite=.7)
    # Crête supinatrice de la synthèse (ligne oblique antérieure) : du bas de la tubérosité, en bas et en
    # dehors, jusqu'au bord latéral.
    out['crete_supinatrice_radius'] = courbe(au([(t_tb - .05, a_tb - 25), (t_tb - .12, -160), (t_tb - .19, -130), (t_tb - .25, -108)]),
                                             largeur=.006, hauteur=.0009)

    # Bord interosseux : arête médiale, du bas de la tubérosité à l'incisure ulnaire.
    bi = arete(o, np.linspace(.18, .76, 12), 105, 25)
    out['bord_interosseux_radius'] = courbe(o.suivre(au([(ti, bi(ti)) for ti in np.linspace(t_tb - .05, .14, 10)]), .003),
                                            largeur=.010, hauteur=.0018)

    # ---- Extrémité distale ----
    dist = ilots(o, cart & (t < .3))[0]
    uln = dist & (nrm @ o.med > .6)
    carp = dist & ~uln
    out['surface_articulaire_carpienne'] = zone(couvrir(o, carp, 1, mini=.010), hauteur=0)
    out['incisure_ulnaire'] = zone(couvrir(o, uln, 1, mini=.006), hauteur=0)
    sty = o.extreme(os_ & (t < .1), geo.unit(-o.a + .8 * lat))
    out['processus_styloide_radius'] = zone([(o.projeter((sty + o.a * .006 - lat * .002)[None])[0], .007)], hauteur=0)

    # Tubercule dorsal (de Lister) : relief vertical de la face postérieure, un peu en dehors du milieu,
    # 1 à 2,5 cm au-dessus de la surface carpienne ; points tirés depuis l'arrière.
    c = P[carp].mean(0)
    dos = lambda dz, dx: o.tir(c + o.a * dz + lat * dx + o.post * .06, -o.post)
    out['tubercule_dorsal'] = courbe([dos(dz, .005) for dz in (.026, .018, .010)], largeur=.007, hauteur=.0022)
    # Gouttières des extenseurs : deux sillons verticaux de part et d'autre du tubercule (radiaux en dehors,
    # long extenseur du pouce et extenseur des doigts en dedans).
    out['gouttieres_extenseurs'] = dict(elements=[courbe([dos(dz, dx) for dz in (.030, .018, .006)]) for dx in (.0115, -.0015)],
                                        largeur=.005, hauteur=-.0010)
    return out
