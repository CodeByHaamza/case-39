/** Marcher dans un decor : ou l'on peut aller, a quelle taille, et jusqu'ou en un pas. Que du calcul. */
import type { Decor, Point } from "./decors";
import { dans } from "./zones";

/** En pixels du decor par seconde, la ou le personnage fait sa vraie taille. */
const VITESSE = 54;
/** Un pas vers le fond avance autant qu'un pas de cote, mais il se voit deux fois moins. */
const PROFONDEUR = 2;
/** Les images d'une foulee, et la longueur d'une foulee : celle des jambes dessinees (style/sources/encre/inspecteur.py). */
export const PAS = 8;
const FOULEE = 36.3;

/** 1 : sa vraie taille. Moins au fond. */
export const echelle = (d: Decor, y: number) => (y - d.fuite) / (d.plein - d.fuite);

const loin = ([ax, ay]: Point, [bx, by]: Point) => Math.hypot(ax - bx, ay - by);

/** Le point de la ligne AB le plus proche de P. */
function surLigne([px, py]: Point, [ax, ay]: Point, [bx, by]: Point): Point {
  const [dx, dy] = [bx - ax, by - ay];
  const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)));
  return [ax + t * dx, ay + t * dy];
}

/** Ou il va vraiment : le point clique s'il est au sol, sinon le bout de sol le plus proche. */
export function auSol(d: Decor, p: Point): Point {
  if (dans(p, d.sol)) return p;
  return d.sol.map((a, i) => surLigne(p, a, d.sol[(i + 1) % d.sol.length])).sort((a, b) => loin(p, a) - loin(p, b))[0];
}

/** La longueur d'un trajet sur l'image, avec ce que la profondeur en cache. */
const trajet = (de: Point, vers: Point) => Math.hypot(vers[0] - de[0], (vers[1] - de[1]) * PROFONDEUR);

/** Le chemin vraiment fait par ses pieds, quelle que soit sa taille a l'ecran. */
export const parcouru = (d: Decor, de: Point, vers: Point) => trajet(de, vers) / echelle(d, de[1]);

/** L'image du pas apres ce chemin. Il part pieds joints, jamais d'une grande enjambee. */
export const pasDe = (chemin: number) => (Math.floor((chemin / FOULEE) * PAS) + 2) % PAS;

/** Vrai s'il s'eloigne plus qu'il ne va de cote : on le voit de dos. */
export const deDos = (de: Point, vers: Point) => (de[1] - vers[1]) * PROFONDEUR > Math.abs(vers[0] - de[0]);

/** Ou il en est apres `dt` secondes de marche. */
export function avancer(d: Decor, de: Point, vers: Point, dt: number): Point {
  const [dx, dy] = [vers[0] - de[0], vers[1] - de[1]];
  const reste = trajet(de, vers);
  const pas = VITESSE * echelle(d, de[1]) * dt;
  return reste <= pas ? vers : [de[0] + (dx / reste) * pas, de[1] + (dy / reste) * pas];
}
