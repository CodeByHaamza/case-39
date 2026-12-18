# python combat.py [--apercu fichier] : les planches du corps a corps de l'affaire 3.
# lui.png va dans jeu/documents/3 : a elle seule elle dirait qui c'est, le serveur ne la donne qu'apres l'accusation.
# moi.png, l'inspecteur de dos, aussi : il n'a pas sa place dans un jeu ou rien n'annonce qu'on se battra.
import io,os,sys
from PIL import Image
from playwright.sync_api import sync_playwright
import outils as o, nils as NI, corps, pixels as X
from corps import CF, place, pantalon, soulier
from inspecteur import dos
from outils import *
from export import sprite
ICI=os.path.dirname(os.path.abspath(__file__)); SORTIE=os.path.join(ICI,'..','..','..','jeu','documents','3','combat')
TOILE=1400; ECHELLE=.2
BOIS='#3b2a26'

def poing(x,y,r=40,c=P,ph=1,dos=False):
    """Un poing ferme. De face, les doigts font le tour du manche ; de dos, on ne voit que les jointures."""
    g=forme([(x-r,y-r*.5),(x-r*.6,y-r*.95),(x+r*.6,y-r*.95),(x+r,y-r*.5),(x+r*1.02,y+r*.4),(x+r*.6,y+r*.95),(x-r*.6,y+r*.95),(x-r*1.02,y+r*.4)],c,CF)
    if dos:
        g+=forme([(x-r*.98,y+r*.2),(x,y+r*.42),(x+r*.98,y+r*.2),(x+r*.96,y+r*.5),(x+r*.6,y+r*.9),(x-r*.6,y+r*.9),(x-r*.96,y+r*.5)],M)
        return g+''.join(trait([(x+a*r,y-r*.96),(x+a*r*.96,y-r*.5)],9,N,3,1) for a in (-.5,0,.5))
    g+=forme([(x+r*.3*ph,y-r*.8,1),(x+r*.9*ph,y-r*.4),(x+r*.9*ph,y+r*.4),(x+r*.4*ph,y+r*.85,1),(x+r*.55*ph,y)],'url(#tM)')
    return g+''.join(trait([(x-r*.5*ph,y+a*r),(x+r*.92*ph,y+(a+.08)*r)],9,N,2,3) for a in (-.45,.02,.5))
def paume(x,y,a=0):
    """La main ouverte, qui tient l'autre a distance."""
    d=''.join(trait([(x+dx*.5,y-18),(x+dx,y-l)],30,N,30,24)+trait([(x+dx*.5,y-18),(x+dx,y-l)],16,P,16,12) for dx,l in ((-40,74),(-14,92),(14,90),(40,72)))
    d+=trait([(x+30,y+14),(x+66,y-24)],32,N,32,26)+trait([(x+30,y+14),(x+64,y-22)],18,P,18,13)
    return f'<g transform="rotate({a} {x} {y})">{d}'+forme([(x-38,y-30),(x+38,y-30),(x+42,y+16),(x+22,y+46),(x-22,y+46),(x-42,y+16)],P,CF)+trait([(x-22,y-4),(x+4,y+10),(x+22,y+4)],6,M,1,1)+'</g>'
def manche(pts,a=78,b=56,poignet=True):
    """Une manche de toile blanche, de l'epaule au poignet ; plus large au bout, elle vient vers nous."""
    w=max(a,b); g=trait(pts,w,N,a,b,ou=.5)+trait(pts,w-22,B,a-22,b-22,ou=.5)
    if len(pts)>2:
        (x0,y0),(x1,y1)=pts[-2:]; dx,dy=x1-x0,y1-y0; g+=trait([(x0+dx*.1+8,y0+dy*.1+12),(x0+dx*.5+8,y0+dy*.5+12),(x0+dx*.85+6,y0+dy*.85+8)],(b-20)*.36,M,1,1)
    return g
def couteau(x,y,a,k=1.):
    """Le couteau a pain : une longue lame a dents, un manche de bois. La main est en (x, y), la pointe vers le haut a 0 degre."""
    dents=[]
    for i in range(10): dents+=[(20,-60-i*27,1),(13,-74-i*27,1)]
    lame=forme([(-20,-44,1),(-22,-300),(-10,-352),(8,-366,1),(20,-330,1),*reversed(dents),(20,-44,1)],B,f'stroke="{N}" stroke-width="9" stroke-linejoin="round"')
    lame+=forme([(-20,-48,1),(-21,-296),(-10,-344),(0,-330,1),(-6,-200),(-6,-48,1)],M)
    manch=forme([(-22,-50,1),(22,-50,1),(24,70),(10,92),(-12,92),(-24,70)],BOIS,CF)+trait([(0,-34),(0,64)],7,M,5,5)
    return f'<g transform="translate({x} {y}) rotate({a}) scale({k})">{manch}{lame}</g>'

def tronc():
    """Le corps de corps.nils(), sans les bras, sur des jambes ecartees."""
    g=pantalon((570,830),(650,1400),'#1d1b1e',132,104)+soulier(664)+pantalon((430,830),(350,1400),M,134,106,pli=N)+soulier(354)
    g+=forme([(346,470,1),(344,600),(372,740),(374,880,1),(500,900),(628,880,1),(632,740),(660,600),(660,470,1)],B,CF)+forme([(606,490,1),(660,480,1),(660,600),(632,740),(626,880,1),(584,890,1),(604,700)],'url(#tM)')
    g+=forme([(366,790,1),(500,806),(638,790,1),(664,960),(660,1130,1),(500,1150),(344,1130,1),(342,960)],P,CF)+forme([(590,800,1),(638,792,1),(664,960),(658,1130,1),(600,1140,1),(612,960)],'url(#tM)')+trait([(364,796),(500,814),(640,796)],15,N,10,10)
    for y in (580,660,740): g+=f'<circle cx="470" cy="{y}" r="8" fill="{M}" stroke="{N}" stroke-width="4"/><circle cx="530" cy="{y}" r="8" fill="{M}" stroke="{N}" stroke-width="4"/>'
    return g
def buste(e,x=302,y=30,a=0):
    """La tete et les epaules. a : il rentre la tete, ou il la perd."""
    t=f'translate(18 34) rotate({a} 500 760)'
    g=place(x,y,.41,NI.buste()+f'<g transform="{t}">{NI.tete(e)}{inquiet(e)}{NI.cheveux()}</g>'+NI.torchon())
    # la veste continue : on ne voit pas ou le buste s'arrete
    return g+forme([(x+50,y+470,1),(x+310,y+470,1),(x+336,y+560,1),(x+62,y+560,1)],B)+trait([(x+128,y+430),(x+150,y+520),(x+150,y+740)],8,N,3,3)
def inquiet(e):
    """Par-dessus son visage de tous les jours : les sourcils remontent au milieu, et la bouche ne sourit plus."""
    g=forme([(470,384,1),(636,386,1),(640,446,1),(590,440),(530,430),(470,444,1)],P)+forme([(300,392,1),(414,384,1),(412,444,1),(366,434),(304,450,1)],P)
    g+=trait([(462,392),(524,398),(584,416),(632,452)],21,'#6f6765',15,3,ou=.2)+trait([(414,392),(372,402),(332,420),(304,450)],19,'#6f6765',14,3,ou=.2)+trait([(424,356),(446,364),(470,354)],7,M,1,1)
    g+=forme([(350,652,1),(440,640),(536,626,1),(556,690),(540,724,1),(440,744),(352,722,1)],P)
    if 'c' in e: return g+forme([(400,670),(440,658),(484,668),(498,706),(474,736),(432,742),(398,716)],N)+forme([(410,680),(442,672),(478,680),(474,692),(414,694)],B)
    return g+forme([(378,680,1),(440,668),(510,670,1),(512,702,1),(440,712),(382,706,1)],N)+forme([(390,686,1),(440,678),(500,679,1),(501,695,1),(440,702),(392,699,1)],B)+''.join(trait([(x,680),(x,702)],4,N,2,2) for x in (414,440,468))
pan=forme([(600,396,1),(664,400),(690,440,1),(686,540),(694,650,1),(606,654,1),(610,540)],R,CF)+forme([(654,404,1),(690,440,1),(686,540),(692,648,1),(656,650,1),(664,540)],'url(#tR)')+trait([(612,470),(684,476)],7,B,6,6)+trait([(612,610),(690,610)],7,B,6,6)
penche=lambda d,a,x=0,y=0: f'<g transform="translate({x} {y}) rotate({a} 500 1150)">{d}</g>'

# L'epaule de la main au couteau est a droite de l'image, l'autre a gauche.
D,L=(650,492),(354,492)
def garde():
    g=tronc()+buste('a',a=3)+pan
    g+=manche([L,(250,610),(212,470)],80,60)+paume(206,420,-8)
    return penche(g+couteau(742,520,14,.86)+manche([D,(780,650),(744,560)],80,62)+poing(742,520,42),0)
def arme_d():
    """Le bras part loin a droite, la lame en l'air."""
    g=tronc()+buste('d',a=-5)+pan+manche([L,(268,620),(330,700)],80,60)+poing(342,704,40,ph=-1)
    return penche(g+couteau(900,290,24,.86)+manche([D,(850,520),(896,336)],82,66)+poing(900,290,46),4,18)
def arme_g():
    """Le bras croise devant lui, la lame a gauche."""
    g=tronc()+buste('d',a=6)+pan+manche([L,(290,640),(330,760)],80,60)+poing(336,770,40,ph=-1)
    return penche(g+couteau(120,330,-24,.86)+manche([D,(470,650),(160,374)],82,66)+poing(120,330,46,ph=-1),-4,-14)
def passe_d():
    """Le coup est parti dans le vide, vers nous, a droite : il suit son bras."""
    g=tronc()+buste('dc',a=10)+manche([L,(220,560),(130,620)],78,58)+paume(112,600,-60)
    return penche(g+manche([D,(770,640),(846,760)],84,96)+couteau(862,800,128,1)+poing(862,800,60),8,30,36)
def passe_g():
    g=tronc()+buste('dc',a=-12)+manche([L,(230,600),(250,500)],78,58)+paume(252,470,-20)
    return penche(g+manche([D,(430,690),(200,780)],84,96)+couteau(160,812,-128,1)+poing(160,812,60,ph=-1),-8,-30,36)
def touche():
    """La tete part en arriere, les bras s'ouvrent."""
    g=tronc()+buste('bc',296,16,-17)+pan+manche([L,(230,570),(140,680)],78,58)+paume(122,696,-120)
    return penche(g+couteau(884,700,100,.86)+manche([D,(780,600),(876,690)],80,62)+poing(884,700,42),-5,-10,-6)
def regarde():
    """Il regarde ce qu'il a dans la main."""
    g=tronc()+buste('d',302,44,-6)+pan+manche([L,(280,640),(340,740)],80,60)+poing(350,748,40,ph=-1)
    return penche(g+couteau(640,640,-62,.86)+manche([D,(760,620),(664,660)],80,62)+poing(640,640,42),0)
def assis():
    """Par terre, le dos contre quelque chose de droit, les genoux hauts. Le couteau n'est plus la."""
    bas=-620; jambe=lambda x,x1,c: trait([(500+(x-500)*.5,1330),(x,1060),(x1,1390)],128,N,128,100,ou=.4)+trait([(500+(x-500)*.5,1330),(x,1060),(x1,1390)],104,c,104,78,ou=.4)
    g=forme([(380,1060,1),(356,1200),(340,1420,1),(660,1420,1),(644,1200),(620,1060,1)],P,CF)
    g=f'<g transform="translate(0 {-bas-90})">'+forme([(372,480,1),(356,600),(366,740),(362,900,1),(640,900,1),(636,740),(648,600),(632,480,1)],B,CF)+buste('b',300,40,-13)+'</g>'+g
    g+=jambe(350,300,'#4d4849')+jambe(650,706,'#2c2a2e')+soulier(318)+f'<g transform="translate(1404 0) scale(-1 1)">{soulier(698)}</g>'
    return g+manche([(354,1030),(262,1120),(350,1060)],72,52)+paume(372,1066,64)+manche([(650,1030),(744,1130),(650,1068)],72,52)+paume(632,1076,-70)

LUI=[garde,arme_d,arme_g,passe_d,passe_g,touche,regarde]

# --- L'inspecteur de dos : les poings devant lui, la tete rentree dans le col
def bras_sombre(pts,a=104,b=70): return trait(pts,a+16,M,a+16,b+14,ou=.5)+trait(pts,a,N,a,b,ou=.5)+trait([(x+14,y+6) for x,y in pts],a*.3,F,a*.3,b*.3,ou=.5)
gauche=bras_sombre([(312,470),(212,420),(250,236)])+poing(252,196,50,dos=True)
droite=bras_sombre([(690,470),(792,420),(752,236)])+poing(750,196,50,dos=True)
def moi_garde(): return gauche+droite+dos()
# Le bras part devant lui : d'ici, il monte, il rapetisse, et il passe derriere sa tete.
def moi_gauche(): return droite+bras_sombre([(352,470),(330,210),(474,-60)],112,52)+poing(486,-104,44,dos=True)+penche(dos(),5,16)
def moi_droite(): return gauche+bras_sombre([(650,470),(672,210),(528,-60)],112,52)+poing(516,-104,44,dos=True)+penche(dos(),-5,-16)
def moi_baisse(): return bras_sombre([(330,440),(276,600),(280,900)],130,110)+bras_sombre([(672,440),(728,600),(722,900)],130,110)+dos()
def moi_recule(): return bras_sombre([(330,440),(276,600),(280,900)],130,110)+bras_sombre([(672,440),(800,520),(742,330)])+poing(738,300,48,dos=True)+penche(dos(),5,10)
MOI=[moi_garde,moi_gauche,moi_droite,moi_baisse,moi_recule]

def main(apercu=None):
    os.makedirs(SORTIE,exist_ok=True)
    with sync_playwright() as p:
        b=p.chromium.launch(); page=b.new_page(viewport=dict(width=TOILE,height=1500))
        def rendre(dess,dy=0,h=294,fen=(50,1350),garde=None):
            page.set_content('<body style="margin:0">'+o.svg(f'<g transform="translate(200 {dy})">{dess}</g>',TOILE,1500).replace('<svg ',f'<svg width="{TOILE}" height="1500" style="display:block" ',1))
            im=X.contour(sprite(Image.open(io.BytesIO(page.screenshot(omit_background=True))).convert('RGBA'),h,fen))
            return im.crop((0,0,im.width,garde or im.height))
        def bande(nom,images):
            l,h=images[0].size; t=Image.new('RGBA',(l*len(images),h)); [t.paste(x,(i*l,0)) for i,x in enumerate(images)]
            t.save(os.path.join(SORTIE,nom),optimize=True); print(nom,t.size,(l,h),os.path.getsize(os.path.join(SORTIE,nom))); return t
        lui=bande('lui.png',[rendre(f(),garde=210) for f in LUI])
        moi=bande('moi.png',[rendre(f(),420,323,(200,1200),200) for f in MOI])
        fin=rendre(assis(),0,118,(150,1250)); fin=fin.crop(fin.getbbox()); fin.save(os.path.join(SORTIE,'assis.png'),optimize=True); print('assis',fin.size)
        b.close()
    if apercu:
        fond=Image.open(os.path.join(ICI,'..','..','..','jeu','public','img','lieu-table.webp')).convert('RGBA'); fond.alpha_composite(Image.new('RGBA',fond.size,(12,11,16,96)))
        vues=[]
        for i,j,dx in ((0,0,0),(1,0,0),(2,0,0),(3,0,-58),(4,0,58),(3,1,-58),(5,2,0),(6,4,-50)):
            v=fond.copy(); l=lui.width//len(LUI); m=moi.width//len(MOI)
            v.alpha_composite(lui.crop((i*l,0,i*l+l,210)),(192-l//2,12)); v.alpha_composite(moi.crop((j*m,0,j*m+m,200)),(192-m//2+dx,16)); vues.append(v)
        v=fond.copy(); v.alpha_composite(fin,(110-fin.width//2,168-fin.height)); m=moi.width//len(MOI); v.alpha_composite(moi.crop((3*m,0,4*m,200)),(192-m//2+70,16)); vues.append(v)
        t=Image.new('RGB',(384*3,216*3)); [t.paste(v.convert('RGB'),(i%3*384,i//3*216)) for i,v in enumerate(vues)]; t.resize((t.width*2,t.height*2),0).save(apercu)
if __name__=='__main__': main(sys.argv[sys.argv.index('--apercu')+1] if '--apercu' in sys.argv else None)
