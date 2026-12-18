/** Ce que chaque carte du tableau a besoin de savoir, sans le passer noeud par noeud. */
import { createContext } from "react";
import type { Node } from "@xyflow/react";
import type { Carte, Genre } from "../moteur/vue";
import type { Textes } from "./textes";

/** L'ordre ou l'on range les cartes quand on les montre toutes. */
export const GENRES: Genre[] = ["document", "indice", "temoignage", "confrontation"];

export type NoeudCarte = Node<Record<string, never>, "carte">;
/** A la fin : la victime et son assassin, relies par le trait rouge. */
export type NoeudVisage = Node<{ qui: string; nom: string }, "visage">;

export interface ContexteTableau {
  cartes: Map<string, Carte>;
  /** Les noms des personnages et des lieux, par id. */
  noms: Map<string, string>;
  /** La carte d'ou part le fil qu'on tire, s'il y en a un. */
  tirage: string | null;
  t: Textes;
  /** Ouvre une carte : pour le clavier, puisque le clic sur un noeud ne vient que de la souris. */
  ouvrir: (id: string) => void;
}

export const Contexte = createContext<ContexteTableau | null>(null);

/** Le debut d'un texte, coupe sur un mot. */
export function apercu(texte: string, max = 110): string {
  if (texte.length <= max) return texte;
  const coupe = texte.slice(0, max);
  return `${coupe.slice(0, coupe.lastIndexOf(" "))}…`;
}
