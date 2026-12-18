/** La pluie ou la neige sur la carte, vue de haut : partout sauf dans les pieces, dont on a enleve le toit. */
import { modulo, sort } from "./ambiance";
import { dans, type Carte } from "./zones";

/** La taille de la carte, en pixels. */
export const LARGE = 480;
export const HAUT = 270;

const connus = new WeakMap<Carte, boolean[]>();

/** Ce qui est a l'abri, calcule une fois par carte : un booleen par pixel. */
function abriDe(carte: Carte): boolean[] {
  let abri = connus.get(carte);
  if (!abri) {
    const pieces = Object.entries(carte.zones).flatMap(([id, zone]) => (carte.ciel?.dehors.includes(id) ? [] : [zone]));
    abri = Array.from({ length: LARGE * HAUT }, (_, i) => {
      const point = [(((i % LARGE) + 0.5) / LARGE) * 100, ((Math.floor(i / LARGE) + 0.5) / HAUT) * 100] as const;
      return pieces.some((zone) => dans(point, zone));
    });
    connus.set(carte, abri);
  }
  return abri;
}

/** Les flocons a l'instant t : un pixel chacun, et plus lents que la pluie. */
function flocons(t: number): [x: number, y: number][] {
  return Array.from({ length: 320 }, (_, i) => {
    const z = 0.5 + sort(i);
    const x = modulo(sort(i + 400) * LARGE + 9 * z * t + 3 * Math.sin(t * 0.8 + i), LARGE);
    return [Math.min(LARGE - 1, Math.round(x)), Math.min(HAUT - 1, Math.round(modulo(sort(i + 200) * HAUT + 17 * z * t, HAUT)))];
  });
}

/** Les pixels mouilles a l'instant t, en secondes. Sans hasard : le meme instant donne la meme pluie. */
export function gouttes(carte: Carte, t: number): [x: number, y: number][] {
  const abri = abriDe(carte);
  if (carte.ciel?.tombe === "neige") return flocons(t).filter(([x, y]) => !abri[y * LARGE + x]);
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
