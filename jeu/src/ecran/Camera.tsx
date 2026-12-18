"use client";
/** Un decor filme : l'image, les personnages dessines dessus, et une camera qui s'approche ou s'eloigne. */
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { HAUTEUR, type Rectangle } from "./decors";
import { filmer, type Bobines, type Prise } from "./film";
import { cadrer, LARGEUR, type Cadre } from "./plans";
import { useReglages } from "./reglages";
import styles from "./cinema.module.css";

/** Une image pour chaque 24e de seconde, comme au cinema. */
const PAR_SECONDE = 24;

/** Un bouton ou un papier, pose sur le decor : il suit la camera. */
export const surDecor = ([x, y, l, h]: Rectangle): CSSProperties => ({
  left: `${(x / LARGEUR) * 100}%`,
  top: `${(y / HAUTEUR) * 100}%`,
  width: `${(l / LARGEUR) * 100}%`,
  height: `${(h / HAUTEUR) * 100}%`,
});

const charger = (src: string) => Object.assign(new Image(), { src });

interface Props {
  prise: Prise;
  /** D'ou part la camera. Sans lui, elle est deja en place. */
  de?: Cadre;
  vers: Cadre;
  /** Le temps du mouvement, en secondes. */
  duree?: number;
  children?: ReactNode;
  className?: string;
}

export function Camera({ prise, de, vers, duree = 0.5, children, className }: Props) {
  const toile = useRef<HTMLCanvasElement>(null);
  const courante = useRef(prise);
  const { calme } = useReglages();
  const [partie, setPartie] = useState(!de);

  useEffect(() => {
    courante.current = prise;
  }, [prise]);

  // Deux images plus tard : le navigateur a vu le depart, il peut glisser jusqu'a l'arrivee.
  useEffect(() => {
    let id = requestAnimationFrame(() => {
      id = requestAnimationFrame(() => setPartie(true));
    });
    return () => cancelAnimationFrame(id);
  }, []);

  useEffect(() => {
    const g = toile.current!.getContext("2d")!;
    const { devant } = courante.current;
    const bobines: Bobines = {
      inspecteur: charger("/img/inspecteur.png"),
      gens: charger("/img/gens.png"),
      duel: charger("/img/duel.png"),
      devant: devant ? charger(devant) : null,
      encre: Object.assign(document.createElement("canvas"), { width: LARGEUR, height: HAUTEUR }),
    };
    const debut = performance.now();
    let derniere = -1;
    let id = requestAnimationFrame(function boucle(ms) {
      const n = Math.floor((Math.max(0, ms - debut) / 1000) * PAR_SECONDE);
      // Sans mouvement, une image arretee : celle d'apres, quand tout est en place.
      if (n !== derniere) filmer(g, courante.current, bobines, calme ? 60 : n / PAR_SECONDE);
      derniere = n;
      id = requestAnimationFrame(boucle);
    });
    return () => cancelAnimationFrame(id);
  }, [calme]);

  return (
    <div className={`${styles.vue} ${className ?? ""}`}>
      <div className={styles.cadre}>
        <div
          className={styles.pellicule}
          data-testid="pellicule"
          style={{ transform: cadrer(partie || calme ? vers : de!), transitionDuration: calme ? "0s" : `${duree}s` }}
        >
          {/* Du pixel art, agrandi sans lissage. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={prise.image} alt="" draggable={false} />
          <canvas ref={toile} width={LARGEUR} height={HAUTEUR} aria-hidden="true" />
          {children}
        </div>
      </div>
    </div>
  );
}
