"""Sphénoïde (os médian, reliefs pairs tracés à gauche avec symetrique=True) : selle turcique et ses
bords, petites et grandes ailes, crête infratemporale, foramens de la base, face antérieure du corps,
processus ptérygoïdes, ptérion. Le maillage est grossier (arêtes de 2,5 mm). Le conduit optique et le foramen
rond y sont percés : leur relief est au bord du trou où passe le nerf (centre mesuré sur des coupes
perpendiculaires au nerf), sans creux. Les autres foramens sont de légers creux."""
import numpy as np
from scipy.spatial import cKDTree

from osmod import courbe, zone
from placeurs import _crane as K

DESSUS, DEVANT, DEHORS, DESSOUS = [0, 1, 0], [0, 0, 1], [1, 0, 0], [0, -1, 0]


def pterion(js, b):
    """Ptérion en H de 15 x 10 mm (côté gauche) : barre sphéno-pariétale horizontale centrée sur le contact
    grande aile / pariétal, barres verticales en avant (coronale, sphéno-frontale) et en arrière (squameuse,
    sphéno-squameuse). Points touchés de dehors sur les quatre os, le centre en premier."""
    S, Pl = K.charger(js, b, 'Sphenoid bone'), K.charger(js, b, 'Parietal bone.l')
    osl = [S, Pl, K.charger(js, b, 'Frontal bone'), K.charger(js, b, 'Temporal bone.l')]
    G = S.P[(S.prim == 0) & (S.P[:, 0] > 0)]
    c = G[cKDTree(Pl.P).query(G)[0].argmin()]
    yz = [(0, 0)] + [(0, dz) for dz in np.arange(-.0075, .0076, .0025)]
    yz += [(dy, dz) for dz in (-.0075, .0075) for dy in np.arange(-.005, .0051, .0025)]
    O = np.array([[.12, c[1] + dy, c[2] + dz] for dy, dz in yz])
    s = np.min([o.S.rayons(O, np.broadcast_to([-1., 0, 0], O.shape)) for o in osl], axis=0)
    return np.vstack([[c], (O - np.c_[s, 0 * s, 0 * s])[np.isfinite(s)][1:]])


def placer(js, b):
    S = K.charger(js, b, 'Sphenoid bone')
    Pl = K.charger(js, b, 'Parietal bone.l')
    sym = dict(symetrique=True)
    lm = lambda i: S.projeter(K.repere(i)[None])[0]
    haut = lambda xz: K.depuis(S, [[x, 1.62, z] for x, z in xz], DESSUS)
    out = {}

    # Selle turcique (coupe médiane : dos z ≈ 10 mm, fond 14-18 mm, tubercule 22 mm, jugum 30-42 mm).
    out['selle_turcique'] = zone([(p, .006) for p in haut([(0, .016)])], hauteur=-.0006)
    out['tubercule_selle'] = zone([(p, .004) for p in haut([(0, .022)])], hauteur=.0005)
    out['dos_selle'] = courbe(haut([(-.006, .009), (0, .009), (.006, .009)]), largeur=.005, hauteur=0)
    out['processus_clinoide_posterieur'] = zone([(lm(776), .003)], hauteur=0, **sym)
    out['processus_clinoide_anterieur'] = zone([(lm(59), .004)], hauteur=0, **sym)
    out['sillon_chiasmatique'] = courbe(haut([(-.007, .026), (0, .026), (.007, .026)]), largeur=.004, hauteur=-.0005)
    out['jugum'] = courbe(haut([(-.009, .036), (0, .036), (.009, .036)]), largeur=.005, hauteur=.0004)

    # Petite aile, canal optique, fissure orbitaire supérieure (sous la petite aile, vers l'orbite).
    out['petite_aile'] = zone([(p, .007) for p in haut([(.018, .030), (.030, .036), (.042, .042)])], hauteur=0, **sym)
    out['canal_optique'] = zone([(K.bord_trou(S, [.0140, 1.6018, .0327], [.5, -.45, .72], .0022), .0035)], hauteur=0, **sym)
    fos = S.projeter(np.array([[.013, 1.594, .038], [.020, 1.599, .040], [.028, 1.605, .041], [.035, 1.610, .042]]))
    out['fissure_orbitaire_superieure'] = courbe(fos, largeur=.006, hauteur=0, **sym)

    # Grande aile : faces temporale (au-dessus de la crête infratemporale), infratemporale, orbitaire, cérébrale.
    temp = K.depuis(S, [[.05, y, z] for y, z in ((1.600, .040), (1.610, .040), (1.603, .048))], DEHORS)
    infra = K.depuis(S, [[x, 1.57, z] for x, z in ((.036, .030), (.031, .024))], DESSOUS)
    orb = K.depuis(S, [[.035, 1.605, .04], [.029, 1.598, .04]], DEVANT)
    cer = haut([(.030, .014), (.036, .022)])
    out['surface_temporale_grande_aile'] = zone([(p, .009) for p in [lm(1041), *temp]], hauteur=0, **sym)
    out['surface_infratemporale_grande_aile'] = zone([(p, .007) for p in infra], hauteur=0, **sym)
    out['surface_orbitaire_grande_aile'] = zone([(p, .007) for p in orb], hauteur=0, **sym)
    out['surface_cerebrale_grande_aile'] = zone([(p, .010) for p in cer], hauteur=0, **sym)
    out['grande_aile'] = zone([(p, .011) for p in [temp[0], infra[0], orb[0], cer[1]]], hauteur=0, **sym)
    cr = K.depuis(S, [[.05, y, z] for y, z in ((1.586, .030), (1.589, .036), (1.591, .042), (1.591, .048))], DEHORS)
    out['crete_infratemporale'] = courbe(cr, largeur=.006, hauteur=.0012, **sym)

    # Foramens de la fosse crânienne moyenne (repères ramenés sur l'os).
    out['foramen_rond'] = zone([(K.bord_trou(S, [.0163, 1.5920, .0308], [0, -.2, .98], .0015), .003)], hauteur=0, **sym)
    out['foramen_ovale'] = zone([(lm(342), .004)], hauteur=-.0012, **sym)
    out['foramen_epineux'] = zone([(lm(344), .0025)], hauteur=-.001, **sym)

    # Face antérieure du corps : crête sphénoïdale médiane, orifices des sinus de part et d'autre.
    out['crete_sphenoidale'] = courbe(K.depuis(S, [[0, y, .03] for y in (1.590, 1.596, 1.602)], DEVANT),
                                      largeur=.004, hauteur=.0005)
    out['orifice_sinus_sphenoidal'] = zone([(K.depuis(S, [[.006, 1.600, .03]], DEVANT)[0], .003)], hauteur=-.001, **sym)

    # Processus ptérygoïdes : lame médiale (x 11-17 mm) et latérale (x 20-30 mm), hamulus au bas de la médiale.
    P = S.P[(S.P[:, 0] > 0) & (S.P[:, 0] < .032) & (S.P[:, 2] > .02) & (S.P[:, 1] < 1.571)]
    ys = np.arange(1.553, 1.571, .004)
    med = np.array([P[(np.abs(P[:, 1] - y) < .002) & (P[:, 0] < .018)].mean(0) for y in ys])
    lat = np.array([P[(np.abs(P[:, 1] - y) < .002) & (P[:, 0] > .019)].mean(0) for y in ys])
    out['lame_mediale'] = courbe(S.projeter(med[::-1]), largeur=.005, hauteur=0, **sym)
    out['lame_laterale'] = courbe(S.projeter(lat[::-1]), largeur=.006, hauteur=0, **sym)
    out['processus_pterygoide'] = zone([(S.projeter(((m + l) / 2)[None])[0], .008) for m, l in zip(med[::2], lat[::2])],
                                       hauteur=0, **sym)
    out['hamulus'] = zone([(P[P[:, 1].argmin()], .003)], hauteur=0, **sym)
    out['fosse_pterygoide'] = zone([(S.projeter(np.array([[.018, 1.562, .025]]))[0], .005)], hauteur=0, **sym)
    out['incisure_pterygoidienne'] = zone([(S.projeter(np.array([[.018, 1.556, .036]]))[0], .0035)], hauteur=0, **sym)
    out['canal_pterygoidien'] = zone([(K.depuis(S, [[.012, 1.574, .03]], DEVANT)[0], .0025)], hauteur=-.001, **sym)

    # Ptérion : zone en H autour du contact grande aile / pariétal (quasi ponctuel dans ce modèle).
    out['pterion'] = zone([(p, .006) for p in pterion(js, b)], hauteur=0, **sym)
    return out
