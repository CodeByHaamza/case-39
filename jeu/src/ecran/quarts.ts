/**
 * Les quarts de tour d'un cube. Que du calcul : Cube.tsx les montre.
 * Les axes sont ceux du CSS : x a droite, y en bas, z vers nous. Tourner de +1, c'est +90 degres en CSS.
 */

export type V3 = readonly [number, number, number];
/** Une matrice de trois lignes. */
type M3 = readonly [V3, V3, V3];
type Axe = 0 | 1 | 2;
type Sens = 1 | -1;

export interface Coup {
  axe: Axe;
  couche: -1 | 0 | 1;
  sens: Sens;
}

/** Un petit cube : d'ou il vient, ou il est, et comment il est tourne. */
export interface Petit {
  chez: V3;
  p: V3;
  m: M3;
}

/** D'ou on le regarde, en degres : `rotateX(x) rotateY(y)`. */
export interface Vue {
  x: number;
  y: number;
}

export type Face = "haut" | "bas" | "gauche" | "droite" | "devant" | "derriere";

/** Un quart de tour a droite, vu de face. */
const quart = (axe: Axe, couche: Sens): Coup => ({ axe, couche, sens: couche });
export const FACES: Record<Face, Coup> = {
  haut: quart(1, -1),
  bas: quart(1, 1),
  gauche: quart(0, -1),
  droite: quart(0, 1),
  devant: quart(2, 1),
  derriere: quart(2, -1),
};

/** Les six cotes, dans l'ordre de leurs couleurs (cube.module.css). */
export const COTES: readonly V3[] = [
  [0, -1, 0],
  [0, 1, 0],
  [-1, 0, 0],
  [1, 0, 0],
  [0, 0, 1],
  [0, 0, -1],
];

const DROIT: M3 = [
  [1, 0, 0],
  [0, 1, 0],
  [0, 0, 1],
];

const scalaire = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
// `+ 0` : sans lui, des -0 se glissent partout.
export const appliquer = (m: M3, v: V3): V3 => [scalaire(m[0], v) + 0, scalaire(m[1], v) + 0, scalaire(m[2], v) + 0];
const colonne = (m: M3, i: Axe): V3 => [m[0][i], m[1][i], m[2][i]];
const vectoriel = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

function fois(a: M3, b: M3): M3 {
  const ligne = (i: Axe): V3 => [0, 1, 2].map((j) => scalaire(a[i], colonne(b, j as Axe)) + 0) as unknown as V3;
  return [ligne(0), ligne(1), ligne(2)];
}

const quartDeTour = (axe: Axe, s: Sens): M3 =>
  [
    [
      [1, 0, 0],
      [0, 0, -s],
      [0, s, 0],
    ],
    [
      [0, 0, s],
      [0, 1, 0],
      [-s, 0, 0],
    ],
    [
      [0, -s, 0],
      [s, 0, 0],
      [0, 0, 1],
    ],
  ][axe] as unknown as M3;

// --- Les coups, une lettre chacun : c'est ainsi que le navigateur garde le cube.

const A = "a".charCodeAt(0);
export const lettre = ({ axe, couche, sens }: Coup) => String.fromCharCode(A + axe * 6 + (couche + 1) * 2 + (sens > 0 ? 1 : 0));
const coupDe = (l: string): Coup => {
  const n = l.charCodeAt(0) - A;
  return { axe: Math.floor(n / 6) as Axe, couche: ((Math.floor(n / 2) % 3) - 1) as Coup["couche"], sens: n % 2 ? 1 : -1 };
};
const inverse = (c: Coup): Coup => ({ ...c, sens: -c.sens as Sens });

/** Ce qui vient du navigateur, remis d'aplomb : on ne sait pas qui y a touche. */
export const enCoups = (x: unknown): string => (typeof x === "string" ? x.slice(0, 5000).replace(/[^a-r]/g, "") : "");

/** Un coup de plus. Defaire le dernier l'efface : la suite ne grandit pas pour rien. */
export const ajouter = (coups: string, c: Coup): string => (coups.endsWith(lettre(inverse(c))) ? coups.slice(0, -1) : coups + lettre(c));

/** Le coup qui defait le dernier, ou rien si personne n'y a touche. */
export const retour = (coups: string): Coup | null => (coups ? inverse(coupDe(coups.at(-1)!)) : null);

const tourner = (cubes: readonly Petit[], { axe, couche, sens }: Coup): Petit[] => {
  const q = quartDeTour(axe, sens);
  return cubes.map((c) => (c.p[axe] === couche ? { ...c, p: appliquer(q, c.p), m: fois(q, c.m) } : c));
};

const NEUF: readonly Petit[] = [-1, 0, 1].flatMap((x) =>
  [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => ({ chez: [x, y, z] as const, p: [x, y, z] as const, m: DROIT }))),
);

export const rejouer = (coups: string): Petit[] => [...coups].reduce((cubes, l) => tourner(cubes, coupDe(l)), [...NEUF]);

/** Chaque cote n'a plus qu'une couleur, meme si le cube entier est de travers. */
export const resolu = (cubes: readonly Petit[]): boolean => {
  const vues = new Map<string, Set<number>>();
  for (const { chez, p, m } of cubes)
    COTES.forEach((d, couleur) => {
      if (scalaire(chez, d) !== 1) return;
      const ou = appliquer(m, d).join();
      if (scalaire(p, appliquer(m, d)) === 1) vues.set(ou, (vues.get(ou) ?? new Set()).add(couleur));
    });
  return [...vues.values()].every((s) => s.size === 1);
};

/** Vingt-deux quarts de tour, jamais deux de suite sur le meme axe. */
export function melanger(hasard: () => number): string {
  let coups = "";
  let avant = -1;
  while (coups.length < 22) {
    const axe = Math.floor(hasard() * 3) as Axe;
    if (axe === avant) continue;
    avant = axe;
    coups += lettre({ axe, couche: hasard() < 0.5 ? -1 : 1, sens: hasard() < 0.5 ? -1 : 1 });
  }
  return coups;
}

// --- Du doigt au coup.

/** Le cube suit le doigt. On ne passe jamais par-dessus : le haut reste en haut. */
export const tournerVue = ({ x, y }: Vue, [dx, dy]: readonly [number, number]): Vue => ({
  x: Math.max(-80, Math.min(80, x - dy * 0.6)),
  y: y + dx * 0.6,
});

/** Ou va chaque axe du cube, une fois a l'ecran. */
function matriceDe({ x, y }: Vue): M3 {
  const [a, b] = [(x * Math.PI) / 180, (y * Math.PI) / 180];
  const [cx, sx, cy, sy] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)];
  return [
    [cy, 0, sy],
    [sx * sy, cx, -sx * cy],
    [-cx * sy, sx, cx * cy],
  ];
}

/** On a pris la pastille du petit cube `p`, tournee vers `n`, et on tire de `vers` pixels : quelle rangee tourne ? */
export function coupAuDoigt(p: V3, n: V3, vers: readonly [number, number], vue: Vue): Coup {
  const v = matriceDe(vue);
  const choix = ([0, 1, 2] as const)
    .filter((axe) => n[axe] === 0)
    .map((axe) => {
      const part = appliquer(v, vectoriel(DROIT[axe], n));
      return { axe, force: part[0] * vers[0] + part[1] * vers[1] };
    });
  const { axe, force } = Math.abs(choix[0].force) > Math.abs(choix[1].force) ? choix[0] : choix[1];
  return { axe, couche: p[axe] as Coup["couche"], sens: force >= 0 ? 1 : -1 };
}

/** Le quart de tour de la face qu'on a la sous les yeux : « devant » reste devant, meme si on a tourne le cube. */
export function faceVers(face: Face, vue: Vue): Coup {
  const v = matriceDe(vue);
  /** Parmi ces axes, celui qui pointe le plus dans cette direction de l'ecran. */
  const plusVers = (axes: readonly Axe[], ligne: Axe) => axes.reduce((a, b) => (Math.abs(v[ligne][b]) > Math.abs(v[ligne][a]) ? b : a));
  const z = plusVers([0, 1, 2], 2);
  const y = plusVers(
    ([0, 1, 2] as const).filter((a) => a !== z),
    1,
  );
  const x = ([0, 1, 2] as const).find((a) => a !== z && a !== y)!;
  const [axe, ligne, cote] = (
    { haut: [y, 1, -1], bas: [y, 1, 1], gauche: [x, 0, -1], droite: [x, 0, 1], devant: [z, 2, 1], derriere: [z, 2, -1] } as const
  )[face];
  return quart(axe, (Math.sign(v[ligne][axe]) * cote || 1) as Sens);
}
