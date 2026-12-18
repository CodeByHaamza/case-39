/** La poursuite : qui passe, qui cogne, et comment ca finit. */
import { describe, expect, it } from "vitest";
import { CHOCS, COURSE, DEPART, FIN, issue, jusqua, meneur, tourner, VOIES, type Etat } from "../src/ecran/course";

const libres = (n: number) => Array.from({ length: VOIES }, (_, v) => v).filter((v) => !COURSE[n].prises.includes(v));
/** Roule jusqu'au bout, en se mettant dans cette voie avant chaque vague. */
function rouler(voie: (n: number) => number): Etat {
  let e: Etat = DEPART;
  for (const [n, { quand }] of COURSE.entries()) e = jusqua({ ...e, voie: voie(n) }, quand + 0.01);
  return e;
}

describe("la poursuite", () => {
  it("laisse toujours une voie libre, et le temps d'y aller", () => {
    for (const [n, { quand }] of COURSE.entries()) {
      expect(libres(n).length, `vague ${n}`).toBeGreaterThan(0);
      expect(quand - (COURSE[n - 1]?.quand ?? 0)).toBeGreaterThanOrEqual(n ? 1.2 : 2.5);
    }
  });

  it("aucune voie n'est tranquille : qui ne bouge pas perd", () => {
    for (let v = 0; v < VOIES; v++) expect(issue(rouler(() => v)), `voie ${v}`).toBe("perdu");
  });

  it("qui evite tout rattrape, meme avec deux bosses", () => {
    const parfait = rouler((n) => libres(n)[0]);
    expect(parfait.chocs).toBe(0);
    expect(issue(parfait)).toBe("rattrape");
    const cabosse = rouler((n) => (n < CHOCS - 1 ? COURSE[n].prises[0] : libres(n)[0]));
    expect(cabosse.chocs).toBe(CHOCS - 1);
    expect(issue(cabosse)).toBe("rattrape");
  });

  it("s'arrete au dernier choc : la suite ne compte plus", () => {
    const e = rouler((n) => COURSE[n].prises[0]);
    expect(e.chocs).toBe(CHOCS);
    expect(e.n).toBe(CHOCS);
    expect(issue(DEPART)).toBeNull();
    expect(FIN).toBeGreaterThan(COURSE.at(-1)!.quand);
  });

  it("le volant ne sort pas de la route", () => {
    const [gauche, droite] = [tourner(tourner(DEPART, -1), -1), tourner(tourner(DEPART, 1), 1)];
    expect([gauche.voie, droite.voie]).toEqual([0, VOIES - 1]);
  });

  it("le taxi de devant passe toujours par une voie libre : le suivre des yeux aide", () => {
    for (const n of COURSE.keys()) expect(libres(n)).toContain(meneur(n));
  });
});
