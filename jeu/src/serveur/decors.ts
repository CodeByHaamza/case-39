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
