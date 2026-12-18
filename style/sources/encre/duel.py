# python duel.py [--apercu fichier] : la planche du duel, dans jeu/public/img/duel.png
# Des images de 100 x 100, une ligne par suspect dans l'ordre de gens.png, puis l'inspecteur. Les pieds sont au milieu du bas.
# Colonnes : il vise, touche a la main, a genoux, a terre. LES QUATRE suspects ont les memes : l'image ne designe personne.
import os,sys
import numpy as np
from PIL import Image
ICI=os.path.dirname(os.path.abspath(__file__)); IMG=os.path.join(ICI,'..','..','..','jeu','public','img'); C=100
N,S,F,M,G,P,B,SANG,R=[tuple(int(c[i:i+2],16) for i in (1,3,5))+(255,) for c in ('#0c0b10','#1f1d27','#3b3844','#66616a','#9d978f','#d3cbb9','#f6efdc','#8f0c1e','#e0142a')]
# Ou est l'epaule du bras qui tire, la ceinture, le genou, et la couleur de la manche (ombre, milieu, lumiere).
GENS=[('clara',(16,31),44,82,(N,S,F)),('victor',(10,30),62,78,(S,F,M)),('miles',(8,32),62,78,(S,F,M)),('sam',(13,31),52,80,(G,P,B))]
ARME=["...mmmmmmmmmggg","..nnnnnnnnnnnnnn",".nnnnnnnnnnnnnn.","pppnnnnnnn......","pppppnnpn.......","pppppppp........","..pppp.........."]
def arme(im,x,y,sens=-1):
    """Le poing et le revolver, le canon en (x, y), vers la gauche si sens vaut -1."""
    for j,l in enumerate(ARME):
        for i,c in enumerate(l):
            if c!='.':
                X=x+(len(l)-1-i)*(1 if sens<0 else -1); Y=y+j
                if 0<=X<C and 0<=Y<C: im.putpixel((X,Y),{'n':N,'m':M,'g':G,'p':P}[c])
def bras(im,a,b,tons,large=7):
    """Une manche, de l'epaule au poignet : sombre dessous, claire dessus, cernee de noir."""
    (x0,y0),(x1,y1)=a,b; n=max(abs(x1-x0),abs(y1-y0))
    for tour in (1,0):
        for i in range(n+1):
            x=round(x0+(x1-x0)*i/n); y=round(y0+(y1-y0)*i/n); e=large-round(2*i/n)
            for k in range(-tour,e+tour):
                if 0<=x<C and 0<=y+k<C: im.putpixel((x,y+k),N if tour else tons[2] if k==0 else tons[0] if k>=e-2 else tons[1])
def pose(corps,x=None):
    t=Image.new('RGBA',(C,C)); t.paste(corps,((C-corps.width)//2 if x is None else x,0)); return t
def leve(im,zone):
    """Efface l'ancien bras la ou il depasse du corps."""
    a=np.asarray(im).copy(); x,y,l,h=zone; a[y:y+h,x:x+l]=0; return Image.fromarray(a)
def cerne(im):
    """Un bord noir d'un pixel la ou on a coupe."""
    a=np.asarray(im).copy(); plein=a[...,3]>0; bord=plein&~(np.roll(plein,1,1)&np.roll(plein,-1,1)); a[bord&(a[...,:3].sum(-1)>560)]=M; return Image.fromarray(a)
def genou(im,g,tibia):
    """Le haut descend. Un genou touche le sol, l'autre jambe est pliee devant : la cuisse a plat, le tibia droit."""
    a=np.asarray(im); chute=20; t=np.zeros_like(a); t[chute:g+chute-6]=a[0:g-6]
    t[g+chute-6:]=np.asarray(Image.fromarray(a[g-6:C]).resize((C,C-(g+chute-6)),0)); o=Image.fromarray(t)
    def bloc(x,y,l,h,tons):
        for i in range(-1,l+1):
            for k in range(-1,h+1):
                dehors=i in (-1,l) or k in (-1,h)
                if dehors and (i,k) in ((-1,-1),(l,-1),(-1,h),(l,h)): continue
                if y+k<C: o.putpixel((x+i,y+k),N if dehors else tons[2] if i==0 and l<12 else tons[0] if i>=l-2 or k>=h-2 else tons[1])
    bloc(35,78,15,7,(S,F,M)); bloc(35,78,7,17,tibia); bloc(30,96,12,4,(N,N,F))
    return o
def tache(im,x,y,n=3):
    for dx,dy in [(0,0),(1,0),(0,1),(1,1),(-1,1),(2,1),(0,2),(1,3)][:n*2]: im.putpixel((x+dx,y+dy),R if (dx+dy)%2 else SANG)
def main(apercu=None):
    gens=Image.open(f'{IMG}/gens.png').convert('RGBA'); moi=Image.open(f'{IMG}/inspecteur.png').convert('RGBA').crop((0,0,44,C))
    planche=Image.new('RGBA',(C*4,C*5)); bord=(C-46)//2
    for j,(nom,(ex,ey),ceinture,g,tons) in enumerate(GENS):
        corps=gens.crop((0,j*C,46,j*C+C)); nu=pose(corps)
        # Clara et Sam levent deja la main gauche : on l'enleve, elle tient l'arme.
        if nom=='clara': nu=cerne(leve(nu,(bord,20,13,22)))
        if nom=='sam': nu=cerne(leve(nu,(bord,24,11,24)))
        e=(bord+ex,ey); vise=nu.copy(); bras(vise,e,(bord-5,ey+1),tons); arme(vise,bord-20,ey-1)
        touche=nu.copy(); bras(touche,e,(bord+2,ey+14),tons); bras(touche,(bord+2,ey+14),(bord+12,ey+18),tons,6)
        for x in range(4):
            for y in range(4): touche.putpixel((bord+13+x,ey+18+y),P)
        tache(touche,bord+14,ey+19,4)
        plie=genou(nu,g,(G,P,B) if nom=='clara' else (S,F,M)); tache(plie,40,81,4)
        gisant=pose(corps).rotate(-90); a=np.asarray(gisant); ys,_=np.nonzero(a[...,3]); bas=ys.max(); t=np.zeros_like(a); t[C-1-bas:]=a[:bas+1]
        for i,im in enumerate((vise,touche,plie,Image.fromarray(t))): planche.paste(im,(i*C,j*C))
    v=pose(moi); bras(v,(C//2+2,32),(C//2+26,32),(N,S,F)); arme(v,C//2+41,31,1); planche.paste(v,(0,4*C))
    planche.save(f'{IMG}/duel.png',optimize=True); print(planche.size,os.path.getsize(f'{IMG}/duel.png'))
    if apercu: f=Image.new('RGBA',planche.size,(90,90,100,255)); f.alpha_composite(planche); f.resize((C*12,C*15),0).save(apercu)
if __name__=='__main__': main(sys.argv[2] if '--apercu' in sys.argv else None)
