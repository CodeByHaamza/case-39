/** Ce qu'on reprend du navigateur au chargement, en ne gardant que ce qui tient encore. */
import { RAISONS } from "../moteur/affaire";
import type { Fil } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import type { NoeudCarte, NoeudVisage } from "./contexte";
import { cleFil, type Positions } from "./memoire";

/** En accord avec .carte, dans tableau.module.css. */
export const LARGEUR_CARTE = 200;
/** La plus haute, un document. */
const HAUTEUR_CARTE = 300;

/** Ou poser la n-ieme carte punaisee, faute de mieux. */
export const place = (n: number) => ({ x: 40 + (n % 4) * 250, y: 60 + Math.floor(n / 4) * 310 });

export const noeud = (id: string, position: { x: number; y: number }): NoeudCarte => ({ id, type: "carte", position, data: {} });

/** La premiere case de la grille ou une carte n'en couvre aucune autre. */
export function placeLibre(noeuds: NoeudCarte[]): { x: number; y: number } {
  for (let i = 0; ; i++) {
    const p = place(i);
    const couvre = (n: NoeudCarte) => Math.abs(n.position.x - p.x) < LARGEUR_CARTE && Math.abs(n.position.y - p.y) < HAUTEUR_CARTE;
    if (!noeuds.some(couvre)) return p;
  }
}

/** Le tableau au chargement : les cartes deja placees, et celles que tient un fil valide. */
export function noeudsDepart(v: VuePartie, positions: Positions): NoeudCarte[] {
  const tenues = v.cartes.map((c) => c.id);
  const placees = tenues.filter((id) => positions[id]).map((id) => noeud(id, positions[id]));
  const filees = tenues.filter((id) => !positions[id] && v.fils.some((f) => f.de === id || f.vers === id));
  const tout = [...placees];
  for (const id of filees) tout.push(noeud(id, placeLibre(tout)));
  return tout;
}

/** Au-dessus des cartes : la victime, et celui qui l'a tuee. Vide tant que personne n'est accuse. */
export function visagesFin(v: VuePartie, noeuds: NoeudCarte[]): NoeudVisage[] {
  if (!v.fin) return [];
  const x = Math.min(...noeuds.map((n) => n.position.x), 40);
  const y = Math.min(...noeuds.map((n) => n.position.y), 60) - 300;
  const ids = [v.personnages.find((p) => p.victime)!.id, v.fin.verite.coupable];
  return ids.map((qui, i) => ({
    id: `visage-${qui}`,
    type: "visage",
    position: { x: x + i * 560, y },
    data: { qui, nom: v.personnages.find((p) => p.id === qui)!.nom },
    // Sa taille est connue d'avance. `measured` compte : sans lui, React Flow oublie ou s'accroche le trait.
    width: 190,
    height: 230,
    measured: { width: 190, height: 230 },
    draggable: false,
  }));
}

/** Vrai des la premiere fouille ou le premier suspect : sinon, on ouvre le dossier par la lettre du capitaine. */
export const commencee = (v: VuePartie) => v.lieux.some((l) => l.etat === "fouille") || v.personnages.some((p) => p.interroge);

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
