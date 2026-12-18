import { describe, expect, it } from "vitest";
import { suspects, toutesLesPieces } from "../src/moteur/affaire";
import { chargerAffaire, LANGUES, type Langue } from "./outils";

describe.each(LANGUES)("l'affaire en %s", (langue) => {
  const a = chargerAffaire(langue);

  it("se charge avec ses neuf liens et ses cinq lieux", () => {
    expect(a.langue).toBe(langue);
    expect(a.liens).toHaveLength(9);
    expect(a.lieux).toHaveLength(5);
  });

  it("a quatre suspects, sans la victime", () => {
    expect(suspects(a)).toEqual(["clara", "victor", "miles", "sam"]);
  });

  it("connait toutes ses pieces, des indices aux documents", () => {
    const toutes = toutesLesPieces(a);
    expect(toutes.size).toBe(12 + 9 + 9 + 12);
    for (const id of ["I1", "T9", "X9", "D12"]) expect(toutes.has(id)).toBe(true);
  });
});

describe("les dialogues", () => {
  it.each(LANGUES)("troublent les memes personnes avec les memes pieces, en %s", (l) => {
    const structure = (langue: Langue) =>
      chargerAffaire(langue).personnages.map(({ id, jeu }) => [id, jeu?.touche, jeu?.presser[0], jeu?.questions.map((q) => q[2])]);
    expect(structure(l)).toEqual(structure("en"));
  });
});

describe("la grille de la nuit", () => {
  it.each(LANGUES)("a les memes heures en %s, et les montre au joueur", (l) => {
    const minutes = (langue: Langue) =>
      chargerAffaire(langue).soiree.heures.map((h) => {
        const [heure, minute] = h.match(/\d+/g)!.map(Number);
        return (heure % 12) * 60 + minute;
      });
    expect(minutes("en")).toHaveLength(13);
    expect(minutes(l)).toEqual(minutes("en"));
  });
});
