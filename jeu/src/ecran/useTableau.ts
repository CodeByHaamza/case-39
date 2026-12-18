"use client";
/**
 * Ce que le joueur range lui-meme : les cartes punaisees, les fils qu'il tend, et ses phrases.
 * Tout reste dans son navigateur. Le serveur ne voit les fils qu'une fois proposes.
 */
import { useCallback, useEffect, useRef, useState } from "react";
import type { Raison } from "../moteur/affaire";
import type { Fil } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import type { NoeudCarte } from "./contexte";
import { attenteDepart, LARGEUR_CARTE, noeud, noeudsDepart, placeLibre } from "./depart";
import { cleFil, memoire, type Notes } from "./memoire";
import { dejaProuve } from "./messages";
import { jouer } from "./son";
import type { PriseTableau } from "./Tableau";
import type { Textes } from "./textes";

export function useTableau(vue: VuePartie | null, t: Textes) {
  const [noeuds, setNoeuds] = useState<NoeudCarte[]>([]);
  const [attente, setAttente] = useState<Fil[]>([]);
  const [notes, setNotes] = useState<Notes>({});
  /** La carte d'ou part le fil qu'on tire. */
  const [tirage, setTirage] = useState<string | null>(null);
  /** Le fil tendu, dont il reste a dire la raison. */
  const [choix, setChoix] = useState<{ de: string; vers: string } | null>(null);
  const prise = useRef<PriseTableau>(null);

  // Les places se gardent une fois la carte posee, pas pendant qu'on la traine.
  useEffect(() => {
    if (vue && !noeuds.some((n) => n.dragging)) memoire.garderPositions(Object.fromEntries(noeuds.map((n) => [n.id, n.position])));
  }, [noeuds, vue]);

  useEffect(() => {
    if (vue) memoire.garderAttente(attente);
  }, [attente, vue]);

  function reprendre(v: VuePartie) {
    setNoeuds(noeudsDepart(v, memoire.positions()));
    setNotes(memoire.notes());
    setAttente(attenteDepart(v, memoire.attente()));
  }

  function vider() {
    setNoeuds([]);
    setAttente([]);
    setNotes({});
    setTirage(null);
    setChoix(null);
  }

  function punaiser(id: string, ou?: { x: number; y: number }) {
    setNoeuds((n) => (n.some((x) => x.id === id) ? n : [...n, noeud(id, ou ?? placeLibre(n))]));
  }

  const depunaiser = (id: string) => setNoeuds((n) => n.filter((x) => x.id !== id));

  /** Une carte lachee en ce point de l'ecran : sur le tableau elle se punaise la, ailleurs elle retourne dans la pile. */
  function deposer(id: string, x: number, y: number) {
    const ou = prise.current?.sous(x, y);
    // La punaise arrive sous le doigt, au milieu du haut de la carte.
    if (!ou) return;
    jouer("punaise");
    punaiser(id, { x: ou.x - LARGEUR_CARTE / 2, y: ou.y - 12 });
  }

  // Toujours la meme fonction : chaque fil du tableau la porte, et se redessinerait sinon.
  const retirerFil = useCallback((cle: string) => setAttente((a) => a.filter((f) => cleFil(f.de, f.vers) !== cle)), []);

  /** Tend un fil entre deux cartes, et demande ce qui cloche. Rend ce qui l'en empeche, ou null. */
  function relier(de: string, vers: string): string | null {
    setTirage(null);
    if (!vue || de === vers) return null;
    const cle = cleFil(de, vers);
    if (vue.fils.some((f) => cleFil(f.de, f.vers) === cle)) return dejaProuve({ de, vers }, vue, t);
    if (attente.some((f) => cleFil(f.de, f.vers) === cle)) return t.enDouble;
    // Tout est prouve, ou l'affaire est close : il n'y a plus de fil a poser.
    if (vue.tailleTrio === 0) return vue.fin ? t.affaireClose : t.fini;
    if (attente.length >= vue.tailleTrio) return t.tropDeFils;
    setChoix({ de, vers });
    return null;
  }

  function poserFil(raison: Raison, note: string) {
    if (!choix) return;
    jouer("punaise");
    jouer("fil", { dans: 0.12 });
    // Reliees depuis la lecture, les deux cartes n'etaient peut-etre pas au tableau.
    punaiser(choix.de);
    punaiser(choix.vers);
    setAttente((a) => [...a, { ...choix, raison }]);
    const cle = cleFil(choix.de, choix.vers);
    const suite = { ...notes };
    if (note) suite[cle] = note;
    else delete suite[cle];
    setNotes(suite);
    memoire.garderNotes(suite);
    setChoix(null);
  }

  return {
    prise,
    noeuds,
    setNoeuds,
    attente,
    notes,
    tirage,
    setTirage,
    choix,
    reprendre,
    vider,
    punaiser,
    depunaiser,
    deposer,
    relier,
    poserFil,
    surLeTableau: (id: string) => noeuds.some((n) => n.id === id),
    tenueParUnFil: (id: string) => [...(vue?.fils ?? []), ...attente].some((f) => f.de === id || f.vers === id),
    annulerChoix: () => setChoix(null),
    retirerFil,
    viderAttente: () => setAttente([]),
  };
}
