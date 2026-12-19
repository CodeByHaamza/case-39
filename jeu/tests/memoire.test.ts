/** Le navigateur range chaque enquete a part : en ouvrir une autre n'efface rien. */
import { beforeEach, describe, expect, it, vi } from "vitest";

const boites = new Map<string, string>();
vi.stubGlobal("localStorage", {
  getItem: (k: string) => boites.get(k) ?? null,
  setItem: (k: string, v: string) => void boites.set(k, v),
  removeItem: (k: string) => void boites.delete(k),
  key: (n: number) => [...boites.keys()][n] ?? null,
  get length() {
    return boites.size;
  },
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

describe("une copie de la partie, dans un fichier", () => {
  it("emporte tout, et remet tout en place ailleurs", async () => {
    const memoire = await neuve();
    memoire.garderSauvegarde("un");
    memoire.garderLangue("fr");
    memoire.choisirAffaire(2);
    memoire.garderSauvegarde("deux");
    memoire.garderCarnet("rien qu'a moi");
    const avant = new Map(boites);
    const copie = memoire.copie();

    // Un autre navigateur, ou une autre partie a commence.
    boites.clear();
    boites.set("case39-3-sauvegarde", '"trois"');
    boites.set("pas-a-nous", "reste");
    expect((await neuve()).remettre(copie)).toBe(true);
    expect(new Map(boites)).toEqual(new Map([...avant, ["pas-a-nous", "reste"]]));
    expect((await neuve()).affaire()).toBe(2);
  });

  it("n'emporte que ce qui est a nous", async () => {
    boites.set("autre-site", "secret");
    const memoire = await neuve();
    memoire.garderSauvegarde("un");
    expect(memoire.copie()).not.toContain("secret");
  });

  it("refuse un autre fichier, et ne touche alors a rien", async () => {
    const memoire = await neuve();
    memoire.garderSauvegarde("un");
    const avant = new Map(boites);
    const faux = [
      "",
      "bonjour",
      "null",
      "[]",
      "{}",
      '{"jeu":"echecs","boites":{"case39-sauvegarde":"1"}}',
      '{"jeu":"case-39","boites":{}}',
      '{"jeu":"case-39","boites":{"case39-sauvegarde":12}}',
      '{"jeu":"case-39","boites":{"autre-site":"x"}}',
      '{"jeu":"case-39","boites":["case39-sauvegarde"]}',
    ];
    for (const f of faux) expect(memoire.remettre(f), f).toBe(false);
    expect(boites).toEqual(avant);
  });

  it("remet la partie d'ici si le disque est plein", async () => {
    const memoire = await neuve();
    memoire.garderSauvegarde("un");
    const avant = new Map(boites);
    const pose = vi.spyOn(localStorage, "setItem").mockImplementationOnce(() => {
      throw new Error("plein");
    });
    expect(memoire.remettre('{"jeu":"case-39","boites":{"case39-sauvegarde":"\\"deux\\""}}')).toBe(false);
    pose.mockRestore();
    expect(boites).toEqual(avant);
  });
});
