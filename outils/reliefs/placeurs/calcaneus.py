"""Calcanéus : tubérosité et ses processus, surfaces articulaires supérieures et cuboïdienne, sustentaculum
tali, gouttière du long fléchisseur de l'hallux, sillon calcanéen, sinus du tarse, trochlée fibulaire.
Repère du modèle : x vers le dehors (calcanéus gauche), y vers le haut, z vers l'avant."""
import numpy as np

import geo
from osmod import Os, courbe, zone
from placeurs._jambe_pied import composantes, sphere_de

X, Y, Z = np.eye(3)


def placer(js, b):
    o = Os(js, b, 'Calcaneus.l')
    P = o.P
    cart = o.cartilage()
    os_ = ~cart
    cs = composantes(o, cart)
    cub = max(cs, key=lambda c: P[c, 2].mean())                     # surface cuboïdienne (en avant)
    sup = [c for c in cs if c is not cub]
    post = max(sup, key=len)                                        # surface talaire postérieure
    moy = min(sup, key=lambda c: P[c, 0].mean())                    # surface moyenne, sur le sustentaculum
    anter = [c for c in sup if c is not post and c is not moy]
    lo, hi = P.min(0), P.max(0)
    out = {}

    out['surfaces_superieures_calcaneus'] = zone([sphere_de(P[c], 88) for c in [post, moy] + anter], hauteur=0)
    out['surface_cuboidienne'] = zone([sphere_de(P[cub], 88)], hauteur=0)

    # Sustentaculum : console médiale sous la surface moyenne ; gouttière du LFH sous elle.
    cm = P[moy].mean(0)
    st = o.extreme(os_ & (np.abs(P[:, 2] - cm[2]) < .008) & (P[:, 1] > cm[1] - .012), -X)
    out['sustentaculum_tali'] = zone([(st + X * .006, .0095)], hauteur=0)
    zs = np.linspace(cm[2] - .012, cm[2] + .010, 5)
    ys = np.linspace(st[1] - .008, st[1] - .005, 5)
    g = [o.tir(np.array([lo[0] - .03, y, z]), X) for y, z in zip(ys, zs)]
    out['sillon_lfh_calcaneus'] = courbe(o.suivre(g, .003, signe=-1), largeur=.009, hauteur=-.0018)

    # Sillon calcanéen : entre la surface postérieure et les surfaces moyenne et antérieure, oblique
    # d'arrière-dedans en avant-dehors, élargi en dehors en sinus du tarse.
    cp = P[post].mean(0)
    ca = np.mean([P[c].mean(0) for c in [moy] + anter], axis=0)
    m = (cp + ca) / 2
    d = geo.unit(np.cross(Y, ca - cp))
    d *= np.sign(d @ X) or 1
    sc = [o.tir(m + d * k + Y * .05, -Y) for k in (-.008, -.002, .004, .010)]
    out['sillon_calcaneen'] = courbe(o.suivre(sc, .003, signe=-1), largeur=.006, hauteur=-.0014)
    sn = o.tir(m + d * .019 + Y * .05, -Y)
    out['sinus_tarse'] = zone([(sn, .009), (o.tir(m + d * .013 + Y * .05, -Y), .007)], hauteur=-.0016)

    # Tubérosité : massif postérieur rugueux ; processus médial et latéral à sa face inférieure.
    arr = os_ & (P[:, 2] < lo[2] + .02)
    tp = o.extreme(arr, -Z)
    out['tuberosite_calcaneenne'] = zone([(tp + Z * .002, .014), (tp + Z * .006 - Y * .012, .012)],
                                         hauteur=.0010, rugosite=.7)
    pm = o.extreme(arr & (P[:, 1] < lo[1] + .012), geo.unit(-X - Y * 1.2))
    pl = o.extreme(arr & (P[:, 1] < lo[1] + .012), geo.unit(X - Y * 1.2))
    out['processus_medial_tuberosite'] = zone([(pm, .009)], hauteur=.0012, rugosite=.45)
    out['processus_lateral_tuberosite'] = zone([(pl, .007)], hauteur=.0009, rugosite=.45)

    # Trochlée fibulaire : petit relief de la face latérale, sous et en avant de la malléole latérale.
    tf = o.tir(np.array([hi[0] + .03, lo[1] + .45 * (hi[1] - lo[1]), lo[2] + .58 * (hi[2] - lo[2])]), -X)
    out['trochlee_fibulaire'] = zone([(tf, .006)], hauteur=.0015, rugosite=.35)
    return out
