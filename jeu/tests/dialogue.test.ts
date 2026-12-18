import { describe, expect, it } from "vitest";
import { nouvellePartie, type Partie } from "../src/moteur/partie";
import { vue } from "../src/moteur/vue";
import { joue, valider } from "./jouer";
import { chargerAffaire } from "./outils";

const a = chargerAffaire("en");
/** Ce que l'affaire lui fait dire : les phrases changent, pas la facon de les servir. */
const jeu = (qui: string) => a.personnages.find((x) => x.id === qui)!.jeu!;
const dialogue = (p: Partie, qui: string) => vue(a, p).personnages.find((x) => x.id === qui)!.dialogue;
const fouille = (...lieux: string[]) => lieux.reduce((p, lieu) => joue(a, p, { type: "fouiller", lieu }), nouvellePartie(a));

describe("le dialogue d'un suspect", () => {
  it("commence par sa premiere phrase, calme, puis ses questions", () => {
    const d = dialogue(nouvellePartie(a), "victor")!;
    expect(d.accueil).toEqual({ texte: jeu("victor").accueil, humeur: "a" });
    expect(d.questions).toHaveLength(4);
    expect(d.questions[1]).toEqual({
      question: "Who has a master key?",
      reponse: { texte: jeu("victor").questions[1][1], humeur: "a" },
      presse: false,
    });
  });

  it("change de visage sur une question qui le touche", () => {
    expect(dialogue(nouvellePartie(a), "victor")!.questions[0].reponse).toEqual({
      texte: jeu("victor").questions[0][1],
      humeur: "d",
    });
  });

  it("chez Clara, accueille autrement tant qu'aucun indice n'est trouve", () => {
    expect(dialogue(nouvellePartie(a), "clara")!.accueil.texte).toBe(jeu("clara").avant_indice);
    expect(dialogue(fouille("bureau"), "clara")!.accueil.texte).toBe(jeu("clara").accueil);
  });

  it("laisse Miles repondre a « K. for what? » des le depart", () => {
    expect(dialogue(nouvellePartie(a), "miles")!.questions.at(-1)).toEqual({
      question: "K. for what?",
      reponse: { texte: jeu("miles").questions.at(-1)![1], humeur: "a" },
      presse: false,
    });
  });

  it("n'existe pas pour la victime", () => {
    expect(dialogue(nouvellePartie(a), "arthur")).toBeUndefined();
  });

  it("parle francais avec l'affaire francaise", () => {
    const fr = chargerAffaire("fr");
    const d = vue(fr, nouvellePartie(fr)).personnages.find((x) => x.id === "miles")!.dialogue!;
    expect(d.accueil.texte).toBe(fr.personnages.find((x) => x.id === "miles")!.jeu!.accueil);
  });
});

describe("une piece qui touche ce qu'il cache", () => {
  it("le trouble : tout son dialogue change de visage", () => {
    const d = dialogue(fouille("loge"), "clara")!;
    expect(d.accueil.humeur).toBe("d");
    expect(d.questions.every((q) => q.reponse.humeur === "d")).toBe(true);
  });

  it("donne une question de plus pour le presser", () => {
    expect(dialogue(fouille("loge"), "clara")!.questions.at(-1)).toEqual({
      question: "You're missing a pearl.",
      reponse: { texte: jeu("clara").presser![2], humeur: "d" },
      presse: true,
    });
  });

  it("ne trouble que lui", () => {
    const d = dialogue(fouille("loge"), "victor")!;
    expect(d.accueil.humeur).toBe("a");
    expect(d.questions.some((q) => q.presse)).toBe(false);
  });

  it("ne le trouble plus une fois qu'il a avoue, et on ne le presse plus", () => {
    const p = valider(a, [[1, 2, 3]]);
    expect(p.cartes).toEqual(expect.arrayContaining(["I5", "D3", "X1", "X3"]));
    for (const qui of ["clara", "sam"]) {
      const d = dialogue(p, qui)!;
      expect(d.accueil.humeur, qui).toBe("a");
      expect(
        d.questions.some((q) => q.presse),
        qui,
      ).toBe(false);
    }
  });

  it("le trouble encore s'il lui reste un secret", () => {
    // Le lien 2 donne X2 (la ruelle), mais la machine a ecrire attend X6.
    const p = valider(a, [[1, 2, 3]]);
    expect(p.cartes).toEqual(expect.arrayContaining(["I9", "X2"]));
    expect(p.cartes).not.toContain("X6");
    expect(dialogue(p, "victor")!.accueil.humeur).toBe("d");
    expect(dialogue(p, "victor")!.questions.some((q) => q.presse)).toBe(false);
  });
});
