"""Os hyoïde (os médian) : corps, crête cruciforme et fossettes de sa face antérieure, grandes et petites
cornes.

Les repères existants (193, 373, 602) tombent hors de ce maillage : tout est placé sur sa géométrie. La
face antérieure du corps (z .033-.039, y 1.4925-1.502) porte déjà une arête médiane ; la crête
transversale passe par la ligne la plus saillante (y 1.4985)."""
import numpy as np

from osmod import Os, courbe, zone
from placeurs._face import mx

AVANT = np.array([0, 0, 1.])


def placer(js, b):
    o = Os(js, b, 'Hyoid bone')
    P = o.P
    out = {}

    def devant(x, y):
        return o.tir([x, y, .08], -AVANT)

    # première sphère hors de la crête cruciforme : point de la fiche
    out['corps_hyoide'] = zone([(devant(.0095, 1.4935), .004), (devant(0, 1.4975), .006),
                                (devant(.0075, 1.4975), .005), (mx(devant(.0075, 1.4975)), .005)], hauteur=0)
    # crête en croix : branche verticale médiane et branche transversale, deux courbes d'un même relief
    vert = courbe([devant(0, y) for y in (1.4935, 1.4960, 1.4985, 1.5010)])
    trans = courbe([devant(x, 1.4985) for x in (-.009, -.0045, 0, .0045, .009)])
    out['crete_cruciforme'] = dict(elements=[vert, trans], largeur=.0025, hauteur=.0005)
    out['fossettes_hyoide'] = zone([(devant(.005, 1.4955), .0025), (devant(.005, 1.5005), .0022)],
                                   hauteur=-.0005, symetrique=True)

    # grande corne : centres de tranches le long de la branche, du corps vers l'arrière
    corne = []
    for z in (.022, .016, .010, .005):
        m = (P[:, 0] > .012) & (np.abs(P[:, 2] - z) < .0015)
        corne.append((P[m].mean(0), .004))
    out['grande_corne'] = zone(corne, hauteur=0, symetrique=True)
    # petite corne : petit cône sur le dessus, à la jonction du corps et de la grande corne
    m = (P[:, 0] > .010) & (P[:, 0] < .018) & (P[:, 2] > .026) & (P[:, 2] < .036)
    pc = o.extreme(m, np.array([0, 1., 0]))
    out['petite_corne'] = zone([(pc, .003)], hauteur=0, symetrique=True)  # déjà saillante
    return out
