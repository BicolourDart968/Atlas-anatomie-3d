"""Cuisson des reliefs osseux : régénère models/skeletal.json et lite/skeletal.json à partir des
fichiers d'origine (outils/reliefs/origine/) et de tous les fichiers data/reliefs-geo/<os>.json.

    python outils/reliefs/cuire.py              # test local : tout le squelette, avec le cache
    python outils/reliefs/cuire.py --os femur   # idem, avec le compte rendu détaillé du fémur
    python outils/reliefs/cuire.py --tout       # cache vidé, tout recuit depuis origine/ (fusion)

Chaque maillage cuit est mis en cache (outils/reliefs/cache/) avec l'empreinte de ses données
d'origine et de ses reliefs : seuls les os modifiés sont recalculés. Écrit aussi
data/reliefs-geo/index.json (liste des os, lue par l'application) et la taille de la couche dans
data/index.json.

Pour chaque maillage :
- os décrits dans data/reliefs-geo/ : subdivision locale autour des reliefs (arête ~ largeur / 3),
  déplacement des sommets le long de la normale selon le profil, normales recalculées à partir du
  champ de déplacement (crête douce sans arête de polygone) ; bords des primitives (contact avec le
  cartilage articulaire) bloqués ; jamais plus d'un quart de l'épaisseur locale de l'os.
- tous les os : attribut _RELIEF = (creux, rugosité, 0, 0) par sommet, lu par le matériau des os.
"""
import argparse
import subprocess
import hashlib
import json
import os
import time

import numpy as np
from scipy.spatial import cKDTree

import geo
import glb
from osmod import ICI, RACINE, cache_glb

VERSION = 13  # à incrémenter quand l'algorithme change (invalide le cache)
QUALITES = {  # quantification Draco (position, normale, uv) et arête minimale de subdivision
    'models': dict(q=(14, 10, 8), arete_min=.0013),
    'lite': dict(q=(12, 10, 8), arete_min=.0018),
}
BLOCAGE = .004       # distance au bord d'une primitive sur laquelle le déplacement revient à zéro
# Rugosité : plus de bruit géométrique (sur un maillage de 1 à 2 mm il plissait la surface en papier froissé) ;
# le grain fin (0,5 à 1,5 mm) est rendu par la normale du matériau des os, selon l'attribut de rugosité.
GEO = os.path.join(RACINE, 'data', 'reliefs-geo')
# Lissage des os grossiers (avant les reliefs) : un os est lissé si l'angle médian entre ses faces voisines
# dépasse LISSAGE_SEUIL ; une arête est coupée tant que les normales de ses bouts s'écartent de plus de
# `angle` et qu'elle dépasse `arete_min` ; `tours` de bissection au plus (2 tours ~ un niveau de Loop).
LISSAGE_SEUIL = 8.
# lite (fluide, téléphones) : pas de lissage des os grossiers, il doublait presque le surcoût en triangles
LISSAGE = {'models': dict(angle=20, arete_min=.0012, tours=1),
           'lite': None}
ECART_MAX = .0005    # écart maximal à la forme d'origine (calage des insertions musculaires)
# cartilage articulaire (têtes, condyles) : facettes plus visibles sous la lumière, lissé plus finement
LISSAGE_CARTILAGE = {'models': dict(angle=12, arete_min=.0012, tours=2),
                     'lite': dict(angle=18, arete_min=.002, tours=1)}
LISSAGE_EXCLUS = ('Ethmoid', 'Sphenoid', 'Palatine')  # os peu visibles : pas de triangles en plus


# ---------------------------------------------------------------------------------------------
def profil(u, forme):
    u = np.abs(u)
    if forme == 'gauss':
        return np.where(u < 1.5, np.exp(-4.5 * u * u), 0)
    return np.where(u < 1, .5 * (1 + np.cos(np.pi * np.minimum(u, 1))), 0)


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def deplier(reliefs):
    """(clé, primitive) pour chaque primitive : un relief à "elements" (même relief sur plusieurs maillages,
    ex. les vertèbres) donne une primitive par élément, qui hérite des champs du relief."""
    for cle, r in reliefs.items():
        if 'elements' in r:
            base = {k: v for k, v in r.items() if k != 'elements'}
            for e in r['elements']:
                yield cle, {**base, **e}
        else:
            yield cle, r


class Champ:
    """Champ de déplacement des reliefs d'un os, évaluable en tout point (repère monde gauche)."""

    def __init__(self, reliefs, surface, cartilage):
        self.items = []
        for cle, r in deplier(reliefs):
            if bool(r.get('cartilage')) != cartilage:
                continue
            it = dict(cle=cle, h=float(r.get('hauteur', 0)), rug=float(r.get('rugosite', 0)),
                      forme=r.get('profil', 'cos'))
            if r['forme'] == 'courbe':
                c = geo.catmull_rom(r['points'], .0005)
                _, _, nc = surface.projeter(c)
                s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]
                larg = float(r['largeur'])
                # crête en dos d'âne mousse : la largeur est celle à mi-hauteur, le pied s'étale sur le double
                # (pente moitié moindre, plus de bourrelet en cordon ni d'ombre en trait sur son flanc)
                hw = larg if it['h'] > 0 and it['forme'] == 'cos' else larg / 2
                it.update(c=c, nc=nc, s=s, Lc=s[-1], arbre=cKDTree(c), hw=hw)
            else:
                sp = np.array(r['spheres'], float)
                _, _, ns = surface.projeter(sp[:, :3])  # normale de surface au centre (test de face)
                it.update(sp=sp, ns=ns, hw=float(sp[:, 3].min()))
                larg = 2 * it['hw']
            it['h'] = max(it['h'], -larg / 4)  # un creux jamais plus profond que le quart de sa largeur
            self.items.append(it)

    def eval(self, p, n):
        """Déplacement h (m) et masque de rugosité aux points p de normale n."""
        h = np.zeros(len(p))
        rug = np.zeros(len(p))
        for it in self.items:
            w = self._poids(it, p, n)
            h += it['h'] * w
            if it['rug']:
                rug = np.maximum(rug, it['rug'] * w)
        return h, rug

    def _poids(self, it, p, n):
        if 'c' in it:
            d, j = it['arbre'].query(p, distance_upper_bound=it['hw'] * 1.5 + .006)
            ok = np.isfinite(d)
            w = np.zeros(len(p))
            if not ok.any():
                return w
            c, pk = it['c'], p[ok]
            # pied sur la courbe : projection sur le segment voisin le plus proche (distance continue le
            # long de la courbe ; au point échantillonné le plus proche, le flanc se hérissait de dents)
            best = None
            for j0 in (np.clip(j[ok] - 1, 0, len(c) - 2), np.clip(j[ok], 0, len(c) - 2)):
                a, ab = c[j0], c[j0 + 1] - c[j0]
                t = np.clip(((pk - a) * ab).sum(1) / np.maximum((ab * ab).sum(1), 1e-18), 0, 1)
                q = a + t[:, None] * ab
                dq = np.linalg.norm(pk - q, axis=1)
                if best is None:
                    best = [dq, q, j0, t]
                else:
                    m = dq < best[0]
                    for v, nv in zip(best, (dq, q, j0, t)):
                        v[m] = nv[m]
            _, q, j0, t = best
            nc = geo.unit(it['nc'][j0] * (1 - t)[:, None] + it['nc'][j0 + 1] * t[:, None])
            sc = it['s'][j0] * (1 - t) + it['s'][j0 + 1] * t
            dv = pk - q
            on = (dv * nc).sum(1)
            dt = np.linalg.norm(dv - on[:, None] * nc, axis=1)
            tap = min(.25 * it['Lc'], .012)
            fin = smoothstep(0, tap, np.minimum(sc, it['Lc'] - sc)) if tap > 0 else 1
            face = np.clip(((n[ok] * nc).sum(1) - .3) / .4, 0, 1)
            w[ok] = profil(dt / it['hw'], it['forme']) * fin * face * np.exp(-(on / .004) ** 2)
            return w
        w = np.zeros(len(p))
        for s, ns in zip(it['sp'], it['ns']):
            # pas sur l'autre face d'une lame mince (aile iliaque, scapula, écaille occipitale)
            face = np.clip(((n * ns).sum(1) + .6) / .3, 0, 1)
            w = np.maximum(w, profil(np.linalg.norm(p - s[:3], axis=1) / s[3], it['forme']) * face)
        return w

    def arete_cible(self, p, arete_min, seg=None):
        """Longueur d'arête visée en p (inf hors des reliefs à sculpter). seg = (a, b) : p est le milieu de
        l'arête ab, et l'arête compte aussi si elle passe près du relief sans que son milieu y soit (longue
        arête d'un maillage grossier qui traverse une ligne étroite)."""
        e = np.full(len(p), np.inf)
        if seg is not None:
            a, ab = seg[0], seg[1] - seg[0]
            ab2 = np.maximum((ab * ab).sum(1), 1e-18)
            def sur_seg(q, k=slice(None)):  # point du segment le plus proche de q
                return a[k] + np.clip(((q - a[k]) * ab[k]).sum(1) / ab2[k], 0, 1)[:, None] * ab[k]
            demi = np.sqrt(ab2) / 2
        for it in self.items:
            if it['h'] == 0:
                continue
            cible = max(arete_min, it['hw'] * 2 / 3)  # largeur / 3
            bande = it['hw'] + cible / 2
            if 'c' in it:
                d, _ = it['arbre'].query(p, distance_upper_bound=bande)
                m = np.isfinite(d)
                if seg is not None:
                    # projections alternées courbe <-> segment : converge vers le croisement
                    k = np.flatnonzero(~m)
                    d, j = it['arbre'].query(p[k], distance_upper_bound=bande + demi.max())
                    proche = d < bande + demi[k]
                    k, j = k[proche], j[proche]
                    for _ in range(3):
                        q = sur_seg(it['c'][j], k)
                        j = it['arbre'].query(q)[1]
                    m[k[np.linalg.norm(it['c'][j] - q, axis=1) < bande]] = True
            else:
                m = np.zeros(len(p), bool)
                for s in it['sp']:
                    m |= np.linalg.norm(p - s[:3], axis=1) < s[3] + cible / 2
                    if seg is not None:
                        m |= np.linalg.norm(sur_seg(np.broadcast_to(s[:3], p.shape)) - s[:3], axis=1) < s[3] + cible / 2
            e[m] = np.minimum(e[m], cible)
        return e


# ---------------------------------------------------------------------------------------------
def subdiviser(pos, nrm, idx, besoin, bloque, orig, rep=None, triangle=False, tours=30, ecart=None):
    """Subdivision conforme par bissection de l'arête la plus longue (triangles de bonne forme), milieux
    posés sur la courbe de Bézier qu'imposent les normales, comme les triangles PN : la surface est
    interpolée, pas rétrécie. besoin(pa, pb, na, nb, milieu, L) : arêtes à couper. Sans `triangle`, une
    arête est coupée si elle en a besoin et qu'elle est la plus longue d'un de ses triangles (reliefs) ;
    avec, la plus longue arête de tout triangle dont une arête en a besoin (lissage). bloque : sommets
    dont les arêtes ne sont jamais coupées (contact avec le cartilage). orig : étiquette par triangle
    (primitive d'origine), transmise aux triangles issus de sa découpe. rep : représentant de chaque
    sommet parmi ses doubles confondus (jonction entre primitives, couture) ; la décision de couper se
    prend sur l'arête soudée, mais chaque copie de l'arête reçoit son propre milieu (même position, même
    normale) : les jonctions restent fermées et chaque primitive garde la topologie de l'origine. ecart :
    bombé maximal d'un milieu par rapport au milieu de la corde (lissage : écart à la forme d'origine borné)."""
    rep = np.arange(len(pos)) if rep is None else rep
    for _ in range(tours):
        e = np.sort(np.concatenate([idx[:, [0, 1]], idx[:, [1, 2]], idx[:, [2, 0]]]), 1)
        u, inv = np.unique(e, axis=0, return_inverse=True)
        inv = inv.reshape(3, -1).T
        uw, winv = np.unique(np.sort(rep[u], 1), axis=0, return_inverse=True)
        winv = winv.reshape(-1)
        a, b = uw[:, 0], uw[:, 1]
        pa, pb, na, nb = pos[a], pos[b], nrm[a], nrm[b]
        d = pb - pa
        mid = (pa + pb) / 2 - ((d * na).sum(1)[:, None] * na - (d * nb).sum(1)[:, None] * nb) / 8
        if ecart is not None:
            bo = mid - (pa + pb) / 2
            lb = np.linalg.norm(bo, axis=1)
            mid = (pa + pb) / 2 + bo * np.minimum(1, ecart / np.maximum(lb, 1e-12))[:, None]
        L = np.linalg.norm(d, axis=1)
        b_ = besoin(pa, pb, na, nb, mid, L)
        tw = winv[inv]
        tl = L[tw]
        ok = np.ones(len(tw), bool) if not triangle else b_[tw].any(1)
        plus_longue = np.zeros(len(uw), bool)
        plus_longue[tw[np.arange(len(tw)), tl.argmax(1)][ok]] = True
        coupe_w = (b_ | triangle) & plus_longue & ~(bloque[a] & bloque[b])
        coupe = coupe_w[winv]
        if not coupe.any():
            break
        nouv = np.full(len(u), -1)
        nouv[coupe] = len(pos) + np.arange(coupe.sum())
        ws = winv[coupe]
        premier = np.full(len(uw), -1)
        premier[ws[::-1]] = nouv[coupe][::-1]  # première copie de chaque arête soudée coupée
        rep = np.r_[rep, premier[ws]]
        pos = np.vstack([pos, mid[ws]])
        nrm = np.vstack([nrm, geo.unit(na[ws] + nb[ws])])
        bloque = np.r_[bloque, np.zeros(coupe.sum(), bool)]
        m = nouv[inv]  # milieux des arêtes (0,1), (1,2), (2,0) de chaque triangle
        k = (m >= 0).sum(1)
        tris, ori = [idx[k == 0]], [orig[k == 0]]
        # rotation pour amener le motif dans une forme canonique
        for nb_ in (1, 2, 3):
            sel = np.flatnonzero(k == nb_)
            if not len(sel):
                continue
            t, mm, o = idx[sel], m[sel], orig[sel]
            if nb_ == 1:
                r = np.argmax(mm >= 0, 1)  # arête coupée r : (r, r+1)
            elif nb_ == 2:
                r = (np.argmax(mm < 0, 1) + 1) % 3  # arêtes coupées r et r+1
            else:
                r = np.zeros(len(sel), int)
            ii = (np.arange(3)[None, :] + r[:, None]) % 3
            t = np.take_along_axis(t, ii, 1)
            mm = np.take_along_axis(mm, ii, 1)
            A, B, C = t[:, 0], t[:, 1], t[:, 2]
            m0, m1, m2 = mm[:, 0], mm[:, 1], mm[:, 2]
            if nb_ == 1:
                tris += [np.c_[A, m0, C], np.c_[m0, B, C]]
                ori += [o, o]
            elif nb_ == 2:
                tris += [np.c_[m0, B, m1]]
                # quadrilatère A m0 m1 C coupé par sa plus courte diagonale
                d1 = np.linalg.norm(pos[A] - pos[m1], axis=1)
                d2 = np.linalg.norm(pos[m0] - pos[C], axis=1)
                q = d1 < d2
                tris += [np.c_[A, m0, m1][q], np.c_[A, m1, C][q], np.c_[A, m0, C][~q], np.c_[m0, m1, C][~q]]
                ori += [o, o[q], o[q], o[~q], o[~q]]
            else:
                tris += [np.c_[A, m0, m2], np.c_[m0, B, m1], np.c_[m2, m1, C], np.c_[m0, m1, m2]]
                ori += [o] * 4
        idx, orig = np.vstack(tris), np.concatenate(ori)
    return pos, nrm, idx, orig


def grouper(prims, ks, autres, echelle=1.):
    """Primitives ks mises bout à bout. Sommets confondus (à un pas de quantification près : chaque
    primitive est quantifiée par Draco sur sa propre boîte) : même position, même normale (moyenne), même
    représentant. bord : sommets du bord de la surface soudée qui touchent `autres` (positions d'une autre
    matière : cartilage, dents). echelle : longueur monde d'une unité locale."""
    pos = np.vstack([prims[k]['pos'] for k in ks])
    dec = np.cumsum([0] + [len(prims[k]['pos']) for k in ks[:-1]])
    idx = np.vstack([prims[k]['idx'] + o for k, o in zip(ks, dec)])
    orig = np.concatenate([np.full(len(prims[k]['idx']), j) for j, k in enumerate(ks)])
    # tolérance : 0,1 mm, mais jamais plus d'un vingtième de l'arête médiane (osselets de l'oreille) ;
    # celle du maillage d'origine si le lissage l'a notée (ses arêtes plus courtes la réduiraient)
    e = np.linalg.norm(pos[idx[:, 0]] - pos[idx[:, 1]], axis=1)
    tol = prims[ks[0]].get('soudure', 0) / echelle or min(geo.SOUDURE / echelle, .05 * np.median(e))
    rep = geo.souder(pos, tol)
    pos = pos[rep]
    nrm = np.zeros_like(pos)
    np.add.at(nrm, rep, np.vstack([prims[k]['nrm'] for k in ks]))
    nrm = geo.unit(nrm[rep])
    bord = geo.sommets_de_bord(idx, rep)
    bord = np.r_[bord, np.zeros(len(pos) - len(bord), bool)][rep]
    if autres:
        bord &= cKDTree(np.vstack(autres)).query(pos)[0] < tol
    else:
        bord[:] = False
    return pos, nrm, idx, orig, rep, bord


def degrouper(prims, ks, pos, nrm, idx, orig):
    """Retour aux primitives d'origine (les sommets d'une jonction sont dupliqués, à l'identique).
    Renvoie, par primitive, les sommets du groupe qu'elle garde."""
    out = []
    for j, kp in enumerate(ks):
        t = idx[orig == j]
        us = np.unique(t)
        ren = np.full(len(pos), -1)
        ren[us] = np.arange(len(us))
        prims[kp].update(pos=pos[us], nrm=nrm[us], idx=ren[t])
        out.append((kp, us))
    return out


def angle_median(prims, ks, echelle=1.):
    """Angle médian (degrés) entre faces voisines de la surface soudée : mesure des facettes visibles."""
    pos, _, idx, _, rep, _ = grouper(prims, ks, [], echelle)
    F = rep[idx]
    fn = geo.unit(np.cross(pos[F[:, 1]] - pos[F[:, 0]], pos[F[:, 2]] - pos[F[:, 0]]))
    E = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1)
    t = np.tile(np.arange(len(F)), 3)
    o = np.lexsort((E[:, 1], E[:, 0]))
    E, t = E[o], t[o]
    j = np.flatnonzero((E[1:] == E[:-1]).all(1))
    if not len(j):
        return 0.
    return float(np.degrees(np.median(np.arccos(np.clip((fn[t[j]] * fn[t[j + 1]]).sum(1), -1, 1)))))


def lisser(prims, cfg, echelle=1., cartilage=False):
    """Lissage des os grossiers, avant les reliefs : subdivision adaptative de la primitive d'os (et des
    bandes de suture, soudées) là où les normales des deux bouts d'une arête s'écartent de plus de
    cfg['angle'], milieux PN (surface interpolée : les sommets d'origine ne bougent pas, l'os ne rétrécit
    pas). Écart à la forme d'origine borné à ECART_MAX. Contact avec le cartilage et les dents tenu.
    cartilage : lisse le cartilage articulaire à la place (tête fémorale, condyles), contact avec l'os tenu.
    Renvoie (angle médian, triangles avant, après) ou None si l'os n'est pas lissé."""
    choisi = lambda p: p['cartilage'] if cartilage else p['os']
    ks = [k for k, p in enumerate(prims) if choisi(p)]
    if not ks:
        return None
    a = angle_median(prims, ks, echelle)
    if a < LISSAGE_SEUIL:
        return None
    autres = [p['pos'] for p in prims if not choisi(p)]
    pos, nrm, idx, orig, rep, _ = grouper(prims, ks, autres, echelle)
    n0 = len(idx)
    # tenus : tous les sommets confondus avec l'autre matière, au bord ou non (vertèbre : l'os continue
    # sous le cartilage costal et partage ses arêtes)
    e = np.linalg.norm(pos[idx[:, 0]] - pos[idx[:, 1]], axis=1)
    tol = min(geo.SOUDURE / echelle, .05 * np.median(e))
    bord = cKDTree(np.vstack(autres)).query(pos)[0] < tol if autres else np.zeros(len(pos), bool)
    cos_max, lmin = np.cos(np.radians(cfg['angle'])), cfg['arete_min'] / echelle
    besoin = lambda pa, pb, na, nb, mid, L: ((na * nb).sum(1) < cos_max) & (L > lmin)
    # écart à la forme d'origine borné (calage des insertions musculaires) : bombé de chaque milieu borné à
    # sa création, partagé entre les passes. Pas de projection sur la surface d'origine : sur un pli du
    # maillage (fosse du maxillaire), le point le plus proche était sur l'autre feuillet et la projection
    # tirait un sommet de 2 mm, d'où une fente.
    pos, nrm, idx, orig = subdiviser(pos, nrm, idx, besoin, bord, orig, rep, triangle=True, tours=cfg['tours'],
                                     ecart=ECART_MAX / echelle / cfg['tours'])
    degrouper(prims, ks, pos, nrm, idx, orig)
    for k in ks:
        prims[k]['soudure'] = tol * echelle  # longueur monde
    return a, n0, len(idx)


def sculpter(prims, reliefs, arete_min, rapport=None):
    """prims : primitives d'un maillage dans le repère monde gauche (triangles orientés vers l'extérieur).
    Les primitives d'os d'un maillage (os et bandes de suture du crâne) sont sculptées ensemble, sommets
    confondus soudés (normale commune, même déplacement) : leurs jonctions restent sans fente. Le cartilage
    est traité à part, et seuls les bords en contact avec l'autre matière sont bloqués.
    Modifie les primitives en place ; renvoie le masque de rugosité par primitive."""
    surf = geo.Surface(np.vstack([p['pos'] for p in prims]),
                       np.vstack([p['idx'] + o for p, o in zip(prims, np.cumsum([0] + [len(p['pos']) for p in prims[:-1]]))]))
    rugs = [np.zeros(len(p['pos'])) for p in prims]
    for cartilage in (False, True):
        ks = [k for k, p in enumerate(prims) if p['cartilage'] == cartilage]
        autres = [p['pos'] for p in prims if p['cartilage'] != cartilage]
        champ = Champ(reliefs, surf, cartilage)
        if not ks or not champ.items:
            continue
        pos, nrm, idx, orig, rep, bord = grouper(prims, ks, autres)
        n0 = len(idx)
        pos0_bord = pos[bord]
        pos, nrm, idx, orig = subdiviser(
            pos, nrm, idx, lambda pa, pb, na, nb, mid, L: L > champ.arete_cible(mid, arete_min, (pa, pb)) * 1.2,
            bord, orig, rep)
        bloc = np.ones(len(pos))
        if len(pos0_bord):
            d, _ = cKDTree(pos0_bord).query(pos)
            bloc = smoothstep(0, BLOCAGE, d)
        h, rug = champ.eval(pos, nrm)
        actif = np.abs(h) > 1e-7
        # bornes : jamais plus d'un quart de l'épaisseur (rayon vers l'intérieur)
        if actif.any():
            i = np.flatnonzero(actif)
            ep = surf.rayons(pos[i] - nrm[i] * 2e-5, -nrm[i], sortie=True)
            lim = np.where(np.isfinite(ep), ep * .25, .002)
            h[i] = np.clip(h[i], -lim, lim)
        k = np.where(actif, h, 0) * bloc
        n_dep = nrm.copy()
        # normales : pente du champ de déplacement, projetée dans le plan tangent
        i = np.flatnonzero(actif)
        if len(i):
            eps = 1.5e-4
            g = np.zeros((len(i), 3))
            ratio = np.where(np.abs(h[i]) > 0, k[i] / np.where(h[i] == 0, 1, h[i]), 0)
            for ax in range(3):
                dp = np.zeros(3)
                dp[ax] = eps
                hp, _ = champ.eval(pos[i] + dp, nrm[i])
                hm, _ = champ.eval(pos[i] - dp, nrm[i])
                g[:, ax] = (hp - hm) / (2 * eps) * ratio
            n = nrm[i]
            g -= (g * n).sum(1)[:, None] * n
            nrm[i] = geo.unit(n - g)
        pos = pos + n_dep * k[:, None]
        rg = rug * bloc
        for kp, us in degrouper(prims, ks, pos, nrm, idx, orig):
            rugs[kp] = rg[us]
        if rapport is not None:
            rapport.append(f"  {'cartilage' if cartilage else 'os'} ({len(ks)} primitive{'s' if len(ks) > 1 else ''}) : "
                           f"{n0} -> {len(idx)} triangles, déplacement max +{k.max() * 1000:.2f} / {k.min() * 1000:.2f} mm, "
                           f"{(np.abs(k) > 1e-5).sum()} sommets déplacés")
    return rugs


def creux(pos, nrm, idx):
    """Occlusion des creux par sommet, 0 (dégagé) à 1 (fond d'un creux), sur deux échelles."""
    ai = geo.aires_sommets(pos, idx)
    c = .6 * geo.cavite(pos, nrm, .01, ai) + .4 * geo.cavite(pos, nrm, .022, ai)
    return np.clip(c * 3.2, 0, 1)


# ---------------------------------------------------------------------------------------------
def empreinte(*objs):
    h = hashlib.sha1(str(VERSION).encode())
    for o in objs:
        h.update(o.tobytes() if isinstance(o, np.ndarray) else json.dumps(o, sort_keys=True).encode())
    return h.hexdigest()[:16]


def lire_geo():
    """Tous les fichiers data/reliefs-geo/<os>.json ; régénère index.json (liste lue par l'application)."""
    noms = sorted(f[:-5] for f in os.listdir(GEO) if f.endswith('.json') and f != 'index.json')
    geo_ = {k: json.load(open(os.path.join(GEO, k + '.json'), encoding='utf8')) for k in noms}
    with open(os.path.join(GEO, 'index.json'), 'w', encoding='utf8', newline='\n') as f:
        json.dump({'os': noms}, f)
    return geo_


def miroir_x(r):
    """Copie d'un relief symétrisée (x -> -x)."""
    x = lambda v: [-v[0]] + list(v[1:])
    s = {k: v for k, v in r.items()}
    for k in ('points', 'spheres'):
        if k in s:
            s[k] = [x(v) for v in s[k]]
    if 'elements' in s:
        s['elements'] = [miroir_x(e) for e in s['elements']]
    return s


def reliefs_du_maillage(geo_, info, noms):
    """Reliefs qui s'appliquent à un maillage (noms : ses nœuds) : ceux dont les maillages (du relief s'il les
    déclare, sinon de l'os) le citent. Un maillage médian (frontal, sphénoïde) qui reçoit un relief d'un os
    pair (fosse temporale) le reçoit aussi en miroir, pour le côté droit ; de même un relief "symetrique"
    (ligne mylo-hyoïdienne de la mandibule, tracée à gauche seulement)."""
    cles, ref, _ = info
    median = not ref.endswith(('.l', '.r'))
    rel = {}
    for c in cles:
        o = geo_[c]
        for k, r in o['reliefs'].items():
            if not set(r.get('maillages') or o.get('maillages_os') or o['maillages']) & noms:
                continue
            rel[f'{c}/{k}'] = r
            if r.get('symetrique') or (median and o['noeud'].endswith('.l')):
                rel[f'{c}/{k}~'] = miroir_x(r)
    return rel


def cuire(qualite, geo_, details, detail_lissage=False):
    cfg = QUALITES[qualite]
    js, b = cache_glb(qualite)
    W = glb.matrices_monde(js)
    zid = glb.noeuds_par_zid(js)
    # maillage -> (os qui le décrivent, nœud de référence, miroir). Les reliefs sont dans le repère monde du
    # côté gauche : on préfère un nœud gauche ou médian ; un maillage propre au côté droit est mis en miroir.
    par_mesh = {}
    for cle, o in geo_.items():
        for nom in o['maillages']:
            if nom not in zid:
                print(f'  {qualite} : nœud absent {nom}')
                continue
            m = js['nodes'][zid[nom]]['mesh']
            cles, ref, miroir = par_mesh.get(m, ([], nom, nom.endswith('.r')))
            if miroir and not nom.endswith('.r'):
                ref, miroir = nom, False
            par_mesh[m] = (cles + [cle] if cle not in cles else cles, ref, miroir)
    noms_mesh = {}
    for nom, n in zid.items():
        noms_mesh.setdefault(js['nodes'][n].get('mesh'), set()).add(nom)
    noeuds_mesh = {m: next((n for n, nd in enumerate(js['nodes']) if nd.get('mesh') == m), None) for m in range(len(js['meshes']))}
    lissages = {}
    sortie = []
    for m, mesh in enumerate(js['meshes']):
        prims = glb.primitives(js, b, m)
        for p, pd in zip(prims, mesh['primitives']):
            mat = js['materials'][pd['material']]['name'] if pd.get('material') is not None else ''
            p['cartilage'] = 'artilage' in mat
            p['os'] = mat.startswith(('ZP_Bone', 'ZP_Suture'))
        rel = reliefs_du_maillage(geo_, par_mesh[m], noms_mesh[m]) if m in par_mesh else {}
        rel_geo = {k: {kk: v for kk, v in r.items() if kk not in ('nom', 'parent', 'type')} for k, r in rel.items()}
        cle_cache = empreinte(*[p['pos'] for p in prims], rel_geo, cfg['arete_min'], par_mesh.get(m, ''),
                              LISSAGE[qualite], LISSAGE_CARTILAGE[qualite], LISSAGE_EXCLUS, LISSAGE_SEUIL, ECART_MAX)
        fic = os.path.join(ICI, 'cache', f'cuit-{qualite}-{m}.npz')
        if os.path.exists(fic):
            z = np.load(fic, allow_pickle=True)
            if str(z['cle']) == cle_cache:
                sortie.append(list(z['prims']))
                # None : tableau à un élément ; (angle, avant, après) : tableau de trois
                v = z['lissage'] if 'lissage' in z else np.array(None, dtype=object)
                lissages[m] = tuple(v.tolist()) if v.size == 3 else v.item()
                continue
        rapport = [] if m in par_mesh else None
        # os grossiers : lissage par subdivision, dans le repère du maillage (échelle de son nœud)
        n_ = noeuds_mesh[m]
        lissages[m] = None
        if n_ is not None:
            ech = abs(np.linalg.det(W[n_][:3, :3])) ** (1 / 3)
            res = [] if not LISSAGE[qualite] or js['nodes'][n_].get('name', '').startswith(LISSAGE_EXCLUS) else [lisser(prims, LISSAGE[qualite], ech)]
            res.append(lisser(prims, LISSAGE_CARTILAGE[qualite], ech, cartilage=True))
            res = [x for x in res if x]
            if res:
                lissages[m] = (max(x[0] for x in res), sum(x[1] for x in res), sum(x[2] for x in res))
        rugs = [np.zeros(len(p['pos'])) for p in prims]
        if m in par_mesh:
            _, nom, miroir = par_mesh[m]
            M = W[zid[nom]].copy()
            if miroir:
                M = np.diag([-1., 1, 1, 1]) @ M
            inv = np.linalg.det(M[:3, :3]) < 0
            Mi = np.linalg.inv(M)
            for p in prims:
                p['pos'] = glb.appliquer(M, p['pos'])
                p['nrm'] = geo.unit(p['nrm'] @ M[:3, :3].T)
                if inv:
                    p['idx'] = p['idx'][:, ::-1]
            rugs = sculpter(prims, rel, cfg['arete_min'], rapport)
            for p in prims:
                p['pos'] = glb.appliquer(Mi, p['pos'])
                p['nrm'] = geo.unit(p['nrm'] @ Mi[:3, :3].T)
                if inv:
                    p['idx'] = p['idx'][:, ::-1]
        # creux : sur toutes les primitives du maillage ensemble
        allp = np.vstack([p['pos'] for p in prims])
        alln = np.vstack([p['nrm'] for p in prims])
        alli = np.vstack([p['idx'] + o for p, o in zip(prims, np.cumsum([0] + [len(p['pos']) for p in prims[:-1]]))])
        cv = creux(allp, alln, alli)
        o = 0
        res = []
        for p, rg in zip(prims, rugs):
            n = len(p['pos'])
            res.append(dict(pos=p['pos'], nrm=p['nrm'], idx=p['idx'], uv=np.c_[cv[o:o + n], rg]))
            o += n
        if rapport is not None and (not details or set(par_mesh[m][0]) & set(details)):
            print(f'  {qualite} maillage {m} ({par_mesh[m][1]}) :')
            print('\n'.join(rapport))
        np.savez_compressed(fic, cle=cle_cache, prims=np.array(res, dtype=object),
                            lissage=np.array(lissages[m], dtype=object))
        sortie.append(res)
    ls = {m: v for m, v in lissages.items() if v}
    if ls:
        print(f'  {qualite} : {len(ls)} maillages lissés, +{sum(v[2] - v[1] for v in ls.values())} triangles')
        if detail_lissage:
            for m, (a, n0, n1) in sorted(ls.items(), key=lambda x: x[1][1] - x[1][2]):
                nom = js['nodes'][noeuds_mesh[m]].get('name', m)
                print(f'    {nom} : angle médian {a:.1f}°, {n0} -> {n1} triangles')
    dest = os.path.join(RACINE, qualite, 'skeletal.json')
    n = glb.ecrire_couche(js, sortie, dest, cfg['q'],
                          extras={'reliefs': f'outils/reliefs/cuire.py v{VERSION}'})
    tri = sum(len(p['idx']) for s in sortie for p in s)
    # contrôle : le fichier écrit se relit avec le décodeur de l'application
    verif = os.path.join(ICI, 'cache', f'verif-{qualite}.glb')
    subprocess.run(['node', os.path.join(ICI, 'decoder.cjs'), dest, verif], check=True, capture_output=True)
    js2, _ = glb.lire_glb(verif)
    zid2 = glb.noeuds_par_zid(js2)
    assert len(js2['nodes']) == len(js['nodes']) and zid2 == zid, 'nœuds différents après relecture'
    print(f'{dest} : GLB {n / 1e6:.2f} Mo, {tri} triangles, {len(zid2)} os relus')
    return n


def main():
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--os', action='append', help='afficher le compte rendu de cet os (répétable)')
    ap.add_argument('--qualite', choices=list(QUALITES), action='append', help='models ou lite (défaut : les deux)')
    ap.add_argument('--lissage', action='store_true', help='détail du lissage des os grossiers, maillage par maillage')
    ap.add_argument('--tout', action='store_true', help='vider le cache et tout recuire depuis origine/ (fusion)')
    args = ap.parse_args()
    t0 = time.time()
    if args.tout:
        cache = os.path.join(ICI, 'cache')
        for f in os.listdir(cache) if os.path.isdir(cache) else []:
            if f.startswith('cuit-') or f.endswith('.glb'):
                os.remove(os.path.join(cache, f))
    geo_ = lire_geo()
    for q in args.qualite or list(QUALITES):
        n = cuire(q, geo_, args.os, args.lissage)
        if q == 'models':
            # taille affichée et barre de progression de la couche
            ip = os.path.join(RACINE, 'data', 'index.json')
            txt = open(ip, encoding='utf8').read()
            idx = json.loads(txt)
            sk = next(s for s in idx['systems'] if s['key'] == 'skeletal')
            ancien = sk['bytes'][0]
            if ancien != n:
                txt = txt.replace('"bytes":[%d]' % ancien, '"bytes":[%d]' % n, 1)
                open(ip, 'w', encoding='utf8').write(txt)
    print(f'{len(geo_)} os à reliefs, {time.time() - t0:.0f} s')
    if not args.tout:
        print('Test local : ne pas commiter models/, lite/, data/index.json ni data/reliefs-geo/index.json '
              '(régénérés par cuire.py --tout à la fusion).')


if __name__ == '__main__':
    main()
