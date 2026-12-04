"""Temporal (décrit côté gauche) : fosse temporale à cheval sur les os voisins, processus zygomatique et
crête supramastoïdienne, arcade, articulation temporo-mandibulaire, méat, mastoïde, styloïde, face
inférieure du rocher, face endocrânienne (rocher, sillons), suture squameuse."""
import numpy as np
from scipy.spatial import cKDTree

from osmod import courbe, zone
from placeurs import _crane as K
from placeurs.parietal import lignes_temporales
from placeurs.sphenoide import pterion

DEHORS, DESSOUS = [1, 0, 0], [0, -1, 0]


def lateral(osl, yz, x0=.12):
    """Premier impact d'un rayon horizontal tiré du dehors (x = x0) vers la ligne médiane, sur l'un des os
    de la liste ; None quand aucun n'est touché."""
    yz = np.atleast_2d(yz)
    O = np.c_[np.full(len(yz), x0), yz]
    s = np.min([o.S.rayons(O, np.broadcast_to([-1, 0, 0], O.shape)) for o in osl], axis=0)
    return [O[i] - [s[i], 0, 0] if np.isfinite(s[i]) else None for i in range(len(O))]


def dessous(o, xz):
    return K.depuis(o, [[x, 1.55, z] for x, z in xz], DESSOUS)


def fosse_temporale(js, b, T, evite=None, marge=.005):
    """Sphères régulières sous la ligne temporale inférieure, au-dessus de l'arcade et de la crête
    supramastoïdienne : appliquées au temporal, au pariétal, au frontal et à la grande aile du sphénoïde
    (miroir automatique sur les os médians). Pas de centre à moins de `marge` des points `evite` (sutures,
    ptérion) : au clic, la sphère la plus proche l'emporterait sur ces lignes."""
    loin = (lambda p: True) if evite is None else (lambda p, a=cKDTree(evite): a.query(p)[0] > marge)
    osl = [T] + [K.charger(js, b, n) for n in ('Parietal bone.l', 'Frontal bone', 'Sphenoid bone')]
    pts, _ = K.contour_temporal()
    Q = np.array([0, 1.60])
    d = pts[:, [2, 1]] - Q
    a, r = np.arctan2(d[:, 1], d[:, 0]), np.linalg.norm(d, axis=1)
    za, zp = pts[0, 2] - .009, pts[-1, 2] + .009
    out = []
    # grille serrée devant le rayon : le creux (maximum des sphères) reste plat à 15 % près
    for y in np.arange(1.598, 1.67, .005):
        for z in np.arange(-.06, .06, .005):
            # en arrière de la racine du zygoma, la fosse s'arrête au-dessus de la crête supramastoïdienne
            if y < np.interp(z, [-.042, -.01, 0], [1.616, 1.604, 1.598]):
                continue
            v = np.array([z, y]) - Q
            t = np.arctan2(v[1], v[0])
            dedans = (np.linalg.norm(v) < np.interp(t, a, r) - .008) if a[0] <= t <= a[-1] else (zp < z < za)
            if dedans:
                p = lateral(osl, [[y, z]])[0]
                if p is not None and loin(p):
                    out.append((p, .014))
    return out


def placer(js, b):
    T = K.charger(js, b, 'Temporal bone.l')
    Z = K.charger(js, b, 'Zygomatic bone.l')
    Pl = K.charger(js, b, 'Parietal bone.l')
    for n in ('Occipital bone', 'Sphenoid bone', 'Frontal bone', 'Parietal bone.r', 'Temporal bone.r'):
        K.charger(js, b, n)
    out = {}

    # Fosse temporale : creux léger bordé en haut par la ligne temporale inférieure.
    F = K.charger(js, b, 'Frontal bone')
    squ = K.reechantillonner(K.suture(T, {'p': Pl}), .002)
    cor = K.bord(F, {'p': Pl})
    out['fosse_temporale'] = zone(fosse_temporale(js, b, T, np.vstack([squ, cor, pterion(js, b)])), hauteur=-.001)
    sq = [p for p in lateral([T], [[y, z] for y in (1.598, 1.61) for z in np.arange(-.03, .031, .015)]) if p is not None]
    out['partie_squameuse'] = zone([(p, .012) for p in sq], hauteur=0)

    # Processus zygomatique : racine au-dessus du méat jusqu'à la suture avec le zygomatique ; la crête
    # supramastoïdienne (racine postérieure) prolonge la ligne temporale inférieure du pariétal.
    pz = [p for p in lateral([T], [[1.580, z] for z in np.arange(.004, .035, .006)]) if p is not None]
    racine = K.depuis(T, [[.063, 1.590, -.002]], DEHORS)[0]  # au-dessus du méat
    fin = lignes_temporales(js, b)['inf'][-1]
    crete = K.depuis(T, [[.066, y, z] for y, z in ((1.592, -.04), (1.592, -.03), (1.591, -.02), (1.589, -.01))], DEHORS)
    sm = np.vstack([fin, crete, racine])
    out['processus_zygomatique_temporal'] = K.elements(
        zone([(racine, .0045)] + [(p, .005) for p in pz]),
        courbe(K.lisser(sm, 3), largeur=.006, hauteur=.0008), hauteur=0)

    # Arcade : ligne médiane de la face latérale, du temporal au zygomatique.
    arc = []
    for z in np.arange(.008, .06, .005):
        V = np.vstack([T.P, Z.P])
        m = (np.abs(V[:, 2] - z) < .002) & (V[:, 0] > .056) & (V[:, 1] < 1.592) & (V[:, 1] > 1.565)
        if m.sum():
            p = lateral([T, Z], [[np.median(V[m, 1]), z]])[0]
            if p is not None:
                arc.append(p)
    out['arcade_zygomatique'] = courbe(K.lisser(np.array(arc), 3), largeur=.010, hauteur=0)

    # Articulation temporo-mandibulaire et méat acoustique externe.
    out['fosse_mandibulaire'] = zone([(p, .0055) for p in dessous(T, [(.055, .003), (.049, .005)])], hauteur=0)
    out['tubercule_articulaire'] = zone([(p, .0045) for p in dessous(T, [(.052, .017), (.045, .017)])], hauteur=0)
    meat = np.array([.063, 1.579, -.006])
    # Pourtour de l'orifice (ovale d'environ 9 x 10 mm) : dans chaque direction, le rebord est où la paroi
    # vue de dehors ressort le plus vite. Bande de clic d'environ 3 mm, le point affiché en haut du rebord.
    rebord = []
    for t in np.radians(np.arange(90, 450, 20)):
        r = np.arange(.0025, .0081, .0005)
        q = lateral([T], [[meat[1] + np.sin(t) * u, meat[2] + np.cos(t) * u] for u in r])
        x = np.array([np.nan if p is None else p[0] for p in q])
        rebord.append(q[np.nanargmax(np.diff(x)) + 1])
    out['meat_acoustique_externe'] = zone([(p, .002) for p in rebord] + [(meat, .0045)], hauteur=0)
    ang = np.radians(np.linspace(200, 340, 6))
    ty = K.depuis(T, [meat + [0, np.sin(t) * .0055, np.cos(t) * .0055] for t in ang], DEHORS)
    out['os_tympanal'] = courbe(ty, largeur=.004, hauteur=.0005)
    out['fissure_tympano_mastoidienne'] = courbe(
        K.depuis(T, [[.064, 1.574, -.012], [.063, 1.570, -.013], [.062, 1.566, -.014]], DEHORS), largeur=.002, hauteur=-.0005)
    out['fissure_petro_tympanique'] = courbe(dessous(T, [(.054, -.005), (.049, -.005), (.044, -.004)]), largeur=.002, hauteur=-.0005)

    # Mastoïde, styloïde et trous voisins.
    m636 = T.projeter(K.repere(636)[None])[0]
    pointe = dessous(T, [(.057, -.022)])[0]
    # pointe accentuée en bas et en avant (+1,5 mm) : la saillie du maillage est faible
    bout = [pointe, pointe + [0, .004, .003]]
    out['processus_mastoide'] = K.elements(zone([(m636, .009), (pointe, .006)], hauteur=0),
                                           zone([(p, .005) for p in bout], hauteur=.0015))
    out['incisure_mastoidienne'] = courbe(dessous(T, [(.048, -.014), (.048, -.022), (.047, -.030)]), largeur=.004, hauteur=-.001)
    out['foramen_mastoidien'] = zone([(K.depuis(T, [[.061, 1.579, -.042]], [1, 0, -.6])[0], .002)], hauteur=-.0008)
    sty = [np.array([.0405, 1.5615, -.003]) + (np.array([.039, 1.5487, .0011]) - [.0405, 1.5615, -.003]) * f
           for f in (0, .35, .7, 1)]
    out['processus_styloide'] = zone([(T.projeter(p[None])[0], .003) for p in sty], hauteur=0)
    out['foramen_stylo_mastoidien'] = zone([(dessous(T, [(.047, -.009)])[0], .0025)], hauteur=-.0012)
    out['fosse_jugulaire'] = zone([(dessous(T, [(.031, -.006)])[0], .005)], hauteur=-.001)
    out['canal_carotidien'] = zone([(dessous(T, [(.032, .001)])[0], .0035)], hauteur=-.001)

    # Rocher : crête supérieure (sommet de chaque tranche le long de l'axe apex -> arrière-dehors).
    P = T.P
    apex = P[P[:, 0].argmin()]
    u = np.array([1, 0, -.9]) / np.linalg.norm([1, 0, -.9])
    s = (P - apex) @ u
    dedans = (P[:, 0] < .052) & (P[:, 2] < .012)
    cr = [P[m][P[m, 1].argmax()] for lo in np.arange(0, .056, .004)
          for m in [dedans & (s >= lo) & (s < lo + .004)] if m.sum()]
    cr = T.projeter(K.lisser(np.array(cr), 3))
    out['partie_petreuse'] = zone([(p, .009) for p in cr[1::2]], hauteur=0)
    out['apex_petreux'] = zone([(apex, .006)], hauteur=0)
    out['sillon_sinus_petreux_superieur'] = courbe(cr[1:], largeur=.003, hauteur=-.0006)
    ci = np.array([0, 1.59, -.03])  # centre de visée de la fosse postérieure
    out['meat_acoustique_interne'] = zone([(K.interne(T, [[.021, 1.582, 0]], ci)[0], .004)], hauteur=-.0015)
    # sinus pétreux inférieur : le long du contact pétro-occipital (sommets à moins de 3 mm de l'occipital)
    d = cKDTree(K.charger(js, b, 'Occipital bone').P).query(P)[0]
    po = P[(d < .003) & (P[:, 0] < .036) & (P[:, 2] > -.02)]
    out['sillon_sinus_petreux_inferieur'] = courbe(T.projeter(K.lisser(K.ordonner(po, .004), 3)), largeur=.003, hauteur=-.0006)
    sg = K.interne(T, [[.058, 1.588, -.044], [.052, 1.580, -.042], [.046, 1.574, -.036], [.041, 1.570, -.027],
                       [.036, 1.567, -.017]], ci)
    out['sillon_sinus_sigmoide'] = courbe(K.lisser(sg, 3), largeur=.008, hauteur=-.0012)
    mm = K.interne(T, [[.045, 1.586, .012], [.052, 1.595, .006], [.056, 1.604, -.002], [.058, 1.612, -.012]])
    out['sillon_artere_meningee'] = courbe(mm, largeur=.003, hauteur=-.0007)

    # large au clic (hauteur nulle, sans effet sur la forme) : bande continue face à la fosse temporale
    out['suture_squameuse'] = courbe(squ, largeur=.016, hauteur=0)
    return out
