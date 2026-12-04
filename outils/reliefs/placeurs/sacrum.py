"""Sacrum : face pelvienne (crêtes transversales, foramens pelviens), face dorsale (crêtes médiane, médiales
et latérales, gouttières, foramens dorsaux, hiatus et cornes), base (surface articulaire, promontoire,
ailes, processus articulaires), surfaces auriculaires, tubérosités, apex, canal sacral.
Les foramens sont trouvés sur une carte de profondeur (tirs parallèles depuis la face concernée) : un
foramen est un creux étroit et profond par rapport à la surface qui l'entoure."""
import numpy as np
from scipy import ndimage

import geo
from osmod import Os, courbe, zone
from placeurs.rachis import MX, X, composantes, paire

PAS = .001


def repere(o, comps):
    base = next(c for c in comps if abs(c['c'][0]) < .003 and c['n'][1] > .5)
    apex = next(c for c in comps if abs(c['c'][0]) < .003 and c['n'][1] < -.5)
    s = geo.unit(np.array([0, *(base['c'] - apex['c'])[1:]]))
    n = geo.unit(np.cross(X, s))           # normale pelvienne (vers l'avant et le bas)
    return base, apex, s, n


def carte(o, s, n, cote):
    """Carte de profondeur depuis la face pelvienne (cote=+1) ou dorsale (-1) : tirs selon -cote*n
    depuis un plan (x, t) ; renvoie x, t, profondeur (inf = traversée), et la position du plan."""
    P = o.P
    d = cote * n
    h0 = float((P @ d).max()) + .01
    xs = np.arange(P[:, 0].min() - .002, P[:, 0].max() + .002, PAS)
    ts = np.arange((P @ s).min() - .002, (P @ s).max() + .002, PAS)
    # tampon de profondeur : chaque triangle rastérisé, profondeur interpolée, minimum par pixel
    uv = np.c_[(P[:, 0] - xs[0]) / PAS, (P @ s - ts[0]) / PAS]
    z = h0 - P @ d
    prof = np.full((len(xs), len(ts)), np.inf)
    for tri in o.I:
        t, zt = uv[tri], z[tri]
        i0, j0 = np.maximum(np.floor(t.min(0)).astype(int), 0)
        i1, j1 = np.ceil(t.max(0)).astype(int) + 1
        if i1 <= i0 or j1 <= j0:
            continue
        px, py = np.meshgrid(np.arange(i0, i1), np.arange(j0, j1), indexing='ij')
        (x0, y0), (x1, y1), (x2, y2) = t
        den = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
        if abs(den) < 1e-12:
            continue
        l0 = ((y1 - y2) * (px - x2) + (x2 - x1) * (py - y2)) / den
        l1 = ((y2 - y0) * (px - x2) + (x0 - x2) * (py - y2)) / den
        l2 = 1 - l0 - l1
        m = (l0 >= -.01) & (l1 >= -.01) & (l2 >= -.01)
        if not m.any():
            continue
        zz = np.where(m, l0 * zt[0] + l1 * zt[1] + l2 * zt[2], np.inf)
        bloc = prof[i0:i1, j0:j1]
        np.minimum(bloc, zz[:bloc.shape[0], :bloc.shape[1]], out=bloc)
    return xs, ts, prof, h0, d


def foramens(o, s, n, cote, ecart=.004, aire_min=4e-6, taille=13):
    """Creux étroits et profonds d'une face : [(point du bord moyen, rayon, (x, t)), ...]."""
    xs, ts, prof, h0, d = cartes(o, s, n, cote)
    fin = np.isfinite(prof)
    sil = ndimage.binary_fill_holes(fin)
    p = np.where(fin, prof, np.nanmax(np.where(fin, prof, np.nan)) + .03)
    surf = ndimage.grey_opening(p, size=(taille, taille))
    creux = sil & (p - surf > ecart)
    lab, k = ndimage.label(creux)
    out = []
    for j in range(1, k + 1):
        m = lab == j
        if m.sum() * PAS * PAS < aire_min:
            continue
        i, l = np.argwhere(m).mean(0)
        x, t = float(np.interp(i, np.arange(len(xs)), xs)), float(np.interp(l, np.arange(len(ts)), ts))
        niveau = float(np.median(surf[m]))
        c = x * X + t * s + (h0 - niveau) * d
        out.append((c, float(np.sqrt(m.sum() / np.pi) * PAS), (x, t)))
    return out


_CARTES = {}


def cartes(o, s, n, cote):
    if cote not in _CARTES:
        _CARTES[cote] = carte(o, s, n, cote)
    return _CARTES[cote]


def surface(o, s, n, cote, x, t):
    """Point de la face (pelvienne +1, dorsale -1) au-dessus de (x, t), lu sur la carte de profondeur."""
    xs, ts, prof, h0, d = cartes(o, s, n, cote)
    i = int(np.clip(np.round((x - xs[0]) / PAS), 0, len(xs) - 1))
    j = int(np.clip(np.round((t - ts[0]) / PAS), 0, len(ts) - 1))
    v = prof[max(i - 1, 0):i + 2, max(j - 1, 0):j + 2]
    v = v[np.isfinite(v)]
    if not len(v):
        return None
    return o.projeter([x * X + t * s + (h0 - float(v.min())) * d])[0]


def par_niveau(cands, niveaux, tol=.007, xmax=.035):
    """Pour chaque niveau t, le candidat (côté gauche) le plus proche en t, s'il y en a un."""
    out = []
    for tk in niveaux:
        c = [f for f in cands if abs(f[2][1] - tk) < tol and f[2][0] < xmax]
        out.append(max(c, key=lambda f: f[1]) if c else None)
    return out


def placer(js, b):
    o = Os(js, b, 'Sacrum')
    P = o.P
    cart = o.cartilage()
    comps = [c for c in composantes(o, cart[o.I].all(1)) if c['aire'] > 8e-6]
    base, apex, s, n = repere(o, comps)
    out = {}
    T = lambda p: float(np.asarray(p) @ s)
    # foramens pelviens : les quatre paires principales, de haut en bas
    fp = sorted([f for f in foramens(o, s, n, 1) if .008 < f[2][0] < .035 and f[2][1] < T(base['c']) - .01],
                key=lambda f: -f[2][1])
    niveaux = []
    for f in fp:
        if all(abs(f[2][1] - t) > .01 for t in niveaux):
            niveaux.append(f[2][1])
    niveaux = niveaux[:4]
    pel = par_niveau(fp, niveaux)
    dor = par_niveau([f for f in foramens(o, s, n, -1) if f[2][0] > .008], niveaux)
    out['foramens_sacraux_pelviens'] = dict(elements=sum([paire([(f[0], f[1] + .002)]) for f in pel if f], []), hauteur=0)
    out['foramens_sacraux_dorsaux'] = dict(elements=sum([paire([(f[0], f[1] + .002)]) for f in dor if f], []), hauteur=0)
    # crêtes transversales : d'un foramen pelvien à l'autre, sur la face pelvienne
    lignes = []
    for f in pel:
        if not f:
            continue
        x0, t0 = f[2][0] - f[1] - .001, f[2][1]
        pts = [surface(o, s, n, 1, x, t0) for x in np.linspace(-x0, x0, 7)]
        pts = [p for p in pts if p is not None]
        lignes.append(courbe(o.suivre(pts, .003)))
    out['lignes_transverses'] = dict(elements=lignes, largeur=.005, hauteur=.0007)
    # face dorsale : crêtes et gouttières de part et d'autre de la ligne médiane, réglées sur les foramens dorsaux
    dk = [f for f in dor if f]
    t_haut = dk[0][2][1] + .008
    # canal sacral : tirs d'arrière en avant sur la ligne médiane ; un vide entre deux parois = canal
    canal, t_bas_canal, ouvert = [], None, []
    for t in np.arange(t_haut + .01, T(apex['c']), -.003):
        q = surface(o, s, n, -1, 0., t)
        if q is None:
            continue
        e = o.S.rayons(q + n * 2e-5, n)[0]                 # sortie de la paroi dorsale
        if not np.isfinite(e):
            continue
        q2 = q + n * (e + 2e-5)
        g = o.S.rayons(q2 + n * 1e-5, n)[0]                # paroi antérieure du canal
        if np.isfinite(g) and .003 < g < .03:
            canal.append((q2 + n * g / 2, g / 2 + .002))
            t_bas_canal = t
            if e < .0025 and t < dk[-1][2][1]:
                ouvert.append(t)  # paroi dorsale absente ou réduite à un liseré : hiatus
    out['canal_sacral'] = dict(elements=[zone(canal[::2])], hauteur=0)
    # hiatus : sous le dernier niveau où la paroi dorsale ferme le canal
    th = float(np.mean(ouvert)) if ouvert else t_bas_canal - .005
    rh = max(.006, (max(ouvert) - min(ouvert)) / 2 + .003) if ouvert else .006
    qh = surface(o, s, n, -1, 0., th)
    out['hiatus_sacral'] = dict(elements=[zone([(qh, rh)])], hauteur=0)
    m = (np.abs(P[:, 0]) > .003) & (np.abs(P[:, 0]) < .014) & (np.abs(P @ s - th) < .012) & (P[:, 0] > 0)
    corne = o.extreme(m, geo.unit(-n - .6 * s))
    out['cornes_sacrum'] = dict(elements=paire([(corne, .0045)]), hauteur=.0006)
    # crête médiane : du tubercule de S1 au hiatus
    med = [surface(o, s, n, -1, 0., t) for t in np.linspace(t_haut, th + .008, 9)]
    med = o.suivre([p for p in med if p is not None], .002)
    out['crete_sacrale_mediane'] = dict(elements=[courbe(med)], largeur=.007, hauteur=.0012)
    # crêtes médiales (en dedans des foramens dorsaux), latérales (en dehors), gouttières (entre médiane et médiales)
    xi = [(f[2][0] - f[1] - .002, f[2][1]) for f in dk]
    xl = [(f[2][0] + f[1] + .0035, f[2][1]) for f in dk]
    xg = [((.0035 + x - .002) / 2, t) for x, t in xi]

    def trace(xt, prolonge=.006):
        xt = [(xt[0][0], xt[0][1] + prolonge)] + xt + [(xt[-1][0], xt[-1][1] - prolonge)]
        pts = [surface(o, s, n, -1, x, t) for x, t in xt]
        return [p for p in pts if p is not None]
    for cle, xt, sg, prof in (('crete_sacrale_mediale', xi, 1, dict(largeur=.004, hauteur=.0008)),
                              ('crete_sacrale_laterale', xl, 1, dict(largeur=.006, hauteur=.0009, rugosite=.3)),
                              ('gouttieres_sacrales', xg, -1, dict(largeur=.0035, hauteur=-.0006))):
        c = o.suivre(trace(xt), .0015, signe=sg)
        out[cle] = dict(elements=[courbe(c), courbe([p * MX for p in c])], **prof)
    # base, promontoire, ailes, processus articulaires de S1, apex
    rb = float(np.percentile(np.linalg.norm(base['P'] - base['c'], axis=1), 85))
    out['base_sacrum'] = dict(elements=[zone([(base['c'] - base['n'] * .001, rb + .001)])], hauteur=0)
    pro = []
    for x in np.linspace(-.6, .6, 5) * rb:
        mm = (np.abs(P[:, 0] - x) < .0015) & (P @ s > T(base['c']) - .01)
        pro.append(o.extreme(mm, geo.unit(n + .3 * s)))
    out['promontoire'] = dict(elements=[courbe(pro)], largeur=.006, hauteur=0)
    hw = float(base['P'][:, 0].max())
    aile = o.extreme((np.abs(P[:, 0] - hw - .016) < .003) & ~cart, np.array([0, 1., .3]))
    out['aile_sacrum'] = dict(elements=paire([(aile, .012)]), hauteur=0)
    s1 = next(c for c in comps if c['c'][0] > .01 and c['c'][0] < .035 and c['n'][1] > .1)
    r1 = float(np.sqrt(s1['aire'] / np.pi))
    out['processus_articulaire_s1'] = dict(elements=paire([(s1['c'] - s1['n'] * .003, r1 + .003)]), hauteur=0)
    ra = float(np.percentile(np.linalg.norm(apex['P'] - apex['c'], axis=1), 85))
    out['apex_sacrum'] = dict(elements=[zone([(apex['c'] - apex['n'] * .001, ra + .001)])], hauteur=0)
    # surfaces auriculaires et tubérosités
    au = next(c for c in comps if c['c'][0] > .035)
    q = au['P']
    mq = q.mean(0)
    ax = np.linalg.svd(q - mq)[2][0]
    L = float(np.ptp((q - mq) @ ax))
    sph = [(mq + ax * f * L * .33 - au['n'] * .002, L * .25 + .002) for f in (-1, 0, 1)]
    out['surface_auriculaire_sacrum'] = dict(elements=paire(sph), hauteur=0)
    tub = surface(o, s, n, -1, float(au['c'][0]) - .014, T(au['c']) + .006)
    out['tuberosite_sacrale'] = dict(elements=paire([(tub, .009)]), hauteur=.0008, rugosite=.6)
    return out
