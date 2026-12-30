# coudes et marches dans les tubes neufs
import json,numpy as np,sys
from scipy.interpolate import CubicSpline
from scipy.spatial import cKDTree
T={i:[t['axe'] if isinstance(t,dict) else t for t in L] for i,L in json.load(open('data/tubes.json')).items()}; K=[]; E=[]
for i,L in T.items():
    for n,t in enumerate(L):
        p=np.array(t).reshape(-1,4); s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(p[:,:3],axis=0),axis=1))]
        E+= [(i,n,e,p[e,:3],p[e,3],len(p)) for e in (0,-1)]
        if len(p)<4: continue
        x=np.arange(0,s[-1],1.); q=np.stack([np.interp(x,s,p[:,k]) for k in range(3)],1); h=5
        if len(q)<2*h+1: continue
        a=q[2*h:]-q[h:-h]; b=q[h:-h]-q[:-2*h]; g=np.degrees(np.arccos(np.clip((a*b).sum(1)/np.linalg.norm(a,axis=1)/np.linalg.norm(b,axis=1),-1,1)))
        while g.max()>42: j=g.argmax(); K.append((round(g[j]),i,n,q[j+h].round().astype(int).tolist())); g[max(0,j-10):j+11]=0
K.sort(reverse=True); print(len(K),'coudes > 42°'); [print('  ',*k) for k in K[:int(sys.argv[1]) if len(sys.argv)>1 else 45]]
X=np.array([e[3] for e in E]); A=np.array([e[4] for e in E]); tr=cKDTree(X)
# marche : gros bout sans rien d'aussi gros autour
pts=np.vstack([np.array(t).reshape(-1,4) for L in T.values() for t in L]); 
M=[(round(2*A[k],1),E[k][0],X[k].round().astype(int).tolist()) for k in range(len(E)) if A[k]>.75 and not any(j!=k and A[j]>.6*A[k] for j in tr.query_ball_point(X[k],max(4,2.5*A[k])))]
from itertools import chain
S=[(i,n,np.array(t).reshape(-1,4)) for i,L in T.items() for n,t in enumerate(L)]
F=[]
for i,n,p in S:
    for k in range(len(p)-1):
        m=max(2,int(np.linalg.norm(p[k+1,:3]-p[k,:3])/1)); u=np.linspace(0,1,m)[:,None]; F.append(np.hstack([p[k]+(p[k+1]-p[k])*u,np.full((m,1),hash((i,n))%10**9)]))
F=np.vstack(F); tf=cKDTree(F[:,:3]); N=[]

for m,i,x in M:
    h={hash((i,n))%10**9 for n in range(len(T[i]))}; own=min(range(len(T[i])),key=lambda n:min(np.linalg.norm(np.array(T[i][n]).reshape(-1,4)[[0,-1],:3]-x,axis=1))); h={hash((i,own))%10**9}
    if not any(F[j,4] not in h and np.linalg.norm(F[j,:3]-x)<F[j,3]+.6 for j in tf.query_ball_point(x,5)): N.append((m,i,x))
M=N
print(len(M),'gros bouts sans suite'); [print('  ',*m) for m in sorted(M,reverse=True)[:45]]
