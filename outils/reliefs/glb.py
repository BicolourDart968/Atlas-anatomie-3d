"""Lecture d'un GLB non compressé (sortie de decoder.cjs) et écriture d'un fichier de couche
(JSON {format:"glb", glb:<base64>}, GLB Draco) avec le compresseur Draco livré avec Blender."""
import base64
import ctypes
import json
import struct

import numpy as np

DLL = r'C:/Program Files/Blender Foundation/Blender 2.91/2.91/python/lib/site-packages/extern_draco.dll'
TYPES = {5126: np.float32, 5125: np.uint32, 5123: np.uint16, 5121: np.uint8}
ATTR = '_RELIEF'  # attribut des os : creux, rugosité (three.js : geometry.attributes._relief)
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}


def lire_glb(chemin):
    with open(chemin, 'rb') as f:
        b = f.read()
    assert b[:4] == b'glTF'
    off, js, bin_ = 12, None, None
    while off < len(b):
        n, t = struct.unpack_from('<II', b, off)
        d = b[off + 8: off + 8 + n]
        if t == 0x4E4F534A:
            js = json.loads(d.decode('utf8'))
        elif t == 0x004E4942:
            bin_ = d
        off += 8 + n
    return js, bin_


def accessoire(js, bin_, i):
    a = js['accessors'][i]
    v = js['bufferViews'][a['bufferView']]
    dt = TYPES[a['componentType']]
    nc = NC[a['type']]
    arr = np.frombuffer(bin_, dt, a['count'] * nc, v.get('byteOffset', 0) + a.get('byteOffset', 0))
    return arr.reshape(-1, nc) if nc > 1 else arr.copy()


def primitives(js, bin_, mesh):
    """Liste de dicts {pos, nrm, idx, mat} d'un maillage."""
    out = []
    for p in js['meshes'][mesh]['primitives']:
        out.append({'pos': accessoire(js, bin_, p['attributes']['POSITION']).astype(np.float64),
                    'nrm': accessoire(js, bin_, p['attributes']['NORMAL']).astype(np.float64),
                    'idx': accessoire(js, bin_, p['indices']).astype(np.int64).reshape(-1, 3),
                    'mat': p.get('material')})
    return out


_dll = None


def _draco():
    global _dll
    if _dll is None:
        d = ctypes.cdll.LoadLibrary(DLL)
        vp, u32 = ctypes.c_void_p, ctypes.c_uint32
        d.create_compressor.restype = vp
        d.destroy_compressor.argtypes = [vp]
        for f in ('set_compression_level', 'set_position_quantization', 'set_normal_quantization',
                  'set_uv_quantization', 'set_generic_quantization'):
            getattr(d, f).argtypes = [vp, u32]
        d.set_faces.argtypes = [vp, u32, u32, vp]
        for f in ('add_positions_f32', 'add_normals_f32', 'add_uvs_f32', 'add_weights_f32'):
            getattr(d, f).restype = u32
            getattr(d, f).argtypes = [vp, u32, vp]
        d.compress.restype = ctypes.c_bool
        d.compress.argtypes = [vp]
        d.get_compressed_size.restype = ctypes.c_uint64
        d.get_compressed_size.argtypes = [vp]
        d.copy_to_bytes.argtypes = [vp, vp]
        _dll = d
    return _dll


def draco(pos, nrm, idx, uv=None, q=(14, 10, 12), niveau=10):
    """Compresse une primitive. Renvoie (octets, {attribut glTF: id Draco})."""
    d = _draco()
    c = d.create_compressor()
    pos = np.ascontiguousarray(pos, np.float32)
    nrm = np.ascontiguousarray(nrm, np.float32)
    ids = {'POSITION': d.add_positions_f32(c, len(pos), pos.ctypes.data),
           'NORMAL': d.add_normals_f32(c, len(nrm), nrm.ctypes.data)}
    if uv is not None:
        # attribut générique à 4 composantes (le codage des coordonnées de texture de ce compresseur
        # produit des fichiers que le décodeur récent refuse)
        g = np.zeros((len(uv), 4), np.float32)
        g[:, :uv.shape[1]] = uv
        ids[ATTR] = d.add_weights_f32(c, len(g), g.ctypes.data)
    ix = np.ascontiguousarray(idx.reshape(-1), np.uint32)
    d.set_faces(c, len(ix), 4, ix.ctypes.data)
    d.set_compression_level(c, niveau)
    d.set_position_quantization(c, q[0])
    d.set_normal_quantization(c, q[1])
    d.set_uv_quantization(c, q[2])
    d.set_generic_quantization(c, q[2])
    if not d.compress(c):
        d.destroy_compressor(c)
        raise RuntimeError('échec de la compression Draco')
    n = d.get_compressed_size(c)
    buf = (ctypes.c_ubyte * n)()
    d.copy_to_bytes(c, buf)
    d.destroy_compressor(c)
    return bytes(buf), ids


def ecrire_couche(js, prims, chemin, q, extras=None):
    """js : JSON glTF lu par lire_glb (sera copié). prims[mesh][k] : dict pos, nrm, idx, uv (facultatif).
    Écrit le fichier de couche JSON base64 (GLB Draco)."""
    js = json.loads(json.dumps(js))
    vues, morceaux, taille = [], [], 0
    for m, mesh in enumerate(js['meshes']):
        for k, p in enumerate(mesh['primitives']):
            d = prims[m][k]
            octets, ids = draco(d['pos'], d['nrm'], d['idx'], d.get('uv'), q)
            vues.append({'buffer': 0, 'byteOffset': taille, 'byteLength': len(octets)})
            morceaux.append(octets)
            taille += len(octets)
            pad = (4 - taille % 4) % 4
            morceaux.append(b'\0' * pad)
            taille += pad
            nv = len(d['pos'])
            a = js['accessors'][p['attributes']['POSITION']]
            a.update(count=nv, min=d['pos'].min(0).tolist(), max=d['pos'].max(0).tolist())
            js['accessors'][p['attributes']['NORMAL']]['count'] = nv
            js['accessors'][p['indices']].update(count=int(d['idx'].size), componentType=5125 if nv > 65535 else 5123)
            if 'uv' in d and d['uv'] is not None:
                if ATTR not in p['attributes']:
                    js['accessors'].append({'componentType': 5126, 'count': nv, 'type': 'VEC4'})
                    p['attributes'][ATTR] = len(js['accessors']) - 1
                else:
                    js['accessors'][p['attributes'][ATTR]]['count'] = nv
            for i in p['attributes'].values():
                js['accessors'][i].pop('bufferView', None)
                js['accessors'][i].pop('byteOffset', None)
            js['accessors'][p['indices']].pop('bufferView', None)
            js['accessors'][p['indices']].pop('byteOffset', None)
            p['extensions'] = {'KHR_draco_mesh_compression': {'bufferView': len(vues) - 1, 'attributes': ids}}
    js['bufferViews'] = vues
    js['buffers'] = [{'byteLength': taille}]
    js['extensionsUsed'] = ['KHR_draco_mesh_compression']
    js['extensionsRequired'] = ['KHR_draco_mesh_compression']
    if extras:
        js['asset'].setdefault('extras', {}).update(extras)
    jb = json.dumps(js, separators=(',', ':'), ensure_ascii=False).encode('utf8')
    jb += b' ' * ((4 - len(jb) % 4) % 4)
    bb = b''.join(morceaux)
    glb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(jb) + 8 + len(bb))
    glb += struct.pack('<II', len(jb), 0x4E4F534A) + jb + struct.pack('<II', len(bb), 0x004E4942) + bb
    with open(chemin, 'w', encoding='utf8') as f:
        json.dump({'format': 'glb', 'glb': base64.b64encode(glb).decode('ascii')}, f, separators=(',', ':'))
    return len(glb)


def matrice_noeud(n):
    """Matrice 4x4 locale d'un nœud glTF (TRS ou matrix)."""
    if 'matrix' in n:
        return np.array(n['matrix'], float).reshape(4, 4).T
    x, y, z, w = n.get('rotation', [0, 0, 0, 1])
    r = np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)],
                  [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)],
                  [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]])
    m = np.eye(4)
    m[:3, :3] = r * np.array(n.get('scale', [1, 1, 1]))[None, :]
    m[:3, 3] = n.get('translation', [0, 0, 0])
    return m


def matrices_monde(js):
    """Matrice monde de chaque nœud (hiérarchie comprise)."""
    parent = {c: i for i, n in enumerate(js['nodes']) for c in n.get('children', [])}
    out = {}

    def monde(i):
        if i not in out:
            m = matrice_noeud(js['nodes'][i])
            out[i] = monde(parent[i]) @ m if i in parent else m
        return out[i]
    for i in range(len(js['nodes'])):
        monde(i)
    return out


def noeuds_par_zid(js):
    return {n['extras']['zid']: i for i, n in enumerate(js['nodes']) if n.get('extras', {}).get('zid')}


def appliquer(m, p):
    return p @ m[:3, :3].T + m[:3, 3]
