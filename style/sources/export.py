from styles import *
import toonfond_fn as tf, os, glob
# le mot CASE 39 doit rester lisible sur le bureau
im=Image.open('bureau.png').convert('RGB'); a=np.asarray(im).astype(float)/255; g=gris(a); h,w=g.shape
y,x=np.mgrid[0:h,0:w]; z=((x>w*.375)&(x<w*.585)&(y>h*.395)&(y<h*.475))
k=np.clip(1-(flou(g,14)-g)*9,0.0,1)[...,None]; a=np.where((z&(k[...,0]<.75))[...,None],.03,a); Image.fromarray((a*255).astype('uint8')).save('bureau-net.png')
decoupe('bureau-net.png','c-decoupe-bureau.png',(1440,810),(.38,.86),hi=1.0,gam=1.15); tf.toon('bureau-net.png','c-toon-bureau.png',(1440,810),hi=1.0,gam=1.1,contour=.14,passes=1)
d='page/img'; os.makedirs(d,exist_ok=True)
for f in glob.glob('[spc]-*.png'):
    st=f.split('-')[1]; st=st.replace('.png','')
    if st in('pixel','unbit'):
        Image.open(f).save(f'{d}/{f[:-4]}.webp',lossless=True,method=6)
    else:
        i=Image.open(f)
        if f[0]=='p': i=i.resize((600,720),Image.LANCZOS)
        i.save(f'{d}/{f[:-4]}.webp',quality=80 if st!='decoupe' else 86,method=6)
import shutil; shutil.copy('marche.svg',d)
print(sum(os.path.getsize(p) for p in glob.glob(d+'/*'))//1024,'Ko',len(glob.glob(d+'/*')))
o=Image.new('RGB',(1290,360)); o.paste(Image.open('c-decoupe-bureau.png').resize((640,360)),(0,0)); o.paste(Image.open('c-toon-bureau.png').resize((640,360)),(650,0)); o.save('v.png')
