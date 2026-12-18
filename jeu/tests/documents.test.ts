import { readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { chargerAffaire } from "./outils";

describe.each(["en", "fr"] as const)("les documents et les indices en images, %s", (langue) => {
  const DOSSIER = new URL(`../documents/${langue}/`, import.meta.url);
  const a = chargerAffaire(langue);
  const ids = [...a.documents, ...a.indices].map((d) => d.id);

  it("existent pour chacun, et pour eux seuls", () => {
    expect(readdirSync(DOSSIER).sort()).toEqual(ids.map((id) => `${id}.jpg`).sort());
  });

  it.each(ids)("%s est un JPEG de moins de 600 Ko", (id) => {
    const fichier = new URL(`${id}.jpg`, DOSSIER);
    expect([...readFileSync(fichier).subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
    expect(statSync(fichier).size).toBeLessThan(600_000);
  });
});
