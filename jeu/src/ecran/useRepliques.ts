"use client";
/** Une suite de repliques : chacune se tape, se tait un instant, et laisse la place a la suivante. */
import { useEffect, useState } from "react";
import type { Humeur } from "../moteur/dialogue";

export interface Ligne {
  /** "moi" : l'inspecteur. "lui" : celui d'en face. */
  qui: "moi" | "lui";
  texte: string;
  humeur: Humeur;
  /** L'inspecteur tient quelque chose : ses verres s'allument. */
  eclat?: boolean;
}

const SILENCE = 650;

export function useRepliques(depart: Ligne[]) {
  const [etat, setEtat] = useState({ lignes: depart, rang: 0, cle: 0, fini: false });
  const { lignes, rang, cle, fini } = etat;
  const derniere = rang === lignes.length - 1;

  const passer = () => setEtat((e) => (e.rang < e.lignes.length - 1 ? { ...e, rang: e.rang + 1, cle: e.cle + 1, fini: false } : e));
  const finir = () => setEtat((e) => ({ ...e, fini: true }));

  useEffect(() => {
    if (!fini || derniere) return;
    const id = setTimeout(passer, SILENCE);
    return () => clearTimeout(id);
  }, [fini, derniere, cle]);

  return {
    ligne: lignes[rang],
    rang,
    cle,
    fini,
    /** Tout est dit : c'est au joueur. */
    termine: fini && derniere,
    finir,
    /** Un clic : finir la replique en cours, ou passer a la suivante. */
    suite: () => (fini ? passer() : finir()),
    dire: (l: Ligne[]) => setEtat((e) => ({ lignes: l, rang: 0, cle: e.cle + 1, fini: false })),
  };
}
