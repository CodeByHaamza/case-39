import { describe, expect, it } from "vitest";
import { empreinte } from "../src/serveur/empreinte";
import { chargerAffaire, PARTOUT } from "./outils";

describe("l'empreinte de l'affaire", () => {
  const en = chargerAffaire("en");

  it.each(PARTOUT)("est la meme pour l'affaire %i en %s qu'en anglais : toutes les versions ont la meme structure", (numero, langue) => {
    expect(empreinte(chargerAffaire(langue, numero))).toBe(empreinte(chargerAffaire("en", numero)));
    expect(empreinte(en)).toMatch(/^[0-9a-f]{16}$/);
  });

  it("change quand un lien, un lieu ou une carte change, pas quand un texte change", () => {
    const copie = () => structuredClone(en);
    const lien = copie();
    lien.liens[0].b = ["D5"];
    const aussi = copie();
    aussi.liens[0].aussi = [["D4", "D5"]];
    const accord = copie();
    accord.accords = [["D4", "D5"]];
    const lieu = copie();
    lieu.lieux[0].contient = lieu.lieux[0].contient.slice(1);
    const texte = copie();
    texte.indices[0].texte = "Autre chose.";
    expect(empreinte(lien)).not.toBe(empreinte(en));
    expect(empreinte(aussi)).not.toBe(empreinte(en));
    expect(empreinte(accord)).not.toBe(empreinte(en));
    expect(empreinte(lieu)).not.toBe(empreinte(en));
    expect(empreinte(texte)).toBe(empreinte(en));
  });
});
