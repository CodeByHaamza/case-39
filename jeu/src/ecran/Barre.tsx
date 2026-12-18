"use client";
/** La barre du haut : ce qui traine sur le bureau, les deux endroits ou l'on travaille, et la tasse. */
import styles from "./barre.module.css";
import { Tasse } from "./Tasse";
import type { Textes } from "./textes";

/** Un ecran par moment : on explore le club, ou on reflechit devant le tableau. */
export type Moment = "club" | "tableau";

interface Props {
  moment: Moment;
  /** Les cartes en main, pas encore punaisees. */
  enMain: number;
  /** Les gorgees qui restent. Rien quand l'affaire est close. */
  cafe?: number;
  t: Textes;
  onMoment: (m: Moment) => void;
  onBureau: () => void;
  onCarnet: () => void;
  onNuit: () => void;
  onCafe: () => void;
}

export function Barre({ moment, enMain, cafe, t, onMoment, onBureau, onCarnet, onNuit, onCafe }: Props) {
  const onglet = (m: Moment, touche: string) => (
    <button aria-pressed={moment === m} aria-keyshortcuts={touche} title={`${t[m]} (${touche})`} onClick={() => onMoment(m)}>
      {t[m]}
      {m === "tableau" && enMain > 0 && <span className={styles.compte}>{enMain}</span>}
    </button>
  );
  return (
    <header className={styles.barre}>
      <div className={styles.outils}>
        <button onClick={onBureau}>{t.bureau}</button>
        <button onClick={onCarnet}>{t.objets.carnet[0]}</button>
        <button onClick={onNuit}>{t.objets.plan[0]}</button>
      </div>
      <nav className={styles.moments} aria-label={t.onglets}>
        {onglet("club", "1")}
        {onglet("tableau", "2")}
      </nav>
      {cafe !== undefined && (
        <button className={styles.cafe} aria-label={`${t.cafe} (${t.tasses(cafe)})`} title={t.cafe} onClick={onCafe}>
          <Tasse reste={cafe} />
        </button>
      )}
    </header>
  );
}
