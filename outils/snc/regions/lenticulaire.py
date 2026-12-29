"""Capsules, claustrum, insula et globe pâle. Voir outils/snc/generer.py."""
from formes import *

def construire(k):
    P,Gp,VL,CC,W,ST,OT,x,y,z,L,Ly,M,box=k.P,k.Gp,k.VL,k.CC,k.W,k.ST,k.OT,k.x,k.y,k.z,k.L,k.Ly,k.M,k.box
    # -- Capsule interne : entre le noyau lenticulaire (latéral) et le noyau caudé et le thalamus (médiaux), coudée au genou
    ci=memo(lambda p:smax(.55-M(p),.6-L(p),M(p)+L(p)-7.8-.6*np.maximum(y(p)-34,0),(-.72-Ly(p))*3,17.5-y(p),y(p)-45,.5-VL(p),.5-CC(p),.4-ST(p),.6-OT(p),6.8-x(p)))
    for en,fr,la,f in (('Anterior limb of internal capsule','Bras antérieur de la capsule interne','Crus anterius capsulae internae',lambda p:13.4-z(p)),
        ('Genu of internal capsule','Genou de la capsule interne','Genu capsulae internae',lambda p:np.maximum(z(p)-13,8.4-z(p))),
        ('Posterior limb of internal capsule','Bras postérieur de la capsule interne','Crus posterius capsulae internae',lambda p:z(p)-8)):
        pose(en,fr,la,'Internal capsule',{'A':(.80,.60,.28),'G':(.80,.36,.20),'P':(.72,.66,.48)}[en[0]],volume(lambda p:np.maximum(ci(p),f(p)),*box,.8))
    # -- Du putamen au cortex de l'insula : capsule externe, claustrum, capsule extrême, puis l'insula posée sur la substance blanche
    q=memo(lambda p:L(p)/np.maximum(L(p)-W(p),.4));dom=lambda p,a,b:(np.hypot((y(p)-29-.12*(z(p)-6))/a,(z(p)-7)/b)-1)*a
    def lame(a,b,ry,rz,u,w): return lambda p:smax((a-q(p))*4.5,(q(p)-b)*4.5,dom(p,ry,rz),W(p)+.1,.6-L(p),24-x(p),L(p)-u,-w-W(p))
    for en,fr,la,gr,co,a in (('External capsule','Capsule externe','Capsula externa','Cerebral tracts',CAPS,(.06,.33,13,20,2.2,99)),('Claustrum','Claustrum (avant-mur)','Claustrum','Corpus striatum',(.62,.22,.10),(.38,.66,11.5,18,4.5,99)),('Extreme capsule','Capsule extrême','Capsula extrema','Cerebral tracts',(.70,.62,.50),(.71,.97,13,20,9,1.9))):
        pose(en,fr,la,gr,co,volume(lame(*a),[24,12,-20],[46,46,34],.6,1))
    def ins(p):
        a=np.arctan2(y(p)-13,z(p)-24+.0);a=np.degrees(a) # rayons issus du limen de l'insula, en bas et en avant
        g=np.zeros(a.shape)
        for s,w in ((58,4),(82,4),(108,6),(131,4)): g=np.maximum(g,np.exp(-((a-s)/w)**2))
        r=np.clip(np.hypot(y(p)-13,z(p)-24)/10-.35,0,1);return smax(.15-W(p),W(p)-3.1+1.7*g*r,dom(p,16.5,25)*.6,30-x(p),L(p)-13,2.8-L(p))
    pose('Insular lobe','Lobe de l\'insula (insula de Reil)','Lobus insularis','Insula',(.80,.36,.42),volume(ins,[28,8,-22],[48,50,36],.8,1))
    # -- Globe pâle : le bloc du modèle, coupé en deux par la lame médullaire interne, parallèle au putamen. Le segment interne manque en avant.
    lm=lambda p:P(p)-4.6-.9*np.maximum(z(p)-9,0)
    for en,fr,la,co,f in (('External segment of globus pallidus','Globe pâle externe','Globus pallidus lateralis',(.62,.46,.20),lambda p:lm(p)+.25),('Internal segment of globus pallidus','Globe pâle interne','Globus pallidus medialis',(.88,.76,.45),lambda p:.25-lm(p))):
        pose(en,fr,la,'Lentiform nucleus',co,volume(lambda p:np.maximum(Gp(p),f(p)),[10,15,-11],[32,38,24],.6,1))
