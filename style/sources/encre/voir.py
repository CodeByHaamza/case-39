# voir.py sortie largeur nom[:fond[:x,y,l,h]] ... : rend cote a cote
import sys,importlib
from playwright.sync_api import sync_playwright
import outils as o
def main():
    out,l=sys.argv[1],int(sys.argv[2]); cs=[]
    for a in sys.argv[3:]:
        s=a.split(':'); m,_,f=s[0].partition('.'); mod=importlib.import_module(m); ar=f.split('-'); dess=getattr(mod,ar[0])(*ar[1:])
        fd={'g':o.BANDES,'r':'<rect width="1000" height="1200" fill="url(#tR)"/>','n':'<rect width="1000" height="1600" fill="#56525c"/>','':''}[s[1] if len(s)>1 else 'g']
        v=o.svg(dess,fond=fd)
        if len(s)>2: x,y,w,h=map(int,s[2].split(',')); v=v.replace('viewBox="0 0 1000 1200"',f'viewBox="{x} {y} {w} {h}"'); r=h/w
        else: r=1.2
        cs.append(f'<div style="width:{l}px;height:{int(l*r)}px;float:left;margin-right:6px">{v}</div>')
    with sync_playwright() as p:
        b=p.chromium.launch(); g=b.new_page(viewport=dict(width=(l+6)*len(cs),height=100)); g.set_content('<body style="margin:0;background:#fff">'+''.join(cs)); g.screenshot(path=out,full_page=True); b.close()
main()
