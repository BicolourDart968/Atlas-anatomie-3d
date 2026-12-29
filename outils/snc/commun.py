"""Lecture de la géométrie extraite, avec les deux globes pâles tels que l'atlas les montre : extraire.mjs rend, sous l'ancien nom
« Globus pallidus », le bloc entier du modèle dont generer.py a besoin."""
import base64, json, struct, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent.parent / 'hors-os'))
def glb(f):
    b = base64.b64decode(json.load(open(f))['glb']); n = struct.unpack('<I', b[12:16])[0]; j = json.loads(b[20:20 + n]); B = b[28 + n:]; o = {}
    def acc(k, t, c): a = j['accessors'][k]; return np.frombuffer(B, t, a['count'] * c, j['bufferViews'][a['bufferView']]['byteOffset']).reshape(-1, c)
    for d in j['nodes']:
        p = j['meshes'][d['mesh']]['primitives'][0]; o[d['name']] = acc(p['attributes']['POSITION'], '<i2', 4)[:, :3] * np.array(d['scale']) + np.array(d.get('translation', [0, 0, 0])), acc(p['indices'], '<u2', 1).reshape(-1, 3).astype(int)
    return o
def lire(dossier):
    """Géométrie extraite, où les formes de data/snc*.json remplacent celles de l'extraction : pas besoin d'extraire à chaque essai."""
    a = sys.argv; sys.argv = [a[0], dossier]
    from hors_os import Geo
    sys.argv = a; g = Geo(dossier); X = json.load(open('data/index.json', encoding='utf8')); num = {s[0]: s for s in X['structs']}
    g.m = {i: v for i, v in g.m.items() if i in num}
    for f, cle in (('data/snc.json', 'nervous'), ('data/snc-vaisseaux.json', None)):
        for n, (V, F) in glb(f).items(): g.m[n] = ({'id': n, 'sys': cle or X['systems'][num[n][3]]['key'], 'side': num[n][2]}, V.astype(float), F[:, ::-1] if n.endswith('.r') else F)
    return g
