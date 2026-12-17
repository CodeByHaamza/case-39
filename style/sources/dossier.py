import glob,sys
from PIL import Image,ImageDraw,ImageFont
im=Image.open('c-decoupe-bureau.png').convert('RGB'); t=Image.new('RGBA',(260,64),(251,248,242,255)); d=ImageDraw.Draw(t); p=ImageFont.truetype(f,50); d.text((130,36),'CASE 39',font=p,fill=(10,9,11),anchor='mm',stroke_width=1,stroke_fill=(10,9,11))
t=t.rotate(2.2,expand=True,resample=Image.BICUBIC); im.paste(t,(692-t.width//2,360-t.height//2),t); im.save('c-decoupe-bureau.png'); im.save('page/img/c-decoupe-bureau.webp',quality=86,method=6); im.crop((400,230,1000,620)).save('v.png')
