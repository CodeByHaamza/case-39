import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, it, vi } from "vitest";
import { nouvellePartie, rejouer, type Action } from "../src/moteur/partie";
import { empreinte } from "../src/serveur/empreinte";
import { lire, SauvegardeInvalide, secret, clesDeSignature, SecretManquant, signer, TAILLE_MAX } from "../src/serveur/sauvegarde";
import type { VuePartie } from "../src/moteur/vue";
import { traiterDocument, traiterPartie } from "../src/serveur/traiter";
import { joue, valider } from "./jouer";
import { chargerAffaire } from "./outils";
import { secrets } from "./secrets";

const CLE = "une-cle-de-test-assez-longue-pour-signer-0123";
const a = chargerAffaire("en");

/** Le corps d'une reponse 200, type au plus simple. */
type Corps = { vue: VuePartie; sauvegarde: string; retour: unknown; erreur?: string };
const partie = (corps: unknown) => {
  const r = traiterPartie(corps, CLE);
  return { statut: r.statut, corps: r.corps as Corps };
};

describe("la sauvegarde signee", () => {
  const actions: Action[] = [{ type: "fouiller", lieu: "salle" }, { type: "boire" }];

  it("se relit a l'identique, avec l'empreinte de l'affaire", () => {
    expect(lire(signer(actions, CLE, "0123456789abcdef"), CLE)).toEqual({ numero: 1, actions, empreinte: "0123456789abcdef" });
  });

  it("se relit avec l'ancien secret pendant une rotation", () => {
    const ANCIEN = "l-ancien-secret-encore-assez-long-0123456789";
    const vieille = signer(actions, ANCIEN);
    expect(lire(vieille, [CLE, ANCIEN]).actions).toEqual(actions);
    expect(() => lire(vieille, [CLE])).toThrow(SauvegardeInvalide);
  });

  it("refuse un octet change, un autre secret, un format casse, une sauvegarde trop longue", () => {
    const s = signer(actions, CLE);
    const [v, payload, sig] = s.split(".");
    const change = `${v}.${payload.slice(0, -2)}${payload.at(-2) === "A" ? "B" : "A"}${payload.at(-1)}.${sig}`;
    for (const mauvaise of [
      change,
      signer(actions, CLE + "x"),
      "n'importe quoi",
      "v1.abc",
      "v2." + s.slice(3),
      42,
      "v1." + "A".repeat(TAILLE_MAX),
    ])
      expect(() => lire(mauvaise, CLE), String(mauvaise).slice(0, 30)).toThrow(SauvegardeInvalide);
  });
});

describe("le secret", () => {
  it("est obligatoire en production, et assez long", () => {
    expect(() => secret({ NODE_ENV: "production" })).toThrow(SecretManquant);
    expect(() => secret({ NODE_ENV: "production", CASE39_SECRET: "court" })).toThrow(SecretManquant);
    expect(secret({ NODE_ENV: "production", CASE39_SECRET: CLE })).toBe(CLE);
  });

  it("accepte un ancien secret, assez long lui aussi, apres le courant", () => {
    const ANCIEN = "l-ancien-secret-encore-assez-long-0123456789";
    expect(clesDeSignature({ NODE_ENV: "production", CASE39_SECRET: CLE, CASE39_SECRET_ANCIEN: ANCIEN })).toEqual([CLE, ANCIEN]);
    expect(clesDeSignature({ NODE_ENV: "production", CASE39_SECRET: CLE })).toEqual([CLE]);
    expect(() => clesDeSignature({ NODE_ENV: "production", CASE39_SECRET: CLE, CASE39_SECRET_ANCIEN: "court" })).toThrow(SecretManquant);
  });

  it("a une valeur de developpement hors production", () => {
    expect(secret({ NODE_ENV: "test" }).length).toBeGreaterThanOrEqual(32);
  });
});

describe("POST /api/partie", () => {
  it("commence une partie sans sauvegarde", () => {
    const r = partie({ langue: "en" });
    expect(r.statut).toBe(200);
    expect(r.corps.vue.cartes.map((c) => c.id)).toEqual(["D1", "D2", "D4"]);
    expect(lire(r.corps.sauvegarde, CLE)).toEqual({ numero: 1, actions: [], empreinte: empreinte(a) });
  });

  it("joue une action et rend la partie suivante", () => {
    const depart = partie({ langue: "en" }).corps.sauvegarde;
    const r = partie({ langue: "en", sauvegarde: depart, action: { type: "fouiller", lieu: "salle" } });
    expect(r.statut).toBe(200);
    expect(r.corps.retour).toMatchObject({ type: "fouille", nouvelles: expect.arrayContaining(["I1", "D3"]) });
    expect(lire(r.corps.sauvegarde, CLE).actions).toEqual([{ type: "fouiller", lieu: "salle" }]);
  });

  it("renvoie le code d'une action refusee", () => {
    const r = partie({ langue: "en", action: { type: "fouiller", lieu: "regie" } });
    expect(r).toEqual({ statut: 400, corps: { erreur: "lieu_ferme" } });
  });

  it.each([null, "texte", [], 3])("refuse un corps qui n'est pas un objet : %j", (corps) => {
    expect(partie(corps)).toEqual({ statut: 400, corps: { erreur: "requete_invalide" } });
  });

  it("refuse une langue inconnue et une sauvegarde trafiquee", () => {
    expect(partie({ langue: "ja" }).corps).toEqual({ erreur: "langue_inconnue" });
    const s = partie({ langue: "en" }).corps.sauvegarde;
    expect(partie({ langue: "en", sauvegarde: s.replace("v1.", "v1.x") })).toEqual({
      statut: 400,
      corps: { erreur: "sauvegarde_invalide" },
    });
  });

  it("refuse une sauvegarde signee qui ne tient plus avec l'affaire", () => {
    const vieille = signer([{ type: "fouiller", lieu: "regie" }], CLE);
    expect(partie({ langue: "en", sauvegarde: vieille }).corps).toEqual({ erreur: "sauvegarde_invalide" });
  });

  it("dit que l'affaire a change, plutot que de rejouer une partie d'une autre version", () => {
    const autre = signer([{ type: "fouiller", lieu: "salle" }], CLE, "ffffffffffffffff");
    expect(partie({ langue: "en", sauvegarde: autre })).toEqual({ statut: 409, corps: { erreur: "affaire_changee" } });
  });

  it("signe avec le secret courant une partie venue de l'ancien", () => {
    const ANCIEN = "l-ancien-secret-encore-assez-long-0123456789";
    const r = traiterPartie({ langue: "en", sauvegarde: signer([], ANCIEN, empreinte(a)) }, [CLE, ANCIEN]);
    expect(r.statut).toBe(200);
    expect(() => lire((r.corps as Corps).sauvegarde, CLE)).not.toThrow();
  });

  it("lit la meme sauvegarde en francais", () => {
    const fr = chargerAffaire("fr");
    const r = partie({ langue: "fr", sauvegarde: partie({ langue: "en" }).corps.sauvegarde });
    expect(r.corps.vue.titre).toBe(fr.titre);
    expect(r.corps.vue.cartes[0].titre).toBe(fr.documents[0].nom);
  });

  it("ne laisse rien fuir sur toute une partie, cafe compris", () => {
    let p = joue(a, nouvellePartie(a), { type: "boire" });
    p = valider(a, [[1, 2, 3], [6, 7, 8], [4, 5], [9]], joue(a, p, { type: "boire" }));
    let sauvegarde: string | undefined;
    p.actions.forEach((action, i) => {
      const r = partie({ langue: "en", sauvegarde, action });
      expect(r.statut).toBe(200);
      sauvegarde = r.corps.sauvegarde;
      const json = JSON.stringify(r.corps);
      for (const s of secrets(a, rejouer(a, p.actions.slice(0, i + 1)))) expect(json.includes(s), `fuite : « ${s} »`).toBe(false);
    });
  });
});

describe("accuser par l'API", () => {
  it("rend la fin, et refuse toute action ensuite", () => {
    const p = valider(a, [[1, 2, 3]]);
    const action = { type: "accuser", qui: "miles", arme: "D2", ruse: "X1", mobile: "D6" };
    const r = partie({ langue: "en", sauvegarde: signer(p.actions, CLE, empreinte(a)), action });
    expect(r.statut).toBe(200);
    expect(r.corps.vue.fin).toMatchObject({ juste: true, total: 12, grade: "Captain" });
    expect(partie({ langue: "en", sauvegarde: r.corps.sauvegarde, action: { type: "boire" } })).toEqual({
      statut: 400,
      corps: { erreur: "partie_close" },
    });
    // Relue, la partie close rend la meme fin.
    expect(partie({ langue: "en", sauvegarde: r.corps.sauvegarde }).corps.vue.fin).toEqual(r.corps.vue.fin);
  });
});

describe("POST /api/document", () => {
  const depart = () => partie({ langue: "en" }).corps.sauvegarde;

  it("donne la photo d'un indice a celui qui l'a trouve, et a lui seul", () => {
    expect(traiterDocument({ langue: "fr", sauvegarde: depart(), id: "I5" }, CLE).statut).toBe(404);
    const sauvegarde = signer([{ type: "fouiller", lieu: "loge" }], CLE);
    const r = traiterDocument({ langue: "fr", sauvegarde, id: "I5" }, CLE);
    expect(r.statut).toBe(200);
    expect(r.image).toEqual(readFileSync(new URL("../documents/fr/I5.jpg", import.meta.url)));
    expect(traiterDocument({ langue: "fr", sauvegarde, id: "I10" }, CLE).statut).toBe(404);
  });

  it("donne l'image d'un document que le joueur tient", () => {
    const r = traiterDocument({ langue: "en", sauvegarde: depart(), id: "D2" }, CLE);
    expect(r.statut).toBe(200);
    expect([...r.image!.subarray(0, 3)]).toEqual([0xff, 0xd8, 0xff]);
  });

  it("donne l'image francaise en francais", () => {
    const r = traiterDocument({ langue: "fr", sauvegarde: depart(), id: "D1" }, CLE);
    expect(r.image).toEqual(readFileSync(new URL("../documents/fr/D1.jpg", import.meta.url)));
    expect(r.image).not.toEqual(readFileSync(new URL("../documents/en/D1.jpg", import.meta.url)));
  });

  it("donne l'image anglaise en francais, faute de mieux", () => {
    const dossier = mkdtempSync(path.join(tmpdir(), "case39-"));
    try {
      mkdirSync(path.join(dossier, "en"));
      writeFileSync(path.join(dossier, "en", "D1.jpg"), Buffer.from([0xff, 0xd8, 0xff, 1]));
      vi.stubEnv("CASE39_DOCUMENTS", dossier);
      expect([...traiterDocument({ langue: "fr", sauvegarde: depart(), id: "D1" }, CLE).image!]).toEqual([0xff, 0xd8, 0xff, 1]);
    } finally {
      vi.unstubAllEnvs();
      rmSync(dossier, { recursive: true });
    }
  });

  it.each(["D11", "D99", "../package.json", "D1/../../package.json", 7])("ne donne rien pour %j", (id) => {
    expect(traiterDocument({ langue: "en", sauvegarde: depart(), id }, CLE)).toEqual({ statut: 404, corps: { erreur: "document_absent" } });
  });

  describe("les planches du corps a corps, qui diraient a elles seules de qui il s'agit", () => {
    const trois = chargerAffaire("en", 3);
    const { pieces, coupable } = trois.verite;
    const close = valider(trois, [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const accuser = (qui: string): Action => ({
      type: "accuser",
      qui,
      arme: pieces.arme[0],
      ruse: pieces.ruse[0],
      mobile: pieces.mobile[0],
    });
    const demander = (actions: Action[], id: string, numero = 3) =>
      traiterDocument({ langue: "fr", sauvegarde: signer(actions, CLE, undefined, numero), id }, CLE);
    const IDS = ["combat-lui", "combat-moi", "combat-assis"];

    it.each(IDS)("%s attend la bonne accusation", (id) => {
      const absent = { statut: 404, corps: { erreur: "document_absent" } };
      expect(demander(close.actions, id)).toEqual(absent);
      const innocent = trois.personnages.find((x) => !x.victime && x.id !== coupable)!.id;
      expect(demander([...close.actions, accuser(innocent)], id)).toEqual(absent);
      const r = demander([...close.actions, accuser(coupable)], id);
      expect(r).toMatchObject({ statut: 200, type: "image/png" });
      expect([...r.image!.subarray(1, 4)].map((x) => String.fromCharCode(x)).join("")).toBe("PNG");
    });

    it("n'existent pas dans une affaire ou l'on ne se bat pas", () => {
      const fini = valider(a, [
        [1, 2, 3],
        [4, 7, 8],
        [5, 6, 9],
      ]);
      const { pieces: p1, coupable: qui } = a.verite;
      const actions: Action[] = [...fini.actions, { type: "accuser", qui, arme: p1.arme[0], ruse: p1.ruse[0], mobile: p1.mobile[0] }];
      for (const id of IDS) expect(demander(actions, id, 1).statut).toBe(404);
    });
  });

  it("veut une sauvegarde valide", () => {
    expect(traiterDocument({ langue: "en", id: "D1" }, CLE)).toEqual({ statut: 400, corps: { erreur: "sauvegarde_invalide" } });
  });
});
