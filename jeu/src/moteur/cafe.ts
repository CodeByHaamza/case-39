/**
 * Le cafe : trois gorgees pour toute l'affaire, chacune achete un indice.
 * Sur papier, le meneur choisit « le lien dont ils sont le plus proches ». Ici, c'est le moteur.
 */
import type { Affaire } from "./affaire";
import type { Paire, Partie } from "./partie";
import { correspond, liensOuverts } from "./regles";

export const GORGEES = 3;

/**
 * Le lien que sert la prochaine gorgee : le meme que la derniere tant qu'il reste ouvert,
 * sinon celui dont le joueur tient le plus de pieces, puis le plus petit numero. Null s'il n'y a plus rien.
 * Un fil deja tendu n'a pas besoin d'aide, sauf s'il ne reste que ceux-la.
 */
export function lienPourCafe(a: Affaire, p: Partie, tendus: Paire[] = []): number | null {
  const servis = (n: number) => p.indices.filter((i) => i.lien === n).length;
  const ouverts = liensOuverts(a, new Set(p.valides)).filter((n) => servis(n) < 3);
  const cherches = ouverts.filter(
    (n) =>
      !tendus.some((f) =>
        correspond(
          a.liens.find((l) => l.n === n)!,
          f.de,
          f.vers,
        ),
      ),
  );
  const candidats = cherches.length ? cherches : ouverts;
  if (!candidats.length) return null;

  const dernier = p.indices.at(-1)?.lien;
  if (dernier !== undefined && candidats.includes(dernier)) return dernier;

  const tient = new Set(p.cartes);
  const proximite = (n: number) => {
    const l = a.liens.find((x) => x.n === n)!;
    return (tient.has(l.a) ? 1 : 0) + (l.b.some((b) => tient.has(b)) ? 1 : 0);
  };
  return [...candidats].sort((x, y) => proximite(y) - proximite(x) || x - y)[0];
}
