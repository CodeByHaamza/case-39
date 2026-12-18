"use client";
/** Le carnet a spirale : a gauche les liens qui tiennent, a droite une page pour les notes du joueur. */
import { useState } from "react";
import type { Fil } from "../moteur/partie";
import { estCypher } from "./clins";
import { Fenetre } from "./Fenetre";
import { cleFil, memoire, type Notes } from "./memoire";
import styles from "./carnet.module.css";
import type { Textes } from "./textes";

interface Props {
  t: Textes;
  fils: Fil[];
  /** Les phrases ecrites en tendant les fils. */
  phrases: Notes;
  titre: (id: string) => string;
  onFermer: () => void;
}

export function Carnet({ t, fils, phrases, titre, onFermer }: Props) {
  const [texte, setTexte] = useState(() => memoire.carnet());
  return (
    <Fenetre titre={t.objets.carnet[0]} onFermer={onFermer} className={styles.carnet} pied={<button onClick={onFermer}>{t.fermer}</button>}>
      <section className={styles.page}>
        <h2>{t.carnetTenu}</h2>
        {fils.length === 0 ? (
          <p>{t.carnetVide}</p>
        ) : (
          <ol className={styles.liens}>
            {fils.map((f) => {
              const cle = cleFil(f.de, f.vers);
              return (
                <li key={cle}>
                  {titre(f.de)} — {titre(f.vers)} <em>{t.raisons[f.raison]}</em>
                  {phrases[cle] && <q>{phrases[cle]}</q>}
                </li>
              );
            })}
          </ol>
        )}
      </section>
      <section className={styles.page}>
        <h2>
          <label htmlFor="carnet-notes">{t.carnetNotes}</label>
        </h2>
        <textarea
          id="carnet-notes"
          maxLength={5000}
          value={texte}
          onChange={(e) => {
            setTexte(e.target.value);
            memoire.garderCarnet(e.target.value);
          }}
        />
        <p role="status" className={styles.clin}>
          {estCypher(texte) && t.clinCypher}
        </p>
      </section>
    </Fenetre>
  );
}
