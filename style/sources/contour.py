import sys; sys.argv=['x']
from styles import *
a=lire('bureau-net.png',(1440,810)); g=gris(a); e=sobel(flou(courbe(g,0,.22,.7),1.4)); b=np.asarray(Image.open('c-decoupe-bureau.png').convert('RGB')).astype(float)
y,x=np.mgrid[0:810,0:1440]; m=(e>.13)&(b.sum(-1)<60)&(y>60)&(y<400)&((x<520)|(x>930))
m=np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.MaxFilter(3)))>0; b[m]=(251,248,242)
sortir(b,'t.png'); Image.open('t.png').save('page/img/c-decoupe-bureau.webp',quality=86,method=6); Image.open('t.png').resize((960,540)).save('v.png')
