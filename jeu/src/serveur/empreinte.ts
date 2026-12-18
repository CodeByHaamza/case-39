/**
 * L'empreinte d'une affaire : ce qui decide d'une partie (lieux, cartes, liens), pas ses textes.
 * Une sauvegarde la garde ; si l'affaire change, le serveur le voit avant de rejouer.
 * Elle est la meme dans toutes les langues, puisque la structure l'est.
 */
import "server-only";
import { createHash } from "node:crypto";
import type { Affaire } from "../moteur/affaire";

export function empreinte(a: Affaire): string {
  const structure = {
    personnages: a.personnages.map((p) => [p.id, Boolean(p.victime)]),
    lieux: a.lieux.map((l) => [l.id, l.contient]),
    indices: a.indices.map((i) => [i.id, i.lieu]),
    temoignages: a.temoignages.map((t) => [t.id, t.qui]),
    confrontations: a.confrontations.map((c) => [c.id, c.qui, c.donne]),
    documents: a.documents.map((d) => d.id),
    liens: a.liens.map((l) => [l.n, l.a, l.b, l.raison, l.donne, l.indices.length, l.aussi ?? []]),
    accords: a.accords ?? [],
    // Absentes quand l'affaire n'en a pas : les parties commencees avant elles gardent leur empreinte.
    ...(a.empreintes && { empreintes: a.empreintes.map((e) => [e.id, e.sur, e.qui]) }),
  };
  return createHash("sha256").update(JSON.stringify(structure)).digest("hex").slice(0, 16);
}
