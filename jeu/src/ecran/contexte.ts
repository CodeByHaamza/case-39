/** Ce que chaque carte du tableau a besoin de savoir, sans le passer noeud par noeud. */
import { createContext } from "react";
import type { Node } from "@xyflow/react";
import type { Carte } from "../moteur/vue";
import type { Textes } from "./textes";

export type NoeudCarte = Node<Record<string, never>, "carte">;

export interface ContexteTableau {
  cartes: Map<string, Carte>;
  /** Les noms des personnages et des lieux, par id. */
  noms: Map<string, string>;
  /** La carte d'ou part le fil qu'on tire, s'il y en a un. */
  tirage: string | null;
  t: Textes;
}

export const Contexte = createContext<ContexteTableau | null>(null);
