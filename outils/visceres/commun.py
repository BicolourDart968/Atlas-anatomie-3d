"""Lecture de la géométrie relevée par outils/hors-os/extraire.mjs (millimètres) et outils de lignes, communs à axes.py et generer.py."""
import json
import numpy as np
class Geo:
    def __init__(s,d):
        V=np.fromfile(d+'/v.bin',np.float32).reshape(-1,3).astype(float)*1000;I=np.fromfile(d+'/i.bin',np.uint32).astype(np.int64);s.m={};a=b=0
        for m in json.load(open(d+'/meta.json',encoding='utf8')): s.m[m['id']]=(V[a:a+m['nv']],I[b:b+m['ni']].reshape(-1,3),m['sys']);a+=m['nv'];b+=m['ni']
    def __getitem__(s,n): return s.m[n][:2]
def lisser(C,n):
    for _ in range(n): C=np.r_[C[:1],(C[:-2]+2*C[1:-1]+C[2:])/4,C[-1:]]
    return C
def repas(C,pas):
    """La même ligne, points à égale distance."""
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];t=np.linspace(0,s[-1],max(3,int(s[-1]/pas)+1));return np.stack([np.interp(t,s,C[:,k]) for k in range(3)],1)
