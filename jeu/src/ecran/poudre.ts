/** La poudre a empreintes : ou le pinceau est passe, et si on en voit assez. Que du calcul : c'est Labo.tsx qui dessine. */
import type { Point } from "./decors";

/** Le cote de l'image d'une trace, en pixels. */
export const COTE = 720;
/** Ce que couvre un passage. */
export const RAYON = 78;

const CASE = 48;
const PAR_LIGNE = COTE / CASE;
/** Les cases sur le pouce, au milieu de l'image. Le metal autour ne compte pas. */
const POUCE = new Set(
  Array.from({ length: PAR_LIGNE ** 2 }, (_, i) => i).filter((i) => {
    const [x, y] = milieu(i);
    return ((x - COTE / 2) / 205) ** 2 + ((y - COTE / 2) / 250) ** 2 < 1;
  }),
);
function milieu(i: number): Point {
  return [((i % PAR_LIGNE) + 0.5) * CASE, (Math.floor(i / PAR_LIGNE) + 0.5) * CASE];
}

/** Un passage du pinceau. Rend le meme ensemble s'il n'a rien decouvert de plus. */
export function passer(faites: ReadonlySet<number>, x: number, y: number): ReadonlySet<number> {
  const neuves = [...POUCE].filter((i) => !faites.has(i) && Math.hypot(milieu(i)[0] - x, milieu(i)[1] - y) < RAYON);
  return neuves.length ? new Set([...faites, ...neuves]) : faites;
}

/** De 0 a 1. */
export const part = (faites: ReadonlySet<number>) => faites.size / POUCE.size;
/** On n'exige pas le dernier bord. */
export const ASSEZ = 0.85;
export const assez = (faites: ReadonlySet<number>) => part(faites) >= ASSEZ;

/** Les coups de pinceau tout faits, pour le clavier : du haut vers le bas, un coup a droite, un coup a gauche. */
export const COUPS = 4;
export function coup(n: number): Point[] {
  const y = 170 + n * 127;
  const passage = Array.from({ length: 13 }, (_, i): Point => [130 + i * 38.5, y + 14 * Math.sin(i)]);
  return n % 2 ? passage.reverse() : passage;
}
