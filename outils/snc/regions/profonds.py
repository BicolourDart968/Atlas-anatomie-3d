"""Ventricules et noyaux profonds, d'après des atlas publiés amenés sur notre cerveau par outils/snc/recaler.py (DOSSIER/recalage.npz) :
Allen Human Reference Atlas 3D 2020 (ventricules latéraux, noyau caudé, accumbens, globe pâle, thalamus) et Neudorfer 2020 (hypothalamus,
noyau subthalamique, zona incerta), tous deux CC BY 4.0 ; CIT168 (Pauli 2018 : noyau rouge, substance noire), contrôlé sur l'IRM à 7 T d'Edlow 2019. Le septum et le foramen de Monro sont tracés d'après le cours.
Remplace des formes du modèle (REPRIS dans generer.py). preparer(c) passe avant les autres régions : elles se calent sur ces formes."""
import gzip
from formes import *

def nii(f,type_):
    b=gzip.open(os.path.join(D,'sources',f)).read();n=np.frombuffer(b,'<i2',3,42).astype(int);o=np.frombuffer(b,'<f4',3,268)
    return np.frombuffer(b,type_,int(n.prod()),int(np.frombuffer(b,'<f4',1,108)[0])).reshape(n,order='F'),o,float(np.frombuffer(b,'<f4',1,80)[0])
class Recalage:
    """Étiquettes d'une source -> champ signé dans notre repère, à gauche (x > 0 ; la source gauche est à x < 0 en MNI, les deux côtés sont symétriques ou presque)."""
    def __init__(s):
        z=np.load(os.path.join(D,'recalage.npz'));s.phi,s.lo,s.h=z['phi'],z['LO'],float(z['H']);s.v={'allen':nii('allen/annotation_full.nii.gz','<u4'),'neud':nii('neudorfer/labels_0.25.nii.gz','<f8'),'cit':nii('cit168/det.nii.gz','<f4')}
        s.v['neud']=(s.v['neud'][0].astype('u1'),*s.v['neud'][1:])
    def mni(s,p): q=((np.asarray(p,float)-s.lo)/s.h).reshape(-1,3).T;return np.stack([map_coordinates(s.phi[...,k],q,order=1,mode='nearest') for k in range(3)],-1)
    def champ(s,src,ids,lisse=.45,pair=True):
        """Champ signé de la réunion des étiquettes ; lisse : flou en mm, qui efface les marches des voxels."""
        v,o,h=s.v[src];m=np.isin(v,ids);w=np.argwhere(m);a,b=np.maximum(w.min(0)-int(9/h),0),w.max(0)+int(9/h);m=m[tuple(slice(i,j) for i,j in zip(a,b))]
        if pair: m=m.copy();m[:max(0,int(round(-o[0]/h))-a[0])]=False # côté positif seul
        d=gaussian_filter(((edt(~m)-edt(m))*h).astype('f4'),lisse/h)
        def f(p): i=(s.mni(p)[:,[0,2,1]]-o)/h-a;return map_coordinates(d,i.T,order=1,mode='nearest').reshape(np.shape(p)[:-1])
        return f
class Local:
    """Un champ lu une fois sur une boîte fine, puis interpolé : les noyaux d'une même région se comparent tous entre eux."""
    def __init__(s,f,lo,hi,h): s.lo,s.h=np.array(lo,float),h;s.a=f(np.stack(np.meshgrid(*[np.arange(a,b+h,h) for a,b in zip(lo,hi)],indexing='ij'),-1)).astype('f4')
    def __call__(s,p): return map_coordinates(s.a,((np.asarray(p,float)-s.lo)/s.h).reshape(-1,3).T,order=1,mode='nearest').reshape(np.shape(p)[:-1])
def capsule(a,b,ra):
    """Champ d'un segment arrondi, de a à b."""
    a,b=np.array(a,float),np.array(b,float);u=b-a;return lambda p:np.linalg.norm(p-a-np.clip(((p-a)@u)/(u@u),0,1)[...,None]*u,axis=-1)-ra
def grille():
    return np.stack(np.meshgrid(*[np.arange(n)*H+l for n,l in zip(N,LO)],indexing='ij'),-1)
ALLEN=dict(LV=[10597,10598,266441657,10599,10600],CA=[10335,10336,10337],NA=[10339],GE=[10343],GI=[10344],HY=[10467,10468,10473,10483],
 AN=[10392],LD=[10396],MD=[10398],LP=[10408],PU=[10409],VA=[10417],VL=[10420],VPL=[10424],VPM=[10425],CM=[10449,10450],SEP=[10350])
def preparer(c):
    """Met les nouvelles formes à la place de celles du modèle dans les champs communs, et garde les autres sous leur clé courte."""
    r=Recalage();P=grille();P[...,0]=np.abs(P[...,0]);A={k:r.champ('allen',v)(P) for k,v in ALLEN.items()};x,y,z=P[...,0],P[...,1],P[...,2]
    T,V3,FX,CC=(c[k].a for k in ('Thalamus.l','Third ventricle','Fornix.l','Corpus callosum'))
    # Cloison : 1 mm de chaque côté du plan médian, là où la corne frontale et le corps passent à côté
    seg=[capsule(q,s,.95)(P) for q,s in zip(QUEUE,QUEUE[1:])];CA=np.minimum(A['CA']+.1,smax(np.min(seg,0),.2-c['Hippocampus.l'].a,.15-c['Optic tract.l'].a));LV=smax(np.minimum(A['LV'],c['Choroid plexus.l'].a-.35),1.05-x,.15-T,.1-FX,.05-CC,.12-CA)
    # La corne frontale d'Allen s'arrête à quelques millimètres du plan médian en avant : elle va ici jusqu'à la cloison.
    g=Champ(LV);bord=np.min([g(np.stack([np.full_like(x,i),y,z],-1)) for i in (2.,3.5,5.,6.5,8.)],0);LV=np.minimum(LV,smax(bord-.2,1.05-x,x-7,.15-T,.1-FX,.05-CC,.12-CA))
    # Globe pâle : sa place dans ce cerveau, partagée comme chez Allen (la forme d'Allen, plus petite, laissait un vide sous le putamen) ;
    # l'interne commence juste derrière la commissure antérieure
    CA=smax(CA,.12-LV,.35-T);pal=c['Globus pallidus.l'].a+.2;av=13-z;GE,GI=smax(pal,np.minimum((A['GE']-A['GI'])/2+1.2,av+.2)),smax(pal,(A['GI']-A['GE'])/2-.8,.2-av);NA=smax(A['NA']+.55,.1-c['Olfactory sulcus.l'].a,(A['NA']-CA)/2+.05,.3-c['Putamen.l'].a)
    V3=smax(V3,x-(1.35+.55*np.clip((y-26)/5,0,1)),.1-T,.1-c['Aqueduct of midbrain'].a)
    # Les découpes par les voisines laissent des bords dentelés : un flou d'un demi-millimètre à un millimètre les efface, puis on redécoupe.
    doux=lambda a,s,e:gaussian_filter(a,s/H)-e
    LV=smax(doux(LV,.9,.12),1.-x,.1-T,.05-FX,.0-CC);CA=smax(doux(CA,.7,.08),.1-LV,.3-T);V3=smax(doux(V3,.8,.1),x-(1.4+.55*np.clip((y-26)/5,0,1)),.05-T);NA=smax(doux(NA,.6,.05),(NA-CA)/2+.02,.05-c['Olfactory sulcus.l'].a)
    c['White matter of telencephalon.l']=large('White matter of telencephalon.l') # les faisceaux montent jusqu'au cortex, au-dessus de la grille
    # Noyau rouge et substance noire de CIT168 : ils tombent sur ceux de l'IRM, dans l'enveloppe du mésencéphale du modèle. La substance noire et le
    # noyau subthalamique prennent l'arrière du pied du pédoncule, que le modèle dessine d'un seul tenant.
    NR,PC,ME=r.champ('cit',[8],.8)(P)-.1,c['Base of peduncle.l'].a,c['Midbrain.l'].a;ST=smax(r.champ('neud',[13],.3)(P)-.1,.3-T,.3-NR);m=gaussian_filter(np.minimum(ME,PC),.7)<.5;SN=smax(r.champ('cit',[7,9],.8)(P)+.1,gaussian_filter(((edt(~m)-edt(m))*H).astype('f4'),.7)+1.1,.5-NR,.4-ST,2.6-x);PC=smax(PC,.15-SN,.15-ST)
    c.update({'Red nucleus.l':Champ(NR),'Base of peduncle.l':Champ(PC),'Substantia nigra.l':Champ(SN),'+ST':Champ(ST),'+ZI':Champ(r.champ('neud',[41],.2)(P)-.3)})
    n={'Lateral ventricle.l':LV,'Caudate nucleus.l':CA,'Third ventricle':V3,'Globus pallidus.l':np.minimum(GE,GI)}
    for k,a in n.items(): c[k]=Champ(a)
    c.update({'+'+k:Champ(a) for k,a in dict(GE=GE,GI=GI,NA=NA,SEP=A['SEP'],HY=A['HY'],**{k:A[k] for k in('AN','LD','MD','LP','PU','VA','VL','VPL','VPM','CM')}).items()});
def construire(k):
    c=k.c;Tx=k.Tx;T,C,VL,V3,CC,FX,NR,ME,PC,OT,x,y,z=k.T,k.C,k.VL,k.V3,k.CC,k.FX,k.NR,k.ME,k.PC,k.OT,k.x,k.y,k.z;r=Recalage()
    ab=lambda p:np.abs(p)*[1,0,0]+p*[0,1,1]
    # -- Ventricule latéral et foramen de Monro : canal oblique en bas et en dedans, derrière la colonne du fornix et devant le thalamus
    pose('Lateral ventricle','Ventricule latéral','Ventriculus lateralis','',(.50,.72,.70),grand(volume(VL,[0,0,-72],[42,54,42],.7,5)))
    pose('Third ventricle','Troisième ventricule','Ventriculus tertius','',(.45,.68,.72),volume(V3,[-5,6,-26],[5,35,19],.4,5),0)
    s1,s2=capsule(MONRO[0],MONRO[1],1.25),capsule(MONRO[1],MONRO[2],1.25);mo=lambda p:np.minimum(s1(p),s2(p))
    pose('Interventricular foramen','Foramen interventriculaire (de Monro)','Foramen interventriculare','Diencephalon',(.42,.62,.75),volume(lambda p:smax(mo(p),.05-FX(p),.05-T(p),.06-x(p)),[-1,26,4],[8,40,18],.3,1))
    bord=lambda p:np.min([VL(np.stack([np.full(p.shape[:-1],a),p[...,1],p[...,2]],-1)) for a in (2.,3.5,5.,6.5)],0)
    pose('Septum pellucidum','Septum pellucidum','Septum pellucidum','',(.86,.78,.66),grand(volume(lambda p:smax(np.abs(x(p))-.9,bord(p)-1.3,.0-CC(p),.0-FX(np.abs(p)*[1,0,0]+p*[0,1,1]),24.5-y(p),.05-mo(ab(p))),[-2.5,20,-32],[2.5,50,40],.45,1)),0)
    # -- Noyau caudé, accumbens, globe pâle
    pose('Caudate nucleus','Noyau caudé','Nucleus caudatus','',(.75,.42,.30),grand(volume(C,[1,8,-34],[40,52,40],.55,5)))
    pose('Nucleus accumbens','Noyau accumbens','Nucleus accumbens','Corpus striatum',(.85,.52,.36),grand(volume(c['+NA'],[1,12,8],[22,32,36],.5,4)))
    for en,fr,la,co,q in (('External segment of globus pallidus','Globe pâle externe','Globus pallidus lateralis',(.62,.46,.20),'+GE'),('Internal segment of globus pallidus','Globe pâle interne','Globus pallidus medialis',(.88,.76,.45),'+GI')):
        pose(en,fr,la,'Lentiform nucleus',co,grand(volume(c[q],[8,12,-14],[34,40,26],.55,3)))
    # -- Thalamus : l'enveloppe du modèle, partagée entre les noyaux d'Allen (chaque point va au noyau le plus proche), lames blanches entre eux
    cle=['AN','LD','MD','LP','PU','VA','VL','VPL','VPM','CM'];biais=np.array([DECALE.get(q,0.) for q in cle])[:,None];tous=memo(lambda p:np.stack([c['+'+q](p).ravel() for q in cle])+biais)
    def part(q):
        i=cle.index(q)
        def f(p): d=tous(p);return smax(((d[i]-np.delete(d,i,0).min(0))/2+.2).reshape(np.shape(p)[:-1]),T(p)+.75,.35-V3(p))
        return f
    for q,en,fr,la,co in (('AN','Anterior nuclei of thalamus','Noyaux antérieurs du thalamus','Nuclei anteriores thalami',(.85,.70,.15)),('MD','Mediodorsal nucleus of thalamus','Noyau dorso-médian du thalamus','Nucleus mediodorsalis thalami',(.72,.30,.12)),
        ('CM','Centromedian nucleus','Noyau intralaminaire (centre médian)','Nucleus centromedianus thalami',(.95,.92,.60)),('VA','Ventral anterior nucleus of thalamus','Noyau ventral antérieur du thalamus','Nucleus ventralis anterior thalami',(.20,.55,.62)),
        ('VL','Ventral lateral nucleus of thalamus','Noyau ventral latéral du thalamus','Nucleus ventralis lateralis thalami',(.20,.42,.75)),('VPL','Ventral posterolateral nucleus','Noyau ventro-postéro-latéral du thalamus','Nucleus ventralis posterolateralis thalami',(.35,.22,.62)),
        ('VPM','Ventral posteromedial nucleus','Noyau ventro-postéro-médial du thalamus','Nucleus ventralis posteromedialis thalami',(.60,.25,.60)),('PU','Pulvinar','Pulvinar','Pulvinar thalami',(.42,.60,.25)),
        ('LD','Lateral dorsal nucleus of thalamus','Noyau latéral dorsal du thalamus','Nucleus lateralis dorsalis thalami',(.55,.62,.72)),('LP','Lateral posterior nucleus of thalamus','Noyau latéral postérieur du thalamus','Nucleus lateralis posterior thalami',(.30,.60,.52))):
        pose(en,fr,la,'Thalamic nuclei',co,volume(part(q),[0,12,-29],[26,40,13],.6,1))
    med=[cle.index(q) for q in('MD','AN')];lat=[cle.index(q) for q in('VA','VL','VPL','VPM','LP','LD','CM')]
    def lame(p): d=tous(p).reshape(len(cle),*np.shape(p)[:-1]);a,b=d[med].min(0),d[lat].min(0);return smax(np.abs(a-b)/2-.32,np.minimum(a,b)-1.6,T(p)+.9,d[cle.index('PU')]*-1+.6)
    pose('Internal medullary lamina of thalamus','Lame médullaire interne du thalamus','Lamina medullaris medialis thalami','Thalamic nuclei',(.90,.88,.80),grand(volume(lame,[0,12,-24],[22,40,13],.5,1)))
    pose('Reticular nucleus of thalamus','Noyau réticulaire du thalamus','Nucleus reticularis thalami','Thalamic nuclei',(.75,.55,.45),volume(lambda p:smax(.5-T(p),T(p)-1.95,.3-Tx(p),19-y(p),y(p)-34,z(p)-7),[4,16,-26],[28,37,10],.6,1))
    # -- Hypothalamus, noyau subthalamique, zona incerta (Neudorfer)
    bo=[0,2,-10],[24,28,24];ne=lambda i,e=.17:Local(lambda p:r.champ('neud',[i],.2)(p)-e,*bo,.4);creux=lambda p:smax(.12-V3(p),.1-OT(p),.1-c['Optic chiasm.l'](p),.1-c['Mamillary body.l'](p),.1-T(p),.1-PC(p))
    HN={en:ne(i,{25:.5,47:.35,49:.4,51:.45}.get(i,.17)) for en,i in (('Preoptic nucleus',19),('Supraoptic nucleus',45),('Paraventricular nucleus of hypothalamus',21),('Anterior nucleus of hypothalamus',53),('Dorsomedial nucleus of hypothalamus',37),('Ventromedial nucleus of hypothalamus',27),('Arcuate nucleus',29),('Posterior nucleus of hypothalamus',51),('Lateral hypothalamic area',25),('Suprachiasmatic nucleus',47),('Tuberomammillary nucleus',49),('Periventricular nucleus of hypothalamus',31))}
    pose('Hypothalamus','Hypothalamus','Hypothalamus','',(.78,.52,.42),grand(volume(lambda p:(lambda q:smax(np.minimum(c['+HY'](q)+.45,np.min([f(q) for f in HN.values()],0)-.1),creux(q),.4-q[...,0]))(ab(p)),[-13,2,-2],[13,28,24],.5,1),2),0)
    FR={'Preoptic nucleus':('Noyau préoptique','Nucleus preopticus'),'Supraoptic nucleus':('Noyau supraoptique','Nucleus supraopticus'),'Paraventricular nucleus of hypothalamus':('Noyau paraventriculaire','Nucleus paraventricularis hypothalami'),'Anterior nucleus of hypothalamus':('Noyau antérieur de l\'hypothalamus','Nucleus anterior hypothalami'),
        'Dorsomedial nucleus of hypothalamus':('Noyau dorso-médian de l\'hypothalamus','Nucleus dorsomedialis hypothalami'),'Ventromedial nucleus of hypothalamus':('Noyau ventro-médian de l\'hypothalamus','Nucleus ventromedialis hypothalami'),'Arcuate nucleus':('Noyau arqué (infundibulaire)','Nucleus arcuatus'),'Posterior nucleus of hypothalamus':('Noyau postérieur de l\'hypothalamus','Nucleus posterior hypothalami'),
        'Lateral hypothalamic area':('Noyau latéral de l\'hypothalamus','Area hypothalamica lateralis'),'Suprachiasmatic nucleus':('Noyau suprachiasmatique','Nucleus suprachiasmaticus'),'Tuberomammillary nucleus':('Noyau tubéro-mamillaire','Nucleus tuberomammillaris'),'Periventricular nucleus of hypothalamus':('Noyau périventriculaire de l\'hypothalamus','Nucleus periventricularis hypothalami')}
    CO=[(.80,.25,.20),(.20,.50,.70),(.85,.65,.15),(.35,.60,.30),(.55,.30,.65)];L=list(HN);dn=memo(lambda p:np.stack([HN[q](p) for q in L]))
    for i,en in enumerate(L):
        def f(p,i=i): d=dn(p);return smax((d[i]-np.delete(d,i,0).min(0))/2+.06,d[i],creux(p)-.05)
        pose(en,*FR[en],'Hypothalamic nuclei',CO[sum(map(ord,en))%5],grand(volume(f,[0,2,-3],[14,28,24],.35,1)))
    ST=c['+ST'];n2=ne(41,.3)
    pose('Subthalamic nucleus','Noyau subthalamique (de Luys)','Nucleus subthalamicus','Subthalamus',(.75,.12,.10),grand(volume(lambda p:smax(ST(p),.15-T(p),.1-NR(p)),[2,8,-12],[22,26,14],.45,1)))
    pose('Zona incerta','Zona incerta','Zona incerta','Subthalamus',(.88,.62,.20),grand(volume(lambda p:smax(n2(p),(n2(p)-ST(p))/2+.1,.12-ST(p),.1-T(p),.1-PC(p),.1-NR(p)),[2,8,-14],[24,28,14],.4,1)))
    # -- Commissure antérieure : cordon médian d'Allen, puis bras qui passe sous le globe pâle et le putamen vers le lobe temporal
    pose('Anterior commissure','Commissure antérieure','Commissura anterior','',(.86,.80,.66),joindre([tube(COMMISSURE,lambda t:(1.35+.45*min(1,abs(2*t-1)*1.6))*min(1,.3+1.8*(1-abs(2*t-1))),12,pas=1.5),
        *[g(tube(ecarter(A,[(c['Putamen.l'],1.)],[(c['White matter of telencephalon.l'],.9)],pas=2.5),lambda t:.95-.5*t,7,pas=3)) for A in EVENTAIL for g in (lambda M:M,lambda M:(M[0]*[-1,1,1],M[1][:,::-1]))]]),0)
# Frontières entre noyaux du thalamus déplacées (mm) : le ventral antérieur d'Allen est deux fois plus gros que les volumes publiés (regles/noyaux.json).
DECALE={'VA':2.6,'MD':.75,'VPM':-.5}
# Queue du noyau caudé, du corps à l'amygdale, dans le toit de la corne temporale : Allen ne la dessine pas jusqu'au bout.
QUEUE=[(27.5,22,-25),(30.5,17.8,-20),(32,15.6,-13),(31.5,14.8,-6),(30,14.8,1),(27.5,14.6,7)]
MONRO=[(4.2,33.4,11.2),(2.6,31.2,10.2),(.6,28.8,9.4)]
_ca=[(0,24.6,13.1),(6,24.2,14.4),(12,22.8,14.3),(18,20,11.8),(23.5,16.8,8),(28.5,14.6,4),(33,13,-1)]
_ca=_ca+[(38.5,12.8,-6),(43,10.5,-11)] # jusqu'à la substance blanche temporale
# Les bras s'ouvrent en éventail : pôle temporal et gyrus supérieur, moyen et inférieur (Gray 1918 ; Kier 2004)
EVENTAIL=[[(30,13.8,2.5),(35.5,9.5,9),(38,5,18),(38,3,27)],[(33,13,-1),(41,11.5,0),(47,9.5,2),(51.5,7.5,2)],[(38.5,12.8,-6),(46,9,-10),(51.5,5,-13)],[(40,11.8,-8),(44,5,-14),(47,-2,-19)],[(41,11.2,-9.5),(44.5,11,-20),(47,12,-32)]]
COMMISSURE=[(-a,b,c) for a,b,c in _ca[:0:-1]]+_ca
# D'où vient chaque forme : la fiche le dit (SNC_FROM dans app.js).
SOURCES={**{n:'allen' for n in ('Lateral ventricle','Caudate nucleus','Nucleus accumbens','External segment of globus pallidus','Internal segment of globus pallidus','Anterior nuclei of thalamus','Mediodorsal nucleus of thalamus','Centromedian nucleus','Ventral anterior nucleus of thalamus',
    'Ventral lateral nucleus of thalamus','Ventral posterolateral nucleus','Ventral posteromedial nucleus','Pulvinar','Lateral dorsal nucleus of thalamus','Lateral posterior nucleus of thalamus','Internal medullary lamina of thalamus','Hypothalamus')},
    **{n:'neudorfer' for n in ('Preoptic nucleus','Supraoptic nucleus','Paraventricular nucleus of hypothalamus','Anterior nucleus of hypothalamus','Dorsomedial nucleus of hypothalamus','Ventromedial nucleus of hypothalamus','Arcuate nucleus','Posterior nucleus of hypothalamus',
    'Lateral hypothalamic area','Suprachiasmatic nucleus','Tuberomammillary nucleus','Periventricular nucleus of hypothalamus','Subthalamic nucleus','Zona incerta')},
    **{n:'cours' for n in ('Third ventricle','Interventricular foramen','Septum pellucidum','Anterior commissure')}}
