"""Humérus : tête et cols, tubercules et lèvres du sillon intertuberculaire, tubérosité deltoïdienne,
sillon du nerf radial, bords et crêtes supracondylaires, épicondyles, condyle et fosses de l'extrémité distale."""
import numpy as np

import geo
from osmod import Os, courbe, zone
from placeurs._bras import angle_de, anneau, arete, couvrir, ilots, t_de


def placer(js, b):
    o = Os(js, b, 'Humerus.l').axe_diaphyse()
    t, P = o.t, o.P
    cart = o.cartilage()
    os_ = ~cart
    lat = -o.med
    out = {}
    au = lambda pts: [o.au_angle(ti, a) for ti, a in pts]

    # ---- Extrémité proximale ----
    tete = ilots(o, cart & (t > .7))[0]
    Q = P[tete]
    sol = np.linalg.lstsq(np.c_[2 * Q, np.ones(len(Q))], (Q ** 2).sum(1), rcond=None)[0]
    C, R = sol[:3], float(np.sqrt(sol[3] + sol[:3] @ sol[:3]))
    pole_d = geo.unit(Q.mean(0) - C)
    pole = o.tir(C + pole_d * .08, -pole_d)
    bord = geo.sommets_de_bord(o.I[tete[o.I].all(1)])
    bord = np.flatnonzero(np.r_[bord, np.zeros(len(P) - len(bord), bool)] & tete)
    out['tete_humerus'] = zone([(pole, .95 * float(np.linalg.norm(P[bord] - pole, axis=1).max()))], hauteur=0)

    # Col anatomique : 9 mm sous le bord du cartilage de la tête, tout autour sauf en bas et en dedans
    # (où il s'efface) ; points ordonnés par l'angle autour de l'axe de la tête.
    u = geo.unit(np.cross(pole_d, o.a))
    v = np.cross(pole_d, u)
    B = P[bord]
    ang = np.degrees(np.arctan2((B - C) @ v, (B - C) @ u))
    bas = np.degrees(np.arctan2(-o.a @ v, -o.a @ u))  # côté de la diaphyse
    col = []
    for a in np.arange(bas + 40, bas + 320, 20):
        d = (ang - a + 180) % 360 - 180
        k = np.abs(d) < 12
        if not k.any():
            continue
        p = B[k].mean(0)
        n = o.S.projeter(p[None])[2][0]
        g = geo.unit(-pole_d + (pole_d @ n) * n)
        col.append(p + g * .009)  # plus près, le liseré du cartilage apparaît
    out['col_anatomique'] = courbe(o.suivre(o.projeter(col), .002, signe=-1), largeur=.005, hauteur=-.0007)

    # Tubercules : majeur = sommet latéral du massif osseux au-dessus de la diaphyse, mineur = saillie
    # antéro-médiale de part et d'autre du sillon intertuberculaire.
    t_bas_tete = float(t[tete].min())
    gt = o.extreme(os_ & (t > .90) & (t < .97), lat)
    t_gt = t_de(o, gt)
    out['tubercule_majeur'] = zone([(gt, .016)], hauteur=.0008, rugosite=.3)

    sil = arete(o, np.linspace(.74, .94, 11), 150, 30, signe=-1)
    # mineur : arête la plus saillante juste en dedans du sillon (le bord de la tête est plus en dedans encore)
    t_lm = .915
    lm = o.au_angle(t_lm, arete(o, [.90, .915, .93], sil(.915) - 22, 14, degre=0)(t_lm))
    out['tubercule_mineur'] = zone([(lm, .010)], hauteur=.0010, rugosite=.3)

    # Sillon intertuberculaire (tendon du chef long du biceps), du sommet entre les tubercules à la diaphyse.
    ts = np.linspace(.95, .72, 9)
    out['sillon_intertuberculaire'] = courbe(o.suivre(au([(ti, sil(min(ti, .94))) for ti in ts]), .003, signe=-1),
                                             largeur=.011, hauteur=-.0020)
    # Lèvres : crêtes qui bordent le sillon (latérale jusqu'à la tubérosité deltoïdienne, médiale plus courte).
    ll = arete(o, np.linspace(.62, .90, 11), sil(.8) + 32, 18)
    out['levre_laterale_sillon'] = courbe(o.suivre(au([(ti, ll(ti)) for ti in np.linspace(.91, .63, 8)]), .003),
                                          largeur=.013, hauteur=.0022)
    lmd = arete(o, np.linspace(.66, .88, 9), sil(.8) - 35, 15)
    out['levre_mediale_sillon'] = courbe(o.suivre(au([(ti, lmd(ti)) for ti in np.linspace(t_lm - .015, .70, 6)]), .003),
                                         largeur=.012, hauteur=.0020)

    # Trois fossettes du tubercule majeur (supra-épineux, infra-épineux, petit rond), étagées de haut en bas
    # et d'avant en arrière sur sa face supéro-postérieure.
    out['fossettes_tubercule_majeur'] = zone([
        (o.tir(gt + o.a * .06 - lat * .008 - o.post * .002, -o.a), .0055),
        (o.au_angle(t_gt + .005, -38), .0055),
        (o.au_angle(t_gt - .035, -32), .005)], hauteur=-.0007)

    # Col chirurgical : rétrécissement sous les tubercules.
    t_cc = min(t_bas_tete, t_lm, t_gt) - .035
    out['col_chirurgical'] = zone(anneau(o, t_cc, .007), hauteur=-.0004)

    # ---- Diaphyse ----
    # Tubérosité deltoïdienne : V ouvert en haut sur la face latérale ; branche antérieure dans le
    # prolongement de la lèvre latérale.
    out['tuberosite_deltoidienne'] = courbe(au([(.70, ll(.66) + 18), (.63, -138), (.545, -104), (.60, -82), (.68, -66)]),
                                            largeur=.013, hauteur=.0022, rugosite=.7)
    # Sillon du nerf radial : spirale de la face postérieure, du haut et du dedans vers le bas et le
    # dehors, derrière la tubérosité deltoïdienne, jusqu'au bord latéral.
    out['sillon_nerf_radial'] = courbe(o.suivre(au([(.69, 24), (.62, 2), (.55, -22), (.485, -40), (.425, -54)]), .004, signe=-1),
                                       largeur=.013, hauteur=-.0014)
    # Bords et crêtes supracondylaires (arêtes du maillage suivies coupe par coupe).
    bl = arete(o, np.linspace(.12, .44, 12), -70, 30)
    bm = arete(o, np.linspace(.12, .72, 14), 108, 20)
    out['bord_lateral_humerus'] = courbe(o.suivre(au([(ti, bl(ti)) for ti in np.linspace(.43, .27, 6)]), .003),
                                         largeur=.009, hauteur=.0013)
    out['bord_medial_humerus'] = courbe(o.suivre(au([(ti, bm(ti)) for ti in np.linspace(.71, .27, 9)]), .003),
                                        largeur=.009, hauteur=.0013)
    rug_c = o.au_angle(.57, bm(.57) + 14)
    out['rugosite_coracoidienne'] = courbe([o.au_angle(.615, bm(.615) + 14), rug_c, o.au_angle(.525, bm(.525) + 14)],
                                           largeur=.009, hauteur=.0009, rugosite=.6)

    # ---- Extrémité distale ----
    em = o.extreme(os_ & (t < .14), o.med)
    el = o.extreme(os_ & (t < .14), lat)
    t_em, t_el = t_de(o, em), t_de(o, el)
    out['epicondyle_medial'] = zone([(em - o.S.projeter(em[None])[2][0] * .003, .011)], hauteur=.0012, rugosite=.3)
    out['epicondyle_lateral'] = zone([(el - o.S.projeter(el[None])[2][0] * .002, .009)], hauteur=.0009, rugosite=.3)
    out['crete_supracondylaire_laterale'] = courbe(o.suivre(au([(ti, bl(ti)) for ti in np.linspace(.30, t_el + .035, 7)]) + [el + o.a * .012], .003),
                                                   largeur=.013, hauteur=.0022)
    out['crete_supracondylaire_mediale'] = courbe(o.suivre(au([(ti, bm(ti)) for ti in np.linspace(.30, t_em + .04, 7)]) + [em + o.a * .014], .003),
                                                  largeur=.013, hauteur=.0022)
    # Sillon du nerf ulnaire : derrière l'épicondyle médial, vertical.
    sn = [o.tir(em + o.a * dz - o.med * .009 + o.post * .06, -o.post) for dz in (.008, .002, -.004, -.010)]
    out['sillon_nerf_ulnaire'] = courbe(o.suivre(sn, .004, signe=-1), largeur=.007, hauteur=-.0015)

    # Condyle : îlots de cartilage distaux, capitulum (latéral) et trochlée (médiale).
    il = ilots(o, cart & (t < .2))[:2]
    capit, troch = sorted(il, key=lambda m: -(P[m] @ lat).mean())
    out['capitulum'] = zone(couvrir(o, capit, 2), hauteur=0)
    out['trochlee_humerus'] = zone(couvrir(o, troch, 2), hauteur=0)
    out['condyle_humerus'] = zone(couvrir(o, capit | troch, 3), hauteur=0)
    # Sillon capitulo-trochléaire : milieu de la bande d'os entre les deux îlots, de l'avant vers le bas.
    from scipy.spatial import cKDTree
    bc, bt = P[capit], P[troch]
    d, j = cKDTree(bt).query(bc)
    pr = (bc[d < .007] + bt[j[d < .007]]) / 2
    axe_t = geo.unit(np.cross(o.a, o.post))  # axe transversal du condyle
    cc = pr.mean(0)
    phi = np.degrees(np.arctan2((pr - cc) @ (-o.post), (pr - cc) @ (-o.a)))
    o_ = np.argsort(phi)
    pr = pr[o_]
    sel = np.linspace(0, len(pr) - 1, 6).astype(int)
    out['sillon_capitulo_trochleaire'] = courbe(o.projeter(pr[sel]), largeur=.004, hauteur=-.0006)

    # Fosses coronoïde (devant) et olécrânienne (derrière) : creux les plus marqués au-dessus de la trochlée.
    cav = geo.cavite(P, o.S.vn, .008)
    mt = (P[troch] @ lat).mean()
    pos = (P - o.c0) @ o.post
    haut_c = float(t[capit | troch].max())

    def creux_de(m):
        i = np.flatnonzero(m)
        return P[i[cav[i].argmax()]]
    zt = os_ & (t > haut_c - .04) & (t < haut_c + .07)
    f_cor = creux_de(zt & (pos < 0) & (np.abs(P @ lat - mt) < .008))
    f_ole = creux_de(os_ & (t > haut_c - .05) & (t < haut_c + .07) & (pos > 0) & (np.abs(P @ lat - mt) < .010))
    out['fosse_coronoide'] = zone([(f_cor, .008)], hauteur=-.0018)
    # Fosse radiale : 8 × 6 mm, face antérieure, juste au-dessus du bord haut du capitulum.
    mc = (P[capit] @ lat).mean()
    ca = np.flatnonzero(capit & (pos < 0) & (np.abs(P @ lat - mc) < .004))
    hc = P[ca[t[ca].argmax()]]
    f_rad = [o.tir(hc + o.a * .006 + lat * (mc - hc @ lat + dx) - o.post * .06, o.post) for dx in (-.001, .001)]
    out['fosse_radiale'] = zone([(f, .003) for f in f_rad], hauteur=-.0010)
    out['fosse_olecranienne'] = zone([(f_ole, .011), (f_ole + o.a * .006, .009)], hauteur=-.0026)
    return out
