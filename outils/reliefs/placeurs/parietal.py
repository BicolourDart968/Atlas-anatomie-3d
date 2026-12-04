"""Pariétal : lignes temporales, bords et angles, sillons de la face endocrânienne."""
import numpy as np

import geo
from osmod import courbe, zone
from placeurs import _crane as K


def lignes_temporales(js, b):
    """Lignes temporales inférieure et supérieure sur tout leur trajet (frontal, pariétal, temporal), côté
    gauche, avec l'os porteur de chaque point. L'inférieure suit le bord supérieur de l'origine du muscle
    temporal ; la supérieure est décalée au-dessus, confondue avec elle sur le processus zygomatique du frontal."""
    noms = {'frontal': 'Frontal bone', 'parietal': 'Parietal bone.l', 'temporal': 'Temporal bone.l',
            'sphenoide': 'Sphenoid bone'}
    O = {k: K.charger(js, b, v) for k, v in noms.items()}
    pts, ph = K.contour_temporal()
    porteur = K.sur_os(O, pts)
    inf = np.array([O[k].projeter(p[None])[0] for k, p in zip(porteur, pts)])
    # écart entre les deux lignes (m) selon l'angle polaire : 2 mm en avant, 11-13 mm sur le pariétal
    ecart = np.interp(ph, [-6, 10, 55, 85, 140, 181], [.0015, .003, .008, .011, .012, .013])
    fosse = np.array([.065, 1.60, 0])
    t = geo.unit(np.gradient(inf, axis=0))
    n = np.array([O[k].S.projeter(p[None])[2][0] for k, p in zip(porteur, inf)])
    e = geo.unit(np.cross(n, t))
    e *= np.sign(((inf - fosse) * e).sum(1))[:, None]  # vers le dehors de la fosse
    sup = K.lisser(inf + e * ecart[:, None], 5)
    porteur_sup = K.sur_os(O, sup)
    sup = np.array([O[k].projeter(p[None])[0] for k, p in zip(porteur_sup, sup)])
    return dict(inf=inf, inf_os=porteur, sup=sup, sup_os=porteur_sup, phi=ph)


def parietale(L, cle, avant=.014):
    """Tronçon pariétal d'une ligne temporale, prolongé d'un point au bout et de `avant` sur le frontal :
    l'effilement du début de la courbe (12 mm) tombe hors de l'os, sans marche au bord coronal."""
    p = L[cle]
    i = K.troncon(np.arange(len(p)), L[cle + '_os'] == 'parietal', marge=1)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))]
    return K.reechantillonner(p[np.searchsorted(s, s[i[0]] - avant):i[-1] + 1], .008)


def placer(js, b):
    o = K.charger(js, b, 'Parietal bone.l')
    F = K.charger(js, b, 'Frontal bone')
    Pr = K.charger(js, b, 'Parietal bone.r')
    Oc = K.charger(js, b, 'Occipital bone')
    T = K.charger(js, b, 'Temporal bone.l')
    Sp = K.charger(js, b, 'Sphenoid bone')
    out = {}

    # Lignes temporales : tronçon porté par le pariétal, prolongé sur les os voisins.
    L = lignes_temporales(js, b)
    out['ligne_temporale_inferieure'] = courbe(parietale(L, 'inf'), largeur=.007, hauteur=.0009)
    out['ligne_temporale_superieure'] = courbe(parietale(L, 'sup'), largeur=.006, hauteur=.0007)

    # Bords dentelés (sutures) : zones de sélection le long du bord externe.
    sag = K.suture(o, {'pr': Pr})
    fro = K.suture(o, {'f': F})
    occ = K.suture(o, {'oc': Oc})
    squ = K.suture(o, {'t': T})
    out['suture_sagittale'] = courbe(sag, largeur=.010, hauteur=0)
    out['bord_sagittal'] = courbe(K.decaler(o, sag, .002, [.05, 1.66, -.02]), largeur=.008, hauteur=0)
    out['bord_frontal'] = courbe(fro, largeur=.008, hauteur=0)
    out['bord_occipital'] = courbe(occ, largeur=.008, hauteur=0)
    out['bord_squameux'] = courbe(squ, largeur=.008, hauteur=0)

    # Angles : coin où se rejoignent deux bords, ramené de 6 mm vers le centre de l'os.
    milieu = o.projeter(o.P[o.prim == 0].mean(0)[None])[0]
    def angle(a, c):
        p = K.coin(o, a, c)
        p = p + (milieu - p) / np.linalg.norm(milieu - p) * .006
        return zone([(K.externe(o, p)[0], .012)], hauteur=0)
    out['angle_frontal'] = angle({'f': F}, {'pr': Pr})
    out['angle_occipital'] = angle({'oc': Oc}, {'pr': Pr})
    out['angle_sphenoidal'] = angle({'f': F}, {'t': T, 'sp': Sp})
    out['angle_mastoidien'] = angle({'oc': Oc}, {'t': T})

    # Face endocrânienne. Sillons de l'artère méningée moyenne : branche frontale qui monte 1,5 cm derrière
    # le bord frontal, branche pariétale qui part en arrière depuis le milieu du bord squameux.
    fro_i = K.bord(o, {'f': F}, ext=False)
    squ_i = K.bord(o, {'t': T}, ext=False)
    fro_i = fro_i[np.argsort(fro_i[:, 1])]
    bas = fro_i[fro_i[:, 1] < fro_i[:, 1].min() + .004].mean(0)
    haut = fro_i[np.argmin(np.abs(fro_i[:, 1] - 1.685))]
    # branche frontale : suit le bord frontal interne, 14 mm en arrière, à chaque hauteur
    br_f = [fro_i[np.argmin(np.abs(fro_i[:, 1] - y))] + [0, 0, -.014] for y in np.linspace(bas[1], haut[1], 6)]
    m_squ = squ_i[np.argmin(np.abs(squ_i[:, 2] - squ_i[:, 2].mean()))]
    br_p = [m_squ + [-.004 * f, .006 + .032 * f, -.004 - .045 * f] for f in np.linspace(0, 1, 6)]
    br_m = [bas + [0, .008, -.008]] + [bas + [-.006 * f, .01 + .03 * f, -.02 - .025 * f] for f in np.linspace(.3, 1, 4)]
    out['sillon_arteres_meningees'] = K.elements(*[courbe(K.lisser(K.interne(o, br), 3)) for br in (br_f, br_m, br_p)],
                                                 largeur=.003, hauteur=-.0008)
    # Sillon sigmoïde : court segment sur l'angle mastoïdien, face interne.
    am = K.coin(o, {'oc': Oc}, {'t': T}, ext=False)
    sig = K.interne(o, [am + [-.002, .012, .004], am + [-.001, .006, .006], am + [0, .001, .007]])
    out['sillon_sigmoidal_parietal'] = courbe(sig, largeur=.008, hauteur=-.0008)
    return out
