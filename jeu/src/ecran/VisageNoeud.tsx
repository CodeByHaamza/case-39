"use client";
/** Un visage epingle au tableau, a la fin. */
import { memo } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { NoeudVisage } from "./contexte";
import styles from "./enquete.module.css";
import { visage } from "./Portrait";

function VisageNoeud({ data }: NodeProps<NoeudVisage>) {
  return (
    <figure className={styles.visage}>
      <Handle type="target" id="c" position={Position.Left} className={styles.clou} isConnectable={false} />
      <Handle type="source" id="s" position={Position.Right} className={styles.clou} isConnectable={false} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={visage(data.qui, "a")} alt="" />
      <figcaption>{data.nom}</figcaption>
    </figure>
  );
}

export default memo(VisageNoeud);
