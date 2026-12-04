"""Frontal : reliefs de l'écaille (bosses, arcades, glabelle, ligne temporale), bord supra-orbitaire et son
incisure, faces orbitaire et nasale, face endocrânienne (crête frontale, sillon sagittal), suture coronale.
Os médian : les reliefs pairs sont tracés à gauche (x > 0) avec symetrique=True."""
import numpy as np

import geo
from osmod import courbe, zone
from placeurs import _crane as K
from placeurs.parietal import lignes_temporales


def rebord_orbitaire(o):
    """Bord supra-orbitaire gauche : dans des coupes sagittales, point le plus saillant vers l'avant et le bas,
    la direction tournant en dehors avec la courbure du rebord."""
    pts = []
    for x in np.linspace(.012, .047, 12):
        q = o.coupe_plan([x, 0, 0], [1, 0, 0])
        q = q[(q[:, 1] < 1.628) & (q[:, 1] > 1.59) & (q[:, 2] > .045)]
        if len(q) < 4:
            continue
        a = np.radians(np.interp(x, [.012, .03, .047], [0, 15, 55]))
        d = geo.unit(np.array([np.sin(a), -.55, np.cos(a)]))
        pts.append(q[(q @ d).argmax()])
    return K.lisser(np.array(pts), 3)


def placer(js, b):
    o = K.charger(js, b, 'Frontal bone')
    Pl = K.charger(js, b, 'Parietal bone.l')
    Pr = K.charger(js, b, 'Parietal bone.r')
    Z = K.charger(js, b, 'Zygomatic bone.l')
    nez = {n: K.charger(js, b, n) for n in ('Nasal bone.l', 'Nasal bone.r', 'Maxilla.l', 'Maxilla.r')}
    sym = dict(symetrique=True)
    out = {}

    # Ligne temporale : départ commun des deux lignes, tronçon porté par le frontal.
    L = lignes_temporales(js, b)
    inf = K.troncon(L['inf'], L['inf_os'] == 'frontal', marge=1)
    sup = K.troncon(L['sup'], L['sup_os'] == 'frontal', marge=1)
    out['ligne_temporale_frontal'] = K.elements(courbe(K.externe(o, K.reechantillonner(inf, .006))),
                                                courbe(K.externe(o, K.reechantillonner(sup, .006))),
                                                largeur=.007, hauteur=.001, **sym)

    # Bord supra-orbitaire, incisure au tiers médial, arcade sourcilière au-dessus de sa moitié médiale.
    rb = rebord_orbitaire(o)
    out['bord_supra_orbitaire'] = courbe(rb, largeur=.006, hauteur=.0006, **sym)
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(rb, axis=0), axis=1))]
    inc = np.array([np.interp(s[-1] * .33, s, rb[:, k]) for k in range(3)])
    # encoche de 5 mm de large et 2 mm de creux, en travers du bord (du toit de l'orbite au front)
    enc = o.projeter(np.array([inc + [0, .001, -.004], inc, inc + [0, .004, .001]]))
    out['foramen_supra_orbitaire'] = courbe(enc, largeur=.005, hauteur=-.002, **sym)
    med = rb[s < s[-1] * .55]
    arc = K.externe(o, med + np.c_[np.zeros(len(med)), np.linspace(.0095, .0075, len(med)), np.full(len(med), -.002)])
    arc = np.vstack([K.externe(o, [[.006, arc[0][1] - .001, arc[0][2]]]), arc])
    out['arcade_sourciliere'] = courbe(K.lisser(arc, 3), largeur=.012, hauteur=.0015, **sym)
    gl = K.depuis(o, [[0, arc[:, 1].mean() - .001, .12]], [0, 0, 1])[0]
    out['glabelle'] = zone([(gl, .009)], hauteur=.0006)
    out['bosse_frontale'] = zone([(K.externe(o, K.repere(353))[0], .018)], hauteur=.0008, **sym)

    # Processus zygomatique : extrémité qui descend vers l'os zygomatique.
    pz = K.bord(o, {'z': Z})
    pz = K.externe(o, pz.mean(0) + [.002, .006, 0])[0]
    out['processus_zygomatique_frontal'] = zone([(pz, .011)], hauteur=0, **sym)

    # Suture frontale (métopique) : ligne médiane de la glabelle au bregma.
    cor = K.suture(o, {'pl': Pl, 'pr': Pr}, axe=[1, 0, 0])
    bregma = cor[np.argmin(np.abs(cor[:, 0]))]
    # rayons serrés depuis le centre du crâne : lissée, une ligne trop lâche couperait la voûte par l'intérieur
    a0, a1 = (np.arctan2(p[1] - K.CENTRE[1], p[2] - K.CENTRE[2]) for p in (gl + [0, .006, 0], bregma))
    met = K.externe(o, [K.CENTRE + [0, np.sin(a), np.cos(a)] for a in np.linspace(a0, a1, 14)[:-1]])
    met = np.vstack([met, bregma * [0, 1, 1]])
    out['suture_frontale'] = courbe(K.lisser(met, 3), largeur=.006, hauteur=0)
    # suture large au clic (hauteur nulle) ; le bord pariétal n'en est que la lisière frontale, 4 mm en avant
    out['suture_coronale'] = courbe(cor, largeur=.016, hauteur=0)
    out['bord_parietal'] = courbe(K.decaler(o, cor, .004, [0, 1.65, .09]), largeur=.003, hauteur=0)

    # Partie nasale, bord nasal (os nasaux et processus frontaux des maxillaires), épine nasale.
    bn = K.suture(o, nez, pas=.003, axe=[1, 0, 0])
    out['bord_nasal'] = courbe(bn, largeur=.006, hauteur=0)
    m = (np.abs(o.P[:, 0]) < .004) & (o.P[:, 2] > .062) & (o.P[:, 2] < .09) & (o.P[:, 1] < 1.605)
    ep = o.extreme(m, np.array([0, -1, .2]))
    out['epine_nasale_frontal'] = zone([(ep, .004)], hauteur=0)
    out['partie_nasale'] = zone([((bn.mean(0) + ep) / 2 * [0, 1, 1], .009)], hauteur=0)

    # Face orbitaire : toit de l'orbite vu d'en dessous ; incisure ethmoïdale entre les deux.
    toit = [o.tir([x, 1.55, z], [0, 1, 0]) for x, z in ((.022, .062), (.032, .055), (.026, .045))]
    out['partie_orbitaire'] = zone([(p, .011) for p in toit], hauteur=0, **sym)
    out['incisure_ethmoidale'] = zone([((0, 1.598, z), .008) for z in (.048, .058, .068)], hauteur=0)

    # Face endocrânienne : crête frontale au-dessus du foramen caecum, puis sillon du sinus sagittal supérieur.
    fc = K.repere(340) * [0, 1, 1]
    cf = K.interne(o, [fc + [0, dy, dz] for dy, dz in ((.004, .002), (.012, .004), (.020, .004), (.028, .002))])
    out['crete_frontale'] = courbe(cf, largeur=.005, hauteur=.0015)
    br_i = K.bord(o, {'pl': Pl, 'pr': Pr}, ext=False)
    br_i = br_i[np.argmin(np.abs(br_i[:, 0]))]
    ss = K.interne(o, [cf[-1] + (br_i - cf[-1]) * f * [0, 1, 1] for f in np.linspace(.05, .95, 7)])
    out['sillon_sinus_sagittal_superieur'] = courbe(K.lisser(ss, 3), largeur=.008, hauteur=-.0007)
    fg = K.interne(o, [p + [dx, 0, 0] for p, dx in zip(ss[2:6], (.010, .007, .011, .008))])
    out['fossettes_granulaires'] = zone([(p, .0035) for p in fg], hauteur=-.0008, **sym)
    return out
