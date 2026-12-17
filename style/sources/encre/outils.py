# Encre : aplats, trame, traits qui s'affinent. Toile 1000 x 1200.
import math
N='#0a090b'; F='#3f3b3c'; M='#8d8482'; P='#dcd2cc'; B='#f6f0e8'; R='#e0142a'
def cr(pts,ferme=False,n=14):
    """Courbe qui passe par les points. Un point (x,y,1) est un angle vif."""
    q=[(p[0],p[1]) for p in pts]; c=[len(p)>2 and p[2] for p in pts]; L=len(q); out=[]
    for i in range(L if ferme else L-1):
        a,b=q[i],q[(i+1)%L]
        pa=q[(i-1)%L] if (ferme or i>0) else a; pb=q[(i+2)%L] if (ferme or i<L-2) else b
        if c[i]: pa=a
        if c[(i+1)%L]: pb=b
        for k in range(n):
            t=k/n; t2=t*t; t3=t2*t; s=.5
            h1=2*t3-3*t2+1; h2=-2*t3+3*t2; h3=t3-2*t2+t; h4=t3-t2
            out.append(tuple(h1*a[j]+h2*b[j]+h3*s*(b[j]-pa[j])+h4*s*(pb[j]-a[j]) for j in (0,1)))
    if not ferme: out.append(q[-1])
    return out
def d(p,ferme=True): return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in p)+('Z' if ferme else '')
def forme(pts,c=N,x=''): return f'<path d="{d(cr(pts,True))}" fill="{c}" {x}/>'
def trait(pts,w=10,c=N,deb=0,fin=0,x='',ou=.45):
    """Trait de plume : w au plus large (a la fraction ou), deb et fin aux bouts."""
    p=cr(pts); L=[0]
    for a,b in zip(p,p[1:]): L.append(L[-1]+math.dist(a,b))
    T=L[-1] or 1; g=[];r=[]
    for i,(x0,y0) in enumerate(p):
        a=p[max(0,i-1)]; b=p[min(len(p)-1,i+1)]; dx,dy=b[0]-a[0],b[1]-a[1]; l=math.hypot(dx,dy) or 1
        t=L[i]/T; e=(deb+(w-deb)*math.sin(min(1,t/ou)*math.pi/2)) if t<ou else (fin+(w-fin)*math.cos((t-ou)/(1-ou)*math.pi/2)); e/=2
        g.append((x0-dy/l*e,y0+dx/l*e)); r.append((x0+dy/l*e,y0-dx/l*e))
    return f'<path d="{d(g+r[::-1])}" fill="{c}" {x}/>'
def trame(i,fond,point,pas=11,r=3.1,ang=45): return f'<pattern id="{i}" width="{pas}" height="{pas}" patternUnits="userSpaceOnUse" patternTransform="rotate({ang})"><rect width="{pas}" height="{pas}" fill="{fond}"/><circle cx="{pas/2}" cy="{pas/2}" r="{r}" fill="{point}"/></pattern>'
DEFS='<defs>'+trame('tM',M,'#6f6765',11,2.7)+trame('tF','#4d4849',N,11,3.5)+trame('tP',P,'#b9aeaa',11,2.4)+trame('tFond','#8b8a8e','#4b494d',11,3.2)+trame('tR',R,'#8d0414',13,3.6)+'</defs>'
def svg(dedans,l=1000,h=1200,fond=''): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {l} {h}">{DEFS}{fond}{dedans}</svg>'
BANDES='<rect width="1000" height="1200" fill="url(#tFond)"/><path d="M0 330L560 0H820L0 520ZM0 860L1000 250V470L0 1090Z" fill="#575257"/>'
