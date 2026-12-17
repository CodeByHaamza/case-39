# Deux portraits peints (gris + un rouge). Sortie : html -> png 1200x1440, avec et sans fond.
STORE=''.join(f'<rect x="-120" y="{-60+i*78}" width="900" height="40" fill="#b9b5ab" opacity="{.5 if i%3 else .34}"/>' for i in range(12))
FOND=f'''<rect width="600" height="720" fill="#17161a"/><g transform="rotate(-9 300 360)" filter="url(#f9)" opacity=".55">{STORE}</g><rect width="600" height="720" fill="url(#vig)"/>'''
DEFS='''<defs><filter id="f2"><feGaussianBlur stdDeviation="2"/></filter><filter id="f4"><feGaussianBlur stdDeviation="4"/></filter><filter id="f9"><feGaussianBlur stdDeviation="8"/></filter><filter id="f18" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter>
<radialGradient id="vig" cx=".38" cy=".4" r=".75"><stop offset=".35" stop-color="#17161a" stop-opacity="0"/><stop offset="1" stop-color="#0c0b0e" stop-opacity=".92"/></radialGradient>
<linearGradient id="peau"><stop offset="0" stop-color="#f1ece1"/><stop offset=".42" stop-color="#cfc9bd"/><stop offset=".62" stop-color="#7e7871"/><stop offset="1" stop-color="#2c2a2c"/></linearGradient>
<linearGradient id="feutre" x2="1" y2=".25"><stop offset="0" stop-color="#8f8b86"/><stop offset=".4" stop-color="#55524f"/><stop offset="1" stop-color="#1b1a1d"/></linearGradient>
<linearGradient id="drap"><stop offset="0" stop-color="#8d8983"/><stop offset=".45" stop-color="#4d4a48"/><stop offset="1" stop-color="#18171a"/></linearGradient></defs>'''

def inspecteur(yeux=1,bouche=0,fond=1):
    oeil=('<path d="M236 328Q252 317 272 326L270 333Q252 336 238 333Z" fill="#e8e2d6"/><circle cx="256" cy="327" r="5.6" fill="#141216"/><circle cx="254" cy="325" r="1.8" fill="#fff"/><path d="M330 327Q346 320 362 328L358 333Q344 335 332 332Z" fill="#8f8a82"/><circle cx="343" cy="328" r="5" fill="#0f0e11"/>' if yeux else '<path d="M236 331Q253 337 272 331M330 331Q346 336 362 331" stroke="#a09a90" stroke-width="3" fill="none"/>')
    b=('<path d="M262 433Q284 427 300 431Q318 427 338 434" stroke="#2a2527" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M276 447Q300 455 322 446" stroke="#6b655f" stroke-width="5" fill="none" opacity=".7"/>' if not bouche else '<path d="M264 431Q300 424 338 433Q318 456 298 455Q276 452 264 431Z" fill="#1a1517"/><path d="M276 433Q300 429 324 434L320 439Q300 436 280 439Z" fill="#d9d3c8"/>')
    return f'''{FOND if fond else ''}<g>
<path d="M0 720L22 612Q60 570 205 520L395 520Q540 570 582 612L604 720Z" fill="url(#drap)"/>
<path d="M22 612Q60 570 160 535L150 560Q80 590 48 640L40 720H0Z" fill="#b9b4ab" opacity=".65" filter="url(#f4)"/>
<path d="M232 480H368V580L300 660L232 580Z" fill="#2a282a"/><path d="M232 480H290L270 560L246 590L232 560Z" fill="#8b857c"/>
<path d="M246 560L300 640L354 560L372 720H228Z" fill="#dcd7cc"/><path d="M318 615L354 560L372 720H310Z" fill="#5d5955"/><path d="M286 612L300 598L314 612L322 720H278Z" fill="#1c1a1d"/><path d="M286 612L300 598L304 612L296 720H278Z" fill="#4a4746"/>
<path d="M205 520L152 384L236 424L262 560L214 640Z" fill="#a39e95"/><path d="M205 520L152 384L178 396L228 530L214 640Z" fill="#dad5ca"/><path d="M395 520L444 382L366 424L338 560L392 640Z" fill="#39373a"/><path d="M444 382L366 424L350 496L372 450L432 410Z" fill="#6f6a66"/>
<path d="M214 640L262 560L286 720H150Z" fill="#6f6b67"/><path d="M392 640L338 560L316 720H470Z" fill="#242226"/><path d="M214 640L262 560L268 580L222 660L200 720H180Z" fill="#c8c3b8" opacity=".8"/>
<path d="M196 300Q180 296 184 330Q190 372 208 372Z" fill="#bdb6aa"/><path d="M404 300Q420 298 416 330Q410 368 394 372Z" fill="#232124"/>
<path d="M202 250V366Q206 414 238 458Q270 500 300 502Q332 500 362 458Q394 414 398 366V250Z" fill="url(#peau)"/>
<path d="M318 300L398 290V366Q394 414 362 458Q332 500 300 502Q330 470 336 432Q346 392 332 372Z" fill="#1e1c1f" opacity=".5" filter="url(#f2)"/>
<path d="M204 372Q222 384 234 420Q246 456 280 486Q300 496 330 488L362 458Q332 500 300 502Q270 500 238 458Q206 414 204 372Z" fill="#4c4744" opacity=".55" filter="url(#f4)"/>
<path d="M214 352Q232 372 262 372Q244 392 222 390Z" fill="#fffaf0" opacity=".5" filter="url(#f4)"/>
<path d="M296 318L286 388Q288 404 304 404Q324 402 324 392Q318 350 312 318Z" fill="#ddd6ca"/><path d="M306 318L324 392Q322 404 304 404Q312 392 306 372Z" fill="#37332f"/><path d="M284 396Q292 408 306 407Q320 406 326 396" stroke="#3a3431" stroke-width="3" fill="none"/>
<path d="M256 412Q244 424 240 444M346 408Q356 424 356 444" stroke="#4c4642" stroke-width="3.4" fill="none" opacity=".8"/><path d="M290 470Q300 478 312 470" stroke="#4a4440" stroke-width="3" fill="none"/>
{b}
<path d="M196 240H404V322Q350 350 300 350Q246 350 196 334Z" fill="#131215" opacity=".86" filter="url(#f4)"/>{oeil}
<path d="M230 314Q252 300 278 314M326 314Q348 303 368 314" stroke="#0a090b" stroke-width="7" fill="none"/>
<path d="M188 246Q170 118 236 92Q268 80 300 108Q336 78 372 94Q430 122 412 246Z" fill="url(#feutre)"/><path d="M300 108Q288 150 296 206Q318 150 336 92Q316 92 300 108Z" fill="#141316" opacity=".75" filter="url(#f2)"/><path d="M236 92Q196 108 192 190Q214 130 262 100Q250 88 236 92Z" fill="#cfcabf" opacity=".75" filter="url(#f2)"/>
<path d="M186 246Q184 218 187 204Q300 224 413 204Q416 220 412 246Q300 262 186 246Z" fill="#100f12"/><path d="M187 204Q240 215 280 217L279 250Q226 250 186 246Z" fill="#37353a"/>
<path d="M70 272Q120 226 190 232Q300 250 410 232Q486 226 536 260Q548 276 500 292Q410 334 300 330Q176 330 100 300Q60 286 70 272Z" fill="url(#feutre)"/><path d="M70 272Q120 226 190 232Q250 243 300 243Q190 252 120 282Q100 294 100 300Q60 286 70 272Z" fill="#c9c4ba" opacity=".85"/><path d="M100 300Q176 330 300 330Q410 334 500 292Q410 312 300 310Q180 312 100 300Z" fill="#0b0a0c"/>
<path d="M324 436L410 466L407 476L321 446Z" fill="#f1ece0"/><path d="M324 440L408 470L407 476L321 446Z" fill="#8c867c"/><path d="M400 462L424 471L420 482L397 473Z" fill="#e0142a" class="r"/><circle cx="414" cy="473" r="15" fill="#e0142a" opacity=".35" filter="url(#f4)"/>
<path d="M420 466Q452 420 424 372Q398 326 440 270Q476 220 446 150Q430 110 452 60" stroke="#d8d4ca" stroke-width="9" fill="none" opacity=".62" filter="url(#f2)" stroke-linecap="round"/><path d="M424 466Q470 408 448 350Q430 304 470 262" stroke="#d8d4ca" stroke-width="5" fill="none" opacity=".4" filter="url(#f2)"/></g>'''

def clara(yeux=1,bouche=0,fond=1):
    oe=''
    for x,op in ((246,1),(350,.72)):
        if yeux: oe+=f'<g opacity="{op}"><path d="M{x-30} 318Q{x-4} 294 {x+30} 314Q{x+8} 332 {x-12} 331Q{x-24} 328 {x-30} 318Z" fill="#f6f1e7"/><circle cx="{x+1}" cy="314" r="12" fill="#2a2629"/><circle cx="{x+1}" cy="314" r="5.5" fill="#060507"/><circle cx="{x-4}" cy="309" r="3.2" fill="#fff"/></g><path d="M{x-36} 320Q{x-6} 288 {x+33} 312L{x+44} 303Q{x+6} 276 {x-36} 320Z" fill="#0d0b0e"/><path d="M{x-24} 329Q{x} 338 {x+24} 323" stroke="#4e4846" stroke-width="2.4" fill="none"/>'
        else: oe+=f'<path d="M{x-34} 314Q{x} 336 {x+34} 312L{x+44} 318Q{x} 346 {x-34} 314Z" fill="#0d0b0e"/><path d="M{x-30} 306Q{x} 296 {x+30} 304" stroke="#6b6460" stroke-width="3" fill="none"/>'
    lev=('<path d="M262 424Q278 408 294 415Q299 418 304 415Q322 408 342 424Q322 452 302 452Q280 451 262 424Z" fill="#2a1a1e"/><path d="M264 424Q300 432 340 424" stroke="#0c0709" stroke-width="3.6" fill="none"/><path d="M284 438Q300 445 316 438" stroke="#b9aaa8" stroke-width="5" fill="none" opacity=".75" filter="url(#f2)"/>' if not bouche else '<path d="M266 422Q280 406 294 413Q299 416 304 413Q322 406 338 422Q324 462 302 462Q280 460 266 422Z" fill="#2a1a1e"/><path d="M276 424Q300 418 328 424Q318 444 302 445Q286 444 276 424Z" fill="#0c0709"/><path d="M280 424Q302 419 324 424L318 430Q302 427 286 430Z" fill="#eee8dc"/>')
    onde=lambda p,o=.8,w=7:f'<path d="{p}" stroke="#a7a198" stroke-width="{w}" fill="none" opacity="{o}" filter="url(#f2)" stroke-linecap="round"/>'
    return f'''{FOND if fond else ''}<g>
<path d="M300 92Q150 84 132 240Q112 300 140 350Q116 404 160 448Q196 480 226 452L380 452Q420 480 450 440Q486 396 462 346Q490 290 468 236Q450 88 300 92Z" fill="#1d1b1f"/>
<path d="M246 440H362V560L300 600L246 560Z" fill="#59544f"/><path d="M246 440H300L286 570L246 560Z" fill="#c9c2b6"/><path d="M246 460Q300 520 362 452V500Q300 548 246 500Z" fill="#1d1a1c" opacity=".7" filter="url(#f4)"/>
<path d="M248 540Q150 562 92 596Q42 628 26 720H574Q562 628 512 598Q450 562 360 540Q300 590 248 540Z" fill="url(#peau)"/><path d="M360 540Q450 562 512 598Q562 628 574 720H380Q420 640 340 572Z" fill="#171518" opacity=".6" filter="url(#f9)"/><path d="M262 580Q220 590 176 588M336 582Q384 592 420 588" stroke="#57514c" stroke-width="5" fill="none" opacity=".7" filter="url(#f2)"/>
<path d="M20 720Q36 668 92 652Q190 640 300 690Q420 640 520 654Q566 672 580 720Z" fill="#121114"/><path d="M20 720Q36 668 92 652Q190 640 300 690L296 704Q186 660 100 670Q60 680 44 720Z" fill="#6d6863" opacity=".8"/>
<path d="M196 230Q190 330 206 382Q226 440 270 478Q300 500 332 478Q378 440 396 382Q412 320 402 230Q300 170 196 230Z" fill="url(#peau)"/>
<path d="M330 220L404 230Q412 320 396 382Q378 440 332 478Q316 488 300 488Q346 440 350 400Q354 372 338 352Q346 290 330 220Z" fill="#1a181b" opacity=".58" filter="url(#f4)"/>
<path d="M210 350Q230 380 262 384Q240 412 222 400Z" fill="#fffbf2" opacity=".6" filter="url(#f4)"/><path d="M222 396Q244 430 262 446Q240 440 222 408Z" fill="#6b6560" opacity=".5" filter="url(#f4)"/>
<path d="M302 300L292 372Q290 386 302 388Q318 388 320 380Q316 340 308 300Z" fill="#e2dbcf"/><path d="M308 312L320 380Q318 388 302 388Q312 380 308 356Z" fill="#48423f"/><path d="M288 382Q296 392 304 390Q316 392 322 382" stroke="#4a4340" stroke-width="3" fill="none"/>
<path d="M286 470Q302 478 320 468" stroke="#57504c" stroke-width="4" fill="none" opacity=".6" filter="url(#f2)"/>{oe}
<path d="M206 286Q232 258 280 278M322 276Q360 258 394 284" stroke="#141215" stroke-width="5.5" fill="none" stroke-linecap="round"/>{lev}<circle cx="352" cy="404" r="3.6" fill="#0c0a0c"/>
<path d="M300 92Q170 84 148 220Q140 262 160 300Q186 330 200 300Q188 244 236 222Q300 202 344 150Q352 206 398 232Q412 262 402 306Q424 334 446 298Q466 250 452 206Q430 96 300 92Z" fill="#1a181c"/>
<path d="M160 300Q128 340 156 384Q184 420 166 446Q206 470 222 436Q190 400 204 356Q212 320 200 300Z" fill="#232125"/><path d="M446 298Q474 340 446 384Q424 416 440 444Q404 466 384 432Q416 396 400 352Q394 322 402 306Z" fill="#131215"/>
{onde('M330 108Q232 110 188 176Q164 222 178 262',.95,9)}{onde('M338 134Q262 170 214 196Q182 222 184 282',.8,7)}{onde('M276 104Q190 116 162 196',.7,6)}{onde('M168 322Q152 350 170 378Q194 408 186 440',.95,9)}{onde('M188 318Q174 348 188 372Q208 398 206 430',.7,6)}{onde('M362 130Q420 160 434 226',.4,6)}{onde('M432 320Q452 350 432 380',.35,6)}
<path d="M196 448V470" stroke="#e8e2d6" stroke-width="3"/><circle cx="196" cy="484" r="15" fill="#e0142a" class="r"/><circle cx="191" cy="479" r="4.4" fill="#ffd9dc"/><path d="M396 446V464" stroke="#8d8780" stroke-width="3"/><circle cx="396" cy="478" r="14" fill="#8d0c1a" class="r"/></g>'''

def page(dedans,l=600,h=720): return f'<!doctype html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {l} {h}" width="{l*2}" height="{h*2}" style="display:block">{DEFS}{dedans}</svg>'
if __name__=='__main__':
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b=p.chromium.launch(); g=b.new_page(viewport=dict(width=1200,height=1440))
        for n,f in (('insp',inspecteur),('clara',clara)):
            for v,a in (('a',(1,0)),('b',(0,0)),('c',(1,1))):
                for fd in (1,0):
                    g.set_content(page(f(*a,fd))); g.screenshot(path=f'{n}-{v}{"" if fd else "-nu"}.png',omit_background=True)
        b.close()
