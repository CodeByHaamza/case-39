import { describe, expect, it } from "vitest";
import { nouvellePartie } from "../src/moteur/partie";
import { vue } from "../src/moteur/vue";
import { aDuNouveau, clePresse, delai, peutPresser, sujets } from "../src/ecran/replique";
import { joue, valider } from "./jouer";
import { chargerAffaire } from "./outils";

const a = chargerAffaire("en");

describe("ce qu'un suspect a deja raconte", () => {
  it("rien avant de l'interroger, puis ses declarations", () => {
    const p = nouvellePartie(a);
    expect(sujets(vue(a, p), "clara")).toEqual([]);
    expect(sujets(vue(a, joue(a, p, { type: "interroger", qui: "clara" })), "clara").map((c) => c.id)).toEqual(["T5", "T6"]);
  });

  it("puis son aveu, avec les declarations d'avant", () => {
    expect(sujets(vue(a, valider(a, [[1, 2, 3]])), "clara").map((c) => c.id)).toEqual(["T5", "T6", "X3"]);
  });
});

describe("la frappe du texte", () => {
  it("s'arrete un peu sur la ponctuation, et file sur les lettres", () => {
    expect(delai("a", 28)).toBe(28);
    expect(delai(",", 28)).toBeGreaterThan(delai("a", 28));
    expect(delai(".", 28)).toBeGreaterThan(delai(",", 28));
  });

  it("a vitesse nulle, n'attend jamais", () => {
    expect(delai(".", 0)).toBe(0);
  });
});

describe("un suspect qui a du nouveau", () => {
  const interroge = joue(a, nouvellePartie(a), { type: "interroger", qui: "clara" });

  it("pas avant de l'interroger", () => {
    expect(aDuNouveau(vue(a, nouvellePartie(a)), "clara", [])).toBe(false);
  });

  it("tant qu'il reste une declaration a ecouter", () => {
    expect(aDuNouveau(vue(a, interroge), "clara", ["T5"])).toBe(true);
    expect(aDuNouveau(vue(a, interroge), "clara", ["T5", "T6"])).toBe(false);
  });

  it("on ne le presse qu'apres avoir entendu ce qu'il declare : sinon la question tombe de nulle part", () => {
    const perle = vue(a, joue(a, interroge, { type: "fouiller", lieu: "loge" }));
    expect(peutPresser(perle, "clara", [])).toBe(false);
    expect(peutPresser(perle, "clara", ["T5"])).toBe(false);
    expect(peutPresser(perle, "clara", ["T5", "T6"])).toBe(true);
    expect(peutPresser(vue(a, interroge), "clara", ["T5", "T6"])).toBe(false);
  });

  it("de nouveau quand on tient de quoi le presser", () => {
    const perle = vue(a, joue(a, interroge, { type: "fouiller", lieu: "loge" }));
    expect(aDuNouveau(perle, "clara", ["T5", "T6"])).toBe(true);
    expect(aDuNouveau(perle, "clara", ["T5", "T6", clePresse("clara")])).toBe(false);
  });
});
