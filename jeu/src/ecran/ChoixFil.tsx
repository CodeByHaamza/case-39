"use client";
/** Avant de tendre un fil : les deux cartes, une note pour soi qui reste dans le navigateur, et ce qui cloche. Un clic sur une etiquette, et il est tendu. */
import { useState, type ReactNode } from "react";
import { RAISONS, type Raison } from "../moteur/affaire";
import type { Carte } from "../moteur/vue";
import styles from "./choix.module.css";
import { apercu } from "./contexte";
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

/** Une montre, une porte, une cle. */
const SIGNES: Record<Raison, ReactNode> = {
  heure: (
    <>
      <path d="M16 2h8v4h-8z" />
      <circle cx="20" cy="22" r="15" />
      <circle cx="20" cy="22" r="10.5" className={styles.clair} />
      <path d="M20 15v8l5 3" className={styles.trait} />
    </>
  ),
  lieu: (
    <>
      <path d="M7 3h22v34H7z" />
      <path d="M11 7h14v30H11z" className={styles.clair} />
      <path d="M13 9l10 4v24l-10-1z" />
      <circle cx="20.5" cy="24" r="1.6" className={styles.clair} />
    </>
  ),
  objet: (
    <>
      <circle cx="12" cy="13" r="9" />
      <circle cx="12" cy="13" r="4" className={styles.clair} />
      <path d="M17 17l4-3 15 17-2 6-6-1-1-5-5-1z" />
    </>
  ),
};

export function ChoixFil({ paire, t, onPoser, onAnnuler }: Props) {
  /** L'etiquette qu'on vise : le fil se tend deja. */
  const [visee, setVisee] = useState<Raison | null>(null);
  const [note, setNote] = useState("");
  const viser = (r: Raison) => ({
    onPointerEnter: () => setVisee(r),
    onPointerLeave: () => setVisee(null),
    onFocus: () => setVisee(r),
    onBlur: () => setVisee(null),
  });
  return (
    <Fenetre
      titre={t.raisonQuestion}
      onFermer={onAnnuler}
      className={styles.choix}
      fond="liege"
      pied={<button onClick={onAnnuler}>{t.annuler}</button>}
    >
      <div className={styles.paire}>
        {paire.map((c) => (
          <figure key={c.id}>
            <Photo carte={c} className={styles.cliche} />
            <figcaption>
              {c.titre}
              {c.texte && <small>{apercu(c.texte, 90)}</small>}
            </figcaption>
          </figure>
        ))}
        {/* D'une punaise a l'autre. Il reste du fil a batir tant qu'on n'a pas dit pourquoi. */}
        <svg viewBox="0 0 100 30" preserveAspectRatio="none" data-pret={visee !== null} aria-hidden="true">
          <path d="M0 1Q50 50 100 10" />
          <path d="M0 1Q50 50 100 10" />
        </svg>
      </div>
      <div className={styles.raisons} role="group" aria-label={t.raisonQuestion}>
        <h2 aria-hidden="true">{t.raisonQuestion}</h2>
        {RAISONS.map((r, i) => (
          <button key={r} data-premier={i === 0 ? "" : undefined} onClick={() => onPoser(r, note.trim())} {...viser(r)}>
            <svg viewBox="0 0 40 40" aria-hidden="true">
              {SIGNES[r]}
            </svg>
            <strong>{t.raisons[r]}</strong>
            <span>{t.phrases[r]}</span>
          </button>
        ))}
        <p>{t.raisonAide}</p>
      </div>
      <label className={styles.fiche}>
        {t.note}
        <textarea value={note} maxLength={280} rows={1} onChange={(e) => setNote(e.target.value)} />
      </label>
    </Fenetre>
  );
}
