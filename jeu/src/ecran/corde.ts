/** Un fil entre deux punaises : une corde, pas une regle. Elle pend un peu, et d'autant plus qu'elle est longue. */
type Point = readonly [number, number];

/** Au-dela, elle trainerait sur les cartes du dessous. */
const CREUX_MAX = 40;

/** Le trace, en SVG, et le point du milieu, ou s'accroche l'etiquette. */
export function corde([x1, y1]: Point, [x2, y2]: Point): { chemin: string; milieu: [number, number] } {
  const creux = Math.min(CREUX_MAX, Math.hypot(x2 - x1, y2 - y1) * 0.07);
  const [x, y] = [(x1 + x2) / 2, (y1 + y2) / 2];
  // Une courbe de Bezier passe a mi-chemin de son point d'appui : il est donc deux fois plus bas.
  return { chemin: `M${x1},${y1} Q${x},${y + creux * 2} ${x2},${y2}`, milieu: [x, y + creux] };
}
