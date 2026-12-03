"""Cuisson des reliefs osseux : régénère models/skeletal.json et lite/skeletal.json à partir des
fichiers d'origine (outils/reliefs/origine/) et de data/reliefs-geo.json.

    python outils/reliefs/cuire.py              # tout le squelette, détaillé et fluide
    python outils/reliefs/cuire.py --os femur   # idem, avec le compte rendu détaillé du fémur

Chaque maillage cuit est mis en cache (outils/reliefs/cache/) avec l'empreinte de ses données
d'origine et de ses reliefs : seuls les os modifiés sont recalculés.

Pour chaque maillage :
- os listés dans reliefs-geo.json : subdivision locale autour des reliefs (arête ~ largeur / 3),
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

import numpy as np
from scipy.spatial import cKDTree

import geo
import glb
from osmod import ICI, RACINE, cache_glb

VERSION = 6  # à incrémenter quand l'algorithme change (invalide le cache)
QUALITES = {  # quantification Draco (position, normale, uv) et arête minimale de subdivision
    'models': dict(q=(14, 10, 8), arete_min=.0013),
    'lite': dict(q=(12, 10, 8), arete_min=.0018),
}
BLOCAGE = .004       # distance au bord d'une primitive sur laquelle le déplacement revient à zéro
RUG_AMP = .00035     # amplitude du bruit géométrique d'une rugosité 1
RUG_ECHELLE = .004   # taille des bosses de ce bruit


# ---------------------------------------------------------------------------------------------
def profil(u, forme):
    u = np.abs(u)
    if forme == 'gauss':
        return np.where(u < 1.5, np.exp(-4.5 * u * u), 0)
    return np.where(u < 1, .5 * (1 + np.cos(np.pi * np.minimum(u, 1))), 0)


def smoothstep(e0, e1, x):
    t = np.clip((x - e0) / (e1 - e0), 0, 1)
    return t * t * (3 - 2 * t)


def bruit(p, echelle):
    """Bruit de valeur 3D déterministe, moyenne nulle, environ dans [-1, 1]."""
    q = p / echelle
    i = np.floor(q).astype(np.int64)
    f = q - i
    f = f * f * f * (f * (f * 6 - 15) + 10)

    def h(di, dj, dk):
        n = ((i[:, 0] + di) * 73856093) ^ ((i[:, 1] + dj) * 19349663) ^ ((i[:, 2] + dk) * 83492791)
        n = (n ^ (n >> 13)) * 1274126177 & 0xffffffff
        return (n & 0xffff) / 32767.5 - 1
    x0 = h(0, 0, 0) * (1 - f[:, 0]) + h(1, 0, 0) * f[:, 0]
    x1 = h(0, 1, 0) * (1 - f[:, 0]) + h(1, 1, 0) * f[:, 0]
    x2 = h(0, 0, 1) * (1 - f[:, 0]) + h(1, 0, 1) * f[:, 0]
    x3 = h(0, 1, 1) * (1 - f[:, 0]) + h(1, 1, 1) * f[:, 0]
    y0 = x0 * (1 - f[:, 1]) + x1 * f[:, 1]
    y1 = x2 * (1 - f[:, 1]) + x3 * f[:, 1]
    return y0 * (1 - f[:, 2]) + y1 * f[:, 2]


class Champ:
    """Champ de déplacement des reliefs d'un os, évaluable en tout point (repère monde gauche)."""

    def __init__(self, reliefs, surface, cartilage):
        self.items = []
        for cle, r in reliefs.items():
            if bool(r.get('cartilage')) != cartilage:
                continue
            it = dict(cle=cle, h=float(r.get('hauteur', 0)), rug=float(r.get('rugosite', 0)),
                      forme=r.get('profil', 'cos'))
            if r['forme'] == 'courbe':
                c = geo.catmull_rom(r['points'], .0005)
                _, _, nc = surface.projeter(c)
                s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(c, axis=0), axis=1))]
                it.update(c=c, nc=nc, s=s, Lc=s[-1], arbre=cKDTree(c), hw=float(r['largeur']) / 2)
            else:
                sp = np.array(r['spheres'], float)
                it.update(sp=sp, hw=float(sp[:, 3].min()))
            self.items.append(it)

    def eval(self, p, n, avec_rug=True):
        """Déplacement h (m) et masque de rugosité aux points p de normale n."""
        h = np.zeros(len(p))
        rug = np.zeros(len(p))
        for it in self.items:
            w = self._poids(it, p, n)
            h += it['h'] * w
            if it['rug']:
                rug = np.maximum(rug, it['rug'] * w)
        if avec_rug:
            g = rug * (bruit(p, RUG_ECHELLE) * .7 + bruit(p, RUG_ECHELLE / 2.3) * .3)
            h += RUG_AMP * g * (np.abs(h) > 0)
        return h, rug

    def _poids(self, it, p, n):
        if 'c' in it:
            d, j = it['arbre'].query(p, distance_upper_bound=it['hw'] * 1.5 + .006)
            ok = np.isfinite(d)
            w = np.zeros(len(p))
            if not ok.any():
                return w
            jj = j[ok]
            dv = p[ok] - it['c'][jj]
            on = (dv * it['nc'][jj]).sum(1)
            dt = np.linalg.norm(dv - on[:, None] * it['nc'][jj], axis=1)
            tap = min(.25 * it['Lc'], .012)
            fin = smoothstep(0, tap, np.minimum(it['s'][jj], it['Lc'] - it['s'][jj])) if tap > 0 else 1
            face = np.clip(((n[ok] * it['nc'][jj]).sum(1) - .3) / .4, 0, 1)
            w[ok] = profil(dt / it['hw'], it['forme']) * fin * face * np.exp(-(on / .004) ** 2)
            return w
        w = np.zeros(len(p))
        for s in it['sp']:
            w = np.maximum(w, profil(np.linalg.norm(p - s[:3], axis=1) / s[3], it['forme']))
        return w

    def arete_cible(self, p, arete_min):
        """Longueur d'arête visée en p (inf hors des reliefs à sculpter)."""
        e = np.full(len(p), np.inf)
        for it in self.items:
            if it['h'] == 0:
                continue
            cible = max(arete_min, it['hw'] * 2 / 3)  # largeur / 3
            if it['rug']:
                cible = min(cible, max(arete_min, RUG_ECHELLE / 2))
            if 'c' in it:
                d, _ = it['arbre'].query(p, distance_upper_bound=it['hw'] + cible / 2)
                m = np.isfinite(d)
            else:
                m = np.zeros(len(p), bool)
                for s in it['sp']:
                    m |= np.linalg.norm(p - s[:3], axis=1) < s[3] + cible / 2
            e[m] = np.minimum(e[m], cible)
        return e


# ---------------------------------------------------------------------------------------------
def subdiviser(pos, nrm, idx, champ, arete_min, bloque):
    """Subdivision conforme des arêtes trop longues dans la zone des reliefs (milieux posés sur la
    courbe de Bézier qu'imposent les normales, comme les triangles PN). bloque : sommets dont les
    arêtes ne sont jamais coupées (bord de la primitive)."""
    for _ in range(30):
        e = np.sort(np.concatenate([idx[:, [0, 1]], idx[:, [1, 2]], idx[:, [2, 0]]]), 1)
        u, inv = np.unique(e, axis=0, return_inverse=True)
        inv = inv.reshape(3, -1).T
        a, b = u[:, 0], u[:, 1]
        pa, pb, na, nb = pos[a], pos[b], nrm[a], nrm[b]
        d = pb - pa
        mid = (pa + pb) / 2 - ((d * na).sum(1)[:, None] * na - (d * nb).sum(1)[:, None] * nb) / 8
        L = np.linalg.norm(d, axis=1)
        cible = champ.arete_cible(mid, arete_min)
        # bissection de l'arête la plus longue (triangles de bonne forme)
        tl = L[inv]
        plus_longue = np.zeros(len(u), bool)
        plus_longue[inv[np.arange(len(inv)), tl.argmax(1)]] = True
        coupe = (L > cible * 1.2) & plus_longue & ~(bloque[a] & bloque[b])
        if not coupe.any():
            break
        nouv = np.full(len(u), -1)
        nouv[coupe] = len(pos) + np.arange(coupe.sum())
        pos = np.vstack([pos, mid[coupe]])
        nrm = np.vstack([nrm, geo.unit(na[coupe] + nb[coupe])])
        bloque = np.r_[bloque, np.zeros(coupe.sum(), bool)]
        m = nouv[inv]  # milieux des arêtes (0,1), (1,2), (2,0) de chaque triangle
        k = (m >= 0).sum(1)
        tris = [idx[k == 0]]
        # rotation pour amener le motif dans une forme canonique
        for nb_ in (1, 2, 3):
            sel = np.flatnonzero(k == nb_)
            if not len(sel):
                continue
            t, mm = idx[sel], m[sel]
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
            elif nb_ == 2:
                tris += [np.c_[m0, B, m1]]
                # quadrilatère A m0 m1 C coupé par sa plus courte diagonale
                d1 = np.linalg.norm(pos[A] - pos[m1], axis=1)
                d2 = np.linalg.norm(pos[m0] - pos[C], axis=1)
                q = d1 < d2
                tris += [np.c_[A, m0, m1][q], np.c_[A, m1, C][q], np.c_[A, m0, C][~q], np.c_[m0, m1, C][~q]]
            else:
                tris += [np.c_[A, m0, m2], np.c_[m0, B, m1], np.c_[m2, m1, C], np.c_[m0, m1, m2]]
        idx = np.vstack(tris)
    return pos, nrm, idx


def sculpter(prims, reliefs, arete_min, rapport=None):
    """prims : primitives d'un maillage dans le repère monde gauche (triangles orientés vers l'extérieur).
    Modifie les primitives en place ; renvoie le masque de rugosité par primitive."""
    surf = geo.Surface(np.vstack([p['pos'] for p in prims]),
                       np.vstack([p['idx'] + o for p, o in zip(prims, np.cumsum([0] + [len(p['pos']) for p in prims[:-1]]))]))
    rugs = []
    for p in prims:
        champ = Champ(reliefs, surf, p['cartilage'])
        n0 = len(p['idx'])
        if not champ.items:
            rugs.append(np.zeros(len(p['pos'])))
            continue
        bord = geo.sommets_de_bord(p['idx'])
        bord = np.r_[bord, np.zeros(len(p['pos']) - len(bord), bool)]
        pos, nrm, idx = subdiviser(p['pos'], p['nrm'], p['idx'], champ, arete_min, bord)
        bloc = np.ones(len(pos))
        if bord.any():
            d, _ = cKDTree(p['pos'][bord]).query(pos)
            bloc = smoothstep(0, BLOCAGE, d)
        h, rug = champ.eval(pos, nrm)
        actif = np.abs(h) > 1e-7
        # bornes : jamais plus d'un quart de l'épaisseur (rayon vers l'intérieur)
        if actif.any():
            i = np.flatnonzero(actif)
            ep = surf.rayons(pos[i] - nrm[i] * 2e-5, -nrm[i])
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
        p.update(pos=pos, nrm=nrm, idx=idx)
        rugs.append(rug * bloc)
        if rapport is not None:
            rapport.append(f"  primitive {'cartilage' if p['cartilage'] else 'os'} : {n0} -> {len(idx)} triangles, "
                           f"déplacement max +{k.max() * 1000:.2f} / {k.min() * 1000:.2f} mm")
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


def cuire(qualite, geo_, details):
    cfg = QUALITES[qualite]
    js, b = cache_glb(qualite)
    W = glb.matrices_monde(js)
    zid = glb.noeuds_par_zid(js)
    # maillage -> (os, nœud de référence, miroir)
    par_mesh = {}
    for cle, o in geo_['os'].items():
        for nom in o['maillages']:
            if nom not in zid:
                print(f'  {qualite} : nœud absent {nom}')
                continue
            m = js['nodes'][zid[nom]]['mesh']
            miroir = nom != o['noeud'] and nom.endswith('.r') and o['noeud'].endswith('.l')
            if m not in par_mesh or (par_mesh[m][2] and not miroir):
                par_mesh[m] = (cle, nom, miroir)
    sortie = []
    for m, mesh in enumerate(js['meshes']):
        prims = glb.primitives(js, b, m)
        for p, pd in zip(prims, mesh['primitives']):
            p['cartilage'] = 'artilage' in js['materials'][pd['material']]['name'] if pd.get('material') is not None else False
        rel = geo_['os'][par_mesh[m][0]]['reliefs'] if m in par_mesh else {}
        rel_geo = {k: {kk: v for kk, v in r.items() if kk not in ('nom', 'parent', 'type')} for k, r in rel.items()}
        cle_cache = empreinte(*[p['pos'] for p in prims], rel_geo, cfg['arete_min'], par_mesh.get(m, ''))
        fic = os.path.join(ICI, 'cache', f'cuit-{qualite}-{m}.npz')
        if os.path.exists(fic):
            z = np.load(fic, allow_pickle=True)
            if str(z['cle']) == cle_cache:
                sortie.append(list(z['prims']))
                continue
        rapport = [] if m in par_mesh else None
        rugs = [np.zeros(len(p['pos'])) for p in prims]
        if m in par_mesh:
            cle, nom, miroir = par_mesh[m]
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
        if rapport is not None and (not details or par_mesh[m][0] in details):
            print(f'  {qualite} maillage {m} ({par_mesh[m][1]}) :')
            print('\n'.join(rapport))
        np.savez_compressed(fic, cle=cle_cache, prims=np.array(res, dtype=object))
        sortie.append(res)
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
    args = ap.parse_args()
    geo_ = json.load(open(os.path.join(RACINE, 'data', 'reliefs-geo.json'), encoding='utf8'))
    for q in args.qualite or list(QUALITES):
        n = cuire(q, geo_, args.os)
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


if __name__ == '__main__':
    main()
