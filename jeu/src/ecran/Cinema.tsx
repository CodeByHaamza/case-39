"use client";
/**
 * Un petit film : des plans, un sous-titre sous chacun, des bruits, et parfois un eclair.
 * Il avance seul. Un clic ou Entree passe au plan suivant, un bouton saute la fin. Sans mouvements, c'est le joueur qui tourne les pages.
 */
import { useEffect, useEffectEvent, useState, type CSSProperties, type ReactNode } from "react";
import styles from "./cinema.module.css";
import type { Note } from "./plans";
import { useReglages } from "./reglages";
import { jouer, preparer } from "./son";
import type { Textes } from "./textes";
import { useViser } from "./useViser";

export interface Plan {
  texte: string;
  image: ReactNode;
  bruits?: readonly Note[];
  eclair?: number;
  noir?: number;
  /** Ce plan-la n'avance pas seul : il attend un geste, et voici comment on l'appelle. */
  attend?: string;
  /** Et un second bouton pour s'en aller. Un clic a cote ne choisit pas a la place du joueur. */
  sinon?: string;
  /** Ce qu'il dure, en ms. Sans rien : le temps de lire. */
  duree?: number;
}

/** Le temps de lire, et de regarder. */
const dureeDe = (texte: string) => Math.max(5600, 2200 + texte.length * 72);

interface Props {
  plans: readonly Plan[];
  t: Textes;
  onFin: () => void;
  /** Sauter le film. Sans rien : comme a la fin. */
  onPasser?: () => void;
}

export function Cinema({ plans, t, onFin, onPasser = onFin }: Props) {
  const [n, setN] = useState(0);
  const { calme } = useReglages();
  const plan = plans[n];
  const bouton = useViser<HTMLButtonElement>();
  const suite = () => (n + 1 < plans.length ? setN(n + 1) : onFin());
  const avancer = useEffectEvent(suite);

  useEffect(() => {
    preparer(...new Set(plans.flatMap((p) => (p.bruits ?? []).map(([, nom]) => nom))));
  }, [plans]);

  // Les bruits partent a leur heure, et se taisent quand on change de plan.
  useEffect(() => {
    const stops: (() => void)[] = [];
    const ids = (plan.bruits ?? []).map(([dans, nom, force = 1, vite = 1]) =>
      setTimeout(() => stops.push(jouer(nom, { force, vite })), dans * 1000),
    );
    return () => {
      ids.forEach(clearTimeout);
      stops.forEach((f) => f());
    };
  }, [plan]);

  useEffect(() => {
    if (calme || plan.attend) return;
    const id = setTimeout(() => avancer(), plan.duree ?? dureeDe(plan.texte));
    return () => clearTimeout(id);
  }, [plan, calme]);

  return (
    <div className={styles.cinema} data-testid="cinema" data-plan={n} onClick={() => plan.sinon ?? suite()}>
      <div key={n} className={styles.ecran} style={{ "--noir": `${calme ? 0 : (plan.noir ?? 0)}s` } as CSSProperties}>
        {plan.image}
        {plan.eclair !== undefined && !calme && (
          <span className={styles.eclair} style={{ animationDelay: `${plan.eclair}s` }} aria-hidden="true" />
        )}
      </div>
      <footer className={styles.bas}>
        <p key={n} role="status" className={styles.soustitre}>
          {plan.texte}
        </p>
        <div className={styles.commandes}>
          <button ref={bouton} data-attend={Boolean(plan.attend)} onClick={(e) => (e.stopPropagation(), suite())}>
            {plan.attend ?? t.film.suite}
          </button>
          {(plan.sinon || !plan.attend) && (
            <button onClick={(e) => (e.stopPropagation(), onPasser())} className={styles.passer}>
              {plan.sinon ?? t.film.passer}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
