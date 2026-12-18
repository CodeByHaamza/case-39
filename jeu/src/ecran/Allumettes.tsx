/** Reprendre a zero : une pochette d'allumettes, et une question claire. On peut toujours dire non. */
import styles from "./allumettes.module.css";
import { Fenetre } from "./Fenetre";
import type { Textes } from "./textes";

/** Il en manque deux : l'inspecteur fume. */
const RESTE = [0, 1, 2, 3, 5, 6, 8, 9, 10, 11];

export function Allumettes({ t, onBruler, onGarder }: { t: Textes; onBruler: () => void; onGarder: () => void }) {
  return (
    <Fenetre
      titre={t.recommencer}
      onFermer={onGarder}
      className={styles.pochette}
      pied={
        <>
          <button onClick={onBruler}>{t.recommencerOui}</button>
          <button data-premier onClick={onGarder}>
            {t.recommencerNon}
          </button>
        </>
      }
    >
      <div className={styles.rabat}>
        <h2>{t.recommencerTitre}</h2>
        <p>{t.recommencerPerte}</p>
      </div>
      <svg viewBox="0 0 240 92" aria-hidden="true">
        <path d="M0 40h240v52H0z" fill="#8f0c1e" />
        {RESTE.map((i) => (
          <g key={i} transform={`translate(${13 + i * 18.5} ${i % 3 === 1 ? 3 : 0})`}>
            <path d="M0 16h9v76H0z" fill="#e6c79a" />
            <path d="M6 16h3v76H6z" fill="#b9945f" />
            <path d="M4.5 0q7 0 7 11t-5 11h-4q-5 0-5-11t7-11z" fill="#d8142b" />
            <path d="M2 4q2-2 3 0v7H1z" fill="#ff8d92" />
          </g>
        ))}
      </svg>
      <div className={styles.frottoir} aria-hidden="true" />
    </Fenetre>
  );
}
