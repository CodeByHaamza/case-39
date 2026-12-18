import { describe, expect, it } from "vitest";
import { LANGUES } from "../src/moteur/langues";
import { insecables, partout } from "../src/moteur/typo";
import { affaire } from "../src/serveur/affaires";
import { TEXTES } from "../src/ecran/textes";

describe("les espaces insecables du francais", () => {
  it.each([
    ["À 23 h 05, quoi ?", "À 23\u00a0h\u00a005, quoi\u00a0?"],
    ["avant 23 h.", "avant 23\u00a0h."],
    ["« Allô ! » : rien ; tout", "«\u00a0Allô\u00a0!\u00a0»\u00a0: rien\u00a0; tout"],
    ["5 heures, 3 hommes", "5 heures, 3 hommes"],
    ["Merci. Au revoir", "Merci. Au revoir"],
  ])("%s", (avant, apres) => {
    expect(insecables(avant)).toBe(apres);
  });

  it("passent dans tout un objet, fonctions comprises, sans toucher au reste", () => {
    const o = partout({ a: "qui ?", b: ["non !", 3], c: { d: (x: string) => `${x} ?` }, e: null, f: true }, insecables);
    expect(o.a).toBe("qui\u00a0?");
    expect(o.b).toEqual(["non\u00a0!", 3]);
    expect(o.c.d("quoi")).toBe("quoi\u00a0?");
    expect([o.e, o.f]).toEqual([null, true]);
  });

  it("sont dans l'affaire francaise et les mots de l'ecran, pas ailleurs", () => {
    const coupable = /\d h\b|« | [:;!?»]/;
    expect(JSON.stringify(affaire("fr"))).not.toMatch(coupable);
    expect(TEXTES.fr.liens(1, 9)).toBe("Liens\u00a0: 1 / 9");
    for (const l of LANGUES.filter((x) => x !== "fr")) expect(JSON.stringify(affaire(l)), l).not.toContain("\u00a0");
  });
});
