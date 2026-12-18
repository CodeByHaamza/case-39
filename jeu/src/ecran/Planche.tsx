/** Toutes les cartes d'un coup, rangees par genre, avec leur image : pour en choisir une. */
import type { Carte } from "../moteur/vue";
import papier from "./carte.module.css";
import { apercu, GENRES } from "./contexte";
import { Photo } from "./Photo";
import styles from "./planche.module.css";
import type { Textes } from "./textes";

interface Props {
  cartes: Carte[];
  t: Textes;
  choisie?: string;
  onChoisir: (id: string) => void;
}

export function Planche({ cartes, t, choisie, onChoisir }: Props) {
  return GENRES.map((g) => {
    const siennes = cartes.filter((c) => c.genre === g);
    return (
      siennes.length > 0 && (
        <div key={g} className={styles.genre}>
          <h3>{t.genresPluriel[g]}</h3>
          <ul>
            {siennes.map((c) => (
              <li key={c.id}>
                <button className={papier[g]} aria-pressed={choisie === c.id} aria-label={c.titre} onClick={() => onChoisir(c.id)}>
                  <Photo carte={c} className={styles.photo} />
                  <span className={styles.mots}>
                    <strong>{c.titre}</strong>
                    {c.texte && <span>{apercu(c.texte, 80)}</span>}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )
    );
  });
}
