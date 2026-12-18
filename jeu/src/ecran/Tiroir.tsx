"use client";
/** Le tiroir du bas et ses cinq chiffres. Le navigateur ne les connait pas, ni ce qu'il y a derriere : il demande au serveur. */
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import type { Langue } from "../moteur/langues";
import { ouvrirTiroir } from "./api";
import { Cube, type MotsCube } from "./Cube";
import { Fenetre } from "./Fenetre";
import { memoire } from "./memoire";
import { melanger, rejouer, resolu } from "./quarts";
import { useReglages } from "./reglages";
import { jouer } from "./son";
import type { Textes } from "./textes";
import styles from "./tiroir.module.css";

/** Apres quelques quarts de tour, il se prend au jeu. */
const PRIS = 6;

interface Props {
  langue: Langue;
  t: Textes;
  /** Le tiroir vient de s'ouvrir pour la premiere fois. */
  onOuvert: () => void;
  onFermer: () => void;
}

export function Tiroir({ langue, t, onOuvert, onFermer }: Props) {
  const m = t.tiroir;
  const { calme } = useReglages();
  const [garde] = useState(() => memoire.tiroir());
  const [chiffres, setChiffres] = useState<number[]>(() => [...(garde?.code ?? "00000")].map(Number));
  const [dedans, setDedans] = useState<MotsCube | null>(null);
  const [coups, setCoups] = useState(garde?.coups ?? "");
  const [faits, setFaits] = useState(0);
  const [essais, setEssais] = useState(0);
  const [phrase, setPhrase] = useState("");
  const [occupe, setOccupe] = useState(false);
  const roues = useRef<(HTMLDivElement | null)[]>([]);

  async function tirer(code: string) {
    setOccupe(true);
    const r = await ouvrirTiroir(langue, code);
    setOccupe(false);
    if (r === "reseau") return setPhrase(t.hsServeur);
    if (!r) {
      jouer("toc", { force: 0.5, vite: 0.8 });
      setPhrase(m.refus[essais % m.refus.length]);
      return setEssais(essais + 1);
    }
    jouer("porte", { force: 0.6, vite: 1.3 });
    const c = coups || melanger(Math.random);
    setCoups(c);
    memoire.garderTiroir({ code, coups: c });
    setPhrase("");
    setDedans(r);
    onOuvert();
  }

  // Deja ouvert une fois : il ne redemande pas les chiffres, seulement ce qu'il y a dedans, dans la langue du moment.
  useEffect(() => {
    if (!garde) return;
    let parti = false;
    void ouvrirTiroir(langue, garde.code).then((r) => {
      if (parti) return;
      if (r && r !== "reseau") setDedans(r);
      else setPhrase(t.hsServeur);
    });
    return () => {
      parti = true;
    };
  }, [garde, langue, t]);

  function tourner(i: number, n: number) {
    jouer("clic", { force: 0.6, vite: 1.2 });
    setChiffres((c) => c.map((x, j) => (j === i ? (n + 10) % 10 : x)));
  }

  function touche(e: KeyboardEvent, i: number) {
    const n = chiffres[i];
    const vers = { ArrowUp: n + 1, ArrowDown: n - 1, Home: 0, End: 9 }[e.key] ?? (/^\d$/.test(e.key) ? Number(e.key) : null);
    const cote = { ArrowLeft: i - 1, ArrowRight: i + 1 }[e.key];
    if (vers !== null) tourner(i, vers);
    // Un chiffre tape passe a la roue suivante.
    if (vers !== null && /^\d$/.test(e.key)) roues.current[i + 1]?.focus();
    if (cote !== undefined) roues.current[cote]?.focus();
    if (e.key === "Enter" && !occupe) void tirer(chiffres.join(""));
    if (vers !== null || cote !== undefined || e.key === "Enter") e.preventDefault();
  }

  // Deja ouvert : on ne remontre pas le tiroir ferme, le temps que le serveur reponde.
  if (garde && !dedans && !phrase) return null;
  if (dedans) {
    const fini = resolu(rejouer(coups));
    return (
      <Fenetre
        key="dedans"
        titre={dedans.titre}
        onFermer={onFermer}
        className={styles.dedans}
        pied={
          <>
            <button onClick={onFermer}>{dedans.ranger}</button>
            <button
              onClick={() => {
                const c = melanger(Math.random);
                setCoups(c);
                setFaits(0);
                memoire.garderTiroir({ code: chiffres.join(""), coups: c });
              }}
            >
              {dedans.melanger}
            </button>
          </>
        }
      >
        <Cube
          coups={coups}
          mots={dedans}
          calme={calme}
          onCoups={(c) => {
            setCoups(c);
            setFaits(faits + 1);
            memoire.garderTiroir({ code: chiffres.join(""), coups: c });
          }}
        />
        <div className={styles.mots}>
          <p role="status">{fini ? dedans.fini : faits >= PRIS ? dedans.joue : dedans.trouve}</p>
          <blockquote>
            {dedans.billet}
            {/* Pas de nom. Juste ca, au crayon. */}
            <svg viewBox="0 0 60 46" aria-hidden="true">
              <path d="M30 0V13M25 22C16 14 10 14 3 20M25 26C15 24 9 28 5 36M27 30C21 33 18 38 18 45M35 22C44 14 50 14 57 20M35 26C45 24 51 28 55 36M33 30C39 33 42 38 42 45" />
              <ellipse cx="30" cy="27" rx="6.4" ry="7.6" />
              <circle cx="30" cy="17" r="4" />
            </svg>
          </blockquote>
        </div>
      </Fenetre>
    );
  }

  return (
    <Fenetre
      key="ferme"
      titre={m.titre}
      onFermer={onFermer}
      className={styles.tiroir}
      pied={
        <>
          <button disabled={occupe || garde !== null} onClick={() => tirer(chiffres.join(""))}>
            {m.tirer}
          </button>
          <button onClick={onFermer}>{t.fermer}</button>
        </>
      }
    >
      <div key={essais} className={styles.facade} data-refus={essais > 0}>
        {/* La toile, dans le coin. Elle etait la avant lui. */}
        <svg className={styles.toile} viewBox="0 0 100 100" aria-hidden="true">
          <path d="M0 0L98 6M0 0L88 40M0 0L62 70M0 0L32 92M0 0L4 98M24 1.5Q20 8 21.500 9.800Q15 12 15 17Q9 17 8 23Q4 20 1 24M50 3Q42 14 45 20.500Q32 24 31 35Q19 34 17 49Q8 43 2 50M76 4.700Q64 22 68 31Q48 36 47 53Q29 52 26 75Q12 66 3 76" />
        </svg>
        <div className={styles.plaque} role="group" aria-label={m.chiffres}>
          {chiffres.map((n, i) => (
            <div key={i} className={styles.roue}>
              <button tabIndex={-1} aria-label={m.plus(i + 1)} onClick={() => tourner(i, n + 1)} />
              <div
                ref={(e) => {
                  roues.current[i] = e;
                }}
                role="spinbutton"
                tabIndex={0}
                data-premier={i === 0 ? "" : undefined}
                aria-label={m.chiffre(i + 1)}
                aria-valuenow={n}
                aria-valuemin={0}
                aria-valuemax={9}
                onKeyDown={(e) => touche(e, i)}
                onWheel={(e) => tourner(i, n + (e.deltaY < 0 ? 1 : -1))}
              >
                <small aria-hidden="true">{(n + 1) % 10}</small>
                <b>{n}</b>
                <small aria-hidden="true">{(n + 9) % 10}</small>
              </div>
              <button tabIndex={-1} aria-label={m.moins(i + 1)} onClick={() => tourner(i, n - 1)} />
            </div>
          ))}
        </div>
        <i className={styles.poignee} aria-hidden="true" />
      </div>
      <p className={styles.recit}>{m.recit}</p>
      <p className={styles.refus} role="status">
        {phrase}
      </p>
    </Fenetre>
  );
}
