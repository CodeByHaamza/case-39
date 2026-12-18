/**
 * Une image d'un lieu ou l'on marche : l'inspecteur, les suspects, ce qui passe devant eux, et la loupe.
 * L'air autour (la pluie, les lumieres) est dans ambiance.ts.
 */
import { fumee, lumiere, modulo, neige, pluie, poussiere, semelles, vitre } from "./ambiance";
import { HAUTEUR, type Decor, type Point, type Sens } from "./decors";
import { echelle } from "./marche";
import { lueur, reflet, regard } from "./vivant";

/**
 * La planche du personnage : des images de 44 par 100. Debout, il respire, puis les huit pas.
 * Une ligne de trois quarts, une ligne de dos.
 */
const L = 44;
const H = 100;
const PREMIER_PAS = 2;

/** La planche des suspects (style/sources/encre/gens.py) : une ligne chacun, debout puis il respire, tournes a gauche. */
const LARGE = 46;
export const GENS: Record<string, { ligne: number; souffle: number; cigarette?: Point }> = {
  // La cigarette : si loin devant lui, et si haut, pour un personnage de 100 pixels.
  clara: { ligne: 0, souffle: 0.4, cigarette: [16.7, 75] },
  victor: { ligne: 1, souffle: 1.5, cigarette: [7.8, 79] },
  miles: { ligne: 2, souffle: 2.6 },
  sam: { ligne: 3, souffle: 3.1 },
  nora: { ligne: 4, souffle: 0.7 },
  otis: { ligne: 5, souffle: 1.9 },
  jo: { ligne: 6, souffle: 2.9 },
  finch: { ligne: 7, souffle: 3.5 },
  // Dot, du diner. Sur les cartes, elle s'appelle comme son comptoir.
  diner: { ligne: 8, souffle: 2.2 },
  rose: { ligne: 9, souffle: 0.9 },
  ingrid: { ligne: 10, souffle: 2.4 },
  gunnar: { ligne: 11, souffle: 3.2 },
  nils: { ligne: 12, souffle: 1.7 },
  // La voisine du premier. Elle aussi s'appelle comme la piece ou on la trouve.
  cuisine: { ligne: 13, souffle: 0.3 },
};

/** Les images du decor, chargees ou pas encore. */
export interface Planches {
  lui: HTMLImageElement;
  gens: HTMLImageElement;
  devant: HTMLImageElement | null;
  /** Ou se dessine l'ombre de la loupe, avant d'etre posee sur le decor. */
  ombre: HTMLCanvasElement;
}

export interface Scene {
  ou: Point;
  sens: Sens;
  dos: boolean;
  /** L'image du pas, ou null s'il est arrete. */
  pas: number | null;
  /** Les rangs des indices pas ramasses. */
  restes: readonly number[];
  /** Les suspects d'ici qui ont quelque chose de nouveau a dire. */
  neufs: readonly string[];
  /** L'ombre de la loupe : 0 fermee, 1 ouverte. */
  loupe: number;
  /** Sans mouvement, une etoile ne s'eteint pas : on ne pourrait pas attendre la suivante. */
  fixe: boolean;
}

export const prete = (image: HTMLImageElement | null): image is HTMLImageElement => Boolean(image?.complete && image.naturalWidth);

/** Le sol est mouille : le pied qui se pose fait deux gouttes de chaque cote. */
function eclabousser(g: CanvasRenderingContext2D, s: Scene, x: number, y: number, e: number) {
  const etape = s.pas! % 4;
  if (etape > 1) return;
  const pied = s.dos ? x + (s.pas! < 4 ? 3 : -3) : Math.round(x + s.sens * 11 * e);
  g.fillStyle = "rgba(246, 239, 220, 0.7)";
  for (const cote of [-1, 1]) g.fillRect(pied + cote * (4 + etape * 2), y - 2 + etape, 1, 1);
}

/** L'ombre, en lignes : pas de bord flou dans du pixel art. */
export function ombre(g: CanvasRenderingContext2D, x: number, y: number, l: number) {
  g.fillStyle = "rgba(12, 11, 16, 0.6)";
  for (let i = -2; i <= 2; i++) {
    const demi = Math.round(l * 0.42 * Math.sqrt(1 - (i / 3) ** 2));
    g.fillRect(x - demi, y + i, demi * 2, 1);
  }
}

/** Pose une image de 100 de haut, les pieds en (x, y). */
/** La part des jambes, dans la hauteur d'un personnage. */
const JAMBES = 0.24;

export function silhouette(
  g: CanvasRenderingContext2D,
  planche: HTMLImageElement,
  [colonne, ligne, large]: readonly [number, number, number],
  [x, y]: Point,
  e: number,
  sens: number,
  /** Il court : de combien il se penche en avant (a droite de sa planche), et ou en sont ses jambes, de -1 a 1. */
  penche = 0,
  foulee = 0,
) {
  if (!prete(planche)) return;
  const [l, h] = [Math.round(large * e), Math.round(H * e)];
  g.save();
  g.translate(x, y + 1);
  g.scale(sens, 1);
  g.transform(1, 0, -penche, 1, 0, 0);
  if (!foulee) g.drawImage(planche, colonne * large, ligne * H, large, H, -Math.round(l / 2), -h, l, h);
  else {
    // Le haut d'un bloc, et les deux jambes en ciseaux sous la hanche.
    const hanche = Math.round(h * JAMBES);
    const coupe = Math.round(H * (1 - JAMBES));
    for (const cote of [0, 1]) {
      g.save();
      g.translate(0, -hanche);
      g.transform(1, 0, (cote ? -1 : 1) * foulee, 1, 0, 0);
      const moitie = large / 2;
      const k = l / large;
      g.drawImage(
        planche,
        colonne * large + cote * moitie,
        ligne * H + coupe,
        moitie,
        H - coupe,
        (cote * moitie - moitie) * k,
        0,
        moitie * k,
        hanche,
      );
      g.restore();
    }
    g.drawImage(planche, colonne * large, ligne * H, large, coupe, -Math.round(l / 2), -h, l, h - hanche);
  }
  g.restore();
}

/** Debout, ses epaules montent quand il inspire. */
const colonne = (s: Scene, t: number) => (s.pas === null ? Number(modulo(t, 3.6) > 2.2) : PREMIER_PAS + s.pas);

function inspecteur(g: CanvasRenderingContext2D, d: Decor, s: Scene, planche: HTMLImageElement, t: number) {
  const e = echelle(d, s.ou[1]);
  const [l, h] = [Math.round(L * e), Math.round(H * e)];
  const [x, y] = [Math.round(s.ou[0]), Math.round(s.ou[1])];
  ombre(g, x, y, l);
  silhouette(g, planche, [colonne(s, t), Number(s.dos), L], [x, y], e, s.sens);
  if (s.pas !== null) {
    if (d.pluie) eclabousser(g, s, x, y, e);
  } else if (!s.dos) fumee(g, x + s.sens * l * 0.3, y - h * 0.77, s.sens, e, t);
}

/** Dans la glace, on le voit de l'autre cote : de dos quand il nous fait face, de face quand il s'en approche. */
function miroir(g: CanvasRenderingContext2D, d: Decor, s: Scene, planche: HTMLImageElement, t: number) {
  const { zone, mur } = d.miroir!;
  const [x, y] = reflet(d, mur, s.ou);
  g.save();
  g.beginPath();
  g.rect(...zone);
  g.clip();
  g.globalAlpha = 0.72;
  silhouette(g, planche, [colonne(s, t), Number(!s.dos), L], [Math.round(x), Math.round(y)], echelle(d, y), s.sens);
  g.restore();
}

function suspect(g: CanvasRenderingContext2D, d: Decor, qui: string, ou: Point, sens: Sens, planche: HTMLImageElement, t: number) {
  const { ligne, souffle, cigarette } = GENS[qui];
  const e = echelle(d, ou[1]);
  ombre(g, ou[0], ou[1], Math.round(LARGE * e));
  silhouette(g, planche, [Number(modulo(t + souffle, 4.1) > 2.6), ligne, LARGE], ou, e, -sens);
  if (cigarette) fumee(g, ou[0] + sens * cigarette[0] * e, ou[1] - cigarette[1] * e, sens, e * 0.8, t + souffle);
}

/** Une petite etoile rouge, qui pulse doucement. `taille` : ce qu'on en voit pendant qu'elle s'allume. */
function etoile(g: CanvasRenderingContext2D, [x, y]: Point, bras: number) {
  g.fillStyle = "#1a1016";
  g.fillRect(x - bras - 1, y - 1, bras * 2 + 3, 3);
  g.fillRect(x - 1, y - bras - 1, 3, bras * 2 + 3);
  g.fillStyle = "#ff4b55";
  g.fillRect(x - bras, y, bras * 2 + 1, 1);
  g.fillRect(x, y - bras, 1, bras * 2 + 1);
  g.fillStyle = "#fff3e0";
  g.fillRect(x, y, 1, 1);
}

/** Les indices pas ramasses : un eclat de temps en temps, ou une etoile qui reste tant que la loupe est ouverte. */
function etoiles(g: CanvasRenderingContext2D, d: Decor, s: Scene, t: number) {
  for (const { rang, eclat, figure } of d.objets) {
    // Quelqu'un ne brille pas : il a une bulle au-dessus de la tete.
    if (rang === undefined || figure || !s.restes.includes(rang)) continue;
    if (s.fixe || s.loupe > 0.5) etoile(g, eclat, 1 + Math.round(1.5 + 1.5 * Math.sin(t * 2.6 + eclat[0])));
    else {
      const age = lueur(rang, t);
      if (age !== null) etoile(g, eclat, Math.round(3.4 * Math.sin(age * Math.PI)));
    }
  }
}

/** Trois points dans une bulle, au-dessus de la tete : il a quelque chose a dire. */
function bulle(g: CanvasRenderingContext2D, [x, y]: Point, t: number) {
  const haut = Math.round(y - 11 + Math.sin(t * 2.2) * 0.9);
  g.fillStyle = "#1a1016";
  g.fillRect(x - 8, haut, 17, 9);
  g.fillRect(x - 7, haut - 1, 15, 11);
  g.fillRect(x - 2, haut + 10, 5, 2);
  g.fillStyle = "#f6efdc";
  g.fillRect(x - 7, haut + 1, 15, 7);
  g.fillRect(x - 6, haut, 13, 9);
  g.fillRect(x - 1, haut + 9, 3, 1);
  g.fillRect(x, haut + 10, 1, 1);
  g.fillStyle = "#c8102e";
  for (const i of [-4, 0, 4]) g.fillRect(x + i, haut + 4, 2, 2);
}

/** Un rond plein, ligne par ligne. */
function rond(g: CanvasRenderingContext2D, [x, y]: Point, r: number) {
  for (let i = -r; i <= r; i++) {
    const demi = Math.round(Math.sqrt(r * r - i * i));
    g.fillRect(Math.round(x) - demi, Math.round(y) + i, demi * 2 + 1, 1);
  }
}

/** La loupe : tout s'assombrit, sauf ce qui reste a trouver, ceux qui ont a dire, et lui. */
function loupe(g: CanvasRenderingContext2D, d: Decor, s: Scene, toile: HTMLCanvasElement) {
  const o = toile.getContext("2d")!;
  o.globalCompositeOperation = "source-over";
  o.clearRect(0, 0, d.largeur, HAUTEUR);
  o.fillStyle = `rgba(9, 8, 12, ${0.84 * s.loupe})`;
  o.fillRect(0, 0, d.largeur, HAUTEUR);
  o.globalCompositeOperation = "destination-out";
  const corps = (p: Point): Point => [p[0], p[1] - 62 * echelle(d, p[1])];
  const trous: [Point, number][] = [[corps(s.ou), 34]];
  for (const x of d.objets) {
    if (x.rang !== undefined && s.restes.includes(x.rang)) trous.push(x.figure ? [corps(x.figure.ou), 30] : [x.eclat, 19]);
    if (x.qui && s.neufs.includes(x.qui)) trous.push([corps(x.ou), 34]);
  }
  // Trois cercles, du bord vers le milieu : l'ombre s'ouvre par marches, comme le reste du dessin.
  for (const [part, trou] of [
    [0.45, 1],
    [0.6, 0.86],
    [1, 0.7],
  ]) {
    o.fillStyle = `rgba(0, 0, 0, ${part})`;
    for (const [p, r] of trous) rond(o, p, Math.round(r * trou * s.loupe));
  }
  g.drawImage(toile, 0, 0);
}

function bibelot(g: CanvasRenderingContext2D, [x, y]: Point, taches: readonly (readonly [string, string])[]) {
  g.save();
  g.translate(x, y);
  for (const [couleur, trace] of taches) {
    g.fillStyle = couleur;
    g.fill(new Path2D(trace));
  }
  g.restore();
}

/** Une image de la scene, `t` secondes apres l'arrivee. */
export function dessiner(g: CanvasRenderingContext2D, d: Decor, s: Scene, p: Planches, t: number) {
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, d.largeur, HAUTEUR);
  if (d.vitre) vitre(g, d.vitre, t);
  if (d.neige) neige(g, d.neige, t);
  if (d.miroir) miroir(g, d, s, p.lui, t);
  for (const l of d.lueurs ?? []) lumiere(g, l, t);
  if (d.semelles) semelles(g, d.semelles);

  // Du fond vers nous : chacun passe devant ce qui est plus loin que lui.
  const { devant } = d;
  const plans: [pied: number, dessin: () => void][] = [[s.ou[1], () => inspecteur(g, d, s, p.lui, t)]];
  const debout = d.objets.flatMap((o) =>
    o.qui ? [{ ...o, neuf: s.neufs.includes(o.qui) }] : o.figure ? [{ ...o.figure, neuf: s.restes.includes(o.rang) }] : [],
  );
  for (const { qui, ou, repos } of debout) plans.push([ou[1], () => suspect(g, d, qui, ou, regard(ou, s.ou, repos), p.gens, t)]);
  const calque = p.devant;
  if (devant && prete(calque))
    for (const { zone, pied } of devant.morceaux) plans.push([pied, () => g.drawImage(calque, ...zone, ...zone)]);
  // Ce qu'on a pose sur un meuble est juste devant lui, et derriere celui qui passe.
  for (const { ou, pied, taches } of d.bibelots ?? []) plans.push([pied + 0.1, () => bibelot(g, ou, taches)]);
  for (const [, dessin] of plans.sort(([a], [b]) => a - b)) dessin();

  if (d.poussiere) poussiere(g, d.poussiere, t);
  if (s.loupe > 0) loupe(g, d, s, p.ombre);
  etoiles(g, d, s, t);
  for (const { ou, neuf } of debout) if (neuf) bulle(g, [ou[0], ou[1] - 98 * echelle(d, ou[1])], t);
  if (d.pluie) pluie(g, d, t);
}
