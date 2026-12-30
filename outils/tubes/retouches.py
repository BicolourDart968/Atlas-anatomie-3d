"""Nerfs redessinés à la main par-dessus data/tubes.json : naissances, unions et bifurcations que la ligne centrale du modèle donne mal.
    python outils/tubes/retouches.py <dossier de extraire.mjs>     (generer.py l'appelle aussi, à la fin)
Points écrits pour le côté gauche, en millimètres, rayon en quatrième ; le droit est leur miroir, posé sur ses propres muscles.
Relancé sur un fichier déjà retouché, il ne bouge rien de plus de 0,05 mm."""
import json, os, re, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'nerfs'))
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'snc'))
import numpy as np
import moelle_axe as M
from geo import Geo, ROOT
from scipy.ndimage import gaussian_filter1d
from scipy.interpolate import PchipInterpolator

# rayon médian voulu (mm) : les faisceaux plus gros que leurs branches, les branches cutanées et pectorales nettement plus fines
RAYONS = {'Superior trunk of brachial plexus': 2.3, 'Middle trunk of brachial plexus': 2.15, 'Inferior trunk of brachial plexus': 2.6,
  'Ulnar nerve': 1.75, 'Medial antebrachial cutaneous nerve': .72, 'Medial brachial cutaneous nerve': .45, 'Lateral pectoral nerve': .5, 'Medial pectoral nerve': .5}
# rayon (mm) selon la hauteur y, du haut vers le bas ; proportions relevées sur des coupes réelles (Visible Human, un seul corps)
PROFILS = {'Musculocutaneous nerve': ([1392, 1383, 1350, 1300, 1240, 1180, 1096], [1.4, 1.35, 1.15, 1, .9, .8, .72]),
  'Lateral antebrachial cutaneous nerve': ([1096, 1000, 940, 900, 878], [.72, .62, .52, .42, .22]), 'Axillary nerve': ([1391, 1380, 1350], [1.15, 1.1, 1.05])}
UNION = 275  # hauteur où le sural médial et la branche communicante forment le nerf sural : le milieu du mollet

# nerf vague : côtés écrits séparément, avec leur signe (l'arc de l'aorte et l'œsophage ne sont pas symétriques)
VAGUE = {
  # au cou, dans la gaine carotidienne, entre la carotide et la jugulaire, en avant des scalènes
  'l': [[26.71, 1545.09, -2.73, 1.3], [27, 1540.95, -2.81, 1.28], [27.58, 1537.12, -3.19, 1.27], [28.31, 1533.25, -3.87, 1.26], [29.12, 1529.46, -4.86, 1.25], [29.99, 1525.72, -6.05, 1.25], [30.82, 1521.96, -7.15, 1.24], [31.54, 1518.11, -7.98, 1.23], [32.1, 1514.17, -8.4, 1.23], [32.55, 1510.19, -8.55, 1.22], [32.95, 1506.19, -8.52, 1.22], [33.32, 1502.2, -8.28, 1.21], [33.55, 1498.27, -7.98, 1.2], [33.67, 1494.5, -7.08, 1.2], [33.21, 1490.73, -5.66, 1.17], [33.1, 1486.97, -4.39, 1.02], [32.85, 1483.2, -3.57, 1.02], [32.59, 1479.93, -1.49, 1.02], [31.63, 1476.55, 0.72, 1.02], [30.6, 1473.17, 2.31, 1.02], [29.89, 1469.11, 2.47, 1.02], [28.76, 1465.1, 2.87, 1.02], [28.12, 1461.37, 2.98, 1.02], [27.51, 1457.54, 3.17, 1.11], [26.59, 1453.75, 3.93, 1.2], [25.61, 1449.93, 4.58, 1.2], [24.73, 1446.06, 5.11, 1.2], [23.95, 1442.16, 5.56, 1.2], [23.27, 1438.22, 5.76, 1.2], [22.72, 1434.25, 5.81, 1.2], [22.22, 1430.27, 5.87, 1.2], [21.89, 1426.29, 6.14, 1.18], [21.64, 1422.38, 6.44, 1.14], [21.28, 1418.68, 5.97, 1.12], [20.87, 1415.67, 4.9, 1.12]],
  'r': [[-26.58, 1546.58, -2.62, 1.35], [-26.93, 1542.27, -2.75, 1.35], [-27.4, 1538.53, -3.06, 1.35], [-28.07, 1534.69, -3.68, 1.34], [-28.87, 1530.89, -4.56, 1.33], [-29.76, 1527.12, -5.62, 1.33], [-30.69, 1523.37, -6.68, 1.33], [-31.52, 1519.55, -7.54, 1.33], [-32.17, 1515.64, -8.12, 1.33], [-32.65, 1511.68, -8.44, 1.32], [-33.04, 1507.69, -8.58, 1.32], [-33.35, 1503.72, -8.53, 1.32], [-33.57, 1499.8, -8.15, 1.26], [-33.65, 1496, -7.64, 1.2], [-33.49, 1492.32, -6.92, 1.2], [-33, 1488.49, -4.9, 1.03], [-32.84, 1484.55, -3.98, 1.02], [-32.26, 1480.78, -3.11, 1.02], [-31.73, 1477.7, -1.19, 1.02], [-31.06, 1474.34, 1.63, 1.02], [-30.04, 1470.17, 1.26, 1.02], [-29.87, 1466.35, 0.87, 1.02], [-29.88, 1462.47, 1.44, 1.02], [-29.52, 1458.6, 2.08, 1.03], [-29.02, 1454.76, 2.91, 1.2], [-28.51, 1450.87, 3.7, 1.2], [-28, 1446.97, 4.47, 1.2], [-27.47, 1443.05, 5.15, 1.2], [-26.96, 1439.14, 5.87, 1.2], [-26.44, 1435.22, 6.56, 1.2], [-25.95, 1431.31, 7.23, 1.2], [-25.53, 1427.46, 8.12, 1.21], [-25.26, 1423.71, 9.3, 1.25], [-25.24, 1420.06, 10.38, 1.26], [-25.28, 1414.9, 11.58, 1.25]],
  # à gauche : derrière la bronche, bord gauche puis face antérieure de l'œsophage (tronc vagal antérieur), petite courbure de l'estomac
  'suite': [[31.58, 1374.94, -5.82, 1.06], [31.34, 1371.31, -8.15, 1.05], [30.8, 1368.22, -10.38, 1.04], [29.83, 1365.23, -12.87, 1.03], [28.14, 1362.66, -15.54, 1.03], [25.75, 1360.11, -18.17, 1.03], [21.49, 1357.57, -20.83, 1.03], [16.3, 1354.9, -23.2, 1.03], [13.28, 1352.01, -24.56, 1.03], [11.45, 1348.87, -25.32, 1.03], [10.88, 1345.69, -25.63, 1.02], [10.28, 1342.31, -25.39, 1.01], [9.81, 1338.75, -25.64, 1], [9.67, 1335.01, -26.1, 1], [9.88, 1331.01, -26.33, 1], [10, 1327, -26.44, 1], [10.04, 1323.03, -25.96, 1], [9.68, 1319.11, -25.34, 1], [9.16, 1315.24, -24.44, 1], [8.57, 1311.36, -23.57, 1], [7.97, 1307.49, -22.71, 1], [7.41, 1303.58, -21.97, 1], [7, 1299.67, -21.16, 1], [6.65, 1295.73, -20.43, 1], [6.4, 1291.82, -19.47, 1], [6.16, 1287.94, -18.48, 1], [5.89, 1284.1, -17.39, 1], [5.65, 1280.3, -16.18, 1], [5.45, 1276.5, -14.92, 1], [5.23, 1272.69, -13.63, 1], [5, 1268.93, -12.23, 1], [4.69, 1265.17, -10.88, 1], [4.35, 1261.4, -9.48, 1], [4.01, 1257.68, -8.02, 1], [3.68, 1253.99, -6.54, 1], [3.34, 1250.26, -5.05, 1], [3.03, 1246.62, -3.39, 1], [2.79, 1242.92, -1.86, 1], [2.68, 1239.29, -0.14, 1], [2.64, 1235.6, 1.42, 1], [2.67, 1231.99, 3.2, 1], [2.81, 1228.4, 4.98, 1], [3.24, 1224.7, 6.49, 1], [3.86, 1221.16, 8.24, 1], [4.62, 1217.61, 9.99, 1], [5.53, 1214.12, 11.72, 1], [6.55, 1210.71, 13.44, 1], [7.64, 1207.38, 15.13, 1], [8.72, 1204.33, 16.71, 0.99], [9.5, 1202.5, 18.5, 0.98], [10.36, 1200.2, 22.65, 0.97], [10.77, 1198.37, 25.62, 0.95], [11.57, 1196.53, 28.84, 0.94], [12.49, 1194.6, 32.21, 0.92], [14.48, 1192.64, 35.06, 0.91], [15.75, 1190.89, 38.55, 0.9], [16.96, 1189.16, 42.01, 0.88], [18.63, 1187.55, 45.43, 0.87], [20.01, 1185.93, 48.91, 0.85], [21.78, 1184.46, 52.26, 0.83], [22.99, 1182.84, 55.76, 0.81], [24.15, 1181.4, 59.02, 0.78], [24.89, 1179.53, 62.61, 0.76], [25.43, 1177.51, 66.18, 0.74], [25.8, 1175.35, 69.57, 0.72], [25.8, 1173.21, 72.96, 0.7], [25.5, 1170.84, 76.02, 0.68], [25.73, 1167.81, 78.22, 0.65], [25.35, 1164.56, 79.88, 0.62], [24.44, 1161.18, 80.99, 0.59], [22.89, 1157.87, 81.59, 0.56], [21.25, 1154.35, 81.26, 0.53], [18.42, 1151.47, 81.17, 0.5], [14.86, 1149.22, 81.14, 0.48], [10.76, 1148.04, 81.59, 0.46], [6.78, 1147.43, 82.4, 0.43], [3.11, 1146.58, 83.04, 0.41], [0.23, 1145.4, 83.27, 0.38], [-1.71, 1144.57, 83.47, 0.36], [-2.08, 1144.19, 83.37, 0.35]],
  # rameaux gastriques antérieurs, puis deux filets du plexus œsophagien vers le vague droit
  'rameaux': [[[20.01, 1185.93, 48.91, 0.45], [21.55, 1187.1, 53.58, 0.45], [22.61, 1187.89, 57.63, 0.45], [24.21, 1188.73, 61.31, 0.44], [25.58, 1189.58, 65.06, 0.44], [27.72, 1190.39, 68.33, 0.43], [30.28, 1191.04, 70.99, 0.42], [33.32, 1191.54, 72.98, 0.41], [36.62, 1191.97, 74.57, 0.39], [40.12, 1192.07, 75.54, 0.36], [43.38, 1192.06, 76.11, 0.32], [45.71, 1192.22, 76.69, 0.28], [46.67, 1192.17, 76.68, 0.24]],
    [[25.43, 1176.99, 67.05, 0.45], [26.93, 1177.34, 71.87, 0.45], [29.09, 1177.4, 75.73, 0.45], [32.07, 1177.03, 78.88, 0.44], [35.95, 1175.82, 80.37, 0.43], [39.67, 1174.72, 81.57, 0.43], [43.3, 1173.7, 82.53, 0.42], [46.83, 1172.93, 83.66, 0.4], [50.46, 1170.92, 83.93, 0.37], [53.42, 1169.31, 83.09, 0.34], [56.14, 1168.73, 83.76, 0.29], [58.01, 1168.09, 83.88, 0.24]],
    [[25.53, 1166.25, 79.17, 0.45], [28.44, 1164.3, 82.02, 0.45], [31.45, 1162.04, 83.51, 0.45], [34.53, 1159.57, 84.63, 0.44], [37.39, 1157.27, 86.37, 0.43], [40.61, 1154.8, 86.37, 0.42], [43.65, 1152.23, 86.36, 0.41], [46.57, 1149.61, 86.35, 0.39], [49.31, 1147.01, 86.34, 0.36], [51.72, 1144.63, 86.32, 0.33], [53.55, 1142.78, 86.3, 0.28], [54.52, 1141.78, 86.28, 0.24]],
    [[9.71, 1336, -25.98, 0.4], [8.75, 1333.67, -28.74, 0.4], [7.13, 1331.73, -30.68, 0.39], [5.6, 1329.72, -32.77, 0.39], [4.2, 1327.63, -33.33, 0.39], [2.5, 1325.49, -33.56, 0.38], [0.92, 1323.33, -33.56, 0.38], [-0.59, 1321.22, -33.56, 0.38], [-1.98, 1319.27, -33.56, 0.37], [-3.16, 1317.63, -33.56, 0.37], [-4.01, 1316.46, -33.55, 0.36], [-4.33, 1316.02, -33.5, 0.36], [-6.99, 1312, -32.47, 0.34]],
    [[4.4, 1262, -9.7, 0.4], [0.76, 1259.95, -9.78, 0.4], [-1.85, 1258.53, -9.42, 0.39], [-3.94, 1256.58, -9.57, 0.39], [-5.62, 1254.54, -9.67, 0.39], [-6.73, 1252.34, -9.94, 0.38], [-7.24, 1250.01, -10.48, 0.38], [-7.24, 1247.77, -10.95, 0.37], [-6.58, 1245.94, -11.18, 0.37], [-5.97, 1244.58, -11.18, 0.36], [-5.59, 1243.83, -11.19, 0.36], [-1.55, 1240, -10.48, 0.34]]],
}

def lire(t, g): q = np.array(t['axe'] if isinstance(t, dict) else t, float).reshape(-1, 4); q[:, 0] *= g; return q
def ecrire(q, g): q = q.copy(); q[:, 0] *= g; return [round(float(v), 2) for p in q for v in p]
def descend(q): return q if q[0, 1] > q[-1, 1] else q[::-1]
def souple(q, pas=4):
    """courbe douce par les points, un point tous les `pas` mm"""
    q = np.array(q, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1))]; f = np.linspace(0, s[-1], int(s[-1]) + 1); x = PchipInterpolator(s, q)(f); n = len(x)
    e = np.vstack([2 * x[0] - x[12:0:-1], x, 2 * x[-1] - x[-2:-14:-1]]) if n > 14 else x
    if n > 14: x = gaussian_filter1d(e, 3, axis=0)[12:12 + n]; x[:, 3] = np.interp(f, s, q[:, 3])
    k = np.unique(np.r_[np.arange(0, n - 2, pas), n - 1]); return x[k]
def long(t): q = lire(t, 1); return np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1).sum()

def jambe(J, B, c, g):
    """bifurcation du sciatique, puis nerf sural : médial (du tibial) + communicante (du fibulaire commun) = sural"""
    T = {n: J[n + '.' + c] for n in ('Sciatic nerve', 'Tibial nerve', 'Common fibular nerve', 'Medial sural cutaneous nerve', 'Sural nerve')}
    def tronc(n): k = max(range(len(T[n])), key=lambda k: long(T[n][k])); return k, descend(lire(T[n][k], g))
    k, q = tronc('Sciatic nerve'); q = q[q[:, 1] > 575]; T['Sciatic nerve'][k] = ecrire(np.vstack([q, [[74.9, 570, -36.1, 4.3], [75.4, 562, -37.2, 3.9], [76.3, 554, -39.2, 3.2], [77.6, 545, -42, 2.2], [78.5, 539, -44.2, 1.2]]]), g)
    k, q = tronc('Tibial nerve'); q = q[q[:, 1] < 492]; T['Tibial nerve'][k] = ecrire(np.vstack([souple([[74.4, 569, -36.2, 2.8], [74.9, 555, -38.6, 2.85], [76.6, 540, -42.4, 2.9], [78.6, 523, -47.6, 2.9], [80.4, 508, -52.8, 2.87], q[0]]), q[1:]]), g)
    k, q = tronc('Common fibular nerve'); q = q[q[:, 1] < 496]; T['Common fibular nerve'][k] = ecrire(np.vstack([souple([[76.4, 569, -36.6, 2.1], [78.8, 555, -40.6, 2.1], [80.9, 540, -45.8, 2.1], [82.8, 524, -51.2, 2.1], [85.4, 508, -55.6, 2.1], q[0]]), q[1:]]), g)
    tib = lire(T['Tibial nerve'][tronc('Tibial nerve')[0]], g); fib = lire(T['Common fibular nerve'][tronc('Common fibular nerve')[0]], g)
    axe = lambda q, y: [np.interp(-y, -q[:, 1], q[:, a]) for a in range(3)]
    # le sural médial descend entre les deux chefs jusqu'à l'union, puis le nerf sural prend la suite
    m = tronc('Medial sural cutaneous nerve')[1]; ks, s = tronc('Sural nerve'); m = np.vstack([m[(m[:, 1] < 495) & (m[:, 1] > s[0, 1] + 2)], s]); m = m[np.argsort(-m[:, 1], kind='stable')] if m[0, 1] > UNION and (np.diff(m[m[:, 1] > UNION - 40][:, 1]) < 0).all() else m
    h = m[m[:, 1] > UNION]; b = s[s[:, 1] < UNION - 1]; u = np.array([*axe(m[m[:, 1] > 200], UNION), 1.]); h[:, 3] = .95
    b[:, 3] = np.where(b[:, 1] > 100, np.maximum(b[:, 3], 1.05), b[:, 3])
    T['Medial sural cutaneous nerve'] = [ecrire(np.vstack([souple([[*axe(tib, 533), .95], [76.9, 519, -52.4, .95], [76.7, 507, -58.6, .95], h[0]]), h[1:], [u]]), g)]
    T['Sural nerve'][ks] = ecrire(np.vstack([[[*u[:3], 1.05]], b]), g)
    # la branche communicante : posée sur le chef latéral, en dehors du sural médial, qu'elle rejoint en biais
    r = .75; y = np.arange(465, UNION + 11, -5.); x = np.interp(-y, [-465, -440, -420, -395, -370, -345, -320, -300, -(UNION + 10)], [89.6, 92.2, 93.4, 93.4, 92.3, 90.2, 87.2, 84.2, u[0] + 2.4]); z = np.arange(-125, -40, .25); Z = []
    for a, b_ in zip(x, y):
        P = np.stack([np.full(len(z), g * a), np.full(len(z), b_), z], 1) / 1e3; d = np.minimum(*[B.proche(f'{n} head of gastrocnemius.{c}', P)[0] for n in ('Lateral', 'Medial')]) * 1e3; k = np.where(d < r + .2)[0]; Z.append(z[k[0]] if len(k) else np.nan)
    Z = np.array(Z); f = gaussian_filter1d(Z, 1.5, mode='nearest'); Z = np.minimum(f, Z + .3); q = np.stack([x, y, Z, np.full(len(x), r)], 1)
    J['Sural communicating branch of common fibular nerve.' + c] = [ecrire(souple(np.vstack([[[*axe(fib, 522), .8], [83.6, 505, -60, r], [86, 487, -66, r]], q, [[*u[:3], r]]])), g)]
    for n, t in T.items(): J[n + '.' + c] = t

def cuisse(J, c, g):
    """le rameau cutané médial naît sur l'axe du nerf fémoral et le quitte par son bord médial"""
    n = 'Medial crural cutaneous branches of saphenous nerve.' + c; q = descend(lire(J[n][0], g)); q = q[q[:, 1] < 855]
    q[:, 3] = np.maximum(.55 * np.clip((q[:, 1] - 745) / 40, .4, 1), .22); J[n] = [ecrire(np.vstack([souple([[71.7, 872, 42.6, .55], [70.4, 866.5, 45.1, .55], [67.3, 860, 48.8, .55], q[0]], 3), q[1:]]), g)]

def plexus(J, c, g):
    """les faisceaux finissent là où leurs branches se séparent, sans bout qui dépasse"""
    J['Lateral cord of brachial plexus.' + c] = [ecrire(souple([[105, 1402.7, -14.8, 1.5], [111, 1399.7, -15.1, 2.6], [114, 1398.2, -15.6, 2.65], [117, 1396.5, -15.6, 2.65], [122, 1392.7, -14.6, 2.6], [126, 1388.7, -13.2, 2.2]], 2), g)]
    for n in ('superior', 'middle'):  # leurs divisions antérieures finissent dans son axe
        n = f'Anterior division of {n} trunk of brachial plexus.{c}'; q = lire(J[n][0], g); q = q[np.argsort(q[:, 0])]; q = q[q[:, 0] < 101]
        J[n] = [ecrire(np.vstack([q[:-1], souple([q[-1], [106.5, 1402, -14.7, 1.7], [111, 1399.7, -14.7, 1.7], [114, 1398.2, -15.1, 1.4]], 2)]), g)]
    J['Medial cord of brachial plexus.' + c] = [ecrire(souple([[98.3, 1402.3, -10.4, 1.4], [102, 1398.9, -9, 2.2], [107.5, 1394, -7.3, 2.5], [109, 1392.2, -7.3, 2.5], [113, 1387.5, -7.5, 2.5], [117, 1382.4, -7.8, 2]], 2), g),
      ecrire(souple([[114.2, 1386, -7.5, 1.45], [119, 1380.6, -7.4, 1.45], [126, 1374, -7.2, 1.45], [133, 1365.5, -7.3, 1.45], [138.5, 1358.6, -7.6, 1.45], [141.4, 1354.2, -7.9, 1.45], [143.3, 1349.3, -8.1, 1.4], [144.7, 1344.6, -8.4, 1.2]], 3), g)]
    J['Posterior cord of brachial plexus.' + c] = [ecrire(souple([[103.3, 1400.6, -22.7, 1.9], [107.5, 1396.2, -21.6, 2.4], [111.5, 1391.8, -20.9, 2.4], [115, 1388, -20.8, 2.35], [116.6, 1386.2, -20.8, 1.9]], 2), g)]
    for n, y, D in (('Radial nerve', 1381, [[112.5, 1390.7, -20.8, 1.9], [117, 1385.6, -20.8, 2.1]]), ('Axillary nerve', 1380, [[112.5, 1390.7, -20.9, 1.5], [118.6, 1386.2, -22.3, 1.5]]), ('Musculocutaneous nerve', 1378, [[122.4, 1392.3, -13.8, 1.5], [126.4, 1388.4, -14.1, 1.5], [130.6, 1383.8, -14.2, 1.45]]), ('Median nerve', 1378, [[122.4, 1392.2, -13.2, 1.5], [126.4, 1387.8, -11.3, 1.5], [129.6, 1383.2, -9.8, 1.5]])):
        k = max(range(len(J[n + '.' + c])), key=lambda k: long(J[n + '.' + c][k])); q = descend(lire(J[n + '.' + c][k], g)); q = q[q[:, 1] < y]; q[:, 3] = np.where((q[:, 1] > 1355) & (n[0] == 'M'), np.minimum(q[:, 3], 1.55), q[:, 3]); J[n + '.' + c][k] = ecrire(np.vstack([souple(D + [q[0]], 2), q[1:]]), g)

def ramollir(q, pas=2.5):
    """courbe régulière par les points (x, y, z, rayon), sans dépasser"""
    q = np.array(q, float); s = np.r_[0, np.cumsum(np.linalg.norm(np.diff(q[:, :3], axis=0), axis=1))]; n = max(4, int(round(s[-1] / pas)))
    return PchipInterpolator(s, q)(np.linspace(0, s[-1], n + 1))
def sorties(J, n, c, g):
    """Bout externe (x, y, z, rayon) de chaque racine n (Anterior, Posterior), de haut en bas."""
    T = [lire(t, g) - [0, 1600, 0, 0] for t in J[f'{n} root of spinal nerve.{c}']]; T = [q[0] if q[0, 0] > q[-1, 0] else q[-1] for q in T]
    T = sorted({tuple(q[:3].round(1)): q for q in T if q[0] > 9}.values(), key=lambda q: -q[1]); assert len(T) == len(M.RACINES), (n, c, len(T)); return T
def memes_racines(J):
    """Le modèle donne aux racines droites un calibre plus fin qu'aux gauches : la moyenne des deux côtés, racine par racine."""
    return {n: [(a[3] + b[3]) / 2 for a, b in zip(sorties(J, n, 'l', 1), sorties(J, n, 'r', -1))] for n in ('Anterior', 'Posterior')}
def racines(J, c, g, R):
    """Racines des nerfs spinaux. Le modèle les fait sortir de la moelle en face de leur foramen ; en vrai la moelle est plus courte que le canal : elles
    descendent dans le sac dural, d'autant plus que le nerf est bas. Naissance au segment de outils/snc/moelle_axe.py, sortie inchangée (ganglion)."""
    for n, a0, a1 in (('Anterior', 42, 12), ('Posterior', -46, -14)):
        k = f'{n} root of spinal nerve.{c}'; L = []
        for seg, e, r in zip(M.RACINES, sorties(J, n, c, g), R[n]):
            y0 = float(M.niveau(seg)); e = np.r_[e[:3], r]; y1 = min(e[1] + 5.5, y0 - 1.5) if e[1] < y0 else y0 - .8 * (y0 - e[1])  # y1 : où elle perce la dure-mère
            P = [np.r_[M.bord(y0 + (y1 - y0) * u, a0 + (a1 - a0) * u ** .7) * (1 - u ** 1.6) + M.bord(y0 + (y1 - y0) * u, a1, -.9, True) * u ** 1.6, r * (.62 + .38 * u)] for u in np.linspace(.12, 1, 8 if y0 - y1 > 25 else 4)]
            P[0][:3] = M.bord(P[0][1], a0 + (a1 - a0) * .2, .55); long = max(1.6, (y0 - y1) * .1)
            for d in (-1, 0, 1):  # trois radicelles se réunissent
                h = y0 + (d * min(3.2, 6 * abs(M.SEGMENTS[seg] - .5) + 2)) * (.5 if y0 < -430 else 1)
                f = [np.r_[M.bord(h, a0, -.25), .2], np.r_[M.bord(h - long * .5, a0 * .95, .3), .24]]
                if d == 0: L.append(ramollir(np.vstack([f, P, [e]])[::-1]))
                else: L.append(np.vstack([f, [np.r_[P[0][:3], .26]]]))
        J[k] = [ecrire(q + [0, 1600, 0, 0], g) for q in L]
COUPE = 1549.5
def bulbe(J, c, g):
    """Le nerf hypoglosse sort entre la pyramide et l'olive, les IX, X et XI derrière l'olive : le modèle les fait traverser l'olive."""
    f = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bulbe.json')
    N = {n: T for n, T in json.load(open(f, encoding='utf8')).items() if n.endswith('.' + c)}
    n = 'Vagus nerve (X).' + c; bas = lambda q: q[:, 1] < COUPE  # sous la base du crâne, le vague est celui de `vague`
    long_ = lambda T: max(range(len(T)), key=lambda k: long(T[k])); A, B = J[n], N[n]; i, j = long_(A), long_(B); a, b = descend(lire(A[i], 1)), descend(lire(B[j], 1))
    N[n] = [ecrire(np.vstack([b[~bas(b)], a[bas(a)]])[::-1], 1)] + [T for k, T in enumerate(B) if k != j and not bas(lire(T, 1)).all()] + [T for k, T in enumerate(A) if k != i and bas(lire(T, 1)).all()]
    J.update(N)
def vague(J, c):
    """le tronc garde ses points d'origine hors des parties redessinées ; à gauche, la suite jusqu'à l'estomac"""
    n = 'Vagus nerve (X).' + c; T = J[n]; k = max(range(len(T)), key=lambda k: long(T[k])); q = lire(T[k], 1)[::-1]  # écrit de bas en haut
    N = [np.array(VAGUE[c])] + ([np.array(VAGUE['suite'])] if c == 'l' else [])
    for m in N: a = int(np.argmax(q[:, 1] < m[0, 1] + 2)); b = len(q) if m is not N[0] else a + int(np.argmax(q[a:, 1] < m[-1, 1] - 2)); q = np.vstack([q[:a], m, q[b:]])
    T[k] = ecrire(q[::-1], 1)
    for i, t in enumerate(T):  # le rameau cardiaque part du nouveau tronc
        p = descend(lire(t, 1))
        if i != k and 1455 < p[0, 1] < 1490: m = N[0]; p = p[p[:, 1] < 1454]; T[i] = ecrire(np.vstack([[*(np.interp(-1465, -m[:, 1], m[:, a]) for a in range(3)), p[0, 3]], p]), 1)
    if c == 'l': J[n] = [t for t in T if t is T[k] or lire(t, 1)[:, 1].min() > 1400] + [ecrire(np.array(x), 1) for x in VAGUE['rameaux']]

def calibres(J, c):
    for n, (y, r) in PROFILS.items():
        T = [lire(t, 1) for t in J[n + '.' + c]]
        for t in T: t[:, 3] = np.interp(-t[:, 1], -np.array(y, float), r)
        J[n + '.' + c] = [ecrire(t, 1) for t in T]
    T = [lire(t, 1) for t in J['Ulnar nerve.' + c]]  # il quitte le faisceau à son calibre, sans s'amincir
    for t in T: t[:, 3] = np.where(t[:, 1] > 1335, np.maximum(t[:, 3], 1.6), t[:, 3])
    J['Ulnar nerve.' + c] = [ecrire(t, 1) for t in T]

def retoucher(J, B):
    R = memes_racines(J)
    for c, g in (('l', 1), ('r', -1)):
        jambe(J, B, c, g); cuisse(J, c, g); plexus(J, c, g); vague(J, c); racines(J, c, g, R); bulbe(J, c, g)
        for n, r in RAYONS.items():
            T = [lire(t, 1) for t in J[n + '.' + c]]; f = r / np.median(np.concatenate([t[:, 3] for t in T]))
            for t in T: t[:, 3] = np.maximum(t[:, 3] * f, .22)
            J[n + '.' + c] = [ecrire(t, 1) for t in T]
        calibres(J, c)
    return J

def sauver(J, f):
    with open(f, 'w', encoding='utf8', newline='\n') as o: o.write('{\n' + ',\n'.join(json.dumps(k) + ':' + json.dumps(v, separators=(',', ':')) for k, v in J.items()) + '\n}\n')

if __name__ == '__main__':  # --moelle : seulement les racines et les nerfs du bulbe, sans géométrie à lire
    f = ROOT + '/data/tubes.json'; J = json.load(open(f, encoding='utf8'))
    if '--moelle' in sys.argv:
        R = memes_racines(J)
        for c, g in (('l', 1), ('r', -1)): racines(J, c, g, R); bulbe(J, c, g)
    else: J = retoucher(J, Geo(sys.argv[1]))
    sauver(J, f); print(len(J), 'nerfs')
