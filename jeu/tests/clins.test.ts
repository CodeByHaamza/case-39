import { describe, expect, it } from "vitest";
import { estCypher } from "../src/ecran/clins";

describe("une requete Cypher dans le carnet", () => {
  it.each(["MATCH (n) RETURN n", "match(n) return n;", "Sam ment.\nMATCH (p:Personne) RETURN p.nom LIMIT 3"])("se reconnait : %s", (x) => {
    expect(estCypher(x)).toBe(true);
  });

  it.each(["", "The times match. Return to Sam.", "MATCH (n)", "return n"])("ne se confond pas avec une note : %s", (x) => {
    expect(estCypher(x)).toBe(false);
  });
});
