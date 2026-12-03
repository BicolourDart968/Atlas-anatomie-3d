// Décode un fichier de couche (JSON {format:"glb", glb:<base64>}, GLB Draco) en GLB non compressé,
// lisible par numpy. Usage : node decoder.cjs models/skeletal.json sortie.glb
// Le JSON glTF est gardé tel quel, sauf les primitives : leurs accessoires pointent vers des données brutes
// (positions et normales float32, index uint32) et l'extension Draco est retirée.
const fs = require('fs');
const path = require('path');
const DracoDecoderModule = require(path.join(__dirname, '../../draco/draco_decoder.js'));

const [src, dst] = process.argv.slice(2);
if (!src || !dst) { console.error('usage : node decoder.cjs <couche.json> <sortie.glb>'); process.exit(1); }

function lireGlb(buf) {
  if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error('pas un GLB');
  let off = 12, json = null, bin = null;
  while (off < buf.length) {
    const len = buf.readUInt32LE(off), type = buf.readUInt32LE(off + 4);
    const data = buf.subarray(off + 8, off + 8 + len);
    if (type === 0x4e4f534a) json = JSON.parse(data.toString('utf8'));
    else if (type === 0x004e4942) bin = data;
    off += 8 + len;
  }
  return { json, bin };
}

function ecrireGlb(json, bin) {
  const pad = (b, c) => Buffer.concat([b, Buffer.alloc((4 - b.length % 4) % 4, c)]);
  const j = pad(Buffer.from(JSON.stringify(json), 'utf8'), 0x20), d = pad(bin, 0);
  const h = Buffer.alloc(12);
  h.writeUInt32LE(0x46546c67, 0); h.writeUInt32LE(2, 4); h.writeUInt32LE(12 + 8 + j.length + 8 + d.length, 8);
  const cj = Buffer.alloc(8); cj.writeUInt32LE(j.length, 0); cj.writeUInt32LE(0x4e4f534a, 4);
  const cb = Buffer.alloc(8); cb.writeUInt32LE(d.length, 0); cb.writeUInt32LE(0x004e4942, 4);
  return Buffer.concat([h, cj, j, cb, d]);
}

DracoDecoderModule().then(D => {
  const src64 = JSON.parse(fs.readFileSync(src, 'utf8'));
  const { json, bin } = lireGlb(Buffer.from(src64.glb, 'base64'));
  const morceaux = [], vues = [];
  let taille = 0;
  const ajouter = (typed) => {
    const b = Buffer.from(typed.buffer, typed.byteOffset, typed.byteLength);
    vues.push({ buffer: 0, byteOffset: taille, byteLength: b.length });
    morceaux.push(b); taille += b.length;
    const p = (4 - taille % 4) % 4; if (p) { morceaux.push(Buffer.alloc(p)); taille += p; }
    return vues.length - 1;
  };
  const decoder = new D.Decoder();
  for (const mesh of json.meshes) for (const prim of mesh.primitives) {
    const ext = prim.extensions && prim.extensions.KHR_draco_mesh_compression;
    if (!ext) throw new Error('primitive sans Draco : ' + mesh.name);
    const bv = json.bufferViews[ext.bufferView];
    const data = bin.subarray(bv.byteOffset || 0, (bv.byteOffset || 0) + bv.byteLength);
    const geo = new D.Mesh();
    const st = decoder.DecodeArrayToMesh(data, data.length, geo);
    if (!st.ok() || geo.ptr === 0) throw new Error('Draco : ' + st.error_msg());
    const nv = geo.num_points(), nf = geo.num_faces();
    for (const [nom, id] of Object.entries(ext.attributes)) {
      const att = decoder.GetAttributeByUniqueId(geo, id);
      const nc = att.num_components(), n = nv * nc;
      const ptr = D._malloc(n * 4);
      decoder.GetAttributeDataArrayForAllPoints(geo, att, D.DT_FLOAT32, n * 4, ptr);
      const arr = new Float32Array(D.HEAPF32.buffer, ptr, n).slice();
      D._free(ptr);
      const acc = json.accessors[prim.attributes[nom]];
      if (acc.count !== nv) throw new Error(`${mesh.name} ${nom} : ${nv} points au lieu de ${acc.count}`);
      acc.bufferView = ajouter(arr); acc.componentType = 5126; delete acc.byteOffset;
    }
    const ptr = D._malloc(nf * 12);
    decoder.GetTrianglesUInt32Array(geo, nf * 12, ptr);
    const idx = new Uint32Array(D.HEAPU32.buffer, ptr, nf * 3).slice();
    D._free(ptr);
    const acc = json.accessors[prim.indices];
    acc.bufferView = ajouter(idx); acc.componentType = 5125; acc.count = nf * 3; delete acc.byteOffset;
    delete prim.extensions;
    D.destroy(geo);
  }
  D.destroy(decoder);
  json.bufferViews = vues;
  json.buffers = [{ byteLength: taille }];
  delete json.extensionsUsed; delete json.extensionsRequired;
  fs.writeFileSync(dst, ecrireGlb(json, Buffer.concat(morceaux)));
  console.log(`${dst} : ${json.meshes.length} maillages, ${json.nodes.length} nœuds, ${(taille / 1e6).toFixed(1)} Mo`);
});
