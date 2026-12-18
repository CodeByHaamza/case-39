"use client";
/** Une carte, en grand : ses mots et son image. Un document s'agrandit, et se fait defiler. */
import { useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";
import type { Carte } from "../moteur/vue";
import papier from "./carte.module.css";
import { useImage } from "./images";
import styles from "./lecture.module.css";
import { Photo } from "./Photo";
import type { Textes } from "./textes";

interface Props {
  carte: Carte;
  noms: Map<string, string>;
  t: Textes;
}

export function Piece({ carte, noms, t }: Props) {
  const document = carte.genre === "document";
  const img = useImage(document ? carte.id : null);
  const [gros, setGros] = useState(false);
  const cadre = useRef<HTMLDivElement>(null);
  const origine = carte.qui ?? carte.lieu;

  /** Agrandir la ou l'on a clique : ce point reste sous la souris. */
  function viser(e: MouseEvent<HTMLImageElement>) {
    const avant = e.currentTarget.getBoundingClientRect();
    const [x, y] = [(e.clientX - avant.left) / avant.width, (e.clientY - avant.top) / avant.height];
    const feuille = e.currentTarget;
    flushSync(() => setGros(!gros));
    const apres = feuille.getBoundingClientRect();
    cadre.current!.scrollBy(apres.left + x * apres.width - e.clientX, apres.top + y * apres.height - e.clientY);
  }

  return (
    <article className={styles.piece} data-genre={carte.genre} aria-label={carte.titre}>
      <header>
        <div>
          <p className={papier.genre}>{t.genres[carte.genre]}</p>
          <h2>{carte.titre}</h2>
          {origine && <p className={papier.qui}>{noms.get(origine)}</p>}
        </div>
        {document && img && <button onClick={() => setGros(!gros)}>{gros ? t.reduire : t.agrandir}</button>}
      </header>
      {/* Au clavier aussi, une feuille agrandie se fait defiler : il lui faut le focus. */}
      <div ref={cadre} className={styles.cadre} tabIndex={document ? 0 : undefined}>
        {!document ? (
          <div className={`${styles.papier} ${papier[carte.genre]}`}>
            <Photo carte={carte} className={styles.cliche} />
            {carte.texte?.split("\n").map((ligne, i) => (
              <p key={i}>{ligne}</p>
            ))}
          </div>
        ) : img ? (
          // Une image locale (blob:), que next/image ne sait pas optimiser.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={carte.titre} data-gros={gros} draggable={false} onClick={viser} />
        ) : (
          <p>{img === undefined ? t.chargement : t.hsServeur}</p>
        )}
      </div>
    </article>
  );
}
