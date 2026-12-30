"""Veines profondes, artères perforantes et choroïdienne antérieure. Voir outils/snc/generer.py."""
from formes import *

def construire(k):
    T,C,FX,PC,ME,HI_,OT,AM=k.T,k.C,k.FX,k.PC,k.ME,k.HI_,k.OT,k.AM
    # -- Veines profondes
    Ve=lambda *a:pose(*a,1,'veins');gr='Deep cerebral veins'
    vs=ecarter([(17.5,29,-20.5),(14.6,35.5,-13),(11.6,38.6,-5),(8.6,36.8,3),(5,32.5,8.6),(2.6,30.8,10)],[(T,.75),(C,.75)])
    Ve('Thalamostriate vein','Veine thalamo-striée','Vena thalamostriata superior',gr,VEINE,tube(vs,.7,8))
    Ve('Superior choroid vein','Veine choroïdienne supérieure','Vena choroidea superior',gr,VEINE,tube(ecarter([(15,31.5,-22),(9.5,36.6,-14),(6.4,38.4,-4),(4,35.5,4.5),(2.4,31.4,9.4)],[(T,1.),(FX,.7)]),.45,7))
    Ve('Anterior vein of septum pellucidum','Veine du septum pellucidum','Vena anterior septi pellucidi',gr,VEINE,tube([(1.1,42,26),(1.2,37,20),(1.7,33,14),(2.3,30.8,10.2)],.45,7))
    Ve('Internal cerebral vein','Veine cérébrale interne','Vena interna cerebri',gr,VEINE,tube([(2.4,30.8,10),(1.7,33.4,4),(1.3,33.8,-4),(1.3,31.6,-12),(1.2,28,-20),(1.,24.4,-26),(.3,21,-30)],lambda t:.8+.3*t,8))
    Ve('Basal vein','Veine basale (de Rosenthal)','Vena basalis',gr,VEINE,tube(ecarter([(12.5,9.4,21),(15,10,13),(20,11,5),(23.4,12.5,-3),(21,15.6,-13),(12.6,18,-23),(5,18.8,-28.4),(.6,19.6,-30.4)],[(PC,1.5),(ME,1.5),(OT,1.2),(T,1.2),(AM,1.)]),.85,8))
    pose('Great cerebral vein','Grande veine cérébrale (ampoule de Galien)','Vena magna cerebri',gr,VEINE,tube([(0,21.4,-29),(0,17,-31.6),(0,14,-36),(0,14.6,-40),(0,16.4,-43)],lambda t:1.5+1.1*np.sin(np.pi*min(1,t*1.15)),10),0,'veins')
    # -- Artères perforantes (striées) et choroïdienne antérieure
    Ar=lambda *a:pose(*a,1,'arteries');gr='Deep cerebral arteries'
    Ar('Anterior choroidal artery','Artère choroïdienne antérieure','Arteria choroidea anterior',gr,ARTERE,tube(ecarter([(10.8,4.4,21),(14.4,8,14),(19,9.4,7),(22,9.6,0),(25.4,11.6,-5),(29.4,12.6,-9)],[(OT,.9),(PC,1.),(HI_,.6)]),.5,7))
    Ar('Lateral lenticulostriate arteries','Artères striées latérales','Arteriae centrales anterolaterales, rami laterales',gr,ARTERE,joindre([tube([(20+k*1.5,9.3+k*.2,25-.2*k),(21.5+1.6*k,14.5,21-1.6*k),(25+1.6*k,20.5,17-2.6*k),(28.2+.5*k,28,14-4.2*k),(26.5,36,11-5*k),(22.5,41,9-5*k)],lambda t:.42-.2*t,6) for k in range(4)]))
    Ar('Medial lenticulostriate arteries','Artères striées médiales','Arteriae centrales anterolaterales, rami mediales',gr,ARTERE,joindre([tube([(14+k*1.7,6.8+.7*k,23.4+.4*k),(14.5+1.6*k,13,19),(17+1.5*k,19.5,14-2*k),(19+1.4*k,25,10-3.6*k),(20+k,29.5,7-4*k)],lambda t:.38-.18*t,6) for k in range(3)]))
    Ar('Recurrent artery of Heubner','Artère striée antérieure (de Heubner)','Arteria striata medialis distalis',gr,ARTERE,joindre([tube([(8.6,6.4,28),(12,6.6,29.4),(15,8.4,28),(13.6,13,25),(10+2*k,20,22+3*k),(10+2.4*k,28,22+4*k),(12+2*k,35,20+5*k)],lambda t:.46-.2*t,6) for k in range(2)]))
    Ar('Posterior central arteries','Artères striées postérieures (thalamiques)','Arteriae centrales posteriores',gr,ARTERE,joindre([tube(A,lambda t:.4-.18*t,6) for A in ([(3,1.6,9),(2.4,7,6),(3,14,1),(5,20,-3),(8,26,-3)],[(4,2,9),(3.6,8,3),(6,15,-4),(9,21,-9),(12,27,-10)],[(20.6,8.4,-8.5),(20,11,-16.5),(18.4,17,-18.5),(17,23,-17)])]))
