from outils import *
import random
# La ville derriere les portraits : sale, trop haute, sous la pluie. Deux teintes, rouge pour les suspects, grise pour les autres.
def bloc(a,x,l,y,c,bord,vit,allum,pas=(34,46),taux=.1):
    """Un immeuble : corniche, reservoir ou antenne, fenetres eteintes, quelques-unes allumees."""
    o=f'<path d="M{x} 1300V{y}H{x+l}V1300Z" fill="{c}"/><path d="M{x-8} {y}H{x+l+8}V{y+16}H{x-8}Z" fill="{c}"/><path d="M{x+l*.78:.0f} {y+16}H{x+l}V1300H{x+l*.78:.0f}Z" fill="{bord}"/>'
    t=a.randrange(4)
    if t==0: o+=f'<path d="M{x+l*.3:.0f} {y}V{y-34}M{x+l*.3+44:.0f} {y}V{y-34}" stroke="{c}" stroke-width="7"/><path d="M{x+l*.3-12:.0f} {y-34}V{y-92}L{x+l*.3+22:.0f} {y-120}L{x+l*.3+56:.0f} {y-92}V{y-34}Z" fill="{c}"/>'
    elif t==1: o+=f'<path d="M{x+l*.5:.0f} {y}V{y-130}M{x+l*.5-20:.0f} {y-80}H{x+l*.5+20:.0f}M{x+l*.5-12:.0f} {y-104}H{x+l*.5+12:.0f}" stroke="{c}" stroke-width="6"/>'
    elif t==2: o+=f'<path d="M{x+l*.16:.0f} {y+2}V{y-46}H{x+l*.4:.0f}V{y+2}Z" fill="{c}"/>'
    for j in range(int((1200-y)//pas[1])):
        for i in range(int((l*.74-14)//pas[0])):
            r=a.random(); X=x+16+i*pas[0]; Y=y+34+j*pas[1]
            if r<taux: o+=f'<path d="M{X} {Y}h15v24h-15Z" fill="{allum}"/>'+(f'<path d="M{X} {Y}h15v{a.choice((8,12,17))}h-15Z" fill="{vit}"/>' if a.random()<.5 else '')
            elif r<.8: o+=f'<path d="M{X} {Y}h15v24h-15Z" fill="{vit}"/>'
    return o
def ville(t='r'):
    a=random.Random(39); r=t=='r'
    ciel,loin,bl,pres,bp,al=('url(#tR)','#b00a1f','#97081a','#5d0410','#3a020a',B) if r else ('url(#tFond)','#6b686d','#5c595e','#38353a','#242126',B)
    o=f'<rect width="1200" height="1200" fill="{ciel}"/>'
    # halo sale des projecteurs, fumee d'usine
    o+=f'<path d="M180 1200L-60 -20H220L330 1200ZM820 1200L1010 -20H1290L960 1200Z" fill="{"#ff3247" if r else "#a9a7ab"}" opacity=".28"/>'
    x=-30
    while x<1230: l=a.randrange(110,190); o+=bloc(a,x,l,a.randrange(330,560),loin,bl,bl,al,taux=.03); x+=l+a.randrange(-12,14)
    x=-60
    while x<1230:
        l=a.randrange(150,260); m=x+l/2; y=a.randrange(560,700)+(130 if 330<m<870 else 0); o+=bloc(a,x,l,y,pres,bp,bp,al,taux=.07); x+=l+a.randrange(-6,26)
    # fils electriques, pluie
    for y0,y1,f_ in ((470,520,90),(500,560,110),(640,600,80)): o+=f'<path d="M-10 {y0}Q600 {(y0+y1)/2+f_} 1210 {y1}" stroke="{N}" stroke-width="3.5" fill="none" opacity=".8"/>'
    for _ in range(150):
        X,Y,l=a.randrange(-40,1260),a.randrange(-60,1200),a.randrange(40,120); o+=f'<path d="M{X} {Y}l{-l*.2:.0f} {l}" stroke="{B if a.random()<.35 else N}" stroke-width="{a.choice((2,2,3))}" opacity="{a.choice((.3,.45,.55))}"/>'
    return o
