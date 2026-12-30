"""Cervelet : lobules redécoupés dans l'enveloppe du modèle, avec leurs folia, et substance blanche en arbre de vie.
Le modèle n'a que des lobules lisses qui se chevauchent autour d'un vide. On garde leur surface extérieure (vaisseaux et tente posés dessus).
L'arbre de vie et le noyau denté viennent de l'IRM d'Edlow 2019, amenés dans cette enveloppe par outils/snc/recaler_cervelet.py ; les fissures
entre lobules et les folia passent à mi-chemin entre ses branches, au plus près des limites du modèle."""
from formes import *
from regions.tronc import Piece,sol

from scipy.spatial import cKDTree
POIDS={'Posterior quadrangular lobule':.42,'Inferior semilunar lobule':.6,'Gracile lobule':1.12,'Pyramis of vermis':1.4,'Nodule of vermis':.8} # vers les volumes publiés (regles/cervelet.json)
VERMIS=['Lingula of cerebellum','Central lobule','Culmen','Declive','Folium of vermis','Tuber of vermis','Pyramis of vermis','Uvula of vermis','Nodule of vermis']
HEMI=['Wing of central lobule','Anterior quadrangular lobule','Posterior quadrangular lobule','Superior semilunar lobule','Inferior semilunar lobule','Gracile lobule','Biventral lobule','Tonsil of cerebellum']
B0,BH,BN=np.array([-12.,-50,-91]),.6,np.array([118,120,141])
GRIS=(.62,.36,.24)
def plein(i):
    V,F=mesh(i);return sum(par(V,F,B0,BH,BN,a) for a in range(3))>=2
def sd(m): return ((edt(~m)-edt(m))*BH).astype('f4')
def enveloppe():
    """Champs des lobules du modèle, enveloppe fermée, tronc à éviter, sur la grille B0, BH, BN."""
    ax=[np.arange(n)*BH+o for n,o in zip(BN,B0)];X,Y,Z=(a.astype('f4') for a in np.meshgrid(*ax,indexing='ij'));P=np.stack([X,Y,Z],-1)
    noms=VERMIS+HEMI;m=[plein(n if n in VERMIS else n+'.l') for n in noms];n0=int(round(24/BH))
    # côté droit des pièces médianes = miroir du gauche ; les lobules des hémisphères ne passent pas la ligne médiane
    def pair(a): i=np.abs(X[:,0,0]);j=np.clip(np.round((i-B0[0])/BH).astype(int),0,BN[0]-1);return a[j]
    f=[];U=np.zeros(BN,bool);bosse=ell((0,-21,-30.5),(3.6,3.2,5.4),rot(0,-15))(P)<0 # le nodule bombe jusqu'au toit du 4e ventricule
    for n,a in zip(noms,m):
        a=pair(a) if n in VERMIS else pair(a&(X>0));a=a|bosse if n.startswith('Nodule') else a;U|=a;d=gaussian_filter(sd(a),1.)
        if n in VERMIS: d=d+np.clip((np.abs(X)-4.6)*.9,-3.5,4)
        if n.startswith('Nodule'): d=d-1.
        f.append(d)
    plus=ell((0,-12,-41),(9,8,13))(P);cote=ell((17,-14,-40),(17,6.5,12.5),rot(1,-8))(P*[1,1,1]);cote=pair(cote);coeur=np.minimum(plus,cote)
    U|=coeur<0;R=7.;fer=edt(edt(~U)*BH<R)*BH-R        # fermeture : comble le vide et le fond des fissures
    hull=np.minimum(gaussian_filter(sd(U),.8),1.6-gaussian_filter(fer.astype('f4'),1.))
    abs_=np.stack([np.abs(X),Y,Z],-1);TR=np.min([Piece([i])(abs_) for i in ('Midbrain.l','Pons.l','Medulla oblongata.l')],0);V4=Piece(['Fourth ventricle'])(abs_);hors=np.maximum(.5-TR,.7-V4);hors=np.where((np.abs(X)<27)&(Z>-41),hors,-9)
    return ax,X,Y,Z,P,noms,np.array(f),hull,hors,coeur
def rameaux(f,hull,hors,racine=(-8.5,-43.),pas=5.):
    """Arbre de vie du vermis, que l'IRM ne sépare pas au milieu (lames de moins d'un voxel) : dans le plan sagittal, une branche par groupe de folia,
    du corps médullaire à 2,6 mm de la surface, au milieu de son lobule ; les branches se rejoignent et s'épaississent vers le centre. Rend un champ (mm)."""
    from scipy.sparse.csgraph import dijkstra
    i=int(round((1.5-B0[0])/BH));q=f[:,i];lab=q.argmin(0);U=(hull[i]<0)&(hors[i]<-.3);ny,nz=U.shape;Y,Z=np.meshgrid(np.arange(ny)*BH+B0[1],np.arange(nz)*BH+B0[2],indexing='ij');rc=np.hypot(Y-racine[0],Z-racine[1])
    s2=np.sort(q,0);fiss=((s2[1]-s2[0])<.9)&(rc>7);d=edt(U&~fiss)*BH;prof=edt(U)*BH;cout=np.where(U,1/(.12+d)**1.6,1e4);num=np.arange(ny*nz).reshape(ny,nz);L=[]
    for n in range(len(f)): # bouts : les points les plus espacés de chaque lobule, sous l'écorce
        m=(lab==n)&(prof>2.3)&(prof<3.2)&(d>1.)&(rc>8);p=np.argwhere(m)
        if not len(p): continue
        g=[p[np.argmax(rc[m])]]
        while True:
            e=np.min([np.hypot(*(p-a).T) for a in g],0)*BH
            if e.max()<pas or len(g)>6: break
            g.append(p[e.argmax()])
        L+=[tuple(a) for a in g]
    r0=num[tuple(np.round((np.array(racine)-B0[1:])/BH).astype(int))];flux=np.zeros(ny*nz);L.sort(key=lambda a:-rc[a]);lignes=[]
    for a in L:
        c=np.where(flux.reshape(ny,nz)>0,cout*.3,cout).ravel();I,J,W=[],[],[]
        for dy,dz in ((0,1),(1,0),(1,1),(1,-1)):
            u=num[:ny-dy,max(0,-dz):nz-max(0,dz)].ravel();v=num[dy:,max(0,dz):nz+min(0,dz)].ravel();w=(c[u]+c[v])*np.hypot(dy,dz);I+=[u,v];J+=[v,u];W+=[w,w]
        _,pr=dijkstra(coo_matrix((np.concatenate(W),(np.concatenate(I),np.concatenate(J))),shape=(ny*nz,)*2).tocsr(),indices=r0,return_predecessors=True);v=num[a];ch=[]
        while v>=0 and v!=r0: ch.append(v);v=pr[v]
        flux[ch]+=1;lignes.append(ch+[r0])
    P,R=[],[]
    for ch in lignes:
        p=np.stack([Y.ravel()[ch],Z.ravel()[ch]],1);e=p.copy();p=gaussian_filter(p,(2.2,0),mode='nearest');p[[0,-1]]=e[[0,-1]];P.append(p);R.append(.5+.85*np.sqrt(gaussian_filter(flux[ch],2.)/len(L)))
    P,R=np.concatenate(P),np.concatenate(R);g=np.full(Y.shape,9.)
    for p,r_ in zip(P,R): g=np.minimum(g,np.hypot(Y-p[0],Z-p[1])-r_)
    print('arbre du vermis :',len(L),'branches');return g.astype('f4')
def dentele(DE,P):
    """Noyau denté : la lame plissée d'un millimètre, ouverte en avant et en dedans (hile), sur l'enveloppe du ruban de l'IRM, dont les 0,5 mm ne suffisent
    pas à suivre les plis. Les plis sont donc dessinés."""
    m=(DE(P)<.25)&(P[...,0]>7.5);e=edt(~m)*BH<2.4;e=edt(e)*BH>2.4;E=gaussian_filter(sd(e),1.3);c=P[e].mean(0);x=P-c;b=np.ptp(P[e],axis=0)/2;print('denté : centre',c.round(1),'demi-axes',b.round(1))
    E=Champ(E,B0,BH);hile=np.array([-.6,.2,.77]);hile/=np.linalg.norm(hile);b=b+1.2
    def g(p):
        x=np.asarray(p,float)-c;u=x/b;th=np.arctan2(u[...,1],u[...,0]);n=np.linalg.norm(u,axis=-1);bord=np.clip(np.hypot(u[...,0],u[...,1])*1.6,0,1) # les plis s'éteignent aux deux pôles
        pli=bord*(.8*np.sin(13*th+.5*np.sin(.5*x[...,2]))+.25*np.sin(.9*x[...,2]+3*th))
        return smax((np.abs(E(p)+.9+pli)-.62)*.62,((u@hile)/np.maximum(n,.2)-.62)*5)
    return g
def construire(k):
    ax,X,Y,Z,P,noms,f,hull,hors,coeur=enveloppe();hi=B0+BH*(BN-1)
    o=np.argsort(f,0)[:2];un=np.take_along_axis(f,o[:1],0)[0];nv=len(VERMIS)
    # Une fissure sépare deux lobules du vermis, ou deux de l'hémisphère ; d'un lobule du vermis à son prolongement latéral, l'écorce est continue
    dv,dh=(np.sort(a,0)[:2] for a in (f[:nv],f[nv:]));ecart=np.where(o[0]<nv,dv[1]-dv[0],dh[1]-dh[0])
    irm=np.load(os.path.join(D,'cervelet.npz'));w0,wh=irm['lo'],float(irm['h'])
    ech=lambda a:(lambda p:map_coordinates(a,((np.asarray(p,float)-B0)/BH).reshape(-1,3).T,order=1,mode='nearest').reshape(np.shape(p)[:-1]))
    def lu(a):
        """Un champ de l'IRM, lu aux points de l'atlas."""
        def g(p): q=((np.asarray(p,float)-B0)/BH).reshape(-1,3).T;m=np.stack([map_coordinates(irm['W'][...,j],q,order=1,mode='nearest') for j in range(3)],-1);return map_coordinates(irm[a],((m-w0)/wh).T,order=1,mode='nearest').reshape(np.shape(p)[:-1])
        return g
    DE=lu('dente');vm=rameaux(f[:nv],hull,hors)[None]+np.clip(np.abs(X)-4.5,0,None)*.6;bl=np.minimum(lu('blanc')(P)*9,vm);BL=memo(ech(bl.astype('f4')));arbre=(bl<0)&(hull<-1.);R=2.6;gros=edt(edt(arbre)*BH<R)*BH<R;centre=gaussian_filter(sd(gros&arbre),.7);prof=-hull # centre : le blanc épais, sans les branches
    # Fissures : chaque branche va au lobule du modèle que tiennent ses voisines (vote à 2 mm, répété) ; l'écorce suit la branche la plus proche
    bouts=arbre&(prof<9);qui=np.where(f[:nv].min(0)<f[nv:].min(0),0,1);lob=np.zeros(BN,'i2')
    for c,(i0,i1) in enumerate(((0,nv),(nv,len(noms)))):
        pr=f[i0:i1].argmin(0);s=bouts&(np.abs(X)<9 if c==0 else X>1);x=pr
        for _ in range(4): x=np.stack([gaussian_filter((s&(x==j)).astype('f4'),1.6/BH)*POIDS.get(noms[j+i0],1) for j in range(i1-i0)]).argmax(0)
        d,i=edt(~s,return_indices=True);lob=np.where(qui==c,np.where((d*BH<5)&~((pr==0)&(c==0)),x[tuple(i)],pr)+i0,lob) # la lingula, trop mince pour avoir sa branche, reste celle du modèle
    un=np.where(qui==0,f[:nv].argmin(0),f[nv:].argmin(0)+nv);U=(hull<0)&(hors<0);print('volumes des lobules, modèle / redessinés (mm3)',{n:(int((U&(un==i)).sum()*BH**3),int((U&(lob==i)).sum()*BH**3)) for i,n in enumerate(noms)},flush=True)
    # Folia : sillons transversaux qui convergent vers le pédoncule moyen, dessinés (l'IRM ne les sépare pas), et un plus creux entre deux branches
    ax0=np.array([-12.5,-40.5]);xx=np.clip(np.abs(X)/46,0,1);cy=ax0[0]-3*xx;cz=ax0[1]+9*xx;th=np.arctan2(Y-cy,Z-cz);r=np.hypot(Y-cy,Z-cz);ph=th*54+.9*np.sin(np.abs(X)*.16+2*th)+.5*np.sin(np.abs(X)*.43+5*th)
    loin=edt(~arbre)*BH;creux=np.maximum(np.clip(1-np.abs(np.sin(ph/2))*1.5,0,1)*np.clip((r-9)/8,0,1),np.clip((loin-gaussian_filter(loin,2.2/BH))*2-.1,0,1))
    # Les artères du cervelet courent dans les sillons : l'écorce s'écarte d'elles
    ar=cKDTree(np.concatenate([mesh(n+'.l')[0] for n in ('Posterior inferior cerebellar artery','Anterior inferior cerebellar artery','Superior cerebellar artery')]));da=np.full(BN,9.,'f4');q=np.abs(hull)<4;da[q]=ar.query(np.stack([np.abs(X[q]),Y[q],Z[q]],-1),distance_upper_bound=9)[0].clip(0,9)
    hi=B0+BH*(BN-1);surf=np.maximum.reduce([hull+1.15*creux,hors,.45-da])
    for n,nom in enumerate(noms):
        g=np.maximum.reduce([surf,gaussian_filter(sd(lob==n),.9)+.1,.15-centre]);md=nom in VERMIS
        if not md: g=np.maximum(g,.12-X)
        g=gaussian_filter(g.astype('f4'),.4);b=np.argwhere(g<0);lo=np.maximum(B0+BH*(b.min(0)-2),B0);h2=np.minimum(B0+BH*(b.max(0)+2),hi)
        M=grand(volume(ech(g),lo,h2,.6,1));M=reduire(*M,int(200+1.35*aire(*M)),True);FINES.add(nom);pose(nom,*NOMS[nom],'Vermis of cerebellum' if md else 'Cerebellar hemisphere',GRIS,M,0 if md else 1)
    ec,ho=ech(hull),ech(hors);DN=dentele(DE,P);den=lambda p:smax(DN(p),ec(p)+3)
    M=grand(volume(lambda p:smax(BL(p)+.12,ec(p)+1.3,ho(p)+.5,-p[...,0]),B0+[12,0,0],hi,.5,1));M=reduire(*M,42000,True);FINES.add('White matter of cerebellum');pose('White matter of cerebellum','Substance blanche du cervelet (arbre de vie)','Substantia alba cerebelli','Cerebellum',(.90,.86,.76),M)
    # -- Pièces du modèle gardées, à la couleur des nouvelles
    for nom,fr,la,gr,co in (('Superior cerebellar peduncle','Pédoncule cérébelleux supérieur','Pedunculus cerebellaris superior','Cerebellar peduncles',(.76,.66,.50)),('Flocculus',*NOMS['Flocculus'],'Cerebellar hemisphere',GRIS),('Peduncle of flocculus',*NOMS['Peduncle of flocculus'],'Cerebellar hemisphere',(.86,.80,.68))):
        V,F=mesh(nom+'.l');_,i,j=np.unique(V.round(3),axis=0,return_index=True,return_inverse=True);F=j.ravel()[F];M=V[i],F[(F!=np.roll(F,1,1)).all(1)];pose(nom,fr,la,gr,co,reduire(*M,1500))
    # -- Noyaux
    M=grand(volume(den,[2,-34,-62],[30,0,-24],.3,0));M=reduire(*M,5000,True);FINES.add('Dentate nucleus');pose('Dentate nucleus','Noyau denté (olive cérébelleuse)','Nucleus dentatus','Cerebellar nuclei',(.72,.35,.15),M)
    pose('Emboliform nucleus','Noyau emboliforme','Nucleus emboliformis','Cerebellar nuclei',(.85,.60,.20),boule((7.4,-11.6,-39),(1.35,2.,4.5),rot(1,14)))
    pose('Globose nucleus','Noyau globuleux','Nucleus globosus','Cerebellar nuclei',(.45,.60,.30),joindre([boule((4.9,-12,-37.5),(.95,1.4,1.9)),boule((4.9,-12.4,-41.6),(.95,1.3,1.7))]))
    pose('Fastigial nucleus','Noyau du toit (fastigial)','Nucleus fastigii','Cerebellar nuclei',(.70,.20,.20),boule((2.15,-10.6,-38.5),(1.7,2.,3.3)))
    # -- Toit du 4e ventricule
    fin=lambda M:reduire(*grand(M),1000,True)
    q4=Piece(['Fourth ventricle']);a4=lambda p:q4(np.abs(p)*[1,0,0]+p*[0,1,1]);x,y,z=k.x,k.y,k.z
    toit=lambda y0,y1,x1,z1,e:(lambda p:smax(np.abs(a4(p)-e)-e+.03,y(p)-y1,y0-y(p),np.abs(x(p))-x1,z(p)-z1(p)))
    pose('Superior medullary velum','Voile médullaire supérieur (valvule de Vieussens)','Velum medullare superius','Cerebellum',(.86,.80,.66),fin(volume(toit(-12,2.6,3.4,lambda p:sol(y(p))-2.2,.32),[-5,-14,-40],[5,4,-14],.4,1)),0)
    pose('Inferior medullary velum','Voile médullaire inférieur (valvule de Tarin)','Velum medullare inferius','Cerebellum',(.84,.76,.62),fin(volume(toit(-25,-17.5,8.5,lambda p:sol(y(p))-4.,.32),[-10,-27,-42],[10,-16,-20],.4,1)),0)
NOMS={'Flocculus':('Flocculus', 'Flocculus'),
    'Peduncle of flocculus':('Pédoncule du flocculus', 'Pedunculus flocculi'),
    'Lingula of cerebellum':('Lingula du cervelet', 'Lingula cerebelli'),
    'Central lobule':('Lobule central', 'Lobulus centralis vermis'),
    'Culmen':('Culmen', 'Culmen'),
    'Declive':('Déclive', 'Declive'),
    'Folium of vermis':('Folium vermis', 'Folium vermis'),
    'Tuber of vermis':('Tuber vermis', 'Tuber vermis'),
    'Pyramis of vermis':('Pyramide du vermis', 'Pyramis vermis'),
    'Uvula of vermis':('Uvule du vermis', 'Uvula vermis'),
    'Nodule of vermis':('Nodule du vermis', 'Nodulus vermis'),
    'Wing of central lobule':('Aile du lobule central', 'Ala lobuli centralis'),
    'Anterior quadrangular lobule':('Lobule quadrangulaire antérieur', 'Lobulus quadrangularis anterior'),
    'Posterior quadrangular lobule':('Lobule quadrangulaire postérieur', 'Lobulus quadrangularis posterior'),
    'Superior semilunar lobule':('Lobule semilunaire supérieur', 'Lobulus semilunaris superior'),
    'Inferior semilunar lobule':('Lobule semilunaire inférieur', 'Lobulus semilunaris inferior'),
    'Gracile lobule':('Lobule gracile', 'Lobulus gracilis'),
    'Biventral lobule':('Lobule biventral', 'Lobulus biventer'),
    'Tonsil of cerebellum':('Tonsille du cervelet', 'Tonsilla cerebelli')}
SOURCES={**{n:'cervelet' for n in VERMIS+HEMI if n!='Lingula of cerebellum'},'White matter of cerebellum':'irm','Dentate nucleus':'irm','Lingula of cerebellum':'modele',**{n:'modele' for n in ['Flocculus','Peduncle of flocculus','Superior cerebellar peduncle']}}
