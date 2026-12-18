/** La poursuite, sans une image : les taxis a eviter, la voie ou l'on roule, et comment ca finit. */
import type { ISSUES } from "../moteur/affaire";
import { MOI, VOIE, type Voiture } from "./route";

export const VOIES = 3;
/** Au troisieme, la voiture ne repart pas. */
export const CHOCS = 3;

export interface Vague {
  /** A quelle seconde elle arrive sur nous. */
  quand: number;
  /** Les voies prises, de 0 (a gauche) a 2. */
  prises: readonly number[];
}

/** Toujours la meme : qui la rejoue la connait. De plus en plus serree. */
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

// --- Ou est chacun sur la route, en metres.

/** La vitesse des taxis qui viennent sur nous, vus de dos ou de face. */
const CROISE = { dos: 27, face: 42 } as const;
/** Ou se joue un choc : le nez de notre voiture. */
const NEZ = MOI + 2.2;
/** Celui qu'on suit : son avance, et de combien il s'eloigne s'il s'echappe. */
export const AVANCE = 27;
const ECHAPPE = 40;
/** Une voiture est passee quand il y a ca entre les deux. */
const LONGUEUR = 5;

export const enMetres = (voie: number) => (voie - 1) * VOIE;
/** Ceux d'en face roulent a gauche. Au milieu, ca depend. */
const modele = (n: number, voie: number) => (voie === 0 || (voie === 1 && n % 3 === 1) ? "face" : "dos");
const distance = (n: number, voie: number, t: number) => NEZ - CROISE[modele(n, voie)] * (t - COURSE[n].quand);

/** Les taxis qu'on voit a la seconde `t`. Ceux qu'on a touches partent de cote. */
export function taxis(t: number, touches: ReadonlySet<number>): Voiture[] {
  return COURSE.flatMap(({ quand, prises }, n) =>
    prises.map((voie): Voiture => {
      const passe = t - quand;
      const derape = touches.has(n) && passe > -0.1 ? (voie === 1 ? (n % 2 ? -1 : 1) : voie - 1) * 9 * (passe + 0.1) : 0;
      return { modele: modele(n, voie), x: enMetres(voie) + derape, z: distance(n, voie, t) };
    }),
  ).filter(({ z }) => z > 3.2 && z < 100);
}

/** Ou est celui qui s'echappe, `depuis` qu'on s'est arrete. */
export const fuite = (depuis: number) => AVANCE + ECHAPPE * Math.min(1, depuis / 1.4) ** 2;

/**
 * Ou il est en travers de la route, une image plus tard. Il vise la voie libre de la vague qu'il croise, et n'en change
 * qu'une fois cette vague derriere lui : il ne passe jamais au travers d'un taxi.
 */
export function suivre(x: number, t: number, z: number, dt: number): number {
  const n = COURSE.findIndex(({ prises }, i) => prises.some((voie) => distance(i, voie, t) > z - LONGUEUR));
  const ecart = enMetres(n < 0 ? 1 : meneur(n)) - x;
  // Il donne un coup de volant, puis se redresse.
  return x + Math.sign(ecart) * Math.min(Math.abs(ecart), Math.min(13, 3 + 9 * Math.abs(ecart)) * dt);
}
