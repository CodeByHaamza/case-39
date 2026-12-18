/** Ce que l'ecran de dialogue sait calculer sans React. */
import type { Carte, VuePartie } from "../moteur/vue";

/** Les declarations et les aveux d'un suspect que le joueur tient, dans l'ordre ou ils sont venus. */
export const sujets = (v: VuePartie, qui: string): Carte[] =>
  v.cartes.filter((c) => c.qui === qui && (c.genre === "temoignage" || c.genre === "confrontation"));

export const cleQuestion = (qui: string, rang: number) => `${qui}:${rang}`;
export const clePresse = (qui: string) => `${qui}:presse`;

/** Vrai s'il reste une declaration a ecouter, ou de quoi le presser. Les bavardages ne comptent pas, ni une affaire close. */
export function aDuNouveau(v: VuePartie, qui: string, dits: readonly string[]): boolean {
  const s = v.personnages.find((p) => p.id === qui);
  if (!s?.interroge || v.fin) return false;
  const presse = s.dialogue?.questions.some((q) => q.presse) ?? false;
  return sujets(v, qui).some((c) => !dits.includes(c.id)) || (presse && !dits.includes(clePresse(qui)));
}

/** On ne presse quelqu'un qu'apres l'avoir ecoute : la question repond a ce qu'il a declare. */
export function peutPresser(v: VuePartie, qui: string, dits: readonly string[]): boolean {
  const s = v.personnages.find((p) => p.id === qui);
  const entendu = sujets(v, qui).every((c) => c.genre !== "temoignage" || dits.includes(c.id));
  return entendu && (s?.dialogue?.questions.some((q) => q.presse) ?? false);
}

/** Le temps avant la lettre suivante : on respire a la virgule, davantage au point. */
export function delai(lettre: string, ms: number): number {
  if (".!?…".includes(lettre)) return ms * 8;
  if (",;:".includes(lettre)) return ms * 5;
  return ms;
}
