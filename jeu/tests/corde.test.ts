import { describe, expect, it } from "vitest";
import { corde } from "../src/ecran/corde";

describe("un fil entre deux punaises", () => {
  it("part d'une punaise et finit sur l'autre", () => {
    const { chemin } = corde([10, 20], [310, 60]);
    expect(chemin).toMatch(/^M10,20 Q/);
    expect(chemin).toMatch(/ 310,60$/);
  });

  it("pend un peu, et d'autant plus qu'il est long, sans jamais trainer", () => {
    const creux = (d: number) => corde([0, 0], [d, 0]).milieu[1];
    expect(creux(100)).toBeGreaterThan(3);
    expect(creux(400)).toBeGreaterThan(creux(100));
    expect(creux(5000)).toBeLessThanOrEqual(40);
  });

  it("a son etiquette sur le fil, au milieu, dans les deux sens", () => {
    const aller = corde([0, 100], [200, 300]);
    expect(aller.milieu[0]).toBe(100);
    expect(aller.milieu[1]).toBeGreaterThan(200);
    expect(corde([200, 300], [0, 100]).milieu).toEqual(aller.milieu);
  });
});
