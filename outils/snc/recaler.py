"""Amène un atlas en coordonnées MNI (Allen Human Reference Atlas 3D 2020, SOURCES-3D.md) sur le cerveau de l'atlas : affine, puis déplacements
lisses qui rapprochent dix-huit structures communes (démons sur les distances signées). Côté gauche seulement ; les sources sont symétriques.
   python -X utf8 outils/snc/recaler.py DOSSIER     lit DOSSIER/sources/allen/annotation_full.nii.gz, écrit DOSSIER/recalage.npz (3 minutes)
DOSSIER : extraction de la géométrie d'origine (ORIGINE=1 node outils/hors-os/extraire.mjs DOSSIER "" detaille nervous,arteries,veins,visceral).
recalage.npz : phi, position MNI (x, haut, avant ; mm) de chaque point d'une grille de l'atlas (LO, pas H ; mm, y - 1600)."""
import sys,os,gzip,time
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from scipy.ndimage import distance_transform_edt as edt,map_coordinates,gaussian_filter
from scipy.spatial import cKDTree
sys.path[:0]=[os.path.dirname(__file__),os.path.join(os.path.dirname(__file__),'..','hors-os')]
D=sys.argv[1]
H=1.;LO=np.array([-6.,-64,-80]);HI=np.array([58.,70,62]);N=(np.ceil((HI-LO)/H)+1).astype(int)
# Structures communes : maillages de l'atlas, étiquettes d'Allen.
A={'LV':['Lateral ventricle.l'],'V3':['Third ventricle'],'V4':['Fourth ventricle'],'AQ':['Aqueduct of midbrain'],'CC':['Corpus callosum'],'CA':['Caudate nucleus.l'],'PU':['Putamen.l'],'GP':['Globus pallidus.l'],'TH':['Thalamus.l'],'HI':['Hippocampus.l'],'AM':['Amygdaloid body.l'],'RN':['Red nucleus.l'],'OT':['Optic tract.l'],'FX':['Fornix.l'],'PO':['Pons.l'],'MO':['Medulla oblongata.l'],'AC':['Anterior commissure'],'HY':['Hypothalamus']}
AL={'LV':[10597,10598,266441657,10599,10600],'V3':[10602],'V4':[12805,12826],'AQ':[12369],'CC':[10561],'CA':[10335,10336,10337],'PU':[10338,146034754],'GP':[10343,10344],'TH':[10390,10392,10396,10398,10403,10408,10409,10417,10420,10424,10425,10449,10450,13045],'HI':[12171,12173,12174],'AM':list(range(10361,10378)),'RN':[12247],'OT':[10589,12073],'FX':[10576],'PO':[12405,12416],'MO':[12535,12538,12600],'AC':[10559],'HY':[10467,10468,10473,10483,10495]}
def atl(k):
    from hors_os import Geo,par
    g=Geo(D);o=False
    for i in A[k]: V=g.V(i)*1000-[0,1600,0];o=o|(sum(par(V,g.F(i),LO,H/2,N*2-1,a) for a in range(3))>=2)
    return np.clip(gaussian_filter((edt(~o)-edt(o))*H/2,.6)[::2,::2,::2],-6,6).astype('f4')
def main():
    global A
    t0=time.time()
    with ProcessPoolExecutor(3) as ex: A=dict(zip(A,ex.map(atl,A)))
    K=list(A);b=gzip.open(os.path.join(D,'sources/allen/annotation_full.nii.gz')).read();v=np.frombuffer(b,'<u4',394*466*378,int(np.frombuffer(b,'<f4',1,108)[0])).reshape((394,466,378),order='F')
    O=np.array([-8.,-72.,-100.]);w=v[(int((O[0]+98)*2)):(int((64+98)*2)),int((O[2]+134)*2):int((70+134)*2),0:int((66+72)*2)].transpose(0,2,1)
    def ch(k):
        m=np.isin(w,AL[k]);
        if k not in('V3','V4','AQ','CC','AC','HY'): m[:16]=False
        d=(edt(~m)-edt(m))*.5
        return np.clip(gaussian_filter(d,1.),-6,6).astype('f4')
    M={k:ch(k) for k in K}
    print('sources',time.time()-t0)
    G=np.stack(np.meshgrid(*[np.arange(n) for n in N],indexing='ij'),-1)*H+LO
    lire=lambda a,p:map_coordinates(a,((p-O)*2).reshape(-1,3).T,order=1,mode='nearest').reshape(p.shape[:-1])
    # affine : diagonale + bascule dans le plan sagittal, moindres carrés sur les points de surface (icp)
    cen={k:(G[(A[k]<0)&(G[...,0]>=0)].mean(0),(np.argwhere((M[k]<0))*.5+O)) for k in K};cen={k:(a,q[q[:,0]>=0].mean(0)) for k,(a,q) in cen.items()}
    use=['CC','CA','PU','GP','TH','HI','AM','RN','V3','LV','PO','AC']
    def resoudre(P,Q,w=None):
        w=np.ones(len(P)) if w is None else w
        X=np.c_[P[:,1:],np.ones(len(P))]*w[:,None];s=(P[:,0]*Q[:,0]*w*w).sum()/((P[:,0]*w)**2).sum();return s,np.linalg.lstsq(X,Q[:,1:]*w[:,None],rcond=None)[0]
    s,L=resoudre(np.array([cen[k][0] for k in use]),np.array([cen[k][1] for k in use]))
    app=lambda p,s,L:np.concatenate([p[...,:1]*s,p[...,1:]@L[:2]+L[2]],-1)
    surf={k:G[(np.abs(A[k])<.6)&(G[...,0]>=.0)&((G[...,0]<12)|(k!='CC'))] for k in use};tr={k:cKDTree(np.argwhere(np.abs(M[k])<.35)*.5+O) for k in use}
    for i in range(25):
        P=np.concatenate([surf[k] for k in use]);W=np.concatenate([np.full(len(surf[k]),len(surf[k])**-.5) for k in use]);Q=np.concatenate([tr[k].data[tr[k].query(app(surf[k],s,L))[1]] for k in use]);s,L=resoudre(P,Q,W)
    print('affine x',s,'\n',L.round(3))
    B=app(G,s,L);u=np.zeros_like(G)
    poids={k:1. for k in K};poids.update(OT=.3,FX=.25,AC=.8,HY=.5,AQ=.6,MO=.7,PO=.7,HI=.5,V3=.8)
    def lisse(f,s):
        n=min(int(3*s)+1,f.shape[0]-1);g=np.empty_like(f)
        for a in range(3): g[...,a]=gaussian_filter(np.concatenate([f[1:n+1][::-1,...,a]*(-1 if a==0 else 1),f[...,a]]),s,mode='nearest',truncate=3)[n:]
        g[0,...,0]=0;return g
    def jac(p,h): return np.linalg.det(np.stack([np.gradient(p,h,axis=a) for a in range(3)],-1))
    B=B[6:].astype('f4');A1={k:A[k][6:].astype('f4') for k in K};G1=G[6:];u=None
    def recouvre(p,A): 
        o={}
        for k in K: m=lire(M[k],p)<0;q=A[k]<0;o[k]=round(float(2*(q&m).sum()/max(1,q.sum()+m.sum())),2)
        return o
    for pas,etapes in((2,((6,25),(4,30),(3,30))),(1,((3,12),(2.4,14)))):
        s_=(slice(None,None,pas),)*3;Bp=B[s_];Gp=G1[s_];Ap={k:A1[k][s_] for k in K};gA={k:np.stack(np.gradient(Ap[k],pas),-1) for k in K}
        if u is None: u=np.zeros_like(Bp)
        else: u=np.stack([map_coordinates(u[...,a],((G1-G1[0,0,0])/2).reshape(-1,3).T,order=1,mode='nearest').reshape(G1.shape[:3]) for a in range(3)],-1).astype('f4')
        for sig,n in etapes:
            for i in range(n):
                p=Bp+u;num=np.zeros_like(u);den=np.full(Gp.shape[:3],.3,'f4')
                for k in K:
                    m=lire(M[k],p);e=m-Ap[k];ac=((np.abs(Ap[k])<4)|(np.abs(m)<3))*np.float32(poids[k])
                    if k=='CC': ac=ac*(Gp[...,0]<12)
                    num-=(ac*e)[...,None]*gA[k];den+=ac
                du=lisse(np.clip(num/den[...,None],-1.5,1.5),max(1.,sig*.45)/pas);u=lisse(u+.8*du,sig*.4/pas)
                j=jac(Bp+u,pas);f=gaussian_filter((j<.25).astype('f4'),2./pas)[...,None]
                if (j<.25).any(): f=np.clip(f*4,0,1);u=u*(1-f)+lisse(u,5./pas)*f
            print(pas,sig,recouvre(Bp+u,Ap),'min J',float(j.min().round(2)),'plis',round(float((j<.1).mean()*100),2),'%',round(time.time()-t0),flush=True)
    u=np.concatenate([u[1:7][::-1]*np.array([-1,1,1],'f4'),u]);B=app(G,s,L)
    J=np.linalg.det(np.stack([np.gradient(B+u,H,axis=a) for a in range(3)],-1));z=(G[...,0]>=0)&(np.min([A[k] for k in K],0)<2);print('jacobien',np.percentile(J[z],[0,1,50,99,100]).round(2),'déplacement',np.percentile(np.linalg.norm(u[z],axis=-1),[50,95,100]).round(1))
    np.savez_compressed(os.path.join(D,'recalage.npz'),phi=(B+u).astype('f4'),LO=LO,H=H)
if __name__=='__main__': main()
