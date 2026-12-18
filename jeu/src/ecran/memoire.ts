/**
 * Ce que le navigateur garde entre deux visites : la sauvegarde signee, la langue,
 * la place des cartes sur le tableau, et ce que le joueur ecrit, qui ne part jamais au serveur.
 */
import type { Fil } from "../moteur/partie";
import type { Grille } from "./grille";
import { estLangue, type Langue } from "../moteur/langues";
import { enCoups } from "./quarts";

export type Positions = Record<string, { x: number; y: number }>;
export type Notes = Record<string, string>;

const CLES = {
  sauvegarde: "case39-sauvegarde",
  langue: "case39-langue",
  positions: "case39-tableau",
  notes: "case39-notes",
  attente: "case39-fils",
  dits: "case39-dits",
  carnet: "case39-carnet",
  nuit: "case39-nuit",
  reglages: "case39-reglages",
  ouverture: "case39-ouverture",
  tiroir: "case39-tiroir",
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
    return estLangue(l) ? l : null;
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
  /** Les notes libres du carnet. */
  carnet: () => lire<string>(CLES.carnet, ""),
  garderCarnet: (texte: string) => garder(CLES.carnet, texte),
  /** La grille de la nuit, telle qu'elle est dans le navigateur : grillePropre la verifie. */
  nuit: () => lire<unknown>(CLES.nuit, null),
  garderNuit: (g: Grille) => garder(CLES.nuit, g),
  reglages: () => lire<unknown>(CLES.reglages, null),
  garderReglages: (r: unknown) => garder(CLES.reglages, r),
  /** Il a deja vu le film du debut : on ne le lui repasse pas. */
  ouverture: () => lire<boolean>(CLES.ouverture, false),
  garderOuverture: () => garder(CLES.ouverture, true),
  /** Le tiroir du bas : les chiffres qui l'ont ouvert, et ou en est ce qu'il y avait dedans. Null tant qu'il est ferme. */
  tiroir: (): { code: string; coups: string } | null => {
    const x = lire<{ code?: unknown; coups?: unknown } | null>(CLES.tiroir, null);
    return typeof x?.code === "string" && /^\d{5}$/.test(x.code) ? { code: x.code, coups: enCoups(x.coups) } : null;
  },
  garderTiroir: (x: { code: string; coups: string }) => garder(CLES.tiroir, x),
  /** Efface la partie. La langue, les reglages et le tiroir restent : ils sont au joueur, pas a l'enquete. */
  effacer: () => {
    for (const cle of [CLES.sauvegarde, CLES.positions, CLES.notes, CLES.attente, CLES.dits, CLES.carnet, CLES.nuit]) {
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
