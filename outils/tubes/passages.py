"""Passages repris à la main sur data/tubes.json : là où un nerf traversait un os, un tendon ou un organe à côté de son vrai passage.
    python outils/tubes/passages.py [nom…]     (nom : une fonction de PASSAGES ; sans nom, toutes)
Passe en tout dernier, après plexus.py et affiner.py, puis `node outils/precalcul.mjs`. Ne lit que data/tubes.json : le calibre en place est gardé,
et relancé sur son résultat l'outil ne change rien. Points en millimètres (x, y, z), côté gauche ; le droit est leur miroir, sauf mention."""
import json, os, sys
import numpy as np
F = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'data', 'tubes.json')

def lire(t, g=1): q = np.array(t['axe'] if isinstance(t, dict) else t, float).reshape(-1, 4); q[:, 0] *= g; return q
def ecrire(q, g=1): q = q.copy(); q[:, 0] *= g; return [round(float(v), 2) for p in q for v in p]
def garnir(P, r): return np.c_[np.array(P, float), np.broadcast_to(r, len(P))]
def tronc(T): return max(range(len(T)), key=lambda k: np.linalg.norm(np.diff(lire(T[k])[:, :3], axis=0), axis=1).sum())

# ---- Nerf hypoglosse : par le canal du nerf hypoglosse, percé dans l'occipital 4,5 mm plus haut et plus en arrière que l'ancien trajet.
XII = [[26.2, 1552.6, -6.6], [24.4, 1557.6, -7.9], [22.9, 1561, -9.4], [21.3, 1562.8, -11.4], [20, 1563.2, -13], [19, 1563.2, -14.2], [18, 1563.2, -15.4], [17, 1563.2, -16.3], [16, 1563.3, -17.1]]
UNION = np.array([14.8, 1563.6, -17.6])  # les radicelles s'y réunissent, devant l'orifice interne
def hypoglosse(J):
    for c, g in (('l', 1), ('r', -1)):
        n = 'Hypoglossal nerve (XII).' + c; T = [lire(t, g) for t in J[n]]; k = tronc(J[n]); q = T[k]
        u = next(t[0, :3] for j, t in enumerate(T) if j != k and t[:, 1].min() > 1555)  # ancienne union
        def suivre(t):  # l'union bouge, la sortie du bulbe non
            f = np.clip((t[:, 0] - 6) / (u[0] - 6), 0, 1); t = t.copy(); t[:, :3] += (f * f * (3 - 2 * f))[:, None] * (UNION - u); return t
        i = int(np.linalg.norm(q[:, :3] - u, axis=1).argmin()); bas = q[:int(np.argmax(q[:, 1] > 1550))]
        T[k] = np.vstack([bas, garnir(XII, np.linspace(bas[-1, 3], q[i, 3], len(XII))), suivre(q[i:])])
        J[n] = [ecrire(t if j == k or t[:, 1].min() < 1555 else suivre(t), g) for j, t in enumerate(T)]

# ---- Nerf cutané latéral de l'avant-bras : le musculo-cutané glisse entre biceps et brachial et sort au bord latéral du tendon du biceps.
SOUS_BICEPS = [[218.9, 1122.5, -19.1], [221.6, 1115, -19], [224.6, 1107.8, -19.1], [227.6, 1101.5, -19.2], [229.8, 1098, -18.9]]
AU_BORD = [[229.8, 1098, -18.9], [231.5, 1094.4, -17], [232.9, 1091, -14.3], [233.9, 1087.5, -11], [234.4, 1084, -7.2]]
def cutane_lateral(J):
    for c, g in (('l', 1), ('r', -1)):
        n = 'Musculocutaneous nerve.' + c; t = J[n][0]; q = lire(t, g); k = int(np.argmax(q[:, 1] < 1128))
        r = np.interp([-p[1] for p in SOUS_BICEPS], -q[:, 1], q[:, 3]); W = np.array(t['plat'], float).reshape(-1, 4); w = np.tile([1, -.4 * g, -.2, -.9], (len(r), 1))
        J[n][0] = {**t, 'axe': ecrire(np.vstack([q[:k], garnir(SOUS_BICEPS, r)]), g), 'plat': [round(float(v), 3) for v in np.vstack([W[:k], w]).ravel()]}
        if 'creux' in t: J[n][0]['creux'] = t['creux'][:k] + [0] * len(r)
        n = 'Lateral antebrachial cutaneous nerve.' + c; k = tronc(J[n]); q = lire(J[n][k], g); haut = q[0, 1] > q[-1, 1]; q = q if haut else q[::-1]
        r = np.interp([-p[1] for p in AU_BORD], -q[:, 1], q[:, 3]); q = np.vstack([garnir(AU_BORD, r), q[q[:, 1] < 1081]]); J[n][k] = ecrire(q if haut else q[::-1], g)

# ---- Nerf cutané fémoral latéral droit (points du côté droit) : il quitte le bord latéral du psoas derrière le pôle inférieur du rein et le côlon ascendant.
FEMORAL = [[-35.22, 1061.06, -15.35], [-39.3, 1059.8, -17.7], [-42.9, 1057.7, -20.2], [-46.1, 1054.9, -22.5], [-49.2, 1051.7, -24.6], [-52.2, 1048.2, -26.1], [-55.1, 1044.5, -27.2], [-58.1, 1040.7, -27.8],
  [-64.6, 1033.5, -27.3], [-71.6, 1027, -25.5], [-78.8, 1020.8, -23.1], [-85.7, 1014.9, -19.6], [-92.3, 1009.2, -15.3], [-98.8, 1003.9, -10.3], [-104.6, 998.9, -4.1], [-108.5, 994.1, 3.6], [-110.6, 989.4, 11.9]]
def cutane_femoral(J):
    T = J['Lateral femoral cutaneous nerve.r']; k = tronc(T); q = lire(T[k]); assert q[0, 1] > q[-1, 1]; T[k] = ecrire(np.vstack([garnir(FEMORAL, q[0, 3]), q[q[:, 1] < 987.5]]))

# ---- Tronc vagal antérieur (impair) : le long de la petite courbure, dans le petit omentum, et non sur la face de l'estomac où le lobe gauche du foie
# du modèle s'enfonce. Son premier rameau gastrique part du nouveau tracé.
COURBURE = [[10.4, 1200.2, 22.6], [10.1, 1196.2, 25.6], [10.7, 1191.4, 26.5], [13.1, 1187.2, 28.3], [16.1, 1183.5, 31.6], [18.9, 1180.5, 36.3], [21.4, 1178.2, 43.4], [22.7, 1177.3, 50], [23.7, 1176.5, 57], [24.5, 1175.4, 63.5], [25.2, 1173.7, 70.5]]
def vague(J):
    T = J['Vagus nerve (X).l']; k = tronc(T); q = lire(T[k]); assert q[0, 1] < q[-1, 1]; b, h = q[q[:, 1] < 1171], q[q[:, 1] > 1202]
    r = np.linspace(h[0, 3], b[-1, 3], len(COURBURE)); T[k] = ecrire(np.vstack([b, garnir(COURBURE, r)[::-1], h]))
    for j, t in enumerate(T):
        p = lire(t)
        if j == k or not 1160 < p[0, 1] < 1190 or p[0, 2] < 40: continue
        if p[-1, 1] > 1190: T[j] = ecrire(np.vstack([garnir([[22.6, 1177.4, 49.4], [22.1, 1181.6, 51.4], [22.1, 1185.5, 55.5]], p[0, 3]), p[p[:, 2] > 60]]))
        elif p[0, 1] > 1172: T[j] = ecrire(np.vstack([garnir([[24.9, 1174.6, 67]], p[0, 3]), p[1:]]))

# ---- Rétinaculum des fléchisseurs (couche des muscles) : une bande du pisiforme et de l'hamulus au scaphoïde et au trapèze, devant le nerf médian et
# les tendons, derrière l'artère et le nerf ulnaires et le long palmaire. Le modèle en faisait un brassard, 1 à 2 cm trop haut.
# Par point : x, y, z du milieu de la bande, sa demi-largeur, puis la direction de cette largeur (x, y, z).
RETINACULUM = [[250.2, 846.5, 31.3, 8, -.34, .93, -.15], [252.6, 847.3, 32.6, 9.8, -.26, .95, -.13], [255.6, 847.4, 34.3, 11.5, -.12, .99, -.1], [258.4, 846.6, 35.2, 12.5, 0, 1, -.06], [261, 846, 35.7, 13, 0, 1, -.05],
  [263.7, 846, 36.5, 13, 0, 1, -.06], [266.5, 846.2, 37.7, 13, 0, 1, -.1], [269.4, 846.5, 37.5, 12.6, 0, 1, -.1], [272.4, 847, 36.4, 11.8, 0, 1, -.14], [275.2, 847.8, 34.9, 10.5, 0, 1, -.18], [278, 849, 32.8, 9, 0, 1, -.22]]
EPAISSEUR = .3  # demi-épaisseur, mm ; l'atlas ajoute 0,4 mm sur chaque face d'une pièce fibreuse
def retinaculum(J):
    Q = np.array(RETINACULUM); L = Q[:, 3]
    for c, g in (('l', 1), ('r', -1)):
        J['Flexor retinaculum of wrist.' + c] = [{'axe': ecrire(np.c_[Q[:, :3], np.sqrt(L * EPAISSEUR)], g), 'plat': [round(float(v), 3) for v in np.c_[np.sqrt(L / EPAISSEUR), Q[:, 4] * g, Q[:, 5:]].ravel()]}]

PASSAGES = {'hypoglosse': hypoglosse, 'cutane_lateral': cutane_lateral, 'cutane_femoral': cutane_femoral, 'vague': vague, 'retinaculum': retinaculum}
if __name__ == '__main__':
    J = json.load(open(F, encoding='utf8'))
    for n in sys.argv[1:] or PASSAGES: PASSAGES[n](J); print(n)
    with open(F, 'w', encoding='utf8', newline='\n') as o: o.write('{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in J.items()) + '\n}\n')
