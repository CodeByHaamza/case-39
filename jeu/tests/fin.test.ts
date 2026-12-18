import { describe, expect, it } from "vitest";
import type { Accusation } from "../src/moteur/partie";
import { ActionRefusee, jouer, nouvellePartie, rejouer, type Partie } from "../src/moteur/partie";
import { vue } from "../src/moteur/vue";
import { fil, joue, toutJouer, valider } from "./jouer";
import { chargerAffaire, LANGUES } from "./outils";
import { secrets } from "./secrets";

const a = chargerAffaire("en");
/** Tout trouve : les neuf liens, les 42 cartes. */
const complete = toutJouer(
  a,
  valider(a, [
    [1, 2, 3],
    [4, 7, 8],
    [5, 6, 9],
  ]),
);
const JUSTE: Accusation = { qui: "miles", arme: "I3", ruse: "I10", mobile: "D11" };
const accuser = (p: Partie, change: Partial<Accusation> = {}) => joue(a, p, { type: "accuser", ...JUSTE, ...change });
const fin = (p: Partie) => vue(a, p).fin!;
const refus = (p: Partie, action: unknown) => {
  try {
    jouer(a, p, action as never);
  } catch (e) {
    return e instanceof ActionRefusee ? e.code : e;
  }
  return "accepte";
};

describe("accuser", () => {
  it("refuse un inconnu, la victime, ou une piece que le joueur ne tient pas", () => {
    const debut = nouvellePartie(a);
    expect(refus(complete, { type: "accuser", ...JUSTE, qui: "perrin" })).toBe("suspect_inconnu");
    expect(refus(complete, { type: "accuser", ...JUSTE, qui: "arthur" })).toBe("suspect_inconnu");
    expect(refus(debut, { type: "accuser", qui: "miles", arme: "D2", ruse: "D1", mobile: "D11" })).toBe("carte_absente");
    expect(refus(complete, { type: "accuser", qui: "miles", arme: "I3", ruse: "I10" })).toBe("action_inconnue");
  });

  it("ferme l'affaire : plus aucune action, pas meme une autre accusation", () => {
    const p = accuser(complete);
    for (const action of [
      { type: "accuser", ...JUSTE, qui: "sam" },
      { type: "fouiller", lieu: "salle" },
      { type: "interroger", qui: "sam" },
      { type: "boire" },
      { type: "proposer", fils: [fil("T2", "D3")] },
    ])
      expect(refus(p, action), action.type).toBe("partie_close");
  });

  it("se rejoue depuis le journal", () => {
    const p = accuser(complete);
    expect(vue(a, rejouer(a, p.actions))).toEqual(vue(a, p));
  });

  it("est possible avant d'avoir tout trouve", () => {
    const p = accuser(valider(a, [[1, 2, 3]]), { ruse: "X1", mobile: "D6" });
    expect(fin(p).total).toBe(12);
  });
});

describe("la note", () => {
  it("donne 12 sur 12 et le plus haut grade quand tout est juste", () => {
    const f = fin(accuser(complete));
    expect(f.postes.map((x) => [x.titre, x.juste, x.points, x.max])).toEqual([
      ["Who", true, 4, 4],
      ["The weapon", true, 2, 2],
      ["The trick", true, 3, 3],
      ["The motive", true, 3, 3],
    ]);
    expect([f.penalites, f.total, f.max, f.grade]).toEqual([0, 12, 12, "Captain"]);
  });

  it.each([
    ["I3", "I10", "D11", 12],
    ["D2", "I11", "D6", 12],
    ["D2", "X5", "X9", 12],
    ["D2", "I4", "X9", 12],
    ["I1", "I10", "D11", 10],
    ["I3", "I1", "D11", 9],
    ["I3", "I10", "I1", 9],
    ["I10", "I3", "D11", 7],
  ])("avec %s, %s et %s contre Miles : %i", (arme, ruse, mobile, total) => {
    expect(fin(accuser(complete, { arme, ruse, mobile })).total).toBe(total);
  });

  it("compte les pieces justes meme contre la mauvaise personne", () => {
    expect(fin(accuser(complete, { qui: "victor" })).total).toBe(8);
  });

  it("retire une gorgee et chaque trio refuse apres le premier", () => {
    let p = toutJouer(a, nouvellePartie(a));
    const faux = [fil("T2", "I1"), fil("T3", "D3"), fil("T5", "D4")];
    for (let i = 0; i < 3; i++) p = joue(a, p, { type: "proposer", fils: faux });
    p = joue(a, p, { type: "boire" });
    const f = fin(accuser(p, { ruse: "I4", mobile: "D6" }));
    expect([f.penalites, f.total, f.grade]).toEqual([3, 9, "Lieutenant"]);
  });

  it("ne descend jamais sous zero", () => {
    let p = toutJouer(a, nouvellePartie(a));
    for (let i = 0; i < 4; i++) p = joue(a, p, { type: "proposer", fils: [fil("T2", "I1"), fil("T3", "D3"), fil("T5", "D4")] });
    const f = fin(accuser(p, { qui: "sam", arme: "I1", ruse: "I5", mobile: "D4" }));
    expect([f.penalites, f.total, f.grade]).toEqual([3, 0, "At least the coffee was good"]);
  });
});

describe("la scene", () => {
  const textes = (p: Partie) => fin(p).scene.map((l) => l.texte);

  it("contre Miles : il repond a chaque piece, et son visage change", () => {
    const { scene, juste, conclusion } = fin(accuser(complete));
    expect(juste).toBe(true);
    expect(scene.map((l) => [l.qui, l.humeur, l.piece])).toEqual([
      ["moi", "a", undefined],
      ["lui", "a", undefined],
      ["moi", "a", "I3"],
      ["lui", "a", undefined],
      ["moi", "a", "I10"],
      ["lui", "b", undefined],
      ["moi", "a", "D11"],
      ["lui", "d", undefined],
      ["lui", "b", undefined],
    ]);
    expect(scene.at(-1)!.texte).toBe("You listened. You're the first.");
    expect(conclusion).toEqual(a.verite.epilogue);
  });

  it("une piece fausse ne l'emeut pas, et il le dit a la fin", () => {
    const t = textes(accuser(complete, { mobile: "I1" }));
    expect(t).toContain("Why would I? He was my friend, Inspector. He owed me everything.");
    expect(t).not.toContain("They stood up every night. Every night, for three years. And I was the one who closed the piano.");
    expect(t.at(-1)).toBe("You don't have it all, Inspector. But you knocked on the right door.");
  });

  it.each(["clara", "victor", "sam"])("contre %s : un dementi, et la fin ratee", (qui) => {
    const f = fin(accuser(complete, { qui }));
    expect(f.juste).toBe(false);
    expect(f.scene.map((l) => l.texte)).toEqual([a.verite.confrontation.ouverture, a.verite.confrontation.dementis[qui][0]]);
    expect(f.conclusion).toEqual([a.verite.rate]);
  });
});

describe("ce qui reste secret", () => {
  it("rien de la fin avant l'accusation, meme quand tout est trouve", () => {
    const v = vue(a, complete);
    expect(v.fini).toBe(true);
    expect(v.fin).toBeUndefined();
    const json = JSON.stringify(v);
    for (const s of secrets(a, complete)) expect(json.includes(s), s).toBe(false);
    expect(json).not.toContain("coupable");
  });

  it("le defi au lecteur n'arrive que quand tout est trouve", () => {
    expect(vue(a, nouvellePartie(a)).accusation.defi).toBeUndefined();
    expect(vue(a, complete).accusation.defi).toEqual(a.accusation.defi);
  });

  it.each(LANGUES)("apres, la verite entiere (%s)", (langue) => {
    const b = chargerAffaire(langue);
    const f = vue(b, rejouer(b, accuser(complete).actions)).fin!;
    expect(f.verite).toEqual({
      coupable: "miles",
      resume: b.verite.resume,
      chronologie: b.verite.chronologie,
      pourquoiPas: b.verite.pourquoi_pas,
    });
    expect(f.postes[1].attendu).toBe(b.bareme[1][1]);
  });
});
