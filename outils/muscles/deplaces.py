"""Liste des pièces déplacées de plus de 1 mm par data/muscles.json : nerfs et vaisseaux voisins sont à réauditer.

    python outils/muscles/deplaces.py DOSSIER        # écrit outils/muscles/deplaces.json"""
import json, sys
import numpy as np
from scipy.spatial import cKDTree
from corps import ICI, MU, charger
import regles as RG
from audit import noms
G = charger(sys.argv[1]); R = RG.charger(); I = RG.index(); fr = noms(G); L = []
OS = {c: [(b, cKDTree(G.points(b)[0])) for b in G.m if G.sys(b) == 'skeletal' and not b.endswith('.r' if c == 'l' else '.l')] for c in 'lr'}
VOIS = [(b, cKDTree(G.points(b)[0])) for b in G.m if G.sys(b) in ('nervous', 'arteries', 'veins')]
for i, V0 in G.brut.items():
    V = G.m[i][1]
    if V is V0: continue
    d = np.linalg.norm(V - V0, axis=1) * 1e3
    if d.max() < 1: continue
    c = 'r' if G.signe(i) < 0 else 'l'; m = d > 1; P = V0[m]; X = RG.Contexte(G, c); b = min(OS[c], key=lambda o: np.median(o[1].query(P[::max(1, len(P) // 300)])[0]))[0]; f = X.part(b, P * X.sg)
    v = sorted(b for b, T in VOIS if (G.boite[b][0] <= P.max(0) + .003).all() and (G.boite[b][1] >= P.min(0) - .003).all() and T.query(P, distance_upper_bound=.003)[0].min() < .003); milieu = i[-2:] not in ('.l', '.r') and i + '.l' not in G.m
    L.append({'id': i, 'nom': fr.get(i, ['', i])[1] or fr.get(i, [i])[0], 'cote': 'milieu' if milieu else {'l': 'gauche', 'r': 'droite'}[c], 'region': R.get(G.base(i), {}).get('region', 'suites'), 'max_mm': round(float(d.max()), 1), 'sommets_deplaces_pct': round(100 * float(m.mean()), 1),
              'zone': {'y_mm': [round(float(P[:, 1].min() * 1e3)), round(float(P[:, 1].max() * 1e3))], 'os_voisin': b, 'part_de_l_os': [round(float(f.min()), 2), round(float(f.max()), 2)], 'centre_mm': [round(float(x)) for x in P[d[m].argmax()] * 1e3]}, 'nerfs_et_vaisseaux_a_moins_de_3_mm': v})
L.sort(key=lambda x: (x['region'], -x['max_mm'], x['id'])); open(ICI + '/deplaces.json', 'w', encoding='utf8').write('[\n' + ',\n'.join(json.dumps(x, ensure_ascii=False) for x in L) + '\n]\n'); print(len(L), 'pièces déplacées de plus de 1 mm')
