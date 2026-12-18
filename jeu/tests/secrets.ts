import type { Affaire } from "../src/moteur/affaire";
import type { Partie } from "../src/moteur/partie";

/** Les repliques de la fin : avant l'accusation, elles diraient qui craque. */
function scene(a: Affaire): string[] {
  const { ouverture, depose, coupable, dementis } = a.verite.confrontation;
  const { accueil, aveu, doute, ...postes } = coupable;
  return [
    ouverture,
    ...Object.values(depose),
    ...[accueil, aveu, doute, ...Object.values(dementis), ...Object.values(postes).flatMap((p) => [p.juste, p.faux])].map(
      ([texte]) => texte,
    ),
  ];
}

/** Tout ce que le joueur ne doit pas lire dans cette partie. */
export function secrets(a: Affaire, p: Partie): string[] {
  const recus = new Set(p.indices.map((i) => `${i.lien}:${i.rang}`));
  const tient = new Set(p.cartes);
  return [
    ...a.liens.map((l) => l.dire),
    ...a.liens.flatMap((l) => l.indices.filter((_, rang) => !recus.has(`${l.n}:${rang}`))),
    ...scene(a),
    ...(p.valides.length < a.liens.length ? a.accusation.defi : []),
    a.verite.resume,
    a.verite.rate,
    ...a.verite.epilogue,
    // Le duel et les fins diraient qui degaine, et qui est innocent.
    a.verite.duel.annonce[0],
    a.verite.duel.geste,
    ...(a.verite.duel.course ?? []),
    ...Object.values(a.verite.duel.apres),
    ...Object.values(a.verite.fins).flatMap((f) => [...f.epilogue, ...f.plans.map(([, , t]) => t)]),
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
    // A qui est une empreinte : seulement une fois le bon doigt trouve.
    ...(a.empreintes ?? []).filter((e) => !tient.has(e.id)).flatMap((e) => [e.texte, e.nom]),
    // Le coup de telephone du debut ne passe qu'une fois, a part, quand l'affaire s'ouvre.
    ...(a.prologue ? [...Object.values(a.prologue.selon), ...a.prologue.suite] : []),
    // Ce qu'on dit quand une porte s'ouvre : la carte qui l'ouvre est en main, ou pas.
    ...a.lieux.flatMap((l) => (l.annonce && !a.confrontations.some((c) => tient.has(c.id) && c.donne.includes(l.id)) ? l.annonce : [])),
    // Le decor d'un lieu ferme ne passe que par /api/lieu, qui regarde d'abord la porte.
    ...a.lieux.flatMap(({ decor }) => (decor ? [decor.vide, ...Object.values(decor.remarques)] : [])),
  ];
}
