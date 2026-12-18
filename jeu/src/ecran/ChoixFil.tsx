"use client";
/** Avant de tendre un fil : le nez sur le tableau, ce qui cloche, et une phrase pour soi, qui reste dans le navigateur. */
import { useState } from "react";
import { RAISONS, type Raison } from "../moteur/affaire";
import type { Carte } from "../moteur/vue";
import styles from "./choix.module.css";
import { Fenetre } from "./Fenetre";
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
    <Fenetre
      titre={t.raisonQuestion}
      onFermer={onAnnuler}
      className={styles.choix}
      fond="liege"
      pied={
        <>
          <button disabled={!raison} onClick={() => raison && onPoser(raison, note.trim())}>
            {t.poserFil}
          </button>
          <button onClick={onAnnuler}>{t.annuler}</button>
        </>
      }
    >
      <div className={styles.paire}>
        {paire.map((c) => (
          <figure key={c.id}>
            <Photo carte={c} className={styles.cliche} />
            <figcaption>{c.titre}</figcaption>
          </figure>
        ))}
        {/* D'une punaise a l'autre. Il reste du fil a batir tant qu'on n'a pas dit pourquoi. */}
        <svg viewBox="0 0 100 30" preserveAspectRatio="none" data-pret={raison !== null} aria-hidden="true">
          <path d="M0 1Q50 50 100 10" />
          <path d="M0 1Q50 50 100 10" />
        </svg>
      </div>
      <fieldset className={styles.raisons}>
        <legend>{t.raisonQuestion}</legend>
        {RAISONS.map((r) => (
          <label key={r}>
            <input type="radio" name="raison" value={r} checked={raison === r} onChange={() => setRaison(r)} />
            <span>{t.raisons[r]}</span>
          </label>
        ))}
      </fieldset>
      <div className={styles.fiche}>
        {/* Sa place est gardee : la fiche ne saute pas quand on choisit. */}
        <p>{raison ? t.phrases[raison] : "\u00a0"}</p>
        <label>
          {t.note}
          <textarea value={note} maxLength={280} rows={2} onChange={(e) => setNote(e.target.value)} />
        </label>
      </div>
    </Fenetre>
  );
}
