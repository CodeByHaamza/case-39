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
