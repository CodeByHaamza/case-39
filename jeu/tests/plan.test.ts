import { describe, expect, it } from "vitest";
import { gouttes, HAUT, LARGE } from "../src/ecran/gouttes";
import { ouEst } from "../src/ecran/decors";
import { CARTES, dans } from "../src/ecran/zones";
import { chargerAffaire, LANGUES } from "./outils";

const CLUB = CARTES[1];

describe("les suspects sur le plan", () => {
  it.each(LANGUES)("chacun est quelque part, dans un lieu ouvert de l'affaire (%s)", (langue) => {
    const a = chargerAffaire(langue);
    for (const p of a.personnages.filter((x) => !x.victime)) {
      const lieu = a.lieux.find((l) => l.id === ouEst(p.id));
      expect(lieu, p.id).toBeDefined();
      expect(lieu!.ferme, p.id).toBeFalsy();
    }
  });

  it("la victime n'est nulle part", () => {
    expect(ouEst("arthur")).toBeUndefined();
  });
});

describe("la pluie sur le plan", () => {
  const dedans = Object.entries(CLUB.zones).filter(([id]) => id !== "ruelle");
  const instants = [0, 0.37, 1.9, 12.4];

  it("ne tombe jamais dans une piece", () => {
    for (const t of instants)
      for (const [x, y] of gouttes(CLUB, t))
        for (const [id, zone] of dedans)
          expect(dans([((x + 0.5) / LARGE) * 100, ((y + 0.5) / HAUT) * 100], zone), `${id} a ${t} s`).toBe(false);
  });

  it("tombe dans la ruelle, et tout autour", () => {
    for (const t of instants) {
      const points = gouttes(CLUB, t);
      expect(points.length).toBeGreaterThan(200);
      expect(points.some(([x, y]) => dans([(x / LARGE) * 100, (y / HAUT) * 100], CLUB.zones.ruelle))).toBe(true);
      expect(points.some(([x]) => x < LARGE * 0.12)).toBe(true);
      expect(points.some(([x]) => x > LARGE * 0.88)).toBe(true);
    }
  });

  it("est la meme a chaque fois, pour un meme instant", () => {
    expect(gouttes(CLUB, 3.2)).toEqual(gouttes(CLUB, 3.2));
    expect(gouttes(CLUB, 3.2)).not.toEqual(gouttes(CLUB, 3.3));
  });
});
