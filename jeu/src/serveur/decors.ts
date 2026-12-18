/**
 * Les decors que le navigateur n'a pas : le lieu ferme de la premiere affaire, et tous ceux des suivantes. Ils restent ici :
 * dans le code du navigateur, F12 dirait ce qu'il y a derriere la porte. Leurs images sont dans jeu/documents/, et leurs
 * mots dans l'affaire (`lieux[].decor`).
 */
import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Decor } from "../ecran/decors";
import { dossierDocuments } from "./affaires";

/** La perspective de tous les decors : la ligne de fuite, et ou l'on fait sa vraie taille. */
const PLANCHER = { fuite: 92, plein: 200 } as const;
/** Une ampoule, jaune et douce. */
const LAMPE = "255, 226, 170";

export const DECORS_FERMES: Readonly<Record<string, Decor>> = {
  regie: {
    image: "/lieu-regie.webp",
    largeur: 384,
    fuite: 92,
    plein: 200,
    sol: [
      [104, 206],
      [122, 176],
      [286, 176],
      [318, 206],
    ],
    entree: [112, 203],
    arrivee: [140, 194],
    sortie: [106, 205],
    objets: [
      { cle: "pupitre", rang: 2, zone: [96, 106, 28, 24], eclat: [110, 117], pied: [134, 182], sens: -1 },
      { cle: "fils", zone: [124, 86, 44, 20], pied: [136, 178], sens: 1 },
      { cle: "platine", rang: 0, zone: [146, 112, 60, 28], eclat: [169, 119], pied: [168, 184], sens: 1 },
      { cle: "disques", rang: 1, zone: [208, 110, 50, 20], eclat: [232, 122], pied: [226, 182], sens: 1 },
      { cle: "pointe", rang: 3, zone: [224, 130, 26, 20], eclat: [237, 132], pied: [252, 182], sens: -1 },
      { cle: "ampli", zone: [260, 100, 26, 68], pied: [256, 180], sens: 1 },
    ],
    devant: {
      image: "/lieu-regie-devant.webp",
      morceaux: [
        { zone: [53, 144, 54, 59], pied: 199 },
        { zone: [206, 148, 18, 33], pied: 178 },
      ],
    },
    lueurs: [
      { ou: [179, 84], rayon: 44, couleur: "255, 226, 170", force: 0.14 },
      { ou: [197, 135], rayon: 9, couleur: "255, 40, 60", force: 0.35 },
    ],
    poussiere: [[110, 64, 150, 110]],
  },

  // --- L'affaire 2 : le depot des taxis Comete, et le diner d'en face.
  garage: {
    image: "/lieu-garage.webp",
    largeur: 704,
    ...PLANCHER,
    sol: [
      [66, 208],
      [96, 180],
      [640, 180],
      [652, 208],
    ],
    entree: [78, 204],
    arrivee: [170, 198],
    sortie: [74, 205],
    objets: [
      { cle: "feuille", rang: 5, zone: [8, 86, 26, 34], eclat: [21, 97], pied: [92, 187], sens: -1 },
      { cle: "crics", rang: 1, zone: [58, 140, 58, 30], eclat: [76, 151], pied: [118, 184], sens: -1 },
      { cle: "pneus", zone: [141, 102, 78, 76], pied: [222, 188], sens: -1 },
      { cle: "jo", qui: "jo", zone: [235, 98, 34, 86], ou: [252, 183], repos: 1, pied: [286, 190], sens: -1 },
      { cle: "compteur", rang: 2, zone: [345, 104, 22, 24], eclat: [365, 118], pied: [344, 188], sens: 1 },
      { cle: "volant", rang: 4, zone: [368, 100, 28, 26], eclat: [370, 110], pied: [364, 188], sens: 1 },
      { cle: "flasque", rang: 3, zone: [420, 100, 32, 40], eclat: [432, 132], pied: [412, 188], sens: 1 },
      { cle: "taxi", rang: 0, zone: [428, 142, 44, 36], eclat: [450, 152], pied: [476, 189], sens: -1 },
      { cle: "verriere", zone: [488, 22, 130, 28], pied: [536, 183], sens: 1, dos: true },
      { cle: "pompe", zone: [583, 64, 38, 102], pied: [572, 186], sens: 1 },
    ],
    devant: {
      image: "/lieu-garage-devant.webp",
      morceaux: [
        { zone: [0, 167, 73, 43], pied: 201 },
        { zone: [653, 0, 20, 207], pied: 203 },
      ],
    },
    lueurs: [
      { ou: [50, 47], rayon: 34, couleur: LAMPE, force: 0.16 },
      { ou: [393, 36], rayon: 40, couleur: LAMPE, force: 0.16 },
      { ou: [601, 72], rayon: 20, couleur: "255, 246, 224", force: 0.2, neon: true },
    ],
    // Trois carreaux casses, au-dessus de la voiture 12.
    neige: [[252, 24, 52, 84]],
    poussiere: [[350, 44, 90, 60]],
    dalles: true,
  },

  standard: {
    image: "/lieu-standard.webp",
    largeur: 384,
    ...PLANCHER,
    sol: [
      [58, 208],
      [84, 182],
      [330, 182],
      [350, 208],
    ],
    entree: [70, 204],
    arrivee: [134, 196],
    sortie: [64, 205],
    objets: [
      { cle: "escalier", rang: 1, zone: [52, 122, 66, 52], eclat: [100, 143], pied: [122, 187], sens: -1 },
      { cle: "poele", zone: [121, 122, 26, 44], pied: [158, 186], sens: -1 },
      { cle: "plaintes", rang: 3, zone: [150, 88, 22, 28], eclat: [161, 98], pied: [152, 184], sens: 1, dos: true },
      { cle: "tableau", rang: 0, zone: [173, 97, 64, 40], eclat: [195, 104], pied: [198, 185], sens: 1, dos: true },
      { cle: "registre", rang: 2, zone: [238, 114, 28, 24], eclat: [257, 128], pied: [240, 185], sens: 1 },
      { cle: "carte", zone: [246, 76, 36, 37], pied: [256, 184], sens: 1, dos: true },
      { cle: "nora", qui: "nora", zone: [285, 98, 34, 88], ou: [302, 185], repos: -1, pied: [268, 191], sens: 1 },
      { cle: "vitre", zone: [322, 66, 40, 70], pied: [326, 187], sens: 1 },
    ],
    devant: { image: "/lieu-standard-devant.webp", morceaux: [{ zone: [165, 144, 18, 33], pied: 174 }] },
    lueurs: [
      { ou: [205, 84], rayon: 42, couleur: LAMPE, force: 0.16 },
      { ou: [130, 147], rayon: 20, couleur: "255, 90, 60", force: 0.28 },
      { ou: [194, 104], rayon: 8, couleur: "255, 40, 60", force: 0.35, neon: true },
    ],
    poussiere: [[150, 60, 120, 110]],
  },

  diner: {
    image: "/lieu-diner.webp",
    largeur: 384,
    ...PLANCHER,
    sol: [
      [44, 208],
      [66, 184],
      [322, 184],
      [344, 208],
    ],
    entree: [58, 204],
    arrivee: [196, 200],
    sortie: [52, 205],
    objets: [
      { cle: "banquette", zone: [36, 122, 70, 48], pied: [100, 189], sens: -1 },
      { cle: "otis", qui: "otis", zone: [109, 98, 34, 84], ou: [126, 181], repos: 1, pied: [160, 189], sens: -1 },
      { cle: "vitrine", rang: 0, zone: [146, 74, 62, 46], eclat: [168, 88], pied: [172, 186], sens: 1, dos: true },
      { cle: "radio", zone: [222, 74, 24, 20], pied: [226, 186], sens: 1, dos: true },
      {
        cle: "dot",
        rang: 2,
        zone: [235, 95, 34, 32],
        eclat: [252, 103],
        pied: [240, 187],
        sens: 1,
        figure: { qui: "diner", ou: [252, 162], repos: -1 },
      },
      { cle: "additions", rang: 1, zone: [280, 112, 22, 22], eclat: [291, 121], pied: [276, 187], sens: 1 },
      { cle: "tarte", zone: [304, 106, 28, 24], pied: [300, 187], sens: 1 },
    ],
    devant: {
      image: "/lieu-diner-devant.webp",
      morceaux: [
        { zone: [207, 109, 139, 63], pied: 172 },
        { zone: [229, 147, 96, 36], pied: 179 },
      ],
    },
    lueurs: [
      { ou: [166, 105], rayon: 26, couleur: "255, 40, 60", force: 0.26, neon: true },
      ...[98, 208, 301].map((x) => ({ ou: [x, 65] as const, rayon: 30, couleur: "255, 246, 224", force: 0.12 })),
    ],
    neige: [
      [130, 89, 23, 26],
      [156, 89, 22, 26],
      [181, 89, 23, 26],
    ],
    dalles: true,
  },

  compta: {
    image: "/lieu-compta.webp",
    largeur: 384,
    ...PLANCHER,
    sol: [
      [84, 208],
      [104, 180],
      [326, 180],
      [346, 208],
    ],
    entree: [96, 204],
    arrivee: [150, 196],
    sortie: [90, 205],
    objets: [
      { cle: "pointeuse", zone: [66, 84, 44, 40], pied: [108, 185], sens: -1 },
      { cle: "accidents", rang: 3, zone: [112, 102, 28, 36], eclat: [125, 127], pied: [118, 184], sens: 1, dos: true },
      { cle: "photo", zone: [149, 84, 30, 22], pied: [156, 184], sens: 1, dos: true },
      { cle: "telephone", rang: 2, zone: [166, 111, 24, 26], eclat: [174, 119], pied: [168, 186], sens: 1 },
      { cle: "machine", zone: [209, 114, 24, 24], pied: [212, 186], sens: 1 },
      { cle: "corbeille", rang: 1, zone: [242, 146, 30, 28], eclat: [252, 151], pied: [240, 187], sens: 1 },
      { cle: "coffre", rang: 0, zone: [274, 104, 50, 66], eclat: [296, 137], pied: [280, 186], sens: 1, dos: true },
      { cle: "finch", qui: "finch", zone: [328, 100, 36, 86], ou: [346, 185], repos: -1, pied: [312, 191], sens: 1 },
    ],
    devant: { image: "/lieu-compta-devant.webp", morceaux: [{ zone: [38, 139, 39, 61], pied: 196 }] },
    lueurs: [{ ou: [203, 121], rayon: 30, couleur: LAMPE, force: 0.2 }],
    poussiere: [[60, 56, 200, 110]],
  },

  box: {
    image: "/lieu-box.webp",
    largeur: 384,
    ...PLANCHER,
    sol: [
      [92, 208],
      [106, 186],
      [322, 186],
      [338, 208],
    ],
    entree: [102, 205],
    arrivee: [222, 200],
    sortie: [97, 206],
    objets: [
      { cle: "ordre", rang: 2, zone: [89, 87, 22, 26], eclat: [100, 97], pied: [114, 189], sens: -1, dos: true },
      { cle: "epave", rang: 0, zone: [120, 112, 70, 66], eclat: [150, 124], pied: [146, 190], sens: 1 },
      { cle: "photo", rang: 3, zone: [194, 104, 24, 26], eclat: [204, 118], pied: [196, 190], sens: 1 },
      { cle: "fleurs", zone: [234, 138, 26, 46], pied: [234, 191], sens: 1 },
      { cle: "tuyau", rang: 1, zone: [264, 150, 42, 24], eclat: [288, 162], pied: [272, 190], sens: 1 },
      { cle: "phare", zone: [278, 92, 30, 24], pied: [288, 189], sens: 1, dos: true },
    ],
    devant: { image: "/lieu-box-devant.webp", morceaux: [{ zone: [40, 153, 44, 47], pied: 197 }] },
    lueurs: [{ ou: [137, 84], rayon: 40, couleur: LAMPE, force: 0.2, neon: true }],
    poussiere: [[110, 70, 120, 100]],
    dalles: true,
  },

  // --- L'affaire 3 : l'appartement des Dahl. Ses portes menent d'une piece a l'autre, sans revenir a la carte.
  salon: {
    image: "/lieu-salon.webp",
    largeur: 480,
    ...PLANCHER,
    sol: [
      [66, 208],
      [88, 184],
      [440, 184],
      [454, 208],
    ],
    entree: [78, 204],
    arrivee: [158, 198],
    sortie: [74, 205],
    objets: [
      { cle: "veste", rang: 3, zone: [72, 90, 30, 46], eclat: [86, 108], pied: [112, 189], sens: -1 },
      { cle: "pendule", rang: 0, zone: [105, 68, 32, 92], eclat: [118, 87], pied: [119, 186], sens: 1, dos: true },
      { cle: "versChambre", mene: "chambre", zone: [146, 80, 40, 80], pied: [164, 186], sens: 1, dos: true },
      { cle: "versCuisine", mene: "cuisine", zone: [194, 80, 40, 80], pied: [212, 186], sens: 1, dos: true },
      { cle: "photos", zone: [236, 82, 36, 26], pied: [250, 186], sens: 1, dos: true },
      { cle: "table", rang: 2, zone: [246, 122, 84, 60], eclat: [299, 133], pied: [284, 191], sens: 1 },
      { cle: "radio", rang: 1, zone: [333, 108, 26, 28], eclat: [344, 128], pied: [332, 188], sens: 1 },
      { cle: "gunnar", qui: "gunnar", zone: [361, 100, 28, 86], ou: [374, 183], repos: -1, pied: [350, 192], sens: 1 },
      { cle: "versAnders", mene: "anders", zone: [391, 80, 37, 80], pied: [406, 186], sens: 1, dos: true },
    ],
    devant: {
      image: "/lieu-salon-devant.webp",
      morceaux: [
        { zone: [245, 125, 99, 58], pied: 178 },
        { zone: [360, 121, 49, 56], pied: 178 },
      ],
    },
    lueurs: [
      { ou: [291, 88], rayon: 46, couleur: LAMPE, force: 0.18 },
      { ou: [344, 129], rayon: 9, couleur: "255, 200, 120", force: 0.35 },
      { ou: [215, 132], rayon: 14, couleur: "255, 60, 50", force: 0.22 },
    ],
    poussiere: [[250, 84, 100, 70]],
  },

  cuisine: {
    image: "/lieu-cuisine.webp",
    largeur: 384,
    ...PLANCHER,
    sol: [
      [48, 208],
      [60, 182],
      [352, 182],
      [366, 208],
    ],
    entree: [62, 204],
    arrivee: [130, 198],
    sortie: [55, 205],
    objets: [
      { cle: "versSalon", mene: "salon", zone: [48, 80, 46, 80], pied: [68, 186], sens: 1, dos: true },
      { cle: "carnet", rang: 2, zone: [96, 92, 20, 24], eclat: [102, 103], pied: [104, 184], sens: 1, dos: true },
      { cle: "fourneau", zone: [117, 100, 45, 66], pied: [134, 186], sens: 1, dos: true },
      { cle: "ingrid", qui: "ingrid", zone: [163, 106, 28, 80], ou: [177, 183], repos: -1, pied: [152, 192], sens: 1 },
      { cle: "sucre", rang: 0, zone: [184, 84, 22, 22], eclat: [194, 94], pied: [202, 186], sens: -1, dos: true },
      { cle: "sacs", rang: 1, zone: [208, 108, 28, 24], eclat: [220, 124], pied: [218, 186], sens: 1, dos: true },
      { cle: "evier", zone: [248, 118, 42, 30], pied: [264, 186], sens: 1, dos: true },
      {
        cle: "petrakis",
        rang: 3,
        zone: [308, 102, 30, 46],
        eclat: [322, 112],
        pied: [296, 190],
        sens: 1,
        figure: { qui: "cuisine", ou: [322, 184], repos: -1 },
      },
      { cle: "versSoupente", mene: "soupente", zone: [350, 80, 30, 66], pied: [346, 187], sens: 1 },
    ],
    devant: { image: "/lieu-cuisine-devant.webp", morceaux: [{ zone: [253, 148, 126, 68], pied: 220 }] },
    lueurs: [
      { ou: [201, 75], rayon: 40, couleur: LAMPE, force: 0.16 },
      { ou: [121, 149], rayon: 24, couleur: "255, 80, 50", force: 0.3 },
    ],
    neige: [[250, 73, 28, 32]],
    dalles: true,
  },

  chambre: {
    image: "/lieu-chambre.webp",
    largeur: 384,
    ...PLANCHER,
    sol: [
      [48, 208],
      [60, 182],
      [284, 182],
      [300, 208],
    ],
    entree: [62, 204],
    arrivee: [153, 199],
    sortie: [55, 205],
    objets: [
      { cle: "versSalon", mene: "salon", zone: [48, 80, 43, 78], pied: [67, 186], sens: 1, dos: true },
      { cle: "manteau", rang: 2, zone: [93, 92, 22, 50], eclat: [104, 121], pied: [102, 184], sens: 1, dos: true },
      { cle: "armoire", rang: 4, zone: [116, 76, 42, 86], eclat: [133, 120], pied: [135, 184], sens: 1, dos: true },
      { cle: "rose", qui: "rose", zone: [179, 104, 26, 82], ou: [191, 184], repos: -1, pied: [165, 192], sens: 1 },
      { cle: "machine", zone: [206, 96, 20, 60], pied: [214, 186], sens: 1, dos: true },
      { cle: "papiers", rang: 3, zone: [227, 131, 24, 32], eclat: [232, 137], pied: [248, 188], sens: -1 },
      { cle: "fenetre", rang: 0, zone: [234, 68, 66, 62], eclat: [276, 106], pied: [264, 186], sens: 1, dos: true },
      { cle: "lit", zone: [300, 118, 84, 50], pied: [284, 187], sens: 1 },
      { cle: "valise", rang: 1, zone: [318, 169, 48, 24], eclat: [345, 182], pied: [288, 192], sens: 1 },
    ],
    devant: { image: "/lieu-chambre-devant.webp", morceaux: [{ zone: [290, 118, 94, 74], pied: 190 }] },
    lueurs: [{ ou: [168, 69], rayon: 40, couleur: LAMPE, force: 0.18 }],
    // La fenetre est restee entrouverte : il neige un peu dans la piece.
    neige: [[252, 73, 31, 56]],
    poussiere: [[110, 70, 110, 90]],
  },

  soupente: {
    image: "/lieu-soupente.webp",
    largeur: 384,
    ...PLANCHER,
    sol: [
      [64, 208],
      [78, 188],
      [316, 188],
      [328, 208],
    ],
    entree: [76, 204],
    arrivee: [108, 200],
    sortie: [70, 205],
    objets: [
      { cle: "versCuisine", mene: "cuisine", zone: [70, 84, 46, 82], pied: [90, 190], sens: 1, dos: true },
      { cle: "costume", rang: 1, zone: [118, 88, 22, 64], eclat: [131, 105], pied: [127, 190], sens: 1, dos: true },
      { cle: "reveils", zone: [141, 114, 22, 24], pied: [149, 190], sens: 1, dos: true },
      { cle: "lit", rang: 0, zone: [165, 132, 54, 42], eclat: [180, 146], pied: [176, 193], sens: 1 },
      { cle: "nils", qui: "nils", zone: [222, 104, 28, 88], ou: [236, 190], repos: -1, pied: [208, 198], sens: 1 },
      { cle: "carte", rang: 2, zone: [254, 114, 22, 26], eclat: [262, 127], pied: [262, 190], sens: 1, dos: true },
      { cle: "bouteille", zone: [277, 114, 24, 24], pied: [285, 190], sens: 1, dos: true },
    ],
    devant: { image: "/lieu-soupente-devant.webp", morceaux: [{ zone: [152, 124, 100, 62], pied: 187 }] },
    lueurs: [
      { ou: [176, 81], rayon: 44, couleur: LAMPE, force: 0.2, neon: true },
      { ou: [95, 137], rayon: 12, couleur: "255, 60, 50", force: 0.22 },
    ],
    neige: [[193, 81, 22, 24]],
  },

  anders: {
    image: "/lieu-anders.webp",
    largeur: 384,
    ...PLANCHER,
    sol: [
      [60, 208],
      [72, 182],
      [330, 182],
      [344, 208],
    ],
    entree: [74, 204],
    arrivee: [168, 198],
    sortie: [67, 205],
    objets: [
      { cle: "versSalon", mene: "salon", zone: [62, 80, 43, 84], pied: [82, 186], sens: 1, dos: true },
      { cle: "traits", rang: 0, zone: [106, 84, 20, 80], eclat: [114, 110], pied: [114, 186], sens: 1, dos: true },
      { cle: "etabli", zone: [144, 128, 40, 38], pied: [160, 187], sens: 1, dos: true },
      { cle: "pendules", zone: [137, 68, 96, 46], pied: [176, 186], sens: 1, dos: true },
      { cle: "carnet", rang: 3, zone: [186, 116, 32, 26], eclat: [200, 134], pied: [198, 187], sens: 1, dos: true },
      { cle: "boitier", rang: 2, zone: [240, 86, 28, 80], eclat: [257, 154], pied: [252, 186], sens: 1, dos: true },
      { cle: "bateau", rang: 1, zone: [274, 84, 28, 22], eclat: [288, 95], pied: [286, 186], sens: 1, dos: true },
      { cle: "chaise", zone: [294, 140, 24, 44], pied: [276, 191], sens: 1 },
    ],
    devant: { image: "/lieu-anders-devant.webp", morceaux: [{ zone: [295, 145, 21, 39], pied: 181 }] },
    lueurs: [{ ou: [204, 118], rayon: 30, couleur: LAMPE, force: 0.22 }],
    // Les rais du store : on y voit trois mois de poussiere.
    poussiere: [
      [40, 110, 130, 80],
      [140, 70, 110, 90],
    ],
  },
};

/** L'image dans la reponse elle-meme : elle n'a pas d'adresse a deviner. */
const enLigne = (image: string, numero: number) =>
  `data:image/webp;base64,${readFileSync(path.join(/* turbopackIgnore: true */ dossierDocuments(numero), image)).toString("base64")}`;

/** Le decor d'un lieu, pret a partir. A n'appeler qu'une fois la porte ouverte. */
export function decorServi(id: string, numero = 1): Decor | null {
  if (!Object.hasOwn(DECORS_FERMES, id)) return null;
  const d = DECORS_FERMES[id];
  return { ...d, image: enLigne(d.image, numero), ...(d.devant && { devant: { ...d.devant, image: enLigne(d.devant.image, numero) } }) };
}
