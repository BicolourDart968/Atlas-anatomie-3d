"""Sort les nerfs, artères et veines des os et rebranche les bouts coupés des nerfs sur leur tronc : écrit data/hors-os.json, lu par
app.js après data/trajets.json (même format : nœuds de la ligne centrale et leur déplacement, en dixièmes de millimètre, côté gauche).
Lancer ensuite node outils/precalcul.mjs : l'atlas lit data/calculs, ou ce fichier avec ?calcul dans l'URL.

    node outils/hors-os/extraire.mjs DOSSIER "?avant-os"     # géométrie de la page, avant cette étape (1 à 2 min)
    python outils/hors-os/hors_os.py DOSSIER                 # numpy et scipy ; environ 4 min la première fois, 1 min ensuite

Ligne centrale de chaque structure -> système linéaire résolu 45 fois : rester à sa place, rester lisse, bout de branche sur l'axe du
tronc, centre à un rayon + 0,5 mm de l'os, ne pas entrer dans un muscle où la structure n'était pas, ne pas se rapprocher des voisines.
Les distances aux os et aux muscles viennent de champs de voxels gardés dans DOSSIER (os.pkl, muscles.pkl)."""
import sys,json,re,pickle,time,os
import numpy as np
from concurrent.futures import ProcessPoolExecutor
from scipy.spatial import cKDTree
from scipy.sparse import coo_matrix,diags
from scipy.sparse.linalg import splu
from scipy.sparse.csgraph import minimum_spanning_tree,dijkstra,connected_components
from scipy.ndimage import distance_transform_edt as edt,map_coordinates
D=sys.argv[1]
class Geo:
    def __init__(s,d):
        s.meta=json.load(open(d+'/meta.json'));V=np.fromfile(d+'/v.bin',np.float32).reshape(-1,3).astype(float);I=np.fromfile(d+'/i.bin',np.uint32).astype(np.int64)
        s.m={};a=c=0
        for m in s.meta: s.m[m['id']]=(m,V[a:a+m['nv']],I[c:c+m['ni']].reshape(-1,3));a+=m['nv'];c+=m['ni']
    def V(s,i): return s.m[i][1]
    def F(s,i): return s.m[i][2]
    def ids(s,sys): return [k for k,v in s.m.items() if v[0]['sys']==sys]
def skel(V,F,H=.004):
    """ligne centrale : (points, rayons, voisins, comp, noeud de chaque sommet)"""
    key=np.round(V*2e4).astype(np.int64);_,first,w=np.unique(key,axis=0,return_index=True,return_inverse=True);w=w.ravel();P=V[first];n=len(P);f=w[F]
    e=np.vstack([f[:,[0,1]],f[:,[1,2]],f[:,[0,2]]]);e=e[e[:,0]!=e[:,1]];e=np.unique(np.sort(e,1),axis=0)
    if not len(e): return None
    L=np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1);G=coo_matrix((L+1e-9,(e[:,0],e[:,1])),(n,n)).tocsr();G=G+G.T;nc,cc=connected_components(G,False)
    Hs=max(H,2.5*L.mean());pts=[];rad=[];nb=[];comp=[];vn=np.full(n,-1)
    for c in range(nc):
        J=np.where(cc==c)[0]
        if len(J)<6: continue
        g=dijkstra(G,False,J[0]);far=J[np.argmax(g[J])];g=dijkstra(G,False,far);b=np.floor(g[J]/Hs).astype(int);base=len(pts)
        ei=np.isin(e[:,0],J);ee=e[ei];bb=np.full(n,-1);bb[J]=b;same=ee[bb[ee[:,0]]==bb[ee[:,1]]]
        sub=coo_matrix((np.ones(len(same)),(same[:,0],same[:,1])),(n,n));_,sc=connected_components(sub,False)
        for q in np.unique(sc[J]):
            K=J[sc[J]==q];
            vn[K]=len(pts);pts.append(P[K].mean(0));rad.append(np.linalg.norm(P[K]-P[K].mean(0),axis=1).mean());nb.append(set());comp.append(c)
        for a,bq in ee:
            x,y=vn[a],vn[bq]
            if x!=y: nb[x].add(y);nb[y].add(x)
    return np.array(pts),np.array(rad),nb,np.array(comp),vn[w]

# ---- Champ de distance signé par voxels : parité sur 3 axes, à la majorité
def par(V,F,lo,h,n,ax):
    u,v=[k for k in range(3) if k!=ax];Q=(V-lo)/h+1e-4*np.array([.37,.71,.53]);T=Q[F];U=T[:,:,u];W=T[:,:,v];Z=T[:,:,ax]
    u0=np.ceil(U.min(1)).astype(int);u1=np.floor(U.max(1)).astype(int);w0=np.ceil(W.min(1)).astype(int);w1=np.floor(W.max(1)).astype(int)
    nu=np.maximum(u1-u0+1,0);nw=np.maximum(w1-w0+1,0);c=nu*nw;t=np.repeat(np.arange(len(F)),c);k=np.arange(c.sum())-np.repeat(np.cumsum(c)-c,c)
    pu=u0[t]+k//np.maximum(nw[t],1);pw=w0[t]+k%np.maximum(nw[t],1)
    ax_,ay,bx,by,cx,cy=U[t,0],W[t,0],U[t,1],W[t,1],U[t,2],W[t,2];det=(bx-ax_)*(cy-ay)-(cx-ax_)*(by-ay);ok=np.abs(det)>1e-12;det=np.where(ok,det,1)
    b=((pu-ax_)*(cy-ay)-(cx-ax_)*(pw-ay))/det;g=((bx-ax_)*(pw-ay)-(pu-ax_)*(by-ay))/det;ok&=(b>=0)&(g>=0)&(b+g<=1)&(pu>=0)&(pw>=0)&(pu<n[u])&(pw<n[v])
    z=Z[t,0]+b*(Z[t,1]-Z[t,0])+g*(Z[t,2]-Z[t,0]);D=np.zeros(np.append(n[[u,v]],n[ax]+1),np.int32);zi=np.clip(np.ceil(z).astype(int),0,n[ax]);np.add.at(D,(pu[ok],pw[ok],zi[ok]),1)
    return np.moveaxis((np.cumsum(D,2)[:,:,:-1]&1).astype(np.int8),2,ax)
class SDF:
    def __init__(s,V,F,h=.0008,pad=.012):
        s.h=h;s.lo=V.min(0)-pad;n=np.ceil((V.max(0)+pad-s.lo)/h).astype(int)+1;m=sum(par(V,F,s.lo,h,n,a) for a in range(3))>=2;s.m=m
        s.d=((edt(~m)-edt(m))*h).astype(np.float32);s.hi=s.lo+(n-1)*h

# ---- Structures
idx=json.load(open('data/index.json',encoding='utf8'));N=idx['names'];G=idx['groups'];sd={s[0]:s for s in idx['structs']}
def anc(s):
    o=[];k=sd[s][4]
    while k>=0: o.append(N[G[k][0]][0]);k=G[k][1]
    return o
allid=set(sd)
def twin(i): return i+'.l' in allid   # copie droite sans suffixe
def pr(p):
    y=p[1]
    if abs(p[0])>.13 or y>1.2 and abs(p[0])>.05 : return np.linalg.norm(p-np.array([.03,1.40,-.05]))
    if y<.9: return np.linalg.norm(p-np.array([.03,.95,-.05]))
    return np.hypot(p[0],p[2]+.05)
FAM=[('median',r'edian nerve|nterior interosseous nerve'),('ulnaire',r'ulnar'),('radial',r'radial nerve|osterior interosseous nerve|osterior antebrachial|nferior lateral brachial'),('tibial',r'Tibial nerve|plantar|ural'),('fibulaire',r'fibular|dorsal cutaneous nerve of foot'),('femoral',r'^Femoral nerve|branches of femoral|aphenous'),('obt',r'bturator')]
fam=lambda i:[k for k,r in FAM if re.search(r,i)] if not i.startswith('(') else []
class Set:
    """réunit des squelettes : noeuds, arêtes (arbre), rayon lissé, voisins"""
    def __init__(s,items):
        s.P=[];s.R=[];s.own=[];s.names=[];s.comp=[];E=[];o=0;nc=0
        for sysk,i,(P,R,nb,c,_) in items:
            e=[(a,b) for a in range(len(P)) for b in nb[a] if a<b];n=len(P)
            if e:
                e=np.array(e);w=np.linalg.norm(P[e[:,0]]-P[e[:,1]],axis=1)+1e-6;T=minimum_spanning_tree(coo_matrix((w,(e[:,0],e[:,1])),(n,n))).tocoo();e=np.c_[T.row,T.col]
            else: e=np.zeros((0,2),int)
            s.P.append(P);s.R.append(R);s.own+= [len(s.names)]*n;s.names.append((sysk,i));cc=np.unique(c,return_inverse=True)[1];s.comp.append(cc+nc);nc+=cc.max()+1;E.append(e+o);o+=n
        s.P=np.vstack(s.P);s.R=np.concatenate(s.R);s.own=np.array(s.own);s.comp=np.concatenate(s.comp);s.E=np.vstack(E);s.keep=np.ones(len(s.P),bool);s.adj()
    def adj(s):
        s.nb=[[] for _ in s.P]
        for a,b in s.E: s.nb[a].append(b);s.nb[b].append(a)
    def prune(s,L):
        """retire les barbules (feuille à moins de L d'un embranchement)"""
        for _ in range(3):
            kill=set()
            for i in np.where(s.keep)[0]:
                if len(s.nb[i])!=1: continue
                path=[i];d=0;p=None;q=i
                while True:
                    nx=[k for k in s.nb[q] if k!=p]
                    if len(nx)!=1: break
                    d+=np.linalg.norm(s.P[nx[0]]-s.P[q]);p,q=q,nx[0]
                    if len(s.nb[q])>2: break
                    path.append(q)
                    if d>L: break
                if len(s.nb[q])>2 and d<=max(L,1.5*s.R[q]): kill.update(path)
            if not kill: break
            m=np.ones(len(s.P),bool);m[list(kill)]=False;s.keep&=m;s.E=s.E[m[s.E[:,0]]&m[s.E[:,1]]];s.adj()
    def smoothR(s,h=5,q=70):
        out=s.R.copy()
        for i in range(len(s.P)):
            seen={i};fr=[i]
            for _ in range(h):
                fr=[k for f in fr for k in s.nb[f] if k not in seen and not seen.add(k)]
            out[i]=np.percentile(s.R[list(seen)],q)
        A=out.copy()
        for _ in range(3): A=np.array([np.mean([A[i]]+[A[k] for k in s.nb[i]]) for i in range(len(A))])
        s.r=A
class Bones:
    def __init__(s,f='os'): s.b=pickle.load(open(f'{D}/{f}.pkl','rb'))
    def __call__(s,P,grad=False,only=None):
        d=np.full(len(P),.05);w=np.full(len(P),-1);nm=list(s.b)
        for k,b in enumerate(nm):
            h,lo,hi,f=s.b[b];m=np.where(((P>=lo)&(P<=hi)).all(1))[0]
            if not len(m): continue
            v=map_coordinates(f,((P[m]-lo)/h).T,order=1,mode='nearest',output=np.float32) if f.dtype!=np.float16 else s.tri(f,(P[m]-lo)/h)
            u=v<d[m];d[m[u]]=v[u];w[m[u]]=k
        if not grad: return d
        g=np.zeros_like(P)
        for k in np.unique(w[w>=0]):
            h,lo,hi,f=s.b[nm[k]];m=np.where(w==k)[0];e=1.5*h
            for a in range(3):
                q=np.zeros(3);q[a]=e;g[m,a]=s.tri(f,(P[m]+q-lo)/h)-s.tri(f,(P[m]-q-lo)/h)
        return d,g/(np.linalg.norm(g,axis=1,keepdims=True)+1e-9),w
    def tri(s,f,c):
        c=np.clip(c,0,np.array(f.shape)-1.001);i=c.astype(int);t=c-i;o=np.zeros(len(c),np.float64)
        for a in(0,1):
            for b in(0,1):
                for g in(0,1): o+=f[i[:,0]+a,i[:,1]+b,i[:,2]+g].astype(float)*np.where(a,t[:,0],1-t[:,0])*np.where(b,t[:,1],1-t[:,1])*np.where(g,t[:,2],1-t[:,2])
        return o
def spmat(rows,n): 
    r=[];c=[];v=[]
    for k,row in enumerate(rows):
        for j,x in row: r.append(k);c.append(j);v.append(x)
    return coo_matrix((v,(r,c)),(len(rows),n)).tocsr()

# ---- Champs de distance et lignes centrales, en parallèle
CRANE='Temporal|Sphenoid|Occipital bone|Ethmoid|Maxilla|Mandible|Parietal bone|Frontal bone|Zygomatic|Nasal|Lacrimal|Vomer|Palatine bone|nasal concha|Incus|Malleus|Stapes|incisor|canine|molar|Hyoid|Cricoid|Thyroid c'.lower().split('|')
MOUS=('retinac','bursa','sheath','fascia','septum','linea','ligament','aponeuros')
g=None
def champ(a):
    global g
    g=g or Geo(D);b,h0,nmax,pad,clip=a;V=g.V(b);e=V.max(0)-V.min(0);h=max(h0,(np.prod(e+2*pad)/nmax)**(1/3));s=SDF(V,g.F(b),h,pad)
    return b,(h,s.lo,s.hi,np.clip(s.d,-clip,clip).astype(np.float16))
def ligne(i):
    global g
    g=g or Geo(D);return i,skel(g.V(i),g.F(i))
def prepare():
    G_=Geo(D);os_=[b for b in G_.ids('skeletal') if not any(k in b.lower() for k in CRANE)]
    mu=[b for b in G_.ids('muscular') if not b.endswith('.r') and G_.V(b)[:,1].min()<1.42 and not any(k in b.lower() for k in MOUS)]
    with ProcessPoolExecutor(6) as ex:
        for f,L in(('os',[(b,.0008,9e6,.012,.03) for b in os_]),('muscles',[(b,.001,2.5e6,.01,.02) for b in mu])):
            if not os.path.exists(f'{D}/{f}.pkl'): pickle.dump(dict(ex.map(champ,L,chunksize=2)),open(f'{D}/{f}.pkl','wb'),protocol=4)
        for k in('nervous','arteries','veins'):
            if os.path.exists(f'{D}/{k}.pkl'): continue
            ids=[i for i in G_.ids(k) if not i.endswith('.r') and 'Brain' not in anc(i) and len(G_.V(i))<40000]
            pickle.dump({i:v for i,v in ex.map(ligne,ids,chunksize=6) if v},open(f'{D}/{k}.pkl','wb'))

if __name__=='__main__':
    prepare()
    t0=time.time();EX=re.compile(r'Cauda equina|dura|Falx|Tentor|Ganglia|ganglion|tract|nucle|horn|canal|fascicul|ommissure|root of spinal|trochlea|Sympathetic|Accessory nerve|Glossoph|Vagus',re.I)
    def load(k): return pickle.load(open(f'{D}/{k}.pkl','rb'))
    it=[]
    KN=load('nervous')
    for i,v in KN.items():
        P=v[0]
        if twin(i) or i.endswith('.r') or EX.search(i): continue
        if P[:,1].min()<1.47 and P[:,1].max()<1.55 and np.abs(P[:,0]).max()>.03: it.append(('n',i,v))
    for k,c in(('arteries','a'),('veins','v')):
        for i,v in load(k).items():
            if not twin(i) and not i.endswith('.r') and not EX.search(i) and v[0][:,1].min()<1.47 and v[0][:,1].max()<1.5: it.append((c,i,v))
    s=Set(it);s.prune(.007);s.smoothR();B=Bones();n=len(s.P)
    isn=np.array([s.names[o][0]=='n' for o in s.own]);K=s.keep
    print(len(it),n,'noeuds, retirés',(~K).sum(),round(time.time()-t0,1),flush=True)
    P0=s.P.copy();r=s.r
    segs=s.E;mid=(P0[segs[:,0]]+P0[segs[:,1]])/2;kd=cKDTree(mid)
    def nearest(i,flt,rad):
        best=None
        for k in kd.query_ball_point(P0[i],rad+.006):
            a,b=segs[k]
            if s.comp[a]==s.comp[i] or isn[a]!=isn[i] or s.names[s.own[a]][0]!=s.names[s.own[i]][0] or not flt(a): continue
            u=P0[b]-P0[a];t=np.clip((P0[i]-P0[a])@u/(u@u+1e-12),0,1);d=np.linalg.norm(P0[a]+t*u-P0[i])
            if d<=rad and (best is None or d<best[0]): best=(d,a,b,t)
        return best
    joins=[];log=[]
    for c in np.unique(s.comp[K]):
        J=np.where((s.comp==c)&K)[0];lf=[j for j in J if len(s.nb[j])<=1]
        if not lf: continue
        nm=s.names[s.own[J[0]]];px=min(lf,key=lambda j:pr(P0[j]))
        for j in lf:
            if isn[j]:
                f=fam(nm[1]);flt=lambda a:not f or not fam(s.names[s.own[a]][1]) or bool(set(f)&set(fam(s.names[s.own[a]][1])))
                b=nearest(j,flt,.0135 if j==px else .0)
                if b is None: 
                    b=nearest(j,flt,.0045)
                    if b and (min(b[3],1-b[3])>.02 or len(s.nb[b[1] if b[3]<.5 else b[2]])!=1): b=None
            else: b=nearest(j,lambda a:True,.012);b=b if b and b[0]<1.2*(r[j]+r[b[1]])+.001 else None
            if j==px and isn[j]: log.append((nm[1],len(J),b and (round(b[0]*1000,1),s.names[s.own[b[1]]][1])))
            if b:
                d,a,q,t=b
                if t<.02 or (len(s.nb[a])==1 and d>.0 and np.linalg.norm(P0[a]-P0[j])<d+.004): t=0
                elif t>.98 or (len(s.nb[q])==1 and np.linalg.norm(P0[q]-P0[j])<d+.004): t=1
                joins.append((j,a,q,t,d))
    print('joints',len(joins),'nerfs',sum(isn[j[0]] for j in joins));
    MU=Bones('muscles');M0=MU(P0);am=np.where(M0<-.0007,-1.,np.minimum(M0,.0006));wm=np.zeros(n);D0=B(P0);print('noeuds dans un muscle avant',(M0[K]<0).sum());print('noeuds dans os : nerfs',(D0[isn&K]<0).sum(),'vaisseaux',(D0[~isn&K]<0).sum(),flush=True)
    # matrices
    rowsF=[];rowsN=[]
    for i in np.where(K)[0]:
        nb=s.nb[i]
        if len(nb)>=2: 
            # différence seconde le long de chaque paire la plus alignée
            best=min(((a,b) for x,a in enumerate(nb) for b in nb[x+1:]),key=lambda ab:np.dot(P0[ab[0]]-P0[i],P0[ab[1]]-P0[i])/(np.linalg.norm(P0[ab[0]]-P0[i])*np.linalg.norm(P0[ab[1]]-P0[i])+1e-12))
            la,lb=[np.linalg.norm(P0[k]-P0[i])+1e-4 for k in best];wa,wb=lb/(la+lb),la/(la+lb);rowsF.append(((i,-1),(best[0],wa),(best[1],wb)))
            for k in nb:
                if k not in best: rowsF.append(((i,-.35),(k,.35)) if not isn[i] else ((i,-.0),))
    for j,a,b,t,d in joins:
        # continuité de direction au passage du joint (tronc -> branche la plus alignée)
        if isn[j] and t in(0,1) and s.nb[j]:
            e=a if t==0 else b
            if len(s.nb[e])==1:
                q=s.nb[j][0];p=s.nb[e][0];u=P0[q]-P0[j];v=P0[e]-P0[p]
                if u@v>.5*np.linalg.norm(u)*np.linalg.norm(v): rowsF.append(((e,-1),(p,.5),(q,.5)))
    L=spmat(rowsF,n);JV=np.array([not isn[j[0]] for j in joins]);Jm=spmat([((j,1),(a,-(1-t)),(b,-t)) if a!=b else ((j,1),(a,-1)) for j,a,b,t,d in joins],n)
    med=np.array([np.median(s.R[s.own==o]) for o in range(len(s.names))])[s.own]
    w=np.where(isn,np.clip(s.R/np.maximum(r,1e-5),.08,1)**2*.5,.15)
    # structures dont un rapport du cours se jouait à un ou deux points : tenues à leur place, sauf dans l'os
    FIX=re.compile(r'^(Ulnar artery|Deep femoral artery|Femoral vein|Superficial palmar arch|Anterior circumflex humeral artery|Posterior femoral cutaneous nerve)');fx=np.array([bool(FIX.match(s.names[o][1])) for o in s.own])
    w[fx]=np.maximum(w[fx],2.5)
    lam=np.where(isn,1.6,4.)
    lw=np.sqrt(np.array([lam[row[0][0]] for row in rowsF]))
    Ln=diags(lw)@L
    clear=np.where(isn,r+.0005,r+.0003);clear=np.minimum(clear,.006)
    foram=np.array([bool(re.search(r'Roots of brachial|Intercostal n|osterior intercostal|umbar|vertebral|ntercostal v|Vertebral|spinal',s.names[o][1])) for o in s.own]);clear[foram]=np.minimum(clear[foram],.0006)
    KD0=None;X=P0.copy();wb=np.zeros(n);Q=X.copy();tether=np.zeros(n)
    # distances initiales entre structures voisines (pas de nouveau contact)
    kp=cKDTree(P0);pairs=np.array([(a,b) for a,b in kp.query_pairs(.012) if s.own[a]!=s.own[b] and K[a] and K[b]]);d0=np.linalg.norm(P0[pairs[:,0]]-P0[pairs[:,1]],axis=1);lim=np.minimum(d0,r[pairs[:,0]]+r[pairs[:,1]])
    nm_=[m for _,m in s.names];SAT=[('Deep brachial artery.l','Radial nerve.l')]
    for itn in range(45):
        d,g,wh=B(X,True);act=d<clear;Q=X+g*np.clip(clear-d+.0003,0,.02)[:,None]
        wb=np.where(act,np.minimum(wb*1.15+1.,14),wb*.93)
        Q[~act]=X[~act]
        dm,gm,_=MU(X,True);ac=dm<am;QM=X+gm*np.clip(am-dm+.0003,0,.02)[:,None];wm=np.where(ac,np.minimum(wm*1.15+.8,12),wm*.93);QM[~ac]=X[~ac]
        pp=X[pairs[:,0]]-X[pairs[:,1]];pd=np.linalg.norm(pp,axis=1);bad=pd<lim*.97
        rp=np.zeros((n,3));cp=np.zeros(n)
        if bad.any():
            e=pp[bad]/np.maximum(pd[bad],1e-6)[:,None]*((lim-pd)[bad]*.5)[:,None];np.add.at(rp,pairs[bad][:,0],X[pairs[bad][:,0]]+e);np.add.at(rp,pairs[bad][:,1],X[pairs[bad][:,1]]-e);np.add.at(cp,pairs[bad][:,0],1);np.add.at(cp,pairs[bad][:,1],1)
        sep=1.0;ws=np.zeros(n);QS=X.copy()
        for a,b in SAT:
            J=np.where((s.own==nm_.index(a))&K&(D0<.003))[0];N2=np.where((s.own==nm_.index(b))&K)[0];dd_,q=cKDTree(X[N2]).query(X[J]);u=X[J]-X[N2[q]];ok=dd_<.014
            J=J[ok];QS[J]=X[N2[q[ok]]]+u[ok]/np.maximum(dd_[ok],1e-6)[:,None]*.0032;ws[J]=2.
        W=w+wb+wm+ws+sep*cp
        base=np.where(isn[:,None],P0,P0)
        # nerfs : lissage de la position ; vaisseaux : lissage du déplacement
        A=diags(W+1e-9)+Ln.T@Ln+30*(Jm.T@Jm)
        LP=Ln@np.where(isn[:,None],0,P0);JP=(Jm@P0)*JV[:,None];rhs=w[:,None]*P0+wb[:,None]*Q+wm[:,None]*QM+ws[:,None]*QS+sep*rp+Ln.T@LP+30*(Jm.T@JP)
        X=splu(A.tocsc()).solve(rhs)
        if itn%11==0 or itn==44: 
            dd=B(X);print(itn,'dans os nerfs',(dd[isn&K]<0).sum(),'vaiss.',(dd[~isn&K]<0).sum(),'nouveaux dans muscle',((MU(X)<-.0005)&(M0>-.0005)&K).sum(),'dépl max',round(np.linalg.norm(X-P0,axis=1)[K].max()*1000,1),round(time.time()-t0),flush=True)
    dd=B(X);mv=np.linalg.norm(X-P0,axis=1)*1000
    print('--- pires');rows=[]
    for o,(k,i) in enumerate(s.names):
        m=(s.own==o)&K
        if m.any(): rows.append((mv[m].max(),k,i,(D0[m]<0).sum(),(dd[m]<0).sum(),round(-dd[m].min()*1000,1),m.sum()))
    rows.sort(reverse=True)
    for x in rows[:45]: print(f"{x[0]:5.1f}mm {x[1]} {x[2]:55s} os {x[3]}->{x[4]} (prof {x[5]}) n={x[6]}")
    print('restent dans un os :',[(x[2],x[4],x[5]) for x in rows if x[4]])
    JX=Jm@X-(Jm@P0)*JV[:,None];jd=[(round(np.linalg.norm(JX[q])*1000,2),s.names[s.own[j[0]]][1]) for q,j in enumerate(joins)];jd.sort(reverse=True);print('joints ouverts',jd[:8])
    print('non raccordés',[(a,b) for a,b,c in log if c is None])

    # export : noeuds déplacés de plus de 0,2 mm, leurs voisins, et un noeud fixe sur 5
    dp=X-P0;dp[np.linalg.norm(dp,axis=1)<2e-4]=0;j={}
    for o,(k,i) in enumerate(s.names):
        J=np.where((s.own==o)&K)[0];mv_=np.linalg.norm(dp[J],axis=1)>0
        if not mv_.any() or np.linalg.norm(dp[J],axis=1).max()<4e-4: continue
        keep=set(J[mv_])|{q for a in J[mv_] for q in s.nb[a]}|set(J[::5])
        nm=i[:-2] if i.endswith('.l') else i
        j[nm]=[int(v) for q in sorted(keep) for v in np.r_[np.round(P0[q]*1e4),np.round(dp[q]*1e4)]]
    json.dump(j,open('data/hors-os.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    print('hors-os.json',len(j),'structures',sum(len(v)//6 for v in j.values()),'noeuds',os.path.getsize('data/hors-os.json')//1024,'Ko')

    mm=MU(X);bad=(mm<-.0005)&(M0>-.0005)&K
    print('NOUVEAUX DANS MUSCLE',[(s.names[s.own[i]][1],np.round(X[i]*1000).astype(int).tolist(),np.round(mv[i],1),round(mm[i]*1000,1),round(M0[i]*1000,1)) for i in np.where((fx|(s.own==nm_.index('Deep brachial artery.l')))&(mm<-.0002)&K)[0]]);[print('  ',s.names[o][1],int((bad&(s.own==o)).sum()),'/',int(((s.own==o)&K).sum())) for o in np.unique(s.own[bad])]
