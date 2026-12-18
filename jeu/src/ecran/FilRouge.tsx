"use client";
/** Un fil rouge au tableau : une corde et son ombre, par-dessus les cartes, et l'etiquette qui dit ce qui cloche. */
import { memo, use } from "react";
import { EdgeLabelRenderer, type Edge, type EdgeProps } from "@xyflow/react";
import { Contexte } from "./contexte";
import { corde } from "./corde";
import styles from "./tableau.module.css";

/** React Flow part du haut de la poignee : le fil, lui, se noue au milieu de la punaise (.punaise, 14 px). */
const PUNAISE = 7;

/** Sans `onRetirer`, le fil est prouve : il ne se retire plus. */
export type AreteFil = Edge<{ raison: string; onRetirer?: () => void }, "fil">;

function FilRouge({ sourceX, sourceY, targetX, targetY, data }: EdgeProps<AreteFil>) {
  const { t } = use(Contexte)!;
  const [y1, y2] = [sourceY + PUNAISE, targetY + PUNAISE];
  const { chemin, milieu } = corde([sourceX, y1], [targetX, y2]);
  const { raison, onRetirer } = data!;
  const place = { transform: `translate(-50%, -50%) translate(${milieu[0]}px, ${milieu[1]}px)` };
  return (
    <>
      <g className={styles.corde} data-valide={!onRetirer}>
        <path d={chemin} className={styles.ombre} />
        <path d={chemin} />
        <circle cx={sourceX} cy={y1} r="7" />
        <circle cx={targetX} cy={y2} r="7" />
      </g>
      <EdgeLabelRenderer>
        {onRetirer ? (
          <button
            className={`${styles.etiquette} nodrag nopan`}
            style={place}
            aria-label={t.retirerFil(raison)}
            title={t.retirerFil(raison)}
            onClick={onRetirer}
          >
            {raison} <span aria-hidden="true">×</span>
          </button>
        ) : (
          <span className={styles.etiquette} data-valide="true" style={place}>
            {raison}
          </span>
        )}
      </EdgeLabelRenderer>
    </>
  );
}

export default memo(FilRouge);
