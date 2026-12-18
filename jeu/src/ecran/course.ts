/** La poursuite, sans une image : les taxis a eviter, la voie ou l'on roule, et comment ca finit. */
import type { ISSUES } from "../moteur/affaire";

export const VOIES = 3;
/** Au troisieme, la voiture ne repart pas. */
export const CHOCS = 3;

export interface Vague {
  /** A quelle seconde elle arrive sur nous. */
  quand: number;
  /** Les voies prises, de 0 (a gauche) a 2. */
  prises: readonly number[];
}

/** Toujours la meme : on ne la court qu'une fois. De plus en plus serree. */
export const COURSE: readonly Vague[] = [
  { quand: 3, prises: [1] },
  { quand: 5.2, prises: [0] },
  { quand: 7.2, prises: [1, 2] },
  { quand: 9, prises: [0] },
  { quand: 10.8, prises: [0, 1] },
  { quand: 12.5, prises: [2] },
  { quand: 14.1, prises: [0, 2] },
  { quand: 15.6, prises: [1] },
  { quand: 17.1, prises: [1, 2] },
  { quand: 18.7, prises: [0, 1] },
  { quand: 20.1, prises: [1] },
  { quand: 21.5, prises: [0, 2] },
  { quand: 22.9, prises: [0, 1] },
  { quand: 24.3, prises: [2] },
  { quand: 25.6, prises: [1, 2] },
  { quand: 26.9, prises: [0] },
];
/** Le pont. */
export const FIN = 30;

export interface Etat {
  voie: number;
  /** Les vagues deja passees. */
  n: number;
  chocs: number;
}
export const DEPART: Etat = { voie: 1, n: 0, chocs: 0 };

export const tourner = (e: Etat, sens: number): Etat => ({ ...e, voie: Math.max(0, Math.min(VOIES - 1, e.voie + sens)) });

/** Fait passer les vagues arrivees a la seconde `t`. Rend le meme etat s'il n'y en a pas. */
export function jusqua(e: Etat, t: number): Etat {
  let suite = e;
  while (suite.chocs < CHOCS && COURSE[suite.n]?.quand <= t)
    suite = { ...suite, n: suite.n + 1, chocs: suite.chocs + Number(COURSE[suite.n].prises.includes(suite.voie)) };
  return suite;
}

/** Comment ca finit, ou null tant que ca roule. */
export function issue(e: Etat): (typeof ISSUES.poursuite)[number] | null {
  if (e.chocs >= CHOCS) return "perdu";
  return e.n === COURSE.length ? "rattrape" : null;
}

const MENEUR = COURSE.reduce<number[]>((suite, { prises }) => {
  const avant = suite.at(-1) ?? 1;
  const libres = [0, 1, 2].filter((v) => !prises.includes(v));
  return [...suite, libres.sort((a, b) => Math.abs(a - avant) - Math.abs(b - avant))[0]];
}, []);
/** La voie que prend celui qu'on suit, a cette vague. */
export const meneur = (n: number) => MENEUR[Math.min(n, MENEUR.length - 1)];
