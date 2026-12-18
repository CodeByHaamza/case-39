/** La carte de chaque affaire, vue de haut : une zone par lieu, relevee sur la maquette (style/jeu.js pour le club). */
import type { CSSProperties } from "react";
import type { Lueur } from "./decors";

/** Des points en % de l'image. */
export type Zone = readonly (readonly [number, number])[];

/** La carte d'une affaire. */
export interface Carte {
  /** Deux images de 480 par 270 : tout eteint, et tout allume. Chaque zone decoupe sa part de la seconde. */
  eteinte: string;
  allumee: string;
  zones: Record<string, Zone>;
  /** Du fond vers le dessus : les murs des pieces passent devant ce qui est derriere. */
  ordre: readonly string[];
  /** Ou poser le nom d'un lieu : au milieu de son sol. */
  reperes: Record<string, readonly [number, number]>;
  /** Ce qui tombe du ciel, et les zones qui n'ont pas de toit. */
  ciel?: { tombe: "pluie" | "neige"; dehors: readonly string[] };
  lueurs: readonly Lueur[];
}

const CLUB: Carte = {
  eteinte: "/img/club0.webp",
  allumee: "/img/club1.webp",
  zones: {
    ruelle: [
      [75.4, 26.4],
      [85.7, 35.8],
      [85.7, 55.3],
      [56.2, 88.7],
      [45.9, 79.4],
      [45.9, 59.9],
    ],
    salle: [
      [33.3, 15.7],
      [64.3, 43.7],
      [64.3, 57.2],
      [45.2, 78.8],
      [14.3, 50.8],
      [14.3, 37.3],
    ],
    loge: [
      [43.8, 4.2],
      [56.1, 15.4],
      [56.1, 28.5],
      [45.7, 40.4],
      [33.3, 29.2],
      [33.3, 16],
    ],
    regie: [
      [56.1, 15.4],
      [63.7, 22.2],
      [63.7, 35.4],
      [53.3, 47.2],
      [45.7, 40.4],
      [45.7, 27.2],
    ],
    bureau: [
      [63.7, 22.2],
      [74.7, 32.2],
      [74.7, 45.3],
      [64.3, 57.2],
      [53.3, 47.2],
      [53.3, 34.1],
    ],
  },
  ordre: ["ruelle", "salle", "loge", "regie", "bureau"],
  reperes: {
    salle: [36, 56],
    loge: [40, 22],
    regie: [54.7, 33.5],
    bureau: [68, 44.5],
    ruelle: [68, 70],
  },
  ciel: { tombe: "pluie", dehors: ["ruelle"] },
  // Le reverbere de la ruelle.
  lueurs: [{ ou: [343, 183], rayon: 46, haut: 0.5, couleur: "255, 240, 208", force: 0.2, neon: true }],
};

/** Le depot des taxis, sous la neige, et le diner de l'autre cote de la rue (style/sources/cartes.html, qui donne les zones). */
const DEPOT: Carte = {
  eteinte: "/img/carte-depot-0.webp",
  allumee: "/img/carte-depot-1.webp",
  zones: {
    garage: [
      [32.9, 15],
      [60.5, 39.7],
      [60.5, 52],
      [42.1, 72.8],
      [14.5, 48.1],
      [14.5, 35.8],
    ],
    standard: [
      [41.8, 4.9],
      [52.5, 14.4],
      [52.5, 26.7],
      [43.6, 36.8],
      [32.9, 27.3],
      [32.9, 15],
    ],
    compta: [
      [52.5, 14.4],
      [61.3, 22.3],
      [61.3, 34.6],
      [52.4, 44.7],
      [43.6, 36.8],
      [43.6, 24.5],
    ],
    box: [
      [61.3, 22.3],
      [69.4, 29.6],
      [69.4, 41.9],
      [60.5, 52],
      [52.4, 44.7],
      [52.4, 32.4],
    ],
    diner: [
      [72.8, 43.8],
      [82.2, 52.2],
      [82.2, 62.4],
      [66.1, 80.7],
      [56.6, 72.3],
      [56.6, 62.1],
    ],
  },
  ordre: ["garage", "standard", "compta", "box", "diner"],
  reperes: {
    garage: [33, 60],
    standard: [42.5, 22],
    compta: [52.5, 33],
    box: [61, 41],
    diner: [69.5, 71],
  },
  ciel: { tombe: "neige", dehors: [] },
  // Le reverbere, la lampe de l'enseigne et celle de la pompe.
  lueurs: [
    { ou: [350, 97], rayon: 40, haut: 0.7, couleur: "255, 240, 208", force: 0.2 },
    { ou: [250, 140], rayon: 20, couleur: "255, 240, 208", force: 0.16, neon: true },
  ],
};

/** L'appartement des Dahl, au deuxieme : cinq pieces, sans le toit (style/sources/cartes.html). */
const APPART: Carte = {
  eteinte: "/img/carte-appart-0.webp",
  allumee: "/img/carte-appart-1.webp",
  zones: {
    anders: [
      [27.9, 7.4],
      [40.5, 19],
      [40.5, 34.2],
      [26.5, 50.5],
      [14, 38.9],
      [14, 23.7],
    ],
    salon: [
      [40.5, 19],
      [60.9, 37.9],
      [60.9, 53.1],
      [45.6, 71],
      [25.1, 52.2],
      [25.1, 37],
    ],
    cuisine: [
      [53.1, 4.3],
      [68, 18.1],
      [68, 33.3],
      [55.4, 48],
      [40.5, 34.2],
      [40.5, 19],
    ],
    soupente: [
      [68, 18.1],
      [78.2, 27.6],
      [78.2, 42.7],
      [65.7, 57.4],
      [55.4, 48],
      [55.4, 32.8],
    ],
    chambre: [
      [60.9, 37.9],
      [73.5, 49.5],
      [73.5, 64.7],
      [58.1, 82.6],
      [45.6, 71],
      [45.6, 55.9],
    ],
  },
  ordre: ["anders", "cuisine", "soupente", "salon", "chambre"],
  reperes: {
    anders: [27.2, 35],
    salon: [43, 51.1],
    cuisine: [54.3, 32.2],
    soupente: [66.8, 43.8],
    chambre: [59.5, 66.3],
  },
  ciel: { tombe: "neige", dehors: [] },
  // Deux fenetres encore allumees, au premier.
  lueurs: [
    { ou: [82, 142], rayon: 16, couleur: "255, 226, 170", force: 0.2 },
    { ou: [232, 221], rayon: 16, couleur: "255, 226, 170", force: 0.2 },
  ],
};

/** Les cartes, par numero d'affaire. */
export const CARTES: Readonly<Record<number, Carte>> = { 1: CLUB, 2: DEPOT, 3: APPART };

/** Le temps qu'il fait, dans cette affaire. */
export const ilNeige = (numero: number) => CARTES[numero].ciel?.tombe === "neige";

const arrondi = (n: number) => Math.round(n * 100) / 100;

/** Le bouton d'une zone : son rectangle, la part de l'image allumee, et la decoupe. */
export function boite(zone: Zone): { x: number; y: number; l: number; h: number; style: CSSProperties } {
  const xs = zone.map(([x]) => x);
  const ys = zone.map(([, y]) => y);
  const [x, y] = [Math.min(...xs), Math.min(...ys)];
  const [l, h] = [Math.max(...xs) - x, Math.max(...ys) - y];
  // Un fond en % se place par rapport a l'espace qui reste : il n'en reste pas si la zone prend toute la largeur.
  const place = (debut: number, taille: number) => (taille >= 100 ? 0 : arrondi((debut / (100 - taille)) * 100));
  return {
    x,
    y,
    l,
    h,
    style: {
      left: `${arrondi(x)}%`,
      top: `${arrondi(y)}%`,
      width: `${arrondi(l)}%`,
      height: `${arrondi(h)}%`,
      backgroundSize: `${arrondi(10000 / l)}% ${arrondi(10000 / h)}%`,
      backgroundPosition: `${place(x, l)}% ${place(y, h)}%`,
      clipPath: `polygon(${zone.map(([px, py]) => `${arrondi(((px - x) / l) * 100)}% ${arrondi(((py - y) / h) * 100)}%`).join(",")})`,
    },
  };
}

/** Vrai si le point est dans la zone (regle du pair et de l'impair). */
export function dans([px, py]: readonly [number, number], zone: Zone): boolean {
  let dedans = false;
  for (let i = 0, j = zone.length - 1; i < zone.length; j = i++) {
    const [xi, yi] = zone[i];
    const [xj, yj] = zone[j];
    if (yi > py !== yj > py && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi) dedans = !dedans;
  }
  return dedans;
}

/** Le numero du dossier : la premiere affaire du jeu est la trente-neuvieme de l'inspecteur. */
export const dossier = (numero: number) => 38 + numero;
