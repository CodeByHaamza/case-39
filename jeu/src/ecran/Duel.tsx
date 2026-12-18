"use client";
/**
 * Il degaine, sans prevenir : avant, rien a l'ecran ne parle d'une arme. Le joueur a une balle et quelques secondes, pour la
 * tete, la main ou la jambe. Trop tard, et c'est l'autre qui tire.
 * Le serveur note le tir, et dit ce qui suit. La scene se rejoue : le dernier tir remplace celui d'avant.
 */
import { useEffect, useEffectEvent, useRef, useState, type CSSProperties } from "react";
import type { VueFin } from "../moteur/fin";
import { Camera, surDecor } from "./Camera";
import cinema from "./cinema.module.css";
import { HAUTEUR, type Point } from "./decors";
import styles from "./duel.module.css";
import { CANONS, CIBLE_PLACES, DUEL, LARGE, LARGEUR, SERRE, type Temps, type Tir } from "./plans";
import { useReglages } from "./reglages";
import { jouer, preparer, useBruit } from "./son";
import type { Textes } from "./textes";
import { useViser } from "./useViser";

/** Le temps qu'il a pour tirer, en millisecondes. Sans mouvements, on laisse de quoi lire. */
const DELAI = 4500;
const DELAI_CALME = 12_000;
/** La camera arrive d'abord sur lui : avant, on ne pourrait pas viser. */
const APPROCHE = 420;
/** Deux balles perdues ne partent pas dans le meme souffle. */
const RECHARGE = 450;

const CIBLES = ["tete", "main", "jambe"] as const;

interface Props {
  fin: VueFin & { duel: NonNullable<VueFin["duel"]> };
  t: Textes;
  message: string;
  /** Envoie le tir au serveur. Rend faux si la ligne est coupee. */
  onTirer: (c: Tir) => Promise<boolean>;
  onSuite: () => void;
}

export function Duel({ fin, t, message, onTirer, onSuite }: Props) {
  const { calme } = useReglages();
  const [temps, setTemps] = useState<Temps>("attend");
  /** L'orage tombe quand il se leve. */
  useBruit(temps === "attend" ? "tonnerre" : null, undefined, 1, 0.75);
  const [impacts, setImpacts] = useState<[x: number, y: number][]>([]);
  const [rate, setRate] = useState(false);
  const perdue = useRef(0);
  const pret = useViser<HTMLButtonElement>();
  const delai = calme ? DELAI_CALME : DELAI;
  const tire = temps !== "attend" && temps !== "vise";
  /** Ce qui suit ce tir-la. Quand on rejoue, le serveur a encore l'ancien : on attend qu'il note le nouveau. */
  const apres = fin.duel.cible === temps ? fin.duel.apres : undefined;

  useEffect(() => {
    preparer("tir", "arme", "coeur", "eclat", "tension", "tonnerre");
  }, []);
  // La musique non plus ne previent pas : elle commence avec l'arme, et s'arrete avec le coup.
  const vise = temps === "vise";
  useEffect(() => (vise ? jouer("tension", { force: 0.7, boucle: true }) : undefined), [vise]);

  async function envoyer(c: Tir) {
    setRate(false);
    setRate(!(await onTirer(c)));
  }

  function tirer(c: Tir) {
    if (temps !== "vise") return;
    jouer("tir");
    if (c !== "tete" && c !== "tard") jouer("arme", { force: 0.5, vite: 0.7, dans: 0.5 });
    setTemps(c);
    void envoyer(c);
  }
  const partir = useEffectEvent(tirer);

  // Le compte a rebours, et le coeur qui bat dedans.
  useEffect(() => {
    if (temps !== "vise") return;
    jouer("arme");
    const battements = Array.from({ length: 6 }, (_, i) => jouer("coeur", { force: 1, dans: 0.4 + i * 0.7, vite: 1 + i * 0.06 }));
    const id = setTimeout(() => partir("tard"), APPROCHE + delai);
    const touche = (e: KeyboardEvent) => {
      const c = CIBLES[Number(e.key) - 1];
      if (c) partir(c);
    };
    window.addEventListener("keydown", touche);
    return () => {
      clearTimeout(id);
      battements.forEach((f) => f());
      window.removeEventListener("keydown", touche);
    };
  }, [temps, delai]);

  /** A cote : un trou dans le rideau, et le temps continue. */
  function manquer(x: number, y: number) {
    const ms = performance.now();
    if (temps !== "vise" || ms - perdue.current < RECHARGE) return;
    perdue.current = ms;
    jouer("eclat");
    setImpacts([...impacts, [x, y]]);
  }

  return (
    <div className={styles.duel} data-temps={temps} data-testid="duel">
      <div className={cinema.ecran}>
        <div
          className={styles.champ}
          onPointerDown={(e) => {
            const b = e.currentTarget.querySelector("[data-testid=pellicule]")!.getBoundingClientRect();
            manquer((e.clientX - b.x) / b.width, (e.clientY - b.y) / b.height);
          }}
        >
          <Camera prise={DUEL(fin.accuse, temps)} vers={temps === "vise" ? SERRE : LARGE} duree={temps === "vise" ? APPROCHE / 1000 : 1.1}>
            {impacts.map(([x, y], i) => (
              <span key={i} className={styles.impact} style={{ left: `${x * 100}%`, top: `${y * 100}%` }} aria-hidden="true" />
            ))}
            {temps === "vise" &&
              CIBLES.map((c, i) => (
                <button
                  key={c}
                  className={`${cinema.pose} ${styles.cible}`}
                  style={surDecor(CIBLE_PLACES[c])}
                  aria-label={t.duel.cibles[c]}
                  // Au doigt comme a la souris, le coup part quand on appuie, pas quand on relache.
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    tirer(c);
                  }}
                  onClick={() => tirer(c)}
                >
                  <span aria-hidden="true">
                    {i + 1} {t.duel.cibles[c]}
                  </span>
                </button>
              ))}
            {tire && !calme && (
              <span
                className={styles.feu}
                data-lui={temps === "tard"}
                style={enPlace(CANONS[temps === "tard" ? "lui" : "moi"])}
                aria-hidden="true"
              />
            )}
          </Camera>
        </div>
        {temps === "attend" && !calme && <span className={cinema.eclair} style={{ animationDelay: "0.5s" }} aria-hidden="true" />}
        {tire && !calme && <span className={styles.flash} data-lui={temps === "tard"} aria-hidden="true" />}
        {temps === "vise" && (
          // Le temps qui reste : un fil rouge, qui brule par un bout.
          <span className={styles.fil} style={{ animationDuration: `${delai}ms`, animationDelay: `${APPROCHE}ms` }} aria-hidden="true" />
        )}
      </div>
      <footer className={cinema.bas}>
        <p key={temps === "attend" ? 0 : tire ? 2 : 1} role="status" className={cinema.soustitre} data-vite={temps === "vise"}>
          {temps === "attend" ? fin.duel.geste : temps === "vise" ? t.duel.vite : (apres ?? (rate ? message : ""))}
        </p>
        <div className={cinema.commandes}>
          {temps === "attend" && (
            <button ref={pret} data-attend="true" onClick={() => setTemps("vise")}>
              {t.film.suite}
            </button>
          )}
          {apres && (
            <button autoFocus onClick={onSuite}>
              {t.film.suite}
            </button>
          )}
          {rate && tire && !apres && <button onClick={() => void envoyer(temps)}>{t.reessayer}</button>}
        </div>
      </footer>
    </div>
  );
}

const enPlace = ([x, y]: Point): CSSProperties => ({ left: `${(x / LARGEUR) * 100}%`, top: `${(y / HAUTEUR) * 100}%` });
