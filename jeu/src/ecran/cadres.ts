/**
 * Ou est le visage sur chaque portrait, en parts de l'image (0 a 1), qui est carree.
 * Les tetes ont toutes la meme taille dans le dessin, pas la meme place : l'ecran cadre donc
 * d'apres les yeux. Les images sortent de atelier/portraits.py.
 */
import type { CSSProperties } from "react";

/** Le milieu des deux yeux. */
export const YEUX: Record<string, [x: number, y: number]> = {
  clara: [0.485, 0.38],
  victor: [0.447, 0.337],
  miles: [0.5, 0.383],
  sam: [0.472, 0.392],
  arthur: [0.477, 0.357],
  inspecteur: [0.607, 0.418],
  gus: [0.463, 0.389],
  nora: [0.483, 0.439],
  otis: [0.472, 0.383],
  jo: [0.493, 0.434],
  finch: [0.472, 0.408],
  diner: [0.479, 0.434],
  erik: [0.477, 0.41],
  rose: [0.486, 0.44],
  ingrid: [0.473, 0.437],
  gunnar: [0.464, 0.395],
  nils: [0.483, 0.433],
  cuisine: [0.475, 0.438],
};

/** Ou s'alignent les yeux d'un portrait en grand. Plus haut que ca, on descend le portrait ; plus bas, on n'y touche pas : son buste decollerait du bas. */
const BAS = YEUX.inspecteur[1];

/** Pour un portrait en grand : ses yeux, et de combien le descendre, en parts de sa taille. */
export function enGrand(qui: string): CSSProperties {
  const [x, y] = YEUX[qui];
  return { "--x": x, "--descend": Math.max(0, BAS - y) } as CSSProperties;
}

/** Pour une vignette : la part de la hauteur du portrait qu'on y voit, les yeux aux deux cinquiemes. Carree ou large, la tete garde sa taille. */
export const VU = 0.72;

export function enVignette(qui: string): CSSProperties {
  const [x, y] = YEUX[qui];
  const pourcent = (n: number) => `${(n * 100).toFixed(2)}%`;
  return { height: pourcent(1 / VU), left: "50%", top: "42%", translate: `${pourcent(-x)} ${pourcent(-y)}` };
}
