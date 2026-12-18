import { afterEach, describe, expect, it, vi } from "vitest";
import { appeler } from "../src/ecran/api";

afterEach(() => vi.unstubAllGlobals());

describe("l'appel au serveur", () => {
  it("abandonne un serveur qui ne repond pas, au lieu de bloquer l'ecran", async () => {
    // Un fetch qui ne repond jamais, sauf a etre abandonne.
    vi.stubGlobal(
      "fetch",
      (_: string, init: RequestInit) => new Promise((_ok, ko) => init.signal?.addEventListener("abort", () => ko(new Error("abandon")))),
    );
    await expect(appeler("en", { sauvegarde: null }, undefined, 50)).resolves.toEqual({ ok: false, erreur: "reseau" });
  });

  it("rend le code d'erreur du serveur", async () => {
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ erreur: "lieu_ferme" }), { status: 400 }));
    await expect(appeler("en", { sauvegarde: null }, { type: "fouiller", lieu: "regie" })).resolves.toEqual({
      ok: false,
      erreur: "lieu_ferme",
    });
  });
});
