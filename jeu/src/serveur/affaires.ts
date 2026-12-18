/**
 * Les affaires, lues sur le disque du serveur. Jamais importees dans le navigateur :
 * elles contiennent la solution.
 */
import "server-only";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Affaire } from "../moteur/affaire";
import { LANGUES, type Langue } from "../moteur/langues";
import { insecables, partout } from "../moteur/typo";
import { empreinte } from "./empreinte";

/** Le fichier de chaque langue, dans un dossier a son numero. */
const dansSonDossier = (n: number) => Object.fromEntries(LANGUES.map((l) => [l, `${n}/${l}.json`])) as Record<Langue, string>;

/** Les affaires par numero, dans l'ordre ou elles s'ouvrent. La premiere est plus vieille que les dossiers. */
export const FICHIERS: Readonly<Record<number, Record<Langue, string>>> = {
  1: {
    en: "the-last-note.json",
    fr: "fr/la-derniere-note.json",
    es: "es/la-ultima-nota.json",
    de: "de/die-letzte-note.json",
    it: "it/l-ultima-nota.json",
    pt: "pt/a-ultima-nota.json",
  },
  2: dansSonDossier(2),
  3: dansSonDossier(3),
};

/** Le dossier des affaires : CASE39_AFFAIRES, sinon affaire/ a cote de jeu/. */
export function dossierAffaires(): string {
  return process.env.CASE39_AFFAIRES ?? path.resolve(/* turbopackIgnore: true */ process.cwd(), "..", "affaire");
}

/** Le dossier des images de documents : CASE39_DOCUMENTS, sinon jeu/documents/. Chaque affaire apres la premiere a le sien dedans. */
export function dossierDocuments(numero = 1): string {
  const racine = process.env.CASE39_DOCUMENTS ?? path.resolve(/* turbopackIgnore: true */ process.cwd(), "documents");
  return numero === 1 ? racine : path.join(/* turbopackIgnore: true */ racine, String(numero));
}

const chemin = (numero: number, langue: Langue) => path.join(/* turbopackIgnore: true */ dossierAffaires(), FICHIERS[numero][langue]);

/** Vrai si le serveur a cette affaire. */
export const existe = (numero: unknown): numero is number =>
  typeof numero === "number" && Object.hasOwn(FICHIERS, numero) && existsSync(/* turbopackIgnore: true */ chemin(numero, "en"));

/** Les numeros des affaires servies. */
export const numeros = (): number[] => Object.keys(FICHIERS).map(Number).filter(existe);

const lues = new Map<string, Affaire>();

/** L'affaire dans cette langue, lue une seule fois. */
export function affaire(langue: Langue, numero = 1): Affaire {
  const cle = `${numero}:${langue}`;
  let a = lues.get(cle);
  if (!a) {
    a = JSON.parse(readFileSync(chemin(numero, langue), "utf8")) as Affaire;
    if (langue === "fr") a = partout(a, insecables);
    lues.set(cle, a);
  }
  return a;
}

const empreintes = new Map<number, string>();

/** L'empreinte d'une affaire servie : la meme dans toutes les langues (un test le garantit). */
export function empreinteCourante(numero = 1): string {
  let e = empreintes.get(numero);
  if (!e) empreintes.set(numero, (e = empreinte(affaire("en", numero))));
  return e;
}
