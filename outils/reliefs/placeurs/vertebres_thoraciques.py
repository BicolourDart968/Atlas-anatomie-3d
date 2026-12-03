"""Vertèbres thoraciques T1-T12 : fossettes costales (corps et processus transverse) placées au contact des
têtes et des tubercules des côtes du modèle, processus épineux.
Une fossette déjà couverte de cartilage dans le maillage reste une zone de sélection ; sinon une cupule
légère la rend lisible."""
from placeurs.rachis import THORACIQUES, paire, vertebres
from osmod import zone


def placer(js, b):
    V, cotes = vertebres(js, b)
    el = {k: [] for k in ('fossette_costale_superieure', 'fossette_costale_inferieure',
                          'fossette_costale_transversaire', 'processus_epineux_thoracique')}
    for v in THORACIQUES:
        x = V[v]
        n = int(v[1:])
        for c, genre, k, cart in x.costales(cotes):
            h = 0 if cart else -.0006
            if genre == 'transverse':
                if k == n and n <= 10:  # absente sur T11-T12
                    el['fossette_costale_transversaire'] += paire([(c, .005)], hauteur=h)
                continue
            # côte n : fossette supérieure (entière sur T1, T10-T12) ; côte n + 1 : fossette inférieure
            cle = 'fossette_costale_superieure' if k == n else 'fossette_costale_inferieure'
            el[cle] += paire([(c, .0055 if k == n and n in (1, 11, 12) else .0045)], hauteur=h)
        el['processus_epineux_thoracique'].append(zone(x.processus(x.ep_rac, x.ep_tip, n=8)))
    out = {k: dict(elements=e, hauteur=0) for k, e in el.items()}
    return out
