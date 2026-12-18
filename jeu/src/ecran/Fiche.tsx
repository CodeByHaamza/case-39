/** Une fiche du dossier : la photo, ce qu'on en sait, et un trombone pour tenir le tout. */
import type { ReactNode } from "react";
import type { Humeur } from "../moteur/dialogue";
import type { Carte } from "../moteur/vue";
import styles from "./fiche.module.css";
import { Photo } from "./Photo";
import type { Textes } from "./textes";

interface Props {
  carte: Carte;
  t: Textes;
  /** D'ou vient la piece, ou qui parle. */
  origine?: string;
  humeur?: Humeur;
  /** En petit, dans un coin du dialogue. */
  petite?: boolean;
  /** Le texte. Sans lui, la fiche ne dit que son titre. */
  children?: ReactNode;
}

function Trombone() {
  const fil = "M27 30V74a11 11 0 0 1-22 0V17a8.5 8.5 0 0 1 17 0V66a4.5 4.5 0 0 1-9 0V30";
  return (
    <svg className={styles.trombone} viewBox="0 0 32 90" data-testid="trombone" aria-hidden="true">
      <path d={fil} stroke="#0c0b0a" strokeWidth="6" />
      <path d={fil} stroke="#d6d1c6" strokeWidth="3" />
    </svg>
  );
}

export function Fiche({ carte, t, origine, humeur, petite, children }: Props) {
  return (
    <article className={styles.fiche} data-genre={carte.genre} data-petite={petite} aria-label={carte.titre}>
      <div className={styles.cliche} data-testid="cliche">
        <Photo carte={carte} humeur={humeur} className={styles.image} />
        <Trombone />
      </div>
      <div className={styles.papier} data-testid="papier">
        <small>{t.genres[carte.genre]}</small>
        <h2>{carte.titre}</h2>
        {origine && <em>{origine}</em>}
        {children && <p>{children}</p>}
      </div>
    </article>
  );
}
