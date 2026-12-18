/** La lettre du capitaine, tapee a la machine, et la regle du jeu sur une fiche prise dans le meme trombone. */
import type { VuePartie } from "../moteur/vue";
import { Fenetre } from "./Fenetre";
import styles from "./lettre.module.css";
import type { Textes } from "./textes";
import { Trombone } from "./Trombone";

export function Lettre({ briefing, t, onFermer }: { briefing: VuePartie["briefing"]; t: Textes; onFermer: () => void }) {
  return (
    <Fenetre titre={t.lettre} onFermer={onFermer} className={styles.courrier} pied={<button onClick={onFermer}>{t.auTravail}</button>}>
      <article className={styles.feuille}>
        <span className={styles.tampon} aria-hidden="true">
          CASE 39
        </span>
        <p className={styles.entete}>{briefing.entete}</p>
        {briefing.texte.map((p, i) => (
          <p key={i}>{p}</p>
        ))}
        <p className={styles.signature}>{briefing.signature}</p>
      </article>
      <section aria-labelledby="regles" className={styles.fiche}>
        <Trombone className={styles.trombone} />
        <h2 id="regles">{t.regleTitre}</h2>
        <ul>
          {t.regles.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </section>
    </Fenetre>
  );
}
