"""Lecture des modèles du Human Reference Atlas (HuBMAP, CC BY 4.0) : DOSSIER/hra/*.glb -> {nom sans VH_F_ : (sommets en mm, triangles)}."""
import glob, json, os, struct
import numpy as np
TYPES = {5126: '<f4', 5125: '<u4', 5123: '<u2', 5121: 'u1'}
def lire(d):
    R = {}
    for f in sorted(glob.glob(os.path.join(d, 'hra', '*.glb'))):
        b = open(f, 'rb').read(); n = struct.unpack('<I', b[12:16])[0]; J = json.loads(b[20:20 + n]); B = b[28 + n:]
        def tableau(k):
            a = J['accessors'][k]; v = J['bufferViews'][a['bufferView']]; c = {'SCALAR': 1, 'VEC3': 3}[a['type']]; assert not v.get('byteStride') or v['byteStride'] == c * 4
            return np.frombuffer(B, TYPES[a['componentType']], a['count'] * c, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, c)
        for nd in J['nodes']:
            if 'mesh' not in nd: continue
            assert not {'matrix', 'translation', 'rotation', 'scale'} & nd.keys(); V, F, o = [], [], 0
            for p in J['meshes'][nd['mesh']]['primitives']: V.append(tableau(p['attributes']['POSITION'])); F.append(tableau(p['indices']).reshape(-1, 3).astype(int) + o); o += len(V[-1])
            V = np.concatenate(V).astype(float) * 1000; _, i, w = np.unique(V.round(3), axis=0, return_index=True, return_inverse=True); F = w.ravel()[np.concatenate(F)]
            R[nd['name'].replace('VH_F_', '')] = (V[i], F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])])
    return R
