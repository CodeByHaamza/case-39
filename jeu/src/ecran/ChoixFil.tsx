"use client";
/** Avant de tendre un fil : ce qui cloche, et une phrase pour soi, qui reste dans le navigateur. */
import { useState } from "react";
import { RAISONS, type Raison } from "../moteur/affaire";
import type { Carte } from "../moteur/vue";
import { Fenetre } from "./Fenetre";
import commun from "./commun.module.css";
import styles from "./fenetre.module.css";
import { Photo } from "./Photo";
import type { Textes } from "./textes";

interface Props {
  /** Les deux cartes que le fil relie. */
  paire: Carte[];
  t: Textes;
  onPoser: (raison: Raison, note: string) => void;
  onAnnuler: () => void;
}

export function ChoixFil({ paire, t, onPoser, onAnnuler }: Props) {
  const [raison, setRaison] = useState<Raison | null>(null);
  const [note, setNote] = useState("");
  return (
    <Fenetre titre={t.raisonQuestion} onFermer={onAnnuler}>
      <div className={styles.paire}>
        {paire.map((c) => (
          <figure key={c.id}>
            <Photo carte={c} className={styles.cliche} />
            <figcaption>{c.titre}</figcaption>
          </figure>
        ))}
      </div>
      <fieldset className={styles.raisons}>
        <legend>{t.raisonQuestion}</legend>
        {RAISONS.map((r) => (
          <label key={r}>
            <input type="radio" name="raison" value={r} checked={raison === r} onChange={() => setRaison(r)} />
            {t.raisons[r]}
          </label>
        ))}
      </fieldset>
      {/* Sa place est gardee : la fenetre ne saute pas quand on choisit. */}
      <p className={styles.inspecteur}>{raison ? t.phrases[raison] : "\u00a0"}</p>
      <label className={styles.note}>
        {t.note}
        <textarea value={note} maxLength={280} rows={2} onChange={(e) => setNote(e.target.value)} />
      </label>
      <div className={commun.boutons}>
        <button disabled={!raison} onClick={() => raison && onPoser(raison, note.trim())}>
          {t.poserFil}
        </button>
        <button onClick={onAnnuler}>{t.annuler}</button>
      </div>
    </Fenetre>
  );
}
