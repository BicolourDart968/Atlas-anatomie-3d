"""Os lacrymal (côté gauche, le droit en miroir) : fosse du sac lacrymal.

La partie antérieure de la face orbitaire est déjà en retrait de 2 à 3 mm sur la crête lacrymale
postérieure ; le relief la creuse un peu et la régularise, de haut en bas. L'os est mince : la
profondeur est limitée à la cuisson."""
from osmod import Os, courbe


def placer(js, b):
    o = Os(js, b, 'Lacrimal bone.l')

    def lat(y, z):
        return o.tir([.06, y, z], [-1, 0, 0])

    pts = [lat(y, .0725) for y in (1.5775, 1.581, 1.5845, 1.588, 1.5915)]
    return {'fosse_sac_lacrymal': courbe(pts, largeur=.005, hauteur=-.0008)}
