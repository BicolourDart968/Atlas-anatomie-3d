"""Maxillaire (côté gauche, le droit en miroir) : processus frontal, zygomatique, alvéolaire et palatin,
sutures du palais, canal incisif, foramen et sillon infra-orbitaires, fosse de la face antérieure (fosse
canine), face orbitaire, fissure orbitaire inférieure, tubérosité, épine nasale antérieure, sinus.

Le sinus est une cavité fermée du maillage, ouverte en dedans par le hiatus ; le foramen infra-orbitaire
est déjà percé : son relief creuse seulement le pourtour."""
import numpy as np

import geo
from osmod import Os, courbe, zone
from placeurs._face import distincts, tir

HAUT, BAS, AVANT, ARRIERE, LAT = (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1), (1, 0, 0)


def placer(js, b):
    o = Os(js, b, 'Maxilla.l')
    P = o.P
    os_ = o.prim == 0
    vn = o.S.vn
    cav = geo.cavite(P, vn, .004)
    out = {}

    def dessous(x, z):
        return tir(o, [x, 1.50, z], BAS, .001)

    def dessus(x, z):
        return tir(o, [x, 1.62, z], HAUT, .001)

    def devant(x, y):
        return tir(o, [x, y, .12], AVANT, .001)

    # ---- processus frontal : pilier montant entre nez et orbite ----
    pf = []
    for y in (1.582, 1.590, 1.598):
        m = os_ & (np.abs(P[:, 1] - y) < .0015) & (P[:, 0] < .015)
        pf.append((P[m].mean(0), .0055))
    out['processus_frontal_maxillaire'] = zone(pf, hauteur=0)

    # ---- processus zygomatique : saillie latérale qui porte l'os zygomatique ----
    m = os_ & (P[:, 0] > .036)
    out['processus_zygomatique_maxillaire'] = zone([(P[m].mean(0), .0075)], hauteur=0)

    # ---- processus alvéolaire : arcade des alvéoles, de l'incisive centrale à la dernière molaire ----
    alv = []
    for x, z in ((.003, .086), (.010, .083), (.016, .077), (.021, .069), (.024, .061), (.026, .052), (.027, .045)):
        m = (np.abs(P[:, 0] - x) < .0025) & (np.abs(P[:, 2] - z) < .0025)
        q = P[np.flatnonzero(m)[P[m, 1].argmin()]]
        alv.append((q + np.array([0, .003, 0]), .0065))
    out['processus_alveolaire'] = zone(alv, hauteur=0)

    # ---- palais : processus palatin, suture médiane, suture transverse, canal incisif ----
    out['processus_palatin'] = zone([(dessous(x, z), r) for x, z, r in
                                     ((.006, .064, .006), (.007, .072, .006), (.006, .079, .005))], hauteur=0)
    # les sutures sont posées sur le bord même de l'os, pour qu'un seul sillon se forme avec l'os voisin
    # (l'autre maxillaire, cuit en miroir, ou la lame horizontale du palatin)
    # suture médiane : bord médial (x = 0) de la face orale
    med = [dessous(.0012, z) * [0, 1, 1] for z in np.linspace(.061, .0775, 6)]
    out['suture_palatine_mediane'] = courbe(o.projeter(med), largeur=.002, hauteur=-.0004)
    # suture transverse : bord postérieur du processus palatin, oblique en arrière et en dehors
    post = []
    for x in np.linspace(.0012, .0125, 5):
        m = os_ & (np.abs(P[:, 0] - x) < .001) & (P[:, 1] < 1.556) & (P[:, 2] < .064)
        post.append(P[np.flatnonzero(m)[P[m, 2].argmin()]])
    out['suture_palatine_transverse'] = courbe(distincts(post), largeur=.002, hauteur=-.0003)
    out['canal_incisif'] = zone([(dessous(.0012, .0785), .003)], hauteur=-.0012)

    # ---- face antérieure : foramen infra-orbitaire, fosse canine, épine nasale antérieure ----
    f0 = devant(.027, 1.566)
    i = np.flatnonzero(os_ & (np.linalg.norm(P - f0, axis=1) < .005))
    fio = P[i[cav[i].argmax()]]
    out['foramen_infra_orbitaire'] = zone([(fio, .003)], hauteur=-.002)
    # fosse canine : cuvette de 15 x 10 mm au-dessus des prémolaires, en dehors de l'éminence canine ; un tracé
    # horizontal large (profil en cosinus, extrémités adoucies) plutôt que des sphères, pour n'avoir aucune arête
    out['fosse_face_anterieure'] = courbe([devant(x, 1.555) for x in np.linspace(.0185, .0305, 5)],
                                          largeur=.010, hauteur=-.0012)
    m = os_ & (P[:, 0] < .004) & (P[:, 1] > 1.548) & (P[:, 1] < 1.565)
    ena = o.extreme(m, np.array(AVANT, float))
    out['epine_nasale_anterieure'] = zone([(ena, .003), (ena + np.array([-.0005, 0, -.003]), .0025)], hauteur=.002)

    # ---- face orbitaire : plancher de l'orbite, sillon infra-orbitaire, fissure orbitaire inférieure ----
    orb = os_ & (vn[:, 1] > .65) & (P[:, 1] > 1.572) & (P[:, 0] > .014)
    c = P[orb].mean(0)
    out['face_orbitaire_maxillaire'] = zone([(dessus(c[0] - .004, c[2] + .004), .007), (dessus(c[0] + .005, c[2] - .003), .007)],
                                            hauteur=0)
    fis = []
    for x in np.linspace(.019, .036, 6):
        m = orb & (np.abs(P[:, 0] - x) < .002)
        if m.any():
            fis.append(P[np.flatnonzero(m)[P[m, 2].argmin()]])
    out['fissure_orbitaire_inferieure'] = courbe(distincts(fis), largeur=.006, hauteur=0)
    zf = float(np.interp(fio[0], [p[0] for p in fis], [p[2] for p in fis]))
    so = [dessus(fio[0] + .002 * (1 - f), zf + .003 + f * (fio[2] - .012 - zf - .003)) for f in np.linspace(0, 1, 5)]
    out['sillon_infra_orbitaire'] = courbe(o.suivre(so, .002, signe=-1), largeur=.0035, hauteur=-.0008)

    # ---- tubérosité : bombement postérieur derrière la dernière molaire ----
    m = os_ & (P[:, 0] > .018) & (P[:, 1] < 1.558)
    tub = o.extreme(m, np.array(ARRIERE, float))
    n = o.S.projeter(tub[None])[2][0]
    out['tuberosite_maxillaire'] = zone([(tub - n * .002, .007)], hauteur=.0008, rugosite=.3)

    # ---- sinus : cavité du corps, ouverte par le hiatus ----
    out['sinus_maxillaire'] = zone([((.022, 1.566, .056), .008), ((.016, 1.567, .051), .005)], hauteur=0)
    return out
