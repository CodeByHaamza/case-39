/** Le cube du tiroir : des coups, un melange, et savoir quand il est fini. */
import { describe, expect, it } from "vitest";
import {
  ajouter,
  coupAuDoigt,
  enCoups,
  FACES,
  faceVers,
  lettre,
  melanger,
  rejouer,
  resolu,
  retour,
  tournerVue,
  type Coup,
} from "../src/ecran/quarts";

const TOUS: Coup[] = ([0, 1, 2] as const).flatMap((axe) =>
  ([-1, 0, 1] as const).flatMap((couche) => ([-1, 1] as const).map((sens) => ({ axe, couche, sens }))),
);
const ecrire = (...c: Coup[]) => c.map(lettre).join("");

describe("le cube", () => {
  it("est neuf sans aucun coup : vingt-sept petits cubes, chacun chez lui", () => {
    const c = rejouer("");
    expect(c).toHaveLength(27);
    expect(resolu(c)).toBe(true);
  });

  it("chaque coup le derange, et le coup inverse le remet", () => {
    for (const c of TOUS) {
      // Une tranche du milieu ou une face : dans les deux cas, les couleurs ne sont plus d'accord.
      expect(resolu(rejouer(ecrire(c))), JSON.stringify(c)).toBe(false);
      expect(resolu(rejouer(ecrire(c, { ...c, sens: -c.sens as 1 | -1 })))).toBe(true);
      expect(resolu(rejouer(ecrire(c, c, c, c)))).toBe(true);
    }
  });

  it("tourne comme un vrai : droite, haut, droite inverse, haut inverse, six fois de suite, ramene au depart", () => {
    const [d, h] = [FACES.droite, FACES.haut];
    const tour = ecrire(d, h, { ...d, sens: -d.sens as 1 | -1 }, { ...h, sens: -h.sens as 1 | -1 });
    for (let n = 1; n < 6; n++) expect(resolu(rejouer(tour.repeat(n)))).toBe(false);
    expect(resolu(rejouer(tour.repeat(6)))).toBe(true);
  });

  it("entier tourne d'un bloc, il est toujours fini : c'est le cube qu'on regarde autrement", () => {
    expect(resolu(rejouer(ecrire(...([-1, 0, 1] as const).map((couche) => ({ axe: 1 as const, couche, sens: 1 as const })))))).toBe(true);
  });

  it("oublie un coup qu'on defait aussitot, et garde les autres", () => {
    const [c, inverse] = [FACES.haut, { ...FACES.haut, sens: -FACES.haut.sens as 1 | -1 }];
    expect(ajouter(ecrire(FACES.droite, c), inverse)).toBe(ecrire(FACES.droite));
    expect(ajouter(ecrire(FACES.droite), c)).toBe(ecrire(FACES.droite, c));
  });

  it("melange vraiment, et se range dans le navigateur sans jamais s'abimer", () => {
    let n = 0;
    const m = melanger(() => (n = (n * 16807 + 11) % 2147483647) / 2147483647);
    expect(m).toHaveLength(22);
    expect(resolu(rejouer(m))).toBe(false);
    expect(enCoups(m)).toBe(m);
    // Ce qui vient du navigateur a pu etre touche.
    for (const x of [null, 3, {}, "zz!", "a".repeat(9000)]) expect(() => rejouer(enCoups(x))).not.toThrow();
    expect(enCoups("a!z")).toBe("a");
    expect(enCoups(null)).toBe("");
  });
});

describe("defaire un tour", () => {
  it("rembobine le melange, coup par coup, jusqu'au cube neuf", () => {
    let graine = 39;
    let coups = melanger(() => (graine = (graine * 16807 + 11) % 2147483647) / 2147483647);
    const n = coups.length;
    expect(n).toBeGreaterThan(10);
    for (let i = n; i > 0; i--) {
      expect(resolu(rejouer(coups))).toBe(false);
      coups = ajouter(coups, retour(coups)!);
      expect(coups.length).toBeLessThan(i);
    }
    expect(resolu(rejouer(coups))).toBe(true);
    expect(retour(coups)).toBeNull();
  });
});

describe("tourner au doigt", () => {
  const vue = { x: 0, y: 0 };

  it("suit le doigt : vers la droite sur le devant, la rangee part vers la droite", () => {
    const c = coupAuDoigt([0, -1, 1], [0, 0, 1], [40, 3], vue);
    expect(c).toMatchObject({ axe: 1, couche: -1 });
    // Le petit cube du devant part vers la droite.
    const apres = rejouer(lettre(c)).find(({ chez }) => chez.join() === "0,-1,1")!;
    expect(apres.p).toEqual([1, -1, 0]);
  });

  it("vers le bas, c'est la colonne qui descend", () => {
    const c = coupAuDoigt([1, 0, 1], [0, 0, 1], [-2, 40], vue);
    expect(c).toMatchObject({ axe: 0, couche: 1 });
    expect(rejouer(lettre(c)).find(({ chez }) => chez.join() === "1,0,1")!.p).toEqual([1, 1, 0]);
  });

  it("les boutons suivent ce qu'on a sous les yeux, pas le cube", () => {
    expect(faceVers("devant", vue)).toEqual(FACES.devant);
    expect(faceVers("droite", vue)).toEqual(FACES.droite);
    // On l'a tourne d'un quart de tour : ce qui etait a droite est devant.
    const tournee = tournerVue(vue, [-150, 0]);
    expect(
      new Set((["haut", "bas", "gauche", "droite", "devant", "derriere"] as const).map((f) => lettre(faceVers(f, tournee)))).size,
    ).toBe(6);
    expect(faceVers("haut", tournee)).toEqual(FACES.haut);
  });
});
