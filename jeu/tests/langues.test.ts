import { describe, expect, it } from "vitest";
import { estLangue, GUILLEMETS, HTML, LANGUES, langueParmi } from "../src/moteur/langues";

describe("les langues du jeu", () => {
  it("se choisissent d'apres celles du lecteur, dans son ordre a lui", () => {
    expect(langueParmi(["fr-CA", "en"])).toBe("fr");
    expect(langueParmi(["ja", "es-MX", "en"])).toBe("es");
    expect(langueParmi(["PT-pt"])).toBe("pt");
    expect(langueParmi(["de-AT", "fr"])).toBe("de");
    expect(langueParmi(["it"])).toBe("it");
  });

  it("retombent sur l'anglais quand le jeu ne parle aucune des siennes", () => {
    expect(langueParmi(["ja", "ko"])).toBe("en");
    expect(langueParmi([])).toBe("en");
    // « fil » (le filipino) ou « est » (l'estonien) ne commencent par aucune des notres.
    expect(langueParmi(["est", "den"])).toBe("en");
  });

  it("ont chacune leur code pour le navigateur et leurs guillemets", () => {
    for (const l of LANGUES) {
      expect(HTML[l]).toMatch(new RegExp(`^${l}(-[A-Z]{2})?$`));
      expect(GUILLEMETS[l]).toHaveLength(2);
    }
    expect(HTML.pt).toBe("pt-BR");
  });

  it("n'acceptent rien d'autre", () => {
    for (const x of ["ja", "EN", "", null, undefined, 3, ["en"]]) expect(estLangue(x), String(x)).toBe(false);
    expect(estLangue("de")).toBe(true);
  });
});
