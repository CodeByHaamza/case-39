"use client";
/** Une carte punaisee au tableau. La punaise est aussi la poignee d'ou part le fil. */
import { memo, use } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Contexte, type NoeudCarte } from "./contexte";
import styles from "./enquete.module.css";

function CarteNoeud({ id }: NodeProps<NoeudCarte>) {
  const { cartes, noms, tirage, t } = use(Contexte)!;
  const c = cartes.get(id);
  if (!c) return null;
  return (
    <div className={`${styles.carte} ${styles[c.genre]} ${tirage === id ? styles.choisie : ""}`}>
      <Handle type="target" id="c" position={Position.Top} className={styles.punaise} />
      <Handle type="source" id="s" position={Position.Top} className={styles.punaise} />
      <span className={styles.genre}>{t.genres[c.genre]}</span>
      <strong className={styles.titreCarte}>{c.titre}</strong>
      {c.qui && <span className={styles.qui}>{noms.get(c.qui)}</span>}
    </div>
  );
}

export default memo(CarteNoeud);
