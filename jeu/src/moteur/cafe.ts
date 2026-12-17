/**
 * Le cafe : trois gorgees pour toute l'affaire, chacune achete un indice.
 * Sur papier, le meneur choisit « le lien dont ils sont le plus proches ». Ici, c'est le moteur.
 */
import type { Affaire } from "./affaire";
import type { Partie } from "./partie";
import { liensOuverts } from "./regles";

export const GORGEES = 3;

/**
 * Le lien que sert la prochaine gorgee : le meme que la derniere tant qu'il reste ouvert,
 * sinon celui dont le joueur tient le plus de pieces, puis le plus petit numero. Null s'il n'y a plus rien.
 */
export function lienPourCafe(a: Affaire, p: Partie): number | null {
  const servis = (n: number) => p.indices.filter((i) => i.lien === n).length;
  const candidats = liensOuverts(a, new Set(p.valides)).filter((n) => servis(n) < 3);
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
