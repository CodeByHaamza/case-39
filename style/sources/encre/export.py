# python export.py : portraits a l'encre, corps entiers, sprites et ruelle, dans style/img
import sys,os,io
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
import outils as o, insp, clara, corps, pixels as X
S=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(S,'..','..','img'); os.makedirs(D,exist_ok=True)
PAL=np.array([[int(c[i:i+2],16) for i in (1,3,5)] for c in ('#0c0b10','#1f1d27','#3b3844','#66616a','#9d978f','#d3cbb9','#f6efdc','#8f0c1e','#e0142a','#f3d9c8','#cfa08c')],float)
def sprite(im,h,fenetre):
    a=im.crop(fenetre); w=round(h*a.width/a.height)
    s=np.asarray(a.resize((w*4,h*4),Image.BOX).resize((w,h),Image.BOX)).astype(float); al=s[...,3]>120
    c=np.clip((s[...,:3]-18)*1.1+14,0,255)
    rgb=PAL[((c[:,:,None,:]-PAL[None,None])**2*np.array([1,1.2,1])).sum(-1).argmin(-1)]
    sombre=rgb.sum(-1)<200; rgb[al&~np.roll(al,-1,1)&sombre]=PAL[4]; rgb[al&~np.roll(al,1,1)&sombre]=PAL[2]
    return Image.fromarray(np.dstack([rgb,al*255]).astype('uint8'))
def peau(i):
    a=np.asarray(i).copy(); m=a[...,3]>0
    for v,n in (((246,239,220),(243,217,200)),((211,203,185),(207,160,140))): a[m&(a[...,:3]==v).all(-1),:3]=n
    return Image.fromarray(a)
F=(180,0,820,1470); H=100
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport=dict(width=1000,height=1200))
    def rendre(d,l,h):
        g.set_viewport_size(dict(width=l,height=h)); g.set_content('<body style="margin:0">'+o.svg(d,l,h).replace('<svg ',f'<svg width="{l}" height="{h}" style="display:block" ',1))
        return Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA')
    for q,n,f in [('i'+t,'mph',lambda e,t=t:insp.insp(e,t)) for t in 'mph']+[('c','a',clara.clara)]:
        for e in 'abcd': rendre(f(e),1000,1200).resize((800,960),Image.LANCZOS).save(f'{D}/p-{q}-{e}.webp',quality=86,method=6)
        t=q[1:]; c=(lambda k=0:corps.insp('a',k,t)) if q[0]=='i' else (lambda k=0:corps.clara())
        im=rendre(c(),1000,1500); im.resize((600,900),Image.LANCZOS).save(f'{D}/corps-{q}.webp',quality=86,method=6)
        if q[0]=='i':
            fig=[X.contour(X.poser(sprite(rendre(c(k),1000,1500),H,F),X.INSP[t])) for k in range(5)]
            w=fig[0].width; bande=Image.new('RGBA',(w*4,H)); [bande.paste(x,(i*w,0)) for i,x in enumerate(fig[1:])]; bande.save(f'{D}/marche-{q}.png'); fig[0].save(f'{D}/debout-{q}.png')
        else:
            cl=X.poser(peau(sprite(im,H,F)),X.CLARA,X.CHEV); [cl.putpixel((x,y),c4) for x,y,c4 in X.CLOPE]; X.contour(cl).save(f'{D}/debout-{q}.png')
    b.close()
Image.open(f'{S}/ruelle.png').convert('RGB').save(f'{D}/ruelle.webp',lossless=True,method=6)
