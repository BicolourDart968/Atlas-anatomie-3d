"""Placement des reliefs d'un os : calcule les primitives (points de contrôle sur la surface) et les
écrit dans data/reliefs-geo.json.

    python outils/reliefs/placer.py --os femur

Chaque os a sa fonction de placement (PLACEURS) qui renvoie {cle: primitive}. Un relief marqué
"fige": true dans reliefs-geo.json (retouché à la main) n'est pas recalculé. Les profils par défaut
viennent de PROFILS selon le type ; une fonction de placement peut les préciser.
Le placement se fait sur le maillage détaillé (models), dans le repère monde du côté gauche."""
import argparse
import json
import os
import sys

import numpy as np

import geo
from osmod import Os, RACINE, cache_glb, fiche_os

SORTIE = os.path.join(RACINE, 'data', 'reliefs-geo.json')

# largeur (m, support total du profil), hauteur (m, + saillie, - creux), rugosité (0..1)
PROFILS = {
    'ligne': dict(largeur=.004, hauteur=.0007),
    'crete': dict(largeur=.010, hauteur=.0015),
    'sillon': dict(largeur=.003, hauteur=-.0005),
    'suture': dict(largeur=.002, hauteur=-.0003),
    'tubercule': dict(hauteur=.001),
    'tuberosite': dict(largeur=.012, hauteur=.0012, rugosite=.6),
    'epine': dict(hauteur=.0015),
    'processus': dict(hauteur=0),
    'fosse': dict(hauteur=-.001),
    'foramen': dict(hauteur=-.0015),
    'incisure': dict(hauteur=0),
    'surface_articulaire': dict(hauteur=0),
}


def r3(p):
    return [round(float(x), 5) for x in p]


def courbe(pts, **profil):
    return dict(forme='courbe', points=[r3(p) for p in pts], **profil)


def zone(spheres, **profil):
    return dict(forme='zone', spheres=[r3(c) + [round(float(r), 4)] for c, r in spheres], **profil)


# ---------------------------------------------------------------------------------------------
# Fémur
def placer_femur(js, b):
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
    tl = np.linspace(.30, .70, 9)
    out['ligne_apre'] = courbe([o.au_angle(ti, theta(ti)) for ti in tl], largeur=.016, hauteur=.002)
    out['interstice_ligne_apre'] = courbe([o.au_angle(ti, theta(ti)) for ti in np.linspace(.33, .67, 7)],
                                          largeur=.003, hauteur=-.00025)
    # lèvres : écart de 6 mm au milieu, 10 mm aux extrémités
    ecart = lambda ti: .007 + .004 * ((ti - .5) / .2) ** 2
    dth = lambda ti: np.degrees(ecart(ti) / 2 / rayon(ti))
    tl2 = np.linspace(.31, .69, 9)
    out['levre_mediale'] = courbe([o.au_angle(ti, theta(ti) + dth(ti)) for ti in tl2], largeur=.004, hauteur=.0006)
    out['levre_laterale'] = courbe([o.au_angle(ti, theta(ti) - dth(ti)) for ti in tl2], largeur=.004, hauteur=.0006)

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
    dcol = geo.unit(C - (gt_c + lt) / 2)
    dfo = geo.unit(dcol + .4 * o.post - .5 * o.a)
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
    out['tuberosite_gluteale'] = courbe([o.au_angle(ti, np.polyval(f2, ti)) for ti in np.linspace(.65, .83, 7)],
                                        largeur=.012, hauteur=.0012, rugosite=.6)
    # Ligne pectinée : du haut de la ligne âpre vers la base du petit trochanter.
    tp = np.linspace(.66, t_lt - .035, 6)
    thp = np.interp(tp, [.66, t_lt - .035], [theta(.66) + dth(.66) * .5, th_lt - 12])
    out['ligne_pectinee'] = courbe(o.suivre([o.au_angle(a_, b_) for a_, b_ in zip(tp, thp)], .003),
                                   largeur=.004, hauteur=.0007)
    # Crête médiale (ligne spirale) : de la lèvre médiale, sous le petit trochanter, vers l'avant.
    tsp = [.66, .70, .735, t_lt - .035, t_lt - .02, t_lt - .005]
    thsp = [theta(.66) + dth(.66) + 4, 40, 75, 105, 135, 160]
    spir = [o.au_angle(a_, b_) for a_, b_ in zip(tsp, thsp)]
    out['crete_mediale_spirale'] = courbe(spir, largeur=.004, hauteur=.0006)
    # Ligne intertrochantérique : du tubercule antéro-supérieur du grand trochanter au bout de la spirale.
    lit = [gt_ant + (spir[-1] - gt_ant) * f for f in np.linspace(0, 1, 6)]
    lit = [o.tir(p - o.post * .06, o.post) for p in lit]
    out['ligne_intertrochanterique'] = courbe(o.suivre(lit, .005), largeur=.004, hauteur=.0007)
    # Crête intertrochantérique : de l'angle postéro-supérieur du grand trochanter au petit trochanter.
    cit = [gt_post + (lt - gt_post) * f for f in np.linspace(0, .92, 7)]
    cit = [o.tir(p + o.post * .06, -o.post) for p in cit]
    out['crete_intertrochanterique'] = courbe(o.suivre(cit, .006), largeur=.008, hauteur=.0012)
    # Fosse trochantérique : creux le plus marqué de la face médiale du grand trochanter.
    cav = geo.cavite(P, o.S.vn, .008)
    fm = os_ & (t > .86) & ((P - o.c0) @ lat > ((C - o.c0) @ lat) + .02) & ((P - gt_c) @ o.post > -.01)
    i = np.flatnonzero(fm)
    ft = P[i[cav[i].argmax()]]
    out['fosse_trochanterique'] = zone([(ft, .007)], hauteur=-.0015)

    # Extrémité distale.
    epi_m = o.extreme(os_ & (t < .14), o.med)
    epi_l = o.extreme(os_ & (t < .14), lat)
    out['epicondyle_medial_femur'] = zone([(epi_m, .010)], hauteur=.0008)
    out['epicondyle_lateral_femur'] = zone([(epi_l, .008)], hauteur=.0008)
    t_em = float(((epi_m - o.c0) @ o.a - o.smin) / o.L)
    tad = o.extreme(os_ & (t > t_em + .025) & (t < t_em + .06), geo.unit(o.med + .35 * o.post))
    out['tubercule_adducteur'] = zone([(tad, .006)], hauteur=.0012)
    # Lignes supracondylaires : arêtes postéro-médiale et postéro-latérale de la diaphyse distale
    # (maxima locaux du rayon), depuis le bas des lèvres.
    t_ad = float(((tad - o.c0) @ o.a - o.smin) / o.L)
    t_el = float(((epi_l - o.c0) @ o.a - o.smin) / o.L)
    sc = {}
    for nom, sgn, tbas in (('mediale', 1, t_ad + .015), ('laterale', -1, t_el + .045)):
        tt = np.linspace(tbas, .32, 9)
        thv = []
        for ti in tt:
            g, rg = o.rayon_angle(ti, 1.0)
            rs = np.convolve(np.r_[rg[-4:], rg, rg[:4]], np.ones(9) / 9, 'valid')
            m = (sgn * g > 5) & (sgn * g < 85)
            thv.append(g[m][rs[m].argmax()])
        f3 = np.polyfit(tt, thv, 2)
        th_haut = theta(.31) + sgn * dth(.31)
        pts = [o.au_angle(ti, np.polyval(f3, ti) if ti < .27 else np.interp(ti, [.27, .32], [np.polyval(f3, .27), th_haut]))
               for ti in np.linspace(tbas, .32, 7)]
        sc[nom] = pts
    out['ligne_supracondylaire_mediale'] = courbe([tad + (sc['mediale'][0] - tad) * .25] + sc['mediale'], largeur=.004, hauteur=.0006)
    out['ligne_supracondylaire_laterale'] = courbe(sc['laterale'], largeur=.004, hauteur=.0006)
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
    out['fosse_intercondylaire'] = zone([(f_pts[0], .008), (f_pts[1], .009)], hauteur=-.0008)
    li = []
    for dm in (-.011, 0, .011):
        ti = t_haut_fosse + .004
        c = o.centre(ti) + o.med * (m_n + dm - (o.centre(ti) - o.c0) @ o.med)
        li.append(o.tir(c + o.post * .08, -o.post))
    out['ligne_intercondylaire'] = courbe(o.suivre(li, .004), largeur=.004, hauteur=.0006)
    # Surface poplitée : entre les lignes supracondylaires, au-dessus de la ligne intercondylaire.
    sp = []
    for ti in np.linspace(t_haut_fosse + .03, .25, 3):
        a_ = np.array(sc['mediale']); b_ = np.array(sc['laterale'])
        pm = a_[np.argmin(np.abs([((p - o.c0) @ o.a - o.smin) / o.L - ti for p in a_]))]
        pl = b_[np.argmin(np.abs([((p - o.c0) @ o.a - o.smin) / o.L - ti for p in b_]))]
        mid = o.tir((pm + pl) / 2 + o.post * .06, -o.post)
        sp.append((mid, max(.008, np.linalg.norm(pm - pl) * .4)))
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


PLACEURS = {'femur': placer_femur}


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--os', action='append', required=True, help='clé de l\'os dans data/reliefs.json (répétable)')
    args = ap.parse_args()
    js, b = cache_glb('models')
    geo_ = json.load(open(SORTIE, encoding='utf8')) if os.path.exists(SORTIE) else {
        'version': 1, 'repere': 'monde du modèle, côté gauche (x > 0), mètres', 'os': {}}
    for cle in args.os:
        if cle not in PLACEURS:
            sys.exit(f'pas de fonction de placement pour « {cle} » : ajoutez-la dans PLACEURS ou écrivez les points à la main')
        fiche = fiche_os(cle)
        prims = PLACEURS[cle](js, b)
        ancien = geo_['os'].get(cle, {}).get('reliefs', {})
        reliefs = {}
        for r in fiche['reliefs']:
            k = r['cle']
            if ancien.get(k, {}).get('fige'):
                reliefs[k] = ancien[k]
            elif k in prims:
                reliefs[k] = {**PROFILS.get(r['type'], {}), **prims[k], 'type': r['type']}
            else:
                print('  sans primitive :', k)
                continue
            # nom affiché et relief parent (sélection : « parent — partie »)
            parent = next((c for rel in r['relations'] if rel['type'] == 'fait_partie_de'
                           for c in rel['cibles'] if '/' not in c), None)
            reliefs[k].update(nom=r['nom'], parent=parent)
        noeud = next(m for m in fiche['maillages'] if not m.endswith('.r'))
        geo_['os'][cle] = {'noeud': noeud, 'maillages': fiche['maillages'], 'reliefs': reliefs}
        print(f'{cle} : {len(reliefs)}/{len(fiche["reliefs"])} reliefs placés')
    with open(SORTIE, 'w', encoding='utf8') as f:
        json.dump(geo_, f, ensure_ascii=False, indent=1)


if __name__ == '__main__':
    main()
