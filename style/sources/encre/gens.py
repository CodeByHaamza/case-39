# python gens.py : la planche des suspects pour le jeu, dans jeu/public/img/gens.png
# Une ligne par suspect, deux images de 46 x 100 : debout, puis il respire. Ils sortent de debout-*.png (export.py sprites).
import os
from PIL import Image
from inspecteur import ICI, respirer
IMG=os.path.join(ICI,'..','..','img'); SORTIE=os.path.join(ICI,'..','..','..','jeu','public','img','gens.png')
L,H=46,100
# L'ordre des lignes est celui de GENS, dans jeu/src/ecran/dessin.ts. Et ou est leur ceinture.
LIGNES=[('clara','c',44),('victor','v',50),('miles','m',50),('sam','s',48),
 # L'affaire 2. Dot est derriere son comptoir.
 ('nora','n',46),('otis','o',56),('jo','j',54),('finch','f',54),('dot','w',46),
 # L'affaire 3.
 ('rose','r',46),('ingrid','d',44),('gunnar','u',54),('nils','l',52),('petrakis','p',50)]
def main():
    planche=Image.new('RGBA',(L*2,H*len(LIGNES)))
    for j,(_,q,ceinture) in enumerate(LIGNES):
        im=Image.open(f'{IMG}/debout-{q}.png').convert('RGBA'); x=(L-im.width)//2
        # La premiere ligne de l'image doit etre vide : il lui faut la place de monter.
        bas=Image.new('RGBA',im.size); bas.paste(im,(0,0)); haut=bas.getbbox()[1]
        if haut==0: bas=Image.new('RGBA',im.size); bas.paste(im.crop((0,0,im.width,H-1)),(0,1)); bas.paste(im.crop((0,ceinture,im.width,H)),(0,ceinture))
        for i,k in enumerate((bas,respirer(bas,ceinture))): planche.paste(k,(i*L+x,j*H))
    planche.save(SORTIE,optimize=True); print(planche.size,os.path.getsize(SORTIE))
if __name__=='__main__': main()
