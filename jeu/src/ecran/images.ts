"use client";
/** Les images que seul le serveur donne : les documents et les indices trouves. Chacune ne se demande qu'une fois. */
import { createContext, use, useEffect, useState } from "react";
import { image } from "./api";
import type { Langue } from "../moteur/langues";

export const Images = createContext<{ langue: Langue; sauvegarde: string } | null>(null);

const connues = new Map<string, Promise<string | null>>();

function chercher(langue: Langue, sauvegarde: string, id: string): Promise<string | null> {
  const cle = `${langue}:${id}`;
  const deja = connues.get(cle);
  if (deja) return deja;
  const demande = image(langue, sauvegarde, id).then((url) => {
    // Refusee ou ligne coupee : on pourra redemander.
    if (!url) connues.delete(cle);
    return url;
  });
  connues.set(cle, demande);
  return demande;
}

/** L'URL locale d'une image. undefined : en chargement ; null : refusee, ou rien a chercher. */
export function useImage(id: string | null): string | null | undefined {
  const { langue, sauvegarde } = use(Images)!;
  const [recue, setRecue] = useState<{ cle: string; url: string | null } | null>(null);
  const cle = `${langue}:${id}`;
  useEffect(() => {
    if (!id) return;
    let annule = false;
    void chercher(langue, sauvegarde, id).then((url) => {
      if (!annule) setRecue({ cle: `${langue}:${id}`, url });
    });
    return () => {
      annule = true;
    };
  }, [langue, sauvegarde, id]);
  if (!id) return null;
  return recue?.cle === cle ? recue.url : undefined;
}
