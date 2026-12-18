import { describe, expect, it } from "vitest";
import { bruit, gain } from "../src/ecran/pluie";

/** Un hasard qui se repete, pour un test qui ne tombe pas un jour sur deux. */
function hasard(graine = 39) {
  return () => {
    graine = (graine * 1103515245 + 12345) % 2147483648;
    return graine / 2147483648;
  };
}

describe("la pluie", () => {
  const s = bruit(48000, 2000, hasard());
  const moyenne = (x: Float32Array) => x.reduce((a, b) => a + b, 0) / x.length;

  it("reste dans les bornes du son, centree, et s'entend", () => {
    expect(Math.max(...s.map(Math.abs))).toBeLessThanOrEqual(1);
    expect(Math.abs(moyenne(s))).toBeLessThan(0.05);
    expect(Math.sqrt(moyenne(s.map((x) => x * x)))).toBeGreaterThan(0.05);
  });

  it("boucle sans claquer : le raccord ne saute pas plus que le reste", () => {
    let pire = 0;
    for (let i = 1; i < s.length; i++) pire = Math.max(pire, Math.abs(s[i] - s[i - 1]));
    expect(Math.abs(s[0] - s[s.length - 1])).toBeLessThanOrEqual(pire);
  });

  it("monte doucement : a mi-course, bien moins que la moitie", () => {
    expect(gain(0)).toBe(0);
    expect(gain(0.5)).toBeLessThan(gain(1) / 2);
    expect(gain(1)).toBeLessThanOrEqual(0.5);
  });
});
