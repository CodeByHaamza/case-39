"use client";
/** La boite de texte : un nom decoupe dans le journal, et une replique qui se tape lettre par lettre. */
import { useEffect, useEffectEvent, useRef, useState, type MouseEvent } from "react";
import { delai } from "./replique";
import { parler } from "./son";
import styles from "./scene.module.css";

/** Un titre en lettres decoupees, comme une lettre anonyme. `muet` : celui qui l'entoure le dit deja. */
export function Decoupe({ children, muet }: { children: string; muet?: boolean }) {
  return (
    <span className={styles.decoupe}>
      {!muet && <span className={styles.lu}>{children}</span>}
      {[...children].map((c, i) => (
        <span
          key={i}
          aria-hidden="true"
          className={c === " " ? styles.blanc : styles.lettre}
          style={{ rotate: `${[-4, 3, -2, 5, -3, 2][i % 6]}deg` }}
        >
          {c}
        </span>
      ))}
    </span>
  );
}

interface PropsFrappe {
  texte: string;
  ms: number;
  /** Un silence avant la premiere lettre. */
  attente: number;
  fini: boolean;
  /** Qui le dit (sa voix), ou « machine » s'il s'ecrit. Sans voix, en silence. */
  voix?: string;
  onFini: () => void;
}

/** Un texte qui se tape lettre par lettre. */
export function Frappe({ texte, ms, attente, fini, voix, onFini }: PropsFrappe) {
  const [n, setN] = useState(0);
  const finir = useEffectEvent(onFini);

  useEffect(() => {
    if (fini) return;
    if (ms === 0 || n >= texte.length) {
      finir();
      return;
    }
    const ecrire = () => {
      if (voix && /[\p{L}\d]/u.test(texte[n])) parler(voix, ms);
      setN(n + 1);
    };
    const id = setTimeout(ecrire, n === 0 ? attente + ms : delai(texte[n - 1], ms));
    return () => clearTimeout(id);
  }, [n, fini, texte, ms, attente, voix]);

  // La suite est deja la, invisible : les lignes ne sautent pas pendant la frappe.
  return (
    <>
      {fini ? texte : texte.slice(0, n)}
      {!fini && <span className={styles.aVenir}>{texte.slice(n)}</span>}
    </>
  );
}

interface Props {
  nom: string;
  texte: string;
  /** Change a chaque replique, meme si le texte est le meme. */
  cle: number;
  cote: "lui" | "moi";
  /** L'id de celui d'en face : sa voix. */
  qui: string;
  ms: number;
  attente?: number;
  fini: boolean;
  /** Une fleche quand c'est au joueur de tourner la page. */
  page?: boolean;
  onFini: () => void;
  /** Un clic finit la replique, ou passe a la suivante. */
  onSuite: () => void;
}

/** Un clic a cote de la boite compte aussi : elle change de cote a chaque replique. Les autres boutons gardent le leur. */
export const ailleurs = (onSuite: () => void) => (e: MouseEvent) => {
  if (!(e.target as Element).closest("button")) onSuite();
};

/** Un vrai bouton : Entree fait avancer, et son nom dit la replique entiere a un lecteur d'ecran. */
export function Boite({ nom, texte, cle, cote, qui, ms, attente = 0, fini, page, onFini, onSuite }: Props) {
  const boite = useRef<HTMLButtonElement>(null);
  // Une question choisie disparait avec son menu : le clavier revient ici, et Entree passe la suite.
  useEffect(() => boite.current?.focus({ preventScroll: true }), [cle]);
  return (
    <button
      ref={boite}
      type="button"
      className={styles.boite}
      data-cote={cote}
      data-fini={fini}
      aria-label={`${nom} : ${texte}`}
      onClick={onSuite}
    >
      <span className={styles.nom} aria-hidden="true">
        <Decoupe muet>{nom.toUpperCase()}</Decoupe>
      </span>{" "}
      <span className={styles.replique} aria-hidden="true">
        <Frappe key={cle} texte={texte} ms={ms} attente={attente} fini={fini} voix={cote === "moi" ? "inspecteur" : qui} onFini={onFini} />
      </span>
      {page && fini && <span className={styles.page} aria-hidden="true" />}
    </button>
  );
}
