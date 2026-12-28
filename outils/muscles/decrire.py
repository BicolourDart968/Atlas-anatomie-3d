"""Aide à l'écriture des fiches : où sont les reliefs d'un os, qui sont les voisins d'un muscle. Sert à traduire une phrase d'anatomie en zone
(part de la longueur d'un os, face, repère), jamais à recopier la position du modèle comme si elle était juste.

    python outils/muscles/decrire.py DOSSIER "Humerus"               # axes, repères et leur part le long de l'os
    python outils/muscles/decrire.py DOSSIER "Brachialis muscle"     # étendue, os touchés, voisins
    python outils/muscles/decrire.py DOSSIER --cherche tibialis      # noms exacts des structures"""
import sys
import numpy as np
from scipy.spatial import cKDTree
from corps import MU, AUTRES, charger
import regles as RG
G = charger(sys.argv[1], True); X = RG.Contexte(G, 'l'); I = RG.index(); fr = {s[0]: I['names'][s[1]] for s in I['structs']}
if sys.argv[2] == '--cherche':
    for q in sys.argv[3:]:
        for i in G.m:
            if not i.endswith('.r') and (q.lower() in i.lower() or q.lower() in ' '.join(str(x) for x in fr.get(i, [])).lower()): print(G.sys(i), '|', G.base(i), '|', fr.get(i, ['', ''])[:3])
    sys.exit()
for n in sys.argv[2:]:
    i = X.id(n); P, a, N = X.pts(n); lo, hi = P.min(0) * 1e3, P.max(0) * 1e3; print('\n==', i, fr.get(i), '\n  x (dedans->dehors) %.0f à %.0f, y (bas->haut) %.0f à %.0f, z (arrière->avant) %.0f à %.0f mm ; volume %.1f cm³' % (lo[0], hi[0], lo[1], hi[1], lo[2], hi[2], G.volume(i)))
    if G.sys(i) != MU:
        ax = 'xyz'[int(np.argmax(hi - lo))]; print('  « f » : le long de', ax)
        for l in I['landmarks']:
            if I['structs'][l[1]][0] == i:
                m = I['names'][l[0]][0]
                for q in X.reperes(m, i): print('  %-60s f %.3f  sup %.2f ant %.2f med %.2f   (%.0f, %.0f, %.0f)' % (m, X.part(i, q[None])[0], *(X.part(i, q[None], k)[0] for k in ('sup', 'ant', 'med')), *(q * 1e3)))
    else:
        T = G.arbre(i)
        for b in G.m:
            if b == i or G.sys(b) not in ('skeletal', MU) or not G.boites(i, b): continue
            d = T.query(G.points(b)[0])[0]; m = d < .002
            if m.any():
                Q = X.pts(b)[0][m]; f = X.part(b, Q); print('  %s %-52s touche sur %5.1f cm² ; y %.0f à %.0f' % ('os    ' if G.sys(b) == 'skeletal' else 'autre ' if AUTRES.search(b) else 'muscle', b, G.points(b)[1][m].sum() * 1e4, Q[:, 1].min() * 1e3, Q[:, 1].max() * 1e3) + (' ; f %.2f à %.2f' % (np.quantile(f, .02), np.quantile(f, .98)) if G.sys(b) == 'skeletal' else ''))
