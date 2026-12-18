/**
 * Ce que le navigateur garde entre deux visites : la sauvegarde signee, la langue,
 * la place des cartes sur le tableau, et les phrases du joueur, qui ne partent jamais au serveur.
 */
import type { Fil } from "../moteur/partie";
import type { Langue } from "./textes";

export type Positions = Record<string, { x: number; y: number }>;
export type Notes = Record<string, string>;

const CLES = {
  sauvegarde: "case39-sauvegarde",
  langue: "case39-langue",
  positions: "case39-tableau",
  notes: "case39-notes",
  attente: "case39-fils",
  dits: "case39-dits",
  reglages: "case39-reglages",
};

function lire<T>(cle: string, defaut: T): T {
  try {
    const brut = localStorage.getItem(cle);
    return brut === null ? defaut : (JSON.parse(brut) as T);
  } catch {
    return defaut;
  }
}

function garder(cle: string, valeur: unknown) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch {
    // Navigation privee ou disque plein : la partie continue, sans memoire.
  }
}

export const memoire = {
  sauvegarde: () => lire<string | null>(CLES.sauvegarde, null),
  garderSauvegarde: (s: string) => garder(CLES.sauvegarde, s),
  langue: (): Langue | null => {
    const l = lire<string | null>(CLES.langue, null);
    return l === "en" || l === "fr" ? l : null;
  },
  garderLangue: (l: Langue) => garder(CLES.langue, l),
  positions: () => lire<Positions>(CLES.positions, {}),
  garderPositions: (p: Positions) => garder(CLES.positions, p),
  notes: () => lire<Notes>(CLES.notes, {}),
  garderNotes: (n: Notes) => garder(CLES.notes, n),
  /** Les fils tires mais pas encore proposes. Le serveur les revalide quand on les propose. */
  attente: () => lire<Fil[]>(CLES.attente, []),
  garderAttente: (f: Fil[]) => garder(CLES.attente, f),
  /** Ce que le joueur a deja entendu dans les dialogues. */
  dits: () => lire<string[]>(CLES.dits, []),
  garderDits: (d: string[]) => garder(CLES.dits, d),
  reglages: () => lire<unknown>(CLES.reglages, null),
  garderReglages: (r: unknown) => garder(CLES.reglages, r),
  /** Efface la partie. La langue et les reglages restent : ils sont au joueur, pas a l'enquete. */
  effacer: () => {
    for (const cle of [CLES.sauvegarde, CLES.positions, CLES.notes, CLES.attente, CLES.dits]) {
      try {
        localStorage.removeItem(cle);
      } catch {
        // Rien a effacer.
      }
    }
  },
};

/** La cle d'un fil, dans un sens ou dans l'autre. */
export const cleFil = (de: string, vers: string) => [de, vers].sort().join("+");
