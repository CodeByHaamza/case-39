/**
 * Les affaires, lues sur le disque du serveur. Jamais importees dans le navigateur :
 * elles contiennent la solution.
 */
import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import type { Affaire } from "../moteur/affaire";
import { insecables, partout } from "../moteur/typo";
import { empreinte } from "./empreinte";

export const LANGUES = ["en", "fr"] as const;
export type Langue = (typeof LANGUES)[number];

const FICHIERS: Record<Langue, string> = { en: "the-last-note.json", fr: "fr/la-derniere-note.json" };

export const estLangue = (x: unknown): x is Langue => (LANGUES as readonly unknown[]).includes(x);

/** Le dossier des affaires : CASE39_AFFAIRES, sinon affaire/ a cote de jeu/. */
export function dossierAffaires(): string {
  return process.env.CASE39_AFFAIRES ?? path.resolve(/* turbopackIgnore: true */ process.cwd(), "..", "affaire");
}

/** Le dossier des images de documents : CASE39_DOCUMENTS, sinon jeu/documents/. */
export function dossierDocuments(): string {
  return process.env.CASE39_DOCUMENTS ?? path.resolve(/* turbopackIgnore: true */ process.cwd(), "documents");
}

const lues = new Map<Langue, Affaire>();

/** L'affaire dans cette langue, lue une seule fois. */
export function affaire(langue: Langue): Affaire {
  let a = lues.get(langue);
  if (!a) {
    a = JSON.parse(readFileSync(path.join(/* turbopackIgnore: true */ dossierAffaires(), FICHIERS[langue]), "utf8")) as Affaire;
    if (langue === "fr") a = partout(a, insecables);
    lues.set(langue, a);
  }
  return a;
}

let empreinteLue: string | undefined;

/** L'empreinte de l'affaire servie : la meme dans les deux langues (un test le garantit). */
export function empreinteCourante(): string {
  empreinteLue ??= empreinte(affaire("en"));
  return empreinteLue;
}
