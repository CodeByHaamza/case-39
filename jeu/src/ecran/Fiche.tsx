/** Une fiche du dossier : la photo, ce qu'on en sait, et un trombone pour tenir le tout. */
import type { ReactNode } from "react";
import type { Humeur } from "../moteur/dialogue";
import type { Carte } from "../moteur/vue";
import styles from "./fiche.module.css";
import { Photo } from "./Photo";
import type { Textes } from "./textes";
import { Trombone } from "./Trombone";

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

export function Fiche({ carte, t, origine, humeur, petite, children }: Props) {
  return (
    <article className={styles.fiche} data-genre={carte.genre} data-petite={petite} aria-label={carte.titre}>
      <div className={styles.cliche} data-testid="cliche">
        <Photo carte={carte} humeur={humeur} className={styles.image} />
        <Trombone className={styles.trombone} />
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
