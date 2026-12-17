import numpy as np
from PIL import Image, ImageFilter, ImageDraw
rng=np.random.default_rng(39)
def lire(f,t=None,fond=None):
    im=Image.open(f).convert('RGBA')
    if t: im=im.resize(t,Image.LANCZOS)
    a=np.asarray(im).astype(float)/255
    return a
def gris(a): return a[...,0]*.3+a[...,1]*.59+a[...,2]*.11
def rouge(a): # force du rouge, 0..1
    return np.clip((a[...,0]-np.maximum(a[...,1],a[...,2]))*1.9-.25,0,1)
def courbe(g,lo,hi,gam=1): return np.clip((g-lo)/(hi-lo),0,1)**gam
B4=np.array([[0,8,2,10],[12,4,14,6],[3,11,1,9],[15,7,13,5]])/16+1/32
B8=np.block([[4*B4*16-2,4*B4*16-2+2],[4*B4*16-2+3,4*B4*16-2+1]]); B8=(B8-B8.min())/(B8.max()-B8.min())*.97+.015
def tuile(b,h,w): return np.tile(b,(h//b.shape[0]+1,w//b.shape[1]+1))[:h,:w]
def hexa(*c): return np.array([[int(x[i:i+2],16) for i in (1,3,5)] for x in c],float)
def flou(g,r): return np.asarray(Image.fromarray((np.clip(g,0,1)*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
def sobel(g):
    gx=np.zeros_like(g);gy=np.zeros_like(g); gx[:,1:-1]=g[:,2:]-g[:,:-2]; gy[1:-1]=g[2:]-g[:-2]; return np.hypot(gx,gy)
def sortir(rgb,f,alpha=None):
    x=np.clip(rgb,0,255).astype('uint8')
    if alpha is not None: x=np.dstack([x,(np.clip(alpha,0,1)*255).astype('uint8')])
    Image.fromarray(x).save(f,optimize=True)

def pixel(src,out,t,lo=.02,hi=.8,gam=.8,tr=.55,nu=False):
    a=lire(src,t); g=courbe(gris(a),lo,hi,gam); h,w=g.shape
    P=hexa('#0c0b10','#1f1d27','#3b3844','#66616a','#9d978f','#d3cbb9','#f6efdc'); n=len(P)-1
    k=np.clip(np.floor(g*n+.5+(tuile(B4,h,w)-.5)*tr),0,n).astype(int); rgb=P[k]
    r=rouge(a); R=hexa('#4c0712','#8f0c1e','#d8142b','#ff4a52'); m=r>.22
    kr=np.clip(np.floor(gris(a)*9+ (tuile(B4,h,w)-.5)*.8),0,3).astype(int); rgb[m]=R[kr][m]
    sortir(rgb,out,(a[...,3]>.5) if nu else None)
def unbit(src,out,t,lo=.02,hi=.75,gam=.8,nu=False,bord=.16):
    a=lire(src,t); g=courbe(gris(a),lo,hi,gam); h,w=g.shape
    v=g>tuile(B8,h,w); e=sobel(flou(g,1))>bord; v=np.where(e,g<.45,v)
    rgb=np.where(v[...,None],hexa('#ece5d0')[0],hexa('#191613')[0]); m=(rouge(a)>.25); rgb[m&(v|(tuile(B8,h,w)<.45))]=hexa('#e0142a')[0]
    sortir(rgb,out,(a[...,3]>.5) if nu else None)
def gravure(src,out,t,lo=.02,hi=.8,gam=.75,pas=7.5,nu=False):
    a=lire(src,t); g=courbe(gris(a),lo,hi,gam); g=np.clip(g+(g-flou(g,6))*.7,0,1); h,w=g.shape
    y,x=np.mgrid[0:h,0:w].astype(float); d=1-g; b=flou(g,10)
    def traits(ang,p,amp,seuil,force):
        c,s=np.cos(ang),np.sin(ang); u=x*s+y*c+ (b-.5)*amp + np.sin((x*c-y*s)/53)*2.2
        onde=np.abs(((u/p)%1)-.5)*2   # 0 au centre du trait
        ep=np.clip((d-seuil)*force,0,1); return np.clip((ep-onde)*p*.55+.5,0,1)*(ep>0.02)
    k=np.maximum.reduce([traits(.32,pas,70,.04,1.05),traits(-.62,pas*1.02,-60,.48,1.35),traits(1.25,pas*.95,40,.74,2.4)])
    k=np.maximum(k,np.clip((d-.9)*12,0,1))
    papier=hexa('#eadfc6')[0]; encre=hexa('#1b1512')[0]; grain=rng.normal(0,3.2,(h,w,1))
    R=hexa('#b3121f')[0]; r=np.clip(rouge(a)*1.6,0,1)[...,None]; enc=encre*(1-r)+R*r; pap=papier*(1-r*.35)+R*r*.35
    rgb=pap*(1-k[...,None])+enc*k[...,None]+grain
    sortir(rgb,out,a[...,3] if nu else None)
def decoupe(src,out,t,seuils=(.16,.5),nu=False,lo=.02,hi=.78,gam=.85,ciel=None,contour=0):
    a=lire(src,t); g=courbe(gris(a),lo,hi,gam)
    im=Image.fromarray((g*255).astype('uint8')).filter(ImageFilter.MedianFilter(9)).filter(ImageFilter.ModeFilter(9)); g=flou(np.asarray(im)/255,1.6); h,w=g.shape
    y,x=np.mgrid[0:h,0:w]; p=9.; u=(x+y)/p*.7071*1.0; v=(x-y)/p*.7071
    rond=np.hypot((u%1)-.5,(v%1)-.5); noir=hexa('#0a090b')[0]; blanc=hexa('#fbf8f2')[0]; R=hexa('#e60d24')[0]
    mi=np.clip((g-seuils[0])/(seuils[1]-seuils[0]),0,1); pts=rond<mi*.62
    v=np.where(g>seuils[1],1.,np.where(g>seuils[0],pts*1.,0.)); rgb=noir*(1-v[...,None])+blanc*v[...,None]
    if ciel is not None:
        m=lire(ciel,t); c=m[...,1]>.6; b=m[...,2]>.6; y0=(np.hypot(x-w*.43,y-h*.3)); sc=np.arctan2(y-h*.3,x-w*.43)
        ray=(np.floor(sc/(2*np.pi)*26)%2)[...,None]; rgb=np.where(c[...,None],R*(1-ray*.28),rgb); rgb=np.where((b&(g<.6))[...,None],noir,rgb)
        d=m[...,0]>.6; dd=np.asarray(Image.fromarray((d*255).astype('uint8')).filter(ImageFilter.MaxFilter(9)))>0; rgb[dd&~d]=blanc
    m=rouge(a)>.2; rgb[m]=np.where((g[m]>.3)[:,None],R,hexa('#8d0414')[0])
    al=None
    if nu:
        al=a[...,3]>.5; A=Image.fromarray((al*255).astype('uint8')); gros=np.asarray(A.filter(ImageFilter.MaxFilter(21)).filter(ImageFilter.GaussianBlur(1)))/255.
        rgb=np.where(al[...,None],rgb,blanc); al=gros
    sortir(rgb,out,al)
def deco(src,out,t,nu=False,gam=.85,lo=.0,hi=.92):
    a=lire(src,t); g=courbe(gris(a),lo,hi,gam)
    if not nu: g=np.asarray(Image.fromarray((g*255).astype('uint8')).filter(ImageFilter.MedianFilter(5)))/255.
    c0,c1,c2=hexa('#0d0c12','#837c7a','#f5ecd9'); k=g[...,None]; rgb=np.where(k<.5,c0+(c1-c0)*k*2,c1+(c2-c1)*(k-.5)*2)
    r=np.clip(rouge(a)*1.5,0,1)[...,None]; rgb=rgb*(1-r)+np.clip(hexa('#f01730')[0]*(.35+gris(a)[...,None]*2.2),0,255)*r+rng.normal(0,2.2,g.shape+(1,))
    sortir(rgb,out,a[...,3] if nu else None)
if __name__=='__main__':
    import sys
    q=sys.argv[1:] or ['s','p','c']
    if 's' in q:
        pixel('scene.png','s-pixel.png',(384,216),.01,.62,.72); unbit('scene.png','s-unbit.png',(768,432),.015,.62,.78)
        gravure('scene.png','s-gravure.png',(1440,810),.0,.62,.62); decoupe('scene.png','s-decoupe.png',(1440,810),(.2,.62),ciel='masque.png',gam=.7,hi=.65); deco('scene.png','s-deco.png',(1440,810),gam=.72,hi=.75)
    if 'c' in q:
        for n in ('club0','club1','bureau'):
            f=n+'.png'; hi,g,ds={'club0':(.8,.95,(.22,.7)),'club1':(.8,.8,(.24,.62)),'bureau':(1.0,1.15,(.2,.6))}[n]
            pixel(f,f'c-pixel-{n}.png',(480,270),.0,hi,g); unbit(f,f'c-unbit-{n}.png',(960,540),.01,hi,g+.1,bord=.22)
            gravure(f,f'c-gravure-{n}.png',(1440,810),.0,hi,g,pas=6.4); decoupe(f,f'c-decoupe-{n}.png',(1440,810),ds,hi=hi,gam=g); deco(f,f'c-deco-{n}.png',(1440,810),gam=g,hi=hi)
    if 'p' in q:
        for n in ('insp','clara'):
            for v in 'abc':
                for nu in (0,1):
                    f=f'{n}-{v}{"-nu" if nu else ""}.png'; o=f'{n}-{v}{"-nu" if nu else ""}'
                    if nu==0 : continue
                    pixel(f,f'p-pixel-{n}-{v}.png',(120,144),nu=True,lo=.04,hi=.93,gam=.95,tr=.35)
                    unbit(f,f'p-unbit-{n}-{v}.png',(300,360),nu=True,lo=.05,hi=.85,gam=.95,bord=.3)
                    gravure(f,f'p-gravure-{n}-{v}.png',(750,900),nu=True,lo=.03,hi=.9,gam=.85,pas=6.6)
                    decoupe(f,f'p-decoupe-{n}-{v}.png',(750,900),(.3,.46),nu=True,hi=.9,gam=1)
                    deco(f,f'p-deco-{n}-{v}.png',(750,900),nu=True,gam=1)
