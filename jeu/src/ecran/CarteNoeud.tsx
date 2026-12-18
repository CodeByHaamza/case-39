"use client";
/** Une carte punaisee au tableau. La punaise est aussi la poignee d'ou part le fil. */
import { memo, use } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { apercu, Contexte, type NoeudCarte } from "./contexte";
import carte from "./carte.module.css";
import { Marque } from "./Marque";
import styles from "./tableau.module.css";
import { Photo } from "./Photo";

function CarteNoeud({ id }: NodeProps<NoeudCarte>) {
  const { cartes, noms, tirage, t, ouvrir } = use(Contexte)!;
  const c = cartes.get(id);
  if (!c) return null;
  return (
    <div className={`${styles.carte} ${carte[c.genre]} ${tirage === id ? styles.choisie : ""}`} data-genre={c.genre}>
      <Handle type="target" id="c" position={Position.Top} className={styles.punaise} />
      <Handle type="source" id="s" position={Position.Top} className={styles.punaise} />
      <Photo carte={c} className={styles.cliche} />
      {c.empreinte && <Marque dit={t.empreinte.marque} />}
      <span className={styles.legende}>
        <span className={carte.genre}>{t.genres[c.genre]}</span>
        <strong className={carte.titreCarte}>{c.titre}</strong>
        {c.qui && <span className={carte.qui}>{noms.get(c.qui)}</span>}
      </span>
      {c.texte && <span className={styles.apercu}>{apercu(c.texte)}</span>}
      <button
        className={`${styles.lireClavier} nodrag`}
        onClick={(e) => {
          e.stopPropagation();
          ouvrir(id);
        }}
      >
        {t.lire}
      </button>
    </div>
  );
}

export default memo(CarteNoeud);
