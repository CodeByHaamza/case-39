"use client";
/** Le carton d'avant le titre, comme au cinema : qui a fait le jeu. Une fois par visite, et n'importe quel geste le passe. */
import { useEffect, useEffectEvent, useSyncExternalStore } from "react";
import { langueParmi, type Langue } from "../moteur/langues";
import { AUTEUR, PORTRAIT } from "./auteur";
import { memoire } from "./memoire";
import { useReglages } from "./reglages";
import { Scene } from "./Scene";
import styles from "./studio.module.css";
import { TEXTES } from "./textes";

/** Ce qu'il dure, en ms : le noir, l'iris qui s'ouvre, le temps de lire, et le noir (studio.module.css). */
const DUREE = 5200;
const DUREE_CALME = 2400;

const jamais = () => () => {};
/** La partie n'est pas encore la : on demande la langue au navigateur. */
const langueDuNavigateur = (): Langue => memoire.langue() ?? langueParmi(navigator.languages);

/** Vrai si ce joueur a deja vu le carton pendant cette visite. Le serveur ne le sait pas : il dit non. */
export const useDejaVu = () => useSyncExternalStore(jamais, memoire.studio, () => false);

export function Studio({ onFin }: { onFin: () => void }) {
  const { calme } = useReglages();
  const langue = useSyncExternalStore(jamais, langueDuNavigateur, (): Langue => "en");
  const passer = () => {
    memoire.garderStudio();
    onFin();
  };
  const finir = useEffectEvent(passer);

  useEffect(() => {
    const id = setTimeout(() => finir(), calme ? DUREE_CALME : DUREE);
    const touche = (e: KeyboardEvent) => {
      // Echap ferme deja la fenetre, et Tab ou Maj ne demandent rien.
      if (!["Escape", "Tab", "Shift", "Control", "Alt", "Meta"].includes(e.key)) finir();
    };
    window.addEventListener("keydown", touche);
    return () => {
      clearTimeout(id);
      window.removeEventListener("keydown", touche);
    };
  }, [calme]);

  return (
    <Scene titre={AUTEUR} onFermer={passer} className={styles.scene}>
      <div className={styles.carton} lang={langue} data-testid="studio" onClick={passer}>
        <p className={styles.un}>{TEXTES[langue].generique.unJeuDe}</p>
        <div className={styles.rond}>
          {/* Le fil rouge passe derriere, d'un bord a l'autre de l'ecran. */}
          <span className={styles.fil} aria-hidden="true" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PORTRAIT} alt="" width={460} height={460} draggable={false} />
        </div>
        <h1 className={styles.nom}>{AUTEUR}</h1>
      </div>
    </Scene>
  );
}
