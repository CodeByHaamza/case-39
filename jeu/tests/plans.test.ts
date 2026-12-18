/** Les plans de la fin : chaque decor se filme, et l'ecran ne clignote jamais. */
import { existsSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { BRUITS } from "../src/ecran/bruits";
import { cadrer, CIBLE_PLACES, DUEL, FACE, filmerFin, LIGNES, RANG } from "../src/ecran/plans";
import type { DecorFin } from "../src/moteur/affaire";
import { AFFAIRES, chargerAffaire, PARTOUT } from "./outils";

const suspects = (numero: number) =>
  chargerAffaire("en", numero)
    .personnages.filter((p) => !p.victime)
    .map((p) => p.id);
const SUSPECTS = suspects(1);
const DECORS: DecorFin[] = ["ruelle", "couloir", "cellule", "cimetiere", "scene", "rue", "pont", "table"];
const image = (src: string) => existsSync(path.join(__dirname, "../public", src));

describe("les plans de la fin", () => {
  const plans = PARTOUT.flatMap(([n, l]) => Object.values(chargerAffaire(l, n).verite.fins).flatMap((f) => f.plans));

  it.each(DECORS)("%s : ses images et ses bruits existent", (decor) => {
    expect(plans.some(([d]) => d === decor)).toBe(true);
    for (const qui of [...SUSPECTS, null]) {
      const p = filmerFin(decor, qui, true);
      expect(image(p.prise.image), p.prise.image).toBe(true);
      if (p.prise.devant) expect(image(p.prise.devant)).toBe(true);
      for (const [, nom] of p.bruits) expect(BRUITS[nom], nom).toBeTypeOf("function");
      // Celui qu'on filme est bien a l'image, et lui seul avec l'inspecteur.
      const la = p.prise.acteurs(0).map((a) => a.qui);
      expect(la.filter((x) => x !== "inspecteur")).toEqual(qui ? [qui] : []);
    }
  });

  it("au plus un eclair par plan, jamais dans la premiere seconde : deux clics ne font pas deux flashs", () => {
    for (const decor of DECORS) {
      const { eclair } = filmerFin(decor, "clara", true);
      if (eclair !== undefined) expect(eclair).toBeGreaterThanOrEqual(1);
    }
  });

  it("l'inspecteur blesse n'est plus debout a cote de lui", () => {
    const la = filmerFin("ruelle", "clara", false).prise.acteurs(0);
    expect(la.map((a) => a.qui)).toEqual(["clara"]);
  });
});

describe("la ligne des suspects", () => {
  it.each(AFFAIRES)("affaire %i : tous y sont, a la meme taille et a la meme hauteur, aucun n'est mis a part", (numero) => {
    expect(Object.keys(LIGNES[numero]).sort()).toEqual(suspects(numero).sort());
    expect(image(RANG(numero, null).image)).toBe(true);
    const a = RANG(numero, null)
      .acteurs(99)
      .filter((x) => x.qui !== "inspecteur");
    expect(new Set(a.map((x) => x.ou[1])).size).toBe(1);
    expect(new Set(a.map((x) => x.nuit ?? 0)).size).toBe(1);
  });

  it.each(AFFAIRES)("affaire %i : le face-a-face se filme au meme endroit, et sans une arme", (numero) => {
    const [qui] = suspects(numero);
    const f = FACE(numero, qui);
    expect(f.image).toBe(RANG(numero, null).image);
    expect(f.acteurs(0).map((a) => [a.qui, a.pose])).toEqual([
      [qui, undefined],
      ["inspecteur", undefined],
    ]);
  });

  it("celui qu'on regarde reste eclaire, les autres s'effacent", () => {
    const a = RANG(1, "sam").acteurs(99);
    const nuit = (q: string) => a.find((x) => x.qui === q)!.nuit ?? 0;
    expect(nuit("sam")).toBe(0);
    expect(nuit("clara")).toBeGreaterThan(0.3);
  });
});

describe("le duel", () => {
  it("les trois cibles sont sur lui, sans se toucher", () => {
    const r = Object.values(CIBLE_PLACES);
    expect(r).toHaveLength(3);
    for (const [i, [x, y, l, h]] of r.entries())
      for (const [x2, y2, l2, h2] of r.slice(i + 1)) expect(x + l <= x2 || x2 + l2 <= x || y + h <= y2 || y2 + h2 <= y).toBe(true);
  });

  it("chaque issue a sa pose", () => {
    const pose = (c: Parameters<typeof DUEL>[1]) =>
      DUEL("clara", c)
        .acteurs(1)
        .find((a) => a.qui === "clara")!.pose;
    expect([pose("attend"), pose("vise"), pose("tete"), pose("main"), pose("jambe")]).toEqual(["debout", "vise", "terre", "main", "genou"]);
  });
});

describe("la camera", () => {
  it("ne montre jamais le bord de l'image", () => {
    expect(cadrer({ x: 192, y: 108, zoom: 1 })).toBe("translate(0%, 0%) scale(1)");
    // Trop a gauche : elle s'arrete au bord.
    expect(cadrer({ x: 0, y: 0, zoom: 2 })).toBe("translate(0%, 0%) scale(2)");
    expect(cadrer({ x: 384, y: 216, zoom: 2 })).toBe("translate(-100%, -100%) scale(2)");
  });
});
