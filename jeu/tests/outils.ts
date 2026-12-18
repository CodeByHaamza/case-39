import { existsSync, readFileSync } from "node:fs";
import type { Affaire } from "../src/moteur/affaire";
import { LANGUES, type Langue } from "../src/moteur/langues";
import { FICHIERS } from "../src/serveur/affaires";

export { LANGUES, type Langue };

/** Le fichier d'une affaire. */
export const chemin = (langue: Langue, numero: number) => new URL(`../../affaire/${FICHIERS[numero][langue]}`, import.meta.url);

/** Les affaires deja ecrites, et chacune dans chaque langue. */
export const AFFAIRES = Object.keys(FICHIERS)
  .map(Number)
  .filter((n) => existsSync(chemin("en", n)));
export const PARTOUT = AFFAIRES.flatMap((n) => LANGUES.map((l) => [n, l] as const));

export function chargerAffaire(langue: Langue, numero = 1): Affaire {
  return JSON.parse(readFileSync(chemin(langue, numero), "utf8")) as Affaire;
}
