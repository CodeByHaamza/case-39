/** Un lieu ferme ne vient que du serveur, et seulement une fois la porte ouverte. */
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { POST as lieu } from "../src/app/api/lieu/route";
import { TEXTES } from "../src/ecran/textes";
import type { Partie } from "../src/moteur/partie";
import { nouvellePartie } from "../src/moteur/partie";
import { empreinteCourante } from "../src/serveur/affaires";
import { clesDeSignature, signer } from "../src/serveur/sauvegarde";
import { traiterLieu } from "../src/serveur/traiter";
import { joue, valider } from "./jouer";
import { AFFAIRES, chargerAffaire, LANGUES } from "./outils";

const CLE = "une-cle-de-test-assez-longue-pour-signer-0123";
const a = chargerAffaire("en");
const sauver = (p: Partie, cle = CLE) => signer(p.actions, cle, empreinteCourante());
const ouverte = valider(a, [[1, 2, 4]]);

describe("la regie", () => {
  it("ne montre rien tant que la porte est fermee", () => {
    for (const p of [nouvellePartie(a), joue(a, nouvellePartie(a), { type: "fouiller", lieu: "salle" })]) {
      const r = traiterLieu({ langue: "en", sauvegarde: sauver(p), lieu: "regie" }, CLE);
      expect(r).toEqual({ statut: 404, corps: { erreur: "lieu_absent" } });
    }
  });

  it.each(LANGUES)("donne tout d'un coup une fois ouverte : l'image, les objets et leurs noms (%s)", (langue) => {
    const r = traiterLieu({ langue, sauvegarde: sauver(ouverte), lieu: "regie" }, CLE);
    expect(r.statut).toBe(200);
    const { decor, mots } = r.corps as { decor: { image: string; devant: { image: string }; objets: { cle: string }[] }; mots: never };
    for (const image of [decor.image, decor.devant.image]) expect(image).toMatch(/^data:image\/webp;base64,UklGR/);
    expect(Object.keys((mots as { objets: object }).objets).sort()).toEqual(decor.objets.map((o) => o.cle).sort());
  });

  it("parle francais avec ses espaces insecables", () => {
    const r = traiterLieu({ langue: "fr", sauvegarde: sauver(ouverte), lieu: "regie" }, CLE);
    expect(JSON.stringify(r.corps.mots)).toContain("tourne-disque");
    expect(JSON.stringify(r.corps.mots)).not.toMatch(/ [?!:;]/);
  });

  it("refuse une sauvegarde absente ou fausse, une langue inconnue, un lieu qui n'existe pas", () => {
    const s = sauver(ouverte);
    const statut = (corps: unknown) => traiterLieu(corps, CLE);
    expect(statut(null)).toEqual({ statut: 400, corps: { erreur: "requete_invalide" } });
    expect(statut({ langue: "ja", sauvegarde: s, lieu: "regie" })).toEqual({ statut: 400, corps: { erreur: "langue_inconnue" } });
    expect(statut({ langue: "en", lieu: "regie" })).toEqual({ statut: 400, corps: { erreur: "sauvegarde_invalide" } });
    expect(statut({ langue: "en", sauvegarde: s + "x", lieu: "regie" })).toEqual({ statut: 400, corps: { erreur: "sauvegarde_invalide" } });
    // Les lieux ouverts sont deja dans le navigateur : rien a demander.
    for (const autre of ["salle", "cave", "../regie", "__proto__", 3])
      expect(statut({ langue: "en", sauvegarde: s, lieu: autre }), String(autre)).toEqual({
        statut: 404,
        corps: { erreur: "lieu_absent" },
      });
  });

  it("passe par POST /api/lieu, sans cache", async () => {
    const corps = JSON.stringify({ langue: "en", sauvegarde: sauver(ouverte, clesDeSignature()[0]), lieu: "regie" });
    const r = await lieu(new Request("http://jeu.test/api", { method: "POST", body: corps }));
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("no-store");
  });
});

describe("le code envoye au navigateur", () => {
  const RACINE = path.resolve(__dirname, "..");
  const fichiers = (dossier: string): string[] =>
    readdirSync(path.join(RACINE, dossier), { recursive: true, withFileTypes: true })
      .filter((f) => f.isFile())
      .map((f) => path.join(f.parentPath, f.name));

  it("ne dit rien de ce qu'il y a dans un lieu ferme : ni les noms, ni les remarques", () => {
    const source = [...fichiers("src/ecran"), ...fichiers("src/moteur")].map((f) => readFileSync(f, "utf8")).join("\n");
    // Apres la premiere affaire, aucun decor n'est dans le navigateur : le serveur les donne tous.
    for (const [langue, numero] of LANGUES.flatMap((l) => AFFAIRES.map((n) => [l, n] as const))) {
      // Une corbeille est une corbeille : le bureau du club en a deja une, et son nom ne dit rien.
      const dejaLa = new Set(
        [...Object.values(TEXTES[langue].promenade.lieux), TEXTES[langue].cabinet].flatMap((x) => Object.values(x.objets) as string[]),
      );
      const fermes = chargerAffaire(langue, numero).lieux.filter((l) => l.ferme || numero > 1);
      expect(fermes.length).toBeGreaterThan(0);
      for (const l of fermes)
        for (const mot of [
          ...Object.values(l.decor!.objets).filter((o) => numero === 1 || !dejaLa.has(o)),
          ...Object.values(l.decor!.remarques),
          l.decor!.vide,
        ])
          expect(source.includes(mot), `« ${mot} » est dans le code du navigateur`).toBe(false);
    }
  });

  it("n'a pas l'image d'un lieu ferme dans public/", () => {
    const publics = fichiers("public").map((f) => path.basename(f));
    for (const l of AFFAIRES.flatMap((n) => chargerAffaire("en", n).lieux.filter((x) => x.ferme || n > 1)))
      expect(publics.filter((f) => f.includes(l.id))).toEqual([]);
  });
});
