/**
 * Les lieux ou l'on marche : leur image, leur sol, ce qu'on y regarde, et qui s'y tient.
 * Tout est en pixels du decor : 216 de haut, et plus large que l'ecran s'il le faut.
 * Un lieu ferme au depart n'est pas ici : le navigateur le recevrait avant d'avoir ouvert la porte (src/serveur/decors.ts).
 */
import type { MotsDecor } from "../moteur/affaire";

export const HAUTEUR = 216;

export type Point = readonly [number, number];
/** x, y, largeur, hauteur. */
export type Rectangle = readonly [number, number, number, number];

/** Le nom des objets, les remarques sur ceux qui ne servent a rien, et la phrase quand il ne reste rien. */
export type Mots = MotsDecor;

/** De quel cote on regarde : 1 a droite, -1 a gauche. */
export type Sens = 1 | -1;

interface Pose {
  /** Ce qu'on voit, jamais ce qu'on y trouve : le navigateur le recoit d'avance. */
  cle: string;
  /** Ou cliquer. */
  zone: Rectangle;
  /** Ou l'inspecteur s'arrete pour le regarder, et de quel cote il se tourne. */
  pied: Point;
  sens: Sens;
  /** Il nous tourne le dos pour le regarder : c'est au mur, droit devant lui. */
  dos?: true;
  /** Une vraie porte : `true` mene dehors, comme le panneau de la sortie ; sinon, c'est le lieu d'a cote. */
  mene?: true | string;
}

/** Rien d'utile : l'inspecteur fait une remarque. */
type Bricole = Pose & { rang?: undefined; eclat?: undefined; qui?: undefined; ou?: undefined; figure?: undefined };
/** Un indice, par sa place dans `contient`, et ou brille son etoile. Ou un temoin qui se tient la, et dit ce qu'il sait une fois. */
type Indice = Pose & { rang: number; eclat: Point; qui?: undefined; ou?: undefined; figure?: { qui: string; ou: Point; repos: Sens } };
/** Un suspect : ou sont ses pieds, et ou il regarde quand personne ne vient. */
type Suspect = Pose & { qui: string; ou: Point; repos: Sens; rang?: undefined; eclat?: undefined; figure?: undefined };

export type Objet = Bricole | Indice | Suspect;

/** Une lumiere qui vit. `haut` l'ecrase : une flaque de lumiere est plus large que haute. */
export interface Lueur {
  ou: Point;
  rayon: number;
  haut?: number;
  couleur: string;
  force: number;
  /** Un neon hoquette une fois de temps en temps. */
  neon?: true;
}

export interface Decor {
  image: string;
  largeur: number;
  /** La ligne de fuite, et la hauteur du sol ou le personnage fait sa vraie taille. */
  fuite: number;
  plein: number;
  /** Ou l'on peut poser le pied. Sans creux : en ligne droite, on n'en sort jamais. */
  sol: readonly Point[];
  /** Il entre par `entree`, et s'arrete a `arrivee`. */
  entree: Point;
  arrivee: Point;
  /** Par ou l'on s'en va : toujours a gauche. */
  sortie: Point;
  /** De gauche a droite : c'est l'ordre du clavier. */
  objets: readonly Objet[];
  /** Ce qui cache ceux qui passent derriere : une image de la meme taille, et ou chaque morceau touche le sol. */
  devant?: { image: string; morceaux: readonly { zone: Rectangle; pied: number }[] };
  lueurs?: readonly Lueur[];
  /** La poussiere dans la lumiere. */
  poussiere?: readonly Rectangle[];
  /** Ce qu'on entend sous ses pas. Sans rien : du parquet. Sous la pluie, une flaque. */
  dalles?: true;
  /** Il pleut dans tout le decor. */
  pluie?: true;
  /** Il pleut derriere cette vitre. */
  vitre?: Rectangle;
  /** Il neige ici : derriere une vitre, par un carreau casse, ou dans tout le decor. */
  neige?: readonly Rectangle[];
  /** Une glace, et ou son mur touche le sol. */
  miroir?: { zone: Rectangle; mur: number };
  /** De petites choses posees la, une tache de couleur a la fois. `pied` : ou touche le sol le meuble qui les porte. */
  bibelots?: readonly { ou: Point; pied: number; taches: readonly (readonly [couleur: string, trace: string])[] }[];
  /** Les deux paires de semelles, dans la boue : le decor ne les a pas. */
  semelles?: readonly Point[];
}

/** Ce que le serveur donne d'un lieu dont la porte vient de s'ouvrir. */
export interface LieuServi {
  decor: Decor;
  mots: Mots;
}

export type LieuOuvert = "salle" | "loge" | "ruelle" | "bureau";

/** Une ampoule, jaune et douce. */
const LAMPE = "255, 226, 170";
const NEON = "255, 40, 60";

export const DECORS: Record<LieuOuvert, Decor> = {
  ruelle: {
    image: "/img/ruelle.webp",
    largeur: 384,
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
    sortie: [107, 205],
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
    // L'enseigne bave sur le mur, et dans les flaques.
    lueurs: [
      { ou: [278, 42], rayon: 62, couleur: NEON, force: 0.2, neon: true },
      { ou: [278, 186], rayon: 46, haut: 0.34, couleur: NEON, force: 0.22, neon: true },
    ],
    pluie: true,
  },

  salle: {
    image: "/img/lieu-salle.webp",
    largeur: 704,
    fuite: 92,
    plein: 200,
    sol: [
      [104, 206],
      [150, 188],
      [232, 181],
      [660, 183],
      [690, 210],
    ],
    entree: [336, 204],
    arrivee: [260, 198],
    sortie: [106, 206],
    dalles: true,
    objets: [
      { cle: "vestiaire", rang: 0, zone: [2, 98, 88, 70], eclat: [43, 112], pied: [114, 204], sens: -1 },
      { cle: "caisse", rang: 4, zone: [92, 104, 30, 26], eclat: [110, 112], pied: [160, 189], sens: -1 },
      { cle: "sam", qui: "sam", ou: [136, 172], repos: 1, zone: [123, 98, 28, 28], pied: [172, 189], sens: -1 },
      { cle: "clara", qui: "clara", ou: [204, 184], repos: -1, zone: [188, 104, 30, 80], pied: [228, 186], sens: -1 },
      { cle: "horloge", zone: [217, 58, 28, 30], pied: [254, 188], sens: -1 },
      { cle: "boite", rang: 2, zone: [276, 110, 26, 22], eclat: [290, 119], pied: [270, 184], sens: 1 },
      { cle: "miles", qui: "miles", ou: [318, 172], repos: -1, zone: [304, 100, 28, 72], pied: [296, 186], sens: 1 },
      { cle: "rideau", zone: [346, 56, 56, 60], pied: [352, 186], sens: 1 },
      { cle: "table6", rang: 6, zone: [390, 142, 56, 26], eclat: [424, 151], pied: [376, 205], sens: 1 },
      { cle: "hautparleur", rang: 1, zone: [404, 6, 46, 34], eclat: [427, 23], pied: [400, 186], sens: 1 },
      { cle: "photographe", rang: 5, zone: [528, 144, 60, 24], eclat: [564, 149], pied: [512, 205], sens: 1 },
      { cle: "affiches", zone: [538, 54, 56, 34], pied: [530, 186], sens: 1 },
      { cle: "programme", rang: 3, zone: [553, 98, 40, 44], eclat: [572, 112], pied: [606, 186], sens: -1 },
    ],
    devant: {
      image: "/img/lieu-salle-devant.webp",
      morceaux: [
        { zone: [0, 98, 103, 107], pied: 200 },
        { zone: [71, 106, 152, 80], pied: 185 },
        { zone: [232, 91, 72, 79], pied: 171 },
        { zone: [358, 135, 116, 62], pied: 200 },
        { zone: [494, 133, 92, 60], pied: 197 },
        { zone: [622, 140, 82, 69], pied: 214 },
      ],
    },
    lueurs: [
      { ou: [147, 64], rayon: 30, couleur: LAMPE, force: 0.12 },
      { ou: [181, 68], rayon: 30, couleur: LAMPE, force: 0.12 },
      { ou: [272, 76], rayon: 34, couleur: LAMPE, force: 0.14 },
      { ou: [424, 104], rayon: 70, couleur: NEON, force: 0.1 },
      { ou: [643, 76], rayon: 46, couleur: LAMPE, force: 0.12 },
    ],
    poussiere: [
      [130, 60, 180, 120],
      [350, 44, 160, 130],
      [590, 50, 100, 110],
    ],
  },

  loge: {
    image: "/img/lieu-loge.webp",
    largeur: 384,
    fuite: 92,
    plein: 200,
    sol: [
      [44, 208],
      [82, 171],
      [306, 171],
      [322, 208],
    ],
    entree: [52, 202],
    arrivee: [112, 190],
    sortie: [46, 207],
    objets: [
      { cle: "affiche", zone: [86, 66, 38, 50], pied: [128, 174], sens: -1 },
      { cle: "miroir", rang: 2, zone: [140, 80, 78, 54], eclat: [146, 121], pied: [150, 176], sens: 1 },
      { cle: "sol", rang: 1, zone: [186, 150, 24, 24], eclat: [196, 162], pied: [222, 178], sens: -1 },
      { cle: "echarpe", zone: [228, 90, 22, 36], pied: [222, 174], sens: 1 },
      { cle: "etui", rang: 0, zone: [250, 128, 56, 38], eclat: [278, 140], pied: [246, 180], sens: 1 },
      { cle: "paravent", zone: [315, 103, 54, 88], pied: [304, 186], sens: 1 },
    ],
    devant: {
      image: "/img/lieu-loge-devant.webp",
      morceaux: [
        { zone: [315, 103, 54, 89], pied: 192 },
        { zone: [167, 130, 23, 44], pied: 172 },
      ],
    },
    lueurs: [{ ou: [178, 74], rayon: 58, couleur: LAMPE, force: 0.13 }],
    poussiere: [[110, 60, 140, 110]],
    miroir: { zone: [154, 83, 51, 41], mur: 159 },
  },

  bureau: {
    image: "/img/lieu-bureau.webp",
    largeur: 384,
    fuite: 92,
    plein: 200,
    sol: [
      [24, 208],
      [62, 171],
      [340, 186],
      [348, 208],
    ],
    entree: [30, 206],
    arrivee: [110, 196],
    sortie: [26, 207],
    objets: [
      { cle: "note", rang: 2, zone: [78, 82, 30, 34], eclat: [92, 98], pied: [116, 180], sens: -1 },
      { cle: "clefs", rang: 3, zone: [124, 86, 42, 38], eclat: [146, 100], pied: [128, 183], sens: 1 },
      { cle: "machine", rang: 0, zone: [184, 112, 28, 30], eclat: [198, 120], pied: [176, 188], sens: 1 },
      { cle: "victor", qui: "victor", ou: [226, 166], repos: -1, zone: [213, 98, 28, 34], pied: [214, 190], sens: 1 },
      { cle: "papiers", rang: 1, zone: [214, 133, 44, 20], eclat: [246, 139], pied: [262, 190], sens: -1 },
      { cle: "cigare", zone: [262, 126, 26, 22], pied: [290, 188], sens: -1 },
      { cle: "coffre", zone: [290, 118, 40, 48], pied: [280, 190], sens: 1 },
      { cle: "tableau", zone: [342, 78, 26, 32], pied: [330, 190], sens: 1 },
    ],
    devant: {
      image: "/img/lieu-bureau-devant.webp",
      morceaux: [
        { zone: [181, 114, 117, 64], pied: 179 },
        { zone: [351, 139, 33, 69], pied: 206 },
      ],
    },
    lueurs: [{ ou: [261, 126], rayon: 34, couleur: LAMPE, force: 0.14 }],
    poussiere: [[60, 70, 190, 130]],
    vitre: [181, 65, 75, 52],
  },
};

/** Chez l'inspecteur. Ce n'est pas un lieu de l'affaire : on n'y trouve rien, mais tout y commence et tout y revient. */
/** Le bureau de l'inspecteur : la pluie coule sur son carreau. */
export const CABINET: Decor = {
  image: "/img/lieu-cabinet.webp",
  largeur: 384,
  fuite: 92,
  plein: 200,
  sol: [
    [30, 208],
    [60, 168],
    [206, 168],
    [344, 196],
    [352, 208],
  ],
  entree: [80, 170],
  arrivee: [118, 190],
  sortie: [78, 170],
  objets: [
    { cle: "porte", zone: [52, 78, 38, 80], pied: [80, 170], sens: -1, mene: true },
    { cle: "manteau", zone: [91, 86, 20, 64], pied: [114, 172], sens: -1 },
    { cle: "liege", zone: [121, 69, 91, 55], pied: [160, 173], sens: 1, dos: true },
    { cle: "fenetre", zone: [221, 64, 66, 56], pied: [206, 176], sens: 1 },
    { cle: "table", zone: [224, 122, 82, 60], pied: [258, 192], sens: 1, dos: true },
    { cle: "cafetiere", zone: [302, 92, 34, 21], pied: [312, 194], sens: 1 },
    { cle: "tiroir", zone: [307, 149, 27, 33], pied: [300, 196], sens: 1 },
    { cle: "classeur", zone: [308, 114, 32, 30], pied: [318, 194], sens: 1 },
    { cle: "corbeille", zone: [338, 158, 38, 34], pied: [326, 202], sens: 1 },
  ],
  devant: {
    image: "/img/lieu-cabinet-devant.webp",
    morceaux: [
      { zone: [224, 120, 112, 63], pied: 183 },
      { zone: [338, 160, 38, 32], pied: 189 },
    ],
  },
  lueurs: [
    { ou: [166, 74], rayon: 40, couleur: LAMPE, force: 0.12 },
    { ou: [299, 126], rayon: 34, couleur: LAMPE, force: 0.14 },
    { ou: [269, 92], rayon: 24, couleur: NEON, force: 0.2, neon: true },
  ],
  poussiere: [[90, 60, 200, 120]],
  vitre: [223, 66, 62, 47],
};
/** Le meme, quand il neige : des flocons derriere la vitre, et plus de gouttes dessus. */
export const CABINET_NEIGE: Decor = { ...CABINET, vitre: undefined, neige: [CABINET.vitre!] };

/** Vrai si le navigateur a deja ce lieu. Sinon, c'est au serveur de le donner. */
export const estOuvert = (id: string): id is LieuOuvert => Object.hasOwn(DECORS, id);

/** Le lieu ou se tient un suspect. Rien pour la victime. */
export const ouEst = (qui: string): LieuOuvert | undefined =>
  (Object.keys(DECORS) as LieuOuvert[]).find((id) => DECORS[id].objets.some((o) => o.qui === qui));
