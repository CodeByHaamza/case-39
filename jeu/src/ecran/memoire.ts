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

/** Ce qui est a une enquete : la premiere le range sans numero, parce qu'elle etait seule. */
const PAR_AFFAIRE = ["sauvegarde", "tableau", "notes", "fils", "dits", "carnet", "nuit"] as const;
/** Ce qui est au joueur, d'une enquete a l'autre. */
const AU_JOUEUR = {
  langue: "case39-langue",
  reglages: "case39-reglages",
  ouverture: "case39-ouverture",
  tiroir: "case39-tiroir",
  affaire: "case39-affaire",
};

/** Le carton du studio ne passe qu'une fois par visite : c'est l'onglet qui s'en souvient, pas le disque. */
const STUDIO = "case39-studio";

/** Tout ce que le jeu range dans ce navigateur, et rien de ce qu'un autre y range. */
const A_NOUS = /^case39-/;
const nosCles = () =>
  Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter((k): k is string => k !== null && A_NOUS.test(k));

/** On ne lit le navigateur qu'une fois la page ouverte, jamais en chargeant ce fichier. */
let ouverte: number | null = null;
function affaire(): number {
  if (ouverte === null) {
    const n = lire<unknown>(AU_JOUEUR.affaire, 1);
    ouverte = typeof n === "number" && Number.isInteger(n) && n >= 1 && n <= 9 ? n : 1;
  }
  return ouverte;
}
const cle = (nom: (typeof PAR_AFFAIRE)[number], n = affaire()) => (n === 1 ? `case39-${nom}` : `case39-${n}-${nom}`);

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
  /** Le numero de l'affaire ouverte. */
  affaire,
  /** Ouvre une autre affaire : tout ce qui suit se lit et s'ecrit chez elle. */
  choisirAffaire: (n: number) => {
    ouverte = n;
    garder(AU_JOUEUR.affaire, n);
  },
  sauvegarde: (n?: number) => lire<string | null>(cle("sauvegarde", n), null),
  garderSauvegarde: (s: string) => garder(cle("sauvegarde"), s),
  langue: (): Langue | null => {
    const l = lire<string | null>(AU_JOUEUR.langue, null);
    return estLangue(l) ? l : null;
  },
  garderLangue: (l: Langue) => garder(AU_JOUEUR.langue, l),
  positions: () => lire<Positions>(cle("tableau"), {}),
  garderPositions: (p: Positions) => garder(cle("tableau"), p),
  notes: () => lire<Notes>(cle("notes"), {}),
  garderNotes: (n: Notes) => garder(cle("notes"), n),
  /** Les fils tires mais pas encore proposes. Le serveur les revalide quand on les propose. */
  attente: () => lire<Fil[]>(cle("fils"), []),
  garderAttente: (f: Fil[]) => garder(cle("fils"), f),
  /** Ce que le joueur a deja entendu dans les dialogues. */
  dits: () => lire<string[]>(cle("dits"), []),
  garderDits: (d: string[]) => garder(cle("dits"), d),
  /** Les notes libres du carnet. */
  carnet: () => lire<string>(cle("carnet"), ""),
  garderCarnet: (texte: string) => garder(cle("carnet"), texte),
  /** La grille de la nuit, telle qu'elle est dans le navigateur : grillePropre la verifie. */
  nuit: () => lire<unknown>(cle("nuit"), null),
  garderNuit: (g: Grille) => garder(cle("nuit"), g),
  reglages: () => lire<unknown>(AU_JOUEUR.reglages, null),
  garderReglages: (r: unknown) => garder(AU_JOUEUR.reglages, r),
  /** Il a deja vu le film du debut : on ne le lui repasse pas. */
  ouverture: () => lire<boolean>(AU_JOUEUR.ouverture, false),
  garderOuverture: () => garder(AU_JOUEUR.ouverture, true),
  /** Le tiroir du bas : les chiffres qui l'ont ouvert, et ou en est ce qu'il y avait dedans. Null tant qu'il est ferme. */
  tiroir: (): { code: string; coups: string } | null => {
    const x = lire<{ code?: unknown; coups?: unknown } | null>(AU_JOUEUR.tiroir, null);
    return typeof x?.code === "string" && /^\d{5}$/.test(x.code) ? { code: x.code, coups: enCoups(x.coups) } : null;
  },
  garderTiroir: (x: { code: string; coups: string }) => garder(AU_JOUEUR.tiroir, x),
  studio: (): boolean => {
    try {
      return sessionStorage.getItem(STUDIO) !== null;
    } catch {
      return false;
    }
  },
  garderStudio: () => {
    try {
      sessionStorage.setItem(STUDIO, "vu");
    } catch {
      // Sans memoire, il repasse a la prochaine visite. Ce n'est pas grave.
    }
  },
  /** Toute la partie, en un texte a mettre dans un fichier. Il reste chez le joueur : rien ne part au serveur. */
  copie: (): string => {
    const boites = Object.fromEntries(nosCles().map((k) => [k, localStorage.getItem(k)]));
    return JSON.stringify({ jeu: "case-39", boites }, null, 1);
  },
  /** Remet une copie en place, a la place de tout ce qu'il y a ici. Faux si ce n'en est pas une : rien n'a alors bouge. */
  remettre: (texte: string): boolean => {
    try {
      const lue = JSON.parse(texte) as { jeu?: unknown; boites?: unknown } | null;
      if (lue?.jeu !== "case-39" || typeof lue.boites !== "object" || lue.boites === null || Array.isArray(lue.boites)) return false;
      const boites = Object.entries(lue.boites);
      if (!boites.length || !boites.every(([k, v]) => A_NOUS.test(k) && typeof v === "string")) return false;
      const avant = nosCles().map((k) => [k, localStorage.getItem(k)!] as const);
      const vider = () => nosCles().forEach((k) => localStorage.removeItem(k));
      try {
        vider();
        for (const [k, v] of boites) localStorage.setItem(k, v as string);
        return true;
      } catch {
        // Plus de place : on remet ce qu'il y avait.
        vider();
        for (const [k, v] of avant) localStorage.setItem(k, v);
        return false;
      }
    } catch {
      return false;
    }
  },
  /** Efface la partie de cette affaire. La langue, les reglages et le tiroir restent : ils sont au joueur, pas a l'enquete. */
  effacer: () => {
    for (const nom of PAR_AFFAIRE) {
      try {
        localStorage.removeItem(cle(nom));
      } catch {
        // Rien a effacer.
      }
    }
  },
};

/** La cle d'un fil, dans un sens ou dans l'autre. */
export const cleFil = (de: string, vers: string) => [de, vers].sort().join("+");
