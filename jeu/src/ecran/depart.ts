/** Ce qu'on reprend du navigateur au chargement, en ne gardant que ce qui tient encore. */
import { RAISONS } from "../moteur/affaire";
import type { Fil } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import type { NoeudCarte } from "./contexte";
import { cleFil, type Positions } from "./memoire";

/** Ou poser la n-ieme carte punaisee, faute de mieux. */
export const place = (n: number) => ({ x: 40 + (n % 4) * 250, y: 60 + Math.floor(n / 4) * 170 });

export const noeud = (id: string, position: { x: number; y: number }): NoeudCarte => ({ id, type: "carte", position, data: {} });

/** Le tableau au chargement : les cartes deja placees, et celles que tient un fil valide. */
export function noeudsDepart(v: VuePartie, positions: Positions): NoeudCarte[] {
  const tenues = v.cartes.map((c) => c.id).filter((id) => positions[id] || v.fils.some((f) => f.de === id || f.vers === id));
  return tenues.map((id, i) => noeud(id, positions[id] ?? place(i)));
}

/** Les fils en attente qui tiennent encore : deux cartes tenues, une raison connue, pas deja valides. */
export function attenteDepart(v: VuePartie, fils: unknown): Fil[] {
  if (!Array.isArray(fils)) return [];
  const tenues = new Set(v.cartes.map((c) => c.id));
  const valides = new Set(v.fils.map((f) => cleFil(f.de, f.vers)));
  const vus = new Set<string>();
  return fils
    .filter((f): f is Fil => tenues.has(f?.de) && tenues.has(f?.vers) && f.de !== f.vers && RAISONS.includes(f.raison))
    .filter((f) => {
      const cle = cleFil(f.de, f.vers);
      if (valides.has(cle) || vus.has(cle)) return false;
      vus.add(cle);
      return true;
    })
    .slice(0, v.tailleTrio)
    .map(({ de, vers, raison }) => ({ de, vers, raison }));
}
