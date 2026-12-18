/** Le defi au lecteur, en telegramme : tout est sur le tableau, il ne reste qu'a le dire. */
import styles from "./defi.module.css";
import { Fenetre } from "./Fenetre";
import type { Textes } from "./textes";

export function Defi({ texte, t, onAccuser, onFermer }: { texte: string[]; t: Textes; onAccuser: () => void; onFermer: () => void }) {
  return (
    <Fenetre
      titre={t.defiTitre}
      onFermer={onFermer}
      className={styles.telegramme}
      pied={
        <>
          <button onClick={onAccuser}>{t.accuser}</button>
          <button onClick={onFermer}>{t.retourTableau}</button>
        </>
      }
    >
      <header>
        <h2>{t.defiTitre}</h2>
        {/* Le poteau, ses fils, et l'eclair. */}
        <svg viewBox="0 0 120 40" aria-hidden="true">
          <path d="M0 9q30 9 60 0t60 0M0 17q30 9 60 0t60 0" />
          <path d="M60 3v37M50 9h20M50 17h20" />
          <path d="M92 22l-9 9h7l-5 8" />
        </svg>
      </header>
      {texte.map((p) => (
        <p key={p}>
          <span>{p}</span>
        </p>
      ))}
    </Fenetre>
  );
}
