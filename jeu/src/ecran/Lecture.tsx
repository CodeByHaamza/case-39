"use client";
/** Une carte lue en entier. Un document arrive en image, et seulement si le joueur le tient. */
import { useState } from "react";
import type { Carte } from "../moteur/vue";
import { Fenetre } from "./Fenetre";
import papier from "./carte.module.css";
import commun from "./commun.module.css";
import styles from "./fenetre.module.css";
import { useImage } from "./images";
import { Photo } from "./Photo";
import type { Textes } from "./textes";

interface Props {
  carte: Carte;
  t: Textes;
  noms: Map<string, string>;
  surTableau: boolean;
  /** Les autres cartes du tableau, pour tirer un fil sans souris. */
  autres: { id: string; titre: string }[];
  onRelier: (vers: string) => void;
  /** Faux si un fil part de cette carte : on ne la decroche pas. */
  detachable: boolean;
  onFermer: () => void;
  onPunaiser: () => void;
  onDepunaiser: () => void;
  onTirer: () => void;
}

export function Lecture({ carte, t, noms, surTableau, autres, detachable, onFermer, onPunaiser, onDepunaiser, onTirer, onRelier }: Props) {
  const img = useImage(carte.genre === "document" ? carte.id : null);
  const [vers, setVers] = useState("");

  const origine = carte.qui ?? carte.lieu;
  return (
    <Fenetre titre={carte.titre} onFermer={onFermer}>
      <p className={papier.genre}>{t.genres[carte.genre]}</p>
      <h2>{carte.titre}</h2>
      {origine && <p className={papier.qui}>{noms.get(origine)}</p>}
      {carte.genre !== "document" && <Photo carte={carte} className={styles.grandCliche} />}
      {carte.texte?.split("\n").map((ligne, i) => (
        <p key={i}>{ligne}</p>
      ))}
      {carte.genre === "document" &&
        (img === undefined ? (
          <p>{t.chargement}</p>
        ) : img === null ? (
          <p>{t.hsServeur}</p>
        ) : (
          // Une image locale (blob:), que next/image ne sait pas optimiser.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={carte.titre} className={styles.image} />
        ))}
      {surTableau && autres.length > 0 && (
        <div className={styles.relierA}>
          <label htmlFor="relier-a">{t.relierA}</label>
          <select id="relier-a" value={vers} onChange={(e) => setVers(e.target.value)}>
            <option value="" />
            {autres.map((a) => (
              <option key={a.id} value={a.id}>
                {a.titre}
              </option>
            ))}
          </select>
          <button disabled={!vers} onClick={() => onRelier(vers)}>
            {t.relier}
          </button>
        </div>
      )}
      <div className={commun.boutons}>
        {!surTableau && <button onClick={onPunaiser}>{t.punaiser}</button>}
        {surTableau && <button onClick={onTirer}>{t.tirer}</button>}
        {surTableau && detachable && <button onClick={onDepunaiser}>{t.depunaiser}</button>}
        <button onClick={onFermer}>{t.fermer}</button>
      </div>
    </Fenetre>
  );
}
