import { describe, expect, it } from "vitest";
import { suspects, toutesLesPieces } from "../src/moteur/affaire";
import { chargerAffaire, LANGUES } from "./outils";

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
  it("troublent les memes personnes avec les memes pieces, en anglais et en francais", () => {
    const structure = (langue: "en" | "fr") =>
      chargerAffaire(langue).personnages.map(({ id, jeu }) => [id, jeu?.touche, jeu?.presser[0], jeu?.questions.map((q) => q[2])]);
    expect(structure("fr")).toEqual(structure("en"));
  });
});

describe("la grille de la nuit", () => {
  it("a les memes heures dans les deux langues, et les montre au joueur", () => {
    const minutes = (langue: "en" | "fr") =>
      chargerAffaire(langue).soiree.heures.map((h) => {
        const [heure, minute] = h.match(/\d+/g)!.map(Number);
        return (heure % 12) * 60 + minute;
      });
    expect(minutes("en")).toHaveLength(13);
    expect(minutes("fr")).toEqual(minutes("en"));
  });
});
