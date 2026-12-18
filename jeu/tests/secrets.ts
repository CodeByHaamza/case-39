import type { Affaire } from "../src/moteur/affaire";
import type { Partie } from "../src/moteur/partie";

/** Tout ce que le joueur ne doit pas lire dans cette partie. */
export function secrets(a: Affaire, p: Partie): string[] {
  const recus = new Set(p.indices.map((i) => `${i.lien}:${i.rang}`));
  const tient = new Set(p.cartes);
  return [
    ...a.liens.map((l) => l.dire),
    ...a.liens.flatMap((l) => l.indices.filter((_, rang) => !recus.has(`${l.n}:${rang}`))),
    a.verite.resume,
    a.verite.rate,
    ...a.verite.epilogue,
    ...a.verite.pourquoi_pas.map(([, x]) => x),
    ...a.verite.chronologie.map(([, x]) => x),
    ...a.bareme.map(([, x]) => x),
    ...a.personnages.flatMap((p) => (p.jeu ? [p.jeu.cache, p.jeu.veut] : [])),
    // La question pour presser un suspect : seulement avec la piece en main, et tant qu'il n'a pas avoue.
    ...a.personnages.flatMap(({ jeu }) => {
      if (!jeu) return [];
      const [piece, question, reponse] = jeu.presser;
      return tient.has(piece) && !tient.has(jeu.touche[piece]) ? [] : [question, reponse];
    }),
    ...[...a.indices, ...a.temoignages, ...a.confrontations].filter((c) => !tient.has(c.id)).map((c) => c.texte),
    ...a.documents.filter((d) => !tient.has(d.id)).map((d) => d.nom),
  ];
}
