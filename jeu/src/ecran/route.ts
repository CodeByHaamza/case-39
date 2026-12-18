/**
 * La route de la poursuite, vue de derriere la voiture de l'inspecteur : la neige, les facades, les reverberes, les taxis.
 * Que du dessin, une image a la fois. Qui passe et qui cogne, c'est course.ts.
 */
import { HAUTEUR } from "./decors";

/** Les memes couleurs que les decors (style/sources/styles.py). */
const [NOIR, NUIT, OMBRE, GRIS, PIERRE, NEIGE, LUMIERE] = ["#0c0b10", "#1f1d27", "#3b3844", "#66616a", "#9d978f", "#d3cbb9", "#f6efdc"];
const [SANG, ROUGE, FEU] = ["#8f0c1e", "#d8142b", "#ff4a52"];

/** La ligne de fuite, et l'oeil : 2,60 m au-dessus de la route. Les memes que pour la planche des voitures (voitures.py). */
const FUITE = 84;
const OEIL = 2.6;
const FOCALE = 260;
/** Ou roule la voiture de l'inspecteur, en metres devant l'oeil. */
export const MOI = 6.6;
/** La largeur d'une voie, et la place des facades. */
export const VOIE = 3.1;
const [BORD, MUR] = [5.1, 8.4];

/** La planche : ce que couvre une voiture, en metres, et les distances ou chacune est dessinee. */
const BOITE = [5, 2.6] as const;
const LOIN = [6, 8.5, 12, 17, 24, 34, 48, 68];
const LARGES = [217, 153, 108, 76, 54, 38, 27, 19];
const HAUTS = [113, 80, 56, 40, 28, 20, 14, 10];
const LIGNES = { dos: 0, dosCote: 1, face: 2, faceCote: 3, fuyard: 4, moi: 5, moiTourne: 6, travers: 7 } as const;
export type Modele = "dos" | "face" | "fuyard" | "moi" | "travers";

export interface Voiture {
  modele: Modele;
  /** En metres : a droite du milieu de la route, et devant l'oeil. */
  x: number;
  z: number;
  /** De -1 a 1 : elle change de voie. */
  braque?: number;
}

export interface Vue {
  /** Les metres deja faits : c'est ce qui fait defiler la rue. */
  fait: number;
  /** En secondes, pour ce qui bouge tout seul. */
  t: number;
  /** Ou est l'oeil, en metres a droite du milieu. */
  oeil: number;
  voitures: readonly Voiture[];
  /** Le pont, en metres devant l'oeil, et sa barriere : de 0 (levee) a 1 (baissee). */
  pont?: { z: number; barriere: number };
  /** Le choc, de 1 a 0 : l'image tremble. */
  choc?: number;
  /** La fumee sous le capot. */
  fumee?: boolean;
}

/** Un hasard qui ne change pas : la meme facade a chaque image. */
const sort = (a: number, b = 0) => {
  const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

type Pinceau = CanvasRenderingContext2D;
const trames = new Map<string, CanvasPattern>();
const ORDRE = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
/** Une trame de 4 x 4 : `n` points sur seize de la seconde couleur, comme dans les decors. Sans premiere couleur, on voit au travers. */
function trame(g: Pinceau, a: string | null, b: string, n: number): CanvasPattern {
  const cle = `${a}${b}${n}`;
  const deja = trames.get(cle);
  if (deja) return deja;
  const c = Object.assign(document.createElement("canvas"), { width: 4, height: 4 });
  const p = c.getContext("2d")!;
  for (const [i, rang] of ORDRE.entries()) {
    const couleur = rang < n ? b : a;
    if (!couleur) continue;
    p.fillStyle = couleur;
    p.fillRect(i % 4, i >> 2, 1, 1);
  }
  const faite = g.createPattern(c, "repeat")!;
  trames.set(cle, faite);
  return faite;
}

/** Dessine la route dans une toile de `large` pixels sur 216. `planche` : voitures.png, une fois chargee. */
export function dessinerRoute(g: Pinceau, large: number, v: Vue, planche: HTMLImageElement | null) {
  // Sur un ecran etroit, on recule un peu : les trois voies restent a l'image.
  const f = FOCALE * Math.max(0.62, Math.min(1, large / 384));
  const virage = 0.0052 * (Math.sin(v.fait / 130) + 0.5 * Math.sin(v.fait / 61));
  const parMetre = (z: number) => f / z;
  const enX = (x: number, z: number) => large / 2 + (x - v.oeil) * parMetre(z) + virage * z * z * (f / FOCALE);
  const enY = (h: number, z: number) => FUITE + (OEIL - h) * parMetre(z);
  const boite = (x: number, y: number, l: number, h: number, c: string | CanvasPattern) => {
    g.fillStyle = c;
    g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(l)), Math.max(1, Math.round(h)));
  };

  g.setTransform(1, 0, 0, 1, 0, 0);
  g.imageSmoothingEnabled = false;
  g.fillStyle = NOIR;
  g.fillRect(0, 0, large, HAUTEUR);
  const choc = v.choc ?? 0;
  if (choc) g.translate(Math.round(5 * choc * Math.sin(v.t * 61)), Math.round(4 * choc * Math.cos(v.t * 47)));

  ciel();
  sol();
  facades();
  objets();
  flocons();

  /** Au bout de la rue, la ville. Elle glisse dans les virages. */
  function ciel() {
    boite(0, FUITE - 46, large, 46, trame(g, NOIR, NUIT, 7));
    const glisse = Math.round(Math.sin(v.fait / 130) * 40);
    for (let i = -2; i < large / 15 + 3; i++) {
      const [x, h] = [i * 15 - (glisse % 15), 12 + 34 * sort(i + Math.floor(glisse / 15))];
      boite(x, FUITE - h, 13, h + 2, NUIT);
      for (let k = 0; k < 5; k++)
        if (sort(i + Math.floor(glisse / 15), k + 1) > 0.62) boite(x + 2 + ((k * 4) % 10), FUITE - h + 3 + k * 5, 1, 1, NEIGE);
    }
  }

  function sol() {
    for (let y = FUITE + 1; y < HAUTEUR; y++) {
      const z = (OEIL * f) / (y - FUITE);
      const px = parMetre(z);
      const s = v.fait + z;
      const x = (m: number) => enX(m, z);
      const raie = Math.floor(s / 5) % 2 === 0;
      // Plus c'est loin, plus c'est sombre ; et sous les phares, la neige est blanche.
      const clair =
        z < 9
          ? [NEIGE, LUMIERE, 5]
          : z < 18
            ? [NEIGE, LUMIERE, 2]
            : z < 32
              ? [PIERRE, NEIGE, 9]
              : z < 60
                ? [GRIS, PIERRE, 8]
                : [OMBRE, GRIS, 7];
      const [a, b, n] = clair as [string, string, number];
      boite(0, y, large, 1, trame(g, z < 30 ? GRIS : OMBRE, z < 30 ? PIERRE : GRIS, raie ? 8 : 4));
      boite(x(-BORD), y, 2 * BORD * px, 1, trame(g, a, b, raie ? n + 4 : n));
      // Le cone des phares, devant la voiture.
      if (z > MOI + 2 && z < 30)
        boite(x(v.oeil * 1.8 - 1.2 - z * 0.05), y, (2.4 + z * 0.1) * px, 1, trame(g, NEIGE, LUMIERE, z < 18 ? 13 : 7));
      // Les traces des pneus, deux par voie.
      for (const voie of [-1, 0, 1])
        for (const c of [-0.72, 0.72]) boite(x(voie * VOIE + c - 0.13), y, 0.26 * px, 1, z < 26 ? trame(g, GRIS, PIERRE, 5) : GRIS);
      if (Math.floor(s / 3) % 2) for (const c of [-0.5, 0.5]) boite(x(c * VOIE - 0.09), y, 0.18 * px, 1, GRIS);
      // Le caniveau, et la neige qu'on a poussee contre le trottoir.
      for (const c of [-1, 1]) {
        boite(x(c * BORD - 0.16), y, 0.32 * px, 1, NUIT);
        const tas = 0.5 + 0.35 * Math.sin(s * 0.9 + c) + 0.2 * Math.sin(s * 2.3);
        boite(c < 0 ? x(-BORD - 0.16 - tas) : x(BORD + 0.16), y, tas * px, 1, z < 34 ? LUMIERE : PIERRE);
      }
    }
  }

  function facades() {
    for (const c of [-1, 1]) {
      // Du fond vers nous, par travees d'un metre et demi. Une fenetre sur deux travees.
      for (let i = Math.ceil((v.fait + 115) / 1.5); i > (v.fait + 2.2) / 1.5; i--) {
        const [za, zb] = [i * 1.5 - v.fait, Math.max(2.2, (i - 1) * 1.5 - v.fait)];
        const [xa, xb] = [enX(c * MUR, za), enX(c * MUR, zb)];
        if ((xa < 0 && xb < 0) || (xa > large && xb > large)) continue;
        const bloc = Math.floor(i / 9) * c + 1000;
        const haut = 9 + Math.floor(sort(bloc) * 5) * 3.2;
        const coin = i % 9 === 0;
        const mur = za > 60 ? NUIT : sort(bloc, 3) > 0.5 ? trame(g, NUIT, OMBRE, 6) : trame(g, NUIT, OMBRE, 2);
        const [de, a] = xa < xb ? [xa, xb] : [xb, xa];
        for (let x = Math.max(0, Math.round(de)); x < Math.min(large, Math.round(a)); x++) {
          const k = (x - xa) / (xb - xa || 1);
          const z = 1 / ((1 - k) / za + k / zb);
          const px = parMetre(z);
          const pied = enY(0, z);
          boite(x, pied - haut * px, 1, haut * px, coin ? NOIR : mur);
          boite(x, pied - haut * px, 1, 0.35 * px, za > 60 ? GRIS : NEIGE);
          if (i % 2 || coin) continue;
          const dedans = k > 0.12 && k < 0.88;
          // Le rez-de-chaussee : des vitrines, la plupart eteintes.
          const vitrine = sort(i, c + 7);
          if (dedans)
            boite(
              x,
              pied - 2.7 * px,
              1,
              2 * px,
              vitrine > 0.8 ? LUMIERE : vitrine > 0.66 ? trame(g, SANG, ROUGE, 8) : vitrine > 0.4 ? trame(g, OMBRE, GRIS, 6) : NOIR,
            );
          if (vitrine > 0.4) boite(x, pied - 3.1 * px, 1, 0.3 * px, NEIGE);
          if (!dedans || k < 0.25 || k > 0.8) continue;
          for (let e = 0; (e + 2) * 3.2 < haut; e++) {
            const allume = sort(i * 3 + e, c + 2) > 0.8;
            boite(x, pied - (5.8 + e * 3.2) * px, 1, 1.7 * px, allume ? (z > 45 ? NEIGE : LUMIERE) : NOIR);
            if (z < 45) boite(x, pied - (4.1 + e * 3.2) * px, 1, 0.18 * px, PIERRE);
          }
        }
      }
    }
  }

  /** Ce qui tient debout dans la rue, du plus loin au plus pres. */
  function objets() {
    const liste: { z: number; poser: () => void }[] = v.voitures.map((q) => ({ z: q.z, poser: () => voiture(q) }));
    for (let i = Math.ceil((v.fait + 4) / 19); i * 19 - v.fait < 100; i++)
      for (const c of [-1, 1]) {
        const z = i * 19 + (c > 0 ? 9 : 0) - v.fait;
        if (z > 3.4) liste.push({ z, poser: () => reverbere(c * (BORD + 1), z, c) });
      }
    if (v.pont && v.pont.z > 3.6 && v.pont.z < 130) {
      const { z, barriere } = v.pont;
      liste.push({ z, poser: () => pont(z) }, { z: z - 0.5, poser: () => barre(z - 0.5, barriere) });
    }
    for (const o of liste.sort((a, b) => b.z - a.z)) o.poser();
  }

  function reverbere(x: number, z: number, c: number) {
    const px = parMetre(z);
    const [ex, pied] = [enX(x, z), enY(0, z)];
    const l = 0.13 * px;
    boite(ex - l / 2, pied - 4.6 * px, l, 4.6 * px, NOIR);
    boite(ex - l, pied - 0.5 * px, 2 * l, 0.5 * px, NOIR);
    boite(c > 0 ? ex - 0.9 * px : ex, pied - 4.7 * px, 0.9 * px, l * 0.8, NOIR);
    const [lx, ly, r] = [ex - c * 0.85 * px, pied - 4.45 * px, 0.24 * px];
    disque(lx, ly, r * 3.6, trame(g, null, NEIGE, 2));
    disque(lx, ly, r * 2.1, trame(g, null, LUMIERE, 5));
    disque(lx, ly, Math.max(1, r), LUMIERE);
    // Ce qu'il eclaire au sol.
    g.fillStyle = trame(g, null, LUMIERE, 7);
    g.beginPath();
    g.ellipse(Math.round(lx), Math.round(pied), 1.9 * px, 0.55 * px, 0, 0, 7);
    g.fill();
  }

  /** Rempli d'un seul coup : ligne par ligne, la fumee tombait a quatre images par seconde. */
  function disque(x: number, y: number, r: number, c: string | CanvasPattern) {
    const n = Math.round(r);
    g.fillStyle = c;
    g.beginPath();
    for (let d = -n; d <= n; d++) {
      const l = Math.round(Math.sqrt(Math.max(0, r * r - d * d)));
      if (l) g.rect(Math.round(x) - l, Math.round(y) + d, 2 * l, 1);
    }
    g.fill();
  }

  function voiture({ modele, x, z, braque = 0 }: Voiture) {
    if (!planche || z < 3.2) return;
    const deCote = modele !== "moi" && modele !== "travers" && Math.abs(x - v.oeil) > 1.4;
    let ligne: number = LIGNES[modele];
    if (modele === "moi" && Math.abs(braque) > 0.25) ligne = LIGNES.moiTourne;
    if (modele === "dos" && deCote) ligne = LIGNES.dosCote;
    if (modele === "face" && deCote) ligne = LIGNES.faceCote;
    // Dessinee a gauche de l'oeil ; la mienne, qui tourne a droite.
    const miroir = (deCote && x > v.oeil) || (modele === "moi" && braque < 0);
    const k = Math.max(
      0,
      LOIN.findLastIndex((d) => d <= z * (FOCALE / f)),
    );
    const px = parMetre(z);
    const [l, h] = [Math.round(BOITE[0] * px), Math.round(BOITE[1] * px)];
    const [ex, ey] = [Math.round(enX(x, z)), Math.round(enY(0, z))];
    // Son ombre, et la neige que soulevent ses roues.
    g.fillStyle = trame(g, null, NUIT, 10);
    g.beginPath();
    const large = modele === "travers" ? 2.2 : 1.05;
    g.ellipse(ex, Math.round(enY(0, z + 0.7)), large * px, 0.3 * px, 0, 0, 7);
    g.fill();
    g.save();
    if (miroir) {
      g.translate(2 * ex, 0);
      g.scale(-1, 1);
    }
    g.drawImage(
      planche,
      LARGES.slice(0, k).reduce((a, b) => a + b, 0),
      ligne * HAUTS[0],
      LARGES[k],
      HAUTS[k],
      ex - (l >> 1),
      ey - h,
      l,
      h,
    );
    g.restore();
    if (modele === "face") for (const c of [-0.56, 0.56]) disque(ex + c * px, ey - 1.02 * px, 0.42 * px, trame(g, null, LUMIERE, 6));
    if (modele !== "face" && modele !== "travers")
      for (let i = 0; i < 9; i++) {
        const [a, b] = [sort(i, Math.floor(v.t * 24) + x), sort(i + 40, Math.floor(v.t * 24))];
        boite(
          ex + (i % 2 ? 0.75 : -0.75) * px + (a - 0.5) * 0.7 * px,
          ey - b * 0.42 * px,
          Math.ceil(0.05 * px),
          Math.ceil(0.05 * px),
          LUMIERE,
        );
      }
    if (modele === "moi" && v.fumee)
      for (let i = 0; i < 7; i++) {
        const k2 = (v.t * 0.45 + i / 7) % 1;
        disque(
          ex + Math.sin(i * 2.1 + v.t) * 0.5 * px,
          ey - (1.3 + 2.6 * k2) * px,
          (0.2 + 0.55 * k2) * px,
          trame(g, null, k2 > 0.5 ? GRIS : PIERRE, Math.round(11 * (1 - k2))),
        );
      }
  }

  function pont(z: number) {
    const px = parMetre(z);
    const pied = enY(0, z);
    const x = (m: number) => enX(m, z);
    for (const c of [-1, 1]) {
      boite(x(c * 6 - 0.6), pied - 14 * px, 1.2 * px, 14 * px, NUIT);
      boite(x(c * 6 - 0.6), pied - 14 * px, 0.2 * px, 14 * px, OMBRE);
      boite(x(c * 6 - 0.9), pied - 0.9 * px, 1.8 * px, 0.9 * px, GRIS);
      boite(x(c * 6 - 0.9), pied - 1.05 * px, 1.8 * px, 0.25 * px, LUMIERE);
    }
    boite(x(-6.6), pied - 9.4 * px, 13.2 * px, 1.3 * px, NUIT);
    boite(x(-6.6), pied - 9.5 * px, 13.2 * px, 0.2 * px, NEIGE);
    boite(x(-6.6), pied - 14 * px, 13.2 * px, 0.8 * px, NUIT);
    // Les croisillons.
    for (let i = 0; i <= 24; i++) {
      const k = i / 24;
      for (const c of [-1, 1]) boite(x(c * (6 - 6 * k)), pied - (9.4 + 4 * k) * px, 0.45 * px, 0.45 * px, NUIT);
    }
  }

  function barre(z: number, baissee: number) {
    const px = parMetre(z);
    const pied = enY(0, z);
    const angle = (1 - baissee) * 1.35;
    const n = 42;
    boite(enX(-BORD - 0.5, z), pied - 1.4 * px, 0.6 * px, 1.4 * px, GRIS);
    for (let i = 0; i < n; i++) {
      const d = (i * (2 * BORD + 0.4)) / n;
      boite(
        enX(-BORD + d * Math.cos(angle), z),
        pied - (1.15 + d * Math.sin(angle)) * px,
        ((2 * BORD + 0.4) / n) * px + 1,
        0.3 * px,
        Math.floor(i / 3) % 2 ? LUMIERE : ROUGE,
      );
      if (i % 15 === 7) disque(enX(-BORD + d * Math.cos(angle), z), pied - (1.6 + d * Math.sin(angle)) * px, 0.17 * px, FEU);
    }
  }

  /** La neige vient sur nous. */
  function flocons() {
    for (let i = 0; i < 80; i++) {
      const z = 2.5 + ((((sort(i, 1) * 40 - v.fait * 0.9 - v.t * 3) % 40) + 40) % 40);
      const [x, h] = [(sort(i, 2) - 0.5) * 26 + v.oeil, ((((sort(i, 3) * 9 - v.t * 1.4) % 9) + 9) % 9) + 0.2];
      const t = z < 6 ? 2 : 1;
      boite(enX(x, z), enY(h, z), t, t, z < 14 ? LUMIERE : PIERRE);
    }
  }
}
