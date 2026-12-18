"use client";
/** Au pied du tableau : les fils prets, de quoi les proposer, ou en est l'enquete, et le bouton pour accuser. */
import type { Fil } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import styles from "./fils.module.css";
import { cleFil, type Notes } from "./memoire";
import type { Textes } from "./textes";

interface Props {
  vue: VuePartie;
  attente: Fil[];
  /** Ce que le joueur s'est ecrit en tendant chaque fil. */
  notes: Notes;
  /** La main est baissee : on ne garde que le compte et les boutons. */
  serre: boolean;
  t: Textes;
  occupe: boolean;
  titre: (id: string) => string;
  onRetirer: (cle: string) => void;
  onProposer: () => void;
  onAccuser: () => void;
  onRapport: () => void;
}

export function Fils({ vue, attente, notes, serre, t, occupe, titre, onRetirer, onProposer, onAccuser, onRapport }: Props) {
  if (vue.fin)
    return (
      <section className={styles.fils}>
        <h2>{t.affaireClose}</h2>
        <p className={styles.grade}>
          {vue.fin.total} / {vue.fin.max} · {vue.fin.grade}
        </p>
        <div className={styles.gestes}>
          <button className={styles.fort} onClick={onRapport}>
            {t.relireRapport}
          </button>
        </div>
      </section>
    );

  const prets = attente.length === vue.tailleTrio;
  return (
    <section className={styles.fils}>
      <header>
        <h2>{vue.fini ? t.fini : t.filsPrets(attente.length, vue.tailleTrio)}</h2>
        <p>
          <span>{t.liens(vue.liens.trouves, vue.liens.total)}</span> <span>{t.penalites(vue.penalites)}</span>
        </p>
      </header>
      {!vue.fini && !serre && (
        <ul>
          {attente.map((f) => {
            const cle = cleFil(f.de, f.vers);
            const raison = t.raisons[f.raison];
            return (
              <li key={cle} title={notes[cle]}>
                <em>{raison}</em>
                <span>
                  {titre(f.de)} — {titre(f.vers)}
                </span>
                <button aria-label={t.retirerFil(`${titre(f.de)} — ${titre(f.vers)}`)} onClick={() => onRetirer(cle)}>
                  ×
                </button>
              </li>
            );
          })}
          {/* Les places qui restent, pour que rien ne saute quand un fil arrive. */}
          {Array.from({ length: vue.tailleTrio - attente.length }, (_, i) => (
            <li key={i} className={styles.libre} aria-hidden="true" />
          ))}
        </ul>
      )}
      <div className={styles.gestes}>
        {!vue.fini && (
          <button className={prets ? styles.fort : undefined} disabled={occupe || !prets} onClick={onProposer}>
            {t.proposer}
          </button>
        )}
        {vue.liens.trouves > 0 && (
          <button
            className={vue.fini ? styles.fort : undefined}
            title={vue.fini ? undefined : t.accuserTot}
            disabled={occupe}
            onClick={onAccuser}
          >
            {t.accuser}
          </button>
        )}
      </div>
    </section>
  );
}
