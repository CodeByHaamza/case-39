import sys,base64,json
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(args=['--use-gl=angle','--use-angle=swiftshader','--enable-webgl','--ignore-gpu-blocklist'])
    g=b.new_page(viewport=dict(width=1920,height=1080)); g.on('console',lambda m:print('>',m.text[:200])); g.on('pageerror',lambda e:print('!!',e))
    g.goto('file:///'+sys.argv[1]); g.wait_for_function("document.title=='pret'",timeout=110000)
    for n,d in g.evaluate('passes').items(): open(n+'.png','wb').write(base64.b64decode(d.split(',')[1]))
    json.dump(g.evaluate('zones'),open('zones.json','w'),indent=1); b.close()
