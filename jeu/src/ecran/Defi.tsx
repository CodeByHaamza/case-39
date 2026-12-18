/** Le defi au lecteur : tout est sur le tableau, il ne reste qu'a le dire. */
import { Fenetre } from "./Fenetre";
import commun from "./commun.module.css";
import styles from "./fenetre.module.css";
import type { Textes } from "./textes";

export function Defi({ texte, t, onAccuser, onFermer }: { texte: string[]; t: Textes; onAccuser: () => void; onFermer: () => void }) {
  return (
    <Fenetre titre={t.defiTitre} onFermer={onFermer}>
      <h2>{t.defiTitre}</h2>
      <article className={styles.lettre}>
        {texte.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </article>
      <div className={commun.boutons}>
        <button onClick={onAccuser}>{t.accuser}</button>
        <button onClick={onFermer}>{t.retourTableau}</button>
      </div>
    </Fenetre>
  );
}
