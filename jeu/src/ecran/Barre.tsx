"use client";
/** La barre du haut, devant la carte du club et devant le liege : par ou l'on recule, ce qu'on a dans les poches, et la tasse. */
import styles from "./barre.module.css";
import { Pouce } from "./Marque";
import { Sortie } from "./Sortie";
import { Tasse } from "./Tasse";
import type { Textes } from "./textes";

/** Un ecran par moment : on part de son bureau, on explore le club, ou on reflechit devant le tableau. */
export type Moment = "cabinet" | "club" | "tableau";

interface Props {
  moment: Moment;
  /** Les gorgees qui restent. Rien quand l'affaire est close. */
  cafe?: number;
  /** Les empreintes qui attendent la poudre. A zero, la mallette reste fermee. */
  aRelever: number;
  t: Textes;
  onReculer: () => void;
  onCarnet: () => void;
  onNuit: () => void;
  onCafe: () => void;
  onMallette: () => void;
}

export function Barre({ moment, cafe, aRelever, t, onReculer, onCarnet, onNuit, onCafe, onMallette }: Props) {
  return (
    <header className={styles.barre}>
      <Sortie onClick={onReculer}>{moment === "tableau" ? t.reculer : t.cabinet.nom}</Sortie>
      <div className={styles.outils}>
        {aRelever > 0 && (
          <button className={styles.mallette} aria-label={t.empreinte.reste(aRelever)} title={t.empreinte.titre} onClick={onMallette}>
            <Pouce />
            <b>{aRelever}</b>
          </button>
        )}
        <button onClick={onCarnet}>{t.objets.carnet[0]}</button>
        <button onClick={onNuit}>{t.objets.plan[0]}</button>
        {cafe !== undefined && (
          <button className={styles.cafe} aria-label={`${t.cafe} (${t.tasses(cafe)})`} title={t.cafe} onClick={onCafe}>
            <Tasse reste={cafe} />
          </button>
        )}
      </div>
    </header>
  );
}
