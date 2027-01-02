"""Ce que generer.py laisse de faux sur les coupes : à lancer juste après lui (ou seul, sur data/snc.json tel qu'il est). Relançable.

  node outils/hors-os/extraire.mjs DOSSIER "" detaille nervous
  python -X utf8 outils/snc/completer.py DOSSIER        récrit data/snc.json, la fin de data/index.json et une fiche ; ensuite voisins.py et node outils/tout.mjs

- Cornes frontales : leur fond descendait à pleine largeur. Il se referme en pointe vers le bas, le noyau caudé suivant la paroi, comme sur les
  coupes anatomiques (corne en triangle, noyau caudé bombé).
- Gyrus du cingulum, partie antérieure : absent du modèle, qui laissait un vide en croissant devant le genou du corps calleux et sous son bec. Il
  prend la place de ce vide, avec le sillon du cingulum à une dizaine de millimètres du corps calleux.
- Substance blanche profonde : ce qui n'est occupé par rien entre les noyaux, les faisceaux et la substance blanche du modèle. Seules les coupes la
  dessinent (snc.fill de data/index.json), sous tout le reste. Un vide plus près de l'écorce que du tissu profond est un sillon : il reste vide.

Grille de 0,7 mm, moitié gauche ; mm, x vers la gauche, y - 1600, z vers l'avant."""
import sys,os,json,re
sys.path.insert(0,os.path.dirname(__file__))
import numpy as np
from scipy.ndimage import binary_opening,binary_closing,binary_erosion,binary_dilation,label,generate_binary_structure as gbs,iterate_structure as its
import generer as g,commun
from formes import par,edt,Champ,volume,gaussian_filter,reduire,aire
D=sys.argv[1];H=.7;LO=np.array([-3.5,-25.,-102.]);N=np.ceil((np.array([73.,92,85])-LO)/H).astype(int)+1
GYRUS='Cingulate gyrus and sulcus (Anterior part)';BLANC='Deep white matter of telencephalon'
NEUFS={GYRUS:('Gyrus du cingulum (partie antérieure)','Gyrus cinguli (pars anterior)','Limbic lobe',(.71,.37,.33)),BLANC:('Substance blanche profonde du télencéphale','Substantia alba profunda telencephali','Telencephalon',(.5,.5,.5))}
# Fiche du nouveau gyrus, ajoutée à data/fiches/nervous.json : ses textes d'origine ne sont pas dans le dépôt.
FICHE={"s":"Partie antérieure du gyrus du cingulum et de son sillon, sur la face médiale de l'hémisphère : elle contourne le genou du corps calleux et finit sous son bec.",
    "r":"Le corps calleux est en arrière, le gyrus frontal supérieur en avant, au-delà du sillon du cingulum. En haut, elle continue par la partie moyenne antérieure.",
    "f":"Système limbique ; participe aux émotions, à la motivation et aux réactions végétatives.","v":"Branches de l'artère cérébrale antérieure."}
ax=[LO[k]+H*np.arange(N[k]) for k in range(3)];x,y,z=np.meshgrid(*ax,indexing='ij',sparse=True);doux=lambda t:(lambda t:t*t*(3-2*t))(np.clip(t,0,1))

# ---- Structures de data/snc.json, dans la forme de generer.py : (anglais, français, latin, groupe, couche, couleur, paire, sommets, faces)
def relire():
    import base64,struct
    b=base64.b64decode(json.load(open('data/snc.json'))['glb']);j=json.loads(b[20:20+struct.unpack('<I',b[12:16])[0]]);M=commun.glb('data/snc.json')
    return [[n['name'].removesuffix('.l'),'','','','nervous',tuple(j['materials'][j['meshes'][n['mesh']]['primitives'][0]['material']]['pbrMetallicRoughness']['baseColorFactor'][:3]),n['name'].endswith('.l'),M[n['name']][0]*1000-[0,1600,0],M[n['name']][1]] for n in j['nodes'] if not n['name'].endswith('.r')]

# ---- Cornes frontales
def cornes(S):
    """Recule la paroi latérale de la corne, surtout en bas ; l'effet s'éteint 10 mm plus loin dans le noyau caudé, et hors de z 11 à 32."""
    d={s[0]:s for s in S};V,F=d['Lateral ventricle'][7:9];zz=np.arange(11,33,1.);yy=np.arange(20,52,1.);n=np.array([len(yy),len(zz)])
    lo=np.array([-1,20,11.]);m=sum(par(V,F,lo,1.,np.array([40,len(yy),len(zz)]),a) for a in range(3))>=2;W=np.where(m.any(0),39-np.argmax(m[::-1],0)+lo[0]+.5,0.);R=np.zeros_like(W)
    for k,a in enumerate(zz):
        o=np.flatnonzero(W[:,k])
        if len(o)<6: continue
        b,h=yy[o[0]],yy[o[-1]];t=doux((yy-b)/(.75*(h-b)));cible=1.6+(W[:,k]-1.6)*(.12+.88*t);f=doux((a-11)/3)*doux((32-a)/4);R[:,k]=np.where(W[:,k]>0,f*np.maximum(W[:,k]-np.maximum(cible,1.6),0),0);R[:o[0],k]=R[o[0],k];W[:o[0],k]=W[o[0],k]
    R=gaussian_filter(R,1.);de=lambda A:Champ(A[None].repeat(2,0),np.array([0,20,11.]),1.);w,r=de(W),de(R)
    for n in ('Lateral ventricle','Caudate nucleus','Nucleus accumbens'):
        V=d[n][7].copy();q=np.c_[np.zeros(len(V)),V[:,1:]];a,b=w(q),r(q);ok=(V[:,2]>10.5)&(V[:,2]<32.5)&(V[:,1]<51)&(V[:,0]>1)&(a>1.6)
        u=np.where(V[:,0]<a,(V[:,0]-1)/np.maximum(a-1,.1),1-doux((V[:,0]-a)/10));V[ok,0]-=(b*np.clip(u,0,1))[ok];d[n][7]=V

# ---- Voxels : numéro de la structure de chaque point, les plus petites par-dessus
def voxels(S):
    X=json.load(open('data/index.json',encoding='utf8'));en={s[0]:X['names'][s[1]][0] for s in X['structs']};G={i:(V*1000-[0,1600,0],F) for i,(m,V,F) in commun.lire(D).m.items() if m['sys']=='nervous' and not i.endswith('.r') and i[:-2] not in NEUFS}
    for s in S: G[s[0]+('.l' if s[6] else '')]=(s[7],s[8])
    A=[]
    for i,(V,F) in G.items():
        if V[:,1].max()<LO[1] or re.search('muscle|nerve|dura|arachnoid|cistern|Tentorium|Falx|ligament',en[i],re.I): continue
        a=np.maximum(np.floor((V.min(0)-1-LO)/H).astype(int),0);b=np.minimum(np.ceil((V.max(0)+1-LO)/H).astype(int)+1,N)
        if (b>a).all(): M=sum(par(V,F,LO+a*H,H,b-a,k) for k in range(3))>=2;A.append((M.sum(),en[i],a,b,M))
    L=np.zeros(N,np.int16);E=['']
    for _,e,a,b,M in sorted(A,key=lambda t:-t[0]): E.append(e);L[a[0]:b[0],a[1]:b[1],a[2]:b[2]][M]=len(E)-1
    return L,lambda mot:np.isin(L,[k for k,e in enumerate(E) if k and re.search(mot,e)])
ECORCE='[Gg]yrus|[Gg]yri|[Ss]ulcus|[Ss]ulci|fissure|lobule|uneus|pole|Insula|operculum|lanum'
DEHORS='Pons|Medulla|idbrain|erebell|ermis|eduncle|[Oo]ptic|amillary|ypothal|Nodule|Tonsil|lobule of cer|ulmen|eclive|colliculus|Pineal|Tuber|nterior perf|Eyeball|etina|Lacrimal|Sclera|itreous|semilunar|uadrangular|iventral|racile|yramis|olium|entral lobule|Liliequist|Hippocampus|Dentate|Choroid|Fornix|Septum|Longitudinal str|Arcuate nucleus|Infundib'
def dans(P): # polygone (z, y) du plan sagittal
    a,b=np.meshgrid(ax[1],ax[2],indexing='ij');o=np.zeros(a.shape,bool);P=np.array(P,float)
    for (u,v),(s,t) in zip(P,np.roll(P,-1,0)): o^=((v>a)!=(t>a))&(b<(s-u)*(a-v)/(t-v+1e-9)+u)
    return o[None]
PREGENUAL=dans([(18,50),(22,57),(27,70),(40,66),(52,58),(61,42),(61,24),(50,17),(18,15),(17,22),(30,27),(40,38)])
def gyrus(L,est):
    """Le vide entre le corps calleux et les gyri frontal supérieur et droit : écorce de 3,4 mm sous la face médiale et le long du sillon."""
    P=PREGENUAL;d=(edt(~est('^Corpus callosum$')[int(round((2.5-LO[0])/H))])*H)[None]
    an=np.arctan2(y-35,z-20);sillon=(np.abs(d-10.5-.9*np.sin(5*an))<.6)&(x<8.5)&P&~((z<30)&(y<30))
    v=(L==0)&P&(x>.4)&(x<16)&(d>1.1)&~sillon;v&=edt(~(np.broadcast_to(x<.4,v.shape)|sillon|((d<1.1)&(x<6))))*H<3.4
    l,_=label(v);s=np.bincount(l.ravel());s[0]=0;return s[l]*H**3>150,sillon&(L==0)
def profond(L,est,gy,sillon):
    T=L>0;c=est(ECORCE)&~est('White matter')|gy;dehors=est(DEHORS);dc,dd,de=edt(~c)*H,edt(~((T&~c&~dehors)|est('entricle')))*H,edt(~dehors)*H
    TT=T|gy;M=np.concatenate([TT[10:][::-1],TT[5:]]);b=binary_closing(np.pad(M,14),its(gbs(3,1),8));env=np.zeros_like(T);env[5:]=binary_erosion(b,its(gbs(3,1),4))[14:-14,14:-14,14:-14][-(N[0]-5):] # x = 0 au plan 5
    t=~T&~gy&~sillon&env&(dd<dc)&(dd<de+1)&(dd<7)&(y>2)&~((x<24)&(y<8))&~((x<12)&(y<17))&~((x<3.5)&(y>36)&(z<36)) # citernes de la base, fissure au-dessus du corps calleux
    t|=~T&~gy&~sillon&PREGENUAL&(x>3.4)&(x<16) # derrière l'écorce du nouveau gyrus
    t=binary_opening(t,gbs(3,1))|(t&(dd<1.5));return binary_dilation(t,gbs(3,1),2)&(t|(T&~c))&(x>.4)
def surface(m,liss,tri):
    c=Champ(gaussian_filter((edt(~m)-edt(m)).astype(np.float32)*H,liss),LO,H);i=np.argwhere(m);V,F=volume(c,LO+i.min(0)*H-2,LO+i.max(0)*H+2,H,1);return reduire(V,F,tri,True) if len(F)>tri else (V,F)

def index(S):
    d=json.load(open('data/index.json',encoding='utf8'));k=d['snc'];ids=[i+c for i in NEUFS for c in ('.l','.r')];d['structs']=[s for s in d['structs'] if s[0] not in ids];noms={n[0]:i for i,n in enumerate(d['names'])};sy=[s['key'] for s in d['systems']]
    f=d['files'].index('../data/snc.glb')
    for en,(fr,la,gr,_) in NEUFS.items():
        if en==BLANC: noms[en]=noms['White matter of telencephalon'] # le même nom que le maillage qu'elle complète
        if en not in noms: noms[en]=len(d['names']);d['names'].append([en,fr,la])
        u=next(i for i,q in enumerate(d['groups']) if d['names'][q[0]][0]==gr);d['structs']+=[[en+c,noms[en],j,sy.index('nervous'),u,f] for c,j in (('.l',1),('.r',2))]
    k['fill']=[BLANC+'.l',BLANC+'.r'];k['veils']=[v for v in k['veils'] if v not in k['fill']]+k['fill']
    for s in d['systems']:
        if s['key']=='nervous': s['bytes'][s['files'].index(f)]=g.TAILLE;s['n']=sum(1 for q in d['structs'] if q[3]==sy.index('nervous'))
    json.dump(d,open('data/index.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
if __name__=='__main__':
    fait=json.load(open('data/index.json',encoding='utf8'))['snc'];fait=BLANC+'.l' in fait['veils'];S=[s for s in relire() if s[0] not in NEUFS]
    if not fait: cornes(S) # une seule fois après generer.py : refermer deux fois resserrerait encore
    L,est=voxels(S);gy,sillon=gyrus(L,est);t=profond(L,est,gy,sillon)
    for en,m,l,tri in ((GYRUS,gy,.75,3000),(BLANC,t,.6,13000)): V,F=surface(m,l,tri);S.append([en,*NEUFS[en][:3],'nervous',NEUFS[en][3],True,V,F]);print('%-46s %6d triangles %7.0f mm3'%(en,len(F),m.sum()*H**3))
    f='data/fiches/nervous.json';o=json.load(open(f,encoding='utf8'));o[GYRUS]=FICHE;json.dump(o,open(f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
    g.TAILLE=g.glb(S,'data/snc.json');index(S)
