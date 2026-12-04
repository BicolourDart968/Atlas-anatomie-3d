"""Os coxal : crête iliaque et épines, lignes et surfaces glutéales, acétabulum, foramen obturé, pubis,
ischium, échancrures sciatiques ; face médiale (fosse iliaque, ligne arquée, surface auriculaire).

Repère du nœud gauche : x vers le dehors (face glutéale), z vers l'avant, y vers le haut. Les lignes de
la face glutéale sont tracées dans le plan (z, y) puis tirées depuis le dehors ; celles de la face
médiale, depuis le dedans. Positions relatives aux repères calculés sur le maillage (épines, cotyle)."""
import numpy as np

import geo
from osmod import Os, courbe, zone

DEHORS = np.array([1., 0, 0])
DEDANS = np.array([-1., 0, 0])


def placer(js, b):
    o = Os(js, b, 'Hip bone.l')
    P = o.P
    car = o.cartilage()
    ilium, pubis, ischium = o.prim == 1, o.prim == 0, o.prim == 2
    y_, z_ = P[:, 1], P[:, 2]
    out = {}

    def lat(z, y):
        return o.tir(np.array([0, y, z]) + DEHORS * .3, -DEHORS)

    def med(z, y):
        return o.tir(np.array([0, y, z]) + DEDANS * .3, -DEDANS)

    def lignes(zy, cote=lat):
        return [cote(z, y) for z, y in zy]

    def boules(zy, r, cote=lat):
        return [(cote(z, y), r) for z, y in zy]

    # ---- repères ----
    eias = o.extreme(y_ > .92, geo.unit(np.array([0, .3, 1.])))
    eips = o.extreme(y_ > .935, geo.unit(np.array([0, .2, -1.])))
    eiai = o.extreme((y_ > .895) & (y_ < .91), np.array([0, 0, 1.]))
    # EIPI : angle du bord postérieur au-dessus du toit de la grande échancrure
    eipi = o.extreme((y_ > .915) & (y_ < .921), np.array([0, 0, -1.]))
    epine = o.extreme((y_ > .858) & (y_ < .874), np.array([0, 0, -1.]))

    # ---- crête iliaque : sommet de chaque coupe frontale, de l'EIAS à l'EIPS ----
    crete = [eias]
    for z in np.linspace(eias[2] - .012, eips[2] + .01, 11):
        q = o.coupe_plan([0, 0, z], [0, 0, 1])
        crete.append(q[q[:, 1].argmax()])
    crete.append(eips)
    crete = np.array(crete)
    crete[1:-1] = o.projeter((crete[:-2] + 2 * crete[1:-1] + crete[2:]) / 4)
    out['crete_iliaque'] = courbe(crete, largeur=.013, hauteur=.002)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(crete, axis=0), axis=1))]

    def sur_crete(d):  # point de la crête à la distance d de l'EIAS (d < 0 : depuis l'EIPS)
        d = d if d >= 0 else s[-1] + d
        return np.array([np.interp(d, s, crete[:, k]) for k in range(3)])

    def crete_z(z):  # point de la crête au niveau z (de l'avant vers l'arrière)
        return np.array([np.interp(-z, -crete[:, 2], crete[:, k]) for k in range(3)])

    # tubercule glutéal : saillie de 15 × 8 mm sur la lèvre externe, 5 cm derrière l'EIAS
    # posé sur la face externe, hors de la bande de la crête (sinon les deux reliefs se replient)
    tub = [o.tir(crete_z(eias[2] - .05 + dz) + np.array([.03, -.012, 0]), -DEHORS) for dz in (.0075, 0, -.0075)]
    out['tubercule_gluteal'] = courbe(tub, largeur=.008, hauteur=.0015, rugosite=.3)
    out['eias'] = zone([(eias, .008)], hauteur=.0015)
    out['eips'] = zone([(eips, .008)], hauteur=.0015)
    out['eiai'] = zone([(eiai, .008)], hauteur=.0015)
    out['eipi'] = zone([(eipi, .006)], hauteur=.001)

    # ---- face glutéale ----
    a0, p0 = crete_z(eias[2] - .04), sur_crete(-.05)
    # antérieure : arc convexe en haut et en arrière, de la crête (4 cm derrière l'EIAS) au haut de la
    # grande échancrure ; flèche de 12 mm sur la corde
    A, B = np.array([a0[2], a0[1] - .007]), np.array([-.040, .921])
    nub = geo.unit(np.array([-(B - A)[1], (B - A)[0]]))
    nub = nub if nub[1] > 0 else -nub  # côté haut et arrière
    ant = [tuple(A + (B - A) * t + nub * .012 * np.sin(np.pi * t)) for t in np.linspace(0, 1, 8)]
    post = [(p0[2], p0[1] - .007), (-.061, .971), (-.061, .957), (-.060, .943), (-.058, .931), (-.055, .922)]
    # inférieure : arc au-dessus du sourcil du cotyle, de derrière l'EIAI vers l'échancrure
    inf = [(eiai[2] - .008, eiai[1] - .004), (.010, .903), (-.002, .906), (-.014, .907), (-.024, .908),
           (-.029, .910)]
    # lignes mousses et rugueuses (réf. photo 2) : l'antérieure la plus marquée, l'inférieure la plus discrète
    for k, zy, l, h in (('anterieure', ant, .006, .0019), ('posterieure', post, .006, .0017),
                        ('inferieure', inf, .005, .0012)):
        out['ligne_gluteale_' + k] = courbe(o.drape(lignes(zy), DEHORS, .008), largeur=l, hauteur=h, rugosite=.4)

    # surfaces : petit fessier (antérieure), moyen fessier (moyenne), grand fessier (postérieure), couvertes
    # en entier entre leurs lignes ; « surface glutéale » seule : bande sous la ligne inférieure
    def cote_de(zy, poly):  # signe du côté de la polyligne (z, y), segment le plus proche
        a, b = poly[:-1], poly[1:]
        t = np.clip(((zy - a) * (b - a)).sum(1) / ((b - a) ** 2).sum(1), 0, 1)
        i = np.linalg.norm(a + (b - a) * t[:, None] - zy, axis=1).argmin()
        d = b[i] - a[i]
        return np.sign(d[0] * (zy[1] - a[i][1]) - d[1] * (zy[0] - a[i][0]))
    zy_l = {k: np.array(out['ligne_gluteale_' + k]['points'])[:, [2, 1]] for k in ('anterieure', 'posterieure', 'inferieure')}
    ref = {'anterieure': cote_de(np.array([-.040, .975]), zy_l['anterieure']),  # côté moyen
           'posterieure': cote_de(np.array([-.073, .965]), zy_l['posterieure']),  # côté postérieur
           'inferieure': cote_de(np.array([.0, .935]), zy_l['inferieure'])}  # au-dessus
    lignes_pts = np.vstack([geo.catmull_rom(out['ligne_gluteale_' + k]['points'], .002) for k in zy_l])
    surf = {'anterieure': [], 'moyenne': [], 'posterieure': [], '': []}
    for z in np.arange(-.095, .07, .007):
        cz = crete_z(z)
        for y in np.arange(.885, cz[1] - .006, .007):
            q = o.S.rayons(np.array([.3, y, z]), -DEHORS)[0]
            if not np.isfinite(q):
                continue
            p = np.array([.3 - q, y, z])
            n = o.S.projeter(p[None])[2][0]
            if n[0] < .35 or np.linalg.norm(lignes_pts - p, axis=1).min() < .004:
                continue  # hors de la face glutéale, ou sur une ligne
            zy = np.array([z, y])
            if cote_de(zy, zy_l['inferieure']) != ref['inferieure']:
                k = ''
            elif cote_de(zy, zy_l['posterieure']) == ref['posterieure']:
                k = 'posterieure'
            elif cote_de(zy, zy_l['anterieure']) == ref['anterieure']:
                k = 'moyenne'
            else:
                k = 'anterieure'
            surf[k].append((p, .006))
    for k, sph in surf.items():
        out['surface_gluteale' + ('_' + k if k else '')] = zone(sph, hauteur=0)

    # ---- acétabulum : sphère ajustée sur le faciès lunata ----
    lun = car & (y_ < .905) & (P[:, 0] > .06)
    q = P[lun]
    sol = np.linalg.lstsq(np.c_[2 * q, np.ones(len(q))], (q ** 2).sum(1), rcond=None)[0]
    C, R = sol[:3], float(np.sqrt(sol[3] + sol[:3] @ sol[:3]))
    u = geo.unit(C - q.mean(0))  # ouverture
    out['acetabulum'] = zone([(C + u * .012, R + .002)], hauteur=0)
    # faciès lunata : groupes de sommets du cartilage, par secteur angulaire autour de l'axe
    e1 = geo.unit(np.cross(u, [0, 0, 1.]))
    e2 = np.cross(u, e1)
    ang = np.degrees(np.arctan2((q - C) @ e2, (q - C) @ e1))
    lu = []
    for a in np.arange(-180, 180, 45):
        m = (ang >= a) & (ang < a + 45)
        if m.sum() >= 3:
            lu.append((q[m].mean(0) + u * .003, .007))
    out['facies_lunata'] = zone(lu, hauteur=0)
    # incisure : plus grand secteur sans cartilage autour de l'axe (entre les deux cornes)
    sa = np.sort(ang)
    gaps = np.diff(np.r_[sa, sa[0] + 360])
    k = gaps.argmax()
    av = sa[k] + gaps[k] / 2
    demi = gaps[k] / 2
    # fosse acétabulaire : os non articulaire du fond
    fond = ~car & (np.abs(np.linalg.norm(P - C, axis=1) - R) < .006) & ((P - C) @ u < .006)
    prof = (P[fond] - C) @ u
    cf = o.projeter(P[fond][prof < np.percentile(prof, 40)].mean(0)[None])[0]  # partie la plus profonde
    out['fosse_acetabulaire'] = zone([(cf, .009)], hauteur=-.0012, rugosite=.4)
    # bord : par secteur, sommet du cartilage le plus avancé vers l'ouverture (bord du faciès lunata),
    # repoussé de 4 mm vers le dehors pour rester hors du cartilage ; l'incisure (sans cartilage) est sautée
    bord = []
    for a in av + np.linspace(demi + 8, 360 - demi - 8, 16):
        r_ = np.cos(np.radians(a)) * e1 + np.sin(np.radians(a)) * e2
        d_ang = (ang - a + 180) % 360 - 180
        m = np.abs(d_ang) < 14
        if not m.any():
            continue
        p = q[m][((q[m] - C) @ u).argmax()]
        bord.append(p + r_ * .004)
    out['bord_acetabulaire'] = courbe(o.projeter(np.array(bord)), largeur=.009, hauteur=.0018)
    # incisure : entre les extrémités des deux cornes
    inc = o.projeter(((bord[0] + bord[-1]) / 2)[None])[0]
    out['incisure_acetabulaire'] = zone([(inc, .009)], hauteur=0)

    # ---- foramen obturé, pubis ----
    fo = np.array([.045, .828, .0059])
    jante = (pubis | ischium) & (np.hypot(y_ - fo[1], z_ - fo[2]) < .034)
    fo[0] = P[jante, 0].mean()
    # centre du trou : centroïde des rayons latéraux qui passent sans toucher l'os
    gy, gz = np.meshgrid(np.arange(.819, .853, .002), np.arange(-.028, .017, .002))
    q = np.stack([np.full(gy.size, .3), gy.ravel(), gz.ravel()], 1)
    libre = ~np.isfinite(o.S.rayons(q, np.tile(-DEHORS, (len(q), 1))))
    fc = np.array([fo[0], *q[libre, 1:].mean(0)])
    # sélection par le pourtour : dans chaque direction, premier rayon latéral qui touche l'os
    tour = []
    for th in np.radians(np.arange(0, 360, 20)):
        for r in np.arange(.002, .04, .001):
            q = np.array([.3, fc[1] + r * np.sin(th), fc[2] + r * np.cos(th)])
            s = o.S.rayons(q, -DEHORS)[0]
            if np.isfinite(s):
                tour.append(q - DEHORS * s)
                break
    out['foramen_obture'] = dict(elements=[zone([(fc, .018)]), courbe(tour + tour[:1], selection_seule=True)],
                                 largeur=.008, hauteur=0)
    sym = car & (P[:, 0] < .03)
    cs = P[sym].mean(0)
    dr = geo.unit(cs - C)  # direction de la branche supérieure
    # sillon obturateur : bord supérieur du trou, sous la branche supérieure, de dehors en dedans ;
    # trou repéré par les rayons latéraux qui ne touchent pas l'os
    sil = []
    for z in (.0, .006, .012, .018):
        ys = [y for y in np.arange(.81, .86, .001)
              if not np.isfinite(o.S.rayons(np.array([.3, y, z]), -DEHORS)[0]) and y > fo[1]]
        if not ys:
            continue
        yt = max(ys)
        m = (pubis | ischium) & (np.abs(z_ - z) < .004) & (np.abs(y_ - yt - .002) < .004)
        sil.append(P[m][P[m][:, 1].argmin()])
    sillon = o.projeter(np.array(sil))
    out['canal_obturateur'] = courbe(sillon, largeur=.006, hauteur=-.0009)
    out['surface_symphysaire'] = zone([(cs, .010)], hauteur=0)
    out['corps_pubis'] = zone([(o.projeter((cs + np.array([.012, .002, -.004]))[None])[0], .014)], hauteur=0)
    tp = o.extreme(pubis & ~car & (P[:, 0] > .024) & (P[:, 0] < .036), geo.unit(np.array([0, .6, 1.])))
    out['tubercule_pubien'] = zone([(tp, .006)], hauteur=.0022)
    # éminence ilio-pubienne : sur la jonction ilium-pubis, face antéro-supérieure
    from scipy.spatial import cKDTree
    d, _ = cKDTree(P[pubis]).query(P[ilium])
    jip = P[ilium][d < 1e-4].mean(0)
    de = geo.unit(np.array([0, 1, .7]))
    em = o.tir(jip + de * .05, -de)
    out['eminence_ilio_pubienne'] = zone([(em, .009)], hauteur=.0012)

    # ---- face médiale ----
    aur = car & (y_ > .905) & ~lun
    qa = P[aur]
    ai = qa[(qa @ geo.unit(np.array([0, -1, 1.]))).argmax()]  # extrémité antéro-inférieure
    # ligne arquée puis pecten : du bout de la surface auriculaire à l'éminence, puis au tubercule pubien
    dd = geo.unit(np.array([-1, .5, 0]))
    arc = [ai + (em - ai) * f for f in np.linspace(.08, 1, 6)]
    arc = o.suivre(o.drape(arc, dd, .008), .006)
    out['ligne_arquee'] = courbe(arc, largeur=.007, hauteur=.0015)
    dp = geo.unit(np.array([-.4, 1, -.3]))
    pec = []
    for f in np.linspace(0, 1, 6)[1:-1]:
        c0 = arc[-1] + (tp - arc[-1]) * f
        qq = o.coupe_plan(c0, geo.unit(tp - arc[-1]))
        qq = qq[np.linalg.norm(qq - c0, axis=1) < .02]
        pec.append(qq[(qq @ dp).argmax()])
    pec = o.suivre(np.array([arc[-1]] + pec + [tp]), .003)
    # crête fine ; un tracé de sélection plus large la fait passer avant la branche supérieure au clic
    # (il s'arrête avant le tubercule pubien, qui garde son clic)
    out['pecten'] = dict(elements=[courbe(pec[:-1]), courbe(pec[:-2], largeur=.014, hauteur=0, selection_seule=True)],
                         largeur=.006, hauteur=.0015)
    out['fosse_iliaque'] = zone(boules([(.015, .960), (-.005, .975), (.030, .945), (.000, .940), (.035, .972)], .016,
                                       med), hauteur=0)
    out['surface_quadrilatere'] = zone(boules([(-.015, .888), (-.022, .874), (-.003, .878)], .013, med), hauteur=0)
    out['tuberosite_iliaque'] = zone(boules([(-.072, .955), (-.063, .970)], .011, med), hauteur=.0012, rugosite=.7)
    ang_a = np.arctan2(qa[:, 1] - qa[:, 1].mean(), qa[:, 2] - qa[:, 2].mean())
    out['surface_auriculaire'] = zone([(o.projeter(qa[m].mean(0)[None])[0], .010)
                                       for m in (ang_a < -1, (ang_a >= -1) & (ang_a < 1.2), ang_a >= 1.2) if m.any()],
                                      hauteur=0)

    # ---- branches, ischium, échancrures ----
    def axe(pts_de_coupe):
        return [qq.mean(0) for qq in pts_de_coupe if len(qq)]
    bs = []
    for f in np.linspace(.45, .85, 5):  # commence hors de la cupule
        c0 = C + (cs - C) * f
        qq = o.coupe_plan(c0, dr)
        bs.append(qq[np.linalg.norm(qq - c0, axis=1) < .02])
    out['branche_superieure_pubis'] = courbe(axe(bs), largeur=.02, hauteur=0, selection_seule=True)
    bi = []
    for z in np.linspace(.03, -.022, 6):
        qq = o.coupe_plan([0, 0, z], [0, 0, 1])
        bi.append(qq[(qq[:, 1] < .818) & (qq[:, 1] > .79)])
    out['branche_ischio_pubienne'] = courbe(axe(bi), largeur=.018, hauteur=0, selection_seule=True)
    ti = o.extreme(ischium & (y_ < .84) & (z_ < -.035), geo.unit(np.array([0, -.6, -1.])))
    ti2 = o.extreme(ischium & (y_ > .825) & (y_ < .845) & (z_ < -.04), np.array([0, 0, -1.]))
    out['tuberosite_ischiatique'] = zone([(ti, .013), (ti2, .011)], hauteur=.0016, rugosite=.8)
    out['epine_sciatique'] = zone([(epine, .006)], hauteur=.0012)
    ge = []
    for y in (.884, .893, .902, .910):
        qq = o.coupe_plan([0, y, 0], [0, 1, 0])
        ge.append((qq[qq[:, 2].argmin()], .008))
    roof = ~car & (y_ > .912) & (y_ < .917) & (z_ < -.036) & (z_ > -.056)
    ge.append((P[roof].mean(0), .008))
    out['grande_echancrure'] = zone(ge, hauteur=0)
    qq = o.coupe_plan([0, .856, 0], [0, 1, 0])
    out['petite_echancrure'] = zone([(qq[qq[:, 2].argmin()], .007)], hauteur=0)
    return out
