import { describe, expect, it } from "vitest";
import type { Affaire } from "../src/moteur/affaire";
import { jouer, nouvellePartie, type Partie } from "../src/moteur/partie";
import { vue } from "../src/moteur/vue";
import { joue, parcourir, toutJouer, valider } from "./jouer";
import { liensOuverts } from "../src/moteur/regles";
import { chargerAffaire, LANGUES, PARTOUT } from "./outils";
import { secrets } from "./secrets";

function sansFuite(a: Affaire, p: Partie) {
  const json = JSON.stringify(vue(a, p));
  for (const s of secrets(a, p)) expect(json.includes(s), `fuite : « ${s} »`).toBe(false);
}

describe("la vue au depart", () => {
  const a = chargerAffaire("en");
  const v = vue(a, nouvellePartie(a));

  it("montre la lettre du capitaine et l'affaire", () => {
    expect(v.titre).toBe("The Last Note");
    expect(v.briefing.signature).toBe("Captain Hale");
  });

  it("donne les trois documents du depart, avec leur titre", () => {
    expect(v.cartes).toEqual([
      { id: "D1", genre: "document", titre: "The Beacon, Sunday edition" },
      { id: "D2", genre: "document", titre: "The doctor's report" },
      { id: "D4", genre: "document", titre: "The floor plan" },
    ]);
  });

  it("garde la regie fermee", () => {
    expect(v.lieux.find((l) => l.id === "regie")!.etat).toBe("ferme");
    expect(v.lieux.find((l) => l.id === "salle")!.etat).toBe("ouvert");
  });

  it("ne donne pas ce que cachent les personnages", () => {
    for (const p of v.personnages) expect(p).not.toHaveProperty("jeu");
  });

  it("annonce trois fils, neuf liens, trois gorgees", () => {
    expect(v.tailleTrio).toBe(3);
    expect(v.liens).toEqual({ trouves: 0, total: 9 });
    expect(v.cafe).toEqual({ reste: 3, indices: [] });
    expect(v.penalites).toBe(0);
    expect(v.fini).toBe(false);
  });
});

describe("ce que le navigateur ne recoit jamais", () => {
  it("ni les paires qui valent un lien, ni les cartes d'accord, meme a la fin de l'enquete", () => {
    const a = chargerAffaire("en");
    for (const p of [nouvellePartie(a), toutJouer(a, valider(a, [[1, 2, 3]]))])
      expect(JSON.stringify(vue(a, p))).not.toMatch(/"(aussi|accords|dire|donne|raisons?Juste|verite)"/);
  });
});

describe.each(LANGUES)("le cafe, %s", (langue) => {
  const a = chargerAffaire(langue);

  it("nomme les cartes par leur titre, jamais par le code du kit papier", () => {
    let p = joue(a, nouvellePartie(a), { type: "fouiller", lieu: "salle" });
    for (let i = 0; i < 3; i++) p = joue(a, p, { type: "boire" });
    const { indices } = vue(a, p).cafe;
    expect(indices).toHaveLength(3);
    for (const x of indices) expect(x).not.toMatch(/\b[DITX]\d/);
    // La troisieme gorgee montre les deux cartes : on doit pouvoir les retrouver.
    const l = a.liens.find((x) => x.n === p.indices[2].lien)!;
    const cites = [...l.indices[2].matchAll(/\(([DITX]\d+)\)/g)].map((m) => m[1]);
    expect(cites).toHaveLength(2);
    for (const c of vue(a, p).cartes) if (cites.includes(c.id)) expect(indices[2]).toContain(c.titre);
    expect(p.cartes.filter((c) => cites.includes(c)).length).toBeGreaterThan(0);
  });
});

describe("la vue en cours de partie", () => {
  const a = chargerAffaire("en");

  it("donne les heures de la grille et le nom court des lieux, que tout le monde connait", () => {
    const v = vue(a, nouvellePartie(a));
    expect(v.soiree).toEqual(a.soiree);
    expect(v.lieux.map((l) => l.court)).toEqual(a.lieux.map((l) => l.court));
  });

  it("dit ou un document a ete trouve, et rien pour ceux du depart", () => {
    const v = vue(a, joue(a, nouvellePartie(a), { type: "fouiller", lieu: "salle" }));
    expect(v.cartes.find((c) => c.id === "D3")!.lieu).toBe("salle");
    expect(v.cartes.find((c) => c.id === "D1")!.lieu).toBeUndefined();
  });

  it("marque les lieux fouilles, et montre le texte des cartes trouvees", () => {
    const v = vue(a, joue(a, nouvellePartie(a), { type: "fouiller", lieu: "salle" }));
    expect(v.lieux.find((l) => l.id === "salle")!.etat).toBe("fouille");
    expect(v.cartes.find((c) => c.id === "I1")).toEqual({
      id: "I1",
      genre: "indice",
      titre: "The coat check",
      texte: a.indices[0].texte,
      lieu: "salle",
    });
    expect(v.cartes.find((c) => c.id === "T9")).toMatchObject({ genre: "temoignage", titre: "A hundred and twenty people", qui: "salle" });
  });

  it("dit combien d'objets un lieu ouvert contient, et lesquels on tient, sans nommer les autres", () => {
    const ruelle = (p: Partie) => vue(a, p).lieux.find((l) => l.id === "ruelle")!;
    const depart = nouvellePartie(a);
    expect(ruelle(depart)).toMatchObject({ etat: "ouvert", objets: [null, null] });
    const un = joue(a, depart, { type: "ramasser", lieu: "ruelle", rang: 1 });
    expect(ruelle(un)).toMatchObject({ etat: "ouvert", objets: [null, "I8"] });
    const deux = joue(a, un, { type: "ramasser", lieu: "ruelle", rang: 0 });
    expect(ruelle(deux)).toMatchObject({ etat: "fouille", objets: ["I7", "I8"] });
    // Une porte fermee ne dit meme pas combien.
    expect(vue(a, depart).lieux.find((l) => l.id === "regie")!.objets).toEqual([]);
  });

  it("marque les suspects deja interroges", () => {
    const suspect = a.personnages.find((x) => !x.victime)!.id;
    const avant = vue(a, nouvellePartie(a));
    expect(avant.personnages.every((x) => !x.interroge)).toBe(true);
    const apres = vue(a, joue(a, nouvellePartie(a), { type: "interroger", qui: suspect }));
    expect(apres.personnages.filter((x) => x.interroge).map((x) => x.id)).toEqual([suspect]);
  });

  it("montre la regie ouverte et les cartes rouges apres le lien 4", () => {
    const v = vue(a, valider(a, [[1, 2, 4]]));
    expect(v.lieux.find((l) => l.id === "regie")!.etat).toBe("ouvert");
    const regie = (x: typeof v) => x.lieux.find((l) => l.id === "regie")!.texte;
    expect(regie(vue(a, nouvellePartie(a)))).toContain("Locked");
    expect(regie(v)).not.toContain("Locked");
    expect(v.cartes.find((c) => c.id === "X4")).toMatchObject({ genre: "confrontation", qui: "perrin" });
    expect(v.liens.trouves).toBe(3);
    expect(v.fils).toHaveLength(3);
  });

  it("donne le texte des indices bus, et la fin quand tout est trouve", () => {
    let p = jouer(a, nouvellePartie(a), { type: "boire" }).partie;
    expect(vue(a, p).cafe).toEqual({ reste: 2, indices: ["At 11:10, who was playing?"] });
    p = valider(a, [[1, 2, 3], [6, 7, 8], [4, 5], [9]], p);
    expect(vue(a, p).fini).toBe(true);
    expect(vue(a, p).tailleTrio).toBe(0);
  });

  it("parle francais avec l'affaire francaise", () => {
    const fr = chargerAffaire("fr");
    const v = vue(fr, nouvellePartie(fr));
    expect(v.langue).toBe("fr");
    expect(v.titre).toBe("La Dernière Note");
    expect(v.cartes[0].titre).toBe(fr.documents[0].nom);
  });
});

describe.each(PARTOUT)("rien ne fuit, affaire %i, en %s", (numero, langue) => {
  const a = chargerAffaire(langue, numero);

  it("dans aucune des parties possibles", () => {
    parcourir(a, (p) => sansFuite(a, p));
  });

  it("ni entre deux objets ramasses, et jamais le numero d'une carte absente", () => {
    let p = nouvellePartie(a);
    for (const lieu of a.lieux.filter((l) => !l.ferme))
      for (const rang of lieu.contient.keys()) {
        p = joue(a, p, { type: "ramasser", lieu: lieu.id, rang });
        sansFuite(a, p);
        const json = JSON.stringify(vue(a, p).lieux);
        for (const c of lieu.contient.slice(rang + 1)) expect(json).not.toContain(`"${c}"`);
      }
  });

  it("ni avant, ni apres chaque gorgee", () => {
    let p = toutJouer(a, nouvellePartie(a));
    while (p.valides.length < a.liens.length) {
      const trio = liensOuverts(a, new Set(p.valides)).slice(0, 3);
      sansFuite(a, p);
      p = jouer(a, p, { type: "boire" }).partie;
      sansFuite(a, p);
      p = valider(a, [trio], p);
    }
    sansFuite(a, p);
  });
});
