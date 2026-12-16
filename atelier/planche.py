"""La planche de chara design : tout ce qui definit un personnage, d'un coup d'oeil."""
from documents import page
from portraits import B, N, TOUS, portrait

# L'intention, et le cadrage du detail rouge.
INTENTIONS = {
    "arthur": ("De profil, les yeux fermés. Le seul qui ne vous regarde pas.", "le foulard", "112 226 148 105"),
    "clara": ("Un casque de cheveux, un port de reine. Elle soutient votre regard.", "la perle", "92 222 38 38"),
    "victor": ("Une masse : le chapeau, les épaules, la barbe de trois jours.", "le cigare", "158 226 72 52"),
    "miles": ("Mince et propre. On voit ses verres, jamais ses yeux.", "le crayon", "44 132 92 60"),
    "sam": ("Tout en rond, fatigué et doux. Le seul qui a l'air de vous aimer.", "le nœud papillon", "110 266 80 56"),
}


def planche(persos):
    colonnes = ""
    for qui, (intention, rouge, cadre) in INTENTIONS.items():
        p = persos[qui]
        lit, sil, rge, _ = TOUS[qui]()
        vue = lambda corps, fond, boite="0 30 300 375": f'<svg viewBox="{boite}" preserveAspectRatio="xMidYMid slice"><rect x="-50" y="-50" width="500" height="600" fill="{fond}"/>{corps}</svg>'
        colonnes += f'''<div class="col"><div class="grand">{portrait(qui, "0 20 300 345")}</div><h2>{p["nom"]}</h2><p class="m">{p["metier"]}, {p["age"]} ans</p><p class="i">{intention}</p>
<div class="paire"><div>{vue(sil + lit + rge, "#d9d3c6")}<span>pleine lumière</span></div><div>{vue(sil + rge, B)}<span>silhouette</span></div></div>
<div class="yeux">{portrait(qui, "44 136 212 72")}</div>
<div class="rouge"><div>{vue(rge, "#d9d3c6", cadre)}</div><p><b>Son rouge</b><br>{rouge}</p></div>
<div class="avis"><p><span class="case"></span>je valide</p><p><span class="case"></span>à retoucher</p><i></i></div></div>'''
    return [page(f'''<div class="tete"><h1>Chara design</h1><p>Encre noire, papier blanc, et <b>un seul rouge par personnage</b>. Un store vénitien décide de ce qu'on voit : <b>toujours le regard</b>.<br>Chacun doit se reconnaître à sa silhouette seule, même sur une carte de six centimètres.</p></div><div class="cols">{colonnes}</div>''', "paysage chara")]
