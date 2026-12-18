/** La pluie sur le plan du club, vu de haut : partout sauf dans les pieces, dont on a enleve le toit. */
import { modulo, sort } from "./ambiance";
import { dans, ZONES } from "./zones";

/** La taille du plan, en pixels (jeu/public/img/club0.webp). */
export const LARGE = 480;
export const HAUT = 270;

const PIECES = Object.entries(ZONES).flatMap(([id, zone]) => (id === "ruelle" ? [] : [zone]));

/** Ce qui est a l'abri, calcule une fois : un booleen par pixel. */
const abri = Array.from({ length: LARGE * HAUT }, (_, i) => {
  const point = [(((i % LARGE) + 0.5) / LARGE) * 100, ((Math.floor(i / LARGE) + 0.5) / HAUT) * 100] as const;
  return PIECES.some((zone) => dans(point, zone));
});

/** Les pixels mouilles a l'instant t, en secondes. Sans hasard : le meme instant donne la meme pluie. */
export function gouttes(t: number): [x: number, y: number][] {
  const points: [number, number][] = [];
  for (let i = 0; i < 190; i++) {
    const z = 0.6 + 0.8 * sort(i);
    const y = modulo(sort(i + 200) * (HAUT + 24) + 260 * z * t, HAUT + 24) - 12;
    const x = modulo(sort(i + 400) * LARGE - 45 * z * t, LARGE);
    for (let k = 0; k < 6 * z; k++) {
      const [px, py] = [Math.round(x + k * 0.2), Math.round(y - k)];
      if (px < LARGE && py >= 0 && py < HAUT && !abri[py * LARGE + px]) points.push([px, py]);
    }
  }
  return points;
}
