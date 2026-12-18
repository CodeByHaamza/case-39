/** La reponse a un trio, en lettres decoupees, au milieu de l'ecran. Le temps d'un souffle : le bandeau garde la phrase. */
import { Decoupe } from "./Boite";
import type { Textes } from "./textes";
import styles from "./verdict.module.css";

interface Props {
  tient: boolean;
  /** Combien de fils ont ete proposes. */
  n: number;
  t: Textes;
  onFin: () => void;
}

export function Verdict({ tient, n, t, onFin }: Props) {
  return (
    <div
      className={styles.verdict}
      data-testid="verdict"
      data-tient={tient}
      aria-hidden="true"
      onAnimationEnd={(e) => e.target === e.currentTarget && onFin()}
    >
      {(tient ? t.tient(n) : t.tientPas)
        .toUpperCase()
        .split(" ")
        .map((mot, i) => (
          <Decoupe key={i}>{mot}</Decoupe>
        ))}
    </div>
  );
}
