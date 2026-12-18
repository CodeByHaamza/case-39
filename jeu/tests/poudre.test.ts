/** Le pinceau a empreintes : ce qu'il decouvre, et quand on en voit assez pour comparer. */
import { describe, expect, it } from "vitest";
import { assez, coup, COTE, COUPS, part, passer } from "../src/ecran/poudre";

describe("le pinceau a empreintes", () => {
  it("decouvre l'empreinte la ou il passe, et seulement la", () => {
    const rien = new Set<number>();
    expect(part(rien)).toBe(0);
    // Dans le coin, il n'y a que du metal.
    expect(part(passer(rien, 20, 20))).toBe(0);
    const un = passer(rien, COTE / 2, COTE / 2);
    expect(part(un)).toBeGreaterThan(0);
    expect(assez(un)).toBe(false);
    expect(rien.size).toBe(0);
  });

  it("repasser au meme endroit ne decouvre rien de plus", () => {
    const un = passer(new Set(), 300, 300);
    expect(passer(un, 300, 300)).toBe(un);
  });

  it("les coups tout faits suffisent, et aucun n'est de trop : le clavier va aussi loin que la souris", () => {
    let faites: ReadonlySet<number> = new Set();
    for (let n = 0; n < COUPS; n++) {
      expect(assez(faites), `avant le coup ${n + 1}`).toBe(false);
      for (const [x, y] of coup(n)) faites = passer(faites, x, y);
    }
    expect(assez(faites)).toBe(true);
    expect(part(faites)).toBeLessThanOrEqual(1);
  });
});
