# python export.py [sprites] : portraits a l'encre, corps entiers, sprites et ruelle, dans style/img
import sys,os,io
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
import outils as o, insp, clara, arthur, victor, miles, sam, nora, otis, jo, finch, gus, dot, erik, rose, ingrid, gunnar, nils, petrakis, corps, ville, pixels as X
S=os.path.dirname(os.path.abspath(__file__)); D=os.path.join(S,'..','..','img'); os.makedirs(D,exist_ok=True)
PAL=np.array([[int(c[i:i+2],16) for i in (1,3,5)] for c in ('#0c0b10','#1f1d27','#3b3844','#66616a','#9d978f','#d3cbb9','#f6efdc','#8f0c1e','#e0142a')],float)
# nom : lettre des fichiers, fenetre du sprite dans la toile 1000 x 1500
EQUIPE={'insp':('i',(180,820)),'clara':('c',(180,820)),'arthur':('a',(180,820)),'victor':('v',(160,840)),'miles':('m',(180,820)),'sam':('s',(160,800)),
 # l'affaire 2. Gus est mort : il n'a qu'un buste. Dot ne sort pas de derriere son comptoir.
 'nora':('n',(170,830)),'otis':('o',(160,840)),'jo':('j',(170,830)),'finch':('f',(170,830)),'dot':('w',(170,830)),
 # l'affaire 3. Erik est mort. Mme Petrakis tricote dans la cuisine.
 'rose':('r',(170,830)),'ingrid':('d',(170,830)),'gunnar':('u',(160,840)),'nils':('l',(170,830)),'petrakis':('p',(170,830))}
H=100
def sprite(im,h,fenetre):
    a=im.crop((fenetre[0],0,fenetre[1],1470)); w=round(h*a.width/a.height)
    s=np.asarray(a.resize((w*4,h*4),Image.BOX).resize((w,h),Image.BOX)).astype(float); al=s[...,3]>120
    c=np.clip((s[...,:3]-18)*1.1+14,0,255)
    rgb=PAL[((c[:,:,None,:]-PAL[None,None])**2*np.array([1,1.2,1])).sum(-1).argmin(-1)]
    sombre=rgb.sum(-1)<200; rgb[al&~np.roll(al,-1,1)&sombre]=PAL[4]; rgb[al&~np.roll(al,1,1)&sombre]=PAL[2]
    return Image.fromarray(np.dstack([rgb,al*255]).astype('uint8'))
def main(seul):
    with sync_playwright() as p:
        b=p.chromium.launch(); g=b.new_page(viewport=dict(width=1000,height=1200))
        def rendre(d,l,h):
            g.set_viewport_size(dict(width=l,height=h)); g.set_content('<body style="margin:0">'+o.svg(d,l,h).replace('<svg ',f'<svg width="{l}" height="{h}" style="display:block" ',1))
            return Image.open(io.BytesIO(g.screenshot(omit_background=True))).convert('RGBA')
        for nom,(q,f) in EQUIPE.items():
            dess=getattr(globals()[nom],nom); pied=getattr(corps,nom); im=rendre(pied(),1000,1500)
            if not seul:
                for e in 'abcd': rendre(dess(e),1000,1200).resize((800,960),Image.LANCZOS).save(f'{D}/p-{q}-{e}.webp',quality=86,method=6)
                x0,_,x1,_=im.getbbox(); im.crop((x0-6,0,x1+6,1464)).resize((round((x1-x0+12)*.6),878),Image.LANCZOS).save(f'{D}/corps-{q}.webp',quality=86,method=6)
            fini=lambda i: X.contour(X.poser(sprite(i,H,f),nom))
            fini(im).save(f'{D}/debout-{q}.png')
            if nom=='insp':
                fig=[fini(rendre(pied('a',k),1000,1500)) for k in range(1,5)]; w=fig[0].width
                bande=Image.new('RGBA',(w*4,H)); [bande.paste(x,(i*w,0)) for i,x in enumerate(fig)]; bande.save(f'{D}/marche-{q}.png')
        if not seul:
            for t in 'rg': rendre(ville.ville(t),1200,1200).convert('RGB').resize((1000,1000),Image.LANCZOS).save(f'{D}/ville-{t}.webp',quality=80,method=6)
        b.close()
    if not seul: Image.open(f'{S}/ruelle.png').convert('RGB').save(f'{D}/ruelle.webp',lossless=True,method=6)
if __name__=='__main__': main('sprites' in sys.argv)
