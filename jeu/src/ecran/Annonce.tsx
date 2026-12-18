/** Ce qui vient de se passer, sur une bande de papier. Elle laisse le temps de lire, puis s'efface. */
import { useEffect, useEffectEvent, useState } from "react";
import styles from "./enquete.module.css";

const LECTURE = 11_000;
/** La duree du fondu, dans enquete.module.css. */
const FONDU = 500;

interface Props {
  texte: string;
  /** Une fenetre la cache : le temps de lecture ne commence qu'apres. */
  couverte: boolean;
  onFin: () => void;
}

export function Annonce({ texte, couverte, onFin }: Props) {
  const [part, setPart] = useState(false);
  const finir = useEffectEvent(onFin);
  // Une minuterie, et pas une animation : sans les mouvements, elle doit partir aussi.
  useEffect(() => {
    if (couverte) return;
    const fondu = setTimeout(() => setPart(true), LECTURE);
    const fin = setTimeout(() => finir(), LECTURE + FONDU);
    return () => {
      clearTimeout(fondu);
      clearTimeout(fin);
    };
  }, [couverte]);
  return (
    <span className={styles.bande} data-part={part}>
      {texte}
    </span>
  );
}
