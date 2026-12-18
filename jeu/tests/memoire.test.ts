/** Le navigateur range chaque enquete a part : en ouvrir une autre n'efface rien. */
import { beforeEach, describe, expect, it, vi } from "vitest";

const boites = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (k: string) => boites.get(k) ?? null,
  setItem: (k: string, v: string) => void boites.set(k, v),
  removeItem: (k: string) => void boites.delete(k),
});

async function neuve() {
  vi.resetModules();
  return (await import("../src/ecran/memoire")).memoire;
}

beforeEach(() => boites.clear());

describe("une memoire par affaire", () => {
  it("garde la premiere la ou elle a toujours ete", async () => {
    const memoire = await neuve();
    memoire.garderSauvegarde("un");
    memoire.garderNotes({ a: "b" });
    expect(boites.get("case39-sauvegarde")).toBe('"un"');
    expect(memoire.affaire()).toBe(1);
  });

  it("range la deuxieme a cote", async () => {
    const memoire = await neuve();
    memoire.garderSauvegarde("un");
    memoire.garderCarnet("moi");
    memoire.choisirAffaire(2);
    expect(memoire.sauvegarde()).toBeNull();
    expect(memoire.carnet()).toBe("");
    memoire.garderSauvegarde("deux");
    expect(boites.get("case39-2-sauvegarde")).toBe('"deux"');
    expect(memoire.sauvegarde(1)).toBe("un");
    memoire.effacer();
    expect(memoire.sauvegarde()).toBeNull();
    expect(memoire.sauvegarde(1)).toBe("un");
    // Les reglages et la langue sont au joueur, pas a une enquete.
    memoire.garderLangue("fr");
    memoire.choisirAffaire(1);
    expect(memoire.langue()).toBe("fr");
  });

  it("se souvient de l'affaire ouverte, et ne croit pas n'importe quoi", async () => {
    (await neuve()).choisirAffaire(2);
    expect((await neuve()).affaire()).toBe(2);
    for (const faux of ['"2"', "0", "1.5", "{}", "99", "zut"]) {
      boites.set("case39-affaire", faux);
      expect((await neuve()).affaire(), faux).toBe(1);
    }
  });
});
