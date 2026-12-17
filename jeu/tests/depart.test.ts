import { describe, expect, it } from "vitest";
import { nouvellePartie } from "../src/moteur/partie";
import { vue } from "../src/moteur/vue";
import { attenteDepart, noeudsDepart } from "../src/ecran/depart";
import { fil, filDuLien, toutJouer, valider } from "./jouer";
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
