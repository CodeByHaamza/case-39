"use client";
/** Les cartes en main. Un clic les lit ; en les glissant, on les punaise ou l'on veut. */
import { useRef, useState, type PointerEvent } from "react";
import type { Carte } from "../moteur/vue";
import papier from "./carte.module.css";
import commun from "./commun.module.css";
import styles from "./pile.module.css";
import { Photo } from "./Photo";
import type { Textes } from "./textes";

/** En deca, c'est un clic qui a tremble. */
const SEUIL = 8;

interface Props {
  cartes: Carte[];
  /** Vrai si le joueur n'a encore rien trouve. */
  vide: boolean;
  t: Textes;
  onLire: (id: string) => void;
  /** La carte est lachee en ce point de l'ecran. */
  onPoser: (id: string, x: number, y: number) => void;
}

export function Pile({ cartes, vide, t, onLire, onPoser }: Props) {
  const [tenue, setTenue] = useState<{ carte: Carte; x: number; y: number } | null>(null);
  const depart = useRef<{ x: number; y: number } | null>(null);
  const glissee = useRef(false);

  const prendre = (e: PointerEvent) => {
    if (e.button !== 0) return;
    // Des l'appui : une souris rapide quitte la carte avant d'avoir franchi le seuil.
    e.currentTarget.setPointerCapture(e.pointerId);
    depart.current = { x: e.clientX, y: e.clientY };
    glissee.current = false;
  };
  const bouger = (carte: Carte) => (e: PointerEvent) => {
    const d = depart.current;
    if (!d || (!glissee.current && Math.hypot(e.clientX - d.x, e.clientY - d.y) < SEUIL)) return;
    glissee.current = true;
    setTenue({ carte, x: e.clientX, y: e.clientY });
  };
  const lacher = (carte: Carte) => (e: PointerEvent) => {
    if (depart.current && glissee.current) onPoser(carte.id, e.clientX, e.clientY);
    depart.current = null;
    setTenue(null);
  };
  const abandonner = () => {
    depart.current = null;
    setTenue(null);
  };

  return (
    <section className={styles.pile} aria-label={t.pile} data-tenue={tenue !== null}>
      <h2>{t.pile}</h2>
      {cartes.length === 0 ? (
        <p className={commun.discret}>{vide && t.pileVide}</p>
      ) : (
        <ul onDragStart={(e) => e.preventDefault()}>
          {cartes.map((c) => (
            <li key={c.id}>
              <button
                className={`${styles.petite} ${papier[c.genre]}`}
                data-prise={tenue?.carte.id === c.id}
                onPointerDown={prendre}
                onPointerMove={bouger(c)}
                onPointerUp={lacher(c)}
                onPointerCancel={abandonner}
                onClick={() => {
                  // Le clic qui suit un glisser n'en est pas un.
                  if (!glissee.current) onLire(c.id);
                  glissee.current = false;
                }}
              >
                <Photo carte={c} className={styles.mini} />
                <span>
                  <span className={papier.genre}>{t.genres[c.genre]}</span>
                  {c.titre}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {tenue && (
        <div className={`${styles.tenue} ${papier[tenue.carte.genre]}`} style={{ left: tenue.x, top: tenue.y }} aria-hidden="true">
          <Photo carte={tenue.carte} className={styles.cliche} />
          {tenue.carte.titre}
        </div>
      )}
    </section>
  );
}
