/* Des images deja compressees, ou locales (blob:) : next/image n'y peut rien. */
/* eslint-disable @next/next/no-img-element */
/** La photo d'une carte : le document, l'objet, ou le visage de celui qui parle. */
import type { Humeur } from "../moteur/dialogue";
import type { Carte } from "../moteur/vue";
import { YEUX } from "./cadres";
import { useImage } from "./images";
import styles from "./vignette.module.css";
import { Vignette } from "./Vignette";

interface Props {
  carte: Carte;
  humeur?: Humeur;
  className?: string;
}

export function Photo({ carte, humeur, className }: Props) {
  const { id, genre, qui } = carte;
  const url = useImage(genre === "document" || genre === "indice" ? id : null);
  if (qui && qui in YEUX) return <Vignette qui={qui} humeur={humeur} className={className} />;
  // La salle et l'agent Perrin n'ont pas de portrait, juste une silhouette.
  const src = qui ? `/img/t-${qui}.webp` : url;
  return (
    <span className={`${styles.photo} ${className ?? ""}`} data-genre={genre}>
      {src && <img src={src} alt="" draggable={false} />}
    </span>
  );
}
