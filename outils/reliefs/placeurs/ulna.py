"""Ulna : olécrane, incisures trochléaire et radiale, processus coronoïde, tubérosité, crête du supinateur,
bords interosseux, postérieur et palmaire, tête, processus styloïde et gouttière de l'extenseur ulnaire du carpe."""
import numpy as np

import geo
from osmod import Os, courbe, zone
from placeurs._bras import angle_de, arete, couvrir, ilots, t_de


def placer(js, b):
    o = Os(js, b, 'Ulna.l').axe_diaphyse()
    t, P = o.t, o.P
    cart = o.cartilage()
    os_ = ~cart
    lat = -o.med
    nrm = o.S.vn
    pos = (P - o.c0) @ o.post
    out = {}
    au = lambda pts: [o.au_angle(ti, a) for ti, a in pts]

    # ---- Extrémité proximale ----
    prox = ilots(o, cart & (t > .6))[0]
    t_bas = float(t[prox].min())
    rad = prox & (nrm @ lat > .8) & (np.abs(nrm @ o.a) < .45) & (t < t_bas + .035)  # facette tournée vers le radius
    troch = prox & ~rad
    out['incisure_trochleaire'] = zone(couvrir(o, troch, 3), hauteur=0)
    out['incisure_radiale'] = zone(couvrir(o, rad, 1, mini=.005), hauteur=0)

    # Olécrane : massif postéro-supérieur ; bec = pointe antéro-supérieure ; triceps = face supérieure.
    t_haut = float(t[troch].max())
    bec = o.extreme(os_ & (t > t_haut - .03), geo.unit(o.a - o.post))
    sommet = o.extreme(os_ & (t > .9), geo.unit(o.a + .6 * o.post))
    ole = os_ & (t > t_haut - .06) & (pos > 0)
    out['olecrane'] = zone([(o.projeter(P[ole].mean(0)[None])[0], .012), (sommet, .010)], hauteur=0)
    out['bec_olecrane'] = zone([(bec, .005)], hauteur=0)
    n_s = o.S.projeter(sommet[None])[2][0]
    out['surface_triceps'] = zone([(sommet - n_s * .002, .008)], hauteur=.0005, rugosite=.8)

    # Processus coronoïde : saillie antérieure sous l'incisure ; bec = sa pointe.
    pointe = o.extreme(os_ & (t > t_bas - .03) & (t < t_bas + .05), geo.unit(-o.post + .3 * o.a))
    t_pc = t_de(o, pointe)
    # Corps : face antérieure, 7 mm sous la pointe ; bec : centre un peu en retrait de la pointe, un clic sur
    # l'extrémité même manquant souvent le maillage. Les deux zones ne se chevauchent pas.
    out['processus_coronoide_ulna'] = zone([(o.tir(pointe - o.a * .007 - o.post * .06, o.post), .006)], hauteur=0)
    out['bec_coronoide'] = zone([(o.projeter((pointe + o.post * .003 - o.a * .001)[None])[0], .0035)], hauteur=0)

    # Crête longitudinale de l'incisure trochléaire : ligne la plus proche de l'axe de la poulie, à mi-largeur.
    Q = P[troch]
    plan = np.c_[(Q - o.c0) @ o.post, (Q - o.c0) @ o.a]
    sol = np.linalg.lstsq(np.c_[2 * plan, np.ones(len(plan))], (plan ** 2).sum(1), rcond=None)[0]
    v = plan - sol[:2]
    # angle compté depuis la direction moyenne de l'incisure, pour ne pas couper l'arc en deux à ±180°
    phi = np.degrees(np.arctan2(v[:, 1], v[:, 0]) - np.arctan2(v[:, 1].mean(), v[:, 0].mean()))
    phi = (phi + 180) % 360 - 180
    mq = Q @ o.med
    m0 = float(np.median(mq))
    crete = []
    for a in np.linspace(np.percentile(phi, 10), np.percentile(phi, 90), 6):
        k = (np.abs(phi - a) < 12) & (np.abs(mq - m0) < .005)
        if k.any():
            crete.append(Q[k].mean(0))
    out['crete_incisure_trochleaire'] = courbe(o.projeter(np.array(crete)), largeur=.005, hauteur=.0007, cartilage=True)

    # Tubérosité : 15 × 8 mm sur la face antérieure, sous le corps du coronoïde (de 16 à 31 mm sous la pointe).
    out['tuberosite_ulnaire'] = courbe([o.tir(pointe - o.a * dz - o.post * .06, o.post) for dz in (.020, .0235, .027)],
                                       largeur=.008, hauteur=.0013, rugosite=.7)

    # ---- Diaphyse : bords ----
    bi = arete(o, np.linspace(.14, .70, 12), -130, 25)
    bp = arete(o, np.linspace(.20, .80, 12), 15, 25)
    ba = arete(o, np.linspace(.22, .78, 12), 125, 30)
    out['bord_interosseux_ulna'] = courbe(o.suivre(au([(ti, bi(ti)) for ti in np.linspace(.73, .13, 10)]), .003),
                                          largeur=.010, hauteur=.0018)
    out['bord_posterieur_ulna'] = courbe(o.suivre(au([(ti, bp(min(max(ti, .2), .8))) for ti in np.linspace(.86, .12, 11)]), .003),
                                         largeur=.010, hauteur=.0016)
    out['bord_palmaire_ulna'] = courbe(o.suivre(au([(ti, ba(ti)) for ti in np.linspace(t_pc - .06, .16, 9)]), .003),
                                       largeur=.008, hauteur=.0009)
    # Crête du supinateur : du bord postérieur de l'incisure radiale vers le bord interosseux.
    r_c = P[rad].mean(0)
    t_r = t_de(o, r_c)
    a_r = angle_de(o, r_c)
    debut = o.tir(r_c + o.post * .007 - o.a * .020 + lat * .05, -lat)
    out['crete_supinatrice_ulna'] = courbe(o.suivre([debut] + au([(t_r - .06, bi(t_r - .06) + 30), (t_r - .11, bi(t_r - .11) + 12),
                                                                  (.70, bi(.70))]), .003),
                                           largeur=.010, hauteur=.0009, rugosite=.3)

    # ---- Extrémité distale ----
    dist = ilots(o, cart & (t < .3))[0]
    # Grande sphère centrée dans la tête, pour que la gouttière posée dessus l'emporte au clic ;
    # la petite, sur la face latérale, sert de point d'affichage.
    q = P[dist | (os_ & (t < float(t[dist].max())) & (t > .03))]
    c = q.mean(0)
    out['tete_ulna'] = zone([(o.projeter((c + lat * .02)[None])[0], .004), (c, float(np.linalg.norm(q - c, axis=1).max()))],
                            hauteur=0)
    circ = dist & (nrm @ lat > .4)
    out['circonference_articulaire_ulna'] = zone(couvrir(o, circ, 1, mini=.006), hauteur=0)
    sty = o.extreme(t < .06, -o.a)
    out['processus_styloide_ulna'] = zone([(o.projeter((sty + o.a * .005)[None])[0], .0055)], hauteur=0)
    a_s = angle_de(o, sty + o.a * .006)
    g = au([(ti, a_s - 22) for ti in (.075, .05, .03)])
    out['gouttiere_posterieure_ulna'] = courbe(o.suivre(g, .003, signe=-1), largeur=.005, hauteur=-.0009)
    return out
