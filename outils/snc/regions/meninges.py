"""Enveloppes du cerveau : dure-mère et arachnoïde crâniennes, citernes, membrane de Liliequist.
La dure-mère suit la face interne du crâne du modèle, l'arachnoïde la double à un millimètre ; les citernes sont l'espace qui reste entre l'arachnoïde
et le cerveau, découpé en régions d'après le cours (limites schématiques : en vrai elles communiquent). La pie-mère, collée au cortex, n'est pas dessinée.
L'atlas garde ces enveloppes fermées au départ (snc.veils dans data/index.json) : elles cacheraient tout ce qu'elles contiennent."""
from formes import *
from regions import cervelet
from regions.moelle import nappe
from regions.complements import Local
import moelle_axe as A
from scipy.ndimage import label
BH=.8;B0=np.array([-14.,-60,-100]);BN=np.array([124,212,232]) # x, haut, avant : la moitié gauche et une bande à droite, qui est son miroir
BAS_=-46. # foramen magnum : la dure-mère spinale prend la suite
OS=['Frontal bone','Parietal bone.l','Temporal bone.l','Occipital bone','Sphenoid bone','Ethmoid bone']
def cortex():
    X=json.load(open('data/index.json',encoding='utf8'));N_,G_=X['names'],X['groups'];gr={'Parietal lobe','Occipital lobe','Frontal lobe','Temporal lobe','Limbic lobe','Insula'}
    return [s[0] for s in X['structs'] if N_[G_[s[4]][0]][0] in gr and not s[0].endswith('.r') and s[0] in G.m]
AUTRES_=['Optic tract.l','Medial geniculate body.l','Lateral geniculate body.l','White matter of telencephalon.l','Corpus callosum','Midbrain.l','Pons.l','Medulla oblongata.l','Hypothalamus','Thalamus.l','Optic chiasm.l','Mamillary body.l','Hippocampus.l','Middle cerebellar peduncle.l','Flocculus.l','Third ventricle','Putamen.l','Claustrum.l','Caudate nucleus.l','External segment of globus pallidus.l','Lateral ventricle.l','Fourth ventricle','Fornix.l','Septum pellucidum']
PARENCHYME=('lenticulaire','profonds','diencephale','limbique','faisceaux','tronc','cervelet')
def plein(M):
    V,F=M;return sum(par(V,F,B0,BH,BN,a) for a in range(3))>=2
def pair(m): # la bande de droite, miroir de la gauche
    x=np.arange(BN[0])*BH+B0[0];j=np.clip(np.round((np.abs(x)-B0[0])/BH).astype(int),0,BN[0]-1);return m[j]
sd=lambda m,l=.6:Champ(gaussian_filter(((edt(~m)-edt(m))*BH).astype('f4'),l),B0,BH)
def lame(V,F,e):
    """Une surface ouverte devient une lame d'épaisseur e, vers l'intérieur."""
    n=np.zeros_like(V);c=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    for k in range(3): np.add.at(n,F[:,k],c)
    n/=np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-9);m=len(V);a=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]);k=a[:,0]*m+a[:,1];b=a[~np.isin(k,a[:,1]*m+a[:,0])]
    return np.concatenate([V,V-n*e]),np.concatenate([F,F[:,::-1]+m,np.c_[b[:,1],b[:,0],b[:,0]+m],np.c_[b[:,1],b[:,0]+m,b[:,1]+m]])
def construire(k):
    occ=np.zeros(BN,bool);fait('Culmen')
    for n in cortex(): occ|=plein(mesh(n))
    for n in AUTRES_: occ|=plein(fait(n[:-2] if n.endswith('.l') and n[:-2] in FAITS else n))
    for r in PARENCHYME: # et toutes les pièces reconstruites : le pédoncule, la protubérance redessinés débordent parfois le modèle
        for s in pickle.load(open(os.path.join(D,'region-%s.pkl'%r),'rb')):
            if s[4]=='nervous': occ|=plein(s[-2:])
    occ=pair(occ);os_=np.zeros(BN,bool)
    for n in OS: os_|=plein(mesh(n))
    os_=pair(os_);Y=(np.arange(BN[1])*BH+B0[1])[None,:,None];R=6.;l,_=label((edt(~os_)*BH>R)&(Y>BAS_));c=np.bincount(l[occ])[1:].argmax()+1;m=(edt(l!=c)*BH<R)&~os_;m=pair(m)
    print('cavité du crâne : %.0f cm3 par côté, cerveau %.0f'%(m[18:].sum()*BH**3/1000,occ[18:].sum()*BH**3/1000),flush=True)
    C,B=sd(m,.9),sd(occ,.5);hi=B0+BH*(BN-1);print('cerveau hors de la cavité : %.1f %%'%(100*(occ&~m)[18:].sum()/occ[18:].sum()),flush=True)
    ab=lambda p:np.abs(p)*[1,0,0]+p*[0,1,1];C_,B_=(lambda p:C(ab(p))),(lambda p:B(ab(p)));x,y,z=(lambda p:p[...,0]),(lambda p:p[...,1]),(lambda p:p[...,2])
    def voile(d,cible,e):
        V,F=grand(volume(lambda p:smax(C_(p)+d,BAS_-y(p)),[-hi[0],-52,B0[2]],hi,2.,1));V,F=reduire(V,F,cible,True);n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);f=(V[F][:,:,1].max(1)<BAS_+2.1)&(n[:,1]<-.75*np.linalg.norm(n,axis=1));F=F[~f];u,i=np.unique(F,return_inverse=True);return lame(V[u],i.reshape(-1,3),e)
    FINES.update(['Cranial dura mater','Cranial arachnoid mater'])
    pose('Cranial dura mater','Dure-mère crânienne','Dura mater cranialis','Cranial dura',(.80,.74,.66),voile(.35,9000,.5),0)
    pose('Cranial arachnoid mater','Arachnoïde crânienne','Arachnoidea mater cranialis','Meninges',(.82,.80,.74),voile(.95,7000,.15),0)
    # -- Citernes
    LCR=(.55,.74,.84);libre=lambda p:smax(C_(p)+1.2,.6-B_(p));CI='Subarachnoid cisterns';ME,PO,CC,IN=(Local(q,h=.6,liss=.6) for q in ([mesh('Midbrain.l'),fait('Base of peduncle')],[mesh('Pons.l')],[mesh('Corpus callosum')],[mesh('Insular lobe.l')]))
    def citerne(en,fr,la,f,lo,hi_,cote=0,h=.75): M=grand(volume(lambda p:smax(f(p),libre(p)),lo,hi_,h,1));FINES.add(en);pose(en,fr,la,CI,LCR,reduire(*M,int(200+1.1*aire(*M)),True),cote)
    ME_,PO_=(lambda p:ME(ab(p))),(lambda p:PO(ab(p)))
    citerne('Cisterna magna','Grande citerne (cérébello-médullaire postérieure)','Cisterna cerebellomedullaris posterior',lambda p:smax(ell((0,-37,-42),(17,12,11.6))(p),z(p)+23,BAS_+.5-y(p)),[-19,-50,-58],[19,-22,-20])
    citerne('Pontocerebellar cistern','Citerne ponto-cérébelleuse','Cisterna pontocerebellaris',lambda p:smax(ell((21,-18,-4),(11,11,9.5))(p),11-x(p)),[9,-31,-16],[34,-4,8],1)
    citerne('Interpeduncular cistern','Citerne interpédonculaire','Cisterna interpeduncularis',lambda p:smax(ell((0,6.5,5),(9.5,6.5,7))(p),z(p)-10.5,.8-y(p)),[-11,-1,-4],[11,14,13],h=.6)
    # Pas de citerne prépontique : dans ce modèle le pont touche le clivus (moins d'un millimètre) ; elle reste un repère.
    citerne('Chiasmatic cistern','Citerne chiasmatique','Cisterna chiasmatica',lambda p:smax(ell((0,9.5,19),(10,6.5,9.))(p),6.1-y(p),11-z(p)),[-14,5,9],[14,17,30],h=.6)
    citerne('Ambient cistern','Citerne ambiante','Cisterna ambiens',lambda p:smax(ME(p)-5.2,ell((14,8.2,-7),(40,7.6,16))(p),-19.5-z(p),z(p)-8,7-x(p)),[6,0,-21],[27,17,7],1,.6)
    citerne('Quadrigeminal cistern','Citerne quadrigéminale (de la grande veine cérébrale)','Cisterna quadrigeminalis',lambda p:smax(ell((0,13,-26.5),(12.5,10,9))(p),z(p)+18.8),[-14,2,-37],[14,25,-17],h=.6)
    citerne('Cistern of lateral cerebral fossa','Citerne de la fosse latérale du cerveau (sylvienne)','Cisterna fossae lateralis cerebri',lambda p:smax(IN(p)-7.5,28-x(p)),[26,-2,-34],[66,52,46],1)
    citerne('Pericallosal cistern','Citerne péricalleuse','Cisterna pericallosa',lambda p:smax(CC(p)-4.2,np.abs(x(p))-5,30-y(p)-.0*z(p)),[-6,22,-50],[6,66,54],h=.6)
    TV=mesh('Tentorium cerebelli.l')[0];from scipy.spatial import cKDTree
    TT=cKDTree(np.c_[np.abs(TV[:,0]),TV[:,2]]);
    gx,gz=np.arange(0,34,1.),np.arange(-84,-22,1.);d_,i_=TT.query(np.stack(np.meshgrid(gx,gz,indexing='ij'),-1),k=8);NT=gaussian_filter((TV[i_,1]/(d_+.3)).sum(-1)/(1/(d_+.3)).sum(-1),2.);tente=lambda p:map_coordinates(NT,[np.abs(x(p)),z(p)+84],order=1,mode='nearest')
    CB=Champ(gaussian_filter((lambda m:(edt(~m)-edt(m))*BH)(pair(np.any([plein(fait(n)) for n in ('Culmen','Declive','Central lobule','Folium of vermis','Anterior quadrangular lobule','Posterior quadrangular lobule','Wing of central lobule')],0))).astype('f4'),.5),B0,BH)
    citerne('Superior cerebellar cistern','Citerne cérébelleuse supérieure','Cisterna cerebellaris superior',lambda p:smax(CB(ab(p))-4.5,y(p)-tente(p)+.6,np.abs(x(p))-24,z(p)+33.5,-74-z(p),-3-y(p)),[-26,-5,-76],[26,20,-31])
    yy=np.r_[np.arange(A.BAS-3,-630,-9.),np.linspace(-630,A.SAC+2,7)];w=np.arange(20)*2*np.pi/20;c,n,_=A.plan(yy);c[:,2]=A.canal(yy);L,E=(np.maximum(q-.55,.15) for q in A.sac(yy));pose('Lumbar cistern','Citerne lombaire','Cisterna lumbalis',CI,LCR,nappe(c[:,None]+(L[:,None]*np.cos(w))[...,None]*np.array([1.,0,0])+(E[:,None]*np.sin(w))[...,None]*n[:,None]),0)
    # -- Membrane de Liliequist : du dos de la selle aux corps mamillaires, entre les nerfs oculomoteurs
    SV=mesh('Sphenoid bone')[0];q=SV[(np.abs(SV[:,0])<3)&(SV[:,2]>-2)&(SV[:,2]<12)];a=q[q[:,1].argmax()]*[0,1,0]+[0,.6,9.6];MV=mesh('Mamillary body.l')[0];b=MV[MV[:,2]>MV[:,2].max()-1].mean(0)*[0,1,1];b[1]=MV[:,1].min()+.6;print('Liliequist',a.round(1),b.round(1),flush=True)
    u=np.linspace(0,1,7);v=np.linspace(-1,1,13);P=np.array([[(s*(9.5-2.5*t),a[1]+(b[1]-a[1])*t-.9*np.sin(np.pi*t)+.8*s*s,a[2]+(b[2]-a[2])*t+2.2*np.sin(np.pi*t)*(1-.6*s*s)) for s in v] for t in u]).reshape(-1,3);i=np.arange(6*13).reshape(6,13)[:,:-1].ravel()
    pose('Liliequist membrane','Membrane de Liliequist','Membrana arachnoidea interpeduncularis','Meninges',(.88,.84,.74),lame(P,np.concatenate([np.c_[i,i+13,i+1],np.c_[i+1,i+13,i+14]]),.25),0)
VOILES=['Cranial dura mater','Cranial arachnoid mater','Spinal arachnoid mater','Cisterna magna','Pontocerebellar cistern','Interpeduncular cistern','Chiasmatic cistern','Ambient cistern','Quadrigeminal cistern','Cistern of lateral cerebral fossa','Pericallosal cistern','Superior cerebellar cistern','Lumbar cistern','Liliequist membrane']
SOURCES={'crane':['Cranial dura mater','Cranial arachnoid mater'],'citerne':[n for n in VOILES if n.lower().find('cister')>=0]}
