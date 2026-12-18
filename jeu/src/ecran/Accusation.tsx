"use client";
/** Nommer le coupable : une personne, puis une carte pour chaque question. On ne le dit qu'une fois. */
import { useState } from "react";
import { POSTES, type Poste } from "../moteur/affaire";
import type { Accusation as Choix } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import { Decoupe } from "./Boite";
import styles from "./fin.module.css";
import { Planche } from "./Planche";
import { Scene } from "./Scene";
import scene from "./scene.module.css";
import type { Textes } from "./textes";
import { Vignette } from "./Vignette";

export type Brouillon = Partial<Choix>;
type Etape = "qui" | Poste;

const ETAPES: Etape[] = ["qui", ...POSTES];

interface Props {
  vue: VuePartie;
  t: Textes;
  occupe: boolean;
  /** Ce que le joueur avait deja choisi avant de retourner au tableau. */
  brouillon: Brouillon;
  onBrouillon: (b: Brouillon) => void;
  onAccuser: (c: Choix) => void;
  onFermer: () => void;
}

export function Accusation({ vue, t, occupe, brouillon, onBrouillon, onAccuser, onFermer }: Props) {
  const complet = (b: Brouillon): b is Choix => ETAPES.every((e) => b[e]);
  const manque = (b: Brouillon) => ETAPES.find((e) => !b[e]) ?? "relire";
  const [etape, setEtape] = useState<Etape | "relire">(() => manque(brouillon));

  const victime = vue.personnages.find((p) => p.victime)!;
  const suspects = vue.personnages.filter((p) => !p.victime);
  const nomme = suspects.find((s) => s.id === brouillon.qui);
  const carte = (id?: string) => vue.cartes.find((c) => c.id === id);
  const question = (e: Etape) => (e === "qui" ? t.quiATue(victime.nom) : vue.accusation.questions[e]);

  function choisir(e: Etape, id: string) {
    const suite = { ...brouillon, [e]: id };
    onBrouillon(suite);
    setEtape(manque(suite));
  }

  return (
    <Scene titre={t.accuser} onFermer={onFermer}>
      <div className={styles.accusation}>
        <header>
          <button className={scene.sortir} onClick={onFermer}>
            {t.retourTableau}
          </button>
          <ol className={styles.etapes}>
            {ETAPES.map((e) => (
              <li key={e}>
                <button aria-current={etape === e ? "step" : undefined} onClick={() => setEtape(e)}>
                  <span>{t.etapes[e]}</span>
                  <em>{(e === "qui" ? nomme?.nom : carte(brouillon[e])?.titre) ?? "…"}</em>
                </button>
              </li>
            ))}
          </ol>
        </header>

        {etape === "relire" ? (
          <section className={styles.relire}>
            <h2>
              <Decoupe>{(nomme?.nom ?? "").toUpperCase()}</Decoupe>
            </h2>
            <dl>
              {POSTES.map((e) => (
                <div key={e}>
                  <dt>{question(e)}</dt>
                  <dd>{carte(brouillon[e])?.titre}</dd>
                </div>
              ))}
            </dl>
            <p>{t.uneFois}</p>
            <button className={styles.grand} disabled={occupe} onClick={() => complet(brouillon) && onAccuser(brouillon)}>
              {t.accuserNom(nomme?.nom ?? "")}
            </button>
          </section>
        ) : (
          <section key={etape} className={styles.choisir}>
            <h2>{question(etape)}</h2>
            {etape === "qui" ? (
              <ul className={styles.visages}>
                {suspects.map((s) => (
                  <li key={s.id}>
                    <button aria-pressed={brouillon.qui === s.id} onClick={() => choisir("qui", s.id)}>
                      <Vignette qui={s.id} />
                      <strong>{s.nom}</strong>
                      <span>{s.metier}</span>
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <Planche cartes={vue.cartes} t={t} choisie={brouillon[etape]} onChoisir={(id) => choisir(etape, id)} />
            )}
          </section>
        )}
      </div>
    </Scene>
  );
}
