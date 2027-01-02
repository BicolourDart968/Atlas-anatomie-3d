"""Rapports géométriques de chaque structure de l'encéphale : quelles structures la touchent, et par quelle face.
   python outils/snc/voisins.py DOSSIER   (DOSSIER = extraction de outils/hors-os/extraire.mjs, comme generer.py)
Écrit data/neuro-voisins.json : {n:[identifiants], v:{identifiant:{face:[indices]}}}, faces M L S I A P (médiale, latérale, supérieure,
inférieure, antérieure, postérieure), D (située dans), C (contient), T (traverse ou est traversée). Moitié gauche et structures médianes ;
l'atlas échange .l et .r pour la droite. Un indice négatif -k-1 désigne la structure k du côté opposé. Voisines : moins de 2,5 mm."""
import sys,json,time,base64,struct
from pathlib import Path
import numpy as np
from scipy.spatial import cKDTree
sys.path.insert(0,str(Path(__file__).parent.parent/'hors-os'))
from hors_os import Geo
D=sys.argv[1];SEUIL=2.5
X=json.load(open('data/index.json',encoding='utf8'));N=X['names'];G=X['groups']
VAISSEAUX=("Anterior cerebral artery|Anterior communicating artery|Posterior cerebral artery|Posterior communicating artery|Basilar artery|"
 "Middle cerebral artery (M1-segment)|Middle cerebral artery (M3 segment)|Insular branches of middle cerebral artery (M2-segment)|Pericallosal artery|"
 "Callosomarginal artery|Internal carotid artery|Superior cerebellar artery|Anterior inferior cerebellar artery|Posterior inferior cerebellar artery|"
 "Vertebral artery|Straight sinus|Inferior sagittal sinus|Pineal gland|Adenohypophysis|Neurohypophysis").split('|')
def dans(s):
    if s[0] in X['snc'].get('fill',()): return False # la substance blanche ajoutée pour les coupes n'est pas une voisine
    if N[s[1]][0] in VAISSEAUX: return True
    k=s[4]
    while k>=0:
        if N[G[k][0]][0] in('Brain','Deep cerebral arteries','Deep cerebral veins'): return True
        k=G[k][1]
def snc(f):
    b=base64.b64decode(json.load(open(f))['glb']);n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);B=b[28+n:];o={}
    def acc(k,t,c):
        a=j['accessors'][k];return np.frombuffer(B,t,a['count']*c,j['bufferViews'][a['bufferView']]['byteOffset']).reshape(-1,c)
    for d in j['nodes']:
        p=j['meshes'][d['mesh']]['primitives'][0]
        o[d['name']]=((acc(p['attributes']['POSITION'],'<i2',4)[:,:3]*np.array(d['scale'])+np.array(d.get('translation',[0,0,0])))*1000,acc(p['indices'],'<u2',1).reshape(-1,3).astype(int))
    return o
def points(V,F,rng):
    """Échantillon réparti selon l'aire : points, normales, aire par point (mm²)."""
    a,b,c=V[F[:,0]],V[F[:,1]],V[F[:,2]];n=np.cross(b-a,c-a);l=np.linalg.norm(n,axis=1);A=l.sum()/2;n/=np.maximum(l,1e-12)[:,None]
    k=int(np.clip(A/.8,250,900));t=rng.choice(len(F),k,p=l/l.sum());u=rng.random((k,2));u=np.where(u.sum(1,keepdims=True)>1,1-u,u)
    return a[t]+(b-a)[t]*u[:,:1]+(c-a)[t]*u[:,1:],n[t],A/k
def main():
    t0=time.time();rng=np.random.default_rng(1);g=Geo(D);neuf={**snc('data/snc.json'),**snc('data/snc-vaisseaux.json')};P={}
    for s in X['structs']:
        i=s[0]
        if i.endswith('.r') or not dans(s): continue
        V,F=neuf[i] if i in neuf else (g.V(i)*1000,g.F(i)) if i in g.m else (None,None)
        if V is None: print('absent',i);continue
        p,n,a=points(V,F,rng)
        # orientation vers l'extérieur : le volume signé doit être positif
        if np.einsum('ij,ij->i',V[F[:,0]],np.cross(V[F[:,1]],V[F[:,2]])).sum()<0: n=-n
        P[i]=(p,n,a,s[2])
    R=dict(P)
    for i,(p,n,a,c) in P.items():
        if c==1: R[i[:-2]+'.r']=(p*[-1,1,1],n*[-1,1,1],a,2)
    print(len(P),'structures lues en %.0f s'%(time.time()-t0),flush=True)
    # Un seul arbre pour tous les points : les 160 plus proches de chaque point à moins de SEUIL, puis le plus proche par structure.
    ids=list(R);own=np.concatenate([np.full(len(R[i][0]),k) for k,i in enumerate(ids)]);Q=np.concatenate([R[i][0] for i in ids]);M=np.concatenate([R[i][1] for i in ids])
    arbre=cKDTree(Q);bb={i:(v[0].min(0),v[0].max(0)) for i,v in R.items()};T={}
    def dedans(i,j):                                                     # part de i à l'intérieur de j, sur 150 points
        if j not in T: T[j]=cKDTree(R[j][0])
        p=R[i][0][:150];k=T[j].query(p)[1];return (((p-R[j][0][k])*R[j][1][k]).sum(1)<0).mean()
    def boite(i,j): return (bb[i][0]>bb[j][0]-2).all() and (bb[i][1]<bb[j][1]+2).all()
    noms=[];ix={}
    def num(i):
        o=i.endswith('.r');i=i[:-2]+'.l' if o else i
        if i not in ix: ix[i]=len(noms);noms.append(i)
        return -ix[i]-1 if o else ix[i]
    out={}
    for i,(p,n,a,c) in P.items():
        L={};A=a*len(p);d,k=arbre.query(p,160,distance_upper_bound=SEUIL)
        pt,col=np.where(k<len(Q));kk=k[pt,col];o=own[kk];r=np.lexsort((d[pt,col],pt,o));pt,kk,o=pt[r],kk[r],o[r]
        u1=np.r_[True,(o[1:]!=o[:-1])|(pt[1:]!=pt[:-1])];pt,kk,o=pt[u1],kk[u1],o[u1]              # le plus proche par point et par structure
        vu={q:(pt[o==q],kk[o==q]) for q in np.unique(o)}
        for j,(q,m,b,_) in R.items():                                    # contenants et contenus, même loin de la surface
            if i==j or c==0 and j.endswith('.r'): continue
            B=b*len(q)
            if boite(i,j) and A<1.5*B and dedans(i,j)>.85: L.setdefault('D',[]).append((1e6-B,j));vu.pop(ids.index(j),0)
            elif boite(j,i) and B<1.5*A and dedans(j,i)>.85: L.setdefault('C',[]).append((B,j));vu.pop(ids.index(j),0)
        for o,(t,kk) in vu.items():
            j=ids[o]
            if i==j or c==0 and j.endswith('.r'): continue
            s=len(t)*a
            if s<max(6,.015*min(A,R[j][2]*len(R[j][0]))): continue
            u=Q[kk]-p[t]                                                 # vers la voisine ; à l'intérieur d'elle si contre sa normale
            if ((u*M[kk]).sum(1)>.5).mean()>.3: L.setdefault('T',[]).append((s,j));continue
            v=n[t].mean(0);u=u.mean(0);v=v/max(np.linalg.norm(v),.15)+.5*u/max(np.linalg.norm(u),.5)
            if c==0: v[0]=abs(v[0])
            x=int(np.abs(v).argmax());L.setdefault(('ML','IS','PA')[x][int(v[x]>0)],[]).append((s,j))
        out[i]={f:[num(j) for _,j in sorted(v,key=lambda z:-z[0])[:8]] for f,v in sorted(L.items())}
    json.dump({'n':noms,'v':out},open('data/neuro-voisins.json','w',encoding='utf8',newline='\n'),ensure_ascii=False,separators=(',',':'))
    fr={s[0]:N[s[1]][1] or N[s[1]][0] for s in X['structs']}
    for i in sys.argv[2:]: print('##',fr[i]);[print('  ',f,' ; '.join(fr[noms[k if k>=0 else -k-1]]+(' (opp.)' if k<0 else '') for k in v)) for f,v in out[i].items()]
    print(len(out),'structures,',sum(len(v) for o in out.values() for v in o.values()),'rapports en %.0f s'%(time.time()-t0))
if __name__=='__main__': main()
