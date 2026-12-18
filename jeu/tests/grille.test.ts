import { describe, expect, it } from "vitest";
import { grillePropre, noter, peindre } from "../src/ecran/grille";

const bar = { lieu: "salle", sur: false };

describe("la grille de la nuit", () => {
  it("note une case, l'efface si on y remet la meme chose, et la remplace sinon", () => {
    const une = noter({}, "clara@3", bar);
    expect(une).toEqual({ "clara@3": bar });
    expect(noter(une, "clara@3", bar)).toEqual({});
    expect(noter(une, "clara@3", { lieu: "salle", sur: true })).toEqual({ "clara@3": { lieu: "salle", sur: true } });
    expect(noter(une, "clara@3", null)).toEqual({});
  });

  it("ne change pas la grille recue", () => {
    const une = { "clara@3": bar };
    noter(une, "clara@3", null);
    noter(une, "sam@1", bar);
    expect(une).toEqual({ "clara@3": bar });
  });

  it("peint plusieurs cases de suite, sans jamais en effacer une au passage", () => {
    const deux = peindre({ "sam@0": bar }, ["sam@0", "sam@1"], bar);
    expect(deux).toEqual({ "sam@0": bar, "sam@1": bar });
    expect(peindre(deux, ["sam@0"], null)).toEqual({ "sam@1": bar });
  });

  it("ne reprend du navigateur que ce qui existe dans l'affaire", () => {
    const existe = { qui: ["clara", "sam"], heures: 13, lieux: ["salle"] };
    const brut = {
      "clara@3": { lieu: "salle", sur: true, autre: 1 },
      "clara@13": bar,
      "clara@-1": bar,
      "clara@1.5": bar,
      "lou@3": bar,
      "sam@2": { lieu: "lune", sur: true },
      "sam@4": { lieu: "salle", sur: "oui" },
      "sam@5": null,
    };
    expect(grillePropre(brut, existe)).toEqual({ "clara@3": { lieu: "salle", sur: true }, "sam@4": bar });
    for (const x of [null, "x", 3, []]) expect(grillePropre(x, existe)).toEqual({});
  });
});
