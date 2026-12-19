# python musique.py [1 2 3 generique] [--wav dossier] : la musique du jeu, composee et jouee ici, vers jeu/public/son/affaire-N.mp3
# Aucun enregistrement, aucune partition d'un autre : pas de droits a demander. Il faut numpy et ffmpeg.
# Un morceau, c'est une grille d'accords, une melodie et un tempo (PARTITIONS, en bas). Les notes sont en demi-tons : 69, c'est le la.
import os, subprocess, sys, wave
import numpy as np

ICI = os.path.dirname(os.path.abspath(__file__))
SORTIE = os.path.join(ICI, "..", "..", "jeu", "public", "son")
SR = 44100
TAU = 2 * np.pi
hz = lambda n: 440 * 2 ** ((np.asarray(n, float) - 69) / 12)
temps = lambda d: np.arange(int(d * SR)) / SR


def filtre(x, bas=0, haut=0, pente=2):
    """Garde ce qui est entre `bas` et `haut`, en hertz."""
    f = np.fft.rfftfreq(len(x), 1 / SR)
    g = np.ones_like(f)
    if bas:
        g *= 1 / np.sqrt(1 + (bas / np.maximum(f, 1e-3)) ** (2 * pente))
    if haut:
        g *= 1 / np.sqrt(1 + (f / haut) ** (2 * pente))
    return np.fft.irfft(np.fft.rfft(x) * g, len(x))


class Bande:
    """Deux pistes, et de quoi y poser un son a un instant, d'un cote ou de l'autre."""

    def __init__(self, secondes):
        self.s = np.zeros((2, int(secondes * SR)))

    def pose(self, x, quand, force=1.0, cote=0.0):
        i = max(0, int(quand * SR))
        x = x[: self.s.shape[1] - i]
        a = (cote + 1) * np.pi / 4
        self.s[0, i : i + len(x)] += x * force * np.cos(a) * 1.414
        self.s[1, i : i + len(x)] += x * force * np.sin(a) * 1.414


# --- Les instruments

def piano(n, d, v, h):
    t = temps(d + 0.5)
    f, x = hz(n), np.zeros(int((d + 0.5) * SR))
    long = 3.0 * 2 ** ((60 - n) / 20)
    for k in range(1, 15):
        fk = f * k * np.sqrt(1 + 0.00035 * 2 ** ((n - 60) / 12) * k * k)
        if fk > 9000:
            break
        a = k**-1.15 * np.exp(-k * (1 - v) * 0.42) * (0.25 + abs(np.sin(np.pi * k / 7.3)))
        l = long / (1 + 0.42 * (k - 1))
        for ecart in (-0.35, 0.4):  # deux cordes, pas tout a fait d'accord
            x += a * np.sin(TAU * fk * 2 ** (ecart / 1200) * t + h.uniform(0, TAU)) * (0.65 * np.exp(-t / (0.3 * l)) + 0.35 * np.exp(-t / l))
    coup = filtre(h.normal(0, 1, len(t)) * np.exp(-t / 0.012), 80, 1500) * 0.5
    x = (x + coup) * np.minimum(1, t / 0.0025) * np.where(t < d, 1, np.exp(-(t - d) / 0.09))
    return x * v * 0.3


def contrebasse(n, d, v, h):
    t = temps(d + 0.25)
    f = hz(n) * 2 ** (0.22 * np.exp(-t / 0.028) / 12)
    ph = TAU * np.cumsum(f) / SR
    x = np.zeros(len(t))
    for k in range(1, 12):
        a = k**-0.95 * (0.3 + abs(np.sin(np.pi * k / 4.6))) * (0.75 if k == 1 else 1)
        x += a * np.sin(k * ph + 0.3 * k) * np.exp(-t * (1 + 0.55 * (k - 1)) / 1.15)
    doigt = filtre(h.normal(0, 1, len(t)) * np.exp(-t / 0.007), 150, 1100) * 0.9
    x = (x + doigt) * np.minimum(1, t / 0.007) * np.where(t < d, 1, np.exp(-(t - d) / 0.05))
    return x * v * 0.3


# Un souffle : ses bosses (hertz, largeur, force), sa pente dans l'aigu, ce que valent ses harmoniques paires.
VENTS = {
    "sax": dict(bosses=((480, 260, 1.0), (1050, 330, 0.55), (2500, 600, 0.16)), fond=0.35, pente=1.05, paires=1.0, air=0.05, vibre=0.2, rythme=4.7),
    "trompette": dict(bosses=((1750, 420, 1.0), (3300, 800, 0.4), (600, 240, 0.18)), fond=0.06, pente=0.5, paires=1.0, air=0.035, vibre=0.13, rythme=5.2),
    "clarinette": dict(bosses=((900, 600, 0.5), (2600, 900, 0.14)), fond=0.7, pente=1.0, paires=0.12, air=0.03, vibre=0.07, rythme=4.4),
}


def souffle(quoi, notes, h):
    """Une phrase d'un seul souffle : [(quand, duree, note, force)], en secondes depuis le debut de la phrase."""
    r = VENTS[quoi]
    fin = notes[-1][0] + notes[-1][1]
    t = temps(fin + 0.25)
    cible, env = np.full(len(t), float(notes[0][2])), np.zeros(len(t))
    for i, (q, d, n, v, *tombe) in enumerate(notes):
        a, b = int(q * SR), int((q + d) * SR)
        ici = t[a:b] - q
        cible[a:] = n
        if tombe:
            cible[a:b] += tombe[0] * (ici / d) ** 3
            cible[b:] = n + tombe[0]
        # Il attaque, il se pose, il enfle un peu au milieu des longues.
        env[a:b] = v * (0.72 + 0.28 * np.exp(-ici / 0.12) + 0.2 * np.sin(np.pi * ici / d) * min(1, d)) * np.minimum(1, (d - ici) / min(0.09, d / 3) * 0.6 + 0.4)
        vib = np.clip((ici - 0.28) / 0.5, 0, 1) * np.minimum(1, (d - ici) / 0.1)
        cible[a:b] += r["vibre"] * vib * np.sin(TAU * r["rythme"] * ici + h.uniform(0, 1))
    # Le doigt glisse d'une note a l'autre, et la premiere arrive par en dessous.
    k = int(0.03 * SR)
    noyau = np.exp(-np.arange(6 * k) / k)
    noyau /= noyau.sum()
    lisse = np.convolve(np.concatenate([np.full(len(noyau), cible[0] - 0.7), cible]), noyau)[len(noyau) : len(noyau) + len(t)]
    doux = np.hanning(int(0.035 * SR))
    env = np.convolve(env, doux / doux.sum(), "same") * np.minimum(1, t / 0.05)
    f = hz(lisse)
    ph = TAU * np.cumsum(f) / SR
    x = np.zeros(len(t))
    for k in range(1, 26):
        fk = f * k
        if fk.min() > 9000:
            break
        corps = r["fond"] * (fk / 400 + 1) ** -1.6 + sum(a * np.exp(-((fk - c) / l) ** 2) for c, l, a in r["bosses"])
        brille = np.clip(env, 0.02, 1) ** (0.16 * (k - 1) ** 0.75)  # plus il souffle fort, plus ca brille
        x += corps * k ** -(r["pente"] * 0.35) * (1 if k % 2 else r["paires"]) * brille * np.sin(k * ph + 0.7 * k * k % 6) * (fk < 10000)
    air = filtre(h.normal(0, 1, len(t)), 1200, 5200) * r["air"] * (0.6 + 1.5 * np.exp(-t / 0.05))
    return np.tanh((x * 0.5 + air) * env * 1.3) * 0.6


def vibraphone(n, d, v, h):
    t = temps(d + 1.6)
    f = hz(n)
    x = sum(a * np.sin(TAU * f * k * t) * np.exp(-t / l) for k, a, l in ((1, 1, 1.9), (3.98, 0.2, 0.5), (9.9, 0.05, 0.12)))
    return x * (1 + 0.28 * np.sin(TAU * 4.6 * t)) * np.minimum(1, t / 0.003) * np.where(t < d, 1, np.exp(-(t - d) / 0.4)) * v * 0.3


def pendule(n, d, v, h):
    """Le timbre d'une grande pendule : un ressort d'acier qu'un marteau frappe, et qui sonne longtemps."""
    t = temps(5)
    f = hz(n)
    x = sum(a * np.sin(TAU * f * k * t + h.uniform(0, TAU)) * np.exp(-t / l) for k, a, l in ((1, 1, 1.9), (2.01, 0.55, 1.3), (2.99, 0.4, 0.9), (4.17, 0.3, 0.6), (5.43, 0.2, 0.35), (6.8, 0.1, 0.2)))
    marteau = filtre(h.normal(0, 1, len(t)) * np.exp(-t / 0.006), 300, 2600) * 0.5
    return (x + marteau) * np.minimum(1, t / 0.002) * v * 0.3


def cymbale(v, h, long=0.9):
    t = temps(long * 2)
    x = sum(np.sin(TAU * f * t + h.uniform(0, TAU)) * np.exp(-t / (long * h.uniform(0.3, 0.8))) for f in h.uniform(2900, 8800, 22)) / 9
    x += filtre(h.normal(0, 1, len(t)), 5200, 10000) * np.exp(-t / 0.05) * 0.5
    return x * np.minimum(1, t / 0.001) * v * 0.12


def tape(v, h, long=0.05, bas=900, haut=6000):
    t = temps(long * 6)
    return filtre(h.normal(0, 1, len(t)) * np.exp(-t / long), bas, haut) * np.minimum(1, t / 0.002) * v * 0.35


def balais(b, debut, n, t1, force, h):
    """Les balais tournent sur la peau : un rond par temps, d'une oreille a l'autre."""
    d = n * t1
    t = temps(d)
    x = filtre(h.normal(0, 1, len(t)), 1700, 6800)
    p = t / t1
    vague = 0.28 + 0.72 * np.sin(np.pi * (p % 1) ** 0.8) ** 2 * (0.8 + 0.2 * np.cos(np.pi * p))
    i = int(debut * SR)
    for c, s in ((0, 1), (1, -1)):
        m = min(len(x), b.s.shape[1] - i)
        b.s[c, i : i + m] += (x * vague * (1 + 0.5 * s * np.sin(np.pi * p)))[:m] * force * 0.06


# --- La salle, et le disque

def salle(s, force, long, h):
    n = int(long * 3 * SR)
    t = np.arange(n) / SR
    out = []
    for c in (0, 1):
        ir = filtre(h.normal(0, 1, n), 180, 3400, 1) * np.exp(-t / (long / 2.2)) * np.clip((t - 0.018) / 0.02, 0, 1)
        ir /= np.sqrt((ir**2).sum())
        x = 0.75 * s[c] + 0.25 * s[1 - c]
        m = len(x) + n
        out.append(np.fft.irfft(np.fft.rfft(x, m) * np.fft.rfft(ir, m), m)[: len(x)])
    return s + force * np.array(out)


def disque(s, h):
    """Passe par un vieux poste : ni tres grave ni tres aigu, un peu ecrase, et quelques craquements."""
    n = s.shape[1]
    t = np.arange(n) / SR
    ou = np.arange(n) + SR * 0.0007 * np.sin(TAU * 0.56 * t) + SR * 0.00012 * np.sin(TAU * 3.1 * t)
    s = np.array([np.interp(ou, np.arange(n), c) for c in s])
    s = np.array([filtre(c, 48, 7600) for c in s])
    s *= 0.5 / np.percentile(abs(s), 99.7)
    s = np.tanh(1.25 * s)
    craque = np.zeros(n)
    for i in h.integers(0, n - 400, int(n / SR * 3.2)):
        craque[i : i + 60] += h.uniform(0.15, 1) ** 3 * np.exp(-np.arange(60) / 9) * h.choice([-1, 1])
    fond = filtre(craque * 0.16 + h.normal(0, 1, n) * 0.0016, 500, 7000)
    return s + fond


# --- Jouer une partition

def jouer(p):
    h = np.random.default_rng(p["graine"])
    t1, par, mesures = 60 / p["tempo"], p["par"], len(p["grille"])
    duree = mesures * par * t1
    total = duree + 6
    nets, larges = Bande(total), Bande(total)
    # Le swing : la moitie du temps tombe plus tard.
    sw = p.get("swing", 0.62)
    def quand(b):
        e, r = divmod(b, 1)
        return (e + (r * 2 * sw if r <= 0.5 else sw + (r - 0.5) * 2 * (1 - sw))) * t1
    flou = lambda e=0.007: h.normal(0, e)

    # La main gauche du piano, et la basse.
    for m, (nom, basse) in enumerate(p["grille"]):
        for i, accord in enumerate(nom if isinstance(nom, tuple) else (nom,)):
            parts = len(nom) if isinstance(nom, tuple) else 1
            voix, debut, place = p["accords"][accord], m * par + i * par / parts, par / parts
            if m not in p.get("sans_piano", ()):
                for q, d in p["main"][h.integers(len(p["main"]))] if parts == 1 else [(0, place * 0.9)]:
                    for j, n in enumerate(voix):
                        larges.pose(piano(n, d * t1, 0.34 + 0.06 * (j == len(voix) - 1) + h.uniform(-0.04, 0.04), h), quand(debut + q) + 0.012 * j * h.uniform(0.3, 1) + flou(), 0.62, -0.35 + 0.02 * (n - 60))
        for q, d, n, v in p["basse"](m, basse, p["grille"][(m + 1) % mesures][1], h):
            nets.pose(contrebasse(n, d * t1 * 0.97, v, h), quand(m * par + q) + flou(0.005), 0.92, 0.12)

    # Les balais, la cymbale, la peau.
    for m in range(mesures):
        if m >= p.get("balais_des", 0):
            balais(larges, m * par * t1, par, t1, p.get("balais", 1.0), h)
            for q, v in p["frappe"]:
                nets.pose(tape(v, h), quand(m * par + q) + flou(0.004), 0.5, 0.15)
        if m >= p.get("cymbale_des", 8):
            for q, v in p["cymbale"]:
                larges.pose(cymbale(v * h.uniform(0.75, 1.1), h), quand(m * par + q) + flou(0.004), 0.55, 0.4)

    # Le balancier : tic, tac, un par temps. Dans une valse, il change de cote a chaque mesure.
    if "tic" in p:
        for i in range(mesures * par):
            nets.pose(tape(1, h, 0.007, *((1500, 4200) if i % 2 else (2100, 5600))), i * t1 + flou(0.002), p["tic"], -0.5)

    # Ceux qui chantent.
    for quoi, force, cote, phrases in p["voix"]:
        for debut, notes in phrases:
            b, suite = debut, []
            for n, d, *plus in notes:
                if n:
                    suite.append((b, d, n, *plus))
                b += d
            if quoi in VENTS:
                t0 = quand(suite[0][0])
                larges.pose(souffle(quoi, [(quand(b) - t0, quand(b + d) - quand(b), n, 0.62 + h.uniform(-0.05, 0.08) + min(0.16, 0.05 * d), *x) for b, d, n, *x in suite], h), t0 + 0.022 + flou(0.006), force, cote)
            else:
                f = {"piano": piano, "vibraphone": vibraphone, "pendule": pendule}[quoi]
                for b, d, n, *_ in suite:
                    larges.pose(f(n, d * t1 * 0.95, 0.5 + h.uniform(-0.07, 0.09), h), quand(b) + flou(0.009), force, cote)

    s = salle(larges.s, p.get("echo", 0.5), p.get("salle", 2.4), h) + salle(nets.s, 0.1, 1.2, h)
    s = disque(s, h)
    # La fin s'eteint, le debut arrive : quand ca reprend, on n'entend pas de coupure.
    t = np.arange(s.shape[1]) / SR
    return s * np.clip(t / 0.4, 0, 1) * np.clip((total - t) / 4.5, 0, 1) ** 1.5


def ecrire(s, chemin, garde=None):
    pcm = (np.clip(s / max(1e-9, abs(s).max()) * 0.86, -1, 1).T * 32767).astype("<i2")
    wav = garde or chemin[:-4] + ".wav"
    with wave.open(wav, "wb") as w:
        w.setnchannels(2), w.setsampwidth(2), w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-map_metadata", "-1", "-c:a", "libmp3lame", "-b:a", "96k", "-ar", "44100", chemin], check=True)
    if not garde:
        os.remove(wav)


# --- Les basses

def basse_lente(m, n, suivante, h):
    """Deux notes par mesure, et parfois une troisieme qui glisse vers la suivante."""
    quinte = n + 7 if n + 7 <= 47 else n - 5
    notes = [(0, 1.9, n, 0.8), (2, 1.4 if m % 2 else 1.9, quinte, 0.66)]
    if m % 2:
        notes.append((3.5, 0.5, suivante + (1 if h.random() < 0.5 else -1), 0.5))
    return notes


def basse_marche(gammes):
    """Une note par temps : elle part de la fondamentale, passe par l'accord, et arrive a cote de la suivante."""
    def f(m, n, suivante, h):
        pas = gammes[m % len(gammes)]
        return [(0, 1, n, 0.8), (1, 1, n + pas[0], 0.64), (2, 1, n + pas[1], 0.72), (3, 1, suivante + (1 if h.random() < 0.6 else -1), 0.64)]
    return f


def blues(m, n, suivante, h):
    return basse_marche([(3, 7), (4, 7), (3, 7), (7, 4)])(m, n, suivante, h) if 16 <= m < 24 else basse_lente(m, n, suivante, h)


def filature(m, n, suivante, h):
    """Toujours la meme figure, qui tourne sur elle-meme : quelqu'un suit quelqu'un. Au milieu, elle marche."""
    if 20 <= m < 36:
        return basse_marche([(3, 7), (4, 7), (4, 7), (4, 9), (3, 6), (4, 7), (3, 7), (4, 7)])(m - 20, n, suivante, h)
    tierce, pique = (4, 7) if n in (33, 34) else (3, 6)
    return [(0, 1, n, 0.82), (1.5, 0.5, n, 0.6), (2, 1, n + tierce, 0.72), (3, 0.5, n + pique, 0.66), (3.5, 0.5, n + pique - 1 if m % 2 == 0 else suivante + 1, 0.6)]


def valse(m, n, suivante, h):
    """Le premier temps, et parfois le troisieme, qui mene a la mesure d'apres."""
    if m % 4 == 3:
        return [(0, 1.9, n, 0.8), (2, 0.9, suivante + (1 if h.random() < 0.5 else -1), 0.58)]
    quinte = n + 7 if n + 7 <= 46 else n - 5
    return [(0, 1.9, n, 0.8), (2, 0.9, quinte, 0.52)] if m % 2 else [(0, 2.8, n, 0.8)]


THEME = [(69, 0.5), (74, 0.5), (77, 1.5), (76, 0.5), (74, 0.5), (71, 0.5), (69, 2)]
REPONSE = [(70, 0.5), (74, 0.5), (77, 1), (79, 1.5), (77, 0.5), (74, 0.5), (71, 0.5), (69, 2)]
CHUTE = [(68, 0.5), (74, 0.5), (77, 1), (80, 1.5), (79, 0.5), (77, 0.5), (73, 1), (70, 1), (69, 1), (74, 3)]
plus_haut = lambda notes: [(n + 12, *r) for n, *r in notes]
sonne = lambda debut: (debut, [(88 + i % 2, 0.25) for i in range(10)])


# --- Les partitions

PARTITIONS = {
    # La Derniere Note : un blues tres lent, en la mineur. C'est l'air d'Arthur, un soir ou il n'est plus la.
    1: dict(
        graine=39, tempo=61, par=4, basse=blues, echo=0.55, salle=2.6,
        accords={
            "Am9": (55, 60, 64, 71), "F": (57, 60, 64, 71), "E7": (56, 62, 65, 71), "D9": (54, 60, 64, 69), "Bm": (57, 62, 65, 71),
            "Dm9": (53, 60, 64, 69), "G13": (53, 59, 64, 69), "C": (52, 59, 62, 67), "A7": (55, 61, 65, 71), "Am6": (54, 59, 60, 64), "Amj": (56, 60, 64, 71), "DmC": (53, 57, 62, 64),
        },
        grille=[("Am9", 33), ("Am9", 31), ("F", 29), ("E7", 28), ("Am9", 33), ("D9", 38), ("Bm", 35), ("E7", 28),
                ("Am9", 33), ("Am9", 31), ("F", 29), ("E7", 28), ("Dm9", 38), (("Bm", "E7"), 35), ("Am6", 33), ("E7", 28),
                ("Dm9", 38), ("G13", 31), ("C", 36), ("F", 29), ("Bm", 35), ("E7", 28), ("Am9", 33), ("A7", 33),
                ("Dm9", 38), ("DmC", 36), ("Bm", 35), ("E7", 28), ("Am9", 33), ("F", 29), (("Bm", "E7"), 35), ("Amj", 33)],
        main=[[(0, 1.8)], [(0.5, 2.4)], [(0, 0.9), (2.5, 1.2)], [(1.5, 1.6)], [(0, 3.2)]],
        frappe=[(1, 0.5), (3, 0.62)], cymbale=[(0, 0.7), (1, 0.9), (1.5, 0.45), (2, 0.7), (3, 0.9), (3.5, 0.45)], balais_des=2, cymbale_des=8,
        voix=[
            ("sax", 0.44, -0.05, [
                (1, [(64, 1.5), (69, 0.5), (72, 2.5), (71, 0.5), (69, 0.5), (67, 0.5), (64, 1.5)]),
                (8, [(69, 1.5), (71, 0.5), (72, 0.5), (76, 1.5), (74, 1), (71, 0.5), (68, 3)]),
                (17.5, [(64, 0.5), (69, 0.5), (71, 0.5), (72, 1), (76, 2.5), (72, 0.5), (69, 0.5), (66, 1.5)]),
                (25.5, [(65, 1), (69, 0.5), (74, 2), (72, 0.5), (71, 0.5), (68, 0.5), (71, 2.5)]),
                (32.5, [(72, 0.5), (76, 2), (74, 0.5), (72, 0.5), (71, 2.5), (69, 0.5), (67, 1.5)]),
                (49, [(65, 0.5), (69, 0.5), (72, 1), (76, 1), (74, 1.5), (72, 0.5), (71, 1), (68, 1), (69, 4.5)]),
                (96, [(64, 1.5), (69, 0.5), (72, 2.5), (71, 0.5), (69, 0.5), (65, 2.5)]),
                (109, [(65, 0.5), (69, 0.5), (74, 1.5), (72, 0.5), (71, 0.5), (68, 3.5)]),
                (116, [(64, 1.5), (69, 0.5), (72, 1.5), (71, 1), (76, 2.5)]),
                (124.5, [(74, 0.5), (72, 0.5), (71, 0.5), (68, 1.5), (69, 4.5, -2)]),
            ]),
            ("piano", 0.66, 0.3, [
                (64, [(77, 0.5), (76, 0.5), (74, 1), (72, 0.5), (69, 1.5), (71, 1), (74, 0.5), (76, 0.5), (71, 2)]),
                (72, [(76, 1.5), (74, 0.5), (71, 1), (67, 1), (69, 0.5), (72, 0.5), (76, 1), (79, 0.5), (76, 1.5)]),
                (80, [(77, 1), (74, 0.5), (71, 0.5), (69, 2), (68, 0.5), (71, 0.5), (74, 0.5), (77, 0.5), (76, 2)]),
                (88, [(72, 1), (71, 0.5), (67, 0.5), (64, 2), (65, 1), (61, 1), (64, 1.5)]),
            ]),
            ("vibraphone", 0.3, 0.55, [(42, [(69, 0.5), (72, 0.5), (76, 1), (79, 2)]), (46, [(77, 0.5), (74, 0.5), (71, 2)]), (62, [(71, 0.5), (76, 1.5)]), (79, [(84, 1)]), (94.5, [(73, 0.5), (76, 0.5), (81, 1.5)]), (123, [(80, 0.5), (83, 1)])]),
        ],
    ),
    # La Derniere Course : en re mineur, une trompette bouchee sur une basse qui ne s'arrete pas. Au loin, un telephone.
    2: dict(
        graine=40, tempo=106, par=4, basse=filature, swing=0.64, echo=0.42, salle=1.9, balais=1.2,
        accords={
            "Dm6": (53, 57, 59, 62), "Gm9": (53, 58, 62, 67), "Bb13": (56, 58, 62, 65), "A7": (55, 61, 65, 70), "Em": (55, 58, 62, 67),
            "D7": (54, 60, 63, 69), "C13": (52, 58, 62, 69), "F": (52, 57, 60, 67), "Bb": (57, 60, 62, 65),
        },
        grille=[("Dm6", 38)] * 4
        + [("Dm6", 38), ("Dm6", 38), ("Gm9", 31), ("Dm6", 38), ("Bb13", 34), ("A7", 33), ("Dm6", 38), ("A7", 33)]
        + [("Dm6", 38), ("Dm6", 38), ("Gm9", 31), ("Gm9", 31), ("Em", 40), ("A7", 33), ("Dm6", 38), ("D7", 38)]
        + [("Gm9", 31), ("C13", 36), ("F", 29), ("Bb", 34), ("Em", 40), ("A7", 33), ("Dm6", 38), ("D7", 38)]
        + [("Gm9", 31), ("C13", 36), ("F", 29), ("Bb", 34), ("Em", 40), ("A7", 33), ("Dm6", 38), ("A7", 33)]
        + [("Dm6", 38), ("Dm6", 38), ("Gm9", 31), ("Dm6", 38), ("Bb13", 34), ("A7", 33), ("Dm6", 38), ("A7", 33)] * 2
        + [("Dm6", 38), ("Dm6", 38), ("A7", 33), ("Dm6", 38)],
        sans_piano=(0, 1), main=[[(0.5, 0.4), (2.5, 0.4)], [(1.5, 0.4), (3, 0.3)], [(0, 0.3), (1.5, 0.6)], [(2.5, 1.2)], [(0.5, 0.3), (3.5, 0.4)], [(1.5, 1.6)]],
        frappe=[(1, 0.5), (3, 0.62), (3.5, 0.22)], cymbale=[(0, 0.6), (1, 0.85), (1.5, 0.45), (2, 0.6), (3, 0.85), (3.5, 0.45)], balais_des=2, cymbale_des=4,
        voix=[
            ("trompette", 0.4, -0.12, [
                (16.5, THEME), (24.5, REPONSE), (32.5, CHUTE), (45, [(76, 0.5), (73, 0.5), (70, 0.5), (67, 1)]),
                (48.5, [(69, 0.5), (74, 0.5), (77, 1), (81, 2), (79, 0.5), (77, 0.5), (74, 1.5)]),
                (56.5, [(82, 1.5), (81, 0.5), (79, 0.5), (77, 0.5), (74, 2.5)]),
                (64.5, [(79, 1), (77, 0.5), (76, 0.5), (74, 0.5), (70, 0.5), (73, 2.5), (76, 0.5), (73, 0.5), (70, 0.5), (69, 3)]),
                (76.5, [(72, 0.5), (75, 0.5), (78, 0.5), (81, 1.5)]),
                (80.5, [(82, 1), (81, 0.5), (79, 0.5), (77, 0.5), (74, 1), (76, 2), (79, 1)]),
                (88.5, [(81, 1), (79, 0.5), (76, 0.5), (72, 0.5), (69, 1), (74, 2.5)]),
                (96.5, [(79, 0.5), (82, 1), (81, 0.5), (79, 0.5), (77, 0.5), (76, 0.5), (73, 1), (70, 1), (73, 2), (74, 2.5, -3)]),
                (150, [(74, 0.5), (76, 0.5), (77, 1)]), (158, [(71, 0.5), (69, 1.5)]), (172.5, [(70, 0.5), (73, 0.5), (76, 0.5), (79, 1.5)]),
                (176.5, THEME), (184.5, REPONSE), (192.5, CHUTE),
                (208.5, THEME), (216.5, [(70, 0.5), (73, 0.5), (76, 1), (73, 1.5), (74, 3.5, -2)]),
            ]),
            ("piano", 0.66, 0.3, [
                (112, [(79, 0.5), (82, 0.5), (81, 0.5), (79, 0.5), (77, 1), (74, 1), (76, 0.5), (79, 0.5), (82, 0.5), (81, 0.5), (79, 1)]),
                (120, [(81, 0.5), (84, 0.5), (81, 0.5), (79, 0.5), (76, 1), (72, 1), (77, 0.5), (81, 0.5), (79, 0.5), (77, 0.5), (74, 1.5)]),
                (128, [(82, 0.5), (79, 0.5), (76, 0.5), (74, 0.5), (70, 1), (67, 1), (73, 0.5), (76, 0.5), (79, 0.5), (82, 0.5), (81, 1), (77, 1)]),
                (136, [(76, 1.5), (74, 0.5), (71, 1), (69, 1), (70, 0.5), (73, 0.5), (76, 0.5), (79, 0.5), (77, 1), (73, 1)]),
            ]),
            ("vibraphone", 0.4, 0.5, [(144.5, plus_haut(THEME)), (152.5, plus_haut(REPONSE)), (160.5, plus_haut(CHUTE))]),
            ("vibraphone", 0.13, 0.75, [sonne(4), sonne(12), sonne(53), sonne(61), sonne(140.5), sonne(205), sonne(212)]),
        ],
    ),
}

# Le Dernier Dimanche : la grille de la valse, huit mesures a la fois, et l'air que la clarinette y chante.
QUESTION = [("Gm9", 31), ("Gm9", 29), ("Eb", 39), ("D7", 38), ("Gm9", 31), ("C9", 36), ("Am", 33), ("D7", 38)]
RETOUR = [("Gm9", 31), ("Gm9", 29), ("Eb", 39), ("D7", 38), ("Cm9", 36), (("Am", "D7"), 33), ("Gm6", 31), ("D7", 38)]
AIR = [(0, [(70, 2), (69, 0.5), (67, 0.5), (69, 1.5), (65, 0.5), (62, 0.9)]), (6, [(63, 0.5), (67, 0.5), (70, 1), (74, 1), (72, 1), (69, 0.5), (66, 1.3)]),
       (12, [(67, 1), (69, 0.5), (70, 1.5), (76, 1.5), (74, 0.5), (70, 0.9)]), (18, [(72, 1.5), (70, 0.5), (69, 1), (66, 2.6, -1)])]
SUITE = [(0, [(70, 2), (69, 0.5), (67, 0.5), (69, 1.5), (65, 0.5), (62, 0.9)]), (6, [(63, 0.5), (67, 0.5), (70, 0.5), (74, 1.5), (78, 1), (75, 0.5), (72, 1.3)]),
         (12, [(74, 1.5), (72, 0.5), (67, 1), (69, 0.5), (72, 0.5), (66, 1), (69, 1), (67, 4.4, -1)])]
depuis = lambda debut, phrases, saut=0: [(debut + q, [(n and n + saut, *r) for n, *r in notes]) for q, notes in phrases]
PARTITIONS[3] = dict(
    graine=41, tempo=86, par=3, basse=valse, swing=0.6, echo=0.6, salle=2.2, balais=0.9, tic=0.5,
    accords={
        "Gm9": (53, 58, 62, 69), "Eb": (55, 58, 62, 65), "D7": (54, 60, 63, 69), "C9": (52, 58, 62, 67), "Am": (55, 60, 63, 69), "Cm9": (58, 62, 63, 67),
        "Gm6": (52, 58, 62, 67), "F13": (57, 62, 63, 67), "Bb": (57, 60, 62, 65), "G7": (53, 59, 63, 68), "Ab13": (54, 60, 65, 70), "Gmj": (54, 58, 62, 69),
    },
    # Quatre mesures de balancier, l'air, l'air encore, un milieu qui voudrait partir, et l'air qui revient.
    grille=[("Gm9", 31)] * 4 + QUESTION + RETOUR + QUESTION + RETOUR[:-1] + [("G7", 31)]
    + [("Cm9", 36), ("F13", 29), ("Bb", 34), ("Eb", 39), ("Am", 33), ("D7", 38), ("Gm9", 31), ("G7", 31)]
    + [("Cm9", 36), ("F13", 29), ("Bb", 34), ("Eb", 39), ("Ab13", 32), ("Ab13", 32), ("D7", 38), ("D7", 38)]
    + QUESTION + RETOUR[:-2] + [("Gm6", 31), ("Gmj", 31), ("Gm6", 31), ("Gmj", 31)],
    sans_piano=(0, 1), main=[[(1, 0.8), (2, 0.8)], [(1, 1.7)], [(0.5, 2.2)], [(1, 0.4), (2.5, 0.5)], [(1, 0.8), (2, 0.8)]],
    frappe=[(1, 0.34), (2, 0.46)], cymbale=[(0, 0.6), (1, 0.45), (2, 0.7), (2.5, 0.35)], balais_des=4, cymbale_des=20,
    voix=[
        ("clarinette", 0.5, -0.1,
         depuis(12, AIR) + depuis(36, SUITE)
         + depuis(60, AIR, -12)
         + [(132, [(75, 1.5), (74, 0.5), (72, 1), (74, 1.5), (72, 0.5), (69, 0.9)]), (138, [(74, 1), (77, 1), (81, 1), (79, 2.8)]),
            (144, [(77, 0.5), (78, 0.5), (82, 2), (80, 1), (78, 0.5), (77, 0.5), (72, 0.9)]), (150, [(75, 1), (72, 0.5), (69, 0.5), (66, 1), (62, 2.6)])]
         + depuis(156, AIR) + [(180, SUITE[0][1]), (186, SUITE[1][1]), (192, [(74, 1.5), (72, 0.5), (67, 1), (69, 0.5), (72, 0.5), (66, 1), (69, 1), (67, 7, -1)])]),
        ("piano", 0.62, 0.3, [
            (84, [(82, 1), (81, 0.5), (79, 0.5), (74, 1), (77, 1.5), (74, 0.5), (69, 1)]), (90, [(70, 0.5), (74, 0.5), (79, 1), (77, 1), (75, 0.5), (72, 0.5), (69, 2)]),
            (97, [(75, 0.5), (79, 0.5), (82, 1), (81, 0.5), (78, 0.5), (75, 1), (74, 2)]), (105.5, [(71, 0.5), (74, 0.5), (77, 0.5), (80, 1)]),
            (108, [(79, 1.5), (75, 0.5), (74, 1), (72, 1), (69, 1), (74, 1)]), (114, [(77, 0.5), (74, 0.5), (72, 0.5), (69, 0.5), (70, 1), (74, 2), (79, 1)]),
            (120, [(75, 1), (72, 0.5), (69, 0.5), (67, 1), (66, 1), (69, 0.5), (72, 0.5), (75, 1)]), (126, [(74, 1.5), (70, 0.5), (69, 1), (68, 1), (71, 1), (74, 1)]),
        ]),
        ("vibraphone", 0.3, 0.55, [(29.5, [(78, 0.5), (81, 2)]), (57, [(69, 0.5), (72, 0.5), (78, 2)]), (64, [(77, 0.5), (74, 1.5)]), (70, [(75, 0.5), (78, 0.5), (81, 1)]),
                                   (76.5, [(74, 0.5), (79, 1.5)]), (81, [(78, 1), (84, 2)]), (173.5, [(78, 0.5), (81, 2)]), (203, [(78, 1), (81, 1), (86, 2)])]),
        # Elle sonne pendant que le piano cherche. Qui a le temps peut compter.
        ("pendule", 0.34, -0.6, [(84 + 2 * i, [(50, 1)]) for i in range(11)]),
    ],
)


def generique():
    """Les trois affaires, l'une apres l'autre : un bout de chaque morceau, fondu dans le suivant."""
    bouts, fondu = [(1, 0, 40), (2, 8, 46), (3, 0, 48)], 3.5  # affaire, depart, fin, en secondes
    n = int(fondu * SR)
    total = None
    for numero, de, a in bouts:
        s = jouer(PARTITIONS[numero])[:, int(de * SR) : int(a * SR)].copy()
        s /= np.sqrt((s**2).mean()) * 12  # la meme force pour tous
        s[:, :n] *= np.sqrt(np.linspace(0, 1, n)) if total is not None else 1
        s[:, -n:] *= np.sqrt(np.linspace(1, 0, n))
        if total is None:
            total = s
        else:
            total = np.concatenate([total[:, :-n], total[:, -n:] + s[:, :n], s[:, n:]], axis=1)
    return total


if __name__ == "__main__":
    args = sys.argv[1:]
    ou = args[args.index("--wav") + 1] if "--wav" in args else None
    os.makedirs(SORTIE, exist_ok=True)
    numeros = [int(a) for a in args if a.isdigit()]
    if "generique" in args or not numeros:
        ecrire(generique(), os.path.join(SORTIE, "generique.mp3"), ou and os.path.join(ou, "generique.wav"))
    for n in numeros or ([] if "generique" in args else PARTITIONS):
        s = jouer(PARTITIONS[n])
        ecrire(s, os.path.join(SORTIE, f"affaire-{n}.mp3"), ou and os.path.join(ou, f"affaire-{n}.wav"))
        print(f"affaire {n} : {s.shape[1] / SR:.0f} s, force {20 * np.log10(np.sqrt((s**2).mean()) / abs(s).max() * 0.86):.1f} dB")
