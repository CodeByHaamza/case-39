import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { correspond, explorer, liensOuverts, lieuxOuverts, piecesVisibles } from "../src/moteur/regles";
import { chargerAffaire, FICHIERS, LANGUES, type Langue } from "./outils";

interface EtatPython {
  valides: number[];
  visibles: string[];
  ouverts: number[];
}

const ETATS = fileURLToPath(new URL("../../atelier/etats.py", import.meta.url));

/** Ce que verifier.py voit, etat par etat. PYTHON choisit l'executable. */
function oracle(langue: Langue): { etats: EtatPython[]; courts: number; bloques: number } {
  const r = spawnSync(process.env.PYTHON ?? "python", [ETATS, fileURLToPath(FICHIERS[langue])], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`atelier/etats.py a echoue : ${r.stderr || r.error?.message}`);
  return JSON.parse(r.stdout);
}

const cle = (valides: number[]) => [...valides].sort((x, y) => x - y).join(",");

describe.each(LANGUES)("les regles en %s, comparees a verifier.py", (langue) => {
  const a = chargerAffaire(langue);
  const py = oracle(langue);
  const ts = explorer(a);

  it("parcourent les memes 59 etats", () => {
    expect(py.etats).toHaveLength(59);
    expect(ts.etats).toHaveLength(59);
    expect(new Set(ts.etats.map(cle))).toEqual(new Set(py.etats.map((e) => cle(e.valides))));
  });

  it("voient les memes pieces dans chaque etat", () => {
    for (const e of py.etats) expect([...piecesVisibles(a, new Set(e.valides))].sort(), cle(e.valides)).toEqual(e.visibles);
  });

  it("ouvrent les memes liens dans chaque etat", () => {
    for (const e of py.etats) expect(liensOuverts(a, new Set(e.valides)), cle(e.valides)).toEqual(e.ouverts);
  });

  it("comptent 18 moments a moins de trois liens, et aucune partie bloquee", () => {
    expect(py.courts).toBe(18);
    expect(ts.courts).toBe(18);
    expect(ts.bloques).toBe(0);
    expect(py.bloques).toBe(0);
  });

  it("ouvrent les liens 1, 2, 3, 4, 7 et 8 au depart", () => {
    expect(liensOuverts(a, new Set())).toEqual([1, 2, 3, 4, 7, 8]);
  });
});

describe("les lieux", () => {
  const a = chargerAffaire("en");

  it("gardent la regie fermee jusqu'au lien 4", () => {
    expect(lieuxOuverts(a, new Set([1, 2, 3])).has("regie")).toBe(false);
    expect([...lieuxOuverts(a, new Set([4]))].sort()).toEqual(["bureau", "loge", "regie", "ruelle", "salle"]);
  });
});

describe("une paire de cartes", () => {
  const a = chargerAffaire("en");
  const lien = (n: number) => a.liens.find((l) => l.n === n)!;

  it("correspond a son lien dans les deux sens", () => {
    expect(correspond(lien(1), "T2", "D3")).toBe(true);
    expect(correspond(lien(1), "D3", "T2")).toBe(true);
  });

  it("accepte chacune des secondes pieces possibles", () => {
    for (const b of ["I1", "X2", "I7", "I8"]) expect(correspond(lien(7), "T7", b)).toBe(true);
  });

  it("accepte aussi les autres paires qui disent la meme chose, dans les deux sens", () => {
    const l = { ...lien(1), aussi: [["I1", "I2"]] as [string, string][] };
    expect(correspond(l, "I1", "I2")).toBe(true);
    expect(correspond(l, "I2", "I1")).toBe(true);
    expect(correspond(l, "I1", "D3")).toBe(false);
    expect(correspond(l, "T2", "D3")).toBe(true);
  });

  it("ne correspond pas a une autre paire", () => {
    expect(correspond(lien(1), "T2", "D5")).toBe(false);
    expect(correspond(lien(1), "D3", "I1")).toBe(false);
  });
});
