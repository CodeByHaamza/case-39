/** Une traduction oubliee ne casse rien : elle laisse une phrase anglaise au milieu du jeu. Ces tests la trouvent. */
import { describe, expect, it } from "vitest";
import { TEXTES } from "../src/ecran/textes";
import { chargerAffaire, LANGUES, type Langue } from "./outils";

const AUTRES = LANGUES.filter((l) => l !== "en");

/** Ce qui s'ecrit pareil des deux cotes, et c'est voulu. */
const PAREIL: Partial<Record<Langue, string[]>> = {
  fr: ["Indices", "Documents", "Document", "Confrontations", "Confrontation"],
  es: ["Inspector"],
  de: ["Captain", "Captain Hale", "Lieutenant", "Hand"],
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

  it("ne laisse aucune phrase de l'affaire en anglais", () => {
    const en = new Map(phrases(chargerAffaire("en")));
    // Ce que le francais garde tel quel (noms, codes, minutes) n'est pas une phrase.
    const tels = new Set(
      phrases(chargerAffaire("fr"))
        .filter(([c, s]) => en.get(c) === s)
        .map(([c]) => c),
    );
    const restes = phrases(chargerAffaire(langue)).filter(
      ([c, s]) => en.get(c) === s && !tels.has(c) && aTraduire(s) && !PAREIL[langue]?.includes(s),
    );
    expect(restes).toEqual([]);
  });

  it("donne les memes cartes en reponse aux aides du cafe", () => {
    const codes = (l: Langue) => chargerAffaire(l).liens.map((x) => x.indices.map((i) => i.match(/\(([DEITX]\d+)\)/g) ?? []));
    expect(codes(langue)).toEqual(codes("en"));
  });
});
