"use client";
/** Ouvre un <dialog> a l'arrivee du composant, et previent quand le joueur le ferme (Echap). */
import { useEffect, useRef, type SyntheticEvent } from "react";

export function useModale(onFermer: () => void) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) {
      d.showModal();
      // Le navigateur vise le premier bouton, et fait defiler jusqu'a lui : on remet le debut sous les yeux.
      d.scrollTop = 0;
      // Sauf si la fenetre a mieux a viser : l'inspecteur, par exemple, avant le panneau de la sortie.
      d.querySelector<HTMLElement>("[data-premier]")?.focus({ preventScroll: true });
    }
    return () => d?.close();
  }, []);

  // « close » arrive en retard : si la fenetre a deja quitte la page, ou s'est rouverte
  // (le mode strict de React, en developpement), ce n'est pas le joueur qui l'a fermee.
  const onClose = (e: SyntheticEvent<HTMLDialogElement>) => {
    if (e.target === e.currentTarget && e.currentTarget.isConnected && !e.currentTarget.open) onFermer();
  };
  return { ref, onClose };
}
