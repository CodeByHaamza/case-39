import { readdirSync, readFileSync, statSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { chargerAffaire, PARTOUT } from "./outils";

describe.each(PARTOUT)("les documents et les indices de l'affaire %i en images, %s", (numero, langue) => {
  const DOSSIER = new URL(`../documents/${numero > 1 ? `${numero}/` : ""}${langue}/`, import.meta.url);
  const a = chargerAffaire(langue, numero);
  // Une empreinte : la trace qu'on revele, et la fiche de chacun, pour comparer a l'oeil.
  const ids = [
    ...[...a.documents, ...a.indices, ...(a.empreintes ?? [])].map((d) => d.id),
    ...(a.empreintes ?? []).map((e) => `trace-${e.sur}`),
    ...(a.empreintes ? a.personnages.map((p) => `fiche-${p.id}`) : []),
  ];

  it("existent pour chacun, et pour eux seuls", () => {
    expect(readdirSync(DOSSIER).sort()).toEqual(ids.map((id) => `${id}.jpg`).sort());
  });

  it.each(ids)("%s est un JPEG de moins de 600 Ko", (id) => {
    const fichier = new URL(`${id}.jpg`, DOSSIER);
    expect([...readFileSync(fichier).subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
    expect(statSync(fichier).size).toBeLessThan(600_000);
  });
});
