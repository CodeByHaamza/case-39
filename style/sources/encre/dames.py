from outils import *
# Ce que les visages de femmes ont en commun : un oeil plus grand, des cils, des levres. Toile 1000 x 1200, tournees vers la gauche.
def oeilf(i,x,y,l,h,e,ix=0,iy=0,tombe=.3,iris=25,sens=1,peau=P,w=15,fard='url(#tM)',cils=2):
    """Un oeil de femme. sens : 1 le coin exterieur est a droite. e : humeur, b = ferme."""
    q=lambda p:[(x+a*l*sens,y+b*h)+((1,) if r else ()) for a,b,*r in p]
    if 'b' in e:
        o=forme(q([(-1.02,.1,1),(-.45,-.95),(.4,-1.05),(1.08,-.15,1),(.5,.75),(-.4,.85)]),fard)+trait(q([(-1.04,.1),(-.4,.84),(.45,.74),(1.14,-.2)]),w,N,4,3)
        for a,b,c2,d2 in ((.35,.8,.48,1.22),(.7,.5,.92,.88))[:cils]: o+=trait(q([(a,b),(c2,d2)]),7,N,7,1)
        return o
    blanc=q([(-1,.32,1),(-.45,-.7),(.35,-.92),(1,-.16,1),(.5,.74),(-.4,.84)]); o=forme(q([(-1.0,.2,1),(-.5,-1.15),(.4,-1.45),(1.22,-.4,1),(.9,-.2),(0,-.5)]),fard)
    o+=f'<defs><clipPath id="o{i}"><path d="{d(cr(blanc,True))}"/></clipPath></defs>'+forme(blanc,B)
    cx,cy=x+ix,y+iy
    o+=f'<g clip-path="url(#o{i})"><circle cx="{cx}" cy="{cy}" r="{iris}" fill="{N}"/><path d="M{cx-iris*.72:.1f} {cy+iris*.2:.1f}A{iris*.74:.1f} {iris*.74:.1f} 0 0 0 {cx+iris*.72:.1f} {cy+iris*.2:.1f}Z" fill="{M}"/><circle cx="{cx}" cy="{cy+1}" r="{iris*.42:.1f}" fill="{N}"/><circle cx="{cx-iris*.36:.1f}" cy="{cy-iris*.36:.1f}" r="{iris*.3:.1f}" fill="{B}"/>'
    o+=forme(q([(-1.3,-1.6,1),(1.3,-1.6,1),(1.3,-1.0+tombe*1.3,1),(0,-1.02+tombe*1.3),(-1.3,-.3+tombe*1.3,1)]),peau)+'</g>'
    h1=tombe*1.15
    o+=trait(q([(-1.06,.36),(-.5,-.72+h1*.9),(.35,-.98+h1),(1.0,-.24+h1*.2),(1.32,-.62)]),w,N,4,1,ou=.55)
    o+=trait(q([(-.8,.58),(-.2,.98),(.5,.8),(1.0,-.1)]),5,N,1,3)
    for a,b,c2,d2 in ((.55,-.86+h1,.78,-1.3+h1*.7),(.86,-.5+h1*.6,1.14,-.98+h1*.5))[:cils]: o+=trait(q([(a,b),(c2,d2)]),8,N,8,1)
    return o
def sourcilf(pts,w=13,c=N): return trait(pts,w,c,7,1,ou=.35)
def nezf(dx=0,dy=0,fort=0):
    """Un nez court : l'arete, la narine, l'ombre dessous."""
    t=f'translate({dx} {dy})'
    return f'<g transform="{t}">'+trait([(404,500),(392,548),(372-fort,588),(384,606)],8,N,1,6,ou=.8)+forme([(386,604,1),(414,612),(440,602,1),(430,622),(404,626)],N)+trait([(434,582),(448,588),(448,602)],5,N)+forme([(410,520,1),(428,560),(450,590),(440,604),(420,610,1),(426,580)],'url(#tM)')+'</g>'
def levres(e,c=M,sombre=F,dx=0,dy=0,k=1.0,sourire=0):
    """La bouche, de trois quarts. c : le rouge ou le gris des levres."""
    s=sourire; o=f'<g transform="translate({dx} {dy}) translate(436 680) scale({k}) translate(-436 -680)">'
    if 'c' in e:
        o+=forme([(366,668-s,1),(402,652),(424,658),(448,650),(512,664-s,1),(492,704),(444,726),(396,712)],N)+forme([(384,670),(424,666),(496,668),(480,682),(424,684),(396,682)],B)+forme([(398,704),(440,700),(486,698),(462,722),(430,724)],c)
        return o+trait([(364,668-s),(400,650),(424,656),(450,648),(514,663-s)],10,c,2,2)+'</g>'
    o+=forme([(370,674-s,1),(402,656),(424,662),(448,654),(508,670-s,1),(480,696),(440,708),(396,700)],c,f'stroke="{N}" stroke-width="5" stroke-linejoin="round"')
    o+=forme([(370,674-s,1),(402,656),(424,662),(448,654),(508,670-s,1),(440,678)],sombre,'opacity=".55"')+trait([(362,674-s),(400,677),(424,681),(448,676),(516,669-s)],8,N,2,3)+trait([(404,694),(430,698),(452,693)],4,B,1,1)
    return o+trait([(408,726),(436,731),(462,724)],6,N,1,1)+'</g>'
