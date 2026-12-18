/** La lettre du capitaine, et la regle du jeu en dessous. */
import type { VuePartie } from "../moteur/vue";
import { Fenetre } from "./Fenetre";
import commun from "./commun.module.css";
import styles from "./fenetre.module.css";
import type { Textes } from "./textes";

export function Lettre({ briefing, t, onFermer }: { briefing: VuePartie["briefing"]; t: Textes; onFermer: () => void }) {
  return (
    <Fenetre titre={t.lettre} onFermer={onFermer}>
      <article className={styles.lettre}>
        <p className={styles.entete}>{briefing.entete}</p>
        {briefing.texte.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p className={styles.signature}>{briefing.signature}</p>
      </article>
      <section aria-labelledby="regles">
        <h2 id="regles">{t.regleTitre}</h2>
        <ul className={styles.regles}>
          {t.regles.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </section>
      <div className={`${commun.boutons} ${styles.pied}`}>
        <button onClick={onFermer}>{t.auTravail}</button>
      </div>
    </Fenetre>
  );
}
