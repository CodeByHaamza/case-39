"use client";
/**
 * Une fenetre, ici, c'est un objet pose sur la table de l'inspecteur : une lettre, un carnet, une serviette en papier.
 * On le quitte avec Echap, d'un clic sur la table, ou avec les boutons, qui restent sous les yeux quand l'objet defile.
 */
import type { ReactNode } from "react";
import commun from "./commun.module.css";
import styles from "./fenetre.module.css";
import { useModale } from "./useModale";

interface Props {
  titre: string;
  onFermer: () => void;
  /** Les boutons, poses devant l'objet. */
  pied: ReactNode;
  children: ReactNode;
  className?: string;
  /** Sur quoi l'objet est pose. */
  fond?: "table" | "liege";
}

export function Fenetre({ titre, onFermer, pied, children, className, fond = "table" }: Props) {
  return (
    <dialog
      {...useModale(onFermer)}
      aria-label={titre}
      className={styles.fenetre}
      data-fond={fond}
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer();
      }}
    >
      <div className={`${styles.objet} ${className ?? ""}`}>{children}</div>
      <div className={`${commun.boutons} ${styles.pied}`}>{pied}</div>
    </dialog>
  );
}
