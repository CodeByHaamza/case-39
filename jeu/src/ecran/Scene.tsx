"use client";
/** Une scene plein ecran, par-dessus l'enquete. Echap en sort. */
import { useEffect, useRef, type ReactNode } from "react";
import styles from "./scene.module.css";

interface Props {
  titre: string;
  onFermer: () => void;
  children: ReactNode;
  className?: string;
}

export function Scene({ titre, onFermer, children, className }: Props) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);

  return (
    <dialog ref={ref} aria-label={titre} className={`${styles.scene} ${className ?? ""}`} onClose={onFermer}>
      {children}
    </dialog>
  );
}
