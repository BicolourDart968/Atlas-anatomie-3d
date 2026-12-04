"""Os zygomatique (côté gauche, le droit en miroir) : trois faces (latérale, temporale, orbitaire), trois
processus (frontal, temporal, maxillaire) et le foramen zygomatico-facial.

Les faces sont atteintes par des rayons tirés vers un point du corps de l'os, depuis le côté qu'elles
regardent ; les processus sont les extrémités de l'os (haut, arrière, avant-bas)."""
import numpy as np

from osmod import Os, zone
from placeurs._face import tir

CORPS = np.array([.048, 1.572, .055])  # point dans le corps de l'os


def placer(js, b):
    o = Os(js, b, 'Zygomatic bone.l')
    P = o.P
    os_ = o.prim == 0
    out = {}

    def lat(y, z):
        return o.tir([.2, y, z], [-1, 0, 0])

    # face latérale : sphères tenues à plus de 9 mm du foramen zygomatico-facial, pour qu'il l'emporte au clic
    out['face_laterale_zygomatique'] = zone([(lat(1.566, .056), .008), (lat(1.563, .063), .006)], hauteur=0)
    out['face_temporale_zygomatique'] = zone([(tir(o, CORPS + [0, -.002, -.004], (-.5, 0, -1)), .007),
                                              (tir(o, CORPS + [0, .012, .004], (-.6, 0, -1)), .005)], hauteur=0)
    out['face_orbitaire_zygomatique'] = zone([(tir(o, [.042, 1.582, .054], (-1, .3, .6)), .006)], hauteur=0)

    def bout(masque, r):
        return o.projeter(P[masque].mean(0)[None])[0], r
    out['processus_frontal_zygomatique'] = zone(
        [bout(os_ & (P[:, 1] > 1.600), .006), bout(os_ & (P[:, 1] > 1.588) & (P[:, 1] < 1.598), .006)], hauteur=0)
    zmin = P[os_, 2].min()
    out['processus_temporal_zygomatique'] = zone(
        [bout(os_ & (P[:, 2] < zmin + .006), .005), bout(os_ & (P[:, 2] > zmin + .006) & (P[:, 2] < zmin + .013), .006)],
        hauteur=0)
    out['processus_maxillaire_zygomatique'] = zone([bout(os_ & (P[:, 2] > .064) & (P[:, 1] < 1.578), .006)], hauteur=0)
    # petit orifice de la face latérale, à la jonction du corps et du processus frontal
    out['foramen_zygomatico_facial'] = zone([(lat(1.5745, .0605), .0025)], hauteur=-.0008)
    return out
