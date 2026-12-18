import { describe, expect, it } from "vitest";
import {
  ActionRefusee,
  jouer,
  nouvellePartie,
  penalites,
  rejouer,
  tailleTrio,
  type Action,
  type CodeRefus,
  type Fil,
  type Partie,
} from "../src/moteur/partie";
import { piecesVisibles } from "../src/moteur/regles";
import { fil, filDuLien, joue, parcourir, toutJouer, valider } from "./jouer";
import { chargerAffaire, LANGUES } from "./outils";

const a = chargerAffaire("en");

/** L'action doit etre refusee avec ce code, sans rien changer. */
function refusee(p: Partie, action: unknown, code: CodeRefus) {
  const avant = structuredClone(p);
  let erreur: unknown;
  try {
    jouer(a, p, action as Action);
  } catch (e) {
    erreur = e;
  }
  expect(erreur).toBeInstanceOf(ActionRefusee);
  expect((erreur as ActionRefusee).code).toBe(code);
  expect(p).toEqual(avant);
}

const proposer = (p: Partie, ...fils: ReturnType<typeof fil>[]) => jouer(a, p, { type: "proposer", fils });

describe("une nouvelle partie", () => {
  it("commence avec le journal, le rapport du medecin et le plan", () => {
    const p = nouvellePartie(a);
    expect(p.cartes).toEqual(["D1", "D2", "D4"]);
    expect(p.valides).toEqual([]);
    expect(p.actions).toEqual([]);
  });
});

describe("fouiller", () => {
  it("fait tomber tout ce que contient le lieu", () => {
    const r = jouer(a, nouvellePartie(a), { type: "fouiller", lieu: "salle" });
    expect(r.retour).toEqual({ type: "fouille", lieu: "salle", nouvelles: ["I1", "I2", "I3", "I12", "D3", "D5", "T9"] });
    expect(r.partie.cartes).toEqual(["D1", "D2", "D4", "I1", "I2", "I3", "I12", "D3", "D5", "T9"]);
  });

  it("une deuxieme fois ne donne rien, et ne s'ecrit pas dans la partie", () => {
    const p = joue(a, nouvellePartie(a), { type: "fouiller", lieu: "salle" });
    const r = jouer(a, p, { type: "fouiller", lieu: "salle" });
    expect(r.retour).toEqual({ type: "fouille", lieu: "salle", nouvelles: [] });
    expect(r.partie).toEqual(p);
  });

  it("ne passe pas la porte fermee de la regie", () => refusee(nouvellePartie(a), { type: "fouiller", lieu: "regie" }, "lieu_ferme"));

  it("ne connait pas la cave", () => refusee(nouvellePartie(a), { type: "fouiller", lieu: "cave" }, "lieu_inconnu"));

  it("ne touche jamais a la partie d'avant", () => {
    const p = nouvellePartie(a);
    const avant = structuredClone(p);
    jouer(a, p, { type: "fouiller", lieu: "salle" });
    expect(p).toEqual(avant);
  });
});

describe("ramasser", () => {
  const ruelle = (rang: number): Action => ({ type: "ramasser", lieu: "ruelle", rang });

  it("donne un seul objet, celui qu'on a choisi", () => {
    const r = jouer(a, nouvellePartie(a), ruelle(1));
    expect(r.retour).toEqual({ type: "fouille", lieu: "ruelle", nouvelles: ["I8"] });
    expect(r.partie.cartes).toEqual(["D1", "D2", "D4", "I8"]);
    expect(r.partie.fouilles).toEqual([]);
  });

  it("le dernier objet vide le lieu", () => {
    const p = joue(a, joue(a, nouvellePartie(a), ruelle(1)), ruelle(0));
    expect(p.cartes).toEqual(["D1", "D2", "D4", "I8", "I7"]);
    expect(p.fouilles).toEqual(["ruelle"]);
  });

  it("deux fois le meme objet ne donne rien, et ne s'ecrit pas dans la partie", () => {
    const p = joue(a, nouvellePartie(a), ruelle(1));
    const r = jouer(a, p, ruelle(1));
    expect(r.retour).toEqual({ type: "fouille", lieu: "ruelle", nouvelles: [] });
    expect(r.partie).toEqual(p);
  });

  it("puis fouiller donne seulement ce qui reste", () => {
    const r = jouer(a, joue(a, nouvellePartie(a), ruelle(1)), { type: "fouiller", lieu: "ruelle" });
    expect(r.retour).toEqual({ type: "fouille", lieu: "ruelle", nouvelles: ["I7"] });
    expect(r.partie.fouilles).toEqual(["ruelle"]);
  });

  it("ne passe pas une porte fermee", () => refusee(nouvellePartie(a), { type: "ramasser", lieu: "regie", rang: 0 }, "lieu_ferme"));
  it("ne connait pas la cave", () => refusee(nouvellePartie(a), { type: "ramasser", lieu: "cave", rang: 0 }, "lieu_inconnu"));
  it.each([2, -1])("ne trouve pas d'objet %d dans la ruelle", (rang) => refusee(nouvellePartie(a), ruelle(rang), "objet_inconnu"));
});

describe("interroger", () => {
  it("donne les declarations du suspect", () => {
    expect(jouer(a, nouvellePartie(a), { type: "interroger", qui: "sam" }).retour).toEqual({
      type: "interrogatoire",
      qui: "sam",
      nouvelles: ["T1", "T2"],
    });
  });

  it("n'interroge ni la victime, ni l'agent Perrin", () => {
    refusee(nouvellePartie(a), { type: "interroger", qui: "arthur" }, "suspect_inconnu");
    refusee(nouvellePartie(a), { type: "interroger", qui: "perrin" }, "suspect_inconnu");
  });
});

describe("proposer un trio", () => {
  const pret = toutJouer(a, nouvellePartie(a));

  it("juste : il tient, et donne ses cartes rouges et ce qu'elles apportent", () => {
    const r = proposer(pret, fil("T2", "D3", "heure"), fil("T3", "I1"), fil("T5", "I5"));
    expect(r.retour).toEqual({ type: "verdict", tient: true, liens: [1, 2, 3], nouvelles: ["X1", "X2", "D10", "X3", "D9"], lieux: [] });
    expect(r.partie.valides).toEqual([1, 2, 3]);
    expect(r.partie.cartes).toEqual(expect.arrayContaining(["X1", "X2", "D10", "X3", "D9"]));
  });

  it("la raison ne decide pas : seule la paire compte", () => {
    const r = proposer(pret, fil("D3", "T2", "objet"), fil("T3", "I1", "heure"), fil("I5", "T5", "objet"));
    expect(r.retour).toMatchObject({ tient: true, liens: [1, 2, 3] });
  });

  it("le lien 4 ouvre la regie", () => {
    const r = proposer(pret, fil("T9", "D2", "heure"), fil("T2", "D3"), fil("T3", "I1"));
    expect(r.retour).toMatchObject({ tient: true, lieux: ["regie"] });
  });

  it("faux : il ne tient pas, ne dit pas lequel, et ne donne rien", () => {
    const r = proposer(pret, fil("T2", "D3"), fil("T3", "I1"), fil("T5", "I3"));
    expect(r.retour).toEqual({ type: "verdict", tient: false, gratuit: true });
    expect(r.partie.cartes).toEqual(pret.cartes);
    expect(r.partie.valides).toEqual([]);
  });

  it("le premier refus est gratuit, le deuxieme coute un point", () => {
    const faux = [fil("T2", "D3"), fil("T3", "I1"), fil("T5", "I3")];
    const un = proposer(pret, ...faux);
    const deux = proposer(un.partie, ...faux);
    expect(deux.retour).toMatchObject({ type: "verdict", tient: false, gratuit: false });
    expect(penalites(deux.partie)).toBe(1);
  });

  it("a partir du deuxieme refus de suite, on dit combien de fils tiennent, jamais lesquels", () => {
    const un = proposer(pret, fil("T2", "D3"), fil("T3", "I1"), fil("T5", "I3")).partie;
    expect(proposer(un, fil("T2", "D3"), fil("T3", "I1"), fil("T5", "I6")).retour).toMatchObject({ tient: false, justes: 2 });
    expect(proposer(un, fil("T2", "I6"), fil("T3", "I6"), fil("T5", "I6")).retour).toMatchObject({ tient: false, justes: 0 });
    // Un trio qui tient remet le compte a zero : le refus suivant ne dit plus rien.
    const tenu = proposer(un, fil("T2", "D3"), fil("T3", "I1"), fil("T5", "I5")).partie;
    expect(proposer(tenu, fil("T7", "I1"), fil("T8", "D4"), fil("T9", "I6")).retour).toEqual({
      type: "verdict",
      tient: false,
      gratuit: false,
    });
  });

  const gratuit = (p: Partie, fils: Fil[], retour: object) => {
    const r = proposer(p, ...fils);
    expect(r.retour).toEqual({ type: "conseil", ...retour });
    expect(r.partie).toBe(p);
  };

  it("deux fils qui prouvent la meme chose : on le dit, et ca ne coute rien", () => {
    gratuit(pret, [fil("T7", "I1"), fil("T7", "I7"), fil("T2", "D3")], { quoi: "meme_lien" });
    // Que le troisieme tienne ou non : la reponse est la meme, elle ne dit rien de lui.
    gratuit(pret, [fil("T7", "I1"), fil("T7", "I7"), fil("T2", "I6")], { quoi: "meme_lien" });
  });

  it("une autre paire qui dit la meme chose vaut le lien", () => {
    expect(proposer(pret, fil("D2", "D1"), fil("T8", "T3"), fil("T3", "I1")).retour).toMatchObject({ tient: true, liens: [4, 8, 2] });
  });

  it("deux cartes qui sont d'accord : on le dit, sans dire lesquelles, et ca ne coute rien", () => {
    gratuit(pret, [fil("T2", "D3"), fil("D2", "I3"), fil("T5", "I5")], { quoi: "accord" });
    // Que les deux autres tiennent ou non : la reponse est la meme.
    gratuit(pret, [fil("T2", "I6"), fil("D2", "I3"), fil("T5", "I6")], { quoi: "accord" });
  });

  it("montre le fil dont le lien est deja prouve : ce n'est plus un secret, et ca ne coute rien", () => {
    const p = toutJouer(a, proposer(pret, fil("T2", "D3"), fil("T3", "I1"), fil("T5", "I5")).partie);
    gratuit(p, [fil("T9", "D2"), fil("D3", "T2"), fil("T7", "I1")], { quoi: "deja", fil: { de: "D3", vers: "T2" } });
    gratuit(p, [fil("T9", "I6"), fil("T2", "X3"), fil("T7", "I6")], { quoi: "deja", fil: { de: "T2", vers: "X3" } });
  });

  it("un temoin qui se reprend contredit ce qu'il disait : ce fil vaut le lien, il ne coute rien", () => {
    const p = toutJouer(a, proposer(pret, fil("T2", "D3"), fil("T3", "I1"), fil("T8", "I7")).partie);
    for (const f of [fil("T2", "X1"), fil("X8", "T8")])
      gratuit(p, [f, fil("T9", "D2"), fil("T5", "I5")], { quoi: "deja", fil: { de: f.de, vers: f.vers } });
  });

  it("refuse une carte que le joueur n'a pas trouvee", () => {
    refusee(nouvellePartie(a), { type: "proposer", fils: [fil("T2", "D3"), fil("T3", "I1"), fil("T5", "I5")] }, "carte_absente");
    refusee(pret, { type: "proposer", fils: [fil("T2", "D3"), fil("T3", "I1"), fil("D11", "D6")] }, "carte_absente");
  });

  it("refuse la meme carte deux fois, la meme paire deux fois, une raison inconnue", () => {
    refusee(pret, { type: "proposer", fils: [fil("T2", "T2"), fil("T3", "I1"), fil("T5", "I5")] }, "meme_carte");
    refusee(pret, { type: "proposer", fils: [fil("T2", "D3"), fil("D3", "T2"), fil("T5", "I5")] }, "fil_en_double");
    refusee(
      pret,
      { type: "proposer", fils: [fil("T2", "D3"), fil("T3", "I1"), { de: "T5", vers: "I5", raison: "couleur" }] },
      "raison_inconnue",
    );
  });

  it("veut trois fils tant que trois liens sont ouverts", () => {
    expect(tailleTrio(a, pret)).toBe(3);
    refusee(pret, { type: "proposer", fils: [fil("T2", "D3"), fil("T3", "I1")] }, "taille_trio");
  });

  it("prend deux fils, puis un, quand il reste moins de trois liens", () => {
    let p = valider(a, [
      [1, 2, 3],
      [6, 7, 8],
    ]);
    p = toutJouer(a, p);
    expect(tailleTrio(a, p)).toBe(2);
    expect(proposer(p, filDuLien(a, p, 4), filDuLien(a, p, 5)).retour).toMatchObject({ tient: true, liens: [4, 5] });
    p = toutJouer(a, valider(a, [[4, 5]], p));
    expect(tailleTrio(a, p)).toBe(1);
    p = valider(a, [[9]], p);
    expect(tailleTrio(a, p)).toBe(0);
    refusee(p, { type: "proposer", fils: [] }, "plus_rien_a_trouver");
  });
});

describe("le cafe", () => {
  const boire = (p: Partie) => jouer(a, p, { type: "boire" });

  it("au depart, sert le lien 4, le plus proche, en commencant par l'indice le plus flou", () => {
    const r = boire(nouvellePartie(a));
    expect(r.retour).toEqual({ type: "cafe", froid: false, lien: 4, rang: 0, reste: 2 });
    expect(a.liens.find((l) => l.n === 4)!.indices[0]).toBe("At 11:10, who was playing?");
  });

  it("reste sur le meme lien, de plus en plus net, puis il est froid", () => {
    let p = boire(nouvellePartie(a)).partie;
    const deux = boire(p);
    expect(deux.retour).toEqual({ type: "cafe", froid: false, lien: 4, rang: 1, reste: 1 });
    p = boire(deux.partie).partie;
    const froid = boire(p);
    expect(froid.retour).toEqual({ type: "cafe", froid: true });
    expect(froid.partie).toEqual(p);
    expect(penalites(p)).toBe(3);
  });

  it("change de lien quand le sien est trouve", () => {
    let p = boire(nouvellePartie(a)).partie;
    p = toutJouer(a, valider(a, [[1, 2, 4]], p));
    expect(boire(p).retour).toEqual({ type: "cafe", froid: false, lien: 3, rang: 0, reste: 1 });
  });

  it("n'aide pas sur un fil deja tendu : il passe au suivant", () => {
    const depart = toutJouer(a, nouvellePartie(a));
    const servi = (p: Partie, tendus?: { de: string; vers: string }[]) => {
      const r = jouer(a, p, { type: "boire", ...(tendus && { tendus }) }).retour;
      return r.type === "cafe" && !r.froid ? [r.lien, r.rang] : null;
    };
    const premier = servi(depart)![0];
    const tendu = filDuLien(a, depart, premier);
    expect(servi(depart, [tendu])![0]).not.toBe(premier);
    // Tire dans l'autre sens, c'est le meme fil.
    expect(servi(depart, [{ de: tendu.vers, vers: tendu.de }])![0]).not.toBe(premier);
    // Meme s'il aidait deja dessus : la gorgee suivante ne le repete pas.
    const apres = joue(a, depart, { type: "boire" });
    expect(servi(apres, [tendu])).not.toEqual([premier, 1]);
    // Un fil faux ne change rien.
    expect(servi(depart, [{ de: "D1", vers: "D2" }])).toEqual(servi(depart));
  });

  it("garde les fils tendus dans le journal, pour se rejouer pareil", () => {
    const depart = toutJouer(a, nouvellePartie(a));
    const tendu = filDuLien(a, depart, 1);
    const p = joue(a, depart, { type: "boire", tendus: [{ de: tendu.de, vers: tendu.vers }] });
    expect(p.actions.at(-1)).toEqual({ type: "boire", tendus: [{ de: tendu.de, vers: tendu.vers }] });
    expect(rejouer(a, p.actions)).toEqual(p);
  });

  it("refuse des fils tendus impossibles", () => {
    const p = nouvellePartie(a);
    refusee(p, { type: "boire", tendus: [{ de: "D1", vers: "I12" }] }, "carte_absente");
    refusee(p, { type: "boire", tendus: Array(4).fill({ de: "D1", vers: "D2" }) }, "taille_trio");
    refusee(p, { type: "boire", tendus: "D1" } as never, "action_inconnue");
  });

  it("ne sert plus rien quand tout est trouve", () => {
    refusee(valider(a, [[1, 2, 3], [6, 7, 8], [4, 5], [9]]), { type: "boire" }, "plus_rien_a_trouver");
  });
});

describe("toutes les parties possibles", () => {
  it("finissent avec les neuf liens, sans jamais donner une carte trop tot", () => {
    const visibles = (p: Partie) => piecesVisibles(a, new Set(p.valides));
    const etats = parcourir(a, (p) => {
      for (const c of p.cartes) expect(visibles(p).has(c), c).toBe(true);
      const tient = (c: string) => p.cartes.includes(c);
      if (!p.valides.includes(4)) for (const c of ["I10", "I11", "D11", "D12"]) expect(tient(c), c).toBe(false);
      if (tient("D9")) expect(tient("X3")).toBe(true);
      if (tient("D10")) expect(tient("X2")).toBe(true);
      for (const l of a.liens) if (tient(l.donne)) expect(p.valides).toContain(l.n);
      if (tailleTrio(a, p) === 0) expect([...p.valides].sort((x, y) => x - y)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    });
    expect(etats).toBe(60);
  });
});

describe("rejouer", () => {
  const partie = () => {
    let p = joue(a, nouvellePartie(a), { type: "boire" });
    p = toutJouer(a, p);
    p = proposer(p, fil("T2", "D3"), fil("T3", "I1"), fil("T5", "I3")).partie;
    return valider(a, [[1, 2, 3]], p);
  };

  it("redonne exactement la meme partie", () => {
    const p = partie();
    expect(rejouer(a, p.actions)).toEqual(p);
  });

  it.each(LANGUES)("donne la meme partie en %s : elle ne contient que des numeros", (langue) => {
    const p = partie();
    expect(rejouer(chargerAffaire(langue), p.actions)).toEqual(p);
  });

  it.each([
    [[{ type: "voler" }], "action_inconnue"],
    [[null], "action_inconnue"],
    [[{ type: "proposer" }], "action_inconnue"],
    [[{ type: "proposer", fils: [{ de: "T2" }] }], "action_inconnue"],
    [[{ type: "fouiller", lieu: 3 }], "action_inconnue"],
    [[{ type: "ramasser", lieu: "ruelle" }], "action_inconnue"],
    [[{ type: "ramasser", lieu: "ruelle", rang: 0.5 }], "action_inconnue"],
    [[{ type: "ramasser", lieu: "ruelle", rang: "0" }], "action_inconnue"],
    [[{ type: "proposer", fils: [fil("T2", "D3"), fil("T3", "I1"), fil("T5", "I5")] }], "carte_absente"],
  ])("refuse un journal trafique : %j", (actions, code) => {
    let erreur: unknown;
    try {
      rejouer(a, actions as Action[]);
    } catch (e) {
      erreur = e;
    }
    expect(erreur).toBeInstanceOf(ActionRefusee);
    expect((erreur as ActionRefusee).code).toBe(code);
  });
});
