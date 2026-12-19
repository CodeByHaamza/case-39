/**
 * Les paires qu'un joueur sense proposerait, relues a la main une par une : aucune ne doit lui couter un refus.
 * Elles valent un lien (le numero), ou bien les deux cartes sont d'accord (0), et le jeu l'explique gratuitement.
 */
import { describe, expect, it } from "vitest";
import { correspond, dansPaires } from "../src/moteur/regles";
import { chargerAffaire, LANGUES } from "./outils";

const PAIRES: Record<number, [string, string, number][]> = {
  2: [
    ["D5", "T1", 4], // Le chauffeur du 27 l'avait rendu : il ne pouvait pas etre au port.
    ["D5", "X1", 4],
    ["D5", "D7", 4],
    ["D5", "D12", 4],
    ["D5", "D2", 4], // Il meurt dans le 27, au garage, a l'heure ou le registre envoie le 27 au port.
    ["D1", "I9", 6], // « L'argent est la », dit le journal. Le coffre est vide.
    ["D1", "X6", 6],
    ["D1", "E3", 6],
    ["D1", "I12", 6],
    ["D5", "D6", 7], // Une ligne ecrite a 22 h 05, par quelqu'un qui ne repondait pas a 22 h 04.
    ["X7", "E2", 8], // Du charbon, dit-elle. Et son pouce est sur la voiture.
    ["I3", "I2", 0],
    ["T1", "T9", 0],
    ["D4", "T1", 0],
    ["D4", "E2", 0],
    ["X2", "D12", 0],
    ["T7", "I6", 0],
    ["I6", "D6", 0],
  ],
  3: [
    ["X1", "D2", 5], // Toute la famille etait a table a 20 h 15 ? Rose etait deja au drugstore.
    ["D5", "D2", 5],
    ["T6", "T9", 5],
    ["D2", "I1", 6], // La police croit la pendule, et la pendule compte mal.
    ["T3", "I1", 6],
    ["T7", "I1", 6],
    ["T7", "X7", 7],
    ["T2", "X9", 9],
    ["D2", "T1", 0],
    ["D2", "I7", 0],
    ["D8", "T1", 0],
    ["D6", "D12", 0],
  ],
};

describe.each([2, 3])("l'affaire %i ne refuse pas une paire qui se defend", (numero) => {
  it.each(LANGUES)("en %s", (langue) => {
    const a = chargerAffaire(langue, numero);
    for (const [de, vers, n] of PAIRES[numero]) {
      const vaut = a.liens.find((l) => correspond(l, de, vers))?.n ?? (dansPaires(a.accords, de, vers) ? 0 : undefined);
      expect(vaut, `${de} + ${vers}`).toBe(n);
    }
  });
});
