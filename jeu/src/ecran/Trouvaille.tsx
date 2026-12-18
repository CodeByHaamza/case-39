"use client";
/** Ce qu'on vient de trouver, une piece a la fois : le viseur, le flash, la photo et son papier, puis le dossier. */
import { useState } from "react";
import type { Carte } from "../moteur/vue";
import { Frappe } from "./Boite";
import { Fiche } from "./Fiche";
import { Pouce } from "./Marque";
import { Photo } from "./Photo";
import { useReglages } from "./reglages";
import { Scene } from "./Scene";
import { jouer, useBruit } from "./son";
import type { Textes } from "./textes";
import styles from "./trouvaille.module.css";
import { dossier } from "./zones";

/** Le temps de viser, en ms, avant le flash. Le meme que --visee dans la feuille de style. */
const VISEE = 750;

interface Props {
  cartes: Carte[];
  t: Textes;
  /** Les noms des personnages et des lieux, par id. */
  noms: Map<string, string>;
  /** Le numero ecrit sur le dossier. */
  numero: number;
  onFin: () => void;
  /** La piece porte une empreinte : on ouvre la mallette dessus, tout de suite. */
  onPoudrer: (id: string) => void;
}

export function Trouvaille({ cartes, t, noms, numero, onFin, onPoudrer }: Props) {
  const { calme, ms } = useReglages();
  const [{ rang, fini }, setEtat] = useState({ rang: 0, fini: false });
  /** La piece glisse dans le dossier : seule, ou avec tout ce qui reste. */
  const [range, setRange] = useState<"une" | "tout" | null>(null);
  const carte = cartes[rang];
  const derniere = rang === cartes.length - 1;
  const origine = carte.qui ?? carte.lieu;
  const humeur = carte.genre === "confrontation" ? "d" : "a";

  useBruit("photo", rang, 0.9, calme ? 0 : VISEE / 1000);

  const classee = (quoi: "une" | "tout") => {
    if (quoi === "tout" || derniere) return onFin();
    setRange(null);
    setEtat({ rang: rang + 1, fini: false });
  };
  // Sans mouvement, ou si on insiste, elle est deja dans le dossier.
  function ranger(quoi: "une" | "tout") {
    jouer("papier");
    if (calme || range) classee(range ?? quoi);
    else setRange(quoi);
  }

  // Un clic finit la phrase, le suivant range la piece et passe a celle d'apres.
  const suite = () => (fini || !carte.texte ? ranger("une") : setEtat({ rang, fini: true }));

  return (
    <Scene titre={t.trouvaille} onFermer={onFin} className={styles.scene}>
      <div key={carte.id} className={styles.plateau} data-vite={fini} data-range={range !== null} onClick={suite}>
        <div className={styles.viseur} data-testid="viseur" aria-hidden="true">
          <Photo carte={carte} humeur={humeur} className={styles.sujet} />
        </div>
        <span className={styles.eclair} aria-hidden="true" />
        <span className={styles.dos} aria-hidden="true">
          Case {dossier(numero)}
        </span>
        <div
          className={styles.envoi}
          onAnimationEnd={(e) => {
            if (range && e.target === e.currentTarget) classee(range);
          }}
        >
          <Fiche carte={carte} t={t} origine={origine && noms.get(origine)} humeur={humeur}>
            {carte.texte && (
              <Frappe
                texte={carte.texte}
                ms={Math.min(ms, 22)}
                attente={VISEE + 550}
                fini={fini}
                voix="machine"
                onFini={() => setEtat({ rang, fini: true })}
              />
            )}
          </Fiche>
          {carte.empreinte && (
            <p className={styles.marque}>
              <Pouce /> {t.empreinte.marque}
            </p>
          )}
        </div>
        <span className={styles.rabat} data-testid="dossier" aria-hidden="true" />
        <footer>
          <button
            autoFocus
            data-second={Boolean(carte.empreinte && derniere)}
            onClick={(e) => {
              e.stopPropagation();
              suite();
            }}
          >
            {derniere ? t.ranger : t.suivant}
          </button>
          {carte.empreinte && derniere && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onPoudrer(carte.id);
              }}
            >
              {t.empreinte.poudrer}
            </button>
          )}
          <span>
            {rang + 1} / {cartes.length}
          </span>
          {!derniere && (
            <button
              className={styles.tout}
              onClick={(e) => {
                e.stopPropagation();
                ranger("tout");
              }}
            >
              {t.toutRanger}
            </button>
          )}
        </footer>
      </div>
    </Scene>
  );
}
