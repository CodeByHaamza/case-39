# Les visages des sprites, poses pixel par pixel. '.' : vide, '_' : on garde ce que la reduction a donne
import numpy as np
from PIL import Image
C={'K':'#0c0b10','D':'#1f1d27','F':'#3b3844','G':'#66616a','M':'#9d978f','L':'#d3cbb9','W':'#f6efdc','R':'#e0142a','r':'#8f0c1e'}
VISAGES={
'insp':(22,11,0,'''KKKKLKLLK...
KKGKLLKLK...
KGGLLLLL....
KKKKKLKKL...
KMWWMLWWM...
KWWGWWWKW...
KWGWWDWKW...
KMWWMFMWM...
KGGLFFLWW...
KKGLLFLL....
KKGLMMMKWW..
KKKGLLLL_WW.
_KKGGLL____R'''),
'clara':(13,7,1,'''.....WWWWWWW......
...WWWWWWWWWWWW...
..WWWMWWWWWWWWWM..
.WWWMFFFFMWWWWWKK.
.WWMFFFFFFMWWWWWK.
.WWMLLLLLKKMWWWWKK
.WWKLLLLLLMMWWWWKK
.WMLLLLKKLMKMWWWWK
.WMKKLKMMKMKMWWWWK
WWMMKLLWKMMKMWWWWK
MWWLLLLMLLMRMWWWWK
.MMLLMLLLLMKMWWWKK
.WWKLLLLKLMWKWWKK.
WWMKLRRRLMKWKWWWKK
MWMKKLrrLMKWMWWWKK
.KK.KKLLMKK.WWKKK.
.....KLLMK..KKK...'''),
'arthur':(16,2,1,'''......KKKK....
...KKKKKKKKK..
..KKKKKMMKKKK.
.KKMKKKKKKKKK.
KKKKKMMKKKMKK.
..KKKKKKKKMKKK
..KLLLLLKKKKKK
..LLLLLLLMKKKK
..KKLLKKKMMKKK
..MMLLMMMLMKMM
..KWLLWKWLMKLM
..LLFLLLLLMKLM
..LLFLLLLMMKM.
.LLFFFLLLMMKK.
..LFFLLLLMKK..
..KKKKKKLMKK..
..LLLLLLMMKK..
...KKKKLMKK...
...LLLLLMK_...'''),
'victor':(16,4,1,'''......KKKKK....
....KKMMMKKK...
..LLLKKKMMKKK..
.LLLLLLKKKMKK..
LLMMMLLLLKKKK..
LLLLLLLLKLMKK..
LLLLLKKKKMMKK..
KKKLLKLLLKMKKMM
LLLKLLLLLMMKKLM
MMMLLMMMMMMKKLM
KWLLLWKWWLMKKMM
LLLFLLLLLLMKKM.
LLFFLLLLLMMKK..
LLFFFLLLKLMKK..
MLKKKLLLLKMKK..
MLLLLLLLKLMKK..
KWWWWWWWKLMKK..
LKKKKKKKLMMKK..
MLLLLLLLLMKK...
_MMLLLLMMKK____'''),
'miles':(17,4,1,'''....KKKKK.......
..KKKMKKKKK.....
.KKMMKKMMKKK....
.KKMKKKKMMKK....
.KKKKLLKKMKK....
.KLKLLLLKKKK....
.LLLKLLLMMKKK...
.KKLLKKKLMRRK...
.LLLLLLLLMKRRRR.
.MMLLMMMLMKMLRRM
.KWLLWKWMMKLKM..
.LLLLLLLLMKLKM..
.LFLLLLLLMKLLM..
LFLLLLLLMMKMM...
.FFFLLLLMKK.....
.LLLLLLLMKK.....
..KKKKLLMKK.....
..LLLLLMMKK.....
...LLLMMKK......'''),
'sam':(18,5,1,'''.....LLLLL.....
...LWWLLLMMK...
..LWLLLLLLMKK..
..LLLLLLLLMKWW.
..LMMMMMLLMKWWM
..LLLLLLLLMKWWM
..WWWLWWWWMKWWM
.WWLLLWLLWWMWLM
..MMLLMMMMMWWMM
..KWLLWKWLMWLKM
..LLLFLLLLMMLMM
..LLFFLLLMMKMM.
..LFFFFLLLMKM..
..LLKKLLLMMK...
..WWWWWWWLMK...
.WWWMWWMWWMK...
WWWLKKKLWWMK...
.W.LLLLLLWMK...
....LLLLMMK....'''),
# L'affaire 2.
'nora':(16,5,1,'''....MMMMMMM......
...MKKKKKKKM.....
..MKKGKKKKKKM....
..MKGKKKGGKKKM...
..MKKKKGKKGKKM...
..MKKLLKKKKGKM...
..KKLLLLLKKKKM...
..KLLLLLLLMKKM...
..KLKKLLKKMRRR...
.FFLLLLLLLMMLRRR.
.FFWKLWWKWMLKKKRM
.FFLLLLLLLMLMK...
..FLFLLLLLMLKK...
..KFFLLLLMMKKK...
..KLLLLLLMMKKK...
...LFFFLLMKKKK...
...LLLLLMMKKKK...
....LLLLMKKKK....
.....LLMKK.KK....'''),
'otis':(18,12,0,'''_KKKKKKKKKK__
LLLLLLLLLMMK_
LKKKLLKKKMMLK
LWKLLLWKWMMLM
LLLFLLLLLMKLM
LLFFLLLLMMKM_
LFFFFLLLMMK__
MMLLMMMMMMK__
MMKKKKKMMMK__
MMMMMMMMMKK__
_MMMMMMMKK___
__MMMMKKK____'''),
'jo':(18,11,0,'''_KKKKKKKKKKK__
KLLLLLLLLKKKK_
KLLLLLLLLMKKK_
KLKKLLKKKMKKKK
_LWKLWWKWMLMKK
_LLLLLLLLMLMKK
_LFLLMLMLMLKKK
_LFFLLLFFMKKKK
_LLLLLLLFMKKK_
_LFFFFFLLMKKK_
_LLLLLLLMMKK__
__LLLLLMMKK___
___LLLMMK_____'''),
'finch':(18,13,0,'''rrrrrrrrMLK_
LKKKLKKKKKLM
KWKKKWKWKLLM
LKKKLKKKMLLM
LLFLLLLMMLM_
LFFLLLLMMKK_
_FLLLLLMK___
_LLLLLMMK___
_LKKKLMMK___
_LLLLMMK____
__LLLMK_____'''),
'dot':(18,13,0,'''_LLLLLLLLM__
_KKKLLKKKM__
_WKLLWKWLM__
_LLLLLLLLM__
_LFLLLLLMM__
_FFLLLLLMM__
_LLLLLLLMM__
_LRRRRLLMM__
_LLRRLLLMK__
__LLLLLMMK__
___LLLMMK___'''),
}
W_=C['W']; R_=C['R']; F_=C['F']; K_=C['K']; M_=C['M']
# petits objets que la reduction mange : cigarette, cigare
PLUS={'clara':((9,25,W_),(8,25,W_),(7,24,W_),(6,24,W_),(5,23,R_)),
 'victor':tuple((x,y,c) for y,l in ((20,(R_,F_,F_,F_,R_,F_)),(21,(R_,K_,K_,K_,R_,K_))) for x,c in enumerate(l,11))}
h=lambda c: tuple(int(c[k:k+2],16) for k in (1,3,5))+(255,)
def poser(im,qui):
    im=im.copy(); x0,y0,tete,t=VISAGES[qui]; p=im.load(); L=max(map(len,t.split('\n')))
    if tete: # la grille donne toute la tete : on efface ce qui depasse au-dessus
        for j in range(y0):
            for i in range(max(0,x0-2),min(im.width,x0+L+2)): p[i,j]=(0,0,0,0)
        for j in range(y0,y0+t.count('\n')):
            for i in (x0-1,x0+L):
                if 0<=i<im.width: p[i,j]=(0,0,0,0)
    for j,l in enumerate(t.split('\n')):
        for i,c in enumerate(l):
            if c=='_' or x0+i>=im.width: continue
            p[x0+i,y0+j]=(0,0,0,0) if c=='.' else h(C[c])
    for x,y,c in PLUS.get(qui,()): p[x,y]=h(c)
    return im
def contour(im):
    a=np.asarray(im).copy(); al=a[...,3]>0; clair=al&(a[...,:3].astype(int).sum(-1)>330); v=np.zeros_like(al)
    for d,ax in ((1,0),(-1,0),(1,1),(-1,1)): v|=np.roll(clair,d,ax)
    v&=~al; a[v]=(31,29,39,255); return Image.fromarray(a)
