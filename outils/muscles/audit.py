"""Audit des muscles contre leurs règles (outils/muscles/LISEZMOI.md).

    python outils/muscles/audit.py DOSSIER [--region jambe-pied] [--muscle "Soleus;Plantaris"] [--cote lr] [--tout] [--json f] [--md f] [--sans] [--fichier f]

DOSSIER : extraction de la géométrie avec "?calcul&avant-muscles" (LISEZMOI). Les déplacements de data/muscles.json y sont appliqués avant la
mesure, sauf --sans (modèle avant correction) ; --fichier en lit un autre."""
import argparse, collections, json, os, sys, time
import corps
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.sparse import coo_matrix
from scipy.sparse.csgraph import connected_components
from scipy.spatial import cKDTree
from corps import AUTRES, MU, ROOT, charger, souder
import regles as RG

UNIV = {'fiche': 'a une fiche complète (origine, terminaison, au moins deux rapports)', 'nom': 'porte le bon nom', 'continu': "d'un seul tenant (ou le nombre de pièces voulu)", 'os': "n'entre dans aucun os",
        'muscle': "n'entre dans aucun autre muscle", 'fusion': 'la correction ne mêle pas davantage deux muscles unis', 'volume': 'volume plausible', 'symetrie': 'même forme à gauche et à droite', 'surface': 'surface sans pli ni triangle retourné après correction'}

def pieces(G, i):
    """nombre de morceaux séparés de plus de 1 mm, sans compter les éclats (moins de 1 % de la surface)"""
    V, F = G.m[i][1], G.m[i][2]; w, n = souder(V); e = np.vstack([w[F[:, [0, 1]]], w[F[:, [1, 2]]]]); c = connected_components(coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)), False)[1][w]
    P, a, _ = G.points(i); T = cKDTree(V); cp = c[T.query(P)[1]]; L = [k for k in np.unique(cp) if a[cp == k].sum() > .01 * a.sum()]; K = {k: cKDTree(P[cp == k]) for k in L}; E = []
    for x, k in enumerate(L):
        for y, l in enumerate(L[:x]):
            if K[l].query(P[cp == k], distance_upper_bound=.0016)[0].min() < .0016: E.append((x, y))
    E = np.array(E, int).reshape(-1, 2); return connected_components(coo_matrix((np.ones(len(E)), (E[:, 0], E[:, 1])), (len(L), len(L))), False)[0]

def surface(G, i):
    """dégâts d'une correction : part de la surface dont la normale tourne de plus de 40° par rapport à la forme d'origine, étirement extrême des arêtes"""
    V0, V, F = G.brut[i], G.m[i][1], G.m[i][2]; n = lambda V: np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); A, B = n(V0), n(V); a, b = np.linalg.norm(A, axis=1), np.linalg.norm(B, axis=1); ok = a > 1e-10
    c = (A * B).sum(1)[ok] / np.maximum(a[ok] * b[ok], 1e-20); w = a[ok] / a[ok].sum(); return 100 * float(w[c < np.cos(np.radians(40))].sum()), 100 * float(w[c < 0].sum())

def voisins(G, i):
    for b in G.m:
        s = G.sys(b)
        if b != i and s in ('skeletal', MU) and not (s == MU and AUTRES.search(b)) and G.boites(i, b, 0): yield s, b

def intrus(G, i, X=None, fus={}):
    """[(couche, voisin, profondeur maximale mm, % de la surface à plus de 1 mm, hauteur moyenne mm)]"""
    P, a, _ = G.points(i); L = []
    for s, b in voisins(G, i):
        d = G.profond(i, b)
        if fus.get(b): d = np.where(X.garder(fus[b], P), 0, d)  # unis dans cette fenêtre seulement
        m = d > RG.PROF
        if m.any():
            # le maximum est pris au-delà de 0,1 % de la surface : un seul point ne fait pas une règle
            o = np.argsort(-d); k = np.searchsorted(np.cumsum(a[o]), .001 * a.sum()); L.append((s, b, float(d[o[min(k, len(o) - 1)]] * 1e3), float(100 * a[m].sum() / a.sum()), float(P[m][:, 1].mean() * 1e3)))
    return L

def part(G, i, b):
    """(profondeur maximale mm, % de la surface à plus de 1 mm) de i dans b"""
    if not G.boites(i, b, 0): return 0., 0.
    P, a, _ = G.points(i); d = G.profond(i, b); o = np.argsort(-d); k = np.searchsorted(np.cumsum(a[o]), .001 * a.sum()); return float(max(d[o[min(k, len(o) - 1)]], 0) * 1e3), float(100 * a[d > RG.PROF].sum() / a.sum())

def noms(G):
    I = RG.index(); N = {s[0]: I['names'][s[1]] for s in I['structs']}
    for a in json.load(open(ROOT + '/data/ajouts.json', encoding='utf8'))['ajouts']:  # structures ajoutées : leur nom est dans leur propre fichier
        for c in ('', '.l', '.r'): N[a['id'] + c] = [a['id'], a['fr'], a['la']]
    return N

def un(G, X, n, f, N):
    """toutes les règles d'un muscle : [(règle, tient, texte, énoncé, source, limite)]"""
    i = X.id(n); R = []; lim = f.get('limites', {})
    def dire(k, ok, v, txt=None, src='', l=None): R.append(dict(muscle=n, cote=X.c, region=f['region'], regle=k, ok=bool(ok), mesure=v, txt=txt or UNIV.get(k, ''), src=src, limite=l or lim.get(k.split(':')[0])))
    def tente(k, g, r):
        try: ok, v = g()
        except (KeyError, ValueError) as e: ok, v = False, 'ERREUR ' + str(e)
        dire(k, ok, v, r.get('txt'), r.get('src', ''), r.get('limite'))
    autre = f.get('autre', bool(AUTRES.search(n)))  # gaine, bourse, rétinaculum : elle enveloppe ou recouvre, ses contacts ne sont pas des fautes
    if not autre: dire('fiche', f.get('origine') and f.get('fin') and len(f.get('regles', [])) >= 2, '%d origine, %d terminaison, %d rapports' % (len(f.get('origine', [])), len(f.get('fin', [])), len(f.get('regles', []))))
    if 'nom' in f:
        q = f['nom'] if isinstance(f['nom'], dict) else {'fr': f['nom']}; v = N.get(i, ['?', '?', '?']); g = dict(en=v[0], fr=v[1] if len(v) > 1 else '', la=v[2] if len(v) > 2 else ''); g['fr'] = g['fr'] or ''
        dire('nom', all(g.get(k) == x for k, x in q.items()), ' ; '.join('%s « %s »%s' % (k, g.get(k), '' if g.get(k) == x else ' au lieu de « %s »' % x) for k, x in q.items()), src=f.get('nom_src', ''))
    p = pieces(G, i); q = f.get('pieces', 1); dire('continu', p == q, '%d morceau(x), %d voulu(s)' % (p, q))
    fus = RG.fusions(X, f); L = intrus(G, i, X, fus); dit = lambda l: ', '.join('%s %.1f mm sur %.1f %% (y %d)' % (b, d, c, y) for _, b, d, c, y in sorted(l, key=lambda l: -l[2])[:6])
    os_ = [l for l in L if l[0] == 'skeletal']; mu = [l for l in L if l[0] == MU and (l[1] not in fus or fus[l[1]])]; faux = lambda l: l[2] > RG.MAXI * 1e3 or l[3] > RG.PART
    b = [l for l in os_ if faux(l)]; dire('os', not b, dit(b) or 'rien au-delà du seuil')
    b = [l for l in mu if faux(l)]
    if not autre: dire('muscle', not b, dit(b) or 'rien au-delà du seuil')
    if fus:
        # recouvrements admis : la correction ne doit pas en créer un au-delà du seuil. Ceux d'origine sont dits.
        E = []; ok = True
        for b in fus:
            bouge = any(k in G.brut and G.m[k][1] is not G.brut[k] for k in (i, b)); c = part(G, i, b)
            if bouge: a = part(_G0, i, b); ok &= not (faux((0, 0) + c) and not faux((0, 0) + a)); E.append((c[0], b, '%.1f mm sur %.1f %%, avant %.1f mm sur %.1f %%' % (*c, *a)))
            else: E.append((c[0], b, '%.1f mm sur %.1f %%' % c))
        dire('fusion', ok, ', '.join(b + ' ' + t for c, b, t in sorted(E, reverse=True)[:6] if c > 1) or 'rien au-delà de 1 mm')
    if f.get('volume'): v = G.volume(i); a, b = f['volume']; dire('volume', a <= v <= b, '%.1f cm³ (voulu : %g à %g)' % (v, a, b), src=f.get('volume_src', ''))
    if i[-2:] in ('.l', '.r') and i[:-1] + ('r' if X.c == 'l' else 'l') in G.m:
        P = G.points(i)[0]; d = G.arbre(i[:-1] + ('r' if X.c == 'l' else 'l')).query(P * [-1, 1, 1])[0]; dire('symetrie', d.max() < .004, 'écart maximal %.1f mm' % (d.max() * 1e3))
    if i in G.brut and G.m[i][1] is not G.brut[i]: t, r = surface(G, i); dire('surface', t <= 2 and r <= .2, '%.2f %% de la surface tournée de plus de 40°, %.2f %% retournée' % (t, r))
    for o in f.get('origine', []): tente('origine', lambda: RG.attache(X, n, o), o)
    for o in f.get('fin', []): tente('terminaison', lambda: RG.attache(X, n, o), o)
    for r in f.get('regles', []):
        if r.get('seul', X.c) == X.c: tente('rapport:' + r['t'], lambda: RG.mesure(X, n, r), r)
    return R

def init(d, sans, fichier):
    global _G, _G0, _X, _N; _G = charger(d, sans, fichier); _G0 = corps.origine(_G); _X = {c: RG.Contexte(_G, c) for c in 'lr'}; _N = noms(_G)
def tache(t): n, f, c = t; return un(_G, _X[c], n, f, _N)

def auditer(d, J, cotes='lr', sans=False, fichier=None, fils=2):
    T = [(n, f, c) for n, f in J.items() for c in cotes if c == 'l' or f.get('cote') != 0]
    corps.creneau(); corps.nettoyer(d)
    if fils == 1 or len(T) < 4: init(d, sans, fichier); return [r for t in T for r in tache(t)]
    with ProcessPoolExecutor(fils, initializer=init, initargs=(d, sans, fichier)) as X: return [r for l in X.map(tache, T, chunksize=2) for r in l]

COTE = {'l': 'gauche', 'r': 'droite'}
def tableau(R):
    L = ['| Région | Côté | Règles tenues | Muscles conformes | Échecs expliqués par une limite | Échecs sans explication |', '|---|---|---|---|---|---|']; g = collections.OrderedDict()
    for r in R: g.setdefault((r['region'], r['cote']), []).append(r)
    g[('**Total**', '')] = R
    for (a, c), l in sorted(g.items(), key=lambda x: (x[0][0][0] == '*', x[0])):
        m = collections.defaultdict(bool)
        for r in l: m[r['muscle'], r['cote']] |= not r['ok']
        L.append('| %s | %s | %d/%d | %d/%d | %d | %d |' % (a, COTE.get(c, ''), sum(r['ok'] for r in l), len(l), sum(not v for v in m.values()), len(m), sum(not r['ok'] and bool(r['limite']) for r in l), sum(not r['ok'] and not r['limite'] for r in l)))
    return L
def par_regle(R):
    L = ['| Règle | Tenues |', '|---|---|']; g = collections.defaultdict(list)
    for r in R: g[r['regle']].append(r['ok'])
    return L + ['| %s%s | %d/%d |' % (k, ' (' + UNIV[k] + ')' if k in UNIV else '', sum(v), len(v)) for k, v in sorted(g.items())]
def detail(R, cote='l', tout=False):
    L = []; g = collections.OrderedDict()
    for r in R:
        if r['cote'] == cote: g.setdefault((r['region'], r['muscle']), []).append(r)
    z = None
    for (a, n), l in g.items():
        b = [r for r in l if tout or not r['ok']]
        if not b: continue
        if a != z: L += ['', '### ' + a, '']; z = a
        L.append('- **%s** : %d/%d' % (n, sum(r['ok'] for r in l), len(l)))
        L += ['  - %s%s : %s%s%s' % ('' if not r['ok'] else 'juste, ', r['regle'], r['txt'] and r['txt'] + ' — ', r['mesure'], ' (limite : %s)' % r['limite'] if r['limite'] and not r['ok'] else '') for r in b]
    return L

if __name__ == '__main__':
    p = argparse.ArgumentParser(); p.add_argument('dossier'); p.add_argument('--region'); p.add_argument('--muscle'); p.add_argument('--cote', default='lr'); p.add_argument('--tout', action='store_true'); p.add_argument('--json'); p.add_argument('--md'); p.add_argument('--sans', action='store_true'); p.add_argument('--fichier'); p.add_argument('--fils', type=int, default=2); p.add_argument('--titre', default='Audit des muscles')
    o = p.parse_args(); t = time.time(); J = RG.charger(o.region)
    if o.muscle: q = [x.strip().lower() for x in o.muscle.split(';')]; J = {k: v for k, v in J.items() if any(x in k.lower() for x in q)}
    R = auditer(o.dossier, J, o.cote, o.sans, o.fichier, o.fils)
    print('\n'.join(tableau(R) + ([] if o.md else sum((['', '## ' + COTE[c]] + detail(R, c, o.tout) for c in o.cote), []))))
    if o.json: json.dump(R, open(o.json, 'w', encoding='utf8'), ensure_ascii=False, indent=0)
    if o.md:
        L = ['# ' + o.titre, '', 'Commande : `python outils/muscles/audit.py DOSSIER%s --md …` (règles : `outils/muscles/LISEZMOI.md`).' % (' --sans' if o.sans else ''), '', '## Scores', ''] + tableau(R) + ['', '## Par règle', ''] + par_regle(R) + ['', '## Écarts, côté gauche'] + detail(R, 'l')
        cle = lambda c: {(r['muscle'], r['regle'], r['txt'], r['src']): (r['ok'], r) for r in R if r['cote'] == c}; A, B = cle('l'), cle('r'); D = [v[1] for k, v in B.items() if k not in A or A[k][0] != v[0]]
        L += ['', '## Écarts, côté droit', '', 'Mêmes écarts qu\'à gauche%s.' % (', sauf :' if D else '')] + ['- **%s**, %s : %s, %s' % (r['muscle'], r['regle'], 'juste à droite seulement' if r['ok'] else 'faux à droite seulement', r['mesure']) for r in D]
        open(o.md, 'w', encoding='utf8').write('\n'.join(L) + '\n')
    print('%.0f s' % (time.time() - t), file=sys.stderr)
