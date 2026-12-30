"""Tissu manquant et recouvrements : une vraie coupe n'a ni trou ni double matière.
   python -X utf8 outils/snc/vides.py DOSSIER [IMAGE.png]
Grille de 1 mm. Vide : point hors de toute structure et hors des ventricules, enfermé dans l'enveloppe du cerveau (fermeture de 7 mm, puis retrait de
4 mm : les sillons et citernes ouverts ne comptent presque pas). Recouvrement : point dans deux structures qui ne s'emboîtent pas."""
import sys, os
os.environ['ATLAS_DOSSIER'] = sys.argv[1]; image = sys.argv[2] if len(sys.argv) > 2 else None; sys.argv = [sys.argv[0], sys.argv[1]]
import numpy as np
from scipy.ndimage import binary_closing, binary_erosion, generate_binary_structure, iterate_structure
import audit as a
H = 1.; LO = np.array([-72., -62, -102]); n = np.array([146, 166, 184]); P = np.stack(np.meshgrid(*[np.arange(k) for k in n], indexing='ij'), -1).reshape(-1, 3) * H + LO
nom = {s[0]: a.N[s[1]][0] for s in a.X['structs']}
FAISCEAUX = set(a.groupe('Cerebral tracts')); CONTENUS = FAISCEAUX | set(a.groupe('Thalamic nuclei')) | set(a.groupe('Hypothalamic nuclei')) | {'White matter of telencephalon'}
M = {}; tout = np.zeros(len(P), bool)
for i in sorted(a.SNC):
    if a.descend(next(s[4] for s in a.X['structs'] if s[0] == i), 'Spinal cord'): continue
    f = a.forme(i)
    if f.lo[1] < -70: continue
    w = np.flatnonzero(((P >= f.lo - 1) & (P <= f.hi + 1)).all(1)); m = w[f.dist(P[w]) < 0]; tout[m] = True; M[i] = m
T = tout.reshape(n); b = iterate_structure(generate_binary_structure(3, 1), 7); env = binary_erosion(binary_closing(np.pad(T, 10), b), iterate_structure(generate_binary_structure(3, 1), 4))[10:-10, 10:-10, 10:-10]
vide = (env & ~T).ravel(); print('enveloppe %.0f cm³, vide %.1f cm³' % (env.sum() / 1e3, vide.sum() / 1e3))
def zone(t, lo, hi): m = ((np.abs(P[:, :1]) >= lo[0]) & (np.abs(P[:, :1]) <= hi[0])).ravel() & (P[:, 1:] >= lo[1:]).all(1) & (P[:, 1:] <= hi[1:]).all(1); e = m & env.ravel(); print(f'  {t:46} {vide[m].sum() / 1e3:6.1f} cm³ de vide sur {e.sum() / 1e3:.0f} ({vide[m].sum() / max(1, e.sum()):.0%})')
zone('noyaux gris et région sous-thalamique', [0, 5, -28], [32, 45, 36]); zone('cervelet et toit du V4', [0, -42, -82], [50, 12, -26]); zone('vallée sylvienne et insula', [32, 5, -30], [55, 50, 40]); zone('tronc cérébral', [0, -60, -26], [22, 18, 10]); zone('face médiale devant le genou du corps calleux', [0, 15, 36], [14, 62, 62])
ids = [i for i in M if nom[i] not in CONTENUS]; compte = np.zeros(len(P), np.int8)
for i in ids: compte[M[i]] += 1
C = []; S = {i: set(M[i].tolist()) if len(M[i]) < 3e5 else None for i in ids}
for x, i in enumerate(ids):
    for j in ids[x + 1:]:
        if i.endswith('.r') or j.endswith('.r'): continue
        A, B = a.forme(i), a.forme(j)
        if (A.lo > B.hi).any() or (B.lo > A.hi).any(): continue
        k = len(S[i] & S[j]); m = min(len(S[i]), len(S[j]))
        if k > 60 and k / m < .8: C.append((k, k / m, nom[i], nom[j]))
print('Recouvrements (moitié gauche et médianes), mm³ et part de la plus petite :')
for k, q, i, j in sorted(C, reverse=True)[:45]: print(f'  {k:6} {q:4.0%}  {i}  /  {j}')
if image:
    import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
    V = vide.reshape(n); fig, ax = plt.subplots(1, 4, figsize=(22, 6)); R = T * .35 + V * 1.
    for q, (t, s) in zip(ax, (('frontale z=3', R[:, :, int(3 - LO[2])].T), ('frontale z=-42', R[:, :, int(-42 - LO[2])].T), ('horizontale y=22', R[:, int(22 - LO[1])].T), ('horizontale y=-14', R[:, int(-14 - LO[1])].T))): q.imshow(s, origin='lower', cmap='inferno', vmin=0, vmax=1); q.set_title(t + ' : vide en jaune'); q.axis('off')
    fig.tight_layout(); fig.savefig(image, dpi=70)
