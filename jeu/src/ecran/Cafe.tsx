"use client";
/** Le cafe : ce qu'il reste dans la tasse, ce qu'une gorgee coute, et tout ce qu'il a deja dit. */
import { useState } from "react";
import type { VuePartie } from "../moteur/vue";
import styles from "./cafe.module.css";
import commun from "./commun.module.css";
import { Fenetre } from "./Fenetre";
import { Tasse } from "./Tasse";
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
    <Fenetre titre={t.cafe} onFermer={onFermer} className={styles.cafe}>
      <div className={styles.tete}>
        <Tasse reste={reste} className={styles.tasse} />
        <div>
          <h2>{t.cafe}</h2>
          <p>{vue.fini ? t.cafeFini : t.cafeRegle}</p>
          <strong>{reste > 0 ? t.tasses(reste) : t.froid}</strong>
        </div>
      </div>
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
      <div className={commun.boutons}>
        <button disabled={occupe || vue.fini || reste === 0} onClick={async () => setRate(!(await onBoire()))}>
          {t.boire}
        </button>
        <button onClick={onFermer}>{t.fermer}</button>
      </div>
    </Fenetre>
  );
}
