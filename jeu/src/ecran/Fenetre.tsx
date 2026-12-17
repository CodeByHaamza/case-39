"use client";
/** Une fenetre par-dessus l'ecran : Echap ou un clic a cote la ferme. */
import { useEffect, useRef, type ReactNode } from "react";
import styles from "./enquete.module.css";

export function Fenetre({ titre, onFermer, children }: { titre: string; onFermer: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={titre}
      className={styles.fenetre}
      onClose={onFermer}
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
    >
      <div className={styles.dedans}>{children}</div>
    </dialog>
  );
}
