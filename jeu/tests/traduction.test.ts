/** Une traduction oubliee ne casse rien : elle laisse une phrase anglaise au milieu du jeu. Ces tests la trouvent. */
import { describe, expect, it } from "vitest";
import { TEXTES } from "../src/ecran/textes";
import { AFFAIRES, chargerAffaire, LANGUES, type Langue } from "./outils";

const AUTRES = LANGUES.filter((l) => l !== "en");

/** Ce qui s'ecrit pareil des deux cotes, et c'est voulu. */
const PAREIL: Partial<Record<Langue, string[]>> = {
  fr: ["Indices", "Documents", "Document", "Confrontations", "Confrontation"],
  es: ["Inspector"],
  de: ["Captain", "Captain Hale", "Lieutenant", "Hand", "April 1934"],
};

/** Toutes les phrases d'un objet, rangees par chemin. Une fonction compte pour ce qu'elle rend. */
const phrases = (x: unknown, chemin = ""): [string, string][] => {
  if (typeof x === "string") return [[chemin, x]];
  if (typeof x === "function") return [1, 2, 3].flatMap((n) => phrases(x(n, 9), `${chemin}(${n})`));
  if (typeof x === "object" && x !== null) return Object.entries(x).flatMap(([k, v]) => phrases(v, `${chemin}.${k}`));
  return [];
};

/** Les codes, les noms et les nombres n'ont rien a traduire. */
const aTraduire = (s: string) => /[a-z]{3}/i.test(s.replace(/\b[A-Z][A-Z0-9]*\d+\b/g, ""));

describe.each(AUTRES)("la traduction en %s", (langue) => {
  it("ne laisse aucune phrase de l'ecran en anglais", () => {
    const en = new Map(phrases(TEXTES.en));
    const restes = phrases(TEXTES[langue]).filter(([c, s]) => en.get(c) === s && aTraduire(s) && !PAREIL[langue]?.includes(s));
    expect(restes).toEqual([]);
  });

  it.each(AFFAIRES)("ne laisse aucune phrase de l'affaire %i en anglais", (numero) => {
    const en = new Map(phrases(chargerAffaire("en", numero)));
    // Ce que le francais garde tel quel (noms, codes, minutes) n'est pas une phrase.
    const tels = new Set(
      phrases(chargerAffaire("fr", numero))
        .filter(([c, s]) => en.get(c) === s)
        .map(([c]) => c),
    );
    const restes = phrases(chargerAffaire(langue, numero)).filter(
      ([c, s]) => en.get(c) === s && !tels.has(c) && aTraduire(s) && !PAREIL[langue]?.includes(s),
    );
    expect(restes).toEqual([]);
  });

  it.each(AFFAIRES)("donne les memes cartes en reponse aux aides du cafe, affaire %i", (numero) => {
    const codes = (l: Langue) => chargerAffaire(l, numero).liens.map((x) => x.indices.map((i) => i.match(/\(([DEITX]\d+)\)/g) ?? []));
    expect(codes(langue)).toEqual(codes("en"));
  });
});
