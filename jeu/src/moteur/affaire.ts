/**
 * Les types d'une affaire, calques sur affaire/the-last-note.json.
 * Le moteur lit le fichier tel quel : aucun champ n'est ajoute ici.
 */

import type { Langue } from "./langues";

export const RAISONS = ["heure", "lieu", "objet"] as const;
export type Raison = (typeof RAISONS)[number];

export interface Personnage {
  id: string;
  nom: string;
  age: number;
  metier: string;
  victime?: boolean;
  ligne: string;
  connu: string[];
  signe: string;
  /** Pour le meneur : la voix, ce qu'il veut, ce qu'il cache. Jamais envoye tel quel au joueur. */
  jeu?: {
    voix: string;
    veut: string;
    cache: string;
    /** Sa premiere phrase, et celle qu'il dit tant qu'aucun indice n'est trouve (Clara). */
    accueil: string;
    avant_indice?: string;
    /** La question, la reponse, et "d" quand elle le fait changer de visage. */
    questions: [question: string, reponse: string, humeur?: string][];
    /** La piece qu'il faut en main pour le presser, la question, la reponse. */
    presser: [piece: string, question: string, reponse: string];
    /** Chaque piece qui le trouble, et l'aveu (X1 a X9) qui le soulage. */
    touche: Record<string, string>;
  };
}

/** Ce qu'on dit des objets d'un lieu ou l'on marche, par leur nom dans le decor. */
export interface MotsDecor {
  objets: Record<string, string>;
  /** Ce que dit l'inspecteur devant un objet qui n'est pas un indice. */
  remarques: Record<string, string>;
  /** Quand il ne reste rien a trouver. */
  vide: string;
}

export interface Lieu {
  id: string;
  nom: string;
  /** Un mot, pour les cases de la grille. */
  court: string;
  texte: string;
  ferme?: boolean;
  /** Ce qu'on en dit une fois la porte ouverte. */
  texteOuvert?: string;
  /** Les mots de son decor, pour un lieu ferme : le serveur ne les donne qu'une fois la porte ouverte. */
  decor?: MotsDecor;
  contient: string[];
}

export interface Indice {
  id: string;
  nom: string;
  lieu: string;
  texte: string;
}

export interface Temoignage {
  id: string;
  qui: string;
  sujet: string;
  texte: string;
}

export interface Confrontation {
  id: string;
  qui: string;
  sujet: string;
  texte: string;
  /** Ce que la carte apporte : des documents, ou un lieu qui s'ouvre. */
  donne: string[];
}

export interface PieceDocument {
  id: string;
  nom: string;
  /** "depart", un lieu, ou la confrontation qui le donne. */
  ou: string;
}

export interface Lien {
  n: number;
  a: string;
  b: string[];
  /** D'autres paires qui disent la meme contradiction. Elles valent le lien, sans jamais l'ouvrir plus tot. */
  aussi?: [string, string][];
  raison: Raison;
  dire: string;
  donne: string;
  indices: [string, string, string];
}

/** Les trois questions de l'accusation, en plus de « qui ». */
export const POSTES = ["arme", "ruse", "mobile"] as const;
export type Poste = (typeof POSTES)[number];

/** Ce que le joueur vise quand l'accuse degaine. « tard » : il n'a pas tire a temps. */
export const CIBLES = ["tete", "main", "jambe", "tard"] as const;
export type Cible = (typeof CIBLES)[number];

/** Les decors que l'ecran sait filmer a la fin. La meme liste est dans atelier/verifier.py. */
export type DecorFin = "ruelle" | "couloir" | "cellule" | "cimetiere" | "scene";

/** Une replique de la fin, et le visage : "a" calme, "b" les yeux fermes, "d" il change de visage. */
type RepliqueFin = [texte: string, humeur: string];

export interface Affaire {
  langue: Langue;
  titre: string;
  numero: number;
  date: string;
  club: string;
  briefing: { entete: string; texte: string[]; signature: string };
  personnages: Personnage[];
  lieux: Lieu[];
  indices: Indice[];
  temoignages: Temoignage[];
  confrontations: Confrontation[];
  documents: PieceDocument[];
  liens: Lien[];
  /** Des cartes qui se confirment : une bonne piste, mais pas un mensonge. Le jeu le dit, et ne compte pas de refus. */
  accords?: [string, string][];
  verite: {
    coupable: string;
    resume: string;
    chronologie: [string, string][];
    pourquoi_pas: [string, string][];
    epilogue: string[];
    rate: string;
    /** Les pieces qui repondent a chaque question. */
    pieces: Record<Poste, string[]>;
    confrontation: {
      ouverture: string;
      depose: Record<Poste, string>;
      coupable: Record<Poste, { juste: RepliqueFin; faux: RepliqueFin }> & { accueil: RepliqueFin; aveu: RepliqueFin; doute: RepliqueFin };
      dementis: Record<string, RepliqueFin>;
    };
    /** Le bon accuse degaine : sa derniere phrase, son geste, et ce qui suit chaque tir. */
    duel: { annonce: RepliqueFin; geste: string; apres: Record<Cible, string> };
    /** Les plans de la derniere scene et l'epilogue : un par issue du duel, un par innocent accuse. */
    fins: Record<string, { plans: [decor: DecorFin, qui: string | null, texte: string][]; epilogue: string[] }>;
  };
  /** Ce que l'ecran montre pour accuser. Rien de secret, sauf le defi, qui attend que tout soit trouve. */
  accusation: {
    defi: string[];
    questions: Record<Poste, string>;
    /** Ce que chacun dit quand on les reunit tous. Personne ne s'y trahit. */
    rang: Record<string, string>;
  };
  /** La grille de la nuit, que le joueur remplit lui-meme. */
  soiree: { consigne: string; heures: string[] };
  bareme: [string, string, number][];
  rangs: [number, string][];
  faits: {
    changements: string[];
    fin_solo: string;
    mort: string[];
    ailleurs: Record<string, { lieu: string; debut: string; fin: string; preuves: string[] }>;
  };
}

/** Les personnes qu'on peut interroger : tout le monde sauf la victime. */
export function suspects(a: Affaire): string[] {
  return a.personnages.filter((p) => !p.victime).map((p) => p.id);
}

/** Toutes les cartes de l'affaire : indices, declarations, confrontations, documents. */
export function toutesLesPieces(a: Affaire): Set<string> {
  return new Set([...a.indices, ...a.temoignages, ...a.confrontations, ...a.documents].map((x) => x.id));
}
