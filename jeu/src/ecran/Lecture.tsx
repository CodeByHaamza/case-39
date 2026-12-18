"use client";
/** Lire une carte en grand, ou en poser deux cote a cote : c'est la qu'on voit qu'elles ne vont pas ensemble. */
import { useState } from "react";
import type { Carte } from "../moteur/vue";
import styles from "./lecture.module.css";
import { Piece } from "./Piece";
import { Planche } from "./Planche";
import { Scene } from "./Scene";
import type { Textes } from "./textes";

interface Props {
  carte: Carte;
  /** Toutes les autres cartes trouvees. */
  autres: Carte[];
  t: Textes;
  noms: Map<string, string>;
  surTableau: boolean;
  /** Faux si un fil part de cette carte : on ne la decroche pas. */
  detachable: boolean;
  onPunaiser: () => void;
  onDepunaiser: () => void;
  /** Tirer un fil a la main, d'une carte a l'autre. Absent quand le tableau n'est pas sous les yeux. */
  onTirer?: () => void;
  /** Tirer le fil entre les deux cartes ouvertes. Rend ce qui l'en empeche, ou null. */
  onRelier: (vers: string) => string | null;
  /** Il y a des traces de doigts dessus : sortir la poudre. Absent s'il n'y a rien a relever. */
  onPoudrer?: () => void;
  onFermer: () => void;
}

/** Ce qu'on vient d'ouvrir prend le focus : le bouton qu'on a clique n'est plus la. */
const prendre = (e: HTMLElement | null) => e?.focus({ preventScroll: true });

export function Lecture({
  carte,
  autres,
  t,
  noms,
  surTableau,
  detachable,
  onPunaiser,
  onDepunaiser,
  onTirer,
  onRelier,
  onPoudrer,
  onFermer,
}: Props) {
  /** La carte posee a cote, par son id. « choisir » : on la cherche encore. */
  const [cote, setCote] = useState<{ id: string } | "choisir" | null>(null);
  const [refus, setRefus] = useState<string | null>(null);
  const autre = cote && cote !== "choisir" ? autres.find((c) => c.id === cote.id) : undefined;

  function choisir(suite: typeof cote) {
    setRefus(null);
    setCote(suite);
  }

  return (
    <Scene titre={carte.titre} onFermer={onFermer}>
      <div className={styles.lecture} data-deux={cote !== null}>
        <div className={styles.table}>
          <Piece carte={carte} noms={noms} t={t} />
          {autre && <Piece key={autre.id} carte={autre} noms={noms} t={t} />}
          {cote === "choisir" && (
            <section className={styles.choisir}>
              <h2 ref={prendre} tabIndex={-1}>
                {t.comparerQuoi}
              </h2>
              <Planche cartes={autres} t={t} onChoisir={(id) => choisir({ id })} />
            </section>
          )}
        </div>
        <footer>
          {refus && <p role="alert">{refus}</p>}
          {onPoudrer && cote === null && <p>{t.empreinte.indice}</p>}
          <div className={styles.gestes}>
            {autre ? (
              <>
                <button ref={prendre} className={styles.fort} onClick={() => setRefus(onRelier(autre.id))}>
                  {t.tirerEntre}
                </button>
                <button onClick={() => choisir("choisir")}>{t.comparerAutre}</button>
              </>
            ) : (
              <>
                {onPoudrer && cote === null && (
                  <button className={styles.fort} onClick={onPoudrer}>
                    {t.empreinte.poudrer}
                  </button>
                )}
                {cote === null && autres.length > 0 && (
                  <button className={onPoudrer ? undefined : styles.fort} onClick={() => choisir("choisir")}>
                    {t.comparer}
                  </button>
                )}
                {!surTableau && <button onClick={onPunaiser}>{t.punaiser}</button>}
                {surTableau && onTirer && <button onClick={onTirer}>{t.tirer}</button>}
                {surTableau && detachable && <button onClick={onDepunaiser}>{t.depunaiser}</button>}
              </>
            )}
            <button onClick={onFermer}>{t.fermer}</button>
          </div>
        </footer>
      </div>
    </Scene>
  );
}
