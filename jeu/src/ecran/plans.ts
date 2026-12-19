/**
 * Les plans qu'on filme : la ligne des suspects, le duel, et les decors de la derniere scene.
 * Rien ici ne dit qui est coupable : qui est a l'image, et ce qu'on lit dessous, vient du serveur apres l'accusation.
 */
import type { DecorFin, ISSUES } from "../moteur/affaire";
import { neige } from "./ambiance";
import type { Bruit } from "./bruits";
import { CABINET, DECORS, HAUTEUR, type Point, type Rectangle } from "./decors";
import type { Acteur, Pose, Prise } from "./film";

/** Le bureau de l'inspecteur, quand on le filme. Il pleut sur le carreau, ou il neige derriere. */
export const PIECE = (ilNeige: boolean): Omit<Prise, "acteurs"> => {
  const { image, largeur, fuite, plein, sol, lueurs, vitre } = CABINET;
  return { image, largeur, fuite, plein, sol, lueurs, ...(ilNeige ? { dessous: (g, t) => neige(g, [vitre!], t) } : { vitre }) };
};
/** Il est derriere sa table : le meuble, devant lui, cache ses jambes. */
export const CHEZ_LUI = (ilNeige: boolean): Prise => ({
  ...PIECE(ilNeige),
  poussiere: CABINET.poussiere,
  devant: CABINET.devant!.image,
  acteurs: () => [{ qui: "inspecteur", ou: [262, 176], sens: -1 }],
});
/** Il se leve, et il sort. */
export const IL_SORT = (ilNeige: boolean): Prise => ({
  ...PIECE(ilNeige),
  devant: CABINET.devant!.image,
  acteurs: (t) => {
    const k = Math.min(1, Math.max(0, t - 0.8) / 4.6);
    return k >= 1 ? [] : [{ qui: "inspecteur", ou: [212 - 132 * k, 182 - 11 * k], sens: -1, ...(k > 0 && { pas: Math.floor(t * 9) % 8 }) }];
  },
});

/** Quelqu'un entre chez lui, fait trois pas, et s'arrete devant la table. */
export const ELLE_ENTRE = (ilNeige: boolean, qui: string): Prise => ({
  ...PIECE(ilNeige),
  poussiere: CABINET.poussiere,
  devant: CABINET.devant!.image,
  acteurs: (t) => {
    const k = Math.min(1, t / 2.2);
    return [
      { qui: "inspecteur", ou: [262, 176], sens: -1 },
      { qui, ou: [88 + 56 * k, 172 + 12 * k - Math.abs(Math.sin(t * 6.3)) * (k < 1 ? 1.6 : 0)], sens: 1 },
    ];
  },
});

/** Ce que voit la camera : le point au milieu, en pixels du decor, et de combien elle s'approche. */
export interface Cadre {
  x: number;
  y: number;
  zoom: number;
}

/** Tout ce qu'on filme a cette largeur. */
export const LARGEUR = 384;

const entre = (n: number, a: number, b: number) => Math.max(a, Math.min(b, n));
// Sans le -0 ni les virgules sans fin.
const pourcent = (n: number) => `${Math.round(-n * 1e4) / 100 || 0}%`;

/** La transformation qui met ce point au milieu. Au bord, elle s'arrete : jamais de vide a l'image. */
export function cadrer({ x, y, zoom }: Cadre): string {
  const bord = 0.5 / zoom;
  const [fx, fy] = [entre(x / LARGEUR, bord, 1 - bord), entre(y / HAUTEUR, bord, 1 - bord)];
  return `translate(${pourcent(fx * zoom - 0.5)}, ${pourcent(fy * zoom - 0.5)}) scale(${zoom})`;
}

/** Un bruit : dans combien de secondes, lequel, sa force, sa vitesse. */
export type Note = readonly [dans: number, nom: Bruit, force?: number, vite?: number];

export interface PlanFilme {
  prise: Prise;
  de: Cadre;
  vers: Cadre;
  bruits: Note[];
  /** Un eclair, a la n-ieme seconde. Un seul, et jamais dans la premiere. */
  eclair?: number;
  /** Le temps dans le noir avant de voir : on entend d'abord. */
  noir?: number;
}

const LAMPE = "255, 226, 170";
const FILM = { largeur: LARGEUR, fuite: 92, plein: 200 } as const;
const PLANCHES = { ...FILM, image: "/img/lieu-scene.webp", devant: "/img/lieu-scene-devant.webp", sol: [] } as const;
const SOL: Point[] = [
  [0, 150],
  [384, 216],
];
/** Devant le depot, sous la neige. L'enseigne est rouge, et les phares des deux taxis eclairent le milieu. */
const RUE = {
  ...FILM,
  image: "/img/lieu-rue.webp",
  devant: "/img/lieu-rue-devant.webp",
  sol: [],
  neige: [[0, 0, LARGEUR, HAUTEUR]],
} as const;

/** Le salon des Dahl, un dimanche soir : la table mise, la pendule d'un cote, la cuisine de l'autre. */
const TABLE = {
  ...FILM,
  image: "/img/lieu-table.webp",
  sol: [],
  lueurs: [
    { ou: [192, 184], rayon: 130, haut: 0.3, couleur: LAMPE, force: 0.12 },
    { ou: [192, 84], rayon: 40, couleur: LAMPE, force: 0.16 },
  ],
} as const;

/** Ou l'on reunit tout le monde : les planches du club, la rue du depot, ou le salon de la famille. */
const REUNIONS: Readonly<Record<number, Omit<Prise, "acteurs">>> = {
  1: { ...PLANCHES, lueurs: [{ ou: [192, 178], rayon: 120, haut: 0.3, couleur: LAMPE, force: 0.12 }], poussiere: [[90, 20, 200, 130]] },
  2: {
    ...RUE,
    lueurs: [
      { ou: [192, 176], rayon: 120, haut: 0.3, couleur: LAMPE, force: 0.12 },
      { ou: [192, 52], rayon: 46, couleur: "255, 60, 70", force: 0.14, neon: true },
    ],
  },
  3: TABLE,
};

/** Ou se tient chacun, quand on les reunit : une ligne par affaire. La meme hauteur pour tous : personne n'est mis en avant. */
export const PIED = 184;
export const LIGNES: Readonly<Record<number, Record<string, number>>> = {
  1: { clara: 130, victor: 172, miles: 216, sam: 256 },
  2: { nora: 130, otis: 172, jo: 216, finch: 256 },
  3: { rose: 130, ingrid: 172, gunnar: 216, nils: 256 },
};

/** Tous ensemble. Les lampes s'allument l'une apres l'autre ; puis on ne voit bien que celui qu'on regarde. Au generique, l'inspecteur n'y est pas. */
export const RANG = (numero: number, regarde: string | null, avecMoi = true): Prise => ({
  ...REUNIONS[numero],
  acteurs: (t) => [
    ...Object.entries(LIGNES[numero]).map(([qui, x], i): Acteur => {
      const allume = t < 0.5 + i * ALLUMAGE ? 1 : 0;
      return { qui, ou: [x, PIED], sens: -1, nuit: Math.max(allume, regarde && regarde !== qui ? 0.62 : 0) };
    }),
    ...(avecMoi ? [{ qui: "inspecteur", ou: [66, 212], sens: 1, dos: true } as const] : []),
  ],
});
/** Le temps entre deux lampes. */
export const ALLUMAGE = 0.38;

/** Le duel. */
const LUI: Point = [264, 184];
const MOI: Point = [122, 190];
/** Le bout de chaque canon, la ou sort le feu. */
export const CANONS: Record<"lui" | "moi", Point> = { lui: [LUI[0] - 42, 127], moi: [MOI[0] + 42, 133] };
/** Ou en est le duel : il va degainer, il vise, ou le coup est parti. */
export type Tir = (typeof ISSUES.duel)[number];
export type Temps = "attend" | "vise" | Tir;
const POSE: Record<Temps, Pose> = { attend: "debout", vise: "vise", tete: "terre", main: "main", jambe: "genou", tard: "vise" };

export const DUEL = (qui: string, temps: Temps): Prise => ({
  ...PLANCHES,
  lueurs: [{ ou: [192, 178], rayon: 120, haut: 0.3, couleur: LAMPE, force: 0.12 }],
  acteurs: () => [
    { qui, ou: LUI, sens: -1, pose: POSE[temps] },
    { qui: "inspecteur", ou: MOI, sens: 1, ...(temps !== "attend" && temps !== "tard" && temps !== "vise" && { pose: "vise" }) },
  ],
});

/** Le meme face-a-face, la ou l'on est, quand rien n'a encore bouge. */
export const FACE = (numero: number, qui: string): Prise => ({
  ...REUNIONS[numero],
  poussiere: undefined,
  acteurs: () => [
    { qui, ou: LUI, sens: -1 },
    { qui: "inspecteur", ou: MOI, sens: 1 },
  ],
});

/** Il s'enfuit, et l'inspecteur lui court apres : l'un sort de l'image, l'autre passe devant nous. Sans mouvements, on les voit en pleine course. */
export const COURIR = (numero: number, qui: string): Prise => ({
  ...REUNIONS[numero],
  poussiere: undefined,
  acteurs: (t) => {
    const s = t >= 60 ? 0.95 : t;
    const [lui, moi] = [Math.max(0, s - 0.3), Math.max(0, s - 0.7)];
    const saut = (k: number) => Math.abs(Math.sin(k * 11)) * 3;
    return [
      {
        qui,
        ou: [LUI[0] + 48 * lui + 30 * lui * lui, LUI[1] - saut(lui)],
        sens: lui > 0 ? 1 : -1,
        ...(lui > 0 && { penche: 0.16, foulee: Math.sin(lui * 11) * 0.8 || 0.01 }),
      },
      {
        qui: "inspecteur",
        ou: [MOI[0] + 66 * moi + 30 * moi * moi, MOI[1] + 8 - saut(moi)],
        sens: 1,
        ...(moi > 0 && { penche: 0.2, pas: Math.floor(moi * 17) % 8 }),
      },
    ];
  },
});

const E = (LUI[1] - FILM.fuite) / (FILM.plein - FILM.fuite);
/** Une zone de sa planche (100 x 100, les pieds au milieu du bas), posee sur le decor. */
const surLui = (x: number, y: number, l: number, h: number): Rectangle => [LUI[0] + (x - 50) * E, LUI[1] + 1 + (y - 100) * E, l * E, h * E];
export const CIBLE_PLACES: Record<Exclude<Tir, "tard">, Rectangle> = {
  tete: surLui(36, 0, 28, 25),
  main: surLui(5, 26, 24, 17),
  jambe: surLui(37, 66, 26, 34),
};
/** De loin, puis sur lui. */
export const LARGE: Cadre = { x: 192, y: 108, zoom: 1 };
/** Tout son corps tient a l'image, meme sur un ecran tres large : on peut viser la tete comme la jambe. */
export const SERRE: Cadre = { x: 254, y: 142, zoom: 1.72 };

const marche = (duree: number, t: number) => Math.min(1, t / duree);

const ENCRE = "#0c0b10";
type Tache = readonly [couleur: string, trace: string];
const poser = (g: CanvasRenderingContext2D, x: number, y: number, taches: readonly Tache[]) => {
  g.save();
  g.translate(Math.round(x), Math.round(y));
  for (const [couleur, trace] of taches) {
    g.fillStyle = couleur;
    g.fill(new Path2D(trace));
  }
  g.restore();
};
/** Sur les papiers, la ou Cabinet.tsx le pose : d'abord le cube, en ordre, puis un mot plie. */
const SUR_LA_TABLE: Point = [272, 131];
const EN_ORDRE: readonly Tache[] = [
  [ENCRE, "M3 0h4v1h2v1h1v7H9v1H7v1H3v-1H1V9H0V2h1V1h2z"],
  ["#ffd21f", "M3 1h4v1H3zM1 2h8v1H1z"],
  ["#e0142a", "M1 4h4v4H1zM3 8h2v1H3z"],
  ["#1f5fe0", "M6 4h3v4H6zM6 8h1v1H6z"],
];
const MOT: readonly Tache[] = [
  [ENCRE, "M0 5L4 1h3l4 4v5H0z"],
  ["#f6efdc", "M1 5l3-3 3 3v4H1z"],
  ["#d3cbb9", "M5 2h2l3 3v4H8V5z"],
  ["#66616a", "M2 6h4v1H2zM2 8h3v1H2z"],
];
/** Derriere le store : la tete en bas, au bout d'un fil, et une main sur son chapeau. */
const PENDU: readonly Tache[] = [
  [
    ENCRE,
    "M-1-60h1v66h-1zM-4 4h8v4h-8zM-11 8h8v4h6V8h8v4h-3v4h-3v4H-5v-4h-3v-4h-3zM-7 19H7v8h2v6H-9v-6h2zM-12 24h3v11h-2v3h-2zM9 26h3v15h-3zM-4 33h8v7h-8zM-10 40h20v2h-20zM-6 42H6v5H-6z",
  ],
];
const CHAPEAU: readonly Tache[] = [[ENCRE, "M-11 0h22v3h-22zM-7-8H6v8H-7z"]];
const NUIT = (g: CanvasRenderingContext2D, force: number) => {
  g.fillStyle = `rgb(8 7 12 / ${force})`;
  g.fillRect(0, 0, LARGEUR, HAUTEUR);
};
/** Il pend au bout de son fil, a la hauteur de `y`, et on ne le voit que sur le carreau. */
function auCarreau(g: CanvasRenderingContext2D, y: number, t: number) {
  const [x, haut, l, h] = CABINET.vitre!;
  g.save();
  g.beginPath();
  g.rect(x, haut, l, h);
  g.clip();
  g.globalAlpha = 0.84;
  poser(g, x + 34 + Math.sin(t * 1.3) * 1.4, haut + y, PENDU);
  g.restore();
}

/** Bien apres la fin, dans le bureau vide. Le premier plan : il arrive. Le deuxieme : il regarde. Le dernier : ce qu'il laisse. */
export const RETOUR: readonly PlanFilme[] = [
  {
    prise: {
      ...PIECE(false),
      lueurs: [],
      acteurs: () => [],
      dessus(g, t) {
        NUIT(g, 0.5);
        poser(g, ...SUR_LA_TABLE, EN_ORDRE);
        auCarreau(g, -52 + 50 * Math.min(1, Math.max(0, (t - 2.4) / 1.8)), t);
      },
    },
    de: { x: 192, y: 108, zoom: 1 },
    vers: { x: 256, y: 100, zoom: 2.1 },
    bruits: [
      [2.4, "fil", 0.7, 0.7],
      [4.6, "toc", 0.8, 1.2],
    ],
  },
  {
    prise: {
      ...PIECE(false),
      lueurs: [{ ou: [278, 136], rayon: 30, couleur: LAMPE, force: 0.2 }],
      acteurs: () => [{ qui: "inspecteur", ou: [254, 198], sens: 1, dos: true, nuit: 1 }],
      dessus(g) {
        NUIT(g, 0.34);
        poser(g, 254, 112, CHAPEAU);
        poser(g, ...SUR_LA_TABLE, EN_ORDRE);
      },
    },
    de: { x: 250, y: 140, zoom: 1.8 },
    vers: { x: 268, y: 138, zoom: 2.9 },
    bruits: [[1.6, "clic", 0.5, 1.1]],
  },
  {
    prise: {
      ...PIECE(false),
      lueurs: [{ ou: [278, 136], rayon: 26, couleur: LAMPE, force: 0.16 }],
      acteurs: () => [],
      dessus(g, t) {
        NUIT(g, 0.42);
        poser(g, ...SUR_LA_TABLE, MOT);
        // Il ne reste que le fil, qui se balance.
        auCarreau(g, -60, t * 1.7);
      },
    },
    de: { x: 274, y: 132, zoom: 4.4 },
    vers: { x: 262, y: 108, zoom: 1.9 },
    bruits: [
      [0.4, "papier", 0.6],
      [3, "tonnerre", 0.5],
    ],
  },
];

/** Le plan d'un decor de la derniere scene. `avecMoi` : l'inspecteur tient encore debout. */
export function filmerFin(decor: DecorFin, qui: string | null, avecMoi: boolean): PlanFilme {
  const lui = (ou: Point, reste: Partial<Acteur> = {}): Acteur[] => (qui ? [{ qui, ou, sens: -1, ...reste }] : []);
  const moi = (ou: Point, reste: Partial<Acteur> = {}): Acteur[] => (avecMoi ? [{ qui: "inspecteur", ou, sens: 1, ...reste }] : []);
  switch (decor) {
    case "ruelle": {
      const { image, largeur, fuite, plein, sol, lueurs, pluie } = DECORS.ruelle;
      return {
        prise: { image, largeur, fuite, plein, sol, lueurs, pluie, acteurs: () => [...lui([252, 180]), ...moi([166, 190])] },
        de: { x: 268, y: 130, zoom: 2 },
        vers: { x: 212, y: 122, zoom: 1.25 },
        bruits: [
          [0.1, "porte", 0.9],
          [0.6, "sirene", 0.5],
          [1.9, "photo", 0.8],
        ],
        // Les photographes : un flash au magnesium, pas deux.
        eclair: 2,
      };
    }
    case "couloir": {
      const DUREE = 7;
      const la = (t: number) => 204 - 58 * marche(DUREE, t);
      const cote = (t: number, n: number) => 192 + n * 21 * ((la(t) - 92) / 108);
      const pas = (t: number) => (t >= DUREE ? undefined : Math.floor(t * 8) % 8);
      return {
        prise: {
          ...FILM,
          image: "/img/lieu-couloir.webp",
          devant: "/img/lieu-couloir-devant.webp",
          sol: SOL,
          lueurs: [{ ou: [192, 98], rayon: 46, couleur: "246, 239, 220", force: 0.16, neon: true }],
          acteurs: (t) => [
            // De dos, a contre-jour : on ne voit que la facon de marcher.
            ...lui([cote(t, -1), la(t) - (t < DUREE && Math.floor(t * 4) % 2 ? 1 : 0)], { nuit: 1 }),
            ...[
              {
                qui: "inspecteur",
                ou: [cote(t, 1), la(t) + 1] as const,
                sens: 1 as const,
                dos: true,
                pas: pas(t),
                nuit: avecMoi ? 0.55 : 1,
              },
            ],
          ],
        },
        de: { x: 192, y: 130, zoom: 1.5 },
        vers: { x: 192, y: 112, zoom: 1.12 },
        bruits: Array.from({ length: 12 }, (_, i): Note => [0.3 + i * 0.52, "pasDur", 0.8 - i * 0.055, 0.92 + (i % 2) * 0.1]),
      };
    }
    case "cellule":
      return {
        prise: {
          ...FILM,
          image: "/img/lieu-cellule.webp",
          devant: "/img/lieu-cellule-devant.webp",
          sol: SOL,
          lueurs: [{ ou: [212, 190], rayon: 70, haut: 0.35, couleur: "223, 232, 255", force: 0.14 }],
          vitre: [208, 51, 48, 42],
          acteurs: () => lui([210, 190]),
        },
        de: { x: 214, y: 128, zoom: 1.9 },
        vers: { x: 192, y: 110, zoom: 1.06 },
        bruits: [
          [0, "cellule", 1],
          [3.5, "tonnerre", 1],
        ],
        eclair: 3.2,
        noir: 0.95,
      };
    case "cimetiere":
      return {
        prise: {
          ...FILM,
          image: "/img/lieu-cimetiere.webp",
          sol: SOL,
          pluie: true,
          acteurs: () => [...lui([236, 196]), ...moi([180, 210], { dos: true })],
        },
        de: { x: 178, y: 140, zoom: 1.7 },
        vers: { x: 192, y: 108, zoom: 1.04 },
        bruits: [[2.6, "tonnerre", 0.9]],
        eclair: 2.3,
      };
    case "scene":
      return {
        prise: {
          ...PLANCHES,
          lueurs: [{ ou: [192, 176], rayon: 70, haut: 0.32, couleur: LAMPE, force: 0.3 }],
          poussiere: [[130, 20, 130, 150]],
          acteurs: () => lui([136, 186]),
        },
        de: qui ? { x: 110, y: 140, zoom: 2 } : { x: 192, y: 150, zoom: 1.7 },
        vers: qui ? { x: 150, y: 126, zoom: 1.3 } : LARGE,
        bruits: qui
          ? [
              [1.4, "toc", 0.5, 0.6],
              [2.6, "tonnerre", 0.8],
            ]
          : [[0.8, "note", 0.8]],
        ...(qui && { eclair: 2.3 }),
      };
    case "rue":
      return {
        prise: { ...REUNIONS[2], acteurs: () => [...lui([226, 184]), ...moi([150, 188])] },
        de: { x: 214, y: 132, zoom: 2 },
        vers: { x: 192, y: 112, zoom: 1.12 },
        bruits: [
          [0.2, "porte", 0.7],
          [1.1, "pasMouille", 0.5],
          [1.7, "pasMouille", 0.4],
        ],
      };
    case "pont":
      return {
        prise: {
          ...FILM,
          image: "/img/lieu-pont.webp",
          devant: "/img/lieu-pont-devant.webp",
          sol: [],
          neige: [[0, 0, LARGEUR, HAUTEUR]],
          lueurs: [{ ou: [192, 124], rayon: 30, couleur: "255, 60, 70", force: 0.16, neon: true }],
          acteurs: () => [...lui([240, 206]), ...moi([176, 212], { dos: true })],
        },
        de: { x: 192, y: 116, zoom: 2.1 },
        vers: { x: 192, y: 112, zoom: 1.05 },
        bruits: [[0.6, "sirene", 0.4]],
      };
    case "table":
      return {
        prise: { ...TABLE, acteurs: () => [...lui([138, 184]), ...moi([236, 190], { sens: -1 })] },
        de: { x: 128, y: 126, zoom: 2 },
        vers: { x: 182, y: 112, zoom: 1.15 },
        // La pendule.
        bruits: [
          [0.8, "toc", 0.5, 0.5],
          [1.8, "toc", 0.5, 0.45],
          [2.8, "toc", 0.5, 0.5],
        ],
      };
  }
}
