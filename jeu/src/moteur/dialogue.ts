/**
 * Ce qu'un suspect dit, et le visage qu'il fait, selon ce que le joueur tient.
 * Une piece qui touche son secret le trouble jusqu'a son aveu. Le joueur voit le trouble,
 * jamais la piece en cause ni ce qu'il cache : c'est a lui de faire le rapprochement.
 */
import type { Affaire, Personnage } from "./affaire";

/** "a" : calme. "b" : les yeux fermes. "d" : il change de visage. Les portraits portent les memes lettres. */
export type Humeur = "a" | "b" | "d";

export interface Replique {
  texte: string;
  humeur: Humeur;
}

export interface VueQuestion {
  question: string;
  reponse: Replique;
  /** L'inspecteur tient quelque chose : cette question n'apparait qu'avec la bonne piece. */
  presse: boolean;
}

export interface VueDialogue {
  accueil: Replique;
  questions: VueQuestion[];
}

export function dialogue(a: Affaire, perso: Personnage, cartes: readonly string[]): VueDialogue | undefined {
  const { jeu } = perso;
  if (!jeu) return undefined;
  const tient = new Set(cartes);
  const touche = (piece: string) => tient.has(piece) && !tient.has(jeu.touche[piece]);
  const trouble = Object.keys(jeu.touche).some(touche);
  const humeur = (d: boolean): Humeur => (d ? "d" : "a");

  const sansIndice = !a.indices.some((i) => tient.has(i.id));
  const questions = jeu.questions.map(([question, reponse, h]) => ({
    question,
    reponse: { texte: reponse, humeur: humeur(trouble || h === "d") },
    presse: false,
  }));
  const [piece, question, reponse] = jeu.presser;
  if (touche(piece)) questions.push({ question, reponse: { texte: reponse, humeur: "d" }, presse: true });
  return { accueil: { texte: (sansIndice && jeu.avant_indice) || jeu.accueil, humeur: humeur(trouble) }, questions };
}
