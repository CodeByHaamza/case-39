import { readFileSync } from "node:fs";
import type { Affaire } from "../src/moteur/affaire";

export const LANGUES = ["en", "fr"] as const;
export type Langue = (typeof LANGUES)[number];

export const FICHIERS: Record<Langue, URL> = {
  en: new URL("../../affaire/the-last-note.json", import.meta.url),
  fr: new URL("../../affaire/fr/la-derniere-note.json", import.meta.url),
};

export function chargerAffaire(langue: Langue): Affaire {
  return JSON.parse(readFileSync(FICHIERS[langue], "utf8")) as Affaire;
}
