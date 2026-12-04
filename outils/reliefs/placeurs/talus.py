"""Talus : trochlée et joues malléolaires, tête, col, surfaces inférieures, sillon du talus, processus
postérieur, ses tubercules et le sillon du long fléchisseur de l'hallux.
Repère du modèle : x vers le dehors (talus gauche), y vers le haut, z vers l'avant."""
import numpy as np

import geo
from osmod import Os, courbe, zone
from placeurs._jambe_pied import composantes, sphere_de, spheres_de

X, Y, Z = np.eye(3)


def placer(js, b):
    o = Os(js, b, 'Talus.l')
    P, n = o.P, o.S.vn
    cart = o.cartilage()
    os_ = ~cart
    cs = composantes(o, cart)
    sup = max(cs, key=lambda c: P[c, 1].mean())                     # trochlée et joues
    post_inf = min(cs, key=lambda c: P[c, 2].mean())                # surface calcanéenne postérieure
    ant = max(cs, key=lambda c: P[c, 2].mean())                     # tête et surface antéro-médiale
    out = {}

    s, ns = P[sup], n[sup]
    out['trochlee_talus'] = zone(spheres_de(s[ns @ Y > .6], 2), hauteur=0)
    out['joue_malleolaire_mediale'] = zone([sphere_de(s[ns @ -X > .55], 85)], hauteur=0)
    out['joue_malleolaire_laterale'] = zone(spheres_de(s[ns @ X > .55], 2), hauteur=0)

    a, na = P[ant], n[ant]
    tete = a[na @ Z > .35]
    # surface antéro-médiale : la partie de la tête en regard des surfaces moyenne et antérieure du calcanéus
    c = Os(js, b, 'Calcaneus.l')
    cc = composantes(c, c.cartilage())
    fm = [c.P[k].mean(0) for k in cc if c.P[k].mean(0)[0] < c.P[cc[0]].mean(0)[0] - .01]
    d_f = np.min([np.linalg.norm(a - f, axis=1) for f in fm], axis=0)
    inf_am = a[(d_f < .009) & (na @ -Y > .3)]
    out['tete_talus'] = zone([sphere_de(tete, 85)], hauteur=0)
    out['surface_anteromediale_talus'] = zone(spheres_de(inf_am, 2), hauteur=0)
    out['surface_posterolaterale_talus'] = zone(spheres_de(P[post_inf], 2), hauteur=0)

    # Sillon du talus : entre les deux surfaces inférieures, oblique d'arrière-dedans en avant-dehors.
    cp, ca = P[post_inf].mean(0), inf_am.mean(0)
    m = (cp + ca) / 2
    d = geo.unit(np.cross(Y, ca - cp))
    d *= np.sign(d @ X) or 1
    pts = [o.tir(m + d * k + Y * -.05, Y) for k in (-.010, -.004, .003, .010, .016)]
    out['sillon_talus'] = courbe(o.suivre(pts, .003, signe=-1), largeur=.006, hauteur=-.0014)

    # Col : sillon transversal dorsal entre la trochlée et la tête.
    # au milieu de la bande osseuse entre le bord antérieur de la trochlée et le bord postérieur de la tête
    hs = s[ns @ Y > .3]
    xs = np.linspace(max(hs[:, 0].min(), tete[:, 0].min()) + .004, min(hs[:, 0].max(), tete[:, 0].max()) - .004, 5)
    col = []
    for x in xs:
        z0 = hs[np.abs(hs[:, 0] - x) < .004, 2].max()
        z1 = tete[np.abs(tete[:, 0] - x) < .005, 2].min()
        col.append(o.tir(np.array([x, P[:, 1].max() + .05, (z0 + z1) / 2]), -Y))
    out['col_talus'] = courbe(col, largeur=.008, hauteur=-.0009)

    # Processus postérieur, tubercules médial et latéral, sillon du long fléchisseur de l'hallux.
    pp = o.extreme(os_, -Z)
    out['processus_posterieur_talus'] = zone([(pp + Z * .006, .010)], hauteur=0)
    tl = o.extreme(os_ & (P[:, 2] < pp[2] + .008), geo.unit(-Z + X * .8))
    tm = o.extreme(os_ & (P[:, 2] < pp[2] + .012), geo.unit(-Z - X * .8))
    out['tubercules_talus'] = zone([(tl, .0045), (tm, .004)], hauteur=.0011, rugosite=.35)
    g = tm + (tl - tm) * .4
    gy = np.linspace(g[1] + .004, g[1] - .005, 4)
    sl = [o.tir(np.array([g[0], y, pp[2] - .05]), Z) for y in gy]
    out['sillon_lfh_talus'] = courbe(o.suivre(sl, .002, signe=-1), largeur=.005, hauteur=-.0012)
    return out
