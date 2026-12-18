"use client";
/** Ce qu'on vient de trouver, une piece a la fois : la photo tombe, le papier glisse, le trombone les tient. */
import { useState } from "react";
import type { Carte } from "../moteur/vue";
import { Frappe } from "./Boite";
import { Fiche } from "./Fiche";
import { useReglages } from "./reglages";
import { Scene } from "./Scene";
import type { Textes } from "./textes";
import styles from "./trouvaille.module.css";

interface Props {
  cartes: Carte[];
  t: Textes;
  /** Les noms des personnages et des lieux, par id. */
  noms: Map<string, string>;
  onFin: () => void;
}

export function Trouvaille({ cartes, t, noms, onFin }: Props) {
  const { ms } = useReglages();
  const [{ rang, fini }, setEtat] = useState({ rang: 0, fini: false });
  const carte = cartes[rang];
  const derniere = rang === cartes.length - 1;
  const origine = carte.qui ?? carte.lieu;
  const ecrit = fini || !carte.texte;

  // Un clic finit la phrase, le suivant passe a la piece d'apres.
  const suite = () => {
    if (!ecrit) setEtat({ rang, fini: true });
    else if (derniere) onFin();
    else setEtat({ rang: rang + 1, fini: false });
  };

  return (
    <Scene titre={t.trouvaille} onFermer={onFin} className={styles.scene}>
      <div className={styles.plateau} onClick={suite}>
        <span key={carte.id} className={styles.eclair} aria-hidden="true" />
        <Fiche
          key={`fiche-${carte.id}`}
          carte={carte}
          t={t}
          origine={origine && noms.get(origine)}
          humeur={carte.genre === "confrontation" ? "d" : "a"}
        >
          {carte.texte && (
            <Frappe texte={carte.texte} ms={Math.min(ms, 22)} attente={550} fini={fini} onFini={() => setEtat({ rang, fini: true })} />
          )}
        </Fiche>
        <footer>
          <button
            autoFocus
            onClick={(e) => {
              e.stopPropagation();
              suite();
            }}
          >
            {derniere ? t.ranger : t.suivant}
          </button>
          <span>
            {rang + 1} / {cartes.length}
          </span>
          {!derniere && (
            <button
              className={styles.tout}
              onClick={(e) => {
                e.stopPropagation();
                onFin();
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
