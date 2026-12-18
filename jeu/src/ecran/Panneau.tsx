"use client";
/** Le cote gauche : les lieux, les suspects, le cafe, et les fils prets a proposer. */
import type { Fil } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import { Club } from "./Club";
import { cleFil, type Notes } from "./memoire";
import { visage } from "./Portrait";
import { aDuNouveau } from "./replique";
import styles from "./enquete.module.css";
import type { Textes } from "./textes";

interface Props {
  vue: VuePartie;
  t: Textes;
  occupe: boolean;
  attente: Fil[];
  notes: Notes;
  /** Ce que le joueur a deja entendu dans les dialogues. */
  dits: readonly string[];
  titre: (id: string) => string;
  onBureau: () => void;
  onCarnet: () => void;
  onNuit: () => void;
  onLangue: () => void;
  onFouiller: (lieu: string) => void;
  onInterroger: (qui: string) => void;
  onBoire: () => void;
  onRetirerFil: (cle: string) => void;
  onProposer: () => void;
  onRecommencer: () => void;
  onAccuser: () => void;
  onRapport: () => void;
}

export function Panneau(p: Props) {
  const { vue, t, occupe, attente } = p;
  const victime = vue.personnages.find((x) => x.victime);
  return (
    <aside className={styles.panneau}>
      <header>
        <h1>Case 39</h1>
        <p className={styles.sous}>
          {vue.titre} · {vue.date}
        </p>
        <div className={styles.boutons}>
          <button onClick={p.onBureau}>{t.bureau}</button>
          <button onClick={p.onCarnet}>{t.objets.carnet[0]}</button>
          <button onClick={p.onNuit}>{t.objets.plan[0]}</button>
          <button onClick={p.onLangue} disabled={occupe} lang={vue.langue === "en" ? "fr" : "en"}>
            {t.autreLangue}
          </button>
        </div>
      </header>

      <section>
        <h2>{t.lieux}</h2>
        <Club lieux={vue.lieux} t={t} occupe={occupe} onFouiller={p.onFouiller} />
      </section>

      <section>
        <h2>{t.suspects}</h2>
        {victime && (
          <p className={styles.victime}>
            {victime.nom}, {t.victime}
          </p>
        )}
        <ul className={styles.suspects}>
          {vue.personnages
            .filter((x) => !x.victime)
            .map((s) => {
              const neuf = aDuNouveau(vue, s.id, p.dits);
              return (
                <li key={s.id}>
                  <button
                    aria-label={`${t.interroger(s.nom)}${neuf ? ` (${t.nouveau})` : ""}`}
                    title={s.ligne}
                    disabled={occupe}
                    onClick={() => p.onInterroger(s.id)}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={visage(s.id, s.interroge ? s.dialogue!.accueil.humeur : "a")} alt="" />
                    {neuf && <span className={styles.neuf} aria-hidden="true" />}
                  </button>
                  <strong>{s.nom}</strong>
                  <span className={styles.metier}>{s.metier}</span>
                </li>
              );
            })}
        </ul>
      </section>

      {vue.fin ? (
        <section>
          <h2>{t.affaireClose}</h2>
          <p className={styles.gradePanneau}>
            {vue.fin.total} / {vue.fin.max} · {vue.fin.grade}
          </p>
          <button onClick={p.onRapport}>{t.relireRapport}</button>
        </section>
      ) : (
        <section>
          <h2>{t.cafe}</h2>
          <p className={styles.tasses} aria-label={t.tasses(vue.cafe.reste)}>
            {[0, 1, 2].map((i) => (
              <span key={i} className={i < vue.cafe.reste ? styles.pleine : styles.videe} aria-hidden="true" />
            ))}
          </p>
          <button disabled={occupe || vue.fini} onClick={p.onBoire}>
            {t.boire}
          </button>
          {vue.cafe.indices.length > 0 && (
            <>
              <h3>{t.indices}</h3>
              <ol className={styles.indices}>
                {vue.cafe.indices.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ol>
            </>
          )}
        </section>
      )}

      {!vue.fini && !vue.fin && (
        <section>
          <h2>{t.filsPrets(attente.length, vue.tailleTrio)}</h2>
          {attente.length === 0 ? (
            <p className={styles.discret}>{t.aucunFil}</p>
          ) : (
            <ul className={styles.fils}>
              {attente.map((f) => {
                const cle = cleFil(f.de, f.vers);
                return (
                  <li key={cle}>
                    <span>
                      {p.titre(f.de)} — {p.titre(f.vers)} <em>({t.raisons[f.raison]})</em>
                      {p.notes[cle] && <q>{p.notes[cle]}</q>}
                    </span>
                    <button aria-label={t.retirerFil} title={t.retirerFil} onClick={() => p.onRetirerFil(cle)}>
                      ×
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          <button className={styles.proposer} disabled={occupe || vue.fini || attente.length !== vue.tailleTrio} onClick={p.onProposer}>
            {t.proposer}
          </button>
        </section>
      )}

      {!vue.fin && vue.liens.trouves > 0 && (
        <section>
          <button className={styles.accuser} data-pret={vue.fini} disabled={occupe} onClick={p.onAccuser}>
            {t.accuser}
          </button>
          {!vue.fini && <p className={styles.discret}>{t.accuserTot}</p>}
        </section>
      )}

      <footer>
        <p>
          {t.liens(vue.liens.trouves, vue.liens.total)} · {t.penalites(vue.penalites)}
        </p>
        <button className={styles.discret} onClick={p.onRecommencer}>
          {t.recommencer}
        </button>
      </footer>
    </aside>
  );
}
