/** Ce qui vit dans un decor : les etoiles, les regards, le miroir, et la loupe. */
import { describe, expect, it } from "vitest";
import { DECORS, type Point } from "../src/ecran/decors";
import { brille, reflet, regard, voile } from "../src/ecran/vivant";
import { echelle } from "../src/ecran/marche";

describe("l'etoile d'un indice", () => {
  const TOUR = Array.from({ length: 1200 }, (_, i) => i / 60);

  it("luit de temps en temps : on peut la voir sans la loupe, mais il faut regarder", () => {
    for (let n = 0; n < 7; n++) {
      const part = TOUR.filter((t) => brille(n, t)).length / TOUR.length;
      expect(part, String(n)).toBeGreaterThan(0.1);
      expect(part, String(n)).toBeLessThan(0.35);
    }
  });

  it("ne clignote pas : une lueur dure, et jamais plus d'une fois par seconde", () => {
    for (let n = 0; n < 7; n++) {
      const allumages = TOUR.filter((t, i) => i > 0 && brille(n, t) && !brille(n, TOUR[i - 1])).length;
      expect(allumages).toBeLessThanOrEqual(TOUR.at(-1)! / 3);
    }
  });

  it("ne luit pas en meme temps que toutes les autres", () => {
    for (const t of TOUR) expect([0, 1, 2, 3, 4, 5, 6].filter((n) => brille(n, t)).length).toBeLessThan(5);
  });
});

describe("le regard d'un suspect", () => {
  it("suit l'inspecteur quand il est pres, et reprend sa place quand il s'eloigne", () => {
    const sam: Point = [100, 170];
    expect(regard(sam, [130, 180], -1)).toBe(1);
    expect(regard(sam, [70, 180], 1)).toBe(-1);
    expect(regard(sam, [300, 180], -1)).toBe(-1);
    expect(regard(sam, [300, 180], 1)).toBe(1);
  });

  it("ne change pas d'avis a chaque pixel quand l'inspecteur est juste devant", () => {
    const sam: Point = [100, 170];
    for (const x of [97, 99, 100, 101, 103]) expect(regard(sam, [x, 180], -1)).toBe(-1);
  });
});

describe("le miroir de la loge", () => {
  const loge = DECORS.loge;
  const { mur } = loge.miroir!;

  it("montre l'inspecteur a sa taille s'il touche le mur, et plus loin s'il recule", () => {
    const [x, y] = reflet(loge, mur, [160, mur]);
    expect(x).toBeCloseTo(160);
    expect(y).toBeCloseTo(mur);
    const [pres, loin] = [reflet(loge, mur, [160, 172]), reflet(loge, mur, [160, 205])];
    expect(echelle(loge, loin[1])).toBeLessThan(echelle(loge, pres[1]));
    expect(echelle(loge, pres[1])).toBeLessThan(echelle(loge, mur));
  });

  it("le voit vraiment, la ou il s'arrete devant la coiffeuse", () => {
    const pied = loge.objets.find((o) => o.cle === "miroir")!.pied;
    const [x, y] = reflet(loge, mur, pied);
    const [mx, my, ml, mh] = loge.miroir!.zone;
    const tete = y - 88 * echelle(loge, y);
    expect(x > mx && x < mx + ml).toBe(true);
    expect(tete > my && tete < my + mh).toBe(true);
  });
});

describe("la loupe", () => {
  it("assombrit en douceur, et jamais d'un coup", () => {
    let v = 0;
    const vus = [v];
    for (let i = 0; i < 60; i++) vus.push((v = voile(v, true, 1 / 60)));
    expect(v).toBe(1);
    vus.slice(1).forEach((x, i) => expect(x - vus[i]).toBeLessThan(0.15));
    for (let i = 0; i < 60; i++) v = voile(v, false, 1 / 60);
    expect(v).toBe(0);
  });

  it("change d'un coup si le joueur ne veut pas de mouvement", () => {
    expect(voile(0, true, Infinity)).toBe(1);
    expect(voile(1, false, Infinity)).toBe(0);
  });
});
