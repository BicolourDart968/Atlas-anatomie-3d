"""Fémur : ligne âpre et ses lèvres, trochanters, lignes et crêtes de l'extrémité proximale, épicondyles,
lignes supracondylaires, fosse intercondylaire, surface poplitée, surfaces articulaires (sélection)."""
import numpy as np

import geo
from osmod import Os, courbe, zone


def placer(js, b):
    o = Os(js, b, 'Femur.l').axe_diaphyse()
    t, P = o.t, o.P
    os_ = ~o.cartilage()
    out = {}

    # Ligne âpre : sur chaque coupe de 0,30 à 0,70, la crête postérieure = maximum local du rayon
    # près de la direction postérieure ; l'angle est lissé (polynôme de degré 2) pour un tracé droit.
    ts = np.linspace(.28, .72, 23)
    th = []
    for ti in ts:
        g, rg = o.rayon_angle(ti, 1.0)
        rs = np.convolve(np.r_[rg[-4:], rg, rg[:4]], np.ones(9) / 9, 'valid')
        m = np.abs(g) <= 40
        th.append(g[m][rs[m].argmax()])
    fit = np.polyfit(ts, th, 2)
    theta = lambda ti: float(np.polyval(fit, ti))
    rayon = lambda ti: float(np.linalg.norm((o.au_angle(ti, theta(ti)) - o.centre(ti)) - ((o.au_angle(ti, theta(ti)) - o.centre(ti)) @ o.a) * o.a))
    # Une seule crête saillante (11 mm de large, 2,5 mm de haut au tiers moyen) ; ses bouts s'abaissent sur
    # 5 cm (tronçons qui se recouvrent) pour finir sans marche ; les lèvres n'en marquent que les bords et
    # l'interstice n'est qu'un léger sillon ; elles ne se séparent nettement qu'aux deux extrémités.
    def crete_ap(t0, t1, h):
        return dict(courbe([o.au_angle(ti, theta(ti)) for ti in np.linspace(t0, t1, 7)]), hauteur=h)
    out['ligne_apre'] = dict(elements=[crete_ap(.26, .40, .0012), crete_ap(.36, .64, .0025), crete_ap(.60, .72, .0012)],
                             largeur=.011, hauteur=.0025)
    out['interstice_ligne_apre'] = courbe([o.au_angle(ti, theta(ti)) for ti in np.linspace(.36, .64, 7)],
                                          largeur=.007, hauteur=-.0004)  # large : reste cliquable sur la crête cuite
    # lèvres : écart de 6 mm au milieu, 16 mm aux extrémités ; trois tronçons qui se recouvrent sur la
    # longueur de leurs fondus (somme constante), plus marqués aux extrémités
    ecart = lambda ti: .006 + .010 * ((ti - .5) / .21) ** 2
    dth = lambda ti: np.degrees(ecart(ti) / 2 / rayon(ti))
    def levre(sgn):
        el = []
        for t0, t1, h, w in ((.29, .42, .001, .005), (.40, .60, .0005, .004), (.58, .72, .001, .005)):
            # en haut, la lèvre médiale rejoint la ligne spirale (bord médial) au lieu de filer vers le milieu
            ang = lambda ti: (theta(ti) + sgn * dth(ti) if sgn < 0 or ti <= .64 else
                              np.interp(ti, [.64, .72], [theta(.64) + dth(.64), theta(.66) + dth(.66) + 30]))
            pts = [o.au_angle(ti, ang(ti)) for ti in np.linspace(t0, t1, 6)]
            el.append(dict(courbe(pts), hauteur=h, largeur=w))
        return dict(elements=el, largeur=.005, hauteur=.001)
    out['levre_mediale'] = levre(1)
    out['levre_laterale'] = levre(-1)

    # Extrémité proximale : petit et grand trochanters, tête.
    hautes = os_ & (t > .72) & (t < .88)
    lt = o.extreme(hautes, geo.unit(o.post + o.med))
    t_lt = float(((lt - o.c0) @ o.a - o.smin) / o.L)
    th_lt = float(np.degrees(np.arctan2((lt - o.centre(t_lt)) @ o.med, (lt - o.centre(t_lt)) @ o.post)))
    cart = o.cartilage()
    tete = P[cart & (t > .8)]
    A = np.c_[2 * tete, np.ones(len(tete))]
    sol = np.linalg.lstsq(A, (tete ** 2).sum(1), rcond=None)[0]
    C, R = sol[:3], float(np.sqrt(sol[3] + sol[:3] @ sol[:3]))
    lat = -o.med
    gt_m = os_ & (t > .84) & ((P - o.c0) @ lat > ((C - o.c0) @ lat) + .035)
    gt_c = P[gt_m].mean(0)
    gt_post = o.extreme(gt_m & (t > .88), geo.unit(o.post + .3 * o.a))
    gt_ant = o.extreme(gt_m & (t > .86), geo.unit(-o.post + .3 * o.a))
    out['petit_trochanter'] = zone([(lt - o.S.projeter(lt[None])[2][0] * .006, .012)], hauteur=0, rugosite=.4)
    out['grand_trochanter'] = zone([(gt_c, .024)], hauteur=0, rugosite=.3)
    out['tete_femur'] = zone([(C, R)], hauteur=0)
    # col : axe de la tête vers la diaphyse (zone de sélection, pas de relief)
    out['col_femur'] = courbe([C + (o.centre(t_lt + .06) - C) * f for f in (.45, .7, .95)], largeur=.032, hauteur=0,
                              selection_seule=True)
    # fovéa : sur la tête, à l'opposé du col, un peu en arrière et en bas
    # depuis le pôle de la surface articulaire, un peu en bas et en arrière
    pole = geo.unit(tete.mean(0) - C)
    dfo = geo.unit(pole - .3 * o.a + .3 * o.post)
    fo = o.tir(C + dfo * .08, -dfo)
    out['fovea_capitis'] = zone([(fo, .005)], hauteur=-.0012, cartilage=True)

    # Tubérosité glutéale : crête postéro-latérale de 0,64 jusque sous le grand trochanter.
    tg_t = np.linspace(.64, .83, 8)
    tg_th = []
    for ti in tg_t:
        g, rg = o.rayon_angle(ti, 1.0)
        rs = np.convolve(np.r_[rg[-4:], rg, rg[:4]], np.ones(9) / 9, 'valid')
        lo = theta(min(ti, .7)) - 8 - (ti - .64) / .19 * 60
        m = (g >= lo - 15) & (g <= min(lo + 15, theta(.7)))
        tg_th.append(g[m][rs[m].argmax()])
    f2 = np.polyfit(tg_t, tg_th, 2)
    # éminence allongée de 50 × 10 mm, saillie de 2 mm
    out['tuberosite_gluteale'] = courbe([o.au_angle(ti, np.polyval(f2, ti)) for ti in np.linspace(.665, .78, 7)],
                                        largeur=.010, hauteur=.002, rugosite=.8)
    # Ligne pectinée : du haut de la ligne âpre vers la base du petit trochanter.
    tp = np.linspace(.66, t_lt - .035, 6)
    thp = np.interp(tp, [.66, t_lt - .035], [theta(.66) + dth(.66) * .5, th_lt - 12])
    out['ligne_pectinee'] = courbe(o.suivre([o.au_angle(a_, b_) for a_, b_ in zip(tp, thp)], .003),
                                   largeur=.005, hauteur=.0011)
    # Crête médiale (ligne spirale) : de la lèvre médiale, sous le petit trochanter, vers l'avant.
    tsp = [.66, .70, .735, t_lt - .035, t_lt - .02, t_lt - .005]
    thsp = [theta(.66) + dth(.66) + 4, 40, 75, 105, 135, 160]
    spir = [o.au_angle(a_, b_) for a_, b_ in zip(tsp, thsp)]
    out['crete_mediale_spirale'] = courbe(spir, largeur=.005, hauteur=.0011)
    # Ligne intertrochantérique : du tubercule antéro-supérieur du grand trochanter au bout de la spirale.
    lit = [gt_ant + (spir[-1] - gt_ant) * f for f in np.linspace(0, 1, 6)]
    lit = [o.tir(p - o.post * .06, o.post) for p in lit]
    out['ligne_intertrochanterique'] = courbe(o.suivre(lit, .005), largeur=.005, hauteur=.001)
    # Crête intertrochantérique : de l'angle postéro-supérieur du grand trochanter au petit trochanter.
    cit = [gt_post + (lt - gt_post) * f for f in np.linspace(.15, .8, 7)]  # s'arrête avant le petit trochanter
    cit = [o.tir(p + o.post * .06, -o.post) for p in cit]
    cit = o.suivre(cit, .006)
    # tubercule carré : renflement au tiers supérieur de la crête
    out['crete_intertrochanterique'] = dict(elements=[courbe(cit), zone([(cit[2], .007)], hauteur=.0012)],
                                            largeur=.012, hauteur=.0035)
    # Fosse trochantérique : creux le plus marqué de la face médiale du grand trochanter.
    cav = geo.cavite(P, o.S.vn, .008)
    fm = os_ & (t > .86) & ((P - o.c0) @ lat > ((C - o.c0) @ lat) + .02) & ((P - gt_c) @ o.post > -.01)
    i = np.flatnonzero(fm)
    ft = P[i[cav[i].argmax()]]
    out['fosse_trochanterique'] = zone([(ft, .011)], hauteur=-.0026)

    # Extrémité distale.
    epi_m = o.extreme(os_ & (t < .14), o.med)
    epi_l = o.extreme(os_ & (t < .14), lat)
    out['epicondyle_medial_femur'] = zone([(epi_m, .011)], hauteur=.0012)
    out['epicondyle_lateral_femur'] = zone([(epi_l, .009)], hauteur=.0012)
    t_em = float(((epi_m - o.c0) @ o.a - o.smin) / o.L)
    tad = o.extreme(os_ & (t > t_em + .025) & (t < t_em + .06), geo.unit(o.med + .35 * o.post))
    out['tubercule_adducteur'] = zone([(tad, .007)], hauteur=.0018)
    # Lignes supracondylaires : arêtes postéro-médiale et postéro-latérale de la diaphyse distale
    # (maxima locaux du rayon), depuis le bas des lèvres.
    t_ad = float(((tad - o.c0) @ o.a - o.smin) / o.L)
    t_el = float(((epi_l - o.c0) @ o.a - o.smin) / o.L)
    sc = {}
    for nom, sgn, tbas in (('mediale', 1, t_ad + .015), ('laterale', -1, t_el + .02)):
        tt = np.linspace(tbas, .31, 9)
        thv = []
        for ti in tt:
            g, rg = o.rayon_angle(ti, 1.0)
            rs = np.convolve(np.r_[rg[-4:], rg, rg[:4]], np.ones(9) / 9, 'valid')
            m = (sgn * g > 5) & (sgn * g < 85)
            thv.append(g[m][rs[m].argmax()])
        f3 = np.polyfit(tt, thv, 2)
        th_haut = theta(.31) + sgn * dth(.31)
        pts = [o.au_angle(ti, np.polyval(f3, ti) if ti < .25 else np.interp(ti, [.25, .31], [np.polyval(f3, .25), th_haut]))
               for ti in np.linspace(tbas, .31, 9)]
        sc[nom] = pts
    med_ = [tad + (sc['mediale'][0] - tad) * .25] + sc['mediale']
    t_med = [((p - o.c0) @ o.a - o.smin) / o.L for p in med_]
    hiatus = .215  # hiatus de l'adducteur : la ligne médiale s'y efface
    bas = [p for p, ti in zip(med_, t_med) if ti < hiatus - .01]
    haut = [p for p, ti in zip(med_, t_med) if ti > hiatus + .02]
    out['ligne_supracondylaire_mediale'] = dict(elements=[courbe(bas), courbe(haut)], largeur=.009, hauteur=.0012)
    out['ligne_supracondylaire_laterale'] = courbe(sc['laterale'], largeur=.009, hauteur=.0013)
    # Fosse intercondylaire : entre les condyles, en arrière et en bas (sommets d'os entre les deux cartilages).
    cb = cart & (t < .15)
    trochlee = cb & ((P - o.c0) @ o.post < -.005) & (t > .04)
    condyles = cb & ~trochlee
    mm = (P - o.c0) @ o.med
    m_mid = float(np.median(mm[condyles]))
    cm = condyles & (mm > m_mid)
    cl = condyles & (mm <= m_mid)
    m_in_m = np.percentile(mm[cm], 5)
    m_in_l = np.percentile(mm[cl], 95)
    m_n = (m_in_m + m_in_l) / 2
    t_haut_fosse = float(np.percentile(t[condyles & ((P - o.c0) @ o.post > 0)], 90))
    f_pts = []
    for ti in (t_haut_fosse - .012, t_haut_fosse - .035):
        c = o.centre(ti) + o.med * (m_n - (o.centre(ti) - o.c0) @ o.med)
        f_pts.append(o.tir(c + o.post * .08, -o.post))
    out['fosse_intercondylaire'] = zone([(f_pts[0], .008), (f_pts[1], .009)], hauteur=-.0016)
    li = []
    for dm in (-.011, 0, .011):
        ti = t_haut_fosse + .004
        c = o.centre(ti) + o.med * (m_n + dm - (o.centre(ti) - o.c0) @ o.med)
        li.append(o.tir(c + o.post * .08, -o.post))
    out['ligne_intercondylaire'] = courbe(o.suivre(li, .004), largeur=.005, hauteur=.0009)
    # Surface poplitée : entre les lignes supracondylaires, au-dessus de la ligne intercondylaire.
    # couvre tout le triangle : grille de sphères de 6 mm entre les deux lignes
    sp = []
    a_ = np.array(sc['mediale']); b_ = np.array(sc['laterale'])
    ta_ = ((a_ - o.c0) @ o.a - o.smin) / o.L; tb_ = ((b_ - o.c0) @ o.a - o.smin) / o.L
    for ti in np.arange(t_haut_fosse + .02, .275, .012):
        pm = np.array([np.interp(ti, ta_, a_[:, k]) for k in range(3)])
        pl = np.array([np.interp(ti, tb_, b_[:, k]) for k in range(3)])
        nf = max(2, int(np.linalg.norm(pm - pl) / .007))
        for f in np.linspace(.12, .88, nf):
            sp.append((o.tir(pm + (pl - pm) * f + o.post * .06, -o.post), .006))
    out['surface_poplitee'] = zone(sp, hauteur=0)
    # Condyles, trochlée, gorge et versants : zones de sélection sur le cartilage.
    def spheres_de(m, n=2):
        q = P[m]
        tq = t[m]
        res = []
        for lo, hi in zip(np.linspace(tq.min(), tq.max(), n + 1)[:-1], np.linspace(tq.min(), tq.max(), n + 1)[1:]):
            s = q[(tq >= lo) & (tq <= hi)]
            if len(s):
                res.append((s.mean(0), max(.008, float(np.percentile(np.linalg.norm(s - s.mean(0), axis=1), 80)))))
        return res
    out['condyle_medial_femur'] = zone(spheres_de(cm & ((P - o.c0) @ o.post > -.01)), hauteur=0)
    out['condyle_lateral_femur'] = zone(spheres_de(cl & ((P - o.c0) @ o.post > -.01)), hauteur=0)
    out['trochlee_femur'] = zone(spheres_de(trochlee, 1), hauteur=0)
    # gorge : point le plus postérieur (le plus enfoncé) du profil antérieur de chaque coupe
    tq = t[trochlee]
    gg = []
    for ti in np.linspace(np.percentile(tq, 15), np.percentile(tq, 92), 5):
        q, ang, r = o.coupe(ti)
        ant = q[np.abs(ang) > 120]
        if len(ant) < 4:
            continue
        mq = (ant - o.c0) @ o.med
        sel = (mq > np.percentile(mq, 25)) & (mq < np.percentile(mq, 75))
        gg.append(ant[sel][((ant[sel] - o.c0) @ o.post).argmax()])
    out['gorge_trochlee'] = courbe(o.suivre(gg, .006, signe=-1), largeur=.006, hauteur=0)
    g_m = np.mean([(p - o.c0) @ o.med for p in gg])
    v_m = trochlee & (mm > g_m + .006)
    v_l = trochlee & (mm < g_m - .006)
    out['versants_trochlee'] = zone(spheres_de(v_l, 1) + spheres_de(v_m, 1), hauteur=0)
    return out
