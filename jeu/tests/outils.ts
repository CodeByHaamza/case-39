import { readFileSync } from "node:fs";
import type { Affaire } from "../src/moteur/affaire";
import { LANGUES, type Langue } from "../src/moteur/langues";

export { LANGUES, type Langue };

export const FICHIERS: Record<Langue, URL> = {
  en: new URL("../../affaire/the-last-note.json", import.meta.url),
  fr: new URL("../../affaire/fr/la-derniere-note.json", import.meta.url),
  es: new URL("../../affaire/es/la-ultima-nota.json", import.meta.url),
  de: new URL("../../affaire/de/die-letzte-note.json", import.meta.url),
  it: new URL("../../affaire/it/l-ultima-nota.json", import.meta.url),
  pt: new URL("../../affaire/pt/a-ultima-nota.json", import.meta.url),
};

export function chargerAffaire(langue: Langue): Affaire {
  return JSON.parse(readFileSync(FICHIERS[langue], "utf8")) as Affaire;
}
