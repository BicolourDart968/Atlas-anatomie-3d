"""Organes de l'abdomen redessinés : data/visceres.json (glTF quantifié, comme data/snc.json) et axes des organes creux (axes.py).

  ORIGINE=1 node outils/hors-os/extraire.mjs DOSSIER "" detaille visceral,lymphoid,heart
  python outils/visceres/generer.py DOSSIER      (une minute), puis node outils/tout.mjs

Les modèles d'origine ne sont pas touchés : chaque forme refaite est inscrite dans snc.replaced de data/index.json, et l'atlas ne lit plus l'ancienne.
Ce qui est refait, et comment : LISEZMOI.md. Unités : millimètres, repère de l'atlas.
"""
import base64,json,struct,sys
import numpy as np
from scipy.ndimage import distance_transform_edt,gaussian_filter,map_coordinates,maximum_filter
from scipy.spatial import cKDTree
from commun import Geo,lisser,repas
import axes as AX

rng=np.random.default_rng(3)
# ---- Maillages
def normales(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);o=np.zeros_like(V)
    for k in range(3): np.add.at(o,F[:,k],n)
    return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-9)
def aretes(F):
    e=np.sort(np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]),1);return np.unique(e,axis=0,return_inverse=True,return_counts=True)
def loop(V,F):
    """Une subdivision de Loop, bords gardés."""
    E,inv,c=aretes(F);n=len(V);m=len(F);inv=inv.ravel();op=np.concatenate([F[:,2],F[:,0],F[:,1]]);S=np.zeros((len(E),3));np.add.at(S,inv,V[op]);bord=c!=2
    M=np.where(bord[:,None],(V[E[:,0]]+V[E[:,1]])/2,(V[E[:,0]]+V[E[:,1]])*3/8+S/8)
    N=np.zeros((n,3));k=np.zeros(n)
    for a,b in ((0,1),(1,0)): np.add.at(N,E[:,a],V[E[:,b]]);np.add.at(k,E[:,a],1)
    be=(5/8-(3/8+np.cos(2*np.pi/np.maximum(k,3))/4)**2);W=V*(1-be)[:,None]+N/np.maximum(k,1)[:,None]*be[:,None]
    sur=np.zeros(n,bool);sur[E[bord].ravel()]=True;W[sur]=V[sur]
    a,b,d=(n+inv[:m],n+inv[m:2*m],n+inv[2*m:]);G=np.concatenate([np.stack(x,1) for x in ((F[:,0],a,d),(a,F[:,1],b),(d,b,F[:,2]),(a,b,d))]);return np.r_[W,M],G
def boucher(V,F):
    """Ferme chaque bord libre par un éventail."""
    E,_,c=aretes(F);libres={tuple(e) for e in E[c==1]};suite={}
    for t in F:
        for a,b in ((t[0],t[1]),(t[1],t[2]),(t[2],t[0])):
            if (min(a,b),max(a,b)) in libres: suite[int(a)]=int(b)
    V=list(V);F=list(F)
    while suite:
        a,b=suite.popitem();L=[(a,b)]
        while b in suite: a,b=b,suite.pop(b);L.append((a,b))
        V.append(np.mean([V[x] for x,_ in L],0));F+=[(b,a,len(V)-1) for a,b in L]
    return np.array(V),np.array(F)
def voisins(V,F,X,n=1):
    """Moyenne d'un champ sur les voisins, n fois."""
    E=aretes(F)[0]
    for _ in range(n):
        S=X.copy();k=np.ones(len(V))
        for a,b in ((0,1),(1,0)): np.add.at(S,E[:,a],X[E[:,b]]);np.add.at(k,E[:,a],1)
        X=S/(k[:,None] if X.ndim>1 else k)
    return X
def ecarter(V,F,obstacles,jeu,loin=14):
    """Sort V des obstacles fermés : les sommets dedans vont jeu mm dehors, leurs voisins suivent en douceur."""
    V0=V;V=V.copy()
    for _ in range(6):
        D=np.zeros_like(V);pire=0
        for A,G in obstacles:
            N=normales(A,G);d,k=cKDTree(A).query(V,distance_upper_bound=loin);ok=np.isfinite(d);h=np.full(len(V),9.);h[ok]=((V[ok]-A[k[ok]])*N[k[ok]]).sum(1);q=ok&(h<jeu)
            D[q]+=N[k[q]]*(jeu-h[q])[:,None];pire=max(pire,(jeu-h[q]).max() if q.any() else 0)
        if pire<.15: break
        S=voisins(V,F,D,3);V+=np.where(np.linalg.norm(D,axis=1,keepdims=True)>0,D*.7+S*.3,S)
    return V
# Bruit doux de période donnée (mm), entre -1 et 1, en deux ou trois dimensions.
G3=gaussian_filter(rng.standard_normal((48,)*3),1.1,mode='wrap');G3/=np.abs(G3).max()
def bruit(P,periode,k=0): return map_coordinates(G3,(np.asarray(P).T/periode*4+17.3*k),order=1,mode='grid-wrap')

# ---- Tubes
def anneaux(V,F):
    """Centre et rayon de chaque anneau d'un tube ouvert du modèle : rangs de sommets depuis un bord."""
    U,F=AX.soude(V,F);E,_,c=aretes(F);b=E[c==1];G=AX.graphe(U,F);rang=np.full(len(U),-1)
    bord=[int(b[0,0])];vus=set(bord)
    while bord:
        x=bord.pop()
        for y in b[(b==x).any(1)].ravel():
            if int(y) not in vus: vus.add(int(y));bord.append(int(y))
    f=np.array(sorted(vus));k=0
    while len(f): rang[f]=k;k+=1;v=np.unique(G[f].indices);f=v[rang[v]<0]
    C=np.array([U[rang==i].mean(0) for i in range(k)]);r=np.array([np.median(np.linalg.norm(U[rang==i]-C[i],axis=1)) for i in range(k)]);return C,r
def balayer(C,r,cotes,relief=None):
    """Tube fermé autour de la ligne C, de rayon r ; à l'intérieur d'un coude serré, la paroi s'arrête avant le centre du virage."""
    n=len(C);T=np.gradient(C,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))]
    K=np.gradient(T,axis=0)/np.gradient(s)[:,None];K=lisser(K,2);A=[np.cross(T[0],[0,1,.2])];A[0]/=np.linalg.norm(A[0])
    for i in range(1,n): a=A[-1]-T[i]*(A[-1]@T[i]);A.append(a/np.linalg.norm(a))
    A=np.array(A);B=np.cross(T,A);t=np.arange(cotes)/cotes*2*np.pi;D=A[:,None]*np.cos(t)[None,:,None]+B[:,None]*np.sin(t)[None,:,None]
    R=r[:,None]*(1+(relief(s,t) if relief else 0));k=(K[:,None]*D).sum(2);lim=.8/np.maximum(k,1e-6);R=np.where(k>0,np.minimum(R,lim*(1-np.exp(-R/lim*1.6))),R)
    for _ in range(2): R[1:-1]=(R[:-2]+2*R[1:-1]+R[2:])/4
    V=(C[:,None]+D*R[...,None]).reshape(-1,3);i=np.arange(n-1)[:,None]*cotes;j=np.arange(cotes)[None];a=(i+j).ravel();b=(i+(j+1)%cotes).ravel()
    F=np.r_[np.stack([a,b,a+cotes],1),np.stack([b,b+cotes,a+cotes],1)];m=len(V)
    V=np.r_[V,[C[0]-T[0]*r[0]*.35],[C[-1]+T[-1]*r[-1]*.35]];j=np.arange(cotes);F=np.r_[F,np.stack([np.full(cotes,m),(j+1)%cotes,j],1),np.stack([np.full(cotes,m+1),(n-1)*cotes+j,(n-1)*cotes+(j+1)%cotes],1)]
    return V,F
def grele(g,nom,cotes,pas,mini):
    C,r=anneaux(*g[nom]);C=lisser(C,4);r=gaussian_filter(r,6);s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(C,axis=0),axis=1))];C=repas(C,pas);t=np.linspace(0,s[-1],len(C));r=np.maximum(np.interp(t,s,r),mini)
    # Ondes de contraction : la lumière n'a pas partout le même calibre, et la paroi se fronce un peu.
    z=np.zeros_like(t);r=r*(1+.1*bruit(np.c_[t,z,z],70)+.05*bruit(np.c_[t,z,z],26,1))
    f=lambda s,a:.05*bruit(np.stack([np.repeat(s[:,None],len(a),1).ravel(),np.tile(np.cos(a)*9,len(s)),np.tile(np.sin(a)*9,len(s))],1),30,2).reshape(len(s),-1)
    print('%-12s %5.0f mm, rayon %.1f'%(nom,s[-1],np.median(r)));return balayer(C,r,cotes,f),C

# ---- Grand omentum : un tablier de graisse posé sur les anses, plus épais le long des vaisseaux qui descendent de la grande courbure, ajouré
# vers le bas où il n'est qu'une dentelle. Champ de hauteur z(x, y) ; les deux faces et le bord sont coupés net là où l'épaisseur s'annule.
def hauteur(maillages,X,Y,haut=True):
    """z le plus avancé de ces maillages sur la grille, -inf ailleurs."""
    Z=np.full((len(Y),len(X)),-np.inf);h=X[1]-X[0]
    for V,F in maillages:
        P=V[F];e=max(1,int(np.ceil(np.ptp(P[...,:2],axis=1).max()/h*1.3)))
        for a in range(e+1):
            for b in range(e+1-a):
                Q=P[:,0]*(1-(a+b)/e)+P[:,1]*a/e+P[:,2]*b/e;i=np.round((Q[:,0]-X[0])/h).astype(int);j=np.round((Q[:,1]-Y[0])/h).astype(int);ok=(i>=0)&(j>=0)&(i<len(X))&(j<len(Y));np.maximum.at(Z,(j[ok],i[ok]),Q[ok,2])
    return Z
def combler(Z,M):
    """Prolonge Z hors de M par la valeur la plus proche."""
    k=distance_transform_edt(~M,return_distances=False,return_indices=True);return Z[k[0],k[1]]
def omentum(g,gut,pas):
    V,F=g['Greater omentum'];X=np.arange(-118,124,pas);Y=np.arange(862,1172,pas);XX,YY=np.meshgrid(X,Y);P=np.c_[XX.ravel(),YY.ravel()]
    f2=lambda p,k:(bruit(np.c_[P,np.full(len(P),31.*k)],p,k)).reshape(XX.shape)
    av=hauteur([(V,F)],X,Y);M=np.isfinite(av);M=distance_transform_edt(~M)<1.5;av=gaussian_filter(combler(av,np.isfinite(av)),5/pas)
    d=distance_transform_edt(M)*pas-distance_transform_edt(~M)*pas
    # Bord libre festonné ; le bord d'attache, en haut, garde sa ligne.
    bas=np.clip((1110-YY)/60,0,1);d=d-bas*(5+9*f2(95,1)+7*f2(40,2)+2.5*f2(16,3))-bas*np.clip((np.abs(XX-3)-62)/40,0,1)*14
    # Il s'attache à la grande courbure, sans remonter sur l'estomac.
    e=np.isfinite(hauteur([g['Stomach']],X,Y));d=np.minimum(d,5-distance_transform_edt(e)*pas)
    # Il épouse les anses : leur relief, rempli dans les creux, adouci.
    anses=hauteur(gut,X,Y);ok=np.isfinite(anses);anses=np.where(ok,anses,-50);r=int(7/pas);c=-maximum_filter(-maximum_filter(anses,2*r+1),2*r+1);c=np.maximum(gaussian_filter(c,5/pas),gaussian_filter(anses,2.2/pas)+.6)
    base=np.where(distance_transform_edt(~ok)*pas<6,np.maximum(np.minimum(av-3,c+1.2),anses+.9),av-3);base=gaussian_filter(base,2.4/pas);base=np.maximum(base,anses+.5)
    # Arbre des vaisseaux épiploïques : des troncs depuis l'arcade, qui se divisent en descendant.
    # Aucune branche n'en croise une autre : elle s'arrête avant.
    L=[];pris=[]
    def branche(p,a,l,w,n,cap):
        q=[p];moi=len(L);L.append(None)
        for i in range(int(l/4)):
            a+=rng.normal(0,.1)+.12*(cap-a);p=(p[0]+4*np.sin(a),p[1]-4*np.cos(a))
            if i>2 and any(np.hypot(x-p[0],y-p[1])<6.5 for x,y in pris): break
            q.append(p)
        L[moi]=(np.array(q),w);pris.extend(q)
        if n and i==int(l/4)-1:
            for s in rng.permutation((-1,1)): branche(p,a+s*rng.uniform(.3,.5),l*rng.uniform(.75,1.),w*.75,n-1,cap+s*.16)
    for x in rng.permutation(np.linspace(-84,90,8)):
        k=np.flatnonzero(d[:,np.abs(X-x).argmin()]>3);branche((x,Y[k[-1]] if len(k) else 1110),-x*.001,rng.uniform(62,84),.75,2,-x*.0016)
    L=[x for x in L if len(x[0])>2]
    arc=np.full(XX.shape,99.);larg=np.ones(XX.shape)
    for q,w in L:
        i=repas(np.c_[q,np.zeros(len(q))],pas*.5)[:,:2];N=np.ones(XX.shape,bool);a=np.round((i[:,0]-X[0])/pas).astype(int);b=np.round((i[:,1]-Y[0])/pas).astype(int);o=(a>=0)&(b>=0)&(a<len(X))&(b<len(Y));N[b[o],a[o]]=False
        e=distance_transform_edt(N)*pas if (~N).any() else arc;q=e<arc;arc=np.where(q,e,arc);larg=np.where(q,w,larg)
    # Lobules de graisse : distance aux deux germes les plus proches, deux tailles.
    def lobules(t):
        W=P+np.c_[f2(t*4,5).ravel(),f2(t*4,6).ravel()]*t*.7;S=rng.uniform((X[0]-20,Y[0]-20),(X[-1]+20,Y[-1]+20),(int((np.ptp(X)+40)*(np.ptp(Y)+40)/t**2),2));e=cKDTree(S).query(W,2)[0];u=np.clip((e[:,1]-e[:,0])/t*1.5,0,1).reshape(XX.shape);return u*(2-u)
    gros,fin=lobules(13),lobules(6.5);bande=np.exp(-(arc/(8.5*larg))**2);haut=np.clip((YY-1060)/50,0,1)
    ep=1.1+(1.2+4.2*bande+1.4*haut)*(.25+.75*gros)*(1+.5*f2(50,7))+1.1*fin*(.4+.6*bande)
    jour=(.5*f2(46,8)+.6*f2(20,9)-.12)-1.3*bande-1.9*haut+.15*np.clip((1030-YY)/120,0,1.2)   # > 0 : la membrane s'ouvre
    trou=(.18-jour)*16
    bord=np.minimum(d,trou);ep=ep*np.clip(bord/5,0,1)**.5
    av2=np.minimum(gaussian_filter(base,.8/pas)+ep,av+2.5);dos=np.minimum(base-.5*np.clip(bord/3,0,1)**.5,av2-.05)
    V,F=decouper(X,Y,bord,av2,dos)
    # Les vaisseaux, à fleur de la graisse.
    VV,FF,o=[],[],0
    for q,w in L:
        q=repas(lisser(np.c_[q,np.zeros(len(q))],1),5);ji=((q[:,1]-Y[0])/pas,(q[:,0]-X[0])/pas);sur=map_coordinates(bord,ji,order=1,mode='nearest')>2.2
        q[:,2]=map_coordinates(gaussian_filter(av2,1.2/pas),ji,order=1,mode='nearest')+.1
        k=np.flatnonzero(~sur);q=q[:k[0]] if len(k) else q
        if len(q)<4: continue
        v,f=balayer(q,np.linspace(.95*w,.7*w,len(q)),6);VV.append(v);FF.append(f+o);o+=len(v)
    return (V,F),(np.concatenate(VV),np.concatenate(FF))
def decouper(X,Y,S,av,dos):
    """Triangule S > 0 (bord net, interpolé), face avant et face arrière, soudées au bord."""
    h,w=S.shape;S=np.where(np.abs(S)<1e-3,1e-3,S);num=np.full(h*w,-1);s=S.ravel();i=np.flatnonzero(s>0);num[i]=np.arange(len(i));P=[np.c_[X[i%w],Y[i//w],av.ravel()[i]]];Q=[np.c_[X[i%w],Y[i//w],dos.ravel()[i]]];n=len(i)
    j,k=np.meshgrid(np.arange(w-1),np.arange(h-1));a=(k*w+j).ravel();T=np.r_[np.c_[a,a+1,a+w],np.c_[a+1,a+w+1,a+w]];p=s[T]>0;c=p.sum(1);tri=[num[T[c==3]]]
    co,A={},[]
    def coupe(a,b):
        q=(a,b) if a<b else (b,a)
        if q not in co: t=s[q[0]]/(s[q[0]]-s[q[1]]);co[q]=n+len(A);A.append((q[0],q[1],t))
        return co[q]
    plus=[]
    for t in T[(c==1)|(c==2)]:
        d=s[t]>0;r=int(np.flatnonzero(d)[0]) if d.sum()==1 else int((np.flatnonzero(~d)[0]));a,b,e=t[r],t[(r+1)%3],t[(r+2)%3]
        if d.sum()==1: plus.append((num[a],coupe(a,b),coupe(a,e)))
        else: x,y=coupe(a,b),coupe(a,e);plus+=[(x,num[b],num[e]),(x,num[e],y)]
    q=np.array([x[:2] for x in A]);t=np.array([x[2] for x in A])[:,None];m=(av.ravel()+dos.ravel())/2;R=np.c_[X[q%w][:, 0]*(1-t[:,0])+X[q%w][:,1]*t[:,0],Y[q//w][:,0]*(1-t[:,0])+Y[q//w][:,1]*t[:,0],m[q[:,0]]*(1-t[:,0])+m[q[:,1]]*t[:,0]]
    F=np.r_[tri[0],np.array(plus)];V=np.r_[P[0],R,Q[0]];G=np.where(F<n,F+n+len(R),F)[:,::-1];F=np.r_[F,G]
    # Les îlots perdus s'en vont.
    from scipy.sparse import coo_matrix
    from scipy.sparse.csgraph import connected_components
    _,l=connected_components(coo_matrix((np.ones(len(F)*2),(np.r_[F[:,0],F[:,1]],np.r_[F[:,1],F[:,2]])),(len(V),)*2));c=np.bincount(l);F=F[c[l[F[:,0]]]>.5*c.max()];u=np.unique(F);z=np.zeros(len(V),int);z[u]=np.arange(len(u));return V[u],z[F]

# ---- Écriture (même format que outils/snc/generer.py)
def glb(L,chemin):
    B=b'';j=dict(asset=dict(version='2.0',generator='outils/visceres/generer.py'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=[])],nodes=[],materials=[],meshes=[],accessors=[],bufferViews=[]);co={}
    def vue(b,cible,pas=None):
        nonlocal B;B+=b'\0'*(-len(B)%4);v=dict(buffer=0,byteOffset=len(B),byteLength=len(b),target=cible)
        if pas: v['byteStride']=pas
        j['bufferViews'].append(v);B+=b;return len(j['bufferViews'])-1
    for nom,parts in L:
        A=np.concatenate([p[1] for p in parts]);o=(A.min(0)+A.max(0))/2;q=max(.002,np.ptp(A,axis=0).max()/2/32000);prims=[]
        for (mat,c),V,F in parts:
            if mat not in co: co[mat]=len(co);j['materials'].append(dict(name=mat,pbrMetallicRoughness=dict(baseColorFactor=[*c,1],metallicFactor=0,roughnessFactor=.5)))
            assert len(V)<65536,nom
            I=np.round((V-o)/q).astype('<i2');n=np.zeros((len(V),4),'i1');n[:,:3]=np.round(normales(V,F)*127);p=np.zeros((len(V),4),'<i2');p[:,:3]=I;a=len(j['accessors'])
            j['accessors']+=[dict(bufferView=vue(p.tobytes(),34962,8),componentType=5122,count=len(V),type='VEC3',min=I.min(0).tolist(),max=I.max(0).tolist()),dict(bufferView=vue(n.tobytes(),34962,4),componentType=5120,normalized=True,count=len(V),type='VEC3'),dict(bufferView=vue(F.astype('<u2').tobytes(),34963),componentType=5123,count=F.size,type='SCALAR')]
            prims.append(dict(attributes=dict(POSITION=a,NORMAL=a+1),indices=a+2,material=co[mat]))
        k=q/1000;j['scenes'][0]['nodes'].append(len(j['nodes']));j['nodes'].append(dict(mesh=len(j['meshes']),name=nom,extras=dict(zid=nom),scale=[k,k,k],translation=[x/1000 for x in o]));j['meshes'].append(dict(primitives=prims))
    B+=b'\0'*(-len(B)%4);j['buffers']=[dict(byteLength=len(B))];J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
    b=struct.pack('<III',0x46546C67,2,12+8+len(J)+8+len(B))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(B),0x004E4942)+B
    json.dump(dict(format='glb',glb=base64.b64encode(b).decode()),open(chemin,'w'));return len(b)
def index(noms,taille):
    f='data/index.json';d=json.load(open(f,encoding='utf8'));fi='../data/visceres.glb';R=d['snc'].setdefault('replaced',{})
    if fi not in d['files']: d['files'].append(fi)
    n=d['files'].index(fi);S={s[0]:s for s in d['structs']}
    for x in [x for x in R if R[x][0]==n]: S[x][5]=R.pop(x)[1]
    for x in noms: R[x]=[n,S[x][5]];S[x][5]=n
    for i,s in enumerate(d['systems']):
        q=[(a,b) for a,b in zip(s['files'],s['bytes']) if a!=n]
        if any(S[x][3]==i for x in noms): q.append((n,taille))
        s['files'],s['bytes']=[a for a,_ in q],[b for _,b in q]
    json.dump(d,open(f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))

PROPRE=lambda n,c:('propre '+n,c)   # une matière qui garde sa couleur (organTint d'app.js)
ORGANE=('organe',(.6,.2,.15))
# Formes trop grossières du modèle : subdivisées une fois, ouvertures fermées.
LISSES=['Spleen','Gallbladder','Urinary bladder','Tongue','Kidney.l','Kidney.r','Prostate','Seminal gland.l','Seminal gland.r','Submandibular gland.l','Submandibular gland.r','Sublingual gland.l','Sublingual gland.r',
    'Testis.l','Testis.r','Epididymis.l','Epididymis.r','Vermiform appendix','Parotid gland.l','Parotid gland.r','Duodenum']
if __name__=='__main__':
    g=Geo(sys.argv[1]);R={};A={}
    for n in LISSES: R[n]=boucher(*loop(*AX.soude(*g[n])))
    R['Pancreas']=AX.soude(*g['Pancreas'])
    R['Jejunum'],A['Jejunum']=grele(g,'Jejunum',20,3.6,9.5);
    est=AX.soude(*g['Stomach']);foie=[AX.soude(*g[n]) for n in g.m if 'segment of liver (' in n.lower()]
    R['Stomach']=(ecarter(*est,foie,.8),est[1])
    V,F=R['Spleen'];R['Spleen']=(ecarter(V,F,[R['Stomach'],R['Kidney.l']],.8),F)
    for n in ('Lesser omentum','Mesocolon'): V,F=AX.soude(*g[n]);R[n]=(ecarter(V,F,[R['Stomach'],R['Pancreas']],.5,8),F)
    # Reins : discrètes lobulations, reste des lobes du foetus ; pancréas et surrénales, bosselés.
    for n,t,h in (('Kidney.l',30,1.1),('Kidney.r',30,1.1),('Spleen',34,.5),('Pancreas',11,.5)):
        V,F=R[n];N=normales(V,F);R[n]=(V+N*(bruit(V,t,4)*h*1.4+bruit(V,t/2.3,5)*h*.5)[:,None],F)
    anses=[R['Jejunum']]+[AX.soude(*g[n]) for n in ('Transverse colon','Ascending colon','Descending colon','Free taenia','Omental taenia')]
    (oV,oF),ov=omentum(g,anses,1.9);R['Greater omentum']=(oV,oF)
    L=[(n,[(ORGANE,V,F)]+([(PROPRE('vaisseau',(.36,.045,.03)),*ov)] if n=='Greater omentum' else [])) for n,(V,F) in R.items()]
    for n,p in L: print('%-24s %6d triangles'%(n,sum(len(x[2]) for x in p)))
    t=glb(L,'data/visceres.json');index([n for n,_ in L],t);AX.ecrire(g,A);print(t,'octets')
