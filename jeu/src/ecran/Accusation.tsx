"use client";
/** Nommer le coupable : ses conclusions d'abord, une carte pour chaque question. Puis on les reunit tous, et on designe. Une seule fois. */
import { useState } from "react";
import { POSTES, type Poste } from "../moteur/affaire";
import type { Accusation as Choix } from "../moteur/partie";
import type { VuePartie } from "../moteur/vue";
import styles from "./fin.module.css";
import { Planche } from "./Planche";
import { Rang } from "./Rang";
import { Scene } from "./Scene";
import scene from "./scene.module.css";
import type { Textes } from "./textes";

export type Brouillon = Partial<Choix>;
type Etape = "qui" | Poste;

const ETAPES: Etape[] = [...POSTES, "qui"];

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
  // Tout est choisi : on reste devant eux, c'est la qu'on le dit.
  const manque = (b: Brouillon): Etape => ETAPES.find((e) => !b[e]) ?? "qui";
  const [etape, setEtape] = useState<Etape>(() => manque(brouillon));

  const nomme = vue.personnages.find((s) => s.id === brouillon.qui);
  const carte = (id?: string) => vue.cartes.find((c) => c.id === id);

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
            {ETAPES.map((e, i) => (
              <li key={e}>
                <button aria-current={etape === e ? "step" : undefined} data-fait={Boolean(brouillon[e])} onClick={() => setEtape(e)}>
                  <b aria-hidden="true">{brouillon[e] ? "✓" : i + 1}</b>
                  <span>{t.etapes[e]}</span>
                  <em>{(e === "qui" ? nomme?.nom : carte(brouillon[e])?.titre) ?? t.etapeVide}</em>
                </button>
              </li>
            ))}
          </ol>
        </header>

        {etape === "qui" ? (
          <Rang
            vue={vue}
            t={t}
            occupe={occupe}
            choix={brouillon}
            onChoisir={(id) => choisir("qui", id)}
            onAccuser={complet(brouillon) ? () => onAccuser(brouillon) : undefined}
          />
        ) : (
          <section key={etape} className={styles.choisir}>
            <h2>{vue.accusation.questions[etape]}</h2>
            <p>{t.etapeAide}</p>
            <Planche cartes={vue.cartes} t={t} choisie={brouillon[etape]} onChoisir={(id) => choisir(etape, id)} />
          </section>
        )}
      </div>
    </Scene>
  );
}
