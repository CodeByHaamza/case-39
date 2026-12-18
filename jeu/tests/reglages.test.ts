import { describe, expect, it } from "vitest";
import { DEFAUT, msParLettre, propre } from "../src/ecran/reglages";

describe("les reglages", () => {
  it("gardent ce qui est valable, et remplacent le reste", () => {
    expect(propre({ vitesse: 0.2, pluie: 0.8, sons: 0.1, musique: 0.3, mouvements: false })).toEqual({
      vitesse: 0.2,
      pluie: 0.8,
      sons: 0.1,
      musique: 0.3,
      mouvements: false,
    });
    expect(propre({ vitesse: 7, pluie: -1, sons: 3, mouvements: "oui" })).toEqual({
      ...DEFAUT,
      vitesse: 1,
      pluie: 0,
      sons: 1,
    });
    for (const x of [null, undefined, "x", [], { vitesse: "vite", pluie: NaN }]) expect(propre(x)).toEqual(DEFAUT);
  });

  it("d'avant la musique restent bons : elle prend son volume de depart", () => {
    expect(propre({ vitesse: 0.2, pluie: 0, sons: 0.1, mouvements: null }).musique).toBe(DEFAUT.musique);
  });

  it("tapent plus vite quand la vitesse monte, et d'un coup au maximum", () => {
    expect(msParLettre(0)).toBeGreaterThan(msParLettre(0.5));
    expect(msParLettre(0.5)).toBeGreaterThan(0);
    expect(msParLettre(1)).toBe(0);
  });
});
