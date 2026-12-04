"""Vomer (os médian) : ailes du bord supérieur et canal voméro-nasal de la face latérale, tracés à gauche
et appliqués en miroir.

Les ailes sont déjà modelées : l'évasement latéral du bord postéro-supérieur (x jusqu'à 5 mm). Le canal
est un sillon fin et oblique, en bas et en avant, sur la partie antéro-inférieure de la lame."""
from osmod import Os, courbe, zone


def placer(js, b):
    o = Os(js, b, 'Vomer')
    out = {}

    def lat(y, z):
        return o.tir([.05, y, z], [-1, 0, 0])

    out['ailes_vomer'] = zone([(lat(1.5715, .025), .004), (lat(1.5735, .031), .0035)],
                              hauteur=.0005, symetrique=True)
    out['canal_vomero_nasal'] = courbe([lat(1.5665, .058), lat(1.5655, .064), lat(1.5643, .070),
                                        lat(1.5630, .076)], largeur=.0015, hauteur=-.0004, symetrique=True)
    return out
