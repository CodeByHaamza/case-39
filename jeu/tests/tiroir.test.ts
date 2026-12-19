/** Le tiroir ferme de l'inspecteur : le serveur seul connait les cinq chiffres, et ce qu'il y a dedans. */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { POST } from "../src/app/api/tiroir/route";
import { traiterTiroir } from "../src/serveur/tiroir";
import { LANGUES } from "./outils";

const BON = "90214";

describe("le tiroir", () => {
  it.each(LANGUES)("s'ouvre avec les cinq bons chiffres (%s)", (langue) => {
    const { statut, corps } = traiterTiroir({ langue, code: BON });
    expect(statut).toBe(200);
    const mots = corps.mots as Record<string, unknown>;
    for (const [cle, mot] of Object.entries(mots)) expect(mot, cle).toBeTruthy();
    expect(Object.keys(mots.faces as object).sort()).toEqual(["bas", "derriere", "devant", "droite", "gauche", "haut"]);
  });

  it("reste ferme sinon, et ne dit pas si l'on brule", () => {
    for (const code of ["90215", "00000", "", "9021", "902140", 90214, null, undefined, ["90214"]])
      expect(traiterTiroir({ langue: "fr", code }), JSON.stringify(code)).toEqual({ statut: 200, corps: { mots: null } });
  });

  it("refuse ce qui n'est pas une vraie question", () => {
    expect(traiterTiroir(null).statut).toBe(400);
    expect(traiterTiroir({ langue: "ja", code: BON })).toEqual({ statut: 400, corps: { erreur: "langue_inconnue" } });
  });

  it("est traduit partout : aucune phrase n'est restee en anglais", () => {
    const de = (langue: string) => JSON.parse(JSON.stringify(traiterTiroir({ langue, code: BON }).corps.mots)) as Record<string, unknown>;
    const en = de("en");
    for (const langue of LANGUES.filter((l) => l !== "en")) {
      const la = de(langue);
      expect(Object.keys(la).sort()).toEqual(Object.keys(en).sort());
      for (const [cle, mot] of Object.entries(la)) if (cle !== "faces") expect(mot, `${langue} ${cle}`).not.toEqual(en[cle]);
      expect(la.apres).toHaveLength(3);
    }
    expect(JSON.stringify(de("fr"))).not.toMatch(/ [?!:;]/);
  });

  it("passe par POST /api/tiroir, sans cache", async () => {
    const r = await POST(new Request("http://jeu.test/api", { method: "POST", body: JSON.stringify({ langue: "en", code: BON }) }));
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("no-store");
    expect(((await r.json()) as { mots: object }).mots).toBeTruthy();
  });

  it("ne laisse trainer ses chiffres nulle part dans le code du navigateur", () => {
    const RACINE = path.resolve(__dirname, "../src");
    for (const dossier of ["ecran", "moteur"])
      for (const f of readdirSync(path.join(RACINE, dossier), { recursive: true, withFileTypes: true }).filter((x) => x.isFile()))
        expect(readFileSync(path.join(f.parentPath, f.name), "utf8").includes(BON), f.name).toBe(false);
  });
});
