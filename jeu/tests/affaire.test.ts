import { describe, expect, it } from "vitest";
import { suspects, toutesLesPieces } from "../src/moteur/affaire";
import { TEXTES } from "../src/ecran/textes";
import { AFFAIRES, chargerAffaire, LANGUES, PARTOUT, type Langue } from "./outils";

describe("les affaires entre elles", () => {
  it("ne partagent ni un lieu, ni un suspect : l'ecran range leurs dessins par nom", () => {
    const tous = (f: (a: ReturnType<typeof chargerAffaire>) => string[]) => AFFAIRES.flatMap((n) => f(chargerAffaire("en", n)));
    for (const noms of [tous((a) => a.lieux.map((l) => l.id)), tous((a) => a.personnages.map((p) => p.id))])
      expect(new Set(noms).size).toBe(noms.length);
  });

  it.each(PARTOUT.filter(([n]) => n > 1))("l'affaire %i ne remplace que des mots de l'ecran qui existent, en %s", (n, langue) => {
    const verifier = (mots: object, textes: object, chemin = "") => {
      for (const [cle, valeur] of Object.entries(mots)) {
        const ancien = (textes as Record<string, unknown>)[cle];
        expect(typeof ancien, `${chemin}${cle}`).toBe(typeof valeur);
        if (typeof valeur === "object") verifier(valeur as object, ancien as object, `${chemin}${cle}.`);
      }
    };
    verifier(chargerAffaire(langue, n).mots ?? {}, TEXTES[langue]);
  });
});

describe.each(PARTOUT)("l'affaire %i, en %s", (numero, langue) => {
  const a = chargerAffaire(langue, numero);

  it("se charge avec ses neuf liens et ses cinq lieux", () => {
    expect([a.numero, a.langue]).toEqual([numero, langue]);
    expect(a.liens).toHaveLength(9);
    expect(a.lieux).toHaveLength(5);
  });

  it("a quatre suspects, sans la victime", () => {
    expect(suspects(a)).toHaveLength(4);
    expect(suspects(a)).not.toContain(a.personnages.find((p) => p.victime)!.id);
  });

  it("connait toutes ses pieces, des indices aux documents", () => {
    const toutes = toutesLesPieces(a);
    expect(toutes.size).toBe(12 + 9 + 9 + 12 + (a.empreintes?.length ?? 0));
    for (const id of ["I1", "T9", "X9", "D12"]) expect(toutes.has(id)).toBe(true);
  });
});

describe.each(AFFAIRES)("les dialogues de l'affaire %i", (numero) => {
  it.each(LANGUES)("troublent les memes personnes avec les memes pieces, en %s", (l) => {
    const structure = (langue: Langue) =>
      chargerAffaire(langue, numero).personnages.map(({ id, jeu }) => [id, jeu?.touche, jeu?.presser[0], jeu?.questions.map((q) => q[2])]);
    expect(structure(l)).toEqual(structure("en"));
  });
});

describe.each(AFFAIRES)("la grille de la nuit, affaire %i", (numero) => {
  it.each(LANGUES)("a les memes heures en %s, et les montre au joueur", (l) => {
    const minutes = (langue: Langue) =>
      chargerAffaire(langue, numero).soiree.heures.map((h) => {
        const [heure, minute] = h.match(/\d+/g)!.map(Number);
        return (heure % 12) * 60 + minute;
      });
    expect(minutes("en").length).toBeGreaterThan(8);
    expect(minutes(l)).toEqual(minutes("en"));
  });
});
