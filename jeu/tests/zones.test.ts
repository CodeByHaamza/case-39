import { describe, expect, it } from "vitest";
import { boite, CARTES, dans } from "../src/ecran/zones";
import { chargerAffaire, LANGUES } from "./outils";

const { zones: ZONES, ordre: ORDRE } = CARTES[1];

describe("la carte du club", () => {
  it.each(LANGUES)("a une zone pour chaque lieu de l'affaire, et pour eux seuls (%s)", (langue) => {
    expect(Object.keys(ZONES).sort()).toEqual(
      chargerAffaire(langue)
        .lieux.map((l) => l.id)
        .sort(),
    );
    expect([...ORDRE].sort()).toEqual(Object.keys(ZONES).sort());
  });

  it("se clique au milieu de chaque zone, sans qu'une autre passe devant", () => {
    ORDRE.forEach((id, rang) => {
      const b = boite(ZONES[id]);
      const milieu: [number, number] = [b.x + b.l / 2, b.y + b.h / 2];
      expect(dans(milieu, ZONES[id]), id).toBe(true);
      for (const dessus of ORDRE.slice(rang + 1)) expect(dans(milieu, ZONES[dessus]), `${dessus} sur ${id}`).toBe(false);
    });
  });

  it("decoupe la meme image que la carte eteinte, au meme endroit", () => {
    const b = boite([
      [25, 50],
      [75, 50],
      [75, 100],
      [25, 100],
    ]);
    expect(b).toMatchObject({ x: 25, y: 50, l: 50, h: 50 });
    expect(b.style).toEqual({
      left: "25%",
      top: "50%",
      width: "50%",
      height: "50%",
      backgroundSize: "200% 200%",
      backgroundPosition: "50% 100%",
      clipPath: "polygon(0% 0%,100% 0%,100% 100%,0% 100%)",
    });
  });
});
