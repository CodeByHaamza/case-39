"use client";
/** La boite de texte : un nom decoupe dans le journal, et une replique qui se tape lettre par lettre. */
import { useEffect, useEffectEvent, useState } from "react";
import { delai } from "./replique";
import styles from "./scene.module.css";

/** Un titre en lettres decoupees, comme une lettre anonyme. */
export function Decoupe({ children }: { children: string }) {
  return (
    <span className={styles.decoupe}>
      <span className={styles.lu}>{children}</span>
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
  onFini: () => void;
}

/** Un texte qui se tape lettre par lettre. */
export function Frappe({ texte, ms, attente, fini, onFini }: PropsFrappe) {
  const [n, setN] = useState(0);
  const finir = useEffectEvent(onFini);

  useEffect(() => {
    if (fini) return;
    if (ms === 0 || n >= texte.length) {
      finir();
      return;
    }
    const id = setTimeout(() => setN(n + 1), n === 0 ? attente + ms : delai(texte[n - 1], ms));
    return () => clearTimeout(id);
  }, [n, fini, texte, ms, attente]);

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
  ms: number;
  attente?: number;
  fini: boolean;
  /** Une fleche quand c'est au joueur de tourner la page. */
  page?: boolean;
  onFini: () => void;
  /** Un clic finit la replique, ou passe a la suivante. */
  onSuite: () => void;
}

/** Un vrai bouton : Entree fait avancer, et son nom dit la replique entiere a un lecteur d'ecran. */
export function Boite({ nom, texte, cle, cote, ms, attente = 0, fini, page, onFini, onSuite }: Props) {
  return (
    <button
      type="button"
      className={styles.boite}
      data-cote={cote}
      data-fini={fini}
      aria-label={`${nom} : ${texte}`}
      onClick={onSuite}
      autoFocus
    >
      <span className={styles.nom} aria-hidden="true">
        <Decoupe>{nom.toUpperCase()}</Decoupe>
      </span>
      <span className={styles.replique} aria-hidden="true">
        <Frappe key={cle} texte={texte} ms={ms} attente={attente} fini={fini} onFini={onFini} />
      </span>
      {page && fini && <span className={styles.page} aria-hidden="true" />}
    </button>
  );
}
