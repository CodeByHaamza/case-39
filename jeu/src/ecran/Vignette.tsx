/* Un portrait deja compresse : next/image n'y gagnerait rien. */
/* eslint-disable @next/next/no-img-element */
/** Un visage dans un carre, les yeux toujours au meme endroit. */
import type { Humeur } from "../moteur/dialogue";
import { enVignette } from "./cadres";
import { visage } from "./Portrait";
import styles from "./vignette.module.css";

export function Vignette({ qui, humeur = "a", className }: { qui: string; humeur?: Humeur; className?: string }) {
  return (
    <span className={`${styles.vignette} ${className ?? ""}`}>
      <img src={visage(qui, humeur)} alt="" style={enVignette(qui)} />
    </span>
  );
}
