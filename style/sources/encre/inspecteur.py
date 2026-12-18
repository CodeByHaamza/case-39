# python inspecteur.py : la planche de l'inspecteur pour le jeu, dans jeu/public/img/inspecteur.png
# Dix images de 44 x 100 par ligne : debout, il respire, puis les huit pas. En haut de trois quarts, en bas de dos.
import io,math,os
import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright
import outils as o, corps, pixels as X
from outils import *
from export import sprite, H
ICI=os.path.dirname(os.path.abspath(__file__)); SORTIE=os.path.join(ICI,'..','..','..','jeu','public','img','inspecteur.png')
FENETRE=(180,820); LOIN='#1d1b1e'
CUISSE,TIBIA=206,212

# Un pas, en huit temps : ou est la cheville par rapport a la hanche, sa hauteur, et l'angle du pied.
# De 0 a 4 le pied est pose et recule d'autant a chaque temps : le sol defile, il ne glisse pas.
TEMPS=[(132,1392,-20),(66,1404,0),(0,1404,0),(-66,1404,0),(-132,1384,24),(-150,1330,52),(-60,1316,30),(66,1356,-6)]
def jambe(hx,hy,k,c):
    dx,ay,angle=TEMPS[k%8]; ax=hx+dx; vx,vy=ax-hx,ay-hy; d=min(math.hypot(vx,vy),CUISSE+TIBIA-1)
    a=math.acos((CUISSE**2+d*d-TIBIA**2)/(2*CUISSE*d)); t=math.atan2(vy,vx)-a   # le genou plie vers l'avant
    g=(hx+CUISSE*math.cos(t),hy+CUISSE*math.sin(t))
    pied=forme([(ax-30,ay-14),(ax+22,ay-18),(ax+62,ay+12),(ax+104,ay+30),(ax+106,ay+46,1),(ax-40,ay+46,1),(ax-40,ay+10)],N)
    return trait([(hx,hy),g,(ax,ay)],92,c,86,54,ou=.2)+f'<g transform="rotate({angle} {ax:.1f} {ay})">{pied}</g>'

# De dos : le pied qui avance part vers le fond, celui qui pousse se leve et montre sa semelle.
LEVE=[0,0,0,0,18,78,96,40]
def jambe_dos(x,k,c):
    h=LEVE[k%8]; y=1404-h
    return (trait([(x,1010),(x+(8 if h>40 else 0),1200-h*.35),(x,y)],96,c,90,60,ou=.2)
        +forme([(x-34,y-20),(x+34,y-20),(x+42,y+20),(x+38,y+46,1),(x-38,y+46,1),(x-42,y+20)],N)
        +(forme([(x-22,y+2),(x+22,y+2),(x+26,y+36),(x-26,y+36)],F) if h>40 else ''))
def dos(v=0):
    g=forme([(400,352),(340,384),(306,450),(292,560),(290,660),(322,742),(338,800),(322,960),(296-v,1130),(284-v,1222,1),(390,1240),(486,1232,1),(500,1120),(514,1232,1),(610,1240),(716+v,1222,1),(704+v,1130),(678,960),(662,800),(678,742),(710,660),(708,560),(694,450),(660,384),(600,352)],N)
    # la lumiere vient de droite, comme de trois quarts
    g+=forme([(612,372),(656,396),(688,456),(702,560),(702,660),(672,740),(652,780,1),(640,690),(660,600),(650,500)],'url(#tF)')
    g+=forme([(560,840),(652,822),(668,960),(694+v,1130),(704+v,1206,1),(610,1224),(530,1218,1),(548,1040)],'url(#tF)')
    g+=forme([(352,840),(440,846),(446,1000),(430,1222,1),(330-v,1212),(330-v,1080)],'url(#tF)','opacity=".55"')
    g+=forme([(336,772,1),(420,792),(500,796),(580,792),(664,772,1),(666,814,1),(580,834),(500,838),(420,834),(334,814,1)],N)
    g+=trait([(340,774),(420,793),(500,797),(580,793),(660,774)],5,M,2,2)+trait([(338,812),(420,832),(500,836),(580,832),(662,812)],4,F,2,2)
    g+=trait([(500,846),(500,1000),(500,1226)],8,F,2,4)+trait([(500,480),(500,640),(500,780)],5,F,2,2)
    g+=trait([(640,392),(686,500),(706,600),(704,670),(664,770)],10,P,0,2)+trait([(352,400),(304,540),(296,650),(330,770)],9,F)
    g+=trait([(284-v,1220),(390,1240),(484,1230)],6,M)+trait([(516,1230),(610,1240),(714+v,1220)],6,M)
    # le col releve : plus clair que les cheveux, sinon on lui voit une capuche
    g+=forme([(372,322,1),(430,300),(500,296),(570,300),(628,322,1),(652,392),(580,424),(500,432),(420,424),(348,392)],F,f'stroke="{N}" stroke-width="12"')+trait([(352,394),(424,424),(500,432),(576,424),(648,394)],9,N,2,2)
    # le cou, les oreilles, puis les cheveux en paquets
    g+=forme([(440,250),(560,250),(556,316,1),(444,316,1)],M)
    g+=forme([(398,196),(378,186),(372,214),(388,250),(408,246)],P)+forme([(606,196),(626,186),(632,214),(616,250),(596,246)],P)
    g+=forme([(404,232,1),(392,170),(398,112),(424,76),(414,48,1),(456,56),(480,28,1),(508,50),(552,26,1),(560,56),(606,62,1),(600,94),(618,130),(612,180),(600,236,1),(584,262,1),(566,250),(548,288,1),(524,262),(500,292,1),(478,262),(452,286,1),(436,250),(418,262,1)],N)
    for p,w,c in (([(594,104),(606,150),(598,210)],11,M),([(470,78),(440,140),(440,206)],13,F),([(520,66),(528,130),(516,206)],13,F),([(566,90),(574,150),(560,220)],11,'#66616a')): g+=trait(p,w,c,2,2)
    return g

def main():
    with sync_playwright() as p:
        b=p.chromium.launch(); page=b.new_page(viewport=dict(width=1000,height=1500))
        def rendre(d):
            page.set_content('<body style="margin:0">'+o.svg(d,1000,1500).replace('<svg ','<svg width="1000" height="1500" style="display:block" ',1))
            return sprite(Image.open(io.BytesIO(page.screenshot(omit_background=True))).convert('RGBA'),H,FENETRE)
        def monter(jambes,haut,descend):
            """Le haut du corps descend d'un pixel juste, sans que le visage se brouille."""
            im=Image.new('RGBA',jambes.size); im.alpha_composite(haut,(0,descend)); fond=jambes.copy(); fond.alpha_composite(im); im=X.contour(fond); im.paste((0,0,0,0),(0,0,im.width,1)); return im
        def respirer(im,taille=53):
            """Au-dessus de la ceinture, tout monte d'un pixel."""
            a=np.asarray(im).copy(); a[0:taille-1]=a[1:taille].copy(); return Image.fromarray(a)
        PAS0=corps.PAS[0]
        face=lambda v: X.poser(rendre(corps.manteau('a',v)),'insp')
        debout=monter(rendre(corps.jambe(*PAS0[0],LOIN)+corps.jambe(*PAS0[1],F)),face(0),0)
        arriere=monter(rendre(jambe_dos(452,0,LOIN)+jambe_dos(548,0,F)),rendre(dos()),0)
        lignes=[[debout,respirer(debout)],[arriere,respirer(arriere)]]
        for k in range(8):
            bas=1 if k%4 in (0,1) else 0; v=(22,28,16,10)[k%4]
            lignes[0].append(monter(rendre(jambe(500,1010,k+4,LOIN)+jambe(508,1010,k,F)),face(v),bas))
            lignes[1].append(monter(rendre(jambe_dos(452,k+4,LOIN)+jambe_dos(548,k,F)),rendre(dos((10,14,6,2)[k%4])),bas))
        b.close()
    l=lignes[0][0].width; planche=Image.new('RGBA',(l*10,H*2))
    for j,li in enumerate(lignes):
        for i,im in enumerate(li): planche.paste(im,(i*l,j*H))
    planche.save(SORTIE,optimize=True); print(planche.size,os.path.getsize(SORTIE))
if __name__=='__main__': main()
