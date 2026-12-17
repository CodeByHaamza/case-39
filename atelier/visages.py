"""Les visages a l'encre du jeu, pour le papier.

Ce sont les memes dessins que la maquette (style/sources/encre), en vectoriel :
ils restent nets a toutes les tailles. Toile 1000 x 1200, la ville derriere.
"""
import re
import sys
from itertools import count
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent / "style" / "sources" / "encre"))
import arthur, clara, corps, insp, miles, outils, sam, victor, ville  # noqa: E402

DESSIN = {"inspecteur": insp.insp, "arthur": arthur.arthur, "clara": clara.clara, "victor": victor.victor, "miles": miles.miles, "sam": sam.sam}
CORPS = {"inspecteur": corps.insp, "arthur": corps.arthur, "clara": corps.clara, "victor": corps.victor, "miles": corps.miles, "sam": corps.sam}
# La ville grise pour ceux qu'on ne soupconne pas, rouge pour les quatre suspects.
FOND = {"inspecteur": "g", "arthur": "g"}
# Le milieu du visage sur la toile, entre les yeux et la bouche : pour cadrer serre.
TETE = {"inspecteur": (600, 520), "arthur": (490, 505), "clara": (480, 550), "victor": (450, 515), "miles": (520, 560), "sam": (500, 600)}
_n = count()
_vu = {}


def _unique(s):
    """Chaque dessin garde ses propres id : deux humeurs n'ont pas la meme decoupe d'oeil."""
    k = f"v{next(_n)}"
    ids = set(re.findall(r'id="([^"]+)"', s))
    s = re.sub(r'id="([^"]+)"', lambda m: f'id="{k}{m[1]}"', s)
    return re.sub(r"url\(#([^)]+)\)", lambda m: f"url(#{k}{m[1]})" if m[1] in ids else m[0], s)


def _dessin(qui, humeur, fond, entier):
    cle = (qui, humeur, fond, entier)
    if cle not in _vu:
        decor = f'<g transform="{"translate(-250 0) scale(1.25)" if entier else "translate(-100 0)"}">{ville.ville(fond)}</g>' if fond else ""
        _vu[cle] = outils.DEFS + decor + (CORPS if entier else DESSIN)[qui](humeur)
    return _vu[cle]


def visage(qui, humeur="a", vue="0 0 1000 1200", fond=None, gris=False, classe="visage", entier=False, ajuste="slice"):
    """Un portrait. vue : le cadrage sur la toile. fond : 'r', 'g', ou '' pour rien."""
    fond = FOND.get(qui, "r") if fond is None else fond
    corps_ = _dessin(qui, humeur, fond, entier)
    if gris:
        corps_ = f'<filter id="gris"><feColorMatrix type="saturate" values="0"/></filter><g filter="url(#gris)">{corps_}</g>'
    return _unique(f'<svg class="{classe}" viewBox="{vue}" preserveAspectRatio="xMidYMid {ajuste}" xmlns="http://www.w3.org/2000/svg">{corps_}</svg>')


def cadre(qui, largeur, rapport, dy=0):
    """Une vue sur le visage : largeur sur la toile, rapport largeur / hauteur, dy pour descendre le centre."""
    x, y = TETE[qui]
    h = largeur / rapport
    return f"{x - largeur / 2:.0f} {y + dy - h / 2:.0f} {largeur:.0f} {h:.0f}"
