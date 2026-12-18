/**
 * La grille de la nuit : qui etait ou, de cinq en cinq minutes. Au crayon ce qu'on te dit,
 * a l'encre ce que tu prouves. C'est le joueur qui la remplit ; elle ne quitte pas son navigateur.
 */
export interface Case {
  lieu: string;
  /** Vrai a l'encre, faux au crayon. */
  sur: boolean;
}

/** Une cle par case : "clara@3" est la quatrieme heure de Clara. */
export type Grille = Record<string, Case>;

export const cleCase = (qui: string, heure: number) => `${qui}@${heure}`;

/** Pose la meme chose dans plusieurs cases. null efface. */
export function peindre(g: Grille, cles: string[], quoi: Case | null): Grille {
  const suite = { ...g };
  for (const cle of cles) {
    if (quoi) suite[cle] = quoi;
    else delete suite[cle];
  }
  return suite;
}

/** Un clic sur une case : y remettre ce qui y est deja l'efface. */
export function noter(g: Grille, cle: string, quoi: Case | null): Grille {
  const deja = g[cle];
  return peindre(g, [cle], quoi && deja?.lieu === quoi.lieu && deja.sur === quoi.sur ? null : quoi);
}

/** Ce qu'on reprend du navigateur : seulement des gens, des heures et des lieux de l'affaire. */
export function grillePropre(x: unknown, existe: { qui: string[]; heures: number; lieux: string[] }): Grille {
  if (typeof x !== "object" || x === null) return {};
  const cles = new Set(existe.qui.flatMap((q) => Array.from({ length: existe.heures }, (_, i) => cleCase(q, i))));
  return Object.fromEntries(
    Object.entries(x as Record<string, Partial<Case> | null>)
      .filter(([cle, c]) => cles.has(cle) && existe.lieux.includes(c?.lieu ?? ""))
      .map(([cle, c]) => [cle, { lieu: c!.lieu!, sur: c!.sur === true }]),
  );
}
