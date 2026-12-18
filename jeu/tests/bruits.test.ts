import { describe, expect, it } from "vitest";
import { BRUITS, type Bruit } from "../src/ecran/bruits";
import { hauteurVoix } from "../src/ecran/son";
import { AFFAIRES, chargerAffaire } from "./outils";

const HZ = 24000;

/** Un hasard qui se repete, pour un test qui ne tombe pas un jour sur deux. */
function hasard(graine = 39) {
  return () => {
    graine = (graine * 1103515245 + 12345) % 2147483648;
    return graine / 2147483648;
  };
}

const faire = (nom: Bruit) => BRUITS[nom](HZ, hasard());
const force = (s: Float32Array) => Math.sqrt(s.reduce((a, x) => a + x * x, 0) / s.length);
/** Combien de fois par seconde le son passe par zero : peu pour un grondement, beaucoup pour un souffle. */
const aigu = (s: Float32Array) => {
  let n = 0;
  for (let i = 1; i < s.length; i++) if (s[i - 1] < 0 !== s[i] < 0) n++;
  return (n / s.length) * HZ;
};

describe.each(Object.keys(BRUITS) as Bruit[])("le bruit « %s »", (nom) => {
  const s = faire(nom);

  it("s'entend, sans jamais saturer", () => {
    for (const x of s) expect(Math.abs(x)).toBeLessThanOrEqual(1);
    expect(force(s)).toBeGreaterThan(0.005);
  });

  it("commence et finit en silence : il ne claque pas", () => {
    expect(Math.abs(s[0])).toBeLessThan(0.02);
    expect(Math.abs(s[s.length - 1])).toBeLessThan(0.02);
  });

  it("ne dure pas plus qu'un plan de cinema", () => {
    expect(s.length / HZ).toBeGreaterThan(0.02);
    expect(s.length / HZ).toBeLessThan(13);
  });

  it("est le meme quand le hasard est le meme", () => {
    expect(faire(nom)).toEqual(s);
  });
});

describe("ce qu'on reconnait a l'oreille", () => {
  it("le tonnerre gronde bien plus grave que le papier", () => {
    expect(aigu(faire("tonnerre"))).toBeLessThan(aigu(faire("papier")) / 8);
  });

  it("le coup de feu frappe d'un coup, le tonnerre monte et roule", () => {
    const pic = (s: Float32Array) => s.reduce((m, x, i) => (Math.abs(x) > Math.abs(s[m]) ? i : m), 0) / HZ;
    expect(pic(faire("tir"))).toBeLessThan(0.03);
    expect(faire("tonnerre").length).toBeGreaterThan(faire("tir").length * 2);
  });

  it("un pas est court : il tient dans une demi-foulee", () => {
    for (const p of ["pasBois", "pasDur", "pasMouille"] as const) expect(faire(p).length / HZ).toBeLessThan(0.3);
  });

  it("chacun a sa voix", () => {
    const voix = [
      "inspecteur",
      ...AFFAIRES.flatMap((n) => chargerAffaire("en", n).personnages)
        .filter((p) => !p.victime)
        .map((p) => p.id),
    ].map(hauteurVoix);
    expect(new Set(voix).size).toBe(voix.length);
    for (const v of voix) expect(v > 0.4 && v < 2).toBe(true);
  });
});
