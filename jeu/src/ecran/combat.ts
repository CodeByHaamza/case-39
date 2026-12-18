/** Le corps a corps, sans une image : il annonce un cote, on part de l'autre, et on frappe avant qu'il se remette. */
import type { ISSUES } from "../moteur/affaire";

/** Trois coups donnes, et c'est fini. Trois recus aussi. */
export const COUPS = 3;

export interface Assaut {
  /** Le cote d'ou vient le coup : -1 a gauche, 1 a droite. */
  cote: -1 | 1;
  /** En secondes : il tourne autour, il arme son geste, puis il reste ouvert s'il a manque. */
  garde: number;
  arme: number;
  ouvert: number;
}

/** Toujours les memes, de plus en plus vifs. Au bout, ca reprend du debut. */
export const ASSAUTS: readonly Assaut[] = [
  { cote: 1, garde: 1.6, arme: 1.1, ouvert: 1.3 },
  { cote: -1, garde: 1.3, arme: 0.95, ouvert: 1.15 },
  { cote: -1, garde: 1.7, arme: 0.8, ouvert: 1.05 },
  { cote: 1, garde: 0.9, arme: 0.75, ouvert: 1 },
  { cote: -1, garde: 1.2, arme: 0.65, ouvert: 0.95 },
  { cote: 1, garde: 1.5, arme: 0.6, ouvert: 0.9 },
];

export interface Etat {
  t: number;
  /** L'assaut en cours, et l'heure ou il a commence. */
  n: number;
  depuis: number;
  /** Le cote ou l'on est parti, 0 si l'on n'a pas bouge. */
  esquive: -1 | 0 | 1;
  /** On a tape dans sa garde : plus le temps d'esquiver celui-la. */
  engage: boolean;
  donnes: number;
  recus: number;
}
export const DEBUT: Etat = { t: 0, n: 0, depuis: 0, esquive: 0, engage: false, donnes: 0, recus: 0 };

/** Le cote ou il faut partir. */
export const abri = (a: Assaut): -1 | 1 => (a.cote === 1 ? -1 : 1);

const assaut = (e: Etat) => ASSAUTS[e.n % ASSAUTS.length];
const suivant = (e: Etat, depuis: number): Etat => ({ ...e, n: e.n + 1, depuis, esquive: 0, engage: false });

export function phase(e: Etat): "garde" | "arme" | "ouvert" {
  const { garde, arme } = assaut(e);
  const d = e.t - e.depuis;
  return d < garde ? "garde" : d < garde + arme ? "arme" : "ouvert";
}

/** Comment ca finit, ou null tant que ca dure. */
export function issue(e: Etat): (typeof ISSUES.combat)[number] | null {
  if (e.donnes >= COUPS) return "assomme";
  return e.recus >= COUPS ? "blesse" : null;
}

/** Fait passer le temps jusqu'a la seconde `t`, assaut apres assaut. */
export function jusqua(e: Etat, t: number): Etat {
  let suite = e;
  while (!issue(suite)) {
    const { garde, arme, ouvert } = assaut(suite);
    const tombe = suite.depuis + garde + arme;
    if (t < tombe) break;
    if (suite.esquive !== abri(assaut(suite))) suite = suivant({ ...suite, recus: suite.recus + 1 }, tombe);
    else if (t >= tombe + ouvert) suite = suivant(suite, tombe + ouvert);
    else break;
  }
  return { ...suite, t: Math.max(suite.t, t) };
}

/** Part d'un cote. Trop tot, ca ne compte pas ; et on ne change pas d'avis en route. */
export const esquiver = (e: Etat, cote: -1 | 1): Etat =>
  issue(e) || phase(e) !== "arme" || e.esquive || e.engage ? e : { ...e, esquive: cote };

/** Frappe. Dans l'ouverture, ca porte ; pendant qu'il arme, on s'est decouvert. */
export function frapper(e: Etat): Etat {
  if (issue(e) || phase(e) === "garde") return e;
  if (phase(e) === "arme") return e.esquive ? e : { ...e, engage: true };
  return suivant({ ...e, donnes: e.donnes + 1 }, e.t);
}

/** Sans mouvements, le temps saute jusqu'au prochain choix : partir d'un cote, ou frapper. */
export function prochain(e: Etat): Etat {
  let suite = e;
  while (!issue(suite)) {
    const { garde, arme } = assaut(suite);
    const quoi = phase(suite);
    if (quoi === "ouvert" || (quoi === "arme" && !suite.esquive && !suite.engage)) break;
    suite = jusqua(suite, suite.depuis + garde + (quoi === "arme" ? arme : 0) + 1e-6);
  }
  return suite;
}
