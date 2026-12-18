/** Ce qui vit dans un decor : l'etoile d'un indice, un regard, un reflet, le voile de la loupe. Que du calcul. */
import type { Decor, Point, Sens } from "./decors";

const modulo = (a: number, b: number) => ((a % b) + b) % b;

/** Un indice luit `LUEUR` secondes toutes les `TOUR` secondes. */
const TOUR = 6;
const LUEUR = 1.4;
/** Le suivant luit un peu apres : l'oeil fait le tour de la piece. */
const DECALAGE = 0.86;

/** Ou en est la lueur du n-ieme indice : de 0 a 1, puis rien jusqu'au tour suivant. */
export function lueur(n: number, t: number): number | null {
  const age = modulo(t - n * DECALAGE, TOUR) / LUEUR;
  return age < 1 ? age : null;
}

export const brille = (n: number, t: number) => lueur(n, t) !== null;

/** En pixels du decor : d'aussi pres, un suspect regarde l'inspecteur. */
const PRES = 62;
/** Juste en face, il ne tourne pas la tete a chaque pixel. */
const EN_FACE = 5;

/** De quel cote regarde un suspect : vers l'inspecteur s'il est pres, sinon comme avant qu'il entre. */
export function regard(ou: Point, lui: Point, repos: Sens): Sens {
  const ecart = lui[0] - ou[0];
  if (Math.abs(ecart) > PRES || Math.abs(ecart) < EN_FACE) return repos;
  return ecart > 0 ? 1 : -1;
}

/** Ou sont, sur l'image, les pieds du reflet : aussi loin derriere le mur que les siens devant. */
export function reflet(d: Decor, mur: number, [x, y]: Point): Point {
  const ici = y - d.fuite;
  const la = 1 / (2 / (mur - d.fuite) - 1 / ici);
  const milieu = d.largeur / 2;
  return [milieu + (x - milieu) * (la / ici), d.fuite + la];
}

/** La loupe assombrit tout en un quart de seconde. */
const VOILE = 0.25;

/** L'ombre de la loupe, de 0 a 1, `dt` secondes plus tard. */
export const voile = (avant: number, ouverte: boolean, dt: number) =>
  ouverte ? Math.min(1, avant + dt / VOILE) : Math.max(0, avant - dt / VOILE);
