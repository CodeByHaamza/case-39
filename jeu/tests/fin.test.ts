import { describe, expect, it } from "vitest";
import type { Accusation } from "../src/moteur/partie";
import { ActionRefusee, jouer, nouvellePartie, rejouer, type Partie } from "../src/moteur/partie";
import { vue } from "../src/moteur/vue";
import { fil, joue, toutJouer, valider } from "./jouer";
import { chargerAffaire, LANGUES, PARTOUT } from "./outils";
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
      // Sa derniere phrase est calme : rien ne dit qu'il va degainer.
      ["lui", "a", undefined],
    ]);
    expect(scene.at(-2)!.texte).toBe(a.verite.confrontation.coupable.aveu[0]);
    expect(scene.at(-1)!.texte).toBe(a.verite.duel.annonce[0]);
    // Il reste le duel : l'epilogue en depend, donc il n'est pas encore la.
    expect(conclusion).toEqual([]);
  });

  it("une piece fausse ne l'emeut pas, et il le dit a la fin", () => {
    const t = textes(accuser(complete, { mobile: "I1" }));
    expect(t).toContain(a.verite.confrontation.coupable.mobile.faux[0]);
    expect(t).not.toContain(a.verite.confrontation.coupable.mobile.juste[0]);
    expect(t.at(-2)).toBe(a.verite.confrontation.coupable.doute[0]);
  });

  it.each(["clara", "victor", "sam"])("contre %s : un dementi, et la fin ratee", (qui) => {
    const f = fin(accuser(complete, { qui }));
    expect(f.juste).toBe(false);
    expect(f.scene.map((l) => l.texte)).toEqual([a.verite.confrontation.ouverture, a.verite.confrontation.dementis[qui][0]]);
    // Un innocent va en prison : on l'apprend ici, et il n'y a pas de duel.
    expect(f.conclusion).toEqual(a.verite.fins[qui].epilogue);
    expect(f.plans).toEqual(a.verite.fins[qui].plans.map(([decor, qui, texte]) => ({ decor, qui, texte })));
    expect(f.duel).toBeUndefined();
    expect(refus(accuser(complete, { qui }), { type: "degainer", cible: "tete" })).toBe("partie_close");
  });
});

describe("le duel", () => {
  const p = accuser(complete);

  it("attend le joueur : ni l'issue, ni les autres fins ne sont dans la vue", () => {
    const f = fin(p);
    expect(f.duel).toEqual({ genre: "duel", geste: a.verite.duel.geste });
    expect(f.plans).toEqual([]);
    const json = JSON.stringify(f);
    for (const { plans, epilogue } of Object.values(a.verite.fins))
      for (const t of [...plans.map(([, , x]) => x), ...epilogue]) expect(json.includes(t), t).toBe(false);
  });

  it.each(["tete", "main", "jambe", "tard"] as const)("%s : son plan, son epilogue, et rien des autres", (cible) => {
    const q = joue(a, p, { type: "degainer", cible });
    const f = fin(q);
    expect(f.duel).toEqual({ genre: "duel", geste: a.verite.duel.geste, cible, apres: a.verite.duel.apres[cible] });
    expect(f.conclusion).toEqual(a.verite.fins[cible].epilogue);
    expect(f.plans.map((x) => x.texte)).toEqual(a.verite.fins[cible].plans.map(([, , t]) => t));
    // La note ne juge que l'enquete, pas le tireur.
    expect(f.total).toBe(fin(p).total);
    expect(vue(a, rejouer(a, q.actions))).toEqual(vue(a, q));
  });

  it("se joue apres l'accusation, et sur une vraie cible", () => {
    expect(refus(complete, { type: "degainer", cible: "main" })).toBe("pas_de_duel");
    expect(refus(p, { type: "degainer", cible: "pied" })).toBe("action_inconnue");
  });

  it("se rejoue : c'est la derniere fois qui compte, et la sauvegarde ne grossit pas", () => {
    const q = joue(a, p, { type: "degainer", cible: "jambe" });
    const r = joue(a, joue(a, q, { type: "degainer", cible: "tete" }), { type: "degainer", cible: "tard" });
    expect(fin(r).duel!.apres).toBe(a.verite.duel.apres.tard);
    expect(fin(r).conclusion).toEqual(a.verite.fins.tard.epilogue);
    expect(fin(r).total).toBe(fin(q).total);
    expect(r.actions).toHaveLength(q.actions.length);
    expect(vue(a, rejouer(a, r.actions))).toEqual(vue(a, r));
    // Rien d'autre ne se rejoue : l'accusation est dite.
    expect(refus(r, { type: "accuser", ...JUSTE })).toBe("partie_close");
  });

  it.each(PARTOUT)("a les memes plans et les memes fins dans l'affaire %i en %s qu'en anglais", (numero, l) => {
    const [x, y] = [chargerAffaire("en", numero).verite.fins, chargerAffaire(l, numero).verite.fins];
    expect(Object.keys(x)).toEqual(Object.keys(y));
    for (const k of Object.keys(x)) {
      expect(x[k].plans.map(([d, q]) => [d, q])).toEqual(y[k].plans.map(([d, q]) => [d, q]));
      expect(x[k].epilogue.length).toBe(y[k].epilogue.length);
    }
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
