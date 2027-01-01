"""Bassin féminin : écrit data/bassin.json (formes) et data/femme.json (noms, groupes, structures). Deux minutes. Méthode et sources : LISEZMOI.md.

    python -X utf8 outils/femme/recaler.py DOSSIER     une fois, avant
    python -X utf8 outils/femme/generer.py DOSSIER     DOSSIER : voir recaler.py
Puis node outils/modeles.mjs et node outils/versions.mjs.

Coordonnées de travail : mm, repère des sources (x > 0 à gauche, y en haut, z en avant ; plan médian x = -9). Le tout est posé à la fin sur la
symphyse de l'atlas. Trois origines, dites dans la fiche de chaque structure : « hra » (reconstruit sur une femme), « atlas » (forme de l'atlas
amenée sur ces os), « schema » (dessiné d'après les ouvrages entre les repères des deux autres)."""
import json, os, pickle, struct, sys, base64
import numpy as np
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter, label
from scipy.spatial import cKDTree
ICI = os.path.dirname(os.path.abspath(__file__)); D = sys.argv[1]
sys.path[:0] = [ICI, os.path.join(ICI, '..', 'snc')]
from formes import Champ, aire, courbe, ecarter, grand, joindre, lisser, par, reduire, tube, volume
from sources import lire

R = lire(D); P = pickle.load(open(os.path.join(D, 'homme.pkl'), 'rb')); O = P['formes']; MIL = -9.
POSE = P['symphyse'] - O['Pubic symphysis'][0].mean(0); POSE[0] = -MIL  # le plan médian de la femme va sur x = 0
# L'ovaire droit des sources touche presque l'os : il ne laisse pas passer les vaisseaux iliaques externes, qui sont en dehors de lui. L'ovaire et le
# bout de la trompe droits sont rapprochés du plan médian, de 8 mm au plus, à la même distance que ceux de gauche.
for k in ('isthmus_of_fallopian_tube_R', 'ampulla_of_uterine_tube_R', 'uterine_tube_infundibulum_R', 'fibria_of_uterine_tube_R', 'right_ovary'):
    V, F = R[k]; t = np.clip((MIL - V[:, 0] - 25) / 30, 0, 1); R[k] = (V + np.c_[8 * t * t * (3 - 2 * t), 0 * t, 0 * t], F)
S = []  # [anglais, français, latin, groupe, côté (0, 1 gauche, 2 droite), couleur, origine, V, F]
OS_, LIG, MUS, ART, VEI, NER = (.80, .72, .56), (.72, .74, .72), (.48, .13, .11), (.65, .05, .04), (.10, .22, .55), (.85, .66, .18)
UTE, COL, CAV, TRO, OVA, VAG, VES, REC, VUL, CLI = (.60, .22, .21), (.72, .36, .33), (.36, .06, .08), (.70, .30, .30), (.80, .70, .62), (.66, .30, .32), (.72, .50, .42), (.62, .38, .32), (.72, .45, .40), (.58, .20, .22)

def pose(en, fr, la, gr, co, src, M, cote=0, tri=None):
    V, F = M
    if tri and len(F) > tri: V, F = reduire(V, F, tri)
    S.append((en, fr, la, gr, cote, co, src, V, F)); print('%-52s %6d tri' % (en + ('', '.l', '.r')[cote], len(F)), flush=True)
def paire(en, fr, la, gr, co, src, f, **k):
    for c in (1, 2): pose(en, fr, la, gr, co, src, f(c), c, **k)
def miroir(M, c):  # dessiné à gauche ; c = 2 : à droite
    V, F = M; return M if c == 1 else (V * [-1, 1, 1] + [2 * MIL, 0, 0], F[:, ::-1])

# ---- Champs et maillages
def boucher(V, F, creux=None):
    """Ferme les bords libres par un éventail ; creux = (point, profondeur) : le bord le plus proche du point est fermé en entonnoir."""
    e = np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]); n = len(V) + 1; cle = e[:, 0] * n + e[:, 1]; libre = e[~np.isin(cle, e[:, 1] * n + e[:, 0])]; suite = {}
    for a, b in libre: suite.setdefault(a, b)
    L = []
    while suite:
        a, b = suite.popitem(); L.append([a, b])
        while b in suite: b = suite.pop(b); L[-1].append(b)
    L = [l for l in L if len(l) > 3]; V, N = list(V), []
    proche = min(range(len(L)), key=lambda i: np.linalg.norm(np.mean([V[k] for k in L[i]], 0) - creux[0])) if creux and L else -1
    for i, l in enumerate(L):
        l = l[:-1] if l[0] == l[-1] else l; c = np.mean([V[k] for k in l], 0)
        if i == proche: v = np.mean([V[k] for k in np.unique(F)], 0) - c; c = c + v / np.linalg.norm(v) * creux[1]
        V.append(c); N += [(l[(j + 1) % len(l)], l[j], len(V) - 1) for j in range(len(l))]
    return np.array(V), np.concatenate([F, np.array(N, int).reshape(-1, 3)])
def joint(ks): return joindre([R[k] for k in ks])
def dedans(V, F, lo, h, n): return sum(par(V, F, lo, h, n, a) for a in range(3)) >= 2
def champ(M, h=.8, marge=8., liss=.7, comble=0):
    """Champ signé. comble (mm) : pour un organe creux ou dont les pièces se touchent sans se souder, tout ce que l'extérieur n'atteint pas
    en restant à cette distance de la surface est compté dedans."""
    V, F = M; marge = max(marge, 2 * comble + 3); lo = V.min(0) - marge; n = np.ceil((np.ptp(V, axis=0) + 2 * marge) / h).astype(int) + 1
    if comble:
        T = V[F]; e = np.ceil(np.linalg.norm(T - np.roll(T, 1, 1), axis=2).max(1) / h * 2).astype(int).clip(1); q = []
        for k in 2 ** np.arange(12):  # chaque triangle est semé assez serré pour sa taille
            t = T[(e <= k) & (e > k // 2)]; u = np.stack(np.meshgrid(*[np.linspace(0, 1, k + 1)] * 2), -1).reshape(-1, 2); u = u[u.sum(1) <= 1 + 1e-9]
            if len(t): q.append((t[:, None, 0] + u[None, :, :1] * (t[:, None, 1] - t[:, None, 0]) + u[None, :, 1:] * (t[:, None, 2] - t[:, None, 0])).reshape(-1, 3))
        q = np.concatenate(q); g = np.ones(n, bool); g[tuple(np.round((q - lo) / h).astype(int).T)] = False
        ext, _ = label(edt(g) * h > comble); m = edt(ext != ext[0, 0, 0]) * h > comble + h * .5
    else: m = dedans(V, F, lo, h, n)
    return Champ(gaussian_filter(((edt(~m) - edt(m)) * h).astype(np.float32), liss), lo, h)
def surface(M):  # distance (positive) à la surface d'un maillage
    V, F = M; T = V[F]; K = cKDTree(np.concatenate([V, T.mean(1), (T[:, 0] + T[:, 1]) / 2, (T[:, 1] + T[:, 2]) / 2])); return lambda p: K.query(np.asarray(p).reshape(-1, 3), workers=4)[0].reshape(np.shape(p)[:-1])
def boite(M, m=4): V = M[0]; return V.min(0) - m, V.max(0) + m
def plein(M, h=.9):
    """Os plein : les sources n'ont que l'os compact, dont la face interne ferait une coupe creuse."""
    return grand(volume(champ(M, h, liss=.5, comble=2), *boite(M), h, 1))
def tuyau(pts, ra, rb, v):
    """Champ d'un tube de section elliptique : ra(t) le long de v, rb(t) en travers."""
    C = courbe(pts, 1.); K = cKDTree(C); t = np.linspace(0, 1, len(C)); T = np.gradient(C, axis=0); T /= np.linalg.norm(T, axis=1)[:, None]; A = np.array(v, float) - (T @ np.array(v, float))[:, None] * T; A /= np.linalg.norm(A, axis=1)[:, None]; B = np.cross(T, A)
    a, b = np.array([ra(x) for x in t]), np.array([rb(x) for x in t])
    def f(p):
        p = np.asarray(p, float); i = K.query(p, workers=4)[1]; d = p - C[i]; x, y, z = (d * A[i]).sum(-1), (d * B[i]).sum(-1), (d * T[i]).sum(-1); m = np.minimum(a[i], b[i])
        return np.sqrt((x / a[i] * m) ** 2 + (y / b[i] * m) ** 2 + z ** 2) - m
    return f
def nappe(G, e=.9):
    """Lame fermée d'épaisseur e, d'après une grille de points (m, n, 3)."""
    m, n = G.shape[:2]; N = np.cross(np.gradient(G, axis=0), np.gradient(G, axis=1)); N /= np.maximum(np.linalg.norm(N, axis=-1, keepdims=True), 1e-9); V = np.concatenate([(G + N * e / 2).reshape(-1, 3), (G - N * e / 2).reshape(-1, 3)]); k = m * n; I = np.arange(k).reshape(m, n); F = []
    a, b, c, d = I[:-1, :-1].ravel(), I[1:, :-1].ravel(), I[1:, 1:].ravel(), I[:-1, 1:].ravel(); F += [np.c_[a, b, c], np.c_[a, c, d], np.c_[a, c, b] + k, np.c_[a, d, c] + k]
    for l in (I[:, 0], I[-1], I[::-1, -1], I[0, ::-1]): F += [np.c_[l[:-1], l[1:] + k, l[1:]], np.c_[l[:-1], l[:-1] + k, l[1:] + k]]
    return V, np.concatenate(F)
def loft(courbes, n=26, m=14):
    """Grille entre des courbes (bord haut, … , bord bas), interpolées en douceur."""
    def ech(c): c = courbe(c, 1.); return np.stack([np.interp(np.linspace(0, 1, n), np.linspace(0, 1, len(c)), c[:, k]) for k in range(3)], 1)
    Q = np.stack([ech(c) for c in courbes]); G = []
    for j in range(n): c = courbe(Q[:, j], .5); G.append(np.stack([np.interp(np.linspace(0, 1, m), np.linspace(0, 1, len(c)), c[:, k]) for k in range(3)], 1))
    return np.stack(G)
def couper(M, y):  # garde ce qui est sous y, coupe nette
    V, F = M; V = V.copy(); g = (V[F][:, :, 1] < y).any(1); F = F[g]; u, i = np.unique(F, return_inverse=True); V = V[u]; V[:, 1] = np.minimum(V[:, 1], y); return boucher(V, i.reshape(-1, 3))

# ---- Os et articulations
for c, x in ((1, 'L'), (2, 'R')): pose('Hip bone (female)', 'Os coxal (femme)', 'Os coxae', 'Bones', OS_, 'hra', plein(joint([k + '_compact_bone_' + x for k in ('ilium', 'ischium', 'pubis')])), c, tri=13000)
pose('Sacrum (female)', 'Sacrum (femme)', 'Os sacrum', 'Bones', OS_, 'hra', R['sacrum'], tri=9000); pose('Coccyx (female)', 'Coccyx (femme)', 'Os coccygis', 'Bones', OS_, 'hra', R['coccyx'])
pose('Pubic symphysis (female)', 'Symphyse pubienne (femme)', 'Symphysis pubica', 'Bones', (.62, .72, .76), 'atlas', O['Interpubic disc'])
for c, x in ((1, '.l'), (2, '.r')):
    for k, fr, la in (('Sacrospinous ligament', 'Ligament sacro-épineux', 'Lig. sacrospinale'), ('Sacrotuberous ligament', 'Ligament sacro-tubéral', 'Lig. sacrotuberale'), ('Obturator membrane', 'Membrane obturatrice', 'Membrana obturatoria')):
        if k + x in O: pose(k + ' (female)', fr + ' (femme)', la, 'Bones', LIG, 'atlas', O[k + x], c, tri=1800)
OSSEUX = champ(joindre([(M[7], M[8]) for M in S if M[3] == 'Bones' and M[6] == 'hra']), 1.2)

# ---- Utérus : la paroi des sources (surface extérieure et cavité), découpée selon leurs segments
SEG = {'fundus': ['fundus_of_uterus'], 'body': ['body_of_uterus', 'cornua'], 'isthmus': ['lower_uterine_segment'], 'cervix': ['cervix']}
tout = joint(sum(SEG.values(), [])); h = .5; lo = tout[0].min(0) - 5; n = np.ceil((np.ptp(tout[0], axis=0) + 10) / h).astype(int) + 1; mur = dedans(*tout, lo, h, n)
plein = edt(edt(~mur) * h < 2.2) * h > 2.2  # fermé : la cavité et le canal sont comblés
trou = plein & ~mur; lab, _ = label(edt(trou) * h > .45); trou = edt(lab != np.argmax(np.bincount(lab.ravel())[1:]) + 1) * h < .6; trou &= plein
sdf = lambda m: Champ(gaussian_filter(((edt(~m) - edt(m)) * h).astype(np.float32), .8), lo, h)
UTERUS, CAVITE = sdf(plein | mur), sdf(trou); dist = {k: surface(joint(v)) for k, v in SEG.items()}
def segment(k, f, marge=-.2): return lambda p: np.maximum(f(p), dist[k](p) - np.min([dist[o](p) for o in dist if o != k], 0) + marge)
for k, fr, la in (('fundus', 'Fond de l’utérus', 'Fundus uteri'), ('body', 'Corps de l’utérus', 'Corpus uteri'), ('isthmus', 'Isthme de l’utérus', 'Isthmus uteri'), ('cervix', 'Col de l’utérus', 'Cervix uteri')):
    pose({'fundus': 'Fundus of uterus', 'body': 'Body of uterus', 'isthmus': 'Isthmus of uterus', 'cervix': 'Cervix of uterus'}[k], fr.replace('’', "'"), la, 'Uterus', COL if k == 'cervix' else UTE, 'hra',
         grand(volume(segment(k, lambda p: np.maximum(UTERUS(p), -CAVITE(p))), *boite(joint(SEG[k])), .7, 3)))
haut = lambda p: np.minimum(dist['fundus'](p), dist['body'](p)); bas = lambda p: np.minimum(dist['isthmus'](p), dist['cervix'](p))
pose('Uterine cavity', "Cavité utérine", 'Cavitas uteri', 'Uterus', CAV, 'hra', grand(volume(lambda p: np.maximum(CAVITE(p) + .15, haut(p) - bas(p)), *boite(joint(SEG['fundus'] + SEG['body'])), .6, 2)))
pose('Cervical canal', "Canal cervical", 'Canalis cervicis uteri', 'Uterus', CAV, 'hra', grand(volume(lambda p: np.maximum(CAVITE(p) + .15, bas(p) - haut(p)), *boite(joint(SEG['isthmus'] + SEG['cervix'])), .6, 2)))

# ---- Trompes et ovaires
for c, x, o in ((1, 'L', 'left'), (2, 'R', 'right')):
    fim = R['fibria_of_uterine_tube_' + x][0].mean(0)
    for k, en, fr, la in (('isthmus_of_fallopian_tube_', 'Isthmus of uterine tube', 'Isthme de la trompe utérine', 'Isthmus tubae uterinae'), ('ampulla_of_uterine_tube_', 'Ampulla of uterine tube', 'Ampoule de la trompe utérine', 'Ampulla tubae uterinae'),
                          ('uterine_tube_infundibulum_', 'Infundibulum of uterine tube', 'Pavillon de la trompe utérine', 'Infundibulum tubae uterinae'), ('fibria_of_uterine_tube_', 'Fimbriae of uterine tube', 'Franges de la trompe utérine', 'Fimbriae tubae uterinae')):
        M = R[k + x]; M = reduire(*M, 2200) if len(M[1]) > 3000 and 'ampulla' in k else M; pose(en, fr, la, 'Uterine adnexa', TRO if 'fib' not in k else (.78, .36, .36), 'hra', boucher(*M, (fim, 5.) if 'infund' in k else None), c)
    V, F = R[o + '_ovary']; pose('Ovary', 'Ovaire', 'Ovarium', 'Uterine adnexa', OVA, 'hra', volume(champ((V, F), .6, 6., 1.), *boite((V, F)), .8, 2), c)

# ---- Vessie, uretères, urètre, rectum
VESSIE = champ(boucher(*joint(['fundus_of_urinary_bladder_dome', 'fundus_of_urinary_bladder_base', 'urinary_bladder_neck_smooth_muscle'])), .8, comble=2); VESSIE.a = np.maximum(VESSIE.a, (.8 - OSSEUX(np.stack(np.indices(VESSIE.a.shape), -1) * VESSIE.h + VESSIE.lo)).astype(np.float32))  # les sources la font entrer de 4 mm dans le pubis
tri = surface(R['trigone_of_urinary_bladder']); bv = boite(R['fundus_of_urinary_bladder_base'], 8); bv[1][1] = 32
# La vessie des sources touche le corps de l'utérus : elle garde 1 mm de lui.
vessie = lambda p: np.maximum(np.maximum(VESSIE(p), -VESSIE(p) - 3), 1. - UTERUS(p))
pose('Urinary bladder (female)', 'Vessie (femme)', 'Vesica urinaria', 'Female urinary organs', VES, 'hra', grand(volume(lambda p: np.maximum(vessie(p), 3.2 - tri(p)), *bv, 1., 3)))
pose('Trigone of urinary bladder (female)', 'Trigone vésical (femme)', 'Trigonum vesicae', 'Female urinary organs', (.80, .42, .36), 'hra', grand(volume(lambda p: np.maximum(vessie(p), tri(p) - 3.), *boite(R['trigone_of_urinary_bladder'], 5), .8, 2)))
for c, x in ((1, 'left'), (2, 'right')): pose('Ureter (female)', 'Uretère (femme)', 'Ureter', 'Female urinary organs', (.80, .66, .38), 'hra', couper(grand(R[x + '_ureter']), 185), c, tri=2600)
COLV, MEAT = np.array([-12.5, -16., -52.]), np.array([MIL, -49., -41.])
URE = tuyau([COLV, [-10.5, -28, -50.5], [MIL, -39, -46.5], MEAT], lambda t: 4.2, lambda t: 4.2, [1, 0, 0]); ure0 = tuyau([COLV + [0, 4, 0], [-10.5, -28, -50.5], [MIL, -39, -46.5], MEAT + [0, -6, 2]], lambda t: 1., lambda t: 1., [1, 0, 0])
pose('Female urethra', 'Urètre féminin', 'Urethra feminina', 'Female urinary organs', (.80, .52, .44), 'schema', grand(volume(lambda p: np.max([URE(p), -ure0(p), -VESSIE(p) - .5], 0), [-22, -58, -66], [3, -8, -30], .7, 2)))
RECT = champ(boucher(*joint(['rectum', 'sigmoid_colon'])), 1., liss=1.5, comble=3); dr, ds = surface(R['rectum']), surface(R['sigmoid_colon']); ANAL = [[-4.5, -5, -127], [-6, -14, -125], [-8, -25, -121.5], [MIL, -38, -120]]
pose('Rectum (female)', 'Rectum (femme)', 'Rectum', 'Female rectum', REC, 'hra', grand(volume(lambda p: np.max([RECT(p), -RECT(p) - 3, -10 - p[..., 1], dr(p) - ds(p)], 0), *boite(R['rectum'], 7), .9, 3)), tri=6000)
pose('Sigmoid colon (female)', 'Côlon sigmoïde (femme)', 'Colon sigmoideum', 'Female rectum', REC, 'hra', grand(volume(lambda p: np.max([RECT(p), -RECT(p) - 3, ds(p) - dr(p), 1. - UTERUS(p)], 0), *boite(R['sigmoid_colon'], 7), .9, 3)), tri=7000)  # un pas de plus d'un millimètre perce la paroi
anal, anal0 = tuyau(ANAL, lambda t: 9. - 1.5 * t, lambda t: 8.5 - 1. * t, [1, 0, 0]), tuyau([ANAL[0], *ANAL[1:3], [MIL, -46, -120]], lambda t: 3.5 - 1.5 * t, lambda t: 2. - .8 * t, [1, 0, 0])
pose('Anal canal (female)', 'Canal anal (femme)', 'Canalis analis', 'Female rectum', (.66, .34, .30), 'schema', grand(volume(lambda p: np.max([anal(p), -anal0(p), p[..., 1] + 9.5, -37 - p[..., 1]], 0), [-24, -42, -142], [10, -6, -104], .9, 3)))

# ---- Vagin et vulve, dessinés entre le col, l'urètre, le corps périnéal et les branches de l'arcade pubienne
AXE = [[-11.5, 15, -87], [-11.5, 2, -84], [-10.5, -14, -75], [MIL, -32, -64.5], [MIL, -50, -58]]
fourreau = tuyau(AXE, lambda t: 15.5 - 4.5 * t, lambda t: 6.6 - .8 * t, [1, 0, 0]); creux = tuyau([*AXE[:4], [MIL, -58, -54]], lambda t: 11.5 - 3.5 * t, lambda t: .9, [1, 0, 0])
COLU = lambda p: np.maximum(UTERUS(p), np.maximum(dist['cervix'](p) - 30, -99)); voute = lambda p: np.maximum(UTERUS(p) - 3.6, (p - np.array([-11, 17.5, -74])) @ np.array([0, .86, .51]))
gorge = lambda p: np.maximum(UTERUS(p) - 1.3, (p - np.array([-11, 14.5, -76])) @ np.array([0, .86, .51]))
vagin = lambda p: np.max([np.minimum(fourreau(p), voute(p)), -np.minimum(creux(p), gorge(p)), .3 - UTERUS(p), .6 - URE(p), .6 - VESSIE(p), .6 - RECT(p), -49.5 - p[..., 1]], 0)
pose('Vagina', 'Vagin', 'Vagina', 'Vagina and vulva', VAG, 'schema', grand(volume(vagin, [-34, -56, -106], [14, 30, -46], .8, 3))); VAGIN = champ((S[-1][7], S[-1][8]), .8)
glandc = np.array([MIL, -43., -21.]); ramus = lambda c: [[30, -37, -74], [20, -34, -58], [8, -30, -40], [-3, -26.5, -27], [-8, -24, -22]]
pose('Glans of clitoris', 'Gland du clitoris', 'Glans clitoridis', 'Vagina and vulva', (.70, .28, .30), 'schema', volume(lambda p: np.linalg.norm((p - glandc) / [3, 3.6, 3], axis=-1) * 3 - 3, glandc - 6, glandc + 6, .5, 1))
pose('Body of clitoris', 'Corps du clitoris', 'Corpus clitoridis', 'Vagina and vulva', CLI, 'schema', tube([[MIL, -24.5, -23], [MIL, -24, -15], [MIL, -29, -12], [MIL, -36, -15.5], [MIL, -41, -20]], lambda t: 4.2 - 1.2 * t, 14))
paire('Crus of clitoris', 'Pilier du clitoris', 'Crus clitoridis', 'Vagina and vulva', CLI, 'schema', lambda c: miroir(tube(ecarter(ramus(c), [(OSSEUX, 3.)], n=40), lambda t: 1.4 + 2.2 * min(1, t * 2.2), 12), c))
paire('Bulb of vestibule', 'Bulbe du vestibule', 'Bulbus vestibuli vaginae', 'Vagina and vulva', (.50, .14, .22), 'schema', lambda c: miroir(tube([[6.5, -41, -74], [7.5, -40, -62], [4.5, -39, -48], [-1, -38, -35], [-6, -37, -26]], lambda t: 1.2 + 4. * np.sin(np.pi * min(1, .1 + t * .9)) ** .8 * (1 - .45 * t), 14, 1.5, [0, 1, 0]), c))
paire('Greater vestibular gland', 'Glande vestibulaire majeure (de Bartholin)', 'Glandula vestibularis major', 'Vagina and vulva', (.82, .62, .30), 'schema', lambda c: miroir(volume(lambda p: np.linalg.norm((p - [6.5, -40, -81]) / [3.2, 3.4, 5], axis=-1) * 3.2 - 3.2, [1, -46, -89], [12, -34, -73], .7, 1), c))
LEVRE = [[-7.4, -46, -17], [-3.5, -50, -27], [-1.5, -52, -42], [-.5, -52, -58], [-2, -50, -71], [-7.6, -47.5, -79]]
paire('Labium minus', 'Petite lèvre', 'Labium minus pudendi', 'Vagina and vulva', (.72, .36, .36), 'schema', lambda c: miroir(volume(lambda p, f=tuyau(LEVRE, lambda t: 1.5, lambda t: 2.5 + 4.5 * np.sin(np.pi * t) ** .7, [1, 0, 0]): f(p), [-16, -66, -86], [8, -38, -10], .7, 2), c))
paire('Labium majus', 'Grande lèvre', 'Labium majus pudendi', 'Vagina and vulva', VUL, 'schema', lambda c: miroir(volume(lambda p, f=tuyau([[2, -22, 6], [5.5, -40, -8], [8, -50, -30], [9, -52, -52], [7, -50, -74], [-1, -46, -90]], lambda t: 3.5 + 4.2 * np.sin(np.pi * (t * .9 + .05)), lambda t: 4 + 4.5 * np.sin(np.pi * (t * .85 + .1)), [1, 0, 0]): np.max([f(p), 1.2 - OSSEUX(p), MIL + .6 - p[..., 0]], 0), [-10, -68, -104], [24, -10, 20], 1., 3), c))
pose('Mons pubis', 'Mont du pubis', 'Mons pubis', 'Vagina and vulva', (.80, .62, .46), 'schema', grand(volume(lambda p: np.max([np.linalg.norm((p - [MIL, -2, -6]) / [30, 19, 19], axis=-1) * 19 - 19, 1.2 - OSSEUX(p), -12 - p[..., 2]], 0), [-44, -26, -14], [26, 22, 18], 1.2, 3)))

# ---- Muscles : ceux de l'atlas amenés sur les os ; le bulbo-spongieux et l'ischio-caverneux sont redessinés, ils n'ont pas la même forme chez la femme
ORG = [(VAGIN, .8), (RECT, .5), (VESSIE, .8), (URE, .8)]
def degager(M, fields=None, n=40):
    """Repousse un muscle ou un vaisseau hors des organes."""
    V, F = M; V = V.copy(); V0 = V.copy()
    for _ in range(n):
        for c, m in ORG if fields is None else fields:
            if not isinstance(c, Champ): continue
            lo_, hi_ = c.lo, c.lo + (np.array(c.a.shape) - 1) * c.h; k = np.flatnonzero(((V > lo_) & (V < hi_)).all(1)); d = m - c(V[k]); z = d > 0
            if z.any(): V[k[z]] += np.minimum(d[z], 1.)[:, None] * c.grad(V[k[z]])
    d = lisser(V - V0, F, 6); return np.where(np.linalg.norm(V - V0, axis=1)[:, None] > .01, V, V0 + d), F
for c, x in ((1, '.l'), (2, '.r')):
    for k, fr, la in (('Pubococcygeus muscle', 'Muscle pubo-coccygien', 'M. pubococcygeus'), ('Iliococcygeus muscle', 'Muscle ilio-coccygien', 'M. iliococcygeus'), ('Coccygeus muscle', 'Muscle coccygien', 'M. coccygeus'), ('Obturator internus', 'Muscle obturateur interne', 'M. obturatorius internus'),
                      ('Piriformis muscle', 'Muscle piriforme', 'M. piriformis'), ('Superficial transverse perineal muscle', 'Muscle transverse superficiel du périnée', 'M. transversus perinei superficialis'), ('External anal sphincter', "Muscle sphincter externe de l'anus", 'M. sphincter ani externus')):
        pose(k + ' (female)', fr + ' (femme)', la, 'Female pelvic floor', MUS, 'atlas', degager(O[k + x], ORG if "sphincter" not in k else []), c, tri=3200)
pose('Deep transverse perineal muscle (female)', 'Muscle transverse profond du périnée (femme)', 'M. transversus perinei profundus', 'Female pelvic floor', MUS, 'atlas', degager(O['Deep transverse perineal muscle']), tri=1600)
pose('Perineal body (female)', 'Corps périnéal (femme)', 'Corpus perineale', 'Female pelvic floor', (.66, .52, .46), 'atlas', degager(O['Perineal body']), tri=1200)
paire('Ischiocavernosus muscle (female)', 'Muscle ischio-caverneux (femme)', 'M. ischiocavernosus', 'Female pelvic floor', MUS, 'schema', lambda c: miroir(tube(ecarter([[35, -38, -88], [28, -40.5, -73], [18, -38.5, -57], [7, -34.5, -41]], [(OSSEUX, 3.5)], n=40), lambda t: .8 + 2.6 * np.sin(np.pi * (t * .8 + .1)), 12, .7), c))
paire('Bulbospongiosus muscle (female)', 'Muscle bulbo-spongieux (femme)', 'M. bulbospongiosus', 'Female pelvic floor', MUS, 'schema', lambda c: miroir(nappe(loft([[[-7.5, -33, -90], [7, -35, -79], [13.5, -35, -62], [9, -33, -44], [0, -31, -28], [-6.5, -32, -18]], [[-7.5, -38, -91], [8, -41, -80], [14, -41, -62], [10, -40, -44], [1, -37, -28], [-6, -35, -17]], [[-7.5, -41, -89], [7, -45.5, -78], [11.5, -46.5, -61], [7.5, -45.5, -43], [0, -41.5, -27], [-6, -38, -17]]], 30, 10), 2.), c))

# ---- Vaisseaux iliaques : ceux d'un homme, écartés d'un bloc, tranche par tranche, des annexes, des uretères et du sigmoïde de cette femme
OBST = [(champ(joindre([(x[7], x[8]) for x in S if x[3] == 'Uterine adnexa']), .8), 1.), (champ(joindre([(x[7], x[8]) for x in S if x[0].startswith('Ureter')]), .8), .8), (RECT, .8), (OSSEUX, .6)]
def borne(c, p):  # champ hors de sa boîte : loin
    d = c(p); return np.where(((p > c.lo) & (p < c.lo + (np.array(c.a.shape) - 1) * c.h)).all(-1), d, 9.)
def devier(M, obst, pas=4., fin=.8, lat=0.):
    """fin : calibre, réduit par rapport à celui d'un homme ; lat : départ décalé d'autant en dehors sous le détroit supérieur (l'ovaire est en dedans des vaisseaux)."""
    V, F = M; V = V.copy(); y = V[:, 1]; b = np.arange(y.min(), y.max() + pas, pas); b = np.array([t for t in b if (abs(y - t) < pas).sum() > 5]); C = np.stack([(lambda q: (q.min(0) + q.max(0)) / 2)(V[abs(y - t) < pas]) for t in b]); D = np.zeros_like(C); c0 = np.stack([np.interp(y, b, C[:, k]) for k in (0, 2)], 1); V[:, [0, 2]] = c0 + fin * (V[:, [0, 2]] - c0); t = np.clip((112 - b) / 28, 0, 1); D[:, 0] = np.sign(C[:, 0].mean() - MIL) * (2 + lat * t * t * (3 - 2 * t))
    for _ in range(300):
        for c, m in obst:
            for i, t in enumerate(b):
                q = V[abs(y - t) < pas] + D[i]; d = borne(c, q); k = d.argmin()
                if d[k] < m: w = C[i] + D[i] - q[k]; w[1] = 0; D[i] += .4 * (c.grad(q[k:k + 1])[0] if c is OSSEUX else w / np.linalg.norm(w))
        D[1:-1] += .15 * ((D[:-2] + D[2:]) / 2 - D[1:-1])
    return V + np.stack([np.interp(y, b, D[:, k]) for k in range(3)], 1), F
for x in ('.l', '.r'):
    faits = []
    for k in ('External iliac artery', 'Internal iliac artery', 'External iliac vein', 'Internal iliac vein'):
        O[k + x] = devier(O[k + x], faits + OBST[::-1], lat={'External iliac artery': 11., 'External iliac vein': 18.}.get(k, 0.))
        if k.startswith('Ext') and 'artery' in k: faits.append((champ(O[k + x], .8), .3))

# ---- Ligaments et péritoine, dessinés
gauche = lambda p, c: np.array(p, float) if c == 1 else np.array([2 * MIL - p[0], p[1], p[2]])
corne = {c: R['isthmus_of_fallopian_tube_' + x][0][np.argsort(abs(R['isthmus_of_fallopian_tube_' + x][0][:, 0] - MIL))[:20]].mean(0) for c, x in ((1, 'L'), (2, 'R'))}
def pole(c, s): V = R[('left', 'right')[c - 1] + '_ovary'][0]; return V[np.argsort(s * V[:, 1])[:12]].mean(0)
def ligne(x, n=9):  # axe d'une trompe, de dedans en dehors
    V = np.concatenate([R[k + x][0] for k in ('isthmus_of_fallopian_tube_', 'ampulla_of_uterine_tube_')]); K = cKDTree(V); p = V[np.argmin(abs(V[:, 0] - MIL))]; d = np.array([1. if x == 'L' else -1., 0, 0]); L = []
    for _ in range(120):
        q = V[K.query_ball_point(p + d * 1.2, 4.5)]; q = q.mean(0) if len(q) else p; w = q - p
        if np.linalg.norm(w) < .15: break
        d = .7 * d + .3 * w / np.linalg.norm(w); d /= np.linalg.norm(d); p = q + d * .6; L.append(p)
    return np.array(L)
ILI = champ(joindre([O[k + x] for k in ('External iliac artery', 'External iliac vein', 'Common iliac artery', 'Common iliac vein') for x in ('.l', '.r')]), 1.)
dans = lambda c: corne[c] - gauche([7, 0, 0], c) + gauche([0, 0, 0], c)  # dans la corne, 7 mm en dedans
def rond(c): return ecarter([dans(c) + [0, -3, 2], corne[c] + [0, -4, 5], *[gauche(p, c) for p in ([30, 42, -25], [50, 50, -14], [62, 52, -7], [62, 49, -2], [47, 37, 0], [22, 12, 2], [10, -10, 4], [6, -26, 1])]], [(OSSEUX, 3.), (VESSIE, 3.), (ILI, 2.6)], n=40)
paire('Round ligament of uterus', "Ligament rond de l'utérus", 'Lig. teres uteri', 'Ligaments of uterus and ovary', LIG, 'schema', lambda c: tube(rond(c), lambda t: 2.1 - .9 * t, 10))
paire('Ligament of ovary', "Ligament propre de l'ovaire (utéro-ovarien)", 'Lig. ovarii proprium', 'Ligaments of uterus and ovary', LIG, 'schema', lambda c: tube([dans(c) + [0, -2.5, -3], corne[c] + [0, -3.5, -4.5], (corne[c] + pole(c, 1)) / 2 + [0, -2, -5], pole(c, 1)], 1.5, 10))
GON = lambda c: [pole(c, -1), gauche([45, 88, -47], c), gauche([44, 104, -45], c), gauche([44, 124, -42], c), gauche([42, 150, -38], c), gauche([38, 185, -34], c)]
def gonade(c, d): return ecarter([q + np.array(d) * min(1, i) for i, q in enumerate(GON(c))], [(ILI, 3.), (OSSEUX, 4.)], n=50)
paire('Suspensory ligament of ovary', "Ligament suspenseur de l'ovaire (lombo-ovarien)", 'Lig. suspensorium ovarii', 'Ligaments of uterus and ovary', LIG, 'schema', lambda c: (lambda L: nappe(np.stack([L + [a * 1., 0, a * 3.] for a in np.linspace(-1, 1, 5)]), .8))(courbe(gonade(c, [0, 0, 0])[:28], 2.)))
paire('Uterosacral ligament', "Ligament utéro-sacral", 'Lig. rectouterinum', 'Ligaments of uterus and ovary', LIG, 'schema', lambda c: tube(ecarter([gauche([-3, 16, -87], c), gauche([12, 22, -103], c), gauche([23, 36, -125], c), gauche([21, 54, -146], c), gauche([14, 68, -158], c)], [(RECT, 4.)], n=50), lambda t: 2.6 - .8 * np.sin(np.pi * t), 12, .55, [0, 1, 0]))
paire('Cardinal ligament', "Ligament cardinal (paramètre, de Mackenrodt)", 'Lig. cardinale', 'Ligaments of uterus and ovary', (.66, .66, .62), 'schema', lambda c: nappe(loft([[gauche(p, c) for p in q] for q in ([[1, 21, -74], [20, 12, -76], [44, 17, -90]], [[2, 15, -76], [20, 7, -80], [43, 8, -96]], [[2, 9, -80], [18, 3, -84], [40, 1, -102]])], 20, 10), 2.4))
def large(c):
    x = 'LR'[c - 1]; T = ligne(x); k = np.argmax(T[:, 1]); T = T[:k + 1]; T = T[:int(len(T) * .88)] - [0, 3.2, -.5]; s = 1 if c == 1 else -1; T = np.concatenate([[corne[c] - [s * 3, 4, 0]], T[3::4]])
    return nappe(loft([T, [gauche(p, c) for p in ([5, 33, -49], [26, 34, -50], [40, 42, -48], [54, 50, -50])], [gauche(p, c) for p in ([-1, 26, -63], [22, 25, -66], [38, 31, -73], [54, 38, -70])]], 30, 16), .9)
paire('Broad ligament of uterus', "Ligament large de l'utérus", 'Lig. latum uteri', 'Ligaments of uterus and ovary', (.74, .66, .56), 'schema', large)
fond = [[MIL, 50, -53], [MIL, 44, -62], [MIL, 37, -72], [MIL, 29, -84], [MIL, 14, -95], [MIL, 7, -99], [MIL, 12, -103], [MIL, 26, -104], [MIL, 42, -107]]
pose('Recto-uterine pouch', 'Cul-de-sac recto-utérin (de Douglas)', 'Excavatio rectouterina', 'Ligaments of uterus and ovary', (.60, .70, .74), 'schema',
     (lambda q: nappe(np.stack([ecarter(q + [u * 17, 7 * u * u, 0], [(UTERUS, 1.1), (VAGIN, 1.1), (RECT, 1.1)], n=40, pas=3.)[np.linspace(0, len(q) - 1, 30).astype(int)] for u in np.linspace(-1, 1, 15)]), .8))(courbe(fond, 3.)))

# ---- Vaisseaux et nerfs
def relier(M, pts, r): return joindre([boucher(*grand(M)), tube(pts, r, 9)])
for c, x, o in ((1, '.l', 'left'), (2, '.r', 'right')):
    for k, fr, la in (('Common iliac artery', 'Artère iliaque commune', 'A. iliaca communis'), ('External iliac artery', 'Artère iliaque externe', 'A. iliaca externa'), ('Internal iliac artery', 'Artère iliaque interne', 'A. iliaca interna'), ('Internal pudendal artery', 'Artère pudendale interne', 'A. pudenda interna')):
        M = O[k + x]; M = joindre([M] + [O[d + ' division of internal iliac artery' + x] for d in ('Anterior', 'Posterior') if d + ' division of internal iliac artery' + x in O]) if k[0] == 'I' and 'iliac' in k else M
        pose(k + ' (female)', fr + ' (femme)', la, 'Female pelvic vessels and nerves', ART, 'atlas', M, c, tri=1800)
    for k, fr, la in (('Common iliac vein', 'Veine iliaque commune', 'V. iliaca communis'), ('External iliac vein', 'Veine iliaque externe', 'V. iliaca externa'), ('Internal iliac vein', 'Veine iliaque interne', 'V. iliaca interna')): pose(k + ' (female)', fr + ' (femme)', la, 'Female pelvic vessels and nerves', VEI, 'atlas', O[k + x], c, tri=1800)
    dep = O['Anterior division of internal iliac artery' + x][0]; dep = dep[np.argsort(dep[:, 1])[:10]].mean(0); ut = R[o + '_uterine_artery'][0]; bout = ut[np.argsort(-abs(ut[:, 0] - MIL))[:14]].mean(0); mi = (dep + bout) / 2 + gauche([5, 0, 0], c) - gauche([0, 0, 0], c)
    u0 = ut[np.argsort(abs(ut[:, 0] - MIL))[:14]].mean(0); s = 1 if c == 1 else -1
    pose('Uterine artery', 'Artère utérine', 'A. uterina', 'Female pelvic vessels and nerves', ART, 'hra', relier(R[o + '_uterine_artery'], [dep, mi, bout], 1.3), c)
    v = R[o + '_uterine_vein'][0]; vb = v[np.argsort(v[:, 2])[:14]].mean(0); vi = O['Internal iliac vein' + x][0]; vi = vi[np.argsort(vi[:, 1])[:12]].mean(0); pose('Uterine vein', 'Veine utérine', 'V. uterina', 'Female pelvic vessels and nerves', VEI, 'hra', relier(R[o + '_uterine_vein'], [vb, (vb + vi) / 2 + [0, 0, -2], vi], 1.5), c)
    pose('Ovarian artery', 'Artère ovarique', 'A. ovarica', 'Female pelvic vessels and nerves', ART, 'schema', tube(gonade(c, [0, 0, 1.6]), 1., 8), c); pose('Ovarian vein', 'Veine ovarique', 'V. ovarica', 'Female pelvic vessels and nerves', VEI, 'schema', tube(gonade(c, [s * 1.5, 0, -1.2]), 1.3, 8), c)
    pose('Pudendal nerve (female)', 'Nerf pudendal (femme)', 'N. pudendus', 'Female pelvic vessels and nerves', NER, 'atlas', degager(O['Pudendal nerve' + x], [(OSSEUX, .2)]), c, tri=1500)
pose('Abdominal aorta (female)', 'Aorte abdominale (femme)', 'Aorta abdominalis', 'Female pelvic vessels and nerves', ART, 'atlas', couper(O['Abdominal aorta'], 205)); pose('Inferior vena cava (female)', 'Veine cave inférieure (femme)', 'V. cava inferior', 'Female pelvic vessels and nerves', VEI, 'atlas', couper(O['Inferior vena cava (abdominal part)'], 205))

# ---- Écriture
GROUPES = [('Female pelvis', 'Bassin féminin', 'Pelvis feminina', None), ('Bones', 'Os et ligaments du bassin (femme)', 'Ossa pelvis', 0), ('Uterus', 'Utérus', 'Uterus', 0), ('Uterine adnexa', 'Trompes et ovaires (annexes)', 'Adnexa uteri', 0), ('Vagina and vulva', 'Vagin et vulve', 'Vagina et vulva', 0),
           ('Ligaments of uterus and ovary', "Ligaments de l'utérus et de l'ovaire", 'Ligamenta uteri et ovarii', 0), ('Female urinary organs', 'Organes urinaires (femme)', 'Organa urinaria', 0), ('Female rectum', 'Rectum et canal anal (femme)', 'Rectum', 0), ('Female pelvic floor', 'Plancher pelvien et périnée (femme)', 'Diaphragma pelvis et perineum', 0),
           ('Female pelvic vessels and nerves', 'Vaisseaux et nerfs du bassin (femme)', 'Vasa et nervi pelvis', 0)]
def normales(V, F):
    n = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]]); o = np.zeros_like(V)
    for k in range(3): np.add.at(o, F[:, k], n)
    return o / np.maximum(np.linalg.norm(o, axis=1, keepdims=True), 1e-9)
def glb(chemin):
    B = bytearray(); j = dict(asset=dict(version='2.0', generator='outils/femme/generer.py'), extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'], scene=0, scenes=[dict(nodes=list(range(len(S))))], nodes=[], materials=[], meshes=[], accessors=[], bufferViews=[]); co = {}
    def vue(b, cible, pas=None):
        B.extend(b'\0' * (-len(B) % 4)); v = dict(buffer=0, byteOffset=len(B), byteLength=len(b), target=cible); v.update(dict(byteStride=pas) if pas else {}); j['bufferViews'].append(v); B.extend(b); return len(j['bufferViews']) - 1
    for en, _, _, _, c, col, _, V, F in S:
        u, i = np.unique(F, return_inverse=True); V = V[u] + POSE; F = i.reshape(-1, 3); k = en + ('', '.l', '.r')[c]
        if np.einsum('ij,ij->i', V[F[:, 0]] - V.mean(0), np.cross(V[F[:, 1]] - V.mean(0), V[F[:, 2]] - V.mean(0))).sum() < 0: F = F[:, ::-1]
        if col not in co: co[col] = len(co); j['materials'].append(dict(name='Femme %d' % co[col], pbrMetallicRoughness=dict(baseColorFactor=[*col, 1], metallicFactor=0, roughnessFactor=.5)))
        o = (V.min(0) + V.max(0)) / 2; q = max(.004, np.ptp(V, axis=0).max() / 2 / 32000); I = np.round((V - o) / q).astype('<i2'); N = np.zeros((len(V), 4), 'i1'); N[:, :3] = np.round(normales(V, F) * 127); p = np.zeros((len(V), 4), '<i2'); p[:, :3] = I; a = len(j['accessors']); assert len(V) < 65536
        j['accessors'] += [dict(bufferView=vue(p.tobytes(), 34962, 8), componentType=5122, count=len(V), type='VEC3', min=I.min(0).tolist(), max=I.max(0).tolist()), dict(bufferView=vue(N.tobytes(), 34962, 4), componentType=5120, normalized=True, count=len(V), type='VEC3'), dict(bufferView=vue(F.astype('<u2').tobytes(), 34963), componentType=5123, count=int(F.size), type='SCALAR')]
        j['nodes'].append(dict(mesh=len(j['meshes']), name=k, extras=dict(zid=k), scale=[q / 1000] * 3, translation=(o / 1000).tolist())); j['meshes'].append(dict(primitives=[dict(attributes=dict(POSITION=a, NORMAL=a + 1), indices=a + 2, material=co[col])]))
    B.extend(b'\0' * (-len(B) % 4)); j['buffers'] = [dict(byteLength=len(B))]; J = json.dumps(j, separators=(',', ':')).encode(); J += b' ' * (-len(J) % 4)
    b = struct.pack('<III', 0x46546C67, 2, 28 + len(J) + len(B)) + struct.pack('<II', len(J), 0x4E4F534A) + J + struct.pack('<II', len(B), 0x004E4942) + bytes(B); json.dump(dict(format='glb', glb=base64.b64encode(b).decode()), open(chemin, 'w')); return len(b)
def index(taille):
    noms, gr = [], {g[0]: i for i, g in enumerate(GROUPES)}; num = {}
    def nom(*n):
        if n[0] not in num: num[n[0]] = len(noms); noms.append(list(n))
        return num[n[0]]
    g = [[nom(*x[:3]), -1 if x[3] is None else x[3]] for x in GROUPES]; s = [[x[0] + ('', '.l', '.r')[x[4]], nom(*x[:3]), x[4], gr[x[3]]] for x in S]; assert len({x[0] for x in s}) == len(s)
    def bords(F): e = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); return (np.unique(e, axis=0, return_counts=True)[1] == 1).sum()
    ouvertes = [x[0] + ['', '.l', '.r'][x[4]] for x in S if x[3] != 'Female pelvic floor' and bords(x[8])]  # membranes et vaisseaux coupés : leur envers se voit (atlas.fx.envers)
    json.dump(dict(note='Écrit par outils/femme/generer.py, jamais à la main. Formes : Human Reference Atlas (HuBMAP), CC BY 4.0, et Z-Anatomy / BodyParts3D, CC BY-SA 4.0.', names=noms, groups=g, structs=s, sources={x[0]: x[6] for x in S}, ouvertes=ouvertes, bytes=taille), open('data/femme.json', 'w', encoding='utf8', newline='\n'), ensure_ascii=False, separators=(',', ':'))
if __name__ == '__main__':
    pickle.dump([(x[0] + ('', '.l', '.r')[x[4]], x[5], x[6], x[7], x[8]) for x in S], open(os.path.join(D, 'femme.pkl'), 'wb')); t = glb('data/bassin.json'); index(t); print(len(S), 'structures,', sum(len(x[8]) for x in S), 'triangles,', t, 'octets ; pose', POSE.round(1))
