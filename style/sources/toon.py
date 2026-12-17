# Le style dessin anime 1930 : portraits SVG, marcheur anime, decors a l'aquarelle.
import sys,os
from playwright.sync_api import sync_playwright
E='#1a1614'; P='#f6ecd7'; G='#8f887c'; D='#2b2725'; R='#e0142a'
T=f'stroke="{E}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"'
def oeil(x,y,rx,ry,ouvert,reg=1,clair=P):
    if not ouvert: return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="{clair}" {T}/><path d="M{x-rx} {y+8}Q{x} {y+34} {x+rx} {y+8}" fill="none" {T}/>'
    px=x+6*reg; py=y+8
    return f'<ellipse cx="{x}" cy="{y}" rx="{rx}" ry="{ry}" fill="#fffaf0" {T}/><ellipse cx="{px}" cy="{py}" rx="{rx*.56}" ry="{ry*.6}" fill="{E}"/><path d="M{px} {py}L{px+rx*.7} {py-ry*.62}L{px+rx*.1} {py-ry*.75}Z" fill="#fffaf0"/>'
def insp(o,b):
    bouche=(f'<path d="M244 478Q290 500 352 470" fill="none" {T}/><path d="M356 458Q366 468 360 482" fill="none" {T}/>' if not b else
            f'<path d="M240 468Q296 486 356 462Q352 522 300 526Q250 524 240 468Z" fill="{E}" {T}/><path d="M266 506Q298 488 330 504Q318 521 300 521Q280 521 266 506Z" fill="{G}"/>')
    return f'''<path d="M40 730Q44 590 190 548L410 548Q556 590 560 730Z" fill="{G}" {T}/>
<path d="M226 545L300 660L374 545Z" fill="#fffaf0" {T}/><path d="M282 600L300 588L318 600L326 730H274Z" fill="{D}" {T}/>
<path d="M214 520L150 470Q120 560 166 640L262 700L300 650Z" fill="#b5ad9e" {T}/><path d="M386 520L450 470Q480 560 434 640L338 700L300 650Z" fill="#b5ad9e" {T}/>
<path d="M186 262Q152 420 214 506Q300 586 386 506Q448 420 414 262Z" fill="{P}" {T}/>
<path d="M178 424Q176 470 214 506Q300 586 386 506Q424 470 422 424Q398 410 372 432Q300 400 228 432Q202 410 178 424Z" fill="#d2c3a6"/><path d="M186 262Q152 420 214 506Q300 586 386 506Q448 420 414 262Z" fill="none" {T}/>
{oeil(256,338,38,58,o,1)}{oeil(340,338,38,58,o,1)}
<path d="M212 300Q256 276 298 312Q340 276 386 300L384 262H214Z" fill="{P}"/><path d="M216 322Q256 296 296 322M302 322Q342 296 380 322" fill="none" {T}/>
{bouche}
<path d="M252 420Q240 384 296 384Q356 384 346 420Q338 446 298 446Q260 446 252 420Z" fill="{P}" {T}/><path d="M274 402Q284 396 298 397" stroke="#fffaf0" stroke-width="9" stroke-linecap="round" fill="none"/>
<path d="M352 474L452 500L448 520L348 496Z" fill="#fffaf0" {T}/><path d="M446 496L474 503L469 528L441 520Z" fill="{R}" {T}/>
<path d="M486 496C520 462 452 430 486 392C516 358 560 396 530 418C506 432 498 396 534 372" fill="none" stroke="#fffaf0" stroke-width="13" stroke-linecap="round"/>
<path d="M176 244Q142 76 236 60Q280 56 302 92Q330 46 382 62Q462 92 424 244Z" fill="{D}" {T}/><path d="M204 190Q196 112 240 92" stroke="#8c857a" stroke-width="13" stroke-linecap="round" fill="none"/><path d="M302 92Q296 130 308 160" fill="none" stroke="{E}" stroke-width="9" stroke-linecap="round"/>
<path d="M170 196Q300 230 430 196L428 250H172Z" fill="{G}" {T}/>
<path d="M52 262Q60 214 160 228Q300 258 440 228Q540 214 548 262Q550 296 440 306Q300 322 160 306Q50 296 52 262Z" fill="{D}" {T}/><path d="M86 254Q110 240 160 248" stroke="#8c857a" stroke-width="11" stroke-linecap="round" fill="none"/>'''
def clara(o,b):
    cils=lambda x,s:f'<path d="M{x+s*30} 306L{x+s*56} 288M{x+s*36} 324L{x+s*64} 316M{x+s*20} 292L{x+s*38} 268" fill="none" {T}/>'
    bouche=(f'<path d="M262 452Q276 432 300 446Q324 432 338 452Q322 484 300 484Q278 484 262 452Z" fill="{E}" {T}/><path d="M284 466Q298 474 314 466" stroke="#a79d90" stroke-width="6" stroke-linecap="round" fill="none"/>' if not b else
            f'<path d="M260 446Q276 430 300 442Q324 430 340 446Q334 508 300 508Q266 508 260 446Z" fill="{E}" {T}/><path d="M276 484Q300 466 324 484Q316 502 300 502Q284 502 276 484Z" fill="#a79d90"/>')
    return f'''<path d="M300 70Q126 58 118 230Q74 282 112 336Q70 398 122 444Q150 500 214 476L390 476Q454 500 480 444Q530 398 488 336Q526 282 482 230Q474 58 300 70Z" fill="{D}" {T}/>
<path d="M262 470H338V590H262Z" fill="{P}" {T}/><path d="M262 520Q300 560 338 520V500H262Z" fill="#d2c3a6"/>
<path d="M30 730Q36 600 150 580Q240 570 262 540Q300 590 338 540Q360 570 450 580Q564 600 570 730Z" fill="{P}" {T}/>
<path d="M60 730Q70 660 128 654Q220 630 300 698Q380 630 472 654Q530 660 540 730Z" fill="{D}" {T}/>
<path d="M176 250Q160 400 220 466Q300 548 380 466Q440 400 424 250Z" fill="{P}" {T}/>
{oeil(246,342,40,56,o,-1)}{oeil(354,342,40,56,o,-1)}{cils(246,-1)}{cils(354,1)}
<path d="M206 262Q236 238 272 256M328 256Q364 238 394 262" fill="none" {T}/>
<path d="M290 404Q302 416 314 402" fill="none" {T}/><circle cx="206" cy="424" r="19" fill="#d8c9ad"/><circle cx="394" cy="424" r="19" fill="#d8c9ad"/><circle cx="372" cy="446" r="5" fill="{E}"/>{bouche}
<path d="M300 70Q150 62 138 220Q150 300 184 300Q178 246 236 222Q306 196 334 148Q346 214 416 236Q424 300 416 302Q462 290 462 220Q450 62 300 70Z" fill="{D}" {T}/>
<path d="M300 106Q206 104 178 190M318 138Q262 180 206 204M138 300Q122 330 146 356Q168 384 146 424M452 320Q470 346 448 372Q432 396 450 428" stroke="#8c857a" stroke-width="12" stroke-linecap="round" fill="none"/>
<path d="M182 452V474M418 452V474" {T}/><circle cx="182" cy="496" r="23" fill="{R}" {T}/><circle cx="418" cy="496" r="23" fill="{R}" {T}/><circle cx="175" cy="488" r="6" fill="#fffaf0"/><circle cx="411" cy="488" r="6" fill="#fffaf0"/>'''
def svg(x,l=600,h=720,style=''): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {l} {h}">{style}{x}</svg>'
t=f'stroke="{E}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"'
jambe=lambda c:f'<g class="{c}"><path d="M0 0Q10 40 -4 84" fill="none" stroke="{E}" stroke-width="13" stroke-linecap="round"/><path d="M-18 100Q-20 78 0 78Q34 80 40 100Z" fill="{D}" {t}/></g>'
bras=lambda c:f'<g class="{c}"><path d="M0 0Q-16 44 6 78" fill="none" stroke="{E}" stroke-width="13" stroke-linecap="round"/><circle cx="8" cy="88" r="17" fill="#fffaf0" {t}/><path d="M14 98Q22 108 14 116" fill="none" {t}/></g>'
marche=f'''<style>@keyframes a{{0%,100%{{transform:rotate(34deg)}}50%{{transform:rotate(-34deg)}}}}@keyframes b{{0%,100%{{transform:translateY(0) scaleY(1)}}25%,75%{{transform:translateY(-9px) scaleY(1.03)}}50%{{transform:translateY(0) scaleY(.98)}}}}
.j1{{animation:a .8s infinite ease-in-out}}.j2{{animation:a .8s -.4s infinite ease-in-out}}.c{{animation:b .8s infinite ease-in-out;transform-origin:150px 380px}}.b1{{animation:a .8s -.4s infinite ease-in-out}}.b2{{animation:a .8s infinite ease-in-out}}@media(prefers-reduced-motion:reduce){{*{{animation:none!important}}}}</style>
<g class="c"><g transform="translate(170 218)">{bras('b2')}</g><g transform="translate(138 318)">{jambe('j2')}</g><g transform="translate(164 318)">{jambe('j1')}</g>
<path d="M112 186Q84 270 80 340Q150 362 222 340Q214 260 190 186Z" fill="{G}" {t}/><path d="M92 270Q150 288 212 270" fill="none" stroke="{D}" stroke-width="13"/><path d="M106 190L92 158Q150 190 206 158L194 196Q150 216 106 190Z" fill="#b5ad9e" {t}/>
<path d="M98 92Q88 150 122 172Q160 190 194 168Q214 140 206 92Z" fill="{P}" {t}/><path d="M110 140Q110 162 130 172Q162 186 194 164Q206 150 206 134Q160 128 110 140Z" fill="#d2c3a6"/>
<ellipse cx="156" cy="112" rx="14" ry="22" fill="#fffaf0" {t}/><ellipse cx="186" cy="112" rx="13" ry="22" fill="#fffaf0" {t}/><ellipse cx="160" cy="116" rx="7" ry="13" fill="{E}"/><ellipse cx="190" cy="116" rx="7" ry="13" fill="{E}"/>
<ellipse cx="208" cy="136" rx="21" ry="15" fill="{P}" {t}/><path d="M160 162L214 170" stroke="{E}" stroke-width="13" stroke-linecap="round"/><path d="M164 162L206 168" stroke="#fffaf0" stroke-width="6" stroke-linecap="round"/><circle cx="216" cy="170" r="7" fill="{R}" {t}/>
<path d="M98 72Q90 8 136 10Q154 12 160 24Q176 6 196 14Q222 30 208 76Z" fill="{D}" {t}/><path d="M96 58Q152 72 212 58L210 78H98Z" fill="{G}" {t}/><path d="M46 84Q52 62 100 72Q150 82 206 70Q262 58 266 80Q262 100 206 100Q150 106 98 100Q46 100 46 84Z" fill="{D}" {t}/>
<g transform="translate(116 218)">{bras('b1')}</g></g>'''
open('marche.svg','w',encoding='utf-8').write(svg(marche,300,440))
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport=dict(width=750,height=900))
    for n,f in (('insp',insp),('clara',clara)):
        for v,(o,m) in dict(a=(1,0),b=(0,0),c=(1,1)).items():
            g.set_content(f'<body style="margin:0;background:transparent">{svg(f(o,m)).replace("<svg ","<svg width=750 height=900 ",1)}'); g.screenshot(path=f'p-toon-{n}-{v}.png',omit_background=True)
    g.set_content(f'<body style="margin:0;background:#777">{open("marche.svg",encoding="utf-8").read().replace("<svg ","<svg width=450 height=660 ",1)}'); g.wait_for_timeout(200); g.screenshot(path='marche.png')
    b.close()
