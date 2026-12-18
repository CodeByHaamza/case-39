"use client";
/** Les reglages du joueur, gardes dans le navigateur. Sans avis de sa part, on suit son systeme pour les mouvements. */
import { useSyncExternalStore } from "react";
import { memoire } from "./memoire";

export interface Reglages {
  /** La vitesse du texte, de 0 a 1. A 1, il arrive d'un coup. */
  vitesse: number;
  /** Le volume de la pluie, de 0 a 1. */
  pluie: number;
  /** Le volume des bruits et des voix, de 0 a 1. */
  sons: number;
  /** Le volume de la musique, de 0 a 1. */
  musique: number;
  /** Les animations : oui, non, ou null pour suivre le systeme. */
  mouvements: boolean | null;
}

export const DEFAUT: Reglages = { vitesse: 0.5, pluie: 0.35, sons: 0.6, musique: 0.5, mouvements: null };

const entre0et1 = (x: unknown, defaut: number) => (typeof x === "number" && !Number.isNaN(x) ? Math.min(1, Math.max(0, x)) : defaut);

/** Remet d'aplomb ce qui vient du navigateur : on ne sait pas qui y a touche. */
export function propre(x: unknown): Reglages {
  const o = (typeof x === "object" && x !== null ? x : {}) as Record<string, unknown>;
  return {
    vitesse: entre0et1(o.vitesse, DEFAUT.vitesse),
    pluie: entre0et1(o.pluie, DEFAUT.pluie),
    sons: entre0et1(o.sons, DEFAUT.sons),
    musique: entre0et1(o.musique, DEFAUT.musique),
    mouvements: typeof o.mouvements === "boolean" ? o.mouvements : null,
  };
}

export const msParLettre = (vitesse: number) => (vitesse >= 1 ? 0 : Math.round(6 + 50 * (1 - vitesse)));

const CALME = "(prefers-reduced-motion: reduce)";
const ecoutes = new Set<() => void>();
let courant: Reglages | null = null;

const lire = () => (courant ??= propre(memoire.reglages()));

export function regler(change: Partial<Reglages>) {
  courant = propre({ ...lire(), ...change });
  memoire.garderReglages(courant);
  ecoutes.forEach((f) => f());
}

function ecouter(f: () => void) {
  const media = window.matchMedia(CALME);
  ecoutes.add(f);
  media.addEventListener("change", f);
  return () => {
    ecoutes.delete(f);
    media.removeEventListener("change", f);
  };
}

/** Les reglages, et ce qu'on en tire : `calme` (pas d'animation) et `ms` par lettre. */
export function useReglages(): Reglages & { calme: boolean; ms: number } {
  const r = useSyncExternalStore(ecouter, lire, () => DEFAUT);
  const systeme = useSyncExternalStore(
    ecouter,
    () => window.matchMedia(CALME).matches,
    () => false,
  );
  const calme = r.mouvements === null ? systeme : !r.mouvements;
  return { ...r, calme, ms: calme ? 0 : msParLettre(r.vitesse) };
}
