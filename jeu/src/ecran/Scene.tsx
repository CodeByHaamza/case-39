"use client";
/** Une scene plein ecran, par-dessus l'enquete. Echap en sort. */
import type { ReactNode } from "react";
import styles from "./scene.module.css";
import { useModale } from "./useModale";

interface Props {
  titre: string;
  onFermer: () => void;
  children: ReactNode;
  className?: string;
}

export function Scene({ titre, onFermer, children, className }: Props) {
  return (
    <dialog {...useModale(onFermer)} aria-label={titre} className={`${styles.scene} ${className ?? ""}`}>
      {children}
    </dialog>
  );
}
