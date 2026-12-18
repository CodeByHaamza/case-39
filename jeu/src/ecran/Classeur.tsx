"use client";
/** Le classeur de metal, dans le bureau : on y range les affaires closes, et on en sort une autre. Chacune garde sa partie. */
import type { VuePartie } from "../moteur/vue";
import styles from "./classeur.module.css";
import { Fenetre } from "./Fenetre";
import { memoire } from "./memoire";
import type { Textes } from "./textes";
import { dossier } from "./zones";

interface Props {
  vue: VuePartie;
  t: Textes;
  occupe: boolean;
  /** Ce que le serveur vient de repondre, si la chemise ne s'ouvre pas. */
  message: string;
  onOuvrir: (numero: number) => void;
  onFermer: () => void;
}

/** Vrai s'il y a autre chose a sortir que l'affaire en cours. */
export const aClasser = (vue: VuePartie) => vue.suite !== undefined || vue.numero > 1 || memoire.sauvegarde(2) !== null;

export function Classeur({ vue, t, occupe, message, onOuvrir, onFermer }: Props) {
  const m = t.classeur;
  /** Deja commencee, ou juste apres une affaire close. Le serveur a le dernier mot. */
  const ouverte = (n: number) => n === 1 || vue.suite === n || memoire.sauvegarde(n) !== null;
  return (
    <Fenetre titre={m.titre} onFermer={onFermer} className={styles.tiroir} pied={<button onClick={onFermer}>{t.fermer}</button>}>
      <p>{m.texte}</p>
      <ul>
        {(vue.dossiers ?? []).map(({ numero, titre, date }) => {
          const ici = numero === vue.numero;
          const etat = ici ? m.ici : ouverte(numero) ? date : m.ferme;
          return (
            <li key={numero}>
              <button
                aria-label={ici || !ouverte(numero) ? `${titre} (${etat})` : m.sortir(titre)}
                aria-current={ici || undefined}
                disabled={ici || occupe || !ouverte(numero)}
                onClick={() => onOuvrir(numero)}
              >
                <b aria-hidden="true">{dossier(numero)}</b>
                <strong>{titre}</strong>
                <small>{etat}</small>
              </button>
            </li>
          );
        })}
      </ul>
      <p role="status">{message}</p>
    </Fenetre>
  );
}
