# prendre.py largeur hauteur sortie [page style perso dial carte menu fin] : capture chaque option dans la vraie scene
import sys,os,threading,http.server,functools
from playwright.sync_api import sync_playwright
D=os.path.join(os.path.dirname(os.path.abspath(__file__)),'page')
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=D)); threading.Thread(target=srv.serve_forever,daemon=True).start()
W,HH,out=int(sys.argv[1]),int(sys.argv[2]),sys.argv[3]; quoi=sys.argv[4:]
ATT=dict(style=900,perso=1100,dial=5200,carte=1200,menu=1500)
with sync_playwright() as p:
    b=p.chromium.launch(); c=b.new_context(viewport=dict(width=W,height=HH),has_touch=W<600,is_mobile=W<600,reduced_motion='reduce' if 'calme' in quoi else 'no-preference'); g=c.new_page(); err=[]
    g.on('console',lambda m: err.append(m.text) if m.type=='error' and '404' not in m.text else None); g.on('pageerror',lambda e: err.append(str(e)))
    g.goto(f'http://127.0.0.1:{srv.server_port}/index.html'); g.wait_for_timeout(2000)
    if 'page' in quoi: g.screenshot(path=f'{out}-page.png')
    for grp in [q for q in quoi if q.split(':')[0] in ATT]:
        grp,_,un=grp.partition(':')
        n=g.locator(f'#g-{grp}').locator('xpath=..').locator('.option')
        for i in range(n.count()):
            k=n.nth(i).get_attribute('data-o')
            if un and k!=un: continue
            n.nth(i).evaluate('x=>x.click()'); g.wait_for_timeout(ATT[grp]+(2200 if k=='carton' else 0))
            g.locator('#scene').screenshot(path=f'{out}-{grp}-{k}.png')
            if grp=='dial' and 'reps' in quoi:
                try: g.wait_for_selector('.reps button',timeout=9000)
                except Exception: print('pas de reponses',k); continue
                g.wait_for_timeout(1100); g.locator('.reps button').nth(1).hover(); g.wait_for_timeout(450); g.locator('#scene').screenshot(path=f'{out}-reps-{k}.png')
                g.locator('.reps button').nth(0).click(); g.wait_for_timeout(1500); g.locator('#scene').screenshot(path=f'{out}-suite-{k}.png')
    if 'fin' in quoi:
        g.evaluate("()=>scrollTo(0,9e6)"); g.wait_for_timeout(700); g.screenshot(path=f'{out}-fin.png')
    print(err[:8], 'deb', g.evaluate("()=>document.documentElement.scrollWidth-innerWidth")); b.close()
