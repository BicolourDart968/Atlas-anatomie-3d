"""Cuboïde : sillon du long fibulaire, oblique en avant et en dedans sur la face plantaire, et tubérosité
qui le borde en arrière."""
import numpy as np

from osmod import Os, courbe
from placeurs._jambe_pied import axes_pied

Y = np.array([0, 1., 0])


def placer(js, b):
    o = Os(js, b, 'Cuboid bone.l')
    P = o.P
    fx, fz = axes_pied(js, b)
    c = P.mean(0)
    bas = P[P[:, 1] < np.percentile(P[:, 1], 50)]
    ex, ez = (bas - c) @ fx, (bas - c) @ fz

    def plantaire(u, v):
        """Point de la face plantaire : u de 0 (bord médial) à 1 (bord latéral), v de 0 (arrière) à 1 (avant),
        dans les axes du pied."""
        q = c + fx * (ex.min() + u * np.ptp(ex)) + fz * (ez.min() + v * np.ptp(ez))
        return o.tir(q - Y * .05, Y)

    # le sillon part de l'encoche du bord latéral et file vers l'avant et le dedans
    sl = [plantaire(u, v) for u, v in ((.88, .5), (.7, .57), (.5, .64), (.32, .71))]
    tub = [plantaire(u, v) for u, v in ((.8, .32), (.6, .39), (.4, .46))]
    return {
        'sillon_long_fibulaire': courbe(o.suivre(sl, .003, signe=-1), largeur=.007, hauteur=-.0014),
        'tuberosite_cuboide': courbe(o.suivre(tub, .003), largeur=.008, hauteur=.0013, rugosite=.5),
    }
