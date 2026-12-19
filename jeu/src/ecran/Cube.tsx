"use client";
/**
 * Un cube qu'on tourne dans les mains. Une pastille tiree du doigt fait tourner sa rangee, le vide autour tourne le cube,
 * et six boutons font la meme chose au clavier. C'est la seule chose du jeu qui soit en couleurs.
 */
import { useEffect, useMemo, useRef, useState, type PointerEvent } from "react";
import {
  ajouter,
  appliquer,
  COTES,
  coupAuDoigt,
  faceVers,
  FACES,
  rejouer,
  retour,
  tournerVue,
  type Coup,
  type Face,
  type V3,
  type Vue,
} from "./quarts";
import styles from "./cube.module.css";
import { jouer } from "./son";

/** Ce que le serveur donne quand le tiroir s'ouvre. */
export interface MotsCube {
  titre: string;
  /** La premiere phrase, puis apres quelques tours, et quand il est en ordre. */
  trouve: string;
  joue: string;
  fini: string;
  /** Le mot qui allait avec. */
  billet: string;
  faces: Record<Face, string>;
  tourner: string;
  defaire: string;
  melanger: string;
  ranger: string;
  /** Ce qui se passe bien apres le generique, si le cube est en ordre (Generique.tsx). */
  apres: string[];
}

/** Un quart de tour, en ms. Le meme temps que dans cube.module.css. */
const DUREE = 190;
/** En dessous, en pixels, le doigt n'a pas encore choisi. */
const DECIDE = 10;

interface Props {
  coups: string;
  onCoups: (coups: string) => void;
  mots: MotsCube;
  calme: boolean;
}

/** Ce qu'on tient : une pastille, ou le cube entier. */
type Prise = { x: number; y: number; pastille: { p: V3; n: V3 } | null };

export function Cube({ coups, onCoups, mots, calme }: Props) {
  const [vue, setVue] = useState<Vue>({ x: -26, y: -34 });
  /** Le quart de tour qui se fait sous nos yeux, et ceux qui attendent derriere. */
  const [tour, setTour] = useState<Coup | null>(null);
  const [file, setFile] = useState<Coup[]>([]);
  const prise = useRef<Prise | null>(null);
  const cubes = useMemo(() => rejouer(coups), [coups]);
  const arriere = retour(coups);

  useEffect(() => {
    if (!tour) return;
    const fin = setTimeout(() => {
      onCoups(ajouter(coups, tour));
      setTour(null);
    }, DUREE);
    return () => clearTimeout(fin);
  }, [tour, coups, onCoups]);

  // Le suivant part quand le precedent a fini, et que l'image est a jour.
  useEffect(() => {
    if (tour || file.length === 0) return;
    const image = requestAnimationFrame(() => {
      setTour(file[0]);
      setFile(file.slice(1));
    });
    return () => cancelAnimationFrame(image);
  }, [tour, file]);

  function faire(c: Coup) {
    jouer("clic", { force: 0.7, vite: 0.75 + 0.2 * Math.random() });
    if (calme) onCoups(ajouter(coups, c));
    else setFile((f) => [...f, c]);
  }

  function prendre(e: PointerEvent<HTMLDivElement>) {
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const { cube, cote } = (e.target as HTMLElement).dataset;
    const c = cube ? cubes[Number(cube)] : undefined;
    prise.current = { x: e.clientX, y: e.clientY, pastille: c ? { p: c.p, n: appliquer(c.m, COTES[Number(cote)]) } : null };
  }

  function tirer(e: PointerEvent<HTMLDivElement>) {
    const p = prise.current;
    if (!p) return;
    const vers = [e.clientX - p.x, e.clientY - p.y] as const;
    if (!p.pastille) {
      prise.current = { ...p, x: e.clientX, y: e.clientY };
      setVue((v) => tournerVue(v, vers));
    } else if (Math.hypot(...vers) > DECIDE) {
      // Une pastille, un quart de tour : il faut relacher pour le suivant.
      prise.current = null;
      faire(coupAuDoigt(p.pastille.p, p.pastille.n, vers, vue));
    }
  }

  const lacher = () => (prise.current = null);

  return (
    <div className={styles.cube}>
      <div
        className={styles.main}
        data-testid="cube"
        data-coups={coups}
        onPointerDown={prendre}
        onPointerMove={tirer}
        onPointerUp={lacher}
        onPointerCancel={lacher}
        aria-hidden="true"
      >
        <div className={styles.tout} style={{ transform: `rotateX(${vue.x}deg) rotateY(${vue.y}deg)` }}>
          {cubes.map(({ chez, p, m }, i) => {
            const a = tour && p[tour.axe] === tour.couche ? [0, 1, 2].map((axe) => (axe === tour.axe ? tour.sens * 90 : 0)) : [0, 0, 0];
            // Les lignes de la matrice, en colonnes : c'est l'ordre du CSS. La place se compte en petits cubes.
            const tourne = [0, 1, 2].map((c) => `${m[0][c]},${m[1][c]},${m[2][c]},0`).join(",");
            const place = p.map((x) => `calc(${x} * var(--u))`).join(",");
            return (
              <div
                key={chez.join()}
                className={styles.petit}
                data-tourne={tour !== null}
                style={{
                  transform: `rotateX(${a[0]}deg) rotateY(${a[1]}deg) rotateZ(${a[2]}deg) translate3d(${place}) matrix3d(${tourne},0,0,0,1)`,
                }}
              >
                {COTES.map((d, n) => {
                  const dehors = d[0] * chez[0] + d[1] * chez[1] + d[2] * chez[2] === 1;
                  return <i key={n} data-cote={n} {...(dehors && { "data-cube": i })} />;
                })}
              </div>
            );
          })}
        </div>
      </div>
      <div className={styles.faces} role="group" aria-label={mots.tourner}>
        {(Object.keys(FACES) as Face[]).map((f) => (
          <button key={f} onClick={() => faire(faceVers(f, vue))}>
            {mots.faces[f]}
          </button>
        ))}
        {/* Un quart de tour en arriere, jusqu'au cube d'avant le melange : personne ne reste coince. */}
        <button
          className={styles.defaire}
          disabled={!arriere || tour !== null || file.length > 0}
          onClick={() => arriere && faire(arriere)}
        >
          {mots.defaire}
        </button>
      </div>
    </div>
  );
}
