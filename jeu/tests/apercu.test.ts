import { describe, expect, it } from "vitest";
import { apercu } from "../src/ecran/contexte";

describe("l'apercu d'une carte au survol", () => {
  it("garde un texte court tel quel", () => {
    expect(apercu("Two, not three.")).toBe("Two, not three.");
  });

  it("coupe un texte long sur un mot, avec des points de suspension", () => {
    const long = "Under the streetlamp, in the mud, two pairs of shoes, toe to toe. Two, not three. Nobody else was out there that night.";
    const a = apercu(long, 40);
    expect(a.endsWith("…")).toBe(true);
    expect(a.length).toBeLessThanOrEqual(41);
    expect(long.startsWith(a.slice(0, -1))).toBe(true);
    expect(a.at(-2)).not.toBe(" ");
  });
});
