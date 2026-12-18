"use client";
/** Une fenetre par-dessus l'ecran : Echap ou un clic a cote la ferme. */
import type { ReactNode } from "react";
import styles from "./fenetre.module.css";
import { useModale } from "./useModale";

interface Props {
  titre: string;
  onFermer: () => void;
  children: ReactNode;
  className?: string;
}

export function Fenetre({ titre, onFermer, children, className }: Props) {
  return (
    <dialog
      {...useModale(onFermer)}
      aria-label={titre}
      className={`${styles.fenetre} ${className ?? ""}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
    >
      <div className={styles.dedans}>{children}</div>
    </dialog>
  );
}
