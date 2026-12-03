"""Phalanges de la main : base, trochlée (P1 et P2), tubérosité de la phalange distale."""
from placeurs._main import OsLong
from osmod import zone

DOIGTS = ('first', 'second', 'third', 'fourth', 'fifth')


def placer(js, b):
    bases, tetes, tubs = [], [], []
    for rang in ('Proximal', 'Middle', 'Distal'):
        for d in DOIGTS:
            if rang == 'Middle' and d == 'first':
                continue
            m = OsLong(js, b, f'{rang} phalanx of {d} finger of hand.l')
            bases.append(m.bout(True, .15))
            if rang != 'Distal':
                tetes.append(m.bout(False, .15))
            else:
                p = m.surface(.86, -m.dors)
                n = m.o.S.projeter(p[None])[2][0]
                tubs.append((p - n * .001, .004))
    return {
        'base_phalange_main': zone(bases, hauteur=0),
        'tete_phalange_main': zone(tetes, hauteur=0),
        'tuberosite_phalange_distale_main': zone(tubs, hauteur=.0008, rugosite=.7),
    }
