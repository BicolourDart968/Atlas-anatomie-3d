"""Structures du système nerveux central absentes du modèle, reconstruites d'après la synthèse (cours 4 à 10) et calées sur les
structures voisines du modèle : capsules, claustrum, insula, noyaux du thalamus, faisceaux, veines profondes, artères striées…

  node outils/hors-os/extraire.mjs DOSSIER "" detaille nervous,arteries,veins,visceral
  python outils/snc/generer.py DOSSIER        écrit data/snc.json, data/snc-vaisseaux.json et complète data/index.json
  python outils/snc/generer.py DOSSIER tronc,limbique   refait ces régions, reprend les autres telles qu'au dernier passage (pour essayer ;
                                              finir par un passage entier)

Coordonnées de travail : mm, x vers la gauche, y - 1600, z vers l'avant. Seul le côté gauche est construit, le droit est son miroir.
Champs : distance signée (négative dedans) des structures du modèle, sur une grille de 0,7 mm (en cache dans DOSSIER/snc.npz).
"""
import sys,os,json,base64,struct,pickle,hashlib
import re
import numpy as np
sys.path.insert(0,os.path.dirname(__file__))
import formes
from formes import *
from regions import lenticulaire,profonds,diencephale,limbique,faisceaux,cervelet_tronc,vaisseaux,tronc,cervelet,complements

# L'ordre fixe les numéros des structures dans data/index.json : une nouvelle région s'ajoute à la fin.
REGIONS=[lenticulaire,profonds,diencephale,limbique,faisceaux,cervelet_tronc,vaisseaux,tronc,cervelet,complements]

GROUPES=[('Cerebral tracts','Faisceaux de la substance blanche','Fasciculi cerebri','Telencephalon'),('Internal capsule','Capsule interne','Capsula interna','Cerebral tracts'),('Thalamic nuclei','Noyaux du thalamus','Nuclei thalami','Diencephalon'),
    ('Hypothalamic nuclei','Noyaux de l\'hypothalamus','Nuclei hypothalami','Diencephalon'),('Subthalamus','Subthalamus (région sous-thalamique)','Subthalamus','Diencephalon'),('Cerebellar nuclei','Noyaux du cervelet','Nuclei cerebelli','Cerebellum'),
    ('Deep cerebral arteries','Artères profondes du cerveau','Arteriae centrales cerebri','Systemic arteries'),('Deep cerebral veins','Veines profondes du cerveau','Venae profundae cerebri','Cranial veins'),('Lentiform nucleus','Noyau lenticulaire','Nucleus lentiformis','Corpus striatum'),
    ('Tracts of brainstem','Faisceaux du tronc cérébral','Tractus trunci encephali','Brainstem'),
    ('Vermis of cerebellum','Vermis du cervelet','Vermis cerebelli','Cerebellum'),('Cerebellar hemisphere','Hémisphère du cervelet','Hemispherium cerebelli','Cerebellum')]
REPERES=[(*n.split('|'),s,p) for s,L in {
    'Third ventricle':[('Supraoptic recess|Récessus supra-optique|Recessus supraopticus',(0,14.5,14.6)),('Infundibular recess|Récessus infundibulaire|Recessus infundibularis',(0,10.5,12.6)),
        ('Pineal recess|Récessus pinéal|Recessus pinealis',(0,20.4,-20.5)),('Suprapineal recess|Récessus suprapinéal|Recessus suprapinealis',(0,23,-21)),('Hypothalamic sulcus|Sillon hypothalamique (de Monro)|Sulcus hypothalamicus',(1.6,22.5,3)),('Tela choroidea of third ventricle|Toile choroïdienne du 3e ventricule|Tela choroidea ventriculi tertii',(0,32.5,-4)),('Triangular recess of third ventricle|Vulve du 3e ventricule (triangle de Schwalbe)|Recessus triangularis',(0,27.5,14))],
    'Lateral ventricle':[('Frontal horn of lateral ventricle|Corne frontale du ventricule latéral|Cornu frontale ventriculi lateralis',(8,38,30)),('Body of lateral ventricle|Corps du ventricule latéral|Pars centralis ventriculi lateralis',(8,43,2)),('Atrium of lateral ventricle|Carrefour (trigone) du ventricule latéral|Atrium ventriculi lateralis',(23,26,-33)),
        ('Occipital horn of lateral ventricle|Corne occipitale du ventricule latéral|Cornu occipitale ventriculi lateralis',(19,19,-57)),('Temporal horn of lateral ventricle|Corne temporale du ventricule latéral|Cornu temporale ventriculi lateralis',(33,12,-6)),('Calcar avis|Ergot de Morand (calcar avis)|Calcar avis',(17,17,-50)),('Collateral eminence|Éminence collatérale (éperon de Merkel)|Eminentia collateralis',(33,8,-14))],
    'Caudate nucleus':[('Head of caudate nucleus|Tête du noyau caudé|Caput nuclei caudati',(11,32,24)),('Body of caudate nucleus|Corps du noyau caudé|Corpus nuclei caudati',(14,42,2)),('Tail of caudate nucleus|Queue du noyau caudé|Cauda nuclei caudati',(27,24,-24)),('Anterior perforated substance|Espace perforé antérieur|Substantia perforata anterior',(15,13,22))],
    'Corpus callosum':[('Rostrum of corpus callosum|Bec du corps calleux|Rostrum corporis callosi',(0,26,22)),('Genu of corpus callosum|Genou du corps calleux|Genu corporis callosi',(0,37,37)),('Trunk of corpus callosum|Corps du corps calleux|Truncus corporis callosi',(0,50,5)),('Splenium of corpus callosum|Bourrelet (splénium) du corps calleux|Splenium corporis callosi',(0,26,-38))],
    'Fornix':[('Column of fornix|Pilier antérieur (colonne) du fornix|Columna fornicis',(2.4,27,13)),('Body of fornix|Corps du fornix (trigone)|Corpus fornicis',(2,37,-3)),('Crus of fornix|Pilier postérieur du fornix|Crus fornicis',(17,27,-24.5)),('Fimbria of hippocampus|Fimbria de l\'hippocampe|Fimbria hippocampi',(28.5,13.5,-12))],
    'Hypothalamus':[('Tuber cinereum|Tuber cinereum|Tuber cinereum',(0,10,8.6)),('Infundibulum of hypothalamus|Infundibulum (tige pituitaire)|Infundibulum',(0,6.5,13))],
    'Interpeduncular fossa':[('Interpeduncular cistern|Citerne interpédonculaire|Cisterna interpeduncularis',(.3,7,8)),('Posterior perforated substance|Espace perforé postérieur|Substantia perforata posterior',(1.5,11,1.5))],
    'Superior colliculus':[('Tectal plate|Lame tectale (quadrijumelle)|Lamina tecti',(0,10.5,-19.5))],
    'Insular lobe':[('Cistern of lateral cerebral fossa|Citerne de la fosse latérale du cerveau (sylvienne)|Cisterna fossae lateralis cerebri',(39,17,25)),('Limen insulae|Limen de l\'insula|Limen insulae',(34,14,24)),('Central sulcus of insula|Sillon central de l\'insula|Sulcus centralis insulae',(40,30,2))],
    'Thalamus':[('Choroidal sulcus of thalamus|Sillon choroïdien|Sulcus choroideus thalami',(8,37,-4)),('Thalamostriate sulcus|Sillon thalamo-strié (sillon opto-strié)|Sulcus terminalis',(13,37.5,-6)),('Anterior tubercle of thalamus|Tubercule antérieur du thalamus|Tuberculum anterius thalami',(7,33,8))],
    'Medial occipitotemporal gyrus (Parahippocampal*)':[('Uncus|Uncus (crochet) temporal|Uncus gyri parahippocampalis',(18,6,10)),('Hippocampal sulcus|Sillon de l\'hippocampe|Sulcus hippocampalis',(21,6,-6))],
    'Fourth ventricle':[('Facial colliculus|Colliculus facial|Colliculus facialis',(0.9, -16.8, -17)),('Hypoglossal trigone|Trigone du nerf hypoglosse (aile blanche interne)|Trigonum nervi hypoglossi',(0.9, -27.1, -20.2)),('Vagal trigone|Trigone du nerf vague (aile grise)|Trigonum nervi vagi',(2.4, -29, -21.7)),('Vestibular area|Aire vestibulaire (aile blanche externe)|Area vestibularis',(6.2, -19.4, -20.6)),('Sulcus limitans|Sillon limitant|Sulcus limitans',(3.4, -22.2, -19.4)),('Obex|Obex|Obex',(0, -33.5, -30)),('Median aperture of fourth ventricle|Foramen de Magendie|Apertura mediana ventriculi quarti',(0,-34,-30)),('Lateral aperture of fourth ventricle|Foramen de Luschka|Apertura lateralis ventriculi quarti',(13,-21,-20))],
    'Culmen':[('Primary fissure|Fissure primaire du cervelet|Fissura prima cerebelli',(0, 6, -48.5))],
    'Superior semilunar lobule':[("Horizontal fissure|Fissure horizontale du cervelet (de Vicq d'Azyr)|Fissura horizontalis cerebelli",(47, -15.5, -50)),('Posterior superior fissure|Fissure postéro-supérieure du cervelet|Fissura postclivalis',(18.6, -4.2, -57.6))],
    'Pyramis of vermis':[('Prepyramidal fissure|Fissure prépyramidale|Fissura praepyramidalis',(0, -26, -60.6))],
    'Uvula of vermis':[('Secondary fissure|Fissure secondaire du cervelet|Fissura secunda cerebelli',(0, -30.2, -48.4)),('Vallecula of cerebellum|Vallécule du cervelet|Vallecula cerebelli',(0, -34, -44)),('Cisterna magna|Grande citerne (cérébello-médullaire postérieure)|Cisterna cerebellomedullaris posterior',(0, -39, -42))],
    'Nodule of vermis':[('Posterolateral fissure|Fissure postéro-latérale du cervelet|Fissura posterolateralis cerebelli',(0, -24.6, -35.6))],
    'Tuber of vermis':[('Posterior cerebellar notch|Échancrure cérébelleuse postérieure|Incisura cerebelli posterior',(0, -19, -72))],
    'Pons':[('Basilar sulcus|Sillon basilaire|Sulcus basilaris',(0.3, -9, 6.6)),('Prepontine cistern|Citerne prépontique|Cisterna pontis',(1, -13, 9.5)),('Pontocerebellar cistern|Citerne ponto-cérébelleuse|Cisterna pontocerebellaris',(19, -19, -5))],
    'Midbrain':[('Ambient cistern|Citerne ambiante|Cisterna ambiens',(16, 10, -8))],
    'Pineal gland':[('Quadrigeminal cistern|Citerne quadrigéminale (de la grande veine cérébrale)|Cisterna quadrigeminalis',(0, 11, -26.5))],
    'Optic chiasm':[('Chiasmatic cistern|Citerne chiasmatique|Cisterna chiasmatica',(1, 7.4, 20))],
    'Tentorium cerebelli':[('Tentorial notch|Incisure de la tente du cervelet (foramen ovale de Pacchioni)|Incisura tentorii',(11.8, 9.8, -29.5))],
    'Spinal dura':[('Lumbar cistern|Citerne lombaire|Cisterna lumbalis',(0, -535, -24))],
    }.items() for n,p in L]

# ---- Écriture : GLB quantifié (KHR_mesh_quantization), le côté droit réutilise la géométrie du gauche en miroir
def normales(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]);o=np.zeros_like(V)
    for k in range(3): np.add.at(o,F[:,k],n)
    return o/np.maximum(np.linalg.norm(o,axis=1,keepdims=True),1e-9)
def glb(L,chemin):
    B=b'';j=dict(asset=dict(version='2.0',generator='outils/snc/generer.py'),extensionsUsed=['KHR_mesh_quantization'],extensionsRequired=['KHR_mesh_quantization'],scene=0,scenes=[dict(nodes=[])],nodes=[],materials=[],meshes=[],accessors=[],bufferViews=[]);co={}
    def vue(b,cible,pas=None):
        nonlocal B;B+=b'\0'*(-len(B)%4);v=dict(buffer=0,byteOffset=len(B),byteLength=len(b),target=cible)
        if pas: v['byteStride']=pas
        j['bufferViews'].append(v);B+=b;return len(j['bufferViews'])-1
    for en,fr,la,gr,sy,c,cote,V,F in L:
        if c not in co: co[c]=len(co);j['materials'].append(dict(name='SNC %d'%co[c],pbrMetallicRoughness=dict(baseColorFactor=[*c,1],metallicFactor=0,roughnessFactor=.5)))
        o=(V.min(0)+V.max(0))/2;q=max(.004,np.ptp(V,axis=0).max()/2/32000);I=np.round((V-o)/q).astype('<i2');n=np.zeros((len(V),4),'i1');n[:,:3]=np.round(normales(V,F)*127);p=np.zeros((len(V),4),'<i2');p[:,:3]=I;a=len(j['accessors']);m=len(j['meshes'])
        j['accessors']+=[dict(bufferView=vue(p.tobytes(),34962,8),componentType=5122,count=len(V),type='VEC3',min=I.min(0).tolist(),max=I.max(0).tolist()),dict(bufferView=vue(n.tobytes(),34962,4),componentType=5120,normalized=True,count=len(V),type='VEC3'),
            dict(bufferView=vue(F.astype('<u2').tobytes(),34963),componentType=5123,count=F.size,type='SCALAR')]
        assert len(V)<65536 and np.abs((V-o)/q).max()<32767
        j['meshes'].append(dict(primitives=[dict(attributes=dict(POSITION=a,NORMAL=a+1),indices=a+2,material=co[c])]));k=q/1000
        for s,x in ((('.l',1),('.r',-1)) if cote else (('',1),)): j['scenes'][0]['nodes'].append(len(j['nodes']));j['nodes'].append(dict(mesh=m,name=en+s,extras=dict(zid=en+s),scale=[x*k,k,k],translation=[x*o[0]/1000,o[1]/1000+1.6,o[2]/1000]))
    B+=b'\0'*(-len(B)%4);j['buffers']=[dict(byteLength=len(B))];J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4)
    b=struct.pack('<III',0x46546C67,2,12+8+len(J)+8+len(B))+struct.pack('<II',len(J),0x4E4F534A)+J+struct.pack('<II',len(B),0x004E4942)+B
    json.dump(dict(format='glb',glb=base64.b64encode(b).decode()),open(chemin,'w'));return len(b)
# Places de data/index.json reprises : le globe pâle d'un seul bloc, et « Lentiform nucleus », dont le maillage était en fait la capsule interne.
# Le modèle garde ces deux maillages, que l'atlas ne lit plus (aucune structure ne porte leur identifiant).
REPRIS={'External segment of globus pallidus':1170,'Internal segment of globus pallidus':1737}
def index():
    """Ajoute noms, groupes, structures et repères à la fin de data/index.json (les anciens numéros ne bougent pas) ; relançable."""
    f='data/index.json';d=json.load(open(f,encoding='utf8'));k=d.get('snc') or dict(names=len(d['names']),groups=len(d['groups']),structs=len(d['structs']),landmarks=len(d['landmarks']))
    for a in ('names','groups','structs','landmarks'): del d[a][k[a]:]
    d['snc']=k;nm={n[0]:i for i,n in reversed(list(enumerate(d['names'])))};sy=[s['key'] for s in d['systems']];fi='../data/snc.glb','../data/snc-vaisseaux.glb'
    def nom(*n):
        if n[0] not in nm: nm[n[0]]=len(d['names']);d['names'].append(list(n))
        return nm[n[0]]
    gr=lambda en:max((i for i,g in enumerate(d['groups']) if d['names'][g[0]][0]==en),key=lambda i:(profondeur(d,i),-i))
    for en,fr,la,pa in GROUPES: d['groups'].append([nom(en,fr,la),gr(pa)])
    d['files']=[x for x in d['files'] if x not in fi]+list(fi);n0=len(d['files'])-2
    anciens=k.get('replaced',{});modele=lambda s:anciens[s[0]][1] if s[0] in anciens else s[5]
    for s in d['structs']: s[5]=modele(s)
    k['sources']={**profonds.SOURCES,**tronc.SOURCES,**cervelet.SOURCES,**faisceaux.SOURCES};k['replaced']={};repris=[n+j for n in REPRIS.values() for j in (0,1)];place={s[0]:i for i,s in enumerate(d['structs']) if i not in repris}
    for s in S:
        v=s[4]!='nervous';a=nom(*s[:3]) if s[0]+('.l' if s[6] else '') not in place else 0
        vieux=[(x,i) for x in ('','.l','.r') for i in [place.get(s[0]+x)] if i is not None]
        if vieux: # une forme du modèle remplacée : même place dans l'index, autre fichier ; app.js laisse l'ancien maillage (snc.replaced)
            for x,i in vieux: k['replaced'][s[0]+x]=[n0+v,modele(d['structs'][i])];d['structs'][i][5]=n0+v
            continue
        if s[0] in REPRIS:
            for j,(x,c) in enumerate((('.l',1),('.r',2))): d['structs'][REPRIS[s[0]]+j]=[s[0]+x,a,c,sy.index(s[4]),gr(s[3]),n0+v]
            continue
        for x,c in ((('.l',1),('.r',2)) if s[6] else (('',0),)): d['structs'].append([s[0]+x,a,c,sy.index(s[4]),gr(s[3]),n0+v])
    # Le noyau lenticulaire réunit le putamen et les deux segments du globe pâle ; le noyau caudé reste seul dans le corps strié.
    for s in d['structs']:
        if s[0][:-2] in ('Putamen','Caudate nucleus'): s[4]=gr('Lentiform nucleus' if s[0][0]=='P' else 'Corpus striatum')
    # Les lobules du modèle quittent « Cervelet » pour les deux nouveaux groupes.
    lobules={s[0]:gr(s[3]) for s in S if s[3] in ('Vermis of cerebellum','Cerebellar hemisphere')}
    for s in d['structs']: s[4]=lobules.get(re.sub(r'\.[lr]$','',s[0]),s[4])
    num={s[0]:i for i,s in enumerate(d['structs'])}
    for en,fr,la,z,p in REPERES:
        a=nom(en,fr,la)
        for x,c in ((1,'.l'),(-1,'.r')) if z+'.l' in num else ((1,''),): d['landmarks'].append([a,num[z+c],round(x*p[0]/1000,4),round(p[1]/1000+1.6,4),round(p[2]/1000,4)])
    for s in d['systems']:
        v={'nervous':0,'arteries':1,'veins':1}.get(s['key']) # le cœur n'a rien dans snc-vaisseaux
        if v is not None: q=[(a,b) for a,b in zip(s['files'],s['bytes']) if a<n0]+[(n0+v,TAILLE[v])];s['files'],s['bytes']=[a for a,_ in q],[b for _,b in q]
        s['n']=sum(1 for x in d['structs'] if x[3]==sy.index(s['key']))
    json.dump(d,open(f,'w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))
def profondeur(d,i):
    n=0
    while i>=0: i=d['groups'][i][1];n+=1
    return n
def prepares():
    """Champs communs après profonds.preparer (deux minutes), gardés dans DOSSIER tant que rien de ce qui les fait ne change."""
    h=hashlib.md5(open(profonds.__file__,'rb').read().split(b'def construire')[0]+open(formes.__file__,'rb').read()+repr([os.path.getmtime(os.path.join(D,q)) for q in ('snc.npz','recalage.npz')]).encode()).hexdigest();f=os.path.join(D,'prepares.pkl')
    if os.path.exists(f):
        with open(f,'rb') as o:
            if pickle.load(o)==h: return pickle.load(o)
    c=champs();profonds.preparer(c)
    with open(f+'.%d'%os.getpid(),'wb') as o: pickle.dump(h,o);pickle.dump(c,o)
    os.replace(f+'.%d'%os.getpid(),f);return c
def region(i):
    """Les structures d'une région, dans un processus à part."""
    global K
    if 'K' not in globals(): c=prepares();K=Contexte(c);K.c=c
    formes.S.clear();REGIONS[i].construire(K);return [(*s[:-2],*reduire(*s[-2:],int(120+.9*aire(*s[-2:])))) if len(s[-1])>4000 and s[0] not in formes.FINES else s for s in formes.S]
if __name__=='__main__':
    champs();prepares()
    noms=[r.__name__.split('.')[-1] for r in REGIONS];garde=[os.path.join(D,'region-%s.pkl'%n) for n in noms];seul=sys.argv[2].split(',') if len(sys.argv)>2 else noms
    faire=[i for i,n in enumerate(noms) if n in seul or not os.path.exists(garde[i])]
    with ProcessPoolExecutor(3) as ex:
        for q in ([i for i in faire if noms[i]!='complements'],[i for i in faire if noms[i]=='complements']): # les compléments lisent les autres régions
            for i,L in zip(q,ex.map(region,q)): pickle.dump(L,open(garde[i],'wb'))
    S=[s for f in garde for s in pickle.load(open(f,'rb'))]
    for s in S:
        V,F=s[-2:];v=(np.einsum('ij,ij->i',V[F[:,0]],np.cross(V[F[:,1]],V[F[:,2]]))).sum()/6;assert v>0,s[0]
        print('%-44s %5d tri %8.0f mm3  %s %s'%(s[0],len(F),v,V.min(0).round().astype(int),V.max(0).round().astype(int)))
    print(len(S),'structures,',sum(len(s[-1]) for s in S),'triangles')
    TAILLE=[glb([s for s in S if (s[4]!='nervous')==v],f) for v,f in ((False,'data/snc.json'),(True,'data/snc-vaisseaux.json'))];print(TAILLE);index()
