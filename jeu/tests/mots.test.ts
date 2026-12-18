/** Une affaire change quelques mots de l'ecran, et ceux-la seulement. */
import { describe, expect, it } from "vitest";
import { avecMots, TEXTES } from "../src/ecran/textes";

describe("les mots propres a une affaire", () => {
  const en = TEXTES.en;

  it("se posent par-dessus, sans toucher au reste", () => {
    const t = avecMots(en, { club: "The depot", cabinet: { gestes: { porte: "Go to the depot" } } });
    expect(t.club).toBe("The depot");
    expect(t.cabinet.gestes).toEqual({ ...en.cabinet.gestes, porte: "Go to the depot" });
    expect(t.cabinet.objets).toBe(en.cabinet.objets);
    expect(t.fermer).toBe(en.fermer);
    expect(en.club).not.toBe("The depot");
  });

  it("ne remplacent ni une fonction, ni un mot qui n'existe pas", () => {
    const t = avecMots(en, { quiATue: "Who?", zut: "x", club: 3 });
    expect(t.quiATue("Arthur")).toBe(en.quiATue("Arthur"));
    expect(t).not.toHaveProperty("zut");
    expect(t.club).toBe(en.club);
  });

  it("sans rien a changer, rend les memes", () => {
    expect(avecMots(en)).toBe(en);
  });
});
