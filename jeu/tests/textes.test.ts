import { describe, expect, it } from "vitest";
import { TEXTES } from "../src/ecran/textes";

/** Toutes les cles, en profondeur : "raisons.heure", "genres.document"... */
const cles = (o: object, prefixe = ""): string[] =>
  Object.entries(o).flatMap(([k, v]) => (typeof v === "object" && v !== null ? cles(v, `${prefixe}${k}.`) : [`${prefixe}${k}`]));

describe("les textes de l'ecran", () => {
  it("ont les memes cles en anglais et en francais", () => {
    expect(cles(TEXTES.fr).sort()).toEqual(cles(TEXTES.en).sort());
  });

  it("n'ont aucun texte vide", () => {
    for (const langue of [TEXTES.en, TEXTES.fr])
      for (const cle of cles(langue)) {
        const valeur = cle.split(".").reduce<unknown>((o, k) => (o as Record<string, unknown>)[k], langue);
        const texte = typeof valeur === "function" ? valeur(1, 3) : valeur;
        expect(String(texte).trim(), cle).not.toBe("");
      }
  });
});
