import { readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { chargerAffaire } from "./outils";

describe.each(["en", "fr"] as const)("les documents en images, %s", (langue) => {
  const DOSSIER = new URL(`../documents/${langue}/`, import.meta.url);
  const ids = chargerAffaire(langue).documents.map((d) => d.id);

  it("existent pour les douze documents de l'affaire, et pour eux seuls", () => {
    expect(readdirSync(DOSSIER).sort()).toEqual(ids.map((id) => `${id}.jpg`).sort());
  });

  it.each(ids)("%s est un JPEG de moins de 600 Ko", (id) => {
    const fichier = new URL(`${id}.jpg`, DOSSIER);
    expect([...readFileSync(fichier).subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
    expect(statSync(fichier).size).toBeLessThan(600_000);
  });
});
