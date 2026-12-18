"use client";
/** Avant de tendre un fil : ce qui cloche, et une phrase pour soi, qui reste dans le navigateur. */
import { useState } from "react";
import { RAISONS, type Raison } from "../moteur/affaire";
import { Fenetre } from "./Fenetre";
import commun from "./commun.module.css";
import styles from "./fenetre.module.css";
import type { Textes } from "./textes";

interface Props {
  /** Les titres des deux cartes. */
  titres: [string, string];
  t: Textes;
  onPoser: (raison: Raison, note: string) => void;
  onAnnuler: () => void;
}

export function ChoixFil({ titres, t, onPoser, onAnnuler }: Props) {
  const [raison, setRaison] = useState<Raison | null>(null);
  const [note, setNote] = useState("");
  return (
    <Fenetre titre={t.raisonQuestion} onFermer={onAnnuler}>
      <p className={styles.paire}>
        {titres[0]} <span aria-hidden="true">—</span> {titres[1]}
      </p>
      <fieldset className={styles.raisons}>
        <legend>{t.raisonQuestion}</legend>
        {RAISONS.map((r) => (
          <label key={r}>
            <input type="radio" name="raison" value={r} checked={raison === r} onChange={() => setRaison(r)} />
            {t.raisons[r]}
          </label>
        ))}
      </fieldset>
      {raison && <p className={styles.inspecteur}>{t.phrases[raison]}</p>}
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
