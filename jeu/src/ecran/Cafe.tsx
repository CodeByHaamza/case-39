"use client";
/** Le cafe, sur sa serviette en papier : chaque gorgee y laisse un rond, et ce qu'elle a fait comprendre. */
import { useState } from "react";
import type { VuePartie } from "../moteur/vue";
import styles from "./cafe.module.css";
import { Fenetre } from "./Fenetre";
import { PLEINE, Tasse } from "./Tasse";
import type { Textes } from "./textes";

interface Props {
  vue: VuePartie;
  t: Textes;
  occupe: boolean;
  /** Ce que le serveur vient de repondre. */
  message: string;
  /** Rend faux si la gorgee n'est pas passee. */
  onBoire: () => Promise<boolean>;
  onFermer: () => void;
}

export function Cafe({ vue, t, occupe, message, onBoire, onFermer }: Props) {
  const { reste, indices } = vue.cafe;
  const [rate, setRate] = useState(false);
  return (
    <Fenetre
      titre={t.cafe}
      onFermer={onFermer}
      className={styles.cafe}
      pied={
        <>
          <button disabled={occupe || vue.fini || reste === 0} onClick={async () => setRate(!(await onBoire()))}>
            {t.boire}
          </button>
          <button onClick={onFermer}>{t.fermer}</button>
        </>
      }
    >
      <div className={styles.serviette}>
        {Array.from({ length: PLEINE - reste }, (_, i) => (
          <i key={i} className={styles.rond} aria-hidden="true" />
        ))}
        <h2>{t.cafe}</h2>
        <p>{vue.fini ? t.cafeFini : t.cafeRegle}</p>
        <strong>{reste > 0 ? t.tasses(reste) : t.froid}</strong>
        {indices.length > 0 && (
          <section>
            <h3>{t.indices}</h3>
            <ol aria-live="polite">
              {indices.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ol>
          </section>
        )}
        <p role="status" className={styles.message}>
          {rate && message}
        </p>
      </div>
      <Tasse reste={reste} className={styles.tasse} />
    </Fenetre>
  );
}
