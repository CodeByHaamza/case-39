"use client";
/** Le bureau de l'inspecteur : l'accueil et la pause. Chaque objet mene quelque part, et le dossier ramene au jeu. */
import { useId, useState, type CSSProperties } from "react";
import { Decoupe } from "./Boite";
import styles from "./bureau.module.css";
import { PATIENCE } from "./clins";
import { Scene } from "./Scene";
import { jouer } from "./son";
import type { Textes } from "./textes";

type Objet = "dossier" | "plan" | "carnet" | "telephone" | "clope" | "cafe";

/** Sur l'image, en pour cent : le centre, la taille, et ou poser l'etiquette. */
const PLACES: Record<Objet, [x: number, y: number, l: number, h: number, etiquette: number]> = {
  dossier: [48.5, 53, 31, 36, 88],
  plan: [20.4, 60, 26, 33, 92],
  carnet: [76, 56, 17, 32, 94],
  telephone: [20.8, 27, 21, 30, 92],
  clope: [86, 38.5, 15, 21, 4],
  cafe: [69.8, 28.5, 13.5, 21, 4],
};
const OBJETS = Object.keys(PLACES) as Objet[];

interface Props {
  t: Textes;
  calme: boolean;
  /** Vrai a l'ouverture du jeu, faux en pause. */
  accueil: boolean;
  commencee: boolean;
  /** L'affaire est close : le tampon le dit, et le cafe est froid pour de bon. */
  close: boolean;
  onEntrer: () => void;
  onObjet: (o: Exclude<Objet, "dossier">) => void;
}

export function Bureau({ t, calme, accueil, commencee, close, onEntrer, onObjet }: Props) {
  const [vise, setVise] = useState<Objet>("dossier");
  const [plonge, setPlonge] = useState(false);
  const [clics, setClics] = useState(0);
  const id = useId();
  const mots = (o: Objet) => t.objets[o === "dossier" && commencee ? "suite" : o];
  const [x, y] = PLACES[vise];
  const agace = clics >= PATIENCE;

  return (
    <Scene titre={t.bureau} onFermer={onEntrer} className={styles.scene}>
      <div
        className={styles.piece}
        data-plonge={plonge}
        data-accueil={accueil}
        data-eteinte={clics % 2 === 1}
        onAnimationEnd={(e) => plonge && e.target === e.currentTarget && onEntrer()}
      >
        <h1 className={styles.titre}>
          <Decoupe>{(accueil ? "Case 39" : t.pause).toUpperCase()}</Decoupe>
        </h1>
        <div className={styles.table} style={{ "--x": `${x}%`, "--y": `${y}%` } as CSSProperties}>
          {close && <span className={styles.clos} data-testid="clos" aria-hidden="true" />}
          {/* Rien qu'un clin d'oeil, pour la souris : la lampe s'eteint, se rallume, et lasse l'inspecteur. */}
          <span
            className={styles.lampe}
            data-testid="lampe"
            aria-hidden="true"
            onClick={() => {
              jouer("clic");
              setClics(clics + 1);
            }}
          />
          <span className={styles.fumee} aria-hidden="true">
            {[0, 1, 2, 3, 4, 5].map((n) => (
              <i key={n} style={{ animationDelay: `${n * 0.9}s`, "--d": `${[40, -30, 70, 10, -50, 25][n]}%` } as CSSProperties} />
            ))}
          </span>
          <ul>
            {/* Le cafe ne sert qu'a qui cherche. */}
            {OBJETS.filter((o) => o !== "cafe" || (commencee && !close)).map((o) => {
              const [cx, cy, l, h, etiquette] = PLACES[o];
              return (
                <li key={o}>
                  <button
                    aria-labelledby={`${id}-${o}`}
                    aria-describedby={`${id}-${o}-phrase`}
                    style={{ "--cx": `${cx}%`, "--cy": `${cy}%`, "--l": `${l}%`, "--h": `${h}%`, "--e": `${etiquette}%` } as CSSProperties}
                    // Viser a la souris, c'est aussi donner le focus : un seul objet entoure a la fois.
                    onPointerEnter={(e) => e.currentTarget.focus({ preventScroll: true })}
                    onFocus={() => {
                      setVise(o);
                      setClics((n) => n % 2);
                    }}
                    onClick={() => (o !== "dossier" ? onObjet(o) : calme ? onEntrer() : setPlonge(true))}
                  >
                    {/* Un rond au crayon rouge, autour de ce qu'on vise. */}
                    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
                      <path pathLength={1} d="M18 14C48 -4 90 4 97 38S82 99 46 98S-1 72 4 40S34 0 74 7" />
                    </svg>
                    <span id={`${id}-${o}`} className={styles.etiquette}>
                      {mots(o)[0]}
                    </span>
                    <small id={`${id}-${o}-phrase`}>{mots(o)[1]}</small>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <p key={agace ? "lampe" : vise} className={styles.phrase} data-clin={agace} aria-hidden="true">
          {agace ? t.clinLampe : mots(vise)[1]}
        </p>
      </div>
    </Scene>
  );
}
