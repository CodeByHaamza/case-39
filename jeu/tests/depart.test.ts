import { describe, expect, it } from "vitest";
import { nouvellePartie } from "../src/moteur/partie";
import { vue } from "../src/moteur/vue";
import { attenteDepart, commencee, noeud, noeudsDepart, place, placeLibre, visagesFin } from "../src/ecran/depart";
import { fil, filDuLien, joue, toutJouer, valider } from "./jouer";
import { chargerAffaire } from "./outils";

const a = chargerAffaire("en");

describe("le tableau repris du navigateur", () => {
  it("garde les cartes placees que le joueur tient, a leur place", () => {
    const v = vue(a, nouvellePartie(a));
    const n = noeudsDepart(v, { D2: { x: 7, y: 9 }, I1: { x: 1, y: 1 } });
    expect(n.map((x) => [x.id, x.position])).toEqual([["D2", { x: 7, y: 9 }]]);
  });

  it("repunaise les cartes d'un fil valide, meme sans place connue", () => {
    const v = vue(a, valider(a, [[1, 2, 4]]));
    const ids = noeudsDepart(v, {}).map((x) => x.id);
    for (const f of v.fils) expect(ids).toEqual(expect.arrayContaining([f.de, f.vers]));
  });
});

describe("les fils en attente repris du navigateur", () => {
  const p = toutJouer(a, nouvellePartie(a));
  const v = vue(a, p);
  const bon = filDuLien(a, p, 1);

  it("garde un fil entre deux cartes tenues", () => {
    expect(attenteDepart(v, [bon])).toEqual([bon]);
  });

  it("jette ce qui ne tient plus : carte absente, meme carte, raison inconnue, doublon, n'importe quoi", () => {
    const sale = [
      fil("D1", "ZZ"),
      fil("D1", "D1"),
      { ...bon, raison: "humeur" },
      { de: bon.vers, vers: bon.de, raison: "heure" },
      42,
      null,
    ];
    expect(attenteDepart(v, [bon, ...sale])).toEqual([bon]);
    expect(attenteDepart(v, "pas un tableau")).toEqual([]);
  });

  it("jette un fil deja valide, et n'en garde pas plus que le trio", () => {
    const apres = valider(a, [[1, 2, 4]]);
    const va = vue(a, apres);
    expect(attenteDepart(va, [va.fils[0]])).toEqual([]);
    const beaucoup = va.cartes.slice(0, 5).map((c, i) => fil(c.id, va.cartes[i + 5].id));
    expect(attenteDepart(va, beaucoup).length).toBe(va.tailleTrio);
  });
});

describe("la place d'une nouvelle carte", () => {
  it("prend la premiere case libre, pas une case deja occupee", () => {
    const n = [noeud("A", place(0)), noeud("C", place(2))];
    expect(placeLibre(n)).toEqual(place(1));
  });

  it("tient compte d'une carte deplacee pres d'une case", () => {
    const n = [noeud("A", { x: place(0).x + 20, y: place(0).y - 10 })];
    expect(placeLibre(n)).toEqual(place(1));
  });

  it("ne pose pas une carte par-dessus une autre, lachee entre deux cases", () => {
    const entre = { x: (place(1).x + place(2).x) / 2, y: place(1).y + 40 };
    expect(placeLibre([noeud("A", entre)])).toEqual(place(0));
    expect(placeLibre([noeud("A", place(0)), noeud("B", entre)])).toEqual(place(3));
  });

  it("repunaise les cartes d'un fil valide sans les poser sur une carte deja placee", () => {
    const v = vue(a, valider(a, [[1, 2, 4]]));
    const n = noeudsDepart(v, { D1: place(1) });
    const positions = n.map((x) => `${x.position.x},${x.position.y}`);
    expect(new Set(positions).size).toBe(positions.length);
  });
});

describe("les visages de la fin", () => {
  const p = joue(a, toutJouer(a, valider(a, [[1, 2, 3]])), { type: "accuser", qui: "sam", arme: "D2", ruse: "X1", mobile: "D6" });

  it("n'apparaissent qu'une fois l'affaire close", () => {
    expect(visagesFin(vue(a, nouvellePartie(a)), [])).toEqual([]);
  });

  it("relient la victime au vrai coupable, au-dessus de toutes les cartes", () => {
    const cartes = [noeud("D1", { x: 300, y: -500 }), noeud("D2", { x: -80, y: 60 })];
    const v = visagesFin(vue(a, p), cartes);
    expect(v.map((x) => x.data)).toEqual([
      { qui: "arthur", nom: "Arthur Vance" },
      { qui: "miles", nom: "Miles K." },
    ]);
    for (const x of v) expect(x.position.y + x.height!).toBeLessThan(-500);
  });
});

describe("une enquete commencee", () => {
  it("l'est des la premiere fouille ou le premier suspect, pas avant", () => {
    const p = nouvellePartie(a);
    expect(commencee(vue(a, p))).toBe(false);
    expect(commencee(vue(a, joue(a, p, { type: "fouiller", lieu: "salle" })))).toBe(true);
    expect(commencee(vue(a, joue(a, p, { type: "interroger", qui: "sam" })))).toBe(true);
    expect(commencee(vue(a, joue(a, p, { type: "ramasser", lieu: "ruelle", rang: 0 })))).toBe(true);
  });
});
