"""Méninges : régénère la tente du cervelet (nervous-2.json, nœuds « Tentorium cerebelli.l/.r ») et le
sinus droit (cardiovascular-3.json, « Straight sinus »), et relève le bord inférieur postérieur de la faux du
cerveau (nervous-1.json, « Falx cerebri ») jusqu'au faîte de la tente, dans models/ et lite/.

    python -X utf8 outils/meninges/meninges.py           # calcule, contrôle, écrit les six fichiers
    python -X utf8 outils/meninges/meninges.py --essai   # calcule et contrôle sans rien écrire

Repère monde du modèle, mètres : x > 0 = gauche, y vers le haut, z vers l'avant. Tout est construit à
gauche puis copié en miroir pour .r.

Tente : nappe de Coons entre quatre bords mesurés sur les maillages (REPÈRES ci-dessous) :
  - grande circonférence (bord adhérent) : processus clinoïde postérieur -> pli pétroclinoïdien postérieur
    (devant le pont) -> apex du rocher -> bord supérieur du rocher (axe du sinus pétreux supérieur) ->
    gouttière du sinus transverse (axe du sinus) -> confluent ; sortie des os (et du cervelet) jusqu'à leur
    surface, sans monter dans le cerveau (degager()) ;
  - petite circonférence (bord libre) : processus clinoïde antérieur -> autour du mésencéphale (~2,5 mm
    du tronc cérébral à sa hauteur, à la hauteur de la base du mésencéphale jusqu'à BORD_LIBRE_Z, au-dessus
    de la grande circonférence au croisement) -> apex de l'incisure, derrière le mésencéphale ;
  - jonction avec la faux du cerveau : ligne médiane de l'apex au confluent (arête du toit) ;
  - pli interclinoïdien : clinoïde antérieur -> clinoïde postérieur.
Les deux circonférences se croisent près de l'apex du rocher : en avant, la nappe forme le toit du sinus
caverneux. La hauteur de la nappe est relaxée comme une membrane tendue (laplacien), bord libre et arête
médiane comme des cordes tendues, entre le cervelet et le sinus caverneux (dessous) et le cerveau (dessus),
mesurés à chaque lancement sur les maillages ; l'artère cérébrale postérieure reste au-dessus et l'artère
cérébelleuse supérieure au-dessous quand le cerveau et le cervelet le permettent. Dalle fermée de
EPAISSEUR mm.
Sinus droit : tube à section triangulaire arrondie (pointe dans la faux) posé sur l'arête médiane, du
crochet postérieur du sinus sagittal inférieur (sous le splénium, emplacement de l'ampoule de Galien) au
confluent (fin du sinus sagittal supérieur, début des sinus transverses).
Faux : maillage d'origine, sommets sous le dessus de la tente remontés dessus (faux()).

Les nœuds remplacés gardent leur nom, zid et matériau ; toutes les autres primitives des fichiers sont
recopiées octet pour octet (blocs Draco inchangés). Relançable : la tente et le sinus droit ne servent pas
d'entrée ; la faux, si (seul son bord relevé change, et un sommet relevé ne bouge plus).
"""
import argparse
import base64
import json
import os
import struct
import subprocess
import sys

import numpy as np
from scipy import sparse
from scipy.sparse.linalg import spsolve
from scipy.spatial import cKDTree

ICI = os.path.dirname(os.path.abspath(__file__))
RACINE = os.path.dirname(os.path.dirname(ICI))
sys.path.insert(0, os.path.join(RACINE, 'outils', 'reliefs'))
import glb  # noqa: E402

QUALITES = {'models': dict(q=(14, 10, 8), nu=57, nv=19, ns=80, np=14),
            'lite': dict(q=(12, 10, 8), nu=33, nv=12, ns=40, np=10)}
EPAISSEUR = .0012          # tente : 1,2 mm
JEU = .0003                # jeu visé entre la dalle et le cervelet / le cerveau
LEVE_MAX = .002            # relèvement maximal d'un sommet de la grille grossière (relever())
LEVE_BORD = .0015          # et d'un sommet du bord adhérent
SINUS_LARGEUR, SINUS_HAUTEUR = .0055, .0040
TENTE, SINUS = ('Tentorium cerebelli.l', 'Tentorium cerebelli.r'), 'Straight sinus'
OS = ('Sphenoid bone', 'Temporal bone.l', 'Temporal bone.r', 'Occipital bone')  # contrôle seulement

FAUX = 'Falx cerebri'      # nervous-1.json : seul son bord inférieur postérieur est relevé (voir faux())
SINUS_CAVERNEUX = ('Cavernous sinus.l', 'Cavernous sinus.r')            # cardiovascular-2 : la tente les coiffe
ARTERES = {'Posterior cerebral artery.l': 'dessus', 'Superior cerebellar artery.l': 'dessous'}  # cardiovascular-2

# ---- repères mesurés sur les maillages (côté gauche) -------------------------------------------------
# clinoïdes : sur l'os, décalés d'environ 0,5 mm vers la surface (le postérieur est aussi devant le pont, dont
# la face antérieure touche le dos de la selle dans ce modèle)
CLINOIDE_ANT = (.0140, 1.6045, .0195)    # pointe postérieure de la petite aile (Sphenoid bone)
CLINOIDE_POST = (.0065, 1.6020, .0085)   # angle supéro-latéral du dos de la selle (Sphenoid bone)
CONFLUENT = (0., 1.5818, -.0775)         # extrémités médiales des sinus transverses, point bas du SSS
# pli pétroclinoïdien postérieur, du clinoïde postérieur à l'apex du rocher : ~1 mm devant la face antérieure
# du pont, au-dessus du sinus caverneux
PETROCLINOIDE = [(.0095, 1.6005, .0086), (.0125, 1.6003, .0075), (.0145, 1.5985, .0058)]
# axe du sinus pétreux supérieur = bord supérieur du rocher (crête de Temporal bone), apex -> latéral
ROCHER = [(.0153, 1.5893, .0035), (.0195, 1.5891, -.0032), (.0239, 1.5890, -.0081), (.0294, 1.5894, -.0105),
          (.0349, 1.5908, -.0130), (.0396, 1.5928, -.0166), (.0437, 1.5942, -.0209), (.0491, 1.5954, -.0239),
          (.0537, 1.5963, -.0283), (.0562, 1.5956, -.0340), (.0590, 1.5935, -.0395)]
# axe du sinus transverse (gouttière de l'occipital), jonction sigmoïde -> confluent
TRANSVERSE = [(.0594, 1.5931, -.0416), (.0585, 1.5923, -.0462), (.0565, 1.5922, -.0522), (.0534, 1.5928, -.0582),
              (.0490, 1.5923, -.0626), (.0438, 1.5911, -.0666), (.0393, 1.5902, -.0712), (.0345, 1.5890, -.0757),
              (.0287, 1.5877, -.0783), (.0223, 1.5861, -.0792), (.0157, 1.5842, -.0796), (.0095, 1.5825, -.0790),
              (.0040, 1.5819, -.0780), CONFLUENT]
# bord libre en plan (x, z) : ~2,5 mm en dehors du tronc cérébral (pédoncules, pont) à la hauteur de la base
# du mésencéphale, apex 7 mm derrière la glande pinéale, au-dessus du culmen et sous le splénium
BORD_LIBRE = [(CLINOIDE_ANT[0], CLINOIDE_ANT[2]), (.0163, .0120), (.0180, .0060), (.0198, 0.), (.0209, -.0060),
              (.0214, -.0110), (.0218, -.0160), (.0210, -.0210), (.0185, -.0250), (.0135, -.0295), (.0070, -.0330),
              (0., -.0355)]
# hauteur du bord libre, du clinoïde antérieur jusqu'à z = BORD_LIBRE_Z : celle de la base du mésencéphale
# (1,601-1,602), au-dessus de la grande circonférence au croisement ; sous le cerveau quand il le permet,
# sinon à BORD_LIBRE_Y[0] (le dessous de l'uncus du modèle descend à 1,597 à côté du pont, voir LISEZMOI)
BORD_LIBRE_Y, BORD_LIBRE_Z = (1.6000, 1.6025), -.0140
# appariement des deux circonférences (paramètre u) : clinoïdes, croisement près de l'apex du rocher,
# jonction pétreux-transverse en face du bord libre derrière le mésencéphale, apex/confluent
U_LIBRE = {0: 0., 4: .25, 7: .5, 11: 1.}
U_ADHERENT = {0: 0., 3 + len(PETROCLINOIDE): .25, 12 + len(PETROCLINOIDE): .5, 25 + len(PETROCLINOIDE): 1.}
SINUS_DEBUT_Z = -.0395     # sous le crochet du sinus sagittal inférieur (sous le splénium)
SINUS_FONDU = .006         # le sinus droit descend au confluent d'origine sur ses 6 derniers mm (dans l'os)
MARGE_OS = .0002           # jeu entre l'extrémité de la dalle et l'os (ou le cervelet) le long du bord adhérent
FAUX_AVANT = .010          # la faux est relevée jusqu'à 10 mm en avant de l'apex (sa languette y plonge dans le culmen)
FAUX_TOL = .0001           # un sommet de la faux moins de 0,1 mm sous la tente est déjà relevé (quantification)


# ---- lecture ----------------------------------------------------------------------------------------
def brut(qualite, couche):
    """GLB non compressé d'une couche (décodé par outils/reliefs/decoder.cjs, mis en cache)."""
    src = os.path.join(RACINE, qualite, couche + '.json')
    dst = os.path.join(ICI, 'cache', f'{qualite}-{couche}.glb')
    if not os.path.exists(dst) or os.path.getmtime(dst) < os.path.getmtime(src):
        os.makedirs(os.path.dirname(dst), exist_ok=True)
        subprocess.run(['node', os.path.join(RACINE, 'outils', 'reliefs', 'decoder.cjs'), src, dst],
                       check=True, capture_output=True)
    js, b = glb.lire_glb(dst)
    return js, b, glb.matrices_monde(js), glb.noeuds_par_zid(js)


def monde(couche, zid):
    """Sommets (repère monde), normales, triangles d'un nœud."""
    js, b, W, Z = couche
    i = Z[zid]
    pr = glb.primitives(js, b, js['nodes'][i]['mesh'])
    m = W[i]
    P = np.vstack([glb.appliquer(m, p['pos']) for p in pr])
    n = np.vstack([p['nrm'] for p in pr]) @ np.linalg.inv(m[:3, :3])
    T = np.vstack([p['idx'] + sum(len(q['pos']) for q in pr[:k]) for k, p in enumerate(pr)])
    return P, n / np.linalg.norm(n, axis=1, keepdims=True), T


def groupes():
    """zid -> noms des groupes de data/index.json (Cerebellum, Brainstem, Cerebrum...)."""
    ix = json.load(open(os.path.join(RACINE, 'data', 'index.json'), encoding='utf8'))
    out = {}
    for s in ix['structs']:
        g, ch = s[4], []
        while 0 <= g < len(ix['groups']):
            ch.append(ix['names'][ix['groups'][g][0]][0])
            g = ix['groups'][g][1]
        out[s[0]] = ch
    return out


def obstacles(qualite):
    """{'cervelet' | 'tronc' | 'cerveau': {zid: (sommets, normales, triangles)}} (repère monde)."""
    g = groupes()
    out = {'cervelet': {}, 'tronc': {}, 'cerveau': {}}
    for c in (brut(qualite, 'nervous-1'), brut(qualite, 'nervous-2')):
        for z in c[3]:
            for k, nom in (('cervelet', 'Cerebellum'), ('tronc', 'Brainstem'), ('cerveau', 'Cerebrum')):
                if nom in g.get(z, []):
                    out[k][z] = monde(c, z)
    return out


def fusion(maillages):
    P = [m[0] for m in maillages]
    T = [m[2] + sum(len(x) for x in P[:i]) for i, m in enumerate(maillages)]
    return np.concatenate(P), np.concatenate(T)


# ---- cartes de hauteur : surface au-dessus / au-dessous de chaque point du plan (x, z) ----------------
H, X0, Z0, NX, NZ = .0005, -.001, -.100, 134, 252


def carte(P, T, mode):
    A, B, C = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
    out = np.full((NX, NZ), -np.inf if mode == 'max' else np.inf)
    xs, zs = np.stack([A[:, 0], B[:, 0], C[:, 0]], 1), np.stack([A[:, 2], B[:, 2], C[:, 2]], 1)
    i0, i1 = np.ceil((xs.min(1) - X0) / H).astype(int), np.floor((xs.max(1) - X0) / H).astype(int)
    j0, j1 = np.ceil((zs.min(1) - Z0) / H).astype(int), np.floor((zs.max(1) - Z0) / H).astype(int)
    den = (B[:, 2] - C[:, 2]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - B[:, 0]) * (A[:, 2] - C[:, 2])
    ok = np.abs(den) > 1e-14
    for di in range(int(max((i1 - i0).max(), 0)) + 1):
        for dj in range(int(max((j1 - j0).max(), 0)) + 1):
            i, j = i0 + di, j0 + dj
            m = ok & (i <= i1) & (j <= j1) & (i >= 0) & (j >= 0) & (i < NX) & (j < NZ)
            px, pz = X0 + i[m] * H, Z0 + j[m] * H
            a, b, c, d = A[m], B[m], C[m], den[m]
            l1 = ((b[:, 2] - c[:, 2]) * (px - c[:, 0]) + (c[:, 0] - b[:, 0]) * (pz - c[:, 2])) / d
            l2 = ((c[:, 2] - a[:, 2]) * (px - c[:, 0]) + (a[:, 0] - c[:, 0]) * (pz - c[:, 2])) / d
            k = (l1 >= -1e-9) & (l2 >= -1e-9) & (l1 + l2 <= 1 + 1e-9)
            y = l1 * a[:, 1] + l2 * b[:, 1] + (1 - l1 - l2) * c[:, 1]
            (np.maximum if mode == 'max' else np.minimum).at(out, (i[m][k], j[m][k]), y[k])
    return out


def enveloppe(M, r=3, sigma=2.):
    """Dessus du cervelet sans ses lamelles : dilatation (r cases) puis flou ; la tente se tend au-dessus
    des sommets des folia au lieu d'épouser leurs creux."""
    from scipy import ndimage
    fini = np.isfinite(M)
    D = ndimage.grey_dilation(np.where(fini, M, 1.5), size=2 * r + 1)
    L = ndimage.gaussian_filter(D, sigma)
    return np.where(fini | (D > 1.5), np.maximum(L, np.where(fini, M, -np.inf)), -np.inf)


def lire_carte(M, x, z, mode):
    """Valeur prudente (max ou min des 4 cases voisines) aux points (x, z) ; ±inf hors carte."""
    fi, fj = (x - X0) / H, (z - Z0) / H
    i, j = np.clip(np.floor(fi).astype(int), 0, NX - 2), np.clip(np.floor(fj).astype(int), 0, NZ - 2)
    v = np.stack([M[i, j], M[i + 1, j], M[i, j + 1], M[i + 1, j + 1]])
    return v.max(0) if mode == 'max' else v.min(0)


# ---- courbes ----------------------------------------------------------------------------------------
def courbe(pts, u, noeuds):
    """Catmull-Rom par les points de contrôle, échantillonnée aux paramètres u ; noeuds {indice du point
    de contrôle: u} fixe le paramètre de certains points (abscisse curviligne entre deux)."""
    p = np.asarray(pts, float)
    q = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]])
    t = np.linspace(0, 1, 40, endpoint=False)[:, None]
    seg = [.5 * (2 * q[i + 1] + (-q[i] + q[i + 2]) * t + (2 * q[i] - 5 * q[i + 1] + 4 * q[i + 2] - q[i + 3]) * t ** 2
                 + (-q[i] + 3 * q[i + 1] - 3 * q[i + 2] + q[i + 3]) * t ** 3) for i in range(len(p) - 1)]
    d = np.vstack(seg + [p[-1:]])
    s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(d, axis=0), axis=1))]
    k = sorted(noeuds)
    su = np.interp(u, [noeuds[i] for i in k], [s[40 * i] for i in k])
    return np.stack([np.interp(su, s, d[:, c]) for c in range(d.shape[1])], 1)


def degager(O, volumes, toit=None, n=12):
    """Bord adhérent : pousse chaque point et le cercle de rayon EPAISSEUR/2 qui l'entoure (extrémité de la dalle,
    quelle que soit son inclinaison) hors des volumes (os, cervelet) vers leur surface la plus proche, à MARGE_OS
    près ; déplacement lissé le long du bord. Le clinoïde postérieur ne bouge pas, le confluent reste dans le
    plan médian. toit(x, z) : le bord ne monte pas au-dessus (sauf s'il y était déjà) ; là où le cerveau du
    modèle entre dans l'os, le bord reste où il était."""
    from scipy import ndimage
    O0, O = O, O.copy()
    t = np.gradient(O, axis=0)
    t /= np.linalg.norm(t, axis=1, keepdims=True)
    a = np.cross(t, [0., 1., 0.])
    a /= np.linalg.norm(a, axis=1, keepdims=True)
    b = np.cross(a, t)
    th = np.linspace(0, 2 * np.pi, 8, endpoint=False)
    cercle = [EPAISSEUR / 2 * (np.cos(x) * a + np.sin(x) * b) for x in th]
    nc = len(cercle) + 1
    for _ in range(n):
        ech = np.concatenate([O] + [O + c for c in cercle])
        dep = np.zeros_like(ech)
        for P, T in volumes:
            d, s = profondeurs(ech, P, T)
            k = d > 0
            v = s[k] - ech[k]
            v *= ((d[k] + MARGE_OS) / np.maximum(np.linalg.norm(v, axis=1), 1e-9))[:, None]
            plus = np.linalg.norm(v, axis=1) > np.linalg.norm(dep[k], axis=1)
            dep[np.where(k)[0][plus]] = v[plus]
        D = dep.reshape(nc, len(O), 3)
        D = D[np.linalg.norm(D, axis=2).argmax(0), np.arange(len(O))]
        if np.linalg.norm(D, axis=1).max() < 2e-5:
            break
        D = ndimage.gaussian_filter1d(ndimage.maximum_filter1d(D, 3, axis=0), 1.5, axis=0)
        D[0] = 0
        D[-1, 0] = 0
        O += D
        if toit is not None:
            O[:, 1] = np.minimum(O[:, 1], np.maximum(O0[:, 1], toit(O[:, 0], O[:, 2])))
    return O


def bords(nu, nv, volumes=(), toit=None):
    """Les quatre bords de la nappe gauche (u : de l'avant vers l'arrière, v : du bord libre au bord adhérent)."""
    u, v = np.linspace(0, 1, nu), np.linspace(0, 1, nv)
    f = courbe(BORD_LIBRE, u, U_LIBRE)                       # (x, z)
    F = np.stack([f[:, 0], np.full(nu, np.nan), f[:, 1]], 1)
    O = degager(courbe([CLINOIDE_POST] + PETROCLINOIDE + ROCHER + TRANSVERSE, u, U_ADHERENT), volumes, toit)
    Q = np.asarray(CLINOIDE_ANT) + v[:, None] * (np.subtract(CLINOIDE_POST, CLINOIDE_ANT))
    R = np.stack([np.zeros(nv), np.full(nv, np.nan), F[-1, 2] + v * (O[-1, 2] - F[-1, 2])], 1)
    return F, O, Q, R


# ---- tente ------------------------------------------------------------------------------------------
def nappe(obs, nu=113, nv=37, volumes=()):
    """Surface moyenne de la tente gauche sur une grille (nu, nv, 3) : Coons en plan, hauteur relaxée."""
    F, O, Q, R = bords(nu, nv, volumes, lambda x, z: plafond(obs, x, z))
    # hauteurs de départ des bords libres : clinoïde antérieur -> apex (1,614) -> confluent
    F[:, 1] = np.interp(np.linspace(0, 1, nu), [0, 1], [CLINOIDE_ANT[1], 1.614])
    R[:, 1] = np.interp(np.linspace(0, 1, nv), [0, 1], [1.614, O[-1, 1]])
    u, v = np.linspace(0, 1, nu)[:, None, None], np.linspace(0, 1, nv)[None, :, None]
    S = ((1 - v) * F[:, None] + v * O[:, None] + (1 - u) * Q[None] + u * R[None]
         - ((1 - u) * (1 - v) * F[0] + u * (1 - v) * F[-1] + (1 - u) * v * O[0] + u * v * O[-1]))
    x, z = S[..., 0], S[..., 2]
    bas = plancher(obs, x.ravel(), z.ravel()).reshape(x.shape)
    haut = plafond(obs, x.ravel(), z.ravel()).reshape(x.shape)
    conflit = bas > haut
    bas[conflit] = haut[conflit] = (bas[conflit] + haut[conflit]) / 2
    # artères : l'ACP passe au-dessus de la tente, l'ACS au-dessous, quand le cerveau et le cervelet le permettent
    e = EPAISSEUR / 2 + JEU
    acs = lire_carte(obs['acs_max'], x.ravel(), z.ravel(), 'max').reshape(x.shape) + e
    acp = lire_carte(obs['acp_min'], x.ravel(), z.ravel(), 'min').reshape(x.shape) - e
    bas, haut = np.minimum(np.maximum(bas, acs), haut), np.maximum(np.minimum(haut, acp), bas)
    conflit = bas > haut
    bas[conflit] = haut[conflit] = (bas[conflit] + haut[conflit]) / 2
    k = np.arange(nu * nv).reshape(nu, nv)
    fixe = np.zeros((nu, nv), bool)
    fixe[:, -1] = fixe[0, :] = True                      # bord adhérent, pli interclinoïdien, confluent
    # bord libre en avant de BORD_LIBRE_Z : à la hauteur de la base du mésencéphale (voir BORD_LIBRE_Y)
    avant = S[:, 0, 2] >= BORD_LIBRE_Z
    fixe[avant, 0] = True
    S[avant, 0, 1] = np.maximum(bas[avant, 0], np.clip(haut[avant, 0], *BORD_LIBRE_Y))
    S[0, 0, 1] = CLINOIDE_ANT[1]
    # membrane : poids = 1 / (distance en plan)² entre voisins de grille (au moins 0,5 mm)
    ar = [(k[1:].ravel(), k[:-1].ravel()), (k[:, 1:].ravel(), k[:, :-1].ravel())]
    # corde : bord libre puis arête médiane, de A_c au confluent ; ses sommets ne suivent qu'elle
    ch = np.r_[k[:, 0], k[-1, 1:]]
    corde = np.zeros(nu * nv, bool)
    corde[ch[1:-1]] = True
    ar = [(a[~corde[a]], b[~corde[a]]) for a, b in ar] + [(b[~corde[b]], a[~corde[b]]) for a, b in ar]
    i0 = np.concatenate([a for a, _ in ar] + [ch[1:-1], ch[1:-1]])
    i1 = np.concatenate([b for _, b in ar] + [ch[:-2], ch[2:]])
    p = S.reshape(-1, 3)
    w = 1 / np.maximum(np.hypot(*(p[i0] - p[i1])[:, [0, 2]].T), .0005) ** 2
    y0, lo, hi = p[:, 1].copy(), bas.ravel(), haut.ravel()
    impose = fixe.ravel().copy()
    val = y0.copy()
    for _ in range(60):   # contraintes actives : un sommet hors des bornes y est fixé, puis on recalcule
        libre = ~impose
        L = sparse.coo_matrix((w, (i0, i1)), shape=(len(p),) * 2).tocsr()
        A = sparse.diags(np.asarray(L.sum(1)).ravel()) - L
        y = val.copy()
        y[libre] = spsolve(A[libre][:, libre].tocsc(), -A[libre][:, impose] @ val[impose])
        dehors = libre & ((y < lo - 1e-6) | (y > hi + 1e-6))
        if not dehors.any():
            break
        val[dehors] = np.clip(y[dehors], lo[dehors], hi[dehors])
        impose |= dehors
    S[..., 1] = y.reshape(nu, nv)
    return S


def echantillonner(S, nu, nv):
    """Grille (nu, nv) par interpolation bilinéaire en (u, v) de la grille fine."""
    a, b = np.linspace(0, S.shape[0] - 1, nu), np.linspace(0, S.shape[1] - 1, nv)
    i, j = np.minimum(a.astype(int), S.shape[0] - 2), np.minimum(b.astype(int), S.shape[1] - 2)
    fa, fb = (a - i)[:, None, None], (b - j)[None, :, None]
    I, J = i[:, None], j[None, :]
    return ((1 - fa) * (1 - fb) * S[I, J] + fa * (1 - fb) * S[I + 1, J]
            + (1 - fa) * fb * S[I, J + 1] + fa * fb * S[I + 1, J + 1])


def plancher(cartes, x, z, cervelet='cervelet_max'):
    """Hauteur minimale de la surface moyenne au-dessus du cervelet ; sur la ligne médiane, au-dessus du
    vermis sur toute la largeur du sinus droit (toit, pas de cran médian) ; en avant, au-dessus du sinus
    caverneux (la tente en forme le toit)."""
    y = np.maximum(lire_carte(cartes[cervelet], x, z, 'max'), lire_carte(cartes['caverneux_max'], x, z, 'max'))
    m = np.abs(x) < 1e-6
    y[m] = np.max([lire_carte(cartes[cervelet], x[m] + dx, z[m], 'max')
                   for dx in np.linspace(0, SINUS_LARGEUR / 2, 7)], 0)
    return y + EPAISSEUR / 2 + JEU


def plafond(cartes, x, z):
    """Hauteur maximale de la surface moyenne sous le cerveau (et sous le tronc cérébral en avant, toit du
    sinus caverneux)."""
    y = lire_carte(cartes['cerveau_min'], x, z, 'min')
    avant = z > 0
    y[avant] = np.minimum(y[avant], lire_carte(cartes['tronc_min'], x[avant], z[avant], 'min'))
    return y - EPAISSEUR / 2 - JEU


def relever(G, cartes, n=4):
    """Grille grossière : les triangles coupent la voûte du cervelet entre deux sommets ; on remonte les
    sommets tant qu'un point des deux triangles d'une maille (découpe de dalle()) passe sous le plancher
    (cervelet réel, sans l'enveloppe des folia), d'au plus LEVE_MAX (près du bord adhérent fixé, le manque ne
    se comble pas)."""
    G, G0 = G.copy(), G
    toit = plafond(cartes, G[..., 0].ravel(), G[..., 2].ravel()).reshape(G.shape[:2])
    w = np.array([(i, j, n - i - j) for i in range(n + 1) for j in range(n + 1 - i) if max(i, j, n - i - j) < n],
                 float).T[:, :, None] / n                # points des triangles, sommets exclus
    for _ in range(20):
        a, b, c, d = G[:-1, :-1, None], G[1:, :-1, None], G[1:, 1:, None], G[:-1, 1:, None]
        P = np.concatenate([w[0] * a + w[1] * b + w[2] * c, w[0] * a + w[1] * c + w[2] * d], 2)
        x, z = P[..., 0].ravel(), P[..., 2].ravel()
        sol = np.maximum(plancher(cartes, x, z, 'cervelet_brut'),     # et au-dessus de l'ACS si le cerveau le permet
                         np.minimum(lire_carte(cartes['acs_max'], x, z, 'max') + EPAISSEUR / 2 + JEU, plafond(cartes, x, z)))
        manque = sol.reshape(P.shape[:-1]) - P[..., 1]
        manque = np.maximum(manque.max(2), 0)
        if manque.max() < 2e-5:
            break
        d = np.zeros(G.shape[:2])
        for di in (0, 1):
            for dj in (0, 1):
                sl = (slice(di, d.shape[0] - 1 + di), slice(dj, d.shape[1] - 1 + dj))
                d[sl] = np.maximum(d[sl], manque)
        d[0], d[-1, -1] = 0, 0             # pli interclinoïdien, confluent fixés
        haut = np.minimum(toit, G0[..., 1] + LEVE_MAX)
        # bord adhérent : un peu au-dessus de la gouttière du sinus transverse si le cervelet la déborde
        haut[:, -1] = G0[:, -1, 1] + LEVE_BORD * (G0[:, -1, 2] < TRANSVERSE[0][2])
        G[..., 1] = np.minimum(G[..., 1] + d, np.maximum(G0[..., 1], haut))
    return G


def dalle(S, ep):
    """Dalle fermée d'épaisseur ep autour de la surface moyenne S (nu, nv, 3) : (positions, normales, triangles)."""
    nu, nv, _ = S.shape
    du, dv = np.gradient(S, axis=0), np.gradient(S, axis=1)
    n = np.cross(dv, du)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    if n[..., 1].mean() < 0:
        n = -n
    k = np.arange(nu * nv).reshape(nu, nv)
    a, b, c, d = k[:-1, :-1].ravel(), k[1:, :-1].ravel(), k[1:, 1:].ravel(), k[:-1, 1:].ravel()
    t = np.r_[np.stack([a, b, c], 1), np.stack([a, c, d], 1)]
    p = S.reshape(-1, 3)
    fn = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]])
    if (fn * n.reshape(-1, 3)[t[:, 0]]).sum() < 0:
        t = t[:, ::-1]
    nn = n.reshape(-1, 3)
    haut, bas = p + nn * ep / 2, p - nn * ep / 2
    N = len(p)
    pos, nrm, tri = [haut, bas], [nn, -nn], [t, t[:, ::-1] + N]
    # bords : arêtes portées par un seul triangle du dessus, dans leur sens du dessus
    e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]])
    cle = np.sort(e, 1)
    _, inv, cnt = np.unique(cle, axis=0, return_inverse=True, return_counts=True)
    m = 2 * N
    for i0, i1 in e[cnt[inv.ravel()] == 1]:
        q = np.array([haut[i1], haut[i0], bas[i0], bas[i1]])
        f = np.cross(q[1] - q[0], q[2] - q[0])
        pos.append(q)
        nrm.append(np.repeat(f[None] / np.linalg.norm(f), 4, 0))
        tri.append(np.array([[m, m + 1, m + 2], [m, m + 2, m + 3]]))
        m += 4
    return np.vstack(pos), np.vstack(nrm), np.vstack(tri)


def miroir(pos, nrm, tri):
    s = np.array([-1., 1, 1])
    return pos * s, nrm * s, tri[:, ::-1]


# ---- sinus droit ------------------------------------------------------------------------------------
def sinus(S, ns, npr):
    """Tube le long de l'arête médiane de la tente (colonne u = 1 de S), du crochet du SSI au confluent."""
    arete = S[-1]                                         # (nv, 3), de l'apex au confluent
    z = np.linspace(SINUS_DEBUT_Z, CONFLUENT[2], ns)
    # dessus de la tente sur l'arête et à une demi-largeur du plan médian (plus bas : toit de la tente)
    plan = S[:, :, [0, 2]].reshape(-1, 2)
    yh = S[..., 1].ravel()
    arbre = cKDTree(plan)

    def y_tente(x, zz):
        d, i = arbre.query(np.stack([x, zz], 1), k=6)
        w = 1 / np.maximum(d, 1e-5) ** 2
        return (yh[i] * w).sum(1) / w.sum(1)
    sol = np.interp(z, arete[::-1, 2], arete[::-1, 1]) + EPAISSEUR / 2 - .0004
    cote = y_tente(np.full(ns, SINUS_LARGEUR / 2), z) + EPAISSEUR / 2 - .0004
    # derniers SINUS_FONDU mm : le tube quitte l'arête (dégagée de l'os) et plonge dans l'occipital jusqu'au
    # confluent d'origine, où finissent le sinus sagittal supérieur et les transverses (section centrée dessus)
    w = np.clip((z - (CONFLUENT[2] + SINUS_FONDU)) / -SINUS_FONDU, 0, 1)
    w = w * w * (3 - 2 * w)
    cote = cote + w * (sol - cote)
    sol = sol + w * (CONFLUENT[1] - SINUS_HAUTEUR / 3 - sol)
    C = np.stack([np.zeros(ns), sol, z], 1)
    T = np.gradient(C, axis=0)
    T /= np.linalg.norm(T, axis=1, keepdims=True)
    N = np.stack([np.zeros(ns), -T[:, 2], T[:, 1]], 1)     # perpendiculaire à la tangente, plan sagittal
    N *= np.sign(N[:, 1:2])
    larg = np.interp(z, [CONFLUENT[2] - .001, CONFLUENT[2] + .005, 0], [.0040, SINUS_LARGEUR, SINUS_LARGEUR])
    # section : toit triangulaire arrondi (pointe dans la faux), plancher en V posé dans la tente
    a = np.linspace(-1, 1, npr // 2 + 1)
    xi = np.r_[a, a[-2:0:-1]]
    haut = np.r_[np.ones(len(a)), np.zeros(len(a) - 2)].astype(bool)
    pos = []
    for k in range(ns):
        h = SINUS_HAUTEUR * (1 - np.abs(xi) ** 1.25)
        drop = (sol[k] - cote[k]) * np.abs(xi)
        eta = np.where(haut, h - drop, -drop - .0003 * (1 - np.abs(xi)))
        pos.append(C[k] + np.outer(xi * larg[k] / 2, [1, 0, 0]) + np.outer(eta, N[k]))
    pos = np.vstack(pos)
    m = len(xi)
    tri = []
    for k in range(ns - 1):
        for i in range(m):
            a0, a1, b0, b1 = k * m + i, k * m + (i + 1) % m, (k + 1) * m + i, (k + 1) * m + (i + 1) % m
            tri += [[a0, b0, b1], [a0, b1, a1]]
    c0, c1 = len(pos), len(pos) + 1
    pos = np.vstack([pos, pos[:m].mean(0), pos[-m:].mean(0)])
    for i in range(m):
        tri += [[c0, i, (i + 1) % m], [c1, (ns - 1) * m + (i + 1) % m, (ns - 1) * m + i]]
    tri = np.array(tri)
    # orientation vers l'extérieur (volume signé positif)
    v = np.einsum('ij,ij->i', pos[tri[:, 0]], np.cross(pos[tri[:, 1]], pos[tri[:, 2]])).sum()
    if v < 0:
        tri = tri[:, ::-1]
    a, b, c = pos[tri[:, 0]], pos[tri[:, 1]], pos[tri[:, 2]]
    fn = np.cross(b - a, c - a)
    nrm = np.zeros_like(pos)
    for i in range(3):
        np.add.at(nrm, tri[:, i], fn)
    return pos, nrm / np.linalg.norm(nrm, axis=1, keepdims=True), tri


# ---- faux du cerveau ---------------------------------------------------------------------------------
def faux(couche, tl, G, cartes):
    """Faux du cerveau d'origine dont le bord inférieur postérieur est relevé jusqu'au dessus de la tente, de
    FAUX_AVANT en avant de l'apex jusqu'au confluent : chaque sommet plus bas que le dessus de la tente (à |x|, z ;
    en avant de l'apex, au-dessus du cervelet seulement) y est remonté. Le bord se pose
    ainsi sur le faîte, dans le sinus droit, sans trou ; le reste de la faux est inchangé. Idempotent : un sommet déjà relevé ne bouge plus."""
    P, n, T = monde(couche, FAUX)
    dessus = carte(tl[0], tl[2], 'max')
    apex = G[-1, 0, 1] + EPAISSEUR / 2
    zone = (P[:, 2] <= G[-1, 0, 2] + FAUX_AVANT) & (P[:, 2] >= min(G[-1, -1, 2], CONFLUENT[2]))  # et derrière le
    # confluent dégagé de l'os, jusqu'au confluent d'origine, là où la tente passe encore au-dessus
    y = lire_carte(dessus, np.abs(P[:, 0]), np.minimum(P[:, 2], G[-1, 0, 2] - H), 'max')
    # en avant de l'apex, la faux d'origine pend en languette sous une fenêtre (y 1,609-1,615 sur ~10 mm, cachée
    # par la tente) et plonge dans le culmen : elle n'est remontée qu'au-dessus du cervelet. La relever jusqu'à
    # l'apex ou au bord libre la montrait en ruban ou en poteau en travers de la fenêtre.
    za = G[-1, 0, 2]
    y = np.where(P[:, 2] > za - H, apex, y)
    av = P[:, 2] > za
    y[av] = np.fmax(plancher(cartes, np.abs(P[av, 0]), P[av, 2], 'cervelet_brut'),
                    lire_carte(dessus, np.abs(P[av, 0]), P[av, 2], 'max'))   # et au-dessus de la tente où elle passe
    bas = zone & np.isfinite(y) & (P[:, 1] < y - FAUX_TOL)     # tolérance : pas de quantification Draco
    P = P.copy()
    P[bas, 1] = y[bas]
    return (P, n, T), int(bas.sum())


def cote_arteres(G, arteres):
    """Sommets d'artère du mauvais côté de la surface moyenne de la tente, dans son emprise : (nombre, écart max)."""
    tl = dalle(G, 1e-6)
    moy = carte(tl[0], tl[2], 'max')
    out = {}
    for nom, (P, _, _) in arteres.items():
        y = lire_carte(moy, P[:, 0], P[:, 2], 'max')
        e = (y - P[:, 1]) * (1 if ARTERES[nom] == 'dessus' else -1)     # > 0 : mauvais côté
        e = e[np.isfinite(e) & (e > 0)]
        out[nom] = (len(e), float(e.max(initial=0)))
    return out


# ---- écriture : remplace les blocs Draco des nœuds visés, recopie les autres octet pour octet ---------
def vers_local(js, zid, pos, nrm, tri):
    m = glb.matrices_monde(js)[glb.noeuds_par_zid(js)[zid]]
    A = m[:3, :3]
    p = (pos - m[:3, 3]) @ np.linalg.inv(A).T
    n = nrm @ A
    n /= np.linalg.norm(n, axis=1, keepdims=True)
    return p, n, (tri[:, ::-1] if np.linalg.det(A) < 0 else tri)


def remplacer(chemin, maillages, q):
    d = json.load(open(chemin, encoding='utf8'))
    b = base64.b64decode(d['glb'])
    off, js, bn = 12, None, None
    while off < len(b):
        n, t = struct.unpack_from('<II', b, off)
        if t == 0x4E4F534A:
            js = json.loads(b[off + 8:off + 8 + n].decode('utf8'))
        elif t == 0x004E4942:
            bn = b[off + 8:off + 8 + n]
        off += 8 + n
    nouveaux = {}
    for zid, (pos, nrm, tri) in maillages.items():
        p, n, t = vers_local(js, zid, pos, nrm, tri)
        prim, = js['meshes'][js['nodes'][glb.noeuds_par_zid(js)[zid]]['mesh']]['primitives']
        # les accesseurs Draco (sans données) sont partagés entre maillages de même taille : on en
        # donne des propres à la primitive remplacée avant de changer leurs comptes
        for cle, i in [*prim['attributes'].items(), ('indices', prim['indices'])]:
            autres = sum(list(q['attributes'].values()).count(i) + (q.get('indices') == i)
                         for m in js['meshes'] for q in m['primitives'])
            if autres > 1:
                js['accessors'].append(dict(js['accessors'][i]))
                if cle == 'indices':
                    prim['indices'] = len(js['accessors']) - 1
                else:
                    prim['attributes'][cle] = len(js['accessors']) - 1
        octets, ids = glb.draco(p, n, t, None, q)
        ext = prim['extensions']['KHR_draco_mesh_compression']
        nouveaux[ext['bufferView']] = octets
        ext['attributes'] = ids
        js['accessors'][prim['attributes']['POSITION']].update(count=len(p), min=p.min(0).tolist(), max=p.max(0).tolist())
        js['accessors'][prim['attributes']['NORMAL']]['count'] = len(p)
        js['accessors'][prim['indices']].update(count=int(t.size), componentType=5125 if len(p) > 65535 else 5123)
    morceaux, taille = [], 0
    for i, v in enumerate(js['bufferViews']):
        o = nouveaux.get(i, bn[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']])
        v.update(byteOffset=taille, byteLength=len(o))
        morceaux += [o, b'\0' * ((4 - len(o) % 4) % 4)]
        taille += len(o) + (4 - len(o) % 4) % 4
    js['buffers'] = [{'byteLength': taille}]
    jb = json.dumps(js, separators=(',', ':'), ensure_ascii=False).encode('utf8')
    jb += b' ' * ((4 - len(jb) % 4) % 4)
    bb = b''.join(morceaux)
    out = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(jb) + 8 + len(bb))
    out += struct.pack('<II', len(jb), 0x4E4F534A) + jb + struct.pack('<II', len(bb), 0x004E4942) + bb
    with open(chemin, 'w', encoding='utf8') as f:
        json.dump({'format': 'glb', 'glb': base64.b64encode(out).decode('ascii')}, f, separators=(',', ':'))
    return len(out)


# ---- contrôles --------------------------------------------------------------------------------------
def penetration(pts, P, T):
    """Profondeur maximale (m) des points dans un volume fermé."""
    return float(profondeurs(pts, P, T)[0].max(initial=0))


def profondeurs(pts, P, T):
    """Profondeur (m) de chaque point dans un volume fermé et point de surface le plus proche : point
    intérieur si la verticale qui en part vers le haut traverse la surface un nombre impair de fois ;
    profondeur = distance à la surface (échantillonnée aux sommets, milieux d'arêtes et centres des triangles)."""
    out, sortie = np.zeros(len(pts)), pts.copy()
    m = np.all((pts >= P.min(0)) & (pts <= P.max(0)), axis=1)
    if not m.any():
        return out, sortie
    X = pts[m]
    A, B, C = P[T[:, 0]], P[T[:, 1]], P[T[:, 2]]
    cx, cz = (A + B + C)[:, 0] / 3, (A + B + C)[:, 2] / 3
    r = np.sqrt(np.max([(Q[:, 0] - cx) ** 2 + (Q[:, 2] - cz) ** 2 for Q in (A, B, C)], 0)).max()
    den = (B[:, 2] - C[:, 2]) * (A[:, 0] - C[:, 0]) + (C[:, 0] - B[:, 0]) * (A[:, 2] - C[:, 2])
    arbre = cKDTree(np.stack([cx, cz], 1))
    dedans = np.zeros(len(X), bool)
    np.seterr(divide="ignore", invalid="ignore")
    for k, cand in enumerate(arbre.query_ball_point(X[:, [0, 2]], r)):
        c = np.array(cand, int)
        if not len(c):
            continue
        a, b, cc, d = A[c], B[c], C[c], den[c]
        px, pz = X[k, 0] + 1.3e-9, X[k, 2] + 0.7e-9          # décalage : pas de passage exact par une arête
        l1 = ((b[:, 2] - cc[:, 2]) * (px - cc[:, 0]) + (cc[:, 0] - b[:, 0]) * (pz - cc[:, 2])) / d
        l2 = ((cc[:, 2] - a[:, 2]) * (px - cc[:, 0]) + (a[:, 0] - cc[:, 0]) * (pz - cc[:, 2])) / d
        ok = (l1 >= 0) & (l2 >= 0) & (l1 + l2 <= 1) & (np.abs(d) > 1e-16)
        y = l1 * a[:, 1] + l2 * b[:, 1] + (1 - l1 - l2) * cc[:, 1]
        dedans[k] = (ok & (y > X[k, 1])).sum() % 2 == 1
    if not dedans.any():
        return out, sortie
    surf = np.vstack([P, (A + B) / 2, (B + C) / 2, (C + A) / 2, (A + B + C) / 3])
    d, i = cKDTree(surf).query(X[dedans])
    k = np.where(m)[0][dedans]
    out[k], sortie[k] = d, surf[i]
    return out, sortie


def controle(titre, pos, tri, obs, seuil=.0005):
    """Profondeur maximale de la pièce (sommets et centres des triangles) dans chaque structure ; affiche
    celles au-delà de `seuil`. Cervelet et tronc (volumes fermés) : en 3D. Cerveau (cortex en nappes
    ouvertes) : à la verticale, sous la face inférieure du cerveau, attribuée à la structure la plus basse."""
    pts = np.vstack([pos, pos[tri].mean(1)])
    res = {z: penetration(pts, P, T) for g in obs if g != 'cerveau' for z, (P, _, T) in obs[g].items()}
    lo, hi = pts.min(0) - .002, pts.max(0) + .002
    proches = [(z, m) for z, m in obs['cerveau'].items() if np.all(m[0].max(0) > lo) and np.all(m[0].min(0) < hi)]
    if proches:
        cartes = np.stack([carte(m[0], m[2], 'min') for _, m in proches])
        i = np.clip(np.round((pts[:, 0] - X0) / H).astype(int), 0, NX - 1)
        j = np.clip(np.round((pts[:, 2] - Z0) / H).astype(int), 0, NZ - 1)
        bas = cartes[:, i, j]
        d = pts[:, 1] - bas.min(0)
        qui = bas.argmin(0)
        for k, (z, _) in enumerate(proches):
            res[z] = float(max(d[(qui == k) & np.isfinite(d)].max(initial=0), 0))
    res = sorted(((v, z) for z, v in res.items()), reverse=True)
    print(f'  {titre} : ' + (', '.join(f'{z} {v * 1000:.1f}' for v, z in res if v > seuil) or 'rien')
          + f' (mm, au-delà de {seuil * 1000:.1f})')
    return res


def bord_libre(qualite, G, obs, cartes):
    """Bord libre en avant de BORD_LIBRE_Z : hauteur, largeur de l'incisure, distance au tronc cérébral,
    enfoncement dans le cerveau (à la verticale)."""
    F = G[:, 0][G[:, 0, 2] >= BORD_LIBRE_Z]
    P, _ = fusion(list(obs['tronc'].values()))
    d = cKDTree(P[P[:, 0] >= 0]).query(F)[0] - EPAISSEUR / 2
    c = F[:, 1] + EPAISSEUR / 2 - lire_carte(cartes['cerveau_min'], F[:, 0], F[:, 2], 'min')
    m = F[:, 2] < .012
    print(f'  {qualite}, bord libre (z {F[:, 2].max() * 1000:+.0f} à {F[:, 2].min() * 1000:+.0f} mm) : y {F[m, 1].min():.4f}-{F[m, 1].max():.4f}'
          f' (z < +12 mm), incisure {2 * G[:, 0, 0].max() * 1000:.1f} mm, dalle à {d.min() * 1000:.1f}-{d[m].max() * 1000:.1f} mm du tronc,'
          f' dans le cerveau jusqu\'à {max(c.max(), 0) * 1000:.1f} mm (z {F[c.argmax(), 2] * 1000:+.0f})')


def construire(qualite):
    """Tente, sinus droit et faux d'une qualité, avec les obstacles utilisés (dict)."""
    cfg = QUALITES[qualite]
    obs = obstacles(qualite)          # chaque niveau s'ajuste à son propre cervelet / cerveau
    cartes = {}
    for k, v in obs.items():
        P, T = fusion(list(v.values()))
        cartes[k + '_max'], cartes[k + '_min'] = carte(P, T, 'max'), carte(P, T, 'min')
    cartes['cervelet_brut'], cartes['cervelet_max'] = cartes['cervelet_max'], enveloppe(cartes['cervelet_max'])
    c2 = brut(qualite, 'cardiovascular-2')
    cav = {z: monde(c2, z) for z in SINUS_CAVERNEUX}
    cartes['caverneux_max'] = carte(*fusion([cav[SINUS_CAVERNEUX[0]]]), 'max')
    art = {z: monde(c2, z) for z in ARTERES}
    acp, acs = (fusion([art[z] for z in ARTERES if ARTERES[z] == s]) for s in ('dessus', 'dessous'))
    cartes['acp_min'], cartes['acs_max'] = carte(*acp, 'min'), carte(*acs, 'max')
    sq = brut(qualite, 'skeletal')
    osx = {z: monde(sq, z) for z in OS}
    # le bord adhérent sort des os et passe au-dessus du cervelet
    volumes = [(P, T) for P, _, T in list(osx.values()) + list(obs['cervelet'].values())]
    G = relever(echantillonner(nappe(cartes, volumes=volumes), cfg['nu'], cfg['nv']), cartes)
    tl = dalle(G, EPAISSEUR)
    fx, nf = faux(brut(qualite, 'nervous-1'), tl, G, cartes)
    return dict(G=G, tl=tl, tr=miroir(*tl), sd=sinus(G, cfg['ns'], cfg['np']), fx=fx, nf=nf, obs=obs,
                os=osx, caverneux=cav, art=art, cartes=cartes)


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--essai', action='store_true', help='ne rien écrire')
    a = ap.parse_args()
    for qualite, cfg in QUALITES.items():
        c = construire(qualite)
        G, tl, tr, sd, fx = c['G'], c['tl'], c['tr'], c['sd'], c['fx']
        print(f'{qualite} : tente {len(tl[2])} triangles par côté, sinus droit {len(sd[2])} triangles,'
              f' faux {len(fx[2])} triangles dont {c["nf"]} sommets relevés')
        o = dict(c['obs'], os=c['os'], caverneux=c['caverneux'])
        controle(f'{qualite}, tente', np.vstack([tl[0], tr[0]]), np.vstack([tl[2], tr[2] + len(tl[0])]), o)
        controle(f'{qualite}, sinus droit', sd[0], sd[2], o)
        controle(f'{qualite}, faux', fx[0], fx[2], dict(o, cerveau={}))
        for nom, (k, e) in cote_arteres(G, c['art']).items():
            print(f'  {qualite}, {nom} : {k} sommets du mauvais côté de la tente ({ARTERES[nom]}), jusqu\'à {e * 1000:.1f} mm')
        bord_libre(qualite, G, c['obs'], c['cartes'])
        if not a.essai:
            # faux déjà relevée : fichier laissé tel quel (le recodage Draco ne rend pas les mêmes octets)
            n1 = remplacer(os.path.join(RACINE, qualite, 'nervous-1.json'), {FAUX: fx}, cfg['q']) if c['nf'] else None
            n2 = remplacer(os.path.join(RACINE, qualite, 'nervous-2.json'), {TENTE[0]: tl, TENTE[1]: tr}, cfg['q'])
            n3 = remplacer(os.path.join(RACINE, qualite, 'cardiovascular-3.json'), {SINUS: sd}, cfg['q'])
            print(f'  {qualite} : GLB nervous-1 {f"{n1} octets" if n1 else "inchangé"}, nervous-2 {n2} octets, cardiovascular-3 {n3} octets')


if __name__ == '__main__':
    main()
