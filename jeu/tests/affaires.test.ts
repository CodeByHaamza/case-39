/** Plusieurs affaires : la suivante ne s'ouvre qu'une fois la precedente close, et chacune garde sa partie. */
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import type { Affaire } from "../src/moteur/affaire";
import { jouer, nouvellePartie, type Action } from "../src/moteur/partie";
import { liensOuverts, piecesVisibles } from "../src/moteur/regles";
import { vue, type VuePartie } from "../src/moteur/vue";
import { chargerAffaire, LANGUES } from "./outils";
import { valider } from "./jouer";

const CLE = "une-cle-de-test-assez-longue-pour-signer-0123";

/** Une deuxieme affaire pour rire : la premiere, avec une empreinte, d'autres mots et un coup de telephone. */
function deuxieme(a: Affaire): Affaire {
  const b = structuredClone(a);
  b.numero = 2;
  b.titre = "Deux";
  b.mots = { club: "Le depot" };
  b.prologue = { selon: { jambe: "Il boite encore.", clara: "Elle n'avait rien fait." }, suite: ["On m'a dit d'appeler.", "Venez."] };
  b.empreintes = [{ id: "E1", sur: "I3", qui: "miles", nom: "L'empreinte sur la trousse", texte: "Un pouce, net." }];
  b.liens[6].b.push("E1");
  return b;
}

describe("relever une empreinte", () => {
  const b = deuxieme(chargerAffaire("fr"));
  const avant = jouer(b, nouvellePartie(b), { type: "fouiller", lieu: "salle" }).partie;

  it("demande l'objet en main, et le nom du bon doigt", () => {
    expect(() => jouer(b, nouvellePartie(b), { type: "relever", objet: "I3", qui: "miles" })).toThrow("carte_absente");
    expect(() => jouer(b, avant, { type: "relever", objet: "I1", qui: "miles" })).toThrow("objet_inconnu");
    expect(() => jouer(b, avant, { type: "relever", objet: "I3", qui: "perrin" })).toThrow("suspect_inconnu");
    const r = jouer(b, avant, { type: "relever", objet: "I3", qui: "miles" });
    expect(r.partie.cartes).toContain("E1");
    expect(r.retour).toEqual({ type: "empreinte", objet: "I3", juste: true, nouvelles: ["E1"] });
  });

  it("offre la premiere erreur, puis en compte une chacune", () => {
    let p = avant;
    for (const gratuit of [true, false, false]) {
      const r = jouer(b, p, { type: "relever", objet: "I3", qui: "sam" });
      expect(r.retour).toEqual({ type: "empreinte", objet: "I3", juste: false, gratuit });
      p = r.partie;
    }
    expect(vue(b, p).penalites).toBe(2);
    expect(p.cartes).not.toContain("E1");
  });

  it("ne se releve qu'une fois", () => {
    const p = jouer(b, avant, { type: "relever", objet: "I3", qui: "miles" }).partie;
    expect(jouer(b, p, { type: "relever", objet: "I3", qui: "miles" }).partie).toBe(p);
  });

  it("se voit sur la carte de l'objet, sans dire a qui elle est", () => {
    const v = vue(b, avant);
    expect(v.cartes.find((c) => c.id === "I3")!.empreinte).toBe(true);
    expect(v.cartes.find((c) => c.id === "I1")!.empreinte).toBeUndefined();
    expect(JSON.stringify(v)).not.toContain("Un pouce, net.");
    const p = jouer(b, avant, { type: "relever", objet: "I3", qui: "miles" }).partie;
    expect(vue(b, p).cartes.find((c) => c.id === "I3")!.empreinte).toBeUndefined();
    expect(vue(b, p).cartes.find((c) => c.id === "E1")).toMatchObject({ genre: "indice", lieu: "salle" });
  });

  it("est a portee des que l'objet l'est", () => {
    expect(piecesVisibles(b, new Set()).has("E1")).toBe(true);
    expect(liensOuverts(b, new Set())).toContain(7);
  });
});

describe("le serveur a deux affaires", () => {
  let dossier: string;
  type Corps = { vue: VuePartie; sauvegarde: string; erreur?: string; prologue?: string[] };
  let appel: (corps: unknown) => { statut: number; corps: Corps };
  /** La sauvegarde de la premiere affaire, close : on a tire dans la jambe. */
  let close: string;

  beforeAll(async () => {
    dossier = mkdtempSync(path.join(tmpdir(), "case39-"));
    const { FICHIERS } = await import("../src/serveur/affaires");
    for (const l of LANGUES)
      for (const [n, a] of [
        [1, chargerAffaire(l)],
        [2, deuxieme(chargerAffaire(l))],
      ] as const) {
        const f = path.join(dossier, FICHIERS[n]![l]);
        mkdirSync(path.dirname(f), { recursive: true });
        writeFileSync(f, JSON.stringify(a));
      }
    vi.stubEnv("CASE39_AFFAIRES", dossier);
    vi.resetModules();
    const { traiterPartie } = await import("../src/serveur/traiter");
    appel = (corps) => traiterPartie(corps, CLE) as never;
    const a = chargerAffaire("fr");
    const p = valider(a, [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9],
    ]);
    const fins: Action[] = [
      { type: "accuser", qui: "miles", arme: "I3", ruse: "I10", mobile: "X9" },
      { type: "degainer", cible: "jambe" },
    ];
    const { signer } = await import("../src/serveur/sauvegarde");
    close = signer([...p.actions, ...fins], CLE);
  });
  afterAll(() => {
    vi.unstubAllEnvs();
    rmSync(dossier, { recursive: true });
  });

  it("n'ouvre la deuxieme qu'avec la premiere close", () => {
    expect(appel({ langue: "fr", affaire: 2 })).toMatchObject({ statut: 403, corps: { erreur: "affaire_fermee" } });
    const neuve = appel({ langue: "fr" }).corps;
    expect(neuve.vue.numero).toBe(1);
    expect(appel({ langue: "fr", affaire: 2, avant: neuve.sauvegarde }).statut).toBe(403);
    expect(appel({ langue: "fr", affaire: 3, avant: close }).statut).toBe(400);
  });

  it("dit que la suite existe seulement quand l'affaire est close", () => {
    expect(appel({ langue: "fr" }).corps.vue.suite).toBeUndefined();
    expect(appel({ langue: "fr", sauvegarde: close }).corps.vue.suite).toBe(2);
  });

  it("le classeur donne le titre et la date de chaque affaire, et rien d'autre", () => {
    const dossiers = appel({ langue: "fr" }).corps.vue.dossiers!;
    expect(dossiers.map((d) => d.numero).slice(0, 2)).toEqual([1, 2]);
    for (const d of dossiers) expect(Object.keys(d).sort()).toEqual(["date", "numero", "titre"]);
  });

  it("ouvre la deuxieme sur un coup de telephone qui se souvient de la premiere", () => {
    const r = appel({ langue: "fr", affaire: 2, avant: close });
    expect(r.statut).toBe(200);
    expect(r.corps.vue).toMatchObject({ numero: 2, titre: "Deux", mots: { club: "Le depot" } });
    expect(r.corps.prologue).toEqual(["Il boite encore.", "On m'a dit d'appeler.", "Venez."]);
    // Sa sauvegarde suffit ensuite, et sert a la recommencer sans rejouer la premiere.
    const suite = appel({ langue: "fr", sauvegarde: r.corps.sauvegarde, action: { type: "fouiller", lieu: "salle" } });
    expect(suite.corps.vue.numero).toBe(2);
    expect(suite.corps.prologue).toBeUndefined();
    expect(appel({ langue: "fr", affaire: 2, avant: suite.corps.sauvegarde }).statut).toBe(200);
  });

  it("l'ouvre encore si la premiere a change depuis : elle est close, et c'est signe", async () => {
    const { signer } = await import("../src/serveur/sauvegarde");
    const fin: Action[] = [{ type: "accuser", qui: "clara", arme: "I3", ruse: "I10", mobile: "X9" }];
    const vieille = (actions: Action[]) => signer(actions, CLE, "une-autre-empreinte");
    const r = appel({ langue: "fr", affaire: 2, avant: vieille(fin) });
    expect(r.corps.prologue?.[0]).toBe("Elle n'avait rien fait.");
    expect(appel({ langue: "fr", affaire: 2, avant: vieille([]) }).statut).toBe(403);
    // Le bon accuse n'a pas encore ete arrete : l'affaire n'est pas close.
    expect(appel({ langue: "fr", affaire: 2, avant: vieille([{ ...fin[0], qui: "miles" } as Action]) }).statut).toBe(403);
  });

  it("ne prend pas la sauvegarde d'une affaire pour une autre", () => {
    expect(appel({ langue: "fr", affaire: 2, sauvegarde: close }).corps.erreur).toBe("sauvegarde_invalide");
  });
});
