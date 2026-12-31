"""Occipital : protubérance et crête externes, lignes nuchales (calées sur les insertions musculaires du
modèle), foramen magnum, condyles et canaux, partie basilaire, éminence cruciforme et fosses de la face
endocrânienne, suture lambdoïde. Os médian : reliefs pairs tracés à gauche avec symetrique=True."""
import numpy as np

from osmod import courbe, zone
from placeurs import _crane as K


def placer(js, b):
    o = K.charger(js, b, 'Occipital bone')
    Pl = K.charger(js, b, 'Parietal bone.l')
    Pr = K.charger(js, b, 'Parietal bone.r')
    T = K.charger(js, b, 'Temporal bone.l')
    for n in ('Temporal bone.r', 'Sphenoid bone', 'Frontal bone'):
        K.charger(js, b, n)
    sym = dict(symetrique=True)
    out = {}

    # Lignes nuchales. Supérieure : bord haut des insertions du trapèze et du semi-épineux, jusqu'au bord
    # mastoïdien. Inférieure : bord haut des droits postérieurs et de l'oblique supérieur de la tête.
    # Suprême : bord haut de l'origine du muscle occipital, prolongée vers la ligne médiane.
    xs = np.arange(.006, .043, .004)
    haut = K.bord_haut(np.vstack([K.insertion('Ascending part of trapezius muscle.e'),
                                  K.insertion('Spinalis capitis muscle.e')]), xs)
    om = K.bord(o, {'t': T})
    lat = om[np.argmin(np.abs(om[:, 1] - (haut[-1][1] + .001)))]
    sup = K.externe(o, np.vstack([haut + [0, .001, 0], [lat + [-.004, 0, -.002]]]))
    # bord supérieur net, pente douce en dessous : seconde courbe plus basse et plus plate
    sup = K.lisser(sup, 3)
    out['ligne_nuchale_superieure'] = K.elements(courbe(sup, largeur=.008, hauteur=.0012),
                                                 courbe(K.externe(o, sup + [0, -.0025, 0]), largeur=.008, hauteur=.0005), **sym)
    bas = K.bord_haut(np.vstack([K.insertion(m) for m in ('Rectus posterior minor capitis muscle.o',
                                                          'Rectus posterior major capitis muscle.o',
                                                          'Obliquus superior capitis muscle.o')]), np.arange(.006, .047, .004))
    occ = K.bord_haut(K.insertion('Occipitalis muscle.o'), np.arange(.016, .058, .005))
    sp = K.externe(o, np.vstack([[[.004, occ[0][1] - .003, occ[0][2] - .004]], occ + [0, .001, 0]]))
    out['ligne_nuchale_supreme'] = courbe(K.lisser(sp, 3), largeur=.004, hauteur=.0005, **sym)

    # Protubérance occipitale externe au départ médian de la ligne supérieure ; crête externe jusqu'au foramen.
    # sommet de la saillie : point médian le plus en arrière au niveau de la ligne supérieure
    m = (np.abs(o.P[:, 0]) < .004) & (np.abs(o.P[:, 1] - sup[0][1]) < .012)
    poe = o.extreme(m, np.array([0, 0, -1.]))
    out['protuberance_occipitale_externe'] = zone([(poe, .009)], hauteur=.0028)
    # Foramen magnum : dans chaque secteur autour de l'axe vertical du trou, sommet le plus proche de l'axe.
    P = o.P[(np.abs(o.P[:, 0]) < .03) & (o.P[:, 1] < 1.575) & (o.P[:, 2] > -.065) & (o.P[:, 2] < .005)]
    c = np.array([0, 1.558, -.03])
    a = np.arctan2(P[:, 0] - c[0], P[:, 2] - c[2])
    r = np.hypot(P[:, 0] - c[0], P[:, 2] - c[2])
    anneau = []
    for t in np.linspace(-np.pi, np.pi, 37)[:-1]:
        k = np.flatnonzero(np.abs((a - t + np.pi) % (2 * np.pi) - np.pi) < .09)
        if len(k):
            anneau.append(P[k[r[k].argmin()]])
    anneau = np.array(anneau)
    out['foramen_magnum'] = courbe(np.vstack([anneau, anneau[:1]]), largeur=.008, hauteur=0)
    opisthion, basion = anneau[anneau[:, 2].argmin()], anneau[anneau[:, 2].argmax()]
    coe = K.externe(o, [poe + (opisthion - poe) * f * [0, 1, 1] for f in np.linspace(.15, .85, 6)])
    out['crete_occipitale_externe'] = courbe(coe, largeur=.008, hauteur=.001)
    # Ligne inférieure : du milieu de la crête externe (départ 4 mm au-delà, l'effilement se fond dans la
    # crête), arquée en dehors au bord haut des muscles droits et oblique supérieur, sur 4 à 5 cm.
    mi = coe[len(coe) // 2]
    inf = K.externe(o, np.vstack([[mi * [0, 1, 1] + [-.004, 0, 0]], [mi * [0, 1, 1]], bas + [0, .0015, 0]]))
    out['ligne_nuchale_inferieure'] = courbe(K.lisser(inf, 3), largeur=.006, hauteur=.0008, **sym)

    # Condyles (cartilage), canaux, processus et incisure jugulaires.
    ca = o.P[o.cartilage() & (o.P[:, 0] > 0)]
    s = ca[:, 2]
    cond = [(ca[(s >= lo) & (s <= hi)].mean(0), .007) for lo, hi in zip(np.quantile(s, [0, .5]), np.quantile(s, [.5, 1]))]
    out['condyle_occipital'] = zone(cond, hauteur=0, cartilage=True, **sym)
    # canal hypoglosse : bord de l'orifice externe du canal percé dans l'os, au-dessus du condyle
    out['canal_hypoglosse'] = zone([(K.bord_trou(o, [.0203, 1.5631, -.0131], [.75, 0, .66], .0015), .004)], hauteur=0, **sym)
    cc = K.depuis(o, [K.repere(260) * [1, 0, 1] + [0, 1.54, 0]], [0, -1, 0])[0]
    out['canal_condylaire'] = zone([(cc, .0035)], hauteur=-.0012, **sym)
    out['processus_jugulaire'] = zone([(o.projeter(K.repere(536)[None])[0], .007)], hauteur=0, **sym)
    out['incisure_jugulaire_occipital'] = zone([(o.projeter(K.repere(535)[None])[0], .006)], hauteur=0, **sym)
    bs = [o.projeter((basion + (np.array([0, 1.581, .008]) - basion) * f)[None])[0] for f in (.2, .55, .9)]
    out['partie_basilaire'] = zone([(p, .008) for p in bs], hauteur=0)

    # Face endocrânienne : protubérance interne, crête interne vers le foramen, limbe supérieur de
    # l'éminence cruciforme, sillons des sinus transverses, fosses cérébrales et cérébelleuses.
    ci = np.array([0, 1.59, -.03])  # centre de visée de la fosse postérieure
    poi = K.interne(o, [[0, 1.598, -.09]], ci)[0]
    out['protuberance_occipitale_interne'] = zone([(poi, .007)], hauteur=.002)
    op_i = K.interne(o, [[0, opisthion[1] + .004, opisthion[2] - .004]], ci)[0]
    coi = K.interne(o, [poi + (op_i - poi) * f for f in np.linspace(.15, .9, 6)], ci)
    out['crete_occipitale_interne'] = courbe(coi, largeur=.005, hauteur=.0015)
    lam = K.suture(o, {'pl': Pl, 'pr': Pr}, axe=[1, 0, 0])
    lambda_ = lam[np.argmin(np.abs(lam[:, 0]))]
    emc = K.interne(o, [poi + (lambda_ - poi) * f * [0, 1, 1] for f in np.linspace(.2, .85, 5)], ci)
    out['eminence_cruciforme'] = K.elements(courbe(emc), zone([(poi, .012)]), largeur=.010, hauteur=.0008)
    ang = np.radians(np.linspace(12, 78, 9))
    st = K.interne(o, [[np.sin(t) * .1, poi[1] - .008 * (t / ang[-1]) ** 2, -.03 - np.cos(t) * .1] for t in ang], ci)
    out['sillon_sinus_transverse'] = courbe(K.lisser(st, 3), largeur=.009, hauteur=-.0012, **sym)
    out['fosse_cerebrale'] = zone([(K.interne(o, [[.03, poi[1] + .025, -.1]], ci)[0], .016)], hauteur=-.0006, **sym)
    out['fosse_cerebelleuse'] = zone([(K.interne(o, [[.028, poi[1] - .022, -.085]], ci)[0], .014)], hauteur=-.0006, **sym)
    out['suture_lambdoide'] = courbe(lam, largeur=.010, hauteur=0)
    return out
