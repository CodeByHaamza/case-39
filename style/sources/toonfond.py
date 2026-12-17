from styles import *
def toon(src,out,t,lo=0,hi=.8,gam=.75,contour=.2):
    a=lire(src,t); g=courbe(gris(a),lo,hi,gam); h,w=g.shape
    im=Image.fromarray((g*255).astype('uint8')); 
    for _ in range(3): im=im.filter(ImageFilter.MedianFilter(9))
    m=np.asarray(im)/255.; bruit=flou(np.clip(.5+rng.normal(0,.6,(h,w)),0,1),14)-.5; m=np.clip(m+bruit*1.1*(.25+m*.5),0,1)
    bords=np.clip(m-flou(m,7),-.2,.2); m=np.clip(m-np.abs(bords)*.55,0,1)   # l'eau seche fonce les bords
    k=m[...,None]; c0,c1,c2=hexa('#211d1c','#857c70','#f2e6cb'); rgb=np.where(k<.5,c0+(c1-c0)*k*2,c1+(c2-c1)*(k-.5)*2)
    e=np.clip((sobel(flou(g,1.6))-contour)*5,0,1)[...,None]; rgb=rgb*(1-e*.85)+hexa('#1a1614')[0]*e*.85
    r=np.clip(flou(rouge(a),1)*1.5,0,1)[...,None]; rgb=rgb*(1-r)+hexa('#e0142a')[0]*(.55+.6*m[...,None])*r+rng.normal(0,4,(h,w,1))
    sortir(rgb,out)
toon('scene-sans.png','s-toon.png',(1440,810),hi=.66,gam=.66)
toon('club0.png','c-toon-club0.png',(1440,810),hi=.8,gam=.95,contour=.12); toon('club1.png','c-toon-club1.png',(1440,810),hi=.8,gam=.8,contour=.14); toon('bureau.png','c-toon-bureau.png',(1440,810),hi=1.0,gam=1.1,contour=.14)
decoupe('bureau.png','c-decoupe-bureau.png',(1440,810),(.38,.86),hi=1.0,gam=1.15)
o=Image.new('RGB',(1940,1180),(90,90,90))
for i,f in enumerate(('s-toon','c-toon-club0','c-toon-club1','c-toon-bureau')): o.paste(Image.open(f+'.png').resize((640,360)),((i%3)*650,(i//3)*370))
for i,f in enumerate(('insp-a','insp-c','clara-a','clara-b','clara-c')):
    im=Image.open(f'p-toon-{f}.png').resize((330,396)); o.paste(im,(i*335,760),im)
o.paste(Image.open('marche.png').crop((0,0,450,660)).resize((270,396)),(1670,760)); o.paste(Image.open('c-decoupe-bureau.png').resize((640,360)),(1300,370)); o.save('v.png')
