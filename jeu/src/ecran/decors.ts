/**
 * Les lieux ou l'on marche : leur image, leur sol, et ce qu'on y regarde.
 * Tout est en pixels du decor, 384 par 216. Les lieux qui n'en ont pas encore se fouillent sur le plan.
 */
export const LARGEUR = 384;
export const HAUTEUR = 216;

export type Point = readonly [number, number];

/** Leurs noms et les remarques sont dans textes.ts, sous `promenade`. */
export type CleRemarque = "poubelles" | "enseigne" | "ardoise";
export type CleObjet = "porte" | "traces" | CleRemarque;

/** Un indice, par sa place dans `contient` ; ou rien d'utile, et l'inspecteur fait une remarque. */
export type Objet = Pose & ({ cle: Exclude<CleObjet, CleRemarque>; rang: number } | { cle: CleRemarque; rang?: undefined });

interface Pose {
  /** Ou cliquer : x, y, largeur, hauteur. */
  zone: readonly [number, number, number, number];
  /** Ou brille l'etoile d'un indice pas encore ramasse. */
  eclat?: Point;
  /** Ou il s'arrete pour le regarder, et de quel cote il se tourne : 1 a droite, -1 a gauche. */
  pied: Point;
  sens: 1 | -1;
}

export interface Decor {
  image: string;
  /** La ligne de fuite, et la hauteur du sol ou le personnage fait sa vraie taille. */
  fuite: number;
  plein: number;
  /** Ou l'on peut poser le pied. Sans creux : en ligne droite, on n'en sort jamais. */
  sol: readonly Point[];
  /** Il entre par `entree`, et s'arrete a `arrivee`. */
  entree: Point;
  arrivee: Point;
  /** De gauche a droite : c'est l'ordre du clavier. */
  objets: readonly Objet[];
  /** Les deux paires de semelles, dans la boue : le decor ne les a pas. */
  semelles?: readonly Point[];
  /** Le milieu d'une enseigne allumee. */
  neon?: Point;
}

export const DECORS: Partial<Record<string, Decor>> = {
  ruelle: {
    image: "/img/ruelle.webp",
    fuite: 104,
    plein: 197,
    sol: [
      [116, 166],
      [272, 164],
      [340, 174],
      [364, 204],
      [106, 206],
    ],
    entree: [108, 203],
    arrivee: [146, 194],
    objets: [
      { cle: "ardoise", zone: [38, 170, 50, 30], pied: [112, 198], sens: -1 },
      { cle: "poubelles", zone: [72, 134, 48, 34], pied: [132, 170], sens: -1 },
      { cle: "traces", rang: 1, zone: [180, 166, 42, 24], eclat: [201, 170], pied: [236, 182], sens: -1 },
      { cle: "enseigne", zone: [256, 8, 46, 70], pied: [246, 172], sens: 1 },
      { cle: "porte", rang: 0, zone: [282, 84, 28, 78], eclat: [288, 126], pied: [268, 168], sens: 1 },
    ],
    semelles: [
      [193, 177],
      [209, 177],
    ],
    neon: [278, 42],
  },
};
