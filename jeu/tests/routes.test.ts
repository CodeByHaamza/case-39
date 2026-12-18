import { describe, expect, it } from "vitest";
import { LANGUES } from "../src/moteur/langues";
import { POST as document } from "../src/app/api/document/route";
import { POST as partie } from "../src/app/api/partie/route";
import { GET as sante } from "../src/app/api/sante/route";

const poster = (corps: string) =>
  new Request("http://jeu.test/api", { method: "POST", body: corps, headers: { "Content-Type": "application/json" } });

describe("POST /api/partie", () => {
  it("refuse un corps vide ou illisible", async () => {
    for (const corps of ["", "{pas du json"]) {
      const r = await partie(poster(corps));
      expect(r.status).toBe(400);
      expect(await r.json()).toEqual({ erreur: "requete_invalide" });
    }
  });

  it("refuse un corps de plus de 200 Ko", async () => {
    const r = await partie(poster(JSON.stringify({ langue: "en", sauvegarde: "v1." + "A".repeat(250_000) })));
    expect(r.status).toBe(413);
  });

  it("commence une partie, sans cache", async () => {
    const r = await partie(poster(JSON.stringify({ langue: "en" })));
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("no-store");
    expect((await r.json()).vue.titre).toBe("The Last Note");
  });
});

describe("POST /api/document", () => {
  const depart = async () => (await (await partie(poster(JSON.stringify({ langue: "en" })))).json()).sauvegarde as string;

  it("donne l'image d'un document tenu", async () => {
    const r = await document(poster(JSON.stringify({ langue: "en", sauvegarde: await depart(), id: "D2" })));
    expect(r.status).toBe(200);
    expect(r.headers.get("Content-Type")).toBe("image/jpeg");
    expect(r.headers.get("Cache-Control")).toBe("no-store");
    expect([...new Uint8Array(await r.arrayBuffer()).subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
  });

  it.each(["D11", "../package.json"])("ne donne rien pour %s", async (id) => {
    const r = await document(poster(JSON.stringify({ langue: "en", sauvegarde: await depart(), id })));
    expect(r.status).toBe(404);
  });
});

describe("GET /api/sante", () => {
  it("dit que le serveur va bien, et lit l'affaire dans toutes les langues", async () => {
    const r = await sante();
    expect(r.status).toBe(200);
    expect(await r.json()).toMatchObject({ statut: "ok", langues: [...LANGUES] });
  });
});
